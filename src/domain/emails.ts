// Wording of the simulated e-mails (Pro, D-6). Pure text builders, no sending.
import { formatDate } from "./format";
import { PROOF_INFO } from "./proofTypes";
import type { AppState, ProofType, Subcontractor } from "./types";

export interface EmailText {
  subject: string;
  body: string;
}

/** One document an e-mail is about. */
export interface DocumentNotice {
  type: ProofType;
  /** "missing" and "expired" are overdue; "expiring" is a reminder before expiry. */
  status: "missing" | "expired" | "expiring";
  validUntil?: string;
  daysLeft?: number;
}

type Company = AppState["company"];

const firstName = (sub: Subcontractor) => sub.contactName.split(" ")[0];
const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;

export function describeNotice(n: DocumentNotice): string {
  const doc = `${PROOF_INFO[n.type].document} (${PROOF_INFO[n.type].law})`;
  if (n.status === "missing") return `${doc}: missing`;
  if (n.status === "expired") return `${doc}: expired on ${formatDate(n.validUntil!)}`;
  const when = n.daysLeft === 0 ? "today" : `in ${plural(n.daysLeft!, "day")}`;
  return `${doc}: expires on ${formatDate(n.validUntil!)} (${when})`;
}

const bullets = (notices: DocumentNotice[]) => notices.map((n) => `• ${describeNotice(n)}`).join("\n");

/** Owner clicked "Request documents" (Pro). */
export function requestEmail(company: Company, sub: Subcontractor, types: ProofType[]): EmailText {
  return {
    subject: `${company.name} needs ${types.length === 1 ? "a document" : "documents"} from you`,
    body:
      `Hello ${firstName(sub)},\n\n${company.name} needs the following from ${sub.name}:\n` +
      types.map((t) => `• ${PROOF_INFO[t].document} (${PROOF_INFO[t].law})`).join("\n") +
      `\n\nUpload a photo with the link below – it takes about a minute, no account needed.`,
  };
}

/** Automatic reminder from the nightly check (B-8). */
export function reminderEmail(company: Company, sub: Subcontractor, notices: DocumentNotice[]): EmailText {
  const overdue = notices.some((n) => n.status !== "expiring");
  return {
    subject: overdue
      ? `Action needed: ${plural(notices.length, "document")} missing for ${company.name}`
      : `Reminder: ${notices.length === 1 ? PROOF_INFO[notices[0].type].document + " expires" : plural(notices.length, "document") + " expire"} soon`,
    body:
      `Hello ${firstName(sub)},\n\n` +
      (overdue
        ? `${company.name} is still waiting for these documents from ${sub.name}. Until they arrive, payments may be held back:\n`
        : `this is an automatic reminder from ${company.name}. Please send the renewed version in good time:\n`) +
      `${bullets(notices)}\n\nUpload a photo with the link below – no account needed.`,
  };
}

/** Result of the check after an upload by e-mail link (Pro). */
export function resultEmail(company: Company, sub: Subcontractor, released: boolean, reasons: string[]): EmailText {
  return released
    ? {
        subject: "✅ Your documents were accepted",
        body: `Hello ${firstName(sub)},\n\nall documents were checked and are valid. ${company.name} can now release your payment.`,
      }
    : {
        subject: "⚠️ Some documents are still missing or invalid",
        body: `Hello ${firstName(sub)},\n\nthe check found problems: ${reasons.join("; ")}.\n\nPlease upload them with the same link.`,
      };
}

export interface OwnerNotice extends DocumentNotice {
  subName: string;
}

/** Opt-in warning to the owner (B-10). */
export function ownerAlertEmail(company: Company, notices: OwnerNotice[]): EmailText {
  return {
    subject: `Warning: ${plural(notices.length, "subcontractor document")} need${notices.length === 1 ? "s" : ""} your attention`,
    body:
      `Hello ${company.owner},\n\nthese documents are overdue or will lapse within days:\n` +
      notices.map((n) => `• ${n.subName} – ${describeNotice(n)}`).join("\n") +
      `\n\nThe subcontractors have already been reminded automatically. If that is not enough, consider calling them, ` +
      `holding the payment, or withholding 15 % for the tax office (§ 48b EStG).`,
  };
}
