import { daysBetween } from "../domain/dates";
import { formatDate } from "../domain/format";
import type { ProofStatus, ReleaseDecision } from "../domain/rules";
import type { Proof } from "../domain/types";

const ICON: Record<ProofStatus, string> = {
  valid: "✓",
  expiring: "!",
  expired: "✕",
  missing: "✕",
  checking: "",
};

export function ProofChip({ status, proof, today }: { status: ProofStatus; proof?: Proof; today: string }) {
  let text: string;
  switch (status) {
    case "valid":
      text = `until ${formatDate(proof!.validUntil)}`;
      break;
    case "expiring": {
      const left = daysBetween(today, proof!.validUntil);
      text = left === 0 ? "expires today" : `${left} day${left === 1 ? "" : "s"} left`;
      break;
    }
    case "expired": {
      const ago = daysBetween(proof!.validUntil, today);
      text = `expired ${ago} day${ago === 1 ? "" : "s"} ago`;
      break;
    }
    case "missing":
      text = "missing";
      break;
    case "checking":
      text = "checking…";
      break;
  }
  return (
    <span className={`chip chip-${status}`}>
      {status === "checking" ? <span className="spinner" aria-hidden /> : <span className="chip-icon">{ICON[status]}</span>}
      {text}
    </span>
  );
}

export function ReleasePill({ decision }: { decision: ReleaseDecision }) {
  return decision.released ? (
    <span className="pill pill-ok">● Payment released</span>
  ) : (
    <span className="pill pill-blocked">● Payment blocked</span>
  );
}
