import { describe, expect, it } from "vitest";
import { payInvoice, requestDocuments, submitUpload, typesToRequest } from "./actions";
import { toIsoDate } from "./dates";
import { proofStatuses, releaseDecision, runningChecks } from "./rules";
import { buildSeed } from "./seed";
import { CHECK_DURATION_MS } from "./simulation";

const NOW = Date.parse("2026-12-09T10:00:00");

function release(state: ReturnType<typeof buildSeed>, subId: string, now: number) {
  const sub = state.subcontractors.find((s) => s.id === subId)!;
  return releaseDecision(proofStatuses(sub, toIsoDate(now), runningChecks(state, subId, now)));
}

describe("seed scenario", () => {
  it("blocks Weber (expired tax exemption) and Yilmaz (missing minimum wage); releases the others", () => {
    const s = buildSeed(NOW);
    expect(release(s, "weber", NOW).released).toBe(false);
    expect(release(s, "weber", NOW).taxRisk).toBe(true);
    expect(release(s, "yilmaz", NOW).reasons).toEqual(["Minimum wage: missing"]);
    expect(release(s, "kovac", NOW).released).toBe(true);
    expect(release(s, "schmidt", NOW).released).toBe(true);
  });
});

describe("demo flow: request → upload → check → release", () => {
  it("turns Weber green after a valid upload once the check has finished", () => {
    let s = buildSeed(NOW);
    expect(typesToRequest(s, "weber", NOW)).toEqual(["taxExemption"]);

    const req = requestDocuments(s, "weber", NOW, "email");
    s = req.state;
    expect(s.emails.at(-1)?.token).toBe(req.token);

    const t1 = NOW + 10_000;
    s = submitUpload(s, req.token, [{ type: "taxExemption", source: "sampleValid" }], t1);

    // While the check runs, the payment stays blocked.
    expect(release(s, "weber", t1 + 1000).reasons).toEqual(["Tax exemption: check running"]);
    // Afterwards it is released.
    expect(release(s, "weber", t1 + CHECK_DURATION_MS).released).toBe(true);

    s = payInvoice(s, "inv-1", t1 + CHECK_DURATION_MS);
    expect(s.invoices.find((i) => i.id === "inv-1")?.paidAt).toBeDefined();
    expect(s.activity.at(-1)?.kind).toBe("payment");
  });

  it("keeps Weber red after uploading an expired certificate", () => {
    let s = buildSeed(NOW);
    const req = requestDocuments(s, "weber", NOW, "link");
    s = submitUpload(req.state, req.token, [{ type: "taxExemption", source: "sampleExpired" }], NOW);
    expect(release(s, "weber", NOW + CHECK_DURATION_MS).reasons).toEqual(["Tax exemption: expired"]);
  });
});

describe("plans: link vs. e-mail (B-7, D-6)", () => {
  it("Basic creates a link but sends no e-mail, also not after the upload", () => {
    const seed = buildSeed(NOW);
    const req = requestDocuments(seed, "weber", NOW, "link");
    expect(req.state.emails).toHaveLength(seed.emails.length);
    expect(req.state.requests.at(-1)).toMatchObject({ token: req.token, channel: "link" });
    const s = submitUpload(req.state, req.token, [{ type: "taxExemption", source: "sampleValid" }], NOW);
    expect(s.emails).toHaveLength(seed.emails.length);
  });

  it("Pro e-mails the link and later the check result", () => {
    const seed = buildSeed(NOW);
    const req = requestDocuments(seed, "weber", NOW, "email");
    const s = submitUpload(req.state, req.token, [{ type: "taxExemption", source: "sampleValid" }], NOW);
    const result = s.emails.at(-1)!;
    expect(result.at).toBe(NOW + CHECK_DURATION_MS);
    expect(result.subject).toMatch(/accepted/);
    expect(result.token).toBeUndefined();
  });
});

describe("payInvoice (B-3)", () => {
  it("refuses a blocked payment without an override reason", () => {
    expect(() => payInvoice(buildSeed(NOW), "inv-1", NOW)).toThrow(/override reason/);
  });

  it("logs an override with its reason", () => {
    const s = payInvoice(buildSeed(NOW), "inv-1", NOW, "Certificate seen on paper");
    const last = s.activity.at(-1)!;
    expect(last.kind).toBe("override");
    expect(last.text).toContain("Certificate seen on paper");
    expect(s.invoices.find((i) => i.id === "inv-1")?.overrideReason).toBe("Certificate seen on paper");
  });
});
