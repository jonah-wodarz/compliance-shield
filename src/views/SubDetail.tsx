import { toIsoDate } from "../domain/dates";
import { formatDate, formatDateTime } from "../domain/format";
import { PROOF_INFO } from "../domain/proofTypes";
import type { Plan } from "../domain/plans";
import { PROOF_TYPES, type AppState } from "../domain/types";
import { ProofChip, ReleasePill } from "../components/Status";
import type { SubView } from "./Dashboard";

interface Props {
  view: SubView;
  plan: Plan;
  state: AppState;
  now: number;
  today: string;
  onClose: () => void;
  onRequest: () => void;
}

export function SubDetail({ view, plan, state, now, today, onClose, onRequest }: Props) {
  const { sub, statuses, decision } = view;
  const history = state.activity.filter((a) => a.subcontractorId === sub.id && a.at <= now && (plan === "pro" || a.kind !== "email")).sort((a, b) => b.at - a.at);

  return (
    <div className="drawer-backdrop" onClick={onClose}>
      <aside className="drawer" role="dialog" aria-modal="true" aria-label={sub.name} onClick={(e) => e.stopPropagation()}>
        <header className="drawer-head">
          <div>
            <h2>{sub.name}</h2>
            <div className="muted">
              {sub.trade} · Contact: {sub.contactName} · {sub.email}
            </div>
          </div>
          <button className="btn btn-ghost" onClick={onClose} aria-label="Close">
            ✕
          </button>
        </header>

        <div className="drawer-status">
          <ReleasePill decision={decision} />
          {!decision.released && <span className="small reason">{decision.reasons.join(" · ")}</span>}
        </div>

        <div className="proof-cards">
          {PROOF_TYPES.map((t) => {
            const p = sub.proofs[t];
            const info = PROOF_INFO[t];
            return (
              <div key={t} className="proof-card">
                {p?.imageUrl && <img src={p.imageUrl} alt={info.document} className="proof-thumb" />}
                <div className="proof-body">
                  <div className="proof-title">
                    {info.document} <span className="muted small">{info.law}</span>
                  </div>
                  <ProofChip status={statuses[t]} proof={p} today={today} />
                  {p && statuses[t] !== "checking" && (
                    <dl className="facts">
                      <dt>Reference</dt>
                      <dd>{p.documentNumber}</dd>
                      <dt>Issuer</dt>
                      <dd>{p.issuer}</dd>
                      <dt>Valid until</dt>
                      <dd>{formatDate(p.validUntil)}</dd>
                      <dt>Checked</dt>
                      <dd>{formatDate(toIsoDate(p.checkedAt))}</dd>
                    </dl>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        <button className="btn btn-primary" onClick={onRequest}>
          {plan === "pro" ? "Request documents by e-mail" : "Create upload link & QR code"}
        </button>

        <h3>History</h3>
        <ul className="log">
          {history.map((a) => (
            <li key={a.id}>
              <span>
                {a.text}
                <span className="muted small log-time">{formatDateTime(a.at)}</span>
              </span>
            </li>
          ))}
          {history.length === 0 && <li className="muted">No entries yet.</li>}
        </ul>
      </aside>
    </div>
  );
}
