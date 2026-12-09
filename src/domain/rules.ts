// Business rules: proof status (B-1), payment release (B-2), reminders (C-6).
import { daysBetween, addDays, toIsoDate } from "./dates";
import { PROOF_INFO } from "./proofTypes";
import { PROOF_TYPES, type AppState, type Proof, type ProofType, type Subcontractor } from "./types";

export type ProofStatus = "missing" | "checking" | "expired" | "expiring" | "valid";

/** Days before expiry at which a proof counts as "expiring soon" and reminders go out. */
export const REMINDER_DAYS = [60, 30, 14] as const;
export const EXPIRING_WINDOW_DAYS = REMINDER_DAYS[0];

/** Share of a payment the owner must withhold for the tax office without a valid § 48b certificate. */
export const TAX_WITHHOLDING_RATE = 0.15;

export function proofStatus(proof: Proof | undefined, today: string, checking = false): ProofStatus {
  if (checking) return "checking";
  if (!proof) return "missing";
  const daysLeft = daysBetween(today, proof.validUntil);
  if (daysLeft < 0) return "expired";
  if (daysLeft <= EXPIRING_WINDOW_DAYS) return "expiring";
  return "valid";
}

export function isOk(status: ProofStatus): boolean {
  return status === "valid" || status === "expiring";
}

/** Proof types of a subcontractor whose check is still running at `now`. */
export function runningChecks(state: AppState, subcontractorId: string, now: number): Set<ProofType> {
  return new Set(
    state.checks
      .filter((c) => c.subcontractorId === subcontractorId && c.startedAt <= now && now < c.finishedAt)
      .map((c) => c.proofType),
  );
}

export function proofStatuses(
  sub: Subcontractor,
  today: string,
  checking: Set<ProofType> = new Set(),
): Record<ProofType, ProofStatus> {
  const result = {} as Record<ProofType, ProofStatus>;
  for (const type of PROOF_TYPES) {
    result[type] = proofStatus(sub.proofs[type], today, checking.has(type));
  }
  return result;
}

export interface ReleaseDecision {
  released: boolean;
  reasons: string[];
  /** True when the § 48b certificate is not valid, so 15 % tax withholding applies. */
  taxRisk: boolean;
}

const REASON_TEXT: Record<Exclude<ProofStatus, "valid" | "expiring">, string> = {
  missing: "missing",
  expired: "expired",
  checking: "check running",
};

export function releaseDecision(statuses: Record<ProofType, ProofStatus>): ReleaseDecision {
  const reasons: string[] = [];
  for (const type of PROOF_TYPES) {
    const s = statuses[type];
    if (!isOk(s)) reasons.push(`${PROOF_INFO[type].label}: ${REASON_TEXT[s as keyof typeof REASON_TEXT]}`);
  }
  return {
    released: reasons.length === 0,
    reasons,
    taxRisk: !isOk(statuses.taxExemption),
  };
}

export interface Reminder {
  subcontractorId: string;
  proofType: ProofType;
  /** Reminder stage: 60, 30 or 14 days before expiry. */
  stage: number;
  sentOn: string;
  validUntil: string;
}

/** Simulated WhatsApp reminders that have gone out by `today` (most recent first). */
export function remindersSent(subs: Subcontractor[], today: string): Reminder[] {
  const result: Reminder[] = [];
  for (const sub of subs) {
    for (const type of PROOF_TYPES) {
      const proof = sub.proofs[type];
      if (!proof) continue;
      for (const stage of REMINDER_DAYS) {
        const sentOn = addDays(proof.validUntil, -stage);
        // Only reminders inside the proof's own lifetime that are due by today.
        if (daysBetween(sentOn, today) >= 0 && daysBetween(toIsoDate(proof.checkedAt), sentOn) >= 0) {
          result.push({ subcontractorId: sub.id, proofType: type, stage, sentOn, validUntil: proof.validUntil });
        }
      }
    }
  }
  return result.sort((a, b) => b.sentOn.localeCompare(a.sentOn));
}

