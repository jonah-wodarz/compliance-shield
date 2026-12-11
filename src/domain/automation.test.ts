import { describe, expect, it } from "vitest";
import { requestDocuments, setOwnerAlerts, submitUpload } from "./actions";
import { dueReminders, ownerNotices, reminderStage, runNightlyCheck } from "./automation";
import { addDays, DAY } from "./dates";
import { buildSeed } from "./seed";
import { CHECK_DURATION_MS } from "./simulation";
import type { Proof } from "./types";

const NOW = Date.parse("2026-12-09T10:00:00");
const TODAY = "2026-12-09";
const proof = (daysLeft: number, checkedDaysAgo: number): Proof => ({
  type: "socialSecurity",
  validUntil: addDays(TODAY, daysLeft),
  documentNumber: "x",
  issuer: "x",
  checkedAt: NOW - checkedDaysAgo * DAY,
});

describe("reminderStage (B-8)", () => {
  it("is the most urgent stage reached", () => {
    expect(reminderStage(proof(61, 100), TODAY)).toBeNull();
    expect(reminderStage(proof(60, 100), TODAY)).toBe(60);
    expect(reminderStage(proof(20, 100), TODAY)).toBe(30);
    expect(reminderStage(proof(5, 100), TODAY)).toBe(14);
  });

  it("skips stages dated before the proof was checked", () => {
    // Uploaded 5 days ago with 25 days left: the 30-day stage fell before the upload.
    expect(reminderStage(proof(20, 5), TODAY)).toBeNull();
  });

  it("is null once the proof has expired (then the overdue reminder applies)", () => {
    expect(reminderStage(proof(-1, 100), TODAY)).toBeNull();
  });
});

describe("nightly check on the seed (B-11)", () => {
  it("has exactly one reminder left for tonight: Yilmaz, social security, 60 days", () => {
    const due = dueReminders(buildSeed(NOW), NOW);
    expect(due.map((d) => d.sub.id)).toEqual(["yilmaz"]);
    expect(due[0].notices).toEqual([expect.objectContaining({ type: "socialSecurity", status: "expiring", daysLeft: 60 })]);
  });

  it("sends it once, with a working upload link, and nothing on a second run", () => {
    const first = runNightlyCheck(buildSeed(NOW), NOW);
    expect(first.sent).toHaveLength(1);
    const email = first.sent[0];
    expect(email).toMatchObject({ to: "subcontractor", subcontractorId: "yilmaz", automatic: true });
    expect(first.state.requests.find((r) => r.token === email.token)).toMatchObject({ channel: "email", proofTypes: ["socialSecurity"] });
    expect(first.state.activity.at(-1)?.kind).toBe("email");

    const second = runNightlyCheck(first.state, NOW + 60_000);
    expect(second.sent).toHaveLength(0);
    expect(second.state).toBe(first.state);
  });

  it("repeats an overdue reminder after a week", () => {
    const due = dueReminders(buildSeed(NOW), NOW + 6 * DAY);
    // Weber was last reminded 1 day before NOW, Yilmaz 3 days before: both due again 7 days after that.
    expect(due.map((d) => d.sub.id)).toEqual(expect.arrayContaining(["weber", "yilmaz"]));
  });

  it("starts a new reminder cycle after a renewed upload", () => {
    let s = buildSeed(NOW);
    const req = requestDocuments(s, "kovac", NOW, "email");
    s = submitUpload(req.state, req.token, [{ type: "accidentInsurance", source: "sampleValid" }], NOW);
    expect(dueReminders(s, NOW + CHECK_DURATION_MS).some((d) => d.sub.id === "kovac")).toBe(false);
  });
});

describe("owner warning (B-10)", () => {
  it("is off by default, so the owner gets nothing", () => {
    const { sent } = runNightlyCheck(buildSeed(NOW), NOW);
    expect(sent.some((e) => e.to === "owner")).toBe(false);
  });

  it("when opted in, lists overdue documents and those lapsing within 7 days, once per day", () => {
    const s = setOwnerAlerts(buildSeed(NOW), true, NOW);
    expect(s.activity.at(-1)?.text).toMatch(/switched on/);
    expect(ownerNotices(s, NOW).map((n) => `${n.subName}:${n.type}:${n.status}`)).toEqual([
      "Weber Roofing:taxExemption:expired",
      "Yilmaz Drywall:minimumWage:missing",
      "Kovac Electrics:accidentInsurance:expiring",
    ]);
    const first = runNightlyCheck(s, NOW);
    const warning = first.sent.find((e) => e.to === "owner")!;
    expect(warning.subject).toMatch(/3 subcontractor documents/);
    expect(runNightlyCheck(first.state, NOW + 60_000).sent.some((e) => e.to === "owner")).toBe(false);
  });
});
