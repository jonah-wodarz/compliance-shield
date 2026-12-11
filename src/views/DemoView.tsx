// Demo view (S-1): owner dashboard plus the simulated phone, for the plan in the address (D-5).
import { useEffect, useState } from "react";
import { payInvoice, requestDocuments, setOwnerAlerts } from "../domain/actions";
import { runNightlyCheck } from "../domain/automation";
import { toIsoDate } from "../domain/dates";
import { PLAN_INFO, type Plan } from "../domain/plans";
import { planHash, uploadUrl } from "../state/route";
import { getState, resetDemo, update, useAppState, useNow } from "../state/store";
import { Dashboard } from "./Dashboard";
import { OWNER, Phone, type PhoneScreen } from "./Phone";
import { ShareDialog } from "./ShareDialog";
import { Shield } from "./UploadPage";

interface Toast {
  text: string;
  url: string;
}

const START_SCREEN: PhoneScreen = { who: "weber" };

export function DemoView({ plan }: { plan: Plan }) {
  const state = useAppState();
  const now = useNow();
  const today = toIsoDate(now);
  const [showPhone, setShowPhone] = useState(true);
  const [phone, setPhone] = useState<PhoneScreen>(START_SCREEN);
  const [shareToken, setShareToken] = useState<string | null>(null);
  const [toast, setToast] = useState<Toast | null>(null);

  useEffect(() => {
    if (!toast) return;
    const id = window.setTimeout(() => setToast(null), 10_000);
    return () => window.clearTimeout(id);
  }, [toast]);

  // Switching plans closes plan-specific overlays and leaves the owner's inbox (Pro only).
  useEffect(() => {
    setShareToken(null);
    setToast(null);
    setPhone((p) => (p.who === OWNER ? START_SCREEN : { who: p.who }));
  }, [plan]);

  const onRequest = (subId: string) => {
    const result = requestDocuments(getState(), subId, Date.now(), PLAN_INFO[plan].automaticEmails ? "email" : "link");
    update(() => result.state);
    setPhone({ who: subId });
    if (plan === "basic") {
      setShareToken(result.token);
    } else {
      const sub = result.state.subcontractors.find((s) => s.id === subId)!;
      setShowPhone(true);
      setToast({ text: `E-mail with upload link sent to ${sub.contactName} (${sub.email})`, url: uploadUrl(result.token) });
    }
  };

  const onPay = (invoiceId: string, overrideReason?: string) => {
    update((s) => payInvoice(s, invoiceId, Date.now(), overrideReason));
  };

  const onRunNightly = () => {
    const result = runNightlyCheck(getState(), Date.now());
    update(() => result.state);
    const first = result.sent.find((e) => e.to === "owner") ?? result.sent[0];
    if (first) {
      setShowPhone(true);
      setPhone({ who: first.to === "owner" ? OWNER : first.subcontractorId! });
    }
    return result.sent;
  };

  const share = shareToken ? state.requests.find((r) => r.token === shareToken) : undefined;
  const shareSub = share && state.subcontractors.find((s) => s.id === share.subcontractorId);

  return (
    <div className={`app plan-${plan} ${showPhone ? "with-phone" : ""}`}>
      <header className="topbar">
        <div className="brand">
          <Shield size={26} />
          <span>Compliance Shield</span>
        </div>
        <div className="plan-switch" role="group" aria-label="Plan">
          {(Object.keys(PLAN_INFO) as Plan[]).map((p) => (
            <a key={p} href={planHash(p)} className={p === plan ? "plan-active" : ""} aria-current={p === plan ? "page" : undefined}>
              {PLAN_INFO[p].label}
            </a>
          ))}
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
                setPhone(START_SCREEN);
                setShareToken(null);
                setToast(null);
              }
            }}
          >
            Reset demo
          </button>
        </div>
      </header>

      <div className="layout">
        <Dashboard
          state={state}
          plan={plan}
          now={now}
          today={today}
          onRequest={onRequest}
          onPay={onPay}
          onRunNightly={onRunNightly}
          onOwnerAlerts={(on) => update((s) => setOwnerAlerts(s, on, Date.now()))}
        />
        {showPhone && <Phone state={state} plan={plan} now={now} screen={phone} onChange={setPhone} />}
      </div>

      {share && shareSub && (
        <ShareDialog
          sub={shareSub}
          request={share}
          onClose={() => setShareToken(null)}
          onSimulateScan={() => {
            setShowPhone(true);
            setPhone({ who: shareSub.id, token: share.token });
            setShareToken(null);
          }}
        />
      )}

      {toast && (
        <div className="toast" role="status">
          <div>
            <strong>{toast.text}</strong> (simulated)
          </div>
          <div className="toast-actions">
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
