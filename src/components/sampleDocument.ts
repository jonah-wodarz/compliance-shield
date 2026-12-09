// Renders a clearly marked SAMPLE certificate as an SVG data URL, for the upload demo.
import { formatDate } from "../domain/format";
import { PROOF_INFO } from "../domain/proofTypes";
import type { DocumentDetails } from "../domain/simulation";
import type { ProofType } from "../domain/types";

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

export function sampleDocumentUrl(type: ProofType, companyName: string, details: DocumentDetails): string {
  const info = PROOF_INFO[type];
  const lines = [
    ["Issued to", companyName],
    ["Reference", details.documentNumber],
    ["Issuer", details.issuer],
    ["Valid until", formatDate(details.validUntil)],
  ];
  const rows = lines
    .map(
      ([k, v], i) =>
        `<text x="40" y="${200 + i * 34}" font-size="15" fill="#555">${esc(k)}</text>` +
        `<text x="170" y="${200 + i * 34}" font-size="15" font-weight="600" fill="#111">${esc(v)}</text>`,
    )
    .join("");
  const filler = Array.from({ length: 7 }, (_, i) =>
    `<rect x="40" y="${360 + i * 18}" width="${300 - (i % 3) * 50}" height="7" rx="3" fill="#ddd"/>`,
  ).join("");

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="420" height="560" viewBox="0 0 420 560" font-family="Georgia, serif">
<rect width="420" height="560" fill="#fdfdfb"/>
<rect x="14" y="14" width="392" height="532" fill="none" stroke="#c9c9c0" stroke-width="2"/>
<text x="40" y="70" font-size="13" fill="#666" letter-spacing="2">CERTIFICATE · ${esc(info.law)}</text>
<text x="40" y="110" font-size="24" font-weight="700" fill="#1c2b45">${esc(info.document)}</text>
<line x1="40" y1="135" x2="380" y2="135" stroke="#c9c9c0"/>
${rows}
${filler}
<circle cx="320" cy="480" r="38" fill="none" stroke="#6b7fa8" stroke-width="3"/>
<text x="320" y="485" font-size="11" fill="#6b7fa8" text-anchor="middle">STAMP</text>
<text x="210" y="330" font-size="64" font-weight="700" fill="#d33" fill-opacity="0.13" text-anchor="middle" transform="rotate(-28 210 330)">SAMPLE</text>
</svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

/** Shrinks a photo to a small JPEG data URL so it fits into localStorage. */
export function shrinkPhoto(file: File, maxSize = 640): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(reader.error);
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error("Not an image"));
      img.onload = () => {
        const scale = Math.min(1, maxSize / Math.max(img.width, img.height));
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        canvas.getContext("2d")!.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", 0.7));
      };
      img.src = reader.result as string;
    };
    reader.readAsDataURL(file);
  });
}
