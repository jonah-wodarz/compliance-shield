// Shows running and just-finished checks step by step (C-2).
import { formatDate } from "../domain/format";
import { PROOF_INFO } from "../domain/proofTypes";
import { CHECK_STEP_COUNT, checkSteps, stepsDone } from "../domain/simulation";
import type { AppState } from "../domain/types";

/** How long a finished check stays visible, in ms. */
const LINGER_MS = 12_000;

export function LiveChecks({ state, now, today }: { state: AppState; now: number; today: string }) {
  const visible = state.checks.filter((c) => c.startedAt <= now && now < c.finishedAt + LINGER_MS);
  if (visible.length === 0) return null;

  return (
    <section className="live-checks" aria-live="polite">
      {visible.map((run) => {
        const sub = state.subcontractors.find((s) => s.id === run.subcontractorId);
        const ok = run.result.validUntil >= today;
        const steps = checkSteps(run, sub?.name ?? "", ok, formatDate(run.result.validUntil));
        const done = stepsDone(run, now);
        const finished = done >= CHECK_STEP_COUNT;
        return (
          <div key={run.id} className={`check-card ${finished ? (ok ? "check-ok" : "check-fail") : ""}`}>
            <div className="check-head">
              <strong>
                {finished ? (ok ? "Check passed" : "Check failed") : "Checking document"} · {sub?.name}
              </strong>
              <span className="muted">{PROOF_INFO[run.proofType].document} · simulated AI check</span>
            </div>
            <ol className="steps">
              {steps.map((step, i) => {
                const state = i < done ? "done" : i === done ? "active" : "todo";
                const failed = state === "done" && i === steps.length - 1 && !ok;
                return (
                  <li key={i} className={`step step-${failed ? "fail" : state}`}>
                    <span className="step-dot">{state === "active" ? <span className="spinner" /> : failed ? "✕" : state === "done" ? "✓" : ""}</span>
                    <span>
                      <span className="step-label">{step.label}</span>
                      {state === "done" && step.detail && <span className="step-detail">{step.detail}</span>}
                    </span>
                  </li>
                );
              })}
            </ol>
            {run.result.imageUrl && <img className="check-thumb" src={run.result.imageUrl} alt="Uploaded document" />}
          </div>
        );
      })}
    </section>
  );
}
