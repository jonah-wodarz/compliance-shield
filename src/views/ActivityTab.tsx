import { formatDate, formatDateTime } from "../domain/format";
import { PROOF_INFO } from "../domain/proofTypes";
import { remindersSent } from "../domain/rules";
import type { ActivityKind, AppState } from "../domain/types";

const KIND_ICON: Record<ActivityKind, string> = {
  check: "🔍",
  request: "📨",
  upload: "📎",
  payment: "💶",
  override: "⚠️",
};

export function ActivityTab({ state, now, today }: { state: AppState; now: number; today: string }) {
  const entries = state.activity.filter((a) => a.at <= now).sort((a, b) => b.at - a.at);
  const reminders = remindersSent(state.subcontractors, today);
  const subName = (id: string) => state.subcontractors.find((s) => s.id === id)?.name ?? "";

  return (
    <div className="activity-grid">
      <section className="card">
        <h3>Activity log</h3>
        <p className="muted small">Every check, request and payment decision is documented.</p>
        <ul className="log">
          {entries.map((a) => (
            <li key={a.id} className={`log-${a.kind}`}>
              <span className="log-icon" aria-hidden>
                {KIND_ICON[a.kind]}
              </span>
              <span>
                {a.text}
                <span className="muted small log-time">{formatDateTime(a.at)}</span>
              </span>
            </li>
          ))}
        </ul>
      </section>
      <section className="card">
        <h3>Automatic reminders</h3>
        <p className="muted small">Sent to subcontractors via WhatsApp 60, 30 and 14 days before a proof expires (simulated).</p>
        <ul className="log">
          {reminders.length === 0 && <li className="muted">No reminders due.</li>}
          {reminders.map((r) => (
            <li key={`${r.subcontractorId}-${r.proofType}-${r.stage}`}>
              <span className="log-icon" aria-hidden>
                🔔
              </span>
              <span>
                <strong>{subName(r.subcontractorId)}</strong>: {PROOF_INFO[r.proofType].document} expires on{" "}
                {formatDate(r.validUntil)} ({r.stage}-day reminder)
                <span className="muted small log-time">{formatDate(r.sentOn)}</span>
              </span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
