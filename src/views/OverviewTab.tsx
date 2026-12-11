import { useState } from "react";
import { formatEuro } from "../domain/format";
import { canAddSubcontractor, PLAN_INFO, type Plan } from "../domain/plans";
import { PROOF_INFO } from "../domain/proofTypes";
import { EXPIRING_WINDOW_DAYS, TAX_WITHHOLDING_RATE } from "../domain/rules";
import { PROOF_TYPES } from "../domain/types";
import { ProofChip, ReleasePill } from "../components/Status";
import { AddSubDialog } from "./AddSubDialog";
import type { SubView } from "./Dashboard";

interface Props {
  views: SubView[];
  plan: Plan;
  today: string;
  onOpen: (subId: string) => void;
  onRequest: (subId: string) => void;
}

export function OverviewTab({ views, plan, today, onOpen, onRequest }: Props) {
  const [adding, setAdding] = useState(false);
  const limit = PLAN_INFO[plan].slotLimit;
  const canAdd = canAddSubcontractor(plan, views.length);
  const openInvoices = views.flatMap((v) => v.openInvoices.map((inv) => ({ inv, v })));
  const blocked = openInvoices.filter(({ v }) => !v.decision.released);
  const ready = openInvoices.filter(({ v }) => v.decision.released);
  const onHold = blocked.reduce((sum, { inv }) => sum + inv.amount, 0);
  const taxRisk = blocked.filter(({ v }) => v.decision.taxRisk).reduce((sum, { inv }) => sum + inv.amount * TAX_WITHHOLDING_RATE, 0);
  const expiring = views.reduce((n, v) => n + PROOF_TYPES.filter((t) => v.statuses[t] === "expiring").length, 0);

  return (
    <>
      <div className="kpis">
        {limit === null ? (
          <Kpi label="Active subcontractors" value={String(views.length)} sub="unlimited slots (Pro)" />
        ) : (
          <Kpi label="Subcontractor slots" value={`${views.length} / ${limit}`} sub="Basic plan · Pro: unlimited" />
        )}
        <Kpi label="Payments ready to release" value={String(ready.length)} tone="ok" />
        <Kpi label="Payments blocked" value={String(blocked.length)} sub={`${formatEuro(onHold)} on hold`} tone={blocked.length ? "bad" : undefined} />
        <Kpi label="Tax liability at stake" value={formatEuro(taxRisk)} sub="15 % of blocked payments (§ 48b EStG)" tone={taxRisk ? "bad" : "ok"} />
        <Kpi label="Proofs expiring soon" value={String(expiring)} sub={`within ${EXPIRING_WINDOW_DAYS} days${PLAN_INFO[plan].automaticEmails ? " · reminders e-mailed" : ""}`} tone={expiring ? "warn" : undefined} />
      </div>

      <div className="table-toolbar">
        <h3>Subcontractors</h3>
        <button className="btn btn-secondary btn-small" disabled={!canAdd} title={canAdd ? undefined : "All Basic slots used – upgrade to Pro"} onClick={() => setAdding(true)}>
          + Add subcontractor
        </button>
      </div>

      <div className="card table-card">
        <table className="subs">
          <thead>
            <tr>
              <th>Subcontractor</th>
              {PROOF_TYPES.map((t) => (
                <th key={t}>
                  {PROOF_INFO[t].label}
                  <span className="th-law">{PROOF_INFO[t].law}</span>
                </th>
              ))}
              <th>Payment release</th>
            </tr>
          </thead>
          <tbody>
            {views.map((v) => (
              <tr key={v.sub.id} onClick={() => onOpen(v.sub.id)} className={v.decision.released ? "" : "row-blocked"}>
                <td>
                  <div className="sub-name">{v.sub.name}</div>
                  <div className="muted small">{v.sub.trade}</div>
                </td>
                {PROOF_TYPES.map((t) => (
                  <td key={t}>
                    <ProofChip status={v.statuses[t]} proof={v.sub.proofs[t]} today={today} />
                  </td>
                ))}
                <td>
                  <div className="release-cell">
                  <ReleasePill decision={v.decision} />
                  {v.needsAction && (
                    <button
                      className={v.decision.released ? "btn btn-secondary btn-small" : "btn btn-primary btn-small"}
                      onClick={(e) => {
                        e.stopPropagation();
                        onRequest(v.sub.id);
                      }}
                    >
                      Request documents
                    </button>
                  )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {adding && <AddSubDialog onClose={() => setAdding(false)} />}
    </>
  );
}

function Kpi({ label, value, sub, tone }: { label: string; value: string; sub?: string; tone?: "ok" | "bad" | "warn" }) {
  return (
    <div className={`card kpi ${tone ? `kpi-${tone}` : ""}`}>
      <div className="kpi-label">{label}</div>
      <div className="kpi-value">{value}</div>
      {sub && <div className="kpi-sub">{sub}</div>}
    </div>
  );
}
