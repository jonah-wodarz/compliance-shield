// Starting data for the demo (C-5). All dates are relative to "now" so the demo never goes stale (B-5).
// Company and people are fictional.
import { addDays, DAY, toIsoDate } from "./dates";
import { PROOF_INFO } from "./proofTypes";
import { documentNumber } from "./simulation";
import type { AppState, Proof, ProofType, Subcontractor } from "./types";

type Validity = Partial<Record<ProofType, number | null>>;

function makeSub(
  id: string,
  name: string,
  trade: string,
  contactName: string,
  daysLeft: Validity,
  today: string,
  now: number,
): Subcontractor {
  const proofs: Subcontractor["proofs"] = {};
  for (const [type, left] of Object.entries(daysLeft) as [ProofType, number | null][]) {
    if (left === null) continue;
    const info = PROOF_INFO[type];
    const validUntil = addDays(today, left);
    // Checked when it was issued, capped at one year ago.
    const age = Math.min(info.validityDays - left, 365);
    const proof: Proof = {
      type,
      validUntil,
      documentNumber: documentNumber({ id }, type),
      issuer: info.issuer,
      checkedAt: now - Math.max(age, 1) * DAY,
    };
    proofs[type] = proof;
  }
  return { id, name, trade, contactName, proofs };
}

export function buildSeed(now: number): AppState {
  const today = toIsoDate(now);
  const subs: Subcontractor[] = [
    makeSub("weber", "Weber Roofing", "Roofing", "Jan Weber",
      { taxExemption: -23, socialSecurity: 61, accidentInsurance: 140, minimumWage: 210 }, today, now),
    makeSub("yilmaz", "Yilmaz Drywall", "Drywall & finishing", "Emre Yilmaz",
      { taxExemption: 690, socialSecurity: 75, accidentInsurance: 98, minimumWage: null }, today, now),
    makeSub("kovac", "Kovac Electrics", "Electrical", "Luka Kovac",
      { taxExemption: 410, socialSecurity: 66, accidentInsurance: 12, minimumWage: 300 }, today, now),
    makeSub("schmidt", "Schmidt Shell Construction", "Shell construction", "Petra Schmidt",
      { taxExemption: 820, socialSecurity: 80, accidentInsurance: 150, minimumWage: 260 }, today, now),
    makeSub("novak", "Novak Plumbing & Heating", "Plumbing / HVAC", "Ivo Novak",
      { taxExemption: 530, socialSecurity: 45, accidentInsurance: 120, minimumWage: 190 }, today, now),
  ];

  return {
    version: 1,
    company: { name: "Markus Bau GmbH", owner: "Markus" },
    subcontractors: subs,
    invoices: [
      { id: "inv-1", subcontractorId: "weber", description: "Roof truss & covering – Lindenstraße 12",
        amount: 80000, issuedOn: addDays(today, -3) },
      { id: "inv-2", subcontractorId: "yilmaz", description: "Drywall, ground floor – Lindenstraße 12",
        amount: 6200, issuedOn: addDays(today, -5) },
      { id: "inv-3", subcontractorId: "kovac", description: "Electrical installation – Am Markt 4",
        amount: 14750, issuedOn: addDays(today, -2) },
      { id: "inv-4", subcontractorId: "schmidt", description: "Foundation & basement walls – Am Markt 4",
        amount: 32400, issuedOn: addDays(today, -1) },
      { id: "inv-0", subcontractorId: "novak", description: "Heating installation – Gartenweg 7",
        amount: 9800, issuedOn: addDays(today, -40), paidAt: now - 33 * DAY },
    ],
    activity: [
      { id: "a-1", at: now - 33 * DAY, kind: "payment", subcontractorId: "novak",
        text: "Payment of €9,800 to Novak Plumbing & Heating released – all proofs valid" },
      { id: "a-2", at: now - 23 * DAY, kind: "check", subcontractorId: "weber",
        text: "Tax exemption of Weber Roofing expired – payment release turned red" },
    ],
    requests: [],
    checks: [],
    messages: [
      { id: "m-1", subcontractorId: "weber", at: now - 37 * DAY, from: "owner",
        text: "Reminder from Markus Bau GmbH: your tax exemption certificate (§ 48b EStG) expires in 14 days. Please send us the new one." },
      { id: "m-2", subcontractorId: "weber", at: now - 37 * DAY + 3 * 60 * 60 * 1000, from: "subcontractor",
        text: "Will do 👍" },
    ],
  };
}
