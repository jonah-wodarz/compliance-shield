// Subcontractor's no-login upload page (C-1, S-3).
import { useState } from "react";
import { sampleDocumentUrl, shrinkPhoto } from "../components/sampleDocument";
import { submitUpload, type UploadItem } from "../domain/actions";
import { toIsoDate } from "../domain/dates";
import { PROOF_INFO } from "../domain/proofTypes";
import { documentDetails } from "../domain/simulation";
import type { ProofType, UploadSource } from "../domain/types";
import { update, useAppState } from "../state/store";

interface Props {
  token: string;
  /** Shown inside the demo phone: offers a way back to the inbox or home screen. */
  onBack?: () => void;
}

export function UploadPage({ token, onBack }: Props) {
  const state = useAppState();
  const [items, setItems] = useState<Partial<Record<ProofType, UploadItem>>>({});
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const request = state.requests.find((r) => r.token === token);
  const sub = request && state.subcontractors.find((s) => s.id === request.subcontractorId);

  if (!request || !sub) {
    return (
      <div className="upload">
        <UploadHeader company={state.company.name} />
        <div className="upload-body">
          <h2>Link not found</h2>
          <p className="muted">
            This upload link is invalid or was created on another device. In this prototype, links only work on the device that sent
            them.
          </p>
        </div>
      </div>
    );
  }

  const today = toIsoDate(Date.now());
  const chosen = request.proofTypes.filter((t) => items[t]);

  const pickSample = (type: ProofType, source: Exclude<UploadSource, "photo">) => {
    const imageUrl = sampleDocumentUrl(type, sub.name, documentDetails(sub, type, source, today));
    setItems((prev) => ({ ...prev, [type]: { type, source, imageUrl } }));
  };

  const pickPhoto = async (type: ProofType, file: File | undefined) => {
    if (!file) return;
    try {
      const imageUrl = await shrinkPhoto(file);
      setItems((prev) => ({ ...prev, [type]: { type, source: "photo", imageUrl } }));
      setError(null);
    } catch {
      setError("That file could not be read as a photo. Please try again.");
    }
  };

  const submit = () => {
    const list = chosen.map((t) => items[t]!);
    update((s) => submitUpload(s, token, list, Date.now()));
    setSubmitted(true);
  };

  if (submitted) {
    return (
      <div className="upload">
        <UploadHeader company={state.company.name} />
        <div className="upload-body upload-done">
          <div className="done-icon">✓</div>
          <h2>Thank you, {sub.contactName.split(" ")[0]}!</h2>
          <p>
            {chosen.length} document{chosen.length === 1 ? " is" : "s are"} being checked now.{" "}
            {request.channel === "email"
              ? "You will get an e-mail with the result in a few seconds."
              : `${state.company.name} sees the result right away. You can close this page.`}
          </p>
          {onBack && (
            <button className="btn btn-ok" onClick={onBack}>
              {request.channel === "email" ? "Back to inbox" : "Close"}
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="upload">
      <UploadHeader company={state.company.name} />
      <div className="upload-body">
        <p className="upload-greeting">
          Hello {sub.contactName.split(" ")[0]}, <strong>{state.company.name}</strong> needs {request.proofTypes.length === 1 ? "this document" : "these documents"} from{" "}
          {sub.name}:
        </p>

        {request.proofTypes.map((type) => {
          const info = PROOF_INFO[type];
          const item = items[type];
          return (
            <div key={type} className={`upload-item ${item ? "upload-item-ready" : ""}`}>
              <div className="upload-item-title">
                {info.document}
                <span className="muted small">{info.law}</span>
              </div>
              {item ? (
                <div className="upload-preview">
                  <img src={item.imageUrl} alt={`${info.document} preview`} />
                  <div>
                    <div className="ok-text">✓ Ready to send</div>
                    <button className="link-btn" onClick={() => setItems((prev) => ({ ...prev, [type]: undefined }))}>
                      Change
                    </button>
                  </div>
                </div>
              ) : (
                <div className="upload-actions">
                  <label className="btn btn-primary btn-block">
                    📷 Take photo
                    <input type="file" accept="image/*" capture="environment" hidden onChange={(e) => pickPhoto(type, e.target.files?.[0])} />
                  </label>
                  <div className="demo-samples">
                    <span className="muted small">Demo:</span>
                    <button className="link-btn" onClick={() => pickSample(type, "sampleValid")}>
                      use valid sample
                    </button>
                    <button className="link-btn" onClick={() => pickSample(type, "sampleExpired")}>
                      use expired sample
                    </button>
                  </div>
                </div>
              )}
            </div>
          );
        })}

        {error && <p className="reason small">{error}</p>}

        <button className="btn btn-ok btn-block" disabled={chosen.length === 0} onClick={submit}>
          Send {chosen.length || ""} document{chosen.length === 1 ? "" : "s"}
        </button>
        <p className="muted small center">🔒 No account needed · Only shared with {state.company.name}</p>
      </div>
    </div>
  );
}

function UploadHeader({ company }: { company: string }) {
  return (
    <header className="upload-header">
      <Shield />
      <div>
        <div className="upload-brand">Compliance Shield</div>
        <div className="small">Secure upload for {company}</div>
      </div>
    </header>
  );
}

export function Shield({ size = 22 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden>
      <path d="M16 2 4 7v8c0 7.5 5.1 13.4 12 15 6.9-1.6 12-7.5 12-15V7z" fill="currentColor" />
      <path d="m10 16 4 4 8-8" stroke="white" strokeWidth="3" fill="none" />
    </svg>
  );
}
