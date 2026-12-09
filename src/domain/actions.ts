// State transitions. Each action is a pure function (state, …) → new state.
import { toIsoDate } from "./dates";
import { formatDate, formatEuro } from "./format";
import { PROOF_INFO } from "./proofTypes";
import { proofStatuses, releaseDecision, runningChecks } from "./rules";
import { CHECK_DURATION_MS, simulateCheck } from "./simulation";
import { PROOF_TYPES, type AppState, type ProofType, type UploadSource } from "./types";

let counter = 0;
export function newId(prefix: string): string {
  counter += 1;
  return `${prefix}-${Date.now().toString(36)}${counter.toString(36)}${Math.random().toString(36).slice(2, 6)}`;
}

function findSub(state: AppState, id: string) {
  const sub = state.subcontractors.find((s) => s.id === id);
  if (!sub) throw new Error(`Unknown subcontractor ${id}`);
  return sub;
}

/** Proof types to ask for: everything not plainly valid; all four if everything is valid. */
export function typesToRequest(state: AppState, subId: string, now: number): ProofType[] {
  const statuses = proofStatuses(findSub(state, subId), toIsoDate(now), runningChecks(state, subId, now));
  const needed = PROOF_TYPES.filter((t) => statuses[t] !== "valid" && statuses[t] !== "checking");
  return needed.length > 0 ? needed : [...PROOF_TYPES];
}

/** Owner sends a no-login upload link (C-1, C-3). Returns the new state and the token. */
export function requestDocuments(state: AppState, subId: string, now: number): { state: AppState; token: string } {
  const sub = findSub(state, subId);
  const types = typesToRequest(state, subId, now);
  const token = newId("u");
  const list = types.map((t) => PROOF_INFO[t].document).join(", ");
  return {
    token,
    state: {
      ...state,
      requests: [...state.requests, { token, subcontractorId: subId, proofTypes: types, createdAt: now }],
      messages: [
        ...state.messages,
        {
          id: newId("m"),
          subcontractorId: subId,
          at: now,
          from: "owner",
          text: `Hello ${sub.contactName.split(" ")[0]}, ${state.company.name} needs from you: ${list}. Upload them here – takes 1 minute, no account needed:`,
          token,
        },
      ],
      activity: [
        ...state.activity,
        { id: newId("a"), at: now, kind: "request", subcontractorId: subId, text: `Upload link sent to ${sub.name} via WhatsApp (${list})` },
      ],
    },
  };
}

export interface UploadItem {
  type: ProofType;
  source: UploadSource;
  imageUrl?: string;
}

/** Subcontractor submits documents; the simulated checks start (C-2). */
export function submitUpload(state: AppState, token: string, items: UploadItem[], now: number): AppState {
  const request = state.requests.find((r) => r.token === token);
  if (!request) throw new Error("Unknown upload link");
  const sub = findSub(state, request.subcontractorId);
  const today = toIsoDate(now);

  const runs = items.map((item) =>
    simulateCheck({ id: newId("c"), sub, type: item.type, source: item.source, imageUrl: item.imageUrl, startedAt: now, today }),
  );
  const finishedAt = now + CHECK_DURATION_MS;

  const proofs = { ...sub.proofs };
  for (const run of runs) proofs[run.proofType] = run.result;
  const updatedSub = { ...sub, proofs };

  const checkEntries = runs.map((run) => {
    const info = PROOF_INFO[run.proofType];
    const ok = run.result.validUntil >= today;
    const official = run.officialCheck === "confirmed" ? ", confirmed by BZSt" : "";
    return {
      id: newId("a"),
      at: finishedAt,
      kind: "check" as const,
      subcontractorId: sub.id,
      text: ok
        ? `Check passed: ${info.document} of ${sub.name} valid until ${formatDate(run.result.validUntil)}${official}`
        : `Check failed: ${info.document} of ${sub.name} expired on ${formatDate(run.result.validUntil)}`,
    };
  });

  // Status after the checks, to tell the subcontractor whether payment is released.
  const statuses = proofStatuses(updatedSub, today);
  const decision = releaseDecision(statuses);
  const replyText = decision.released
    ? `✅ All documents checked and valid. ${state.company.name} can now release your payment.`
    : `⚠️ Some documents are still missing or invalid: ${decision.reasons.join("; ")}. Please upload them with the same link.`;

  return {
    ...state,
    subcontractors: state.subcontractors.map((s) => (s.id === sub.id ? updatedSub : s)),
    requests: state.requests.map((r) => (r.token === token ? { ...r, submittedAt: now } : r)),
    checks: [...state.checks, ...runs],
    activity: [
      ...state.activity,
      {
        id: newId("a"),
        at: now,
        kind: "upload",
        subcontractorId: sub.id,
        text: `${sub.name} uploaded ${items.length} document${items.length === 1 ? "" : "s"} via the upload link`,
      },
      ...checkEntries,
    ],
    messages: [
      ...state.messages,
      { id: newId("m"), subcontractorId: sub.id, at: now, from: "subcontractor", text: `📎 ${items.length} document${items.length === 1 ? "" : "s"} uploaded` },
      { id: newId("m"), subcontractorId: sub.id, at: finishedAt, from: "owner", text: replyText, token: decision.released ? undefined : token },
    ],
  };
}

/** Releases an invoice (C-4). Without valid proofs, an override reason is required (B-3). */
export function payInvoice(state: AppState, invoiceId: string, now: number, overrideReason?: string): AppState {
  const invoice = state.invoices.find((i) => i.id === invoiceId);
  if (!invoice || invoice.paidAt) return state;
  const sub = findSub(state, invoice.subcontractorId);
  const decision = releaseDecision(proofStatuses(sub, toIsoDate(now), runningChecks(state, sub.id, now)));
  const reason = overrideReason?.trim();
  if (!decision.released && !reason) throw new Error("Payment is blocked – an override reason is required");

  const amount = formatEuro(invoice.amount);
  const text = decision.released
    ? `Payment of ${amount} to ${sub.name} released – all proofs valid`
    : `Override: payment of ${amount} to ${sub.name} released despite ${decision.reasons.join(", ")}. Reason: "${reason}"`;

  return {
    ...state,
    invoices: state.invoices.map((i) =>
      i.id === invoiceId ? { ...i, paidAt: now, overrideReason: decision.released ? undefined : reason } : i,
    ),
    activity: [
      ...state.activity,
      { id: newId("a"), at: now, kind: decision.released ? "payment" : "override", subcontractorId: sub.id, text },
    ],
  };
}
