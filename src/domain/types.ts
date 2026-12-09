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

export type ActivityKind = "check" | "request" | "upload" | "payment" | "override";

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

export interface PhoneMessage {
  id: string;
  subcontractorId: string;
  at: number;
  from: "owner" | "subcontractor";
  text: string;
  /** Upload token, if the message carries an upload link. */
  token?: string;
}

export interface AppState {
  version: 1;
  company: { name: string; owner: string };
  subcontractors: Subcontractor[];
  invoices: Invoice[];
  activity: ActivityEntry[];
  requests: UploadRequest[];
  checks: CheckRun[];
  messages: PhoneMessage[];
}
