// Simulated subcontractor phone: a WhatsApp-like chat and the upload page (C-2 demo, D-3).
import { useEffect, useRef } from "react";
import { formatTime } from "../domain/format";
import type { AppState } from "../domain/types";
import { UploadPage } from "./UploadPage";

export type PhoneScreen = { subId: string; token?: string };

interface Props {
  state: AppState;
  now: number;
  screen: PhoneScreen;
  onChange: (screen: PhoneScreen) => void;
}

export function Phone({ state, now, screen, onChange }: Props) {
  const sub = state.subcontractors.find((s) => s.id === screen.subId) ?? state.subcontractors[0];

  return (
    <div className="phone-panel">
      <div className="phone-caption">
        <span>Subcontractor's phone (simulated):</span>
        <select value={sub.id} onChange={(e) => onChange({ subId: e.target.value })} aria-label="Whose phone">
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
                <UploadPage token={screen.token} onBack={() => onChange({ subId: sub.id })} />
              </div>
            </>
          ) : (
            <Chat state={state} now={now} subId={sub.id} onOpenLink={(token) => onChange({ subId: sub.id, token })} />
          )}
        </div>
      </div>
    </div>
  );
}

function Chat({ state, now, subId, onOpenLink }: { state: AppState; now: number; subId: string; onOpenLink: (t: string) => void }) {
  const messages = state.messages.filter((m) => m.subcontractorId === subId && m.at <= now).sort((a, b) => a.at - b.at);
  const endRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    // Block body on purpose: newer browsers return a Promise here, which React would treat as a cleanup.
    endRef.current?.scrollIntoView({ block: "end" });
  }, [messages.length]);

  return (
    <div className="chat">
      <div className="chat-header">
        <div className="avatar">MB</div>
        <div>
          <div className="chat-title">{state.company.name}</div>
          <div className="chat-sub">Business account · via Compliance Shield</div>
        </div>
      </div>
      <div className="chat-body">
        {messages.length === 0 && <div className="chat-empty">No messages yet</div>}
        {messages.map((m) => (
          <div key={m.id} className={`bubble ${m.from === "owner" ? "bubble-in" : "bubble-out"}`}>
            <div>{m.text}</div>
            {m.token && (
              <button className="link-card" onClick={() => onOpenLink(m.token!)}>
                <strong>🔗 Secure document upload</strong>
                <span>shield.app/u/{m.token.slice(0, 10)}… · tap to open</span>
              </button>
            )}
            <div className="bubble-time">{new Date(m.at).toDateString() === new Date(now).toDateString() ? formatTime(m.at) : new Date(m.at).toLocaleDateString("en-GB")}</div>
          </div>
        ))}
        <div ref={endRef} />
      </div>
      <div className="chat-input">
        <span>Message</span>
      </div>
    </div>
  );
}
