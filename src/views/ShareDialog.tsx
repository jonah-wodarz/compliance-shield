// Basic plan (B-7, C-9): the owner gets a link and a QR code and passes them on himself.
import { useState } from "react";
import { PseudoQr } from "../components/PseudoQr";
import { PROOF_INFO } from "../domain/proofTypes";
import type { Subcontractor, UploadRequest } from "../domain/types";
import { uploadUrl } from "../state/route";

interface Props {
  sub: Subcontractor;
  request: UploadRequest;
  onSimulateScan: () => void;
  onClose: () => void;
}

export function ShareDialog({ sub, request, onSimulateScan, onClose }: Props) {
  const [copied, setCopied] = useState(false);
  const url = uploadUrl(request.token);
  const firstName = sub.contactName.split(" ")[0];

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal share" role="dialog" aria-modal="true" aria-label={`Upload link for ${sub.name}`} onClick={(e) => e.stopPropagation()}>
        <h2>Upload link for {sub.name}</h2>
        <p className="muted">
          Asks for: {request.proofTypes.map((t) => PROOF_INFO[t].document).join(", ")}
        </p>
        <div className="share-body">
          <div className="share-qr">
            <PseudoQr />
            <span className="muted small">Sample code – not scannable in the prototype</span>
          </div>
          <div className="share-text">
            <p>
              <strong>Let {firstName} scan the code on site</strong>, or send the link through any channel you already use – WhatsApp, SMS or
              e-mail.
            </p>
            <div className="share-link">
              <input readOnly value={url} aria-label="Upload link" onFocus={(e) => e.target.select()} />
              <button className="btn btn-secondary btn-small" onClick={copy}>
                {copied ? "Copied ✓" : "Copy link"}
              </button>
            </div>
            <p className="muted small">Basic plan: nothing is sent automatically. Pro e-mails the link for you.</p>
          </div>
        </div>
        <div className="btn-row end">
          <button className="btn btn-ghost" onClick={onClose}>
            Done
          </button>
          <button className="btn btn-primary" onClick={onSimulateScan}>
            Demo: {firstName} scans the code →
          </button>
        </div>
      </div>
    </div>
  );
}
