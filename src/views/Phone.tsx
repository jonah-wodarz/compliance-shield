// Simulated phone next to the dashboard (D-3). Pro: a mail app (D-6), for a subcontractor or the owner.
// Basic: no messages at all (B-7) – the phone only opens links the owner passed on, e.g. by QR code.
import { formatTime } from "../domain/format";
import type { Plan } from "../domain/plans";
import type { AppState, Email } from "../domain/types";
import { UploadPage } from "./UploadPage";

export const OWNER = "owner";

/** `who` is a subcontractor id or OWNER. */
export type PhoneScreen = { who: string; emailId?: string; token?: string };

interface Props {
  state: AppState;
  plan: Plan;
  now: number;
  screen: PhoneScreen;
  onChange: (screen: PhoneScreen) => void;
}

export function Phone({ state, plan, now, screen, onChange }: Props) {
  const isOwner = plan === "pro" && screen.who === OWNER;
  const sub = state.subcontractors.find((s) => s.id === screen.who) ?? state.subcontractors[0];
  const who = isOwner ? OWNER : sub.id;

  return (
    <div className="phone-panel">
      <div className="phone-caption">
        <span>Phone (simulated):</span>
        <select value={who} onChange={(e) => onChange({ who: e.target.value })} aria-label="Whose phone">
          {plan === "pro" && (
            <option value={OWNER}>
              {state.company.owner} (owner) – {state.company.name}
            </option>
          )}
          {state.subcontractors.map((s) => (
            <option key={s.id} value={s.id}>
              {s.contactName} – {s.name}
            </option>
          ))}
        </select>
      </div>
      <div className="phone">
        <div className="phone-notch" />
        <div className="phone-status">
          <span>{formatTime(now)}</span>
          <span>▂▄▆ 5G ▮</span>
        </div>
        <div className="phone-screen">
          {screen.token ? (
            <>
              <div className="browser-bar">🔒 shield.app/u/{screen.token.slice(0, 10)}…</div>
              <div className="phone-scroll">
                <UploadPage token={screen.token} onBack={() => onChange({ who, emailId: screen.emailId })} />
              </div>
            </>
          ) : plan === "pro" ? (
            <Inbox
              state={state}
              now={now}
              who={who}
              openId={screen.emailId}
              onOpen={(emailId) => onChange({ who, emailId })}
              onOpenLink={(token) => onChange({ who, emailId: screen.emailId, token })}
            />
          ) : (
            <LinkHome state={state} subId={sub.id} onOpenLink={(token) => onChange({ who, token })} />
          )}
        </div>
      </div>
    </div>
  );
}

function shortTime(ts: number, now: number): string {
  return new Date(ts).toDateString() === new Date(now).toDateString()
    ? formatTime(ts)
    : new Date(ts).toLocaleDateString("en-GB", { day: "numeric", month: "short" });
}

interface InboxProps {
  state: AppState;
  now: number;
  who: string;
  openId?: string;
  onOpen: (emailId: string | undefined) => void;
  onOpenLink: (token: string) => void;
}

function Inbox({ state, now, who, openId, onOpen, onOpenLink }: InboxProps) {
  const mine = (e: Email) => (who === OWNER ? e.to === "owner" : e.to === "subcontractor" && e.subcontractorId === who);
  const emails = state.emails.filter((e) => mine(e) && e.at <= now).sort((a, b) => b.at - a.at);
  const sender = (e: Email) => (e.to === "owner" ? "Compliance Shield" : `${state.company.name} via Compliance Shield`);
  const address = who === OWNER ? state.company.email : state.subcontractors.find((s) => s.id === who)?.email;
  const open = emails.find((e) => e.id === openId);

  if (open) {
    return (
      <div className="mail">
        <div className="mail-bar">
          <button className="link-btn" onClick={() => onOpen(undefined)}>
            ‹ Inbox
          </button>
        </div>
        <div className="phone-scroll mail-detail">
          <h3>{open.subject}</h3>
          <div className="mail-meta">
            <div className="avatar">{open.to === "owner" ? "CS" : "MB"}</div>
            <div>
              <strong>{sender(open)}</strong>
              <div className="muted small">
                to {address} · {shortTime(open.at, now)}
              </div>
            </div>
          </div>
          <p className="mail-text">{open.body}</p>
          {open.token && (
            <button className="btn btn-primary btn-block" onClick={() => onOpenLink(open.token!)}>
              📄 Upload documents
            </button>
          )}
          {open.automatic && <p className="muted small">Sent automatically by Compliance Shield (simulated).</p>}
        </div>
      </div>
    );
  }

  return (
    <div className="mail">
      <div className="mail-bar">
        <strong>Inbox</strong>
        <span className="muted small">{address}</span>
      </div>
      <div className="phone-scroll">
        {emails.length === 0 && <div className="mail-empty">No e-mails yet</div>}
        <ul className="mail-list">
          {emails.map((e) => (
            <li key={e.id}>
              <button onClick={() => onOpen(e.id)} className={now - e.at < 15_000 ? "mail-item mail-new" : "mail-item"}>
                <span className="mail-row">
                  <strong className="mail-from">{sender(e)}</strong>
                  <span className="muted small">{shortTime(e.at, now)}</span>
                </span>
                <span className="mail-subject">{e.subject}</span>
                <span className="mail-snippet">{e.body.replace(/\s+/g, " ").slice(0, 80)}…</span>
                {e.automatic && <span className="tag">automatic</span>}
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function LinkHome({ state, subId, onOpenLink }: { state: AppState; subId: string; onOpenLink: (token: string) => void }) {
  const links = state.requests
    .filter((r) => r.subcontractorId === subId && r.channel === "link" && !r.submittedAt)
    .sort((a, b) => b.createdAt - a.createdAt);
  return (
    <div className="link-home">
      <div className="camera-hint">
        <div className="camera-icon" aria-hidden>
          📷
        </div>
        <strong>Scan a QR code with the camera</strong>
        <span className="muted small">No app, no account – the link opens in the browser.</span>
      </div>
      <h4>Links received</h4>
      {links.length === 0 && (
        <p className="muted small">No link yet. In Basic, {state.company.owner} passes the link on himself – by QR code on site, WhatsApp, SMS or e-mail.</p>
      )}
      {links.map((r) => (
        <button key={r.token} className="link-card" onClick={() => onOpenLink(r.token)}>
          <strong>🔗 Upload for {state.company.name}</strong>
          <span>shield.app/u/{r.token.slice(0, 10)}… · tap to open</span>
        </button>
      ))}
    </div>
  );
}
