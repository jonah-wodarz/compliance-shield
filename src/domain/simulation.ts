// Simulated document reading and verification (D-1). Nothing here calls a real service:
// the "AI" returns the same data that the sample document shows, so the demo is consistent.
import { addDays } from "./dates";
import { PROOF_INFO } from "./proofTypes";
import type { CheckRun, ProofType, Subcontractor, UploadSource } from "./types";

export const CHECK_STEP_MS = 1100;
export const CHECK_STEP_COUNT = 5;
export const CHECK_DURATION_MS = CHECK_STEP_MS * CHECK_STEP_COUNT;

/** Days in the past a "sample: expired" certificate expired. */
export const SAMPLE_EXPIRED_DAYS_AGO = 20;

export interface DocumentDetails {
  validUntil: string;
  documentNumber: string;
  issuer: string;
}

/** Small deterministic hash, so a subcontractor always gets the same document numbers. */
export function hashString(text: string): number {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function documentNumber(sub: Pick<Subcontractor, "id">, type: ProofType): string {
  const n = String(hashString(`${sub.id}:${type}`)).padStart(10, "0");
  switch (type) {
    case "taxExemption":
      return `Tax no. ${n.slice(0, 2)}/${n.slice(2, 5)}/${n.slice(5, 10)}`;
    case "socialSecurity":
      return `Ref. SV-${n.slice(0, 7)}`;
    case "accidentInsurance":
      return `Member no. ${n.slice(0, 9)}`;
    case "minimumWage":
      return `Decl. ML-${n.slice(0, 6)}`;
  }
}

/** What the uploaded document says (and therefore what the simulated AI "reads"). */
export function documentDetails(
  sub: Pick<Subcontractor, "id">,
  type: ProofType,
  source: UploadSource,
  today: string,
): DocumentDetails {
  const info = PROOF_INFO[type];
  const validUntil =
    source === "sampleExpired" ? addDays(today, -SAMPLE_EXPIRED_DAYS_AGO) : addDays(today, info.validityDays);
  return { validUntil, documentNumber: documentNumber(sub, type), issuer: info.issuer };
}

export interface SimulateCheckInput {
  id: string;
  sub: Subcontractor;
  type: ProofType;
  source: UploadSource;
  imageUrl?: string;
  startedAt: number;
  today: string;
}

export function simulateCheck(input: SimulateCheckInput): CheckRun {
  const { sub, type, source, startedAt, today } = input;
  const details = documentDetails(sub, type, source, today);
  const finishedAt = startedAt + CHECK_DURATION_MS;
  return {
    id: input.id,
    subcontractorId: sub.id,
    proofType: type,
    startedAt,
    finishedAt,
    officialCheck: PROOF_INFO[type].officialCheck ? "confirmed" : "notApplicable",
    result: { type, ...details, checkedAt: finishedAt, imageUrl: input.imageUrl },
  };
}

export interface CheckStep {
  label: string;
  detail?: string;
}

/** The visible steps of a check run, in order. Step i is done at startedAt + (i + 1) * CHECK_STEP_MS. */
export function checkSteps(run: CheckRun, subName: string, verdictOk: boolean, validUntilText: string): CheckStep[] {
  const info = PROOF_INFO[run.proofType];
  return [
    { label: "Document received", detail: `${info.document} from ${subName}` },
    {
      label: "AI reads the document",
      detail: `${run.result.documentNumber} · valid until ${validUntilText} · ${run.result.issuer}`,
    },
    info.officialCheck
      ? { label: info.officialCheck, detail: "Certificate found in the official register" }
      : { label: "Issuer and format checked", detail: `Matches a ${info.issuer} document` },
    { label: "Rules checked", detail: `Company name matches · validity date checked (${info.law})` },
    verdictOk
      ? { label: "Valid", detail: `Valid until ${validUntilText}` }
      : { label: "Expired", detail: `Expired on ${validUntilText} – payment stays blocked` },
  ];
}

/** Number of finished steps at `now` (0 … CHECK_STEP_COUNT). */
export function stepsDone(run: CheckRun, now: number): number {
  const done = Math.floor((now - run.startedAt) / CHECK_STEP_MS);
  return Math.max(0, Math.min(CHECK_STEP_COUNT, done));
}
