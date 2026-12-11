// Activity log (B-4) plus, in Pro, the automation panel (B-8, B-10, B-11).
import { useState } from "react";
import { OVERDUE_REPEAT_DAYS, OWNER_ALERT_DAYS } from "../domain/automation";
import { formatDateTime } from "../domain/format";
import type { Plan } from "../domain/plans";
import { REMINDER_DAYS } from "../domain/rules";
import type { ActivityKind, AppState, Email } from "../domain/types";

const KIND_ICON: Record<ActivityKind, string> = {
  check: "🔍",
  request: "📩",
  upload: "📎",
  payment: "💶",
  override: "⚠️",
  email: "📧",
};

interface Props {
  state: AppState;
  plan: Plan;
  now: number;
  onRunNightly: () => Email[];
  onOwnerAlerts: (on: boolean) => void;
}

export function ActivityTab({ state, plan, now, onRunNightly, onOwnerAlerts }: Props) {
  // One data set serves both plans; Basic hides the Pro-only e-mail records (B-7).
  const entries = state.activity
    .filter((a) => a.at <= now && (plan === "pro" || a.kind !== "email"))
    .sort((a, b) => b.at - a.at);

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
      {plan === "pro" ? (
        <Automation state={state} now={now} onRunNightly={onRunNightly} onOwnerAlerts={onOwnerAlerts} />
      ) : (
        <section className="card upsell">
          <h3>Automatic e-mails · Pro</h3>
          <p>In Basic, you pass upload links on yourself – as a QR code on site or through any messenger.</p>
          <p className="muted small">
            Pro e-mails subcontractors automatically {REMINDER_DAYS.join(", ")} days before a document expires and again while it is overdue,
            and has no limit on subcontractors.
          </p>
          <a className="btn btn-primary" href="#/pro">
            See the Pro version
          </a>
        </section>
      )}
    </div>
  );
}

function Automation({ state, now, onRunNightly, onOwnerAlerts }: Omit<Props, "plan">) {
  const [lastRun, setLastRun] = useState<string | null>(null);
  const automatic = state.emails.filter((e) => e.automatic && e.at <= now).sort((a, b) => b.at - a.at);
  const recipient = (e: Email) =>
    e.to === "owner" ? "You" : (state.subcontractors.find((s) => s.id === e.subcontractorId)?.name ?? "Subcontractor");

  const run = () => {
    const sent = onRunNightly();
    setLastRun(
      sent.length === 0
        ? "Nothing due – every reminder for today has already gone out."
        : `${sent.length} e-mail${sent.length === 1 ? "" : "s"} sent: ${sent.map(recipient).join(", ")}.`,
    );
  };

  return (
    <section className="card">
      <h3>Automation</h3>
      <ul className="rules">
        <li>
          📧 Subcontractors get an e-mail with an upload link {REMINDER_DAYS.join(" / ")} days before a document expires.
        </li>
        <li>🔁 While a document is missing or expired, they are reminded every {OVERDUE_REPEAT_DAYS} days.</li>
      </ul>
      <label className="toggle">
        <input type="checkbox" checked={state.settings.ownerAlerts} onChange={(e) => onOwnerAlerts(e.target.checked)} />
        <span>
          <strong>Warn me by e-mail</strong> when a document is overdue or lapses within {OWNER_ALERT_DAYS} days
          <span className="muted small"> – optional, off by default</span>
        </span>
      </label>
      <div className="nightly">
        <button className="btn btn-primary btn-small" onClick={run}>
          ▶ Run tonight's check now
        </button>
        <span className="muted small">Demo: normally runs every night at 06:00.</span>
      </div>
      {lastRun && <p className="small run-result">{lastRun}</p>}

      <h4>Sent automatically</h4>
      <ul className="log">
        {automatic.length === 0 && <li className="muted">Nothing sent yet.</li>}
        {automatic.map((e) => (
          <li key={e.id}>
            <span className="log-icon" aria-hidden>
              {e.to === "owner" ? "🔔" : "📧"}
            </span>
            <span>
              <strong>{recipient(e)}</strong>: {e.subject}
              <span className="muted small log-time">{formatDateTime(e.at)}</span>
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
