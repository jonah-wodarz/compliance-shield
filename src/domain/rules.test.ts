import { describe, expect, it } from "vitest";
import { addDays, daysBetween } from "./dates";
import { proofStatus, proofStatuses, releaseDecision, remindersSent } from "./rules";
import type { Proof, Subcontractor } from "./types";

const TODAY = "2026-12-09";
const proof = (validUntil: string, checkedDaysAgo = 300): Proof => ({
  type: "taxExemption",
  validUntil,
  documentNumber: "x",
  issuer: "x",
  checkedAt: Date.parse(`${addDays(TODAY, -checkedDaysAgo)}T12:00:00`),
});

describe("dates", () => {
  it("adds days across month and year ends", () => {
    expect(addDays("2026-12-30", 3)).toBe("2027-01-02");
    expect(daysBetween("2026-12-09", "2027-01-02")).toBe(24);
  });
});

describe("proofStatus (B-1)", () => {
  it("is missing without a proof", () => expect(proofStatus(undefined, TODAY)).toBe("missing"));
  it("is expired the day after validUntil", () => expect(proofStatus(proof(addDays(TODAY, -1)), TODAY)).toBe("expired"));
  it("is still expiring on the last valid day", () => expect(proofStatus(proof(TODAY), TODAY)).toBe("expiring"));
  it("is expiring at 60 days left", () => expect(proofStatus(proof(addDays(TODAY, 60)), TODAY)).toBe("expiring"));
  it("is valid at 61 days left", () => expect(proofStatus(proof(addDays(TODAY, 61)), TODAY)).toBe("valid"));
  it("is checking while a check runs", () => expect(proofStatus(proof(addDays(TODAY, 100)), TODAY, true)).toBe("checking"));
});

describe("releaseDecision (B-2)", () => {
  const sub = (proofs: Subcontractor["proofs"]): Subcontractor => ({ id: "s", name: "S", trade: "", contactName: "", proofs });
  const valid = (type: Proof["type"]): Proof => ({ ...proof(addDays(TODAY, 200)), type });

  it("releases when all four proofs are valid or expiring", () => {
    const s = sub({
      taxExemption: valid("taxExemption"),
      socialSecurity: { ...valid("socialSecurity"), validUntil: addDays(TODAY, 5) },
      accidentInsurance: valid("accidentInsurance"),
      minimumWage: valid("minimumWage"),
    });
    expect(releaseDecision(proofStatuses(s, TODAY))).toEqual({ released: true, reasons: [], taxRisk: false });
  });

  it("blocks and flags the 15 % tax risk when the tax exemption has expired", () => {
    const s = sub({
      taxExemption: { ...valid("taxExemption"), validUntil: addDays(TODAY, -1) },
      socialSecurity: valid("socialSecurity"),
      accidentInsurance: valid("accidentInsurance"),
      minimumWage: valid("minimumWage"),
    });
    const d = releaseDecision(proofStatuses(s, TODAY));
    expect(d.released).toBe(false);
    expect(d.taxRisk).toBe(true);
    expect(d.reasons).toEqual(["Tax exemption: expired"]);
  });

  it("blocks without tax risk when only another proof is missing", () => {
    const s = sub({ taxExemption: valid("taxExemption"), socialSecurity: valid("socialSecurity"), accidentInsurance: valid("accidentInsurance") });
    const d = releaseDecision(proofStatuses(s, TODAY));
    expect(d).toEqual({ released: false, reasons: ["Minimum wage: missing"], taxRisk: false });
  });
});

describe("remindersSent (C-6)", () => {
  it("lists the 60/30/14-day reminders that are due, newest first", () => {
    const s: Subcontractor = { id: "s", name: "S", trade: "", contactName: "", proofs: { taxExemption: proof(addDays(TODAY, 12)) } };
    const r = remindersSent([s], TODAY);
    expect(r.map((x) => x.stage)).toEqual([14, 30, 60]);
    expect(r[0].sentOn).toBe(addDays(TODAY, -2));
  });

  it("skips reminders dated before the proof was checked", () => {
    const s: Subcontractor = { id: "s", name: "S", trade: "", contactName: "", proofs: { taxExemption: proof(addDays(TODAY, 12), 10) } };
    expect(remindersSent([s], TODAY).map((x) => x.stage)).toEqual([14]);
  });
});
