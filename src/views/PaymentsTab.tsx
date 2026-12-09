import { useState } from "react";
import { toIsoDate } from "../domain/dates";
import { formatDate, formatEuro } from "../domain/format";
import { TAX_WITHHOLDING_RATE } from "../domain/rules";
import type { Invoice } from "../domain/types";
import type { SubView } from "./Dashboard";

interface Props {
  views: SubView[];
  invoices: Invoice[];
  onPay: (invoiceId: string, overrideReason?: string) => void;
  onRequest: (subId: string) => void;
}

export function PaymentsTab({ views, invoices, onPay, onRequest }: Props) {
  const [overrideFor, setOverrideFor] = useState<Invoice | null>(null);
  const sorted = [...invoices].sort((a, b) => Number(!!a.paidAt) - Number(!!b.paidAt) || b.issuedOn.localeCompare(a.issuedOn));

  return (
    <div className="card table-card">
      <table className="payments">
        <thead>
          <tr>
            <th>Subcontractor</th>
            <th>Invoice</th>
            <th className="num">Amount</th>
            <th>Status</th>
            <th aria-label="Actions" />
          </tr>
        </thead>
        <tbody>
          {sorted.map((inv) => {
            const v = views.find((x) => x.sub.id === inv.subcontractorId)!;
            return (
              <tr key={inv.id}>
                <td className="sub-name">{v.sub.name}</td>
                <td>
                  {inv.description}
                  <div className="muted small">Received {formatDate(inv.issuedOn)}</div>
                </td>
                <td className="num strong">{formatEuro(inv.amount)}</td>
                <td>
                  {inv.paidAt ? (
                    <>
                      <span className={`pill ${inv.overrideReason ? "pill-warn" : "pill-paid"}`}>
                        {inv.overrideReason ? "Paid by override" : "Paid"}
                      </span>
                      <div className="muted small">{formatDate(toIsoDate(inv.paidAt))}</div>
                    </>
                  ) : v.decision.released ? (
                    <span className="pill pill-ok">● Ready – all proofs valid</span>
                  ) : (
                    <>
                      <span className="pill pill-blocked">● Blocked</span>
                      <div className="small reason">{v.decision.reasons.join(" · ")}</div>
                      {v.decision.taxRisk && (
                        <div className="small reason">
                          Paying now risks {formatEuro(inv.amount * TAX_WITHHOLDING_RATE)} tax liability
                        </div>
                      )}
                    </>
                  )}
                </td>
                <td className="actions">
                  {!inv.paidAt && v.decision.released && (
                    <button className="btn btn-ok btn-small" onClick={() => onPay(inv.id)}>
                      Release payment
                    </button>
                  )}
                  {!inv.paidAt && !v.decision.released && (
                    <div className="btn-row">
                      <button className="btn btn-primary btn-small" onClick={() => onRequest(v.sub.id)}>
                        Request documents
                      </button>
                      <button className="btn btn-ghost btn-small" onClick={() => setOverrideFor(inv)}>
                        Override…
                      </button>
                    </div>
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      {overrideFor && (
        <OverrideDialog
          invoice={overrideFor}
          view={views.find((x) => x.sub.id === overrideFor.subcontractorId)!}
          onCancel={() => setOverrideFor(null)}
          onConfirm={(reason) => {
            onPay(overrideFor.id, reason);
            setOverrideFor(null);
          }}
        />
      )}
    </div>
  );
}

function OverrideDialog({
  invoice,
  view,
  onCancel,
  onConfirm,
}: {
  invoice: Invoice;
  view: SubView;
  onCancel: () => void;
  onConfirm: (reason: string) => void;
}) {
  const [reason, setReason] = useState("");
  return (
    <div className="modal-backdrop" onClick={onCancel}>
      <div className="modal" role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
        <h3>Pay {formatEuro(invoice.amount)} to {view.sub.name} anyway?</h3>
        <p>
          Not all proofs are valid: <strong>{view.decision.reasons.join(", ")}</strong>.
        </p>
        {view.decision.taxRisk && (
          <p className="reason">
            Without a valid tax exemption certificate, you are liable for 15 % of the payment ({formatEuro(invoice.amount * TAX_WITHHOLDING_RATE)}).
          </p>
        )}
        <label className="field">
          Reason (saved in the activity log)
          <textarea value={reason} onChange={(e) => setReason(e.target.value)} rows={3} autoFocus />
        </label>
        <div className="btn-row end">
          <button className="btn btn-ghost" onClick={onCancel}>
            Cancel
          </button>
          <button className="btn btn-danger" disabled={!reason.trim()} onClick={() => onConfirm(reason)}>
            Pay despite missing proofs
          </button>
        </div>
      </div>
    </div>
  );
}
