// Starting data for the demo (C-5). All dates are relative to "now" so the demo never goes stale (B-5).
// Company and people are fictional.
import { addDays, DAY, toIsoDate } from "./dates";
import { reminderEmail, type DocumentNotice } from "./emails";
import { PROOF_INFO } from "./proofTypes";
import { documentNumber } from "./simulation";
import type { ActivityEntry, AppState, Email, Proof, ProofType, Subcontractor, UploadRequest } from "./types";

type Validity = Partial<Record<ProofType, number | null>>;

function makeSub(
  id: string,
  name: string,
  trade: string,
  contactName: string,
  email: string,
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
  return { id, name, trade, contactName, email, proofs };
}

export function buildSeed(now: number): AppState {
  const today = toIsoDate(now);
  const subs: Subcontractor[] = [
    makeSub("weber", "Weber Roofing", "Roofing", "Jan Weber", "jan@weber-roofing.example",
      { taxExemption: -23, socialSecurity: 61, accidentInsurance: 140, minimumWage: 210 }, today, now),
    makeSub("yilmaz", "Yilmaz Drywall", "Drywall & finishing", "Emre Yilmaz", "emre@yilmaz-drywall.example",
      { taxExemption: 690, socialSecurity: 60, accidentInsurance: 98, minimumWage: null }, today, now),
    makeSub("kovac", "Kovac Electrics", "Electrical", "Luka Kovac", "luka@kovac-electrics.example",
      { taxExemption: 410, socialSecurity: 66, accidentInsurance: 5, minimumWage: 300 }, today, now),
    makeSub("schmidt", "Schmidt Shell Construction", "Shell construction", "Petra Schmidt", "petra@schmidt-bau.example",
      { taxExemption: 820, socialSecurity: 80, accidentInsurance: 150, minimumWage: 260 }, today, now),
    makeSub("novak", "Novak Plumbing & Heating", "Plumbing / HVAC", "Ivo Novak", "ivo@novak-shk.example",
      { taxExemption: 530, socialSecurity: 45, accidentInsurance: 120, minimumWage: 190 }, today, now),
  ];

  const company = { name: "Markus Bau GmbH", owner: "Markus", email: "markus@markus-bau.example" };
  const history = pastReminders(company, subs, now);

  return {
    version: 2,
    company,
    settings: { ownerAlerts: false },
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
      { id: "a-2", at: now - 22 * DAY, kind: "check", subcontractorId: "weber",
        text: "Tax exemption of Weber Roofing expired – payment release turned red" },
      ...history.activity,
    ],
    requests: history.requests,
    checks: [],
    emails: history.emails,
  };
}

/**
 * Automatic e-mails from earlier nights (Pro, B-8), so the inbox and the log look lived-in.
 * Tonight's check still has one reminder left to send: Yilmaz, social security, 60 days (B-11 demo).
 */
function pastReminders(company: AppState["company"], subs: Subcontractor[], now: number) {
  const plan: [subId: string, type: ProofType, daysAgo: number, stage?: number][] = [
    ["weber", "taxExemption", 37, 14],
    ["weber", "taxExemption", 22],
    ["weber", "taxExemption", 15],
    ["weber", "taxExemption", 8],
    ["weber", "taxExemption", 1],
    ["yilmaz", "minimumWage", 10],
    ["yilmaz", "minimumWage", 3],
    ["kovac", "accidentInsurance", 55, 60],
    ["kovac", "accidentInsurance", 25, 30],
    ["kovac", "accidentInsurance", 9, 14],
    ["novak", "socialSecurity", 15, 60],
  ];
  const emails: Email[] = [];
  const requests: UploadRequest[] = [];
  const activity: ActivityEntry[] = [];

  plan.forEach(([subId, type, daysAgo, stage], i) => {
    const sub = subs.find((s) => s.id === subId)!;
    const proof = sub.proofs[type];
    // Sent by the nightly run at 06:00 on that day.
    const sentAt = new Date(now - daysAgo * DAY);
    sentAt.setHours(6, 0, 0, 0);
    const at = sentAt.getTime();
    const notice: DocumentNotice = stage
      ? { type, status: "expiring", validUntil: proof!.validUntil, daysLeft: stage }
      : { type, status: proof ? "expired" : "missing", validUntil: proof?.validUntil };
    const token = `seed-${subId}-${i}`;
    requests.push({ token, subcontractorId: subId, proofTypes: [type], channel: "email", createdAt: at });
    emails.push({
      id: `e-seed-${i}`,
      at,
      to: "subcontractor",
      subcontractorId: subId,
      ...reminderEmail(company, sub, [notice]),
      token,
      automatic: true,
      topics: [{ subcontractorId: subId, proofType: type, kind: stage ? "expiring" : "overdue", stage }],
    });
    activity.push({
      id: `a-seed-${i}`,
      at,
      kind: "email",
      subcontractorId: subId,
      text: `Automatic reminder e-mailed to ${sub.name}: ${PROOF_INFO[type].label} (${notice.status})`,
    });
  });
  return { emails, requests, activity };
}
