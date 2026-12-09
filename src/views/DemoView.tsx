// Demo view (S-1): owner dashboard plus the simulated subcontractor phone.
import { useEffect, useState } from "react";
import { payInvoice, requestDocuments } from "../domain/actions";
import { toIsoDate } from "../domain/dates";
import { resetDemo, update, useAppState, useNow, getState } from "../state/store";
import { uploadUrl } from "../state/route";
import { Dashboard } from "./Dashboard";
import { Phone, type PhoneScreen } from "./Phone";
import { Shield } from "./UploadPage";

interface Toast {
  subName: string;
  text: string;
  url: string;
}

export function DemoView() {
  const state = useAppState();
  const now = useNow();
  const today = toIsoDate(now);
  const [showPhone, setShowPhone] = useState(true);
  const [phone, setPhone] = useState<PhoneScreen>({ subId: "weber" });
  const [toast, setToast] = useState<Toast | null>(null);

  useEffect(() => {
    if (!toast) return;
    const id = window.setTimeout(() => setToast(null), 10_000);
    return () => window.clearTimeout(id);
  }, [toast]);

  const onRequest = (subId: string) => {
    const result = requestDocuments(getState(), subId, Date.now());
    update(() => result.state);
    const sub = result.state.subcontractors.find((s) => s.id === subId)!;
    const message = result.state.messages.at(-1)!;
    setPhone({ subId });
    setShowPhone(true);
    setToast({ subName: sub.name, text: message.text, url: uploadUrl(result.token) });
  };

  const onPay = (invoiceId: string, overrideReason?: string) => {
    update((s) => payInvoice(s, invoiceId, Date.now(), overrideReason));
  };

  return (
    <div className={`app ${showPhone ? "with-phone" : ""}`}>
      <header className="topbar">
        <div className="brand">
          <Shield size={26} />
          <span>Compliance Shield</span>
        </div>
        <div className="company">
          {state.company.name} · Owner: {state.company.owner}
        </div>
        <div className="topbar-actions">
          <span className="proto-badge" title="All checks and messages are simulated">
            Prototype · simulated data
          </span>
          <button className="btn btn-topbar" onClick={() => setShowPhone((v) => !v)}>
            {showPhone ? "Hide phone" : "Show phone"}
          </button>
          <button
            className="btn btn-topbar"
            onClick={() => {
              if (window.confirm("Reset the demo to its starting data?")) {
                resetDemo();
                setPhone({ subId: "weber" });
                setToast(null);
              }
            }}
          >
            Reset demo
          </button>
        </div>
      </header>

      <div className="layout">
        <Dashboard state={state} now={now} today={today} onRequest={onRequest} onPay={onPay} />
        {showPhone && <Phone state={state} now={now} screen={phone} onChange={setPhone} />}
      </div>

      {toast && (
        <div className="toast" role="status">
          <div>
            <strong>Upload link sent to {toast.subName}</strong> (simulated WhatsApp message)
          </div>
          <div className="toast-actions">
            <a className="link-btn" href={`https://wa.me/?text=${encodeURIComponent(`${toast.text} ${toast.url}`)}`} target="_blank" rel="noreferrer">
              Share via real WhatsApp ↗
            </a>
            <button className="link-btn" onClick={() => navigator.clipboard?.writeText(toast.url)}>
              Copy link
            </button>
            <button className="btn btn-ghost btn-small" onClick={() => setToast(null)} aria-label="Dismiss">
              ✕
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
