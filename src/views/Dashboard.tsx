import { useMemo, useState } from "react";
import { LiveChecks } from "../components/LiveChecks";
import { proofStatuses, releaseDecision, runningChecks, type ProofStatus, type ReleaseDecision } from "../domain/rules";
import { PROOF_TYPES, type AppState, type Invoice, type ProofType, type Subcontractor } from "../domain/types";
import { ActivityTab } from "./ActivityTab";
import { OverviewTab } from "./OverviewTab";
import { PaymentsTab } from "./PaymentsTab";
import { SubDetail } from "./SubDetail";

/** Everything the dashboard shows about one subcontractor, derived at `now`. */
export interface SubView {
  sub: Subcontractor;
  statuses: Record<ProofType, ProofStatus>;
  decision: ReleaseDecision;
  openInvoices: Invoice[];
  needsAction: boolean;
}

type Tab = "overview" | "payments" | "activity";

interface Props {
  state: AppState;
  now: number;
  today: string;
  onRequest: (subId: string) => void;
  onPay: (invoiceId: string, overrideReason?: string) => void;
}

export function Dashboard({ state, now, today, onRequest, onPay }: Props) {
  const [tab, setTab] = useState<Tab>("overview");
  const [openSub, setOpenSub] = useState<string | null>(null);

  const views = useMemo<SubView[]>(
    () =>
      state.subcontractors
        .map((sub) => {
          const statuses = proofStatuses(sub, today, runningChecks(state, sub.id, now));
          return {
            sub,
            statuses,
            decision: releaseDecision(statuses),
            openInvoices: state.invoices.filter((i) => i.subcontractorId === sub.id && !i.paidAt),
            needsAction: PROOF_TYPES.some((t) => statuses[t] !== "valid" && statuses[t] !== "checking"),
          };
        }),
    // No sorting: rows keep the seed order so nothing jumps around during a live demo.
    [state, now, today],
  );

  const blockedCount = views.filter((v) => !v.decision.released && v.openInvoices.length > 0).length;
  const detail = views.find((v) => v.sub.id === openSub);

  return (
    <main className="dashboard">
      <nav className="tabs" role="tablist">
        <TabButton id="overview" current={tab} onSelect={setTab}>
          Overview
        </TabButton>
        <TabButton id="payments" current={tab} onSelect={setTab}>
          Payments {blockedCount > 0 && <span className="badge">{blockedCount}</span>}
        </TabButton>
        <TabButton id="activity" current={tab} onSelect={setTab}>
          Activity & reminders
        </TabButton>
      </nav>

      <LiveChecks state={state} now={now} today={today} />

      {tab === "overview" && <OverviewTab views={views} today={today} onOpen={setOpenSub} onRequest={onRequest} />}
      {tab === "payments" && <PaymentsTab views={views} invoices={state.invoices} onPay={onPay} onRequest={onRequest} />}
      {tab === "activity" && <ActivityTab state={state} now={now} today={today} />}

      {detail && (
        <SubDetail
          view={detail}
          state={state}
          now={now}
          today={today}
          onClose={() => setOpenSub(null)}
          onRequest={() => onRequest(detail.sub.id)}
        />
      )}
    </main>
  );
}

function TabButton({ id, current, onSelect, children }: { id: Tab; current: Tab; onSelect: (t: Tab) => void; children: React.ReactNode }) {
  return (
    <button role="tab" aria-selected={id === current} className={`tab ${id === current ? "tab-active" : ""}`} onClick={() => onSelect(id)}>
      {children}
    </button>
  );
}
