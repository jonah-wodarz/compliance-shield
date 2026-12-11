// Core data model. Dates are ISO strings ("2026-12-09"), timestamps are epoch milliseconds.

export type ProofType = "taxExemption" | "socialSecurity" | "accidentInsurance" | "minimumWage";

export const PROOF_TYPES: ProofType[] = [
  "taxExemption",
  "socialSecurity",
  "accidentInsurance",
  "minimumWage",
];

export interface Proof {
  type: ProofType;
  validUntil: string;
  documentNumber: string;
  issuer: string;
  /** When the (simulated) check finished. */
  checkedAt: number;
  /** Data URL of the uploaded photo or sample document, if any. */
  imageUrl?: string;
}

export interface Subcontractor {
  id: string;
  name: string;
  trade: string;
  contactName: string;
  email: string;
  proofs: Partial<Record<ProofType, Proof>>;
}

export interface Invoice {
  id: string;
  subcontractorId: string;
  description: string;
  amount: number;
  issuedOn: string;
  paidAt?: number;
  /** Set when the owner paid although the release was blocked. */
  overrideReason?: string;
}

export type ActivityKind = "check" | "request" | "upload" | "payment" | "override" | "email";

export interface ActivityEntry {
  id: string;
  /** Entries dated in the future (e.g. the end of a running check) stay hidden until then. */
  at: number;
  kind: ActivityKind;
  subcontractorId?: string;
  text: string;
}

export interface UploadRequest {
  token: string;
  subcontractorId: string;
  proofTypes: ProofType[];
  /** "link": Basic, the owner passes the link on himself (B-7). "email": Pro, sent by e-mail (B-8). */
  channel: "link" | "email";
  createdAt: number;
  submittedAt?: number;
}

/** What the subcontractor handed in for one proof type. */
export type UploadSource = "sampleValid" | "sampleExpired" | "photo";

export interface CheckRun {
  id: string;
  subcontractorId: string;
  proofType: ProofType;
  startedAt: number;
  finishedAt: number;
  result: Proof;
  officialCheck: "confirmed" | "notApplicable";
}

/** Why an automatic e-mail went out; used so each reminder is sent only once (B-8). */
export interface EmailTopic {
  subcontractorId: string;
  proofType: ProofType;
  kind: "expiring" | "overdue";
  /** Reminder stage for "expiring": 60, 30 or 14 days before expiry. */
  stage?: number;
}

/** A simulated e-mail (Pro only, D-6). Nothing is really sent. */
export interface Email {
  id: string;
  at: number;
  to: "subcontractor" | "owner";
  /** Recipient subcontractor, for e-mails to a subcontractor. */
  subcontractorId?: string;
  subject: string;
  body: string;
  /** Upload token, if the e-mail carries an upload link. */
  token?: string;
  /** Sent by the nightly check rather than by the owner. */
  automatic: boolean;
  topics?: EmailTopic[];
}

export interface AppState {
  version: 2;
  company: { name: string; owner: string; email: string };
  /** Pro: the owner's opt-in warning e-mail (B-10). Off by default. */
  settings: { ownerAlerts: boolean };
  subcontractors: Subcontractor[];
  invoices: Invoice[];
  activity: ActivityEntry[];
  requests: UploadRequest[];
  checks: CheckRun[];
  emails: Email[];
}
