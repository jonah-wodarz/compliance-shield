# Compliance Shield – Prototype

Clickable prototype for the course *Real Project Digitalization*: subcontractor compliance for owner-run construction firms in Germany.

Before paying a subcontractor, the owner needs valid proofs (tax exemption certificate § 48b EStG, social security, BG BAU, minimum wage). Without them, he is personally liable – e.g. 15 % of the invoice to the tax office. The prototype shows how the proofs get from the subcontractor's phone to a green/red payment decision:

1. **Request** – Basic: the owner shows a QR code or passes on a no-login link himself. Pro: the link goes out by e-mail automatically, well before a proof expires.
2. **Upload** – the subcontractor photographs the certificate on the phone.
3. **Check** – the document is read and checked (simulated AI and tax-office query).
4. **Decide** – the payment release turns green, or stays red until the owner overrides it (logged).

Two plans, switchable in the top bar: **Basic** (up to 10 subcontractors, manual links and QR codes) and **Pro** (unlimited, automatic e-mails to subcontractors, optional warning e-mail to the owner).

> **Everything is simulated.** No real AI, tax-office (BZSt) query or e-mail is sent; the QR code is a fixed sample picture. All data is fictional and stays in your browser.

## Demo script (about 1 minute)

**Basic** (opens by default):

1. *Overview*: Weber Roofing is red – the tax exemption expired, €80,000 payment blocked, €12,000 tax liability at stake.
2. Click **Request documents** on Weber → link and QR code to hand over.
3. **Demo: Jan scans the code** → on the phone: **use valid sample** → **Send 1 document**.
4. Watch the check run on the dashboard; Weber turns green. *Payments* → **Release payment**.

**Pro** (switch top left, after **Reset demo**):

1. The phone shows Jan Weber's inbox – automatic reminders before and after the expiry. Open the latest one → **Upload documents** → valid sample → send. Weber turns green; the result e-mail arrives.
2. *Activity & automation*: tick **Warn me by e-mail** → **Run tonight's check now** → a reminder goes to Yilmaz, and the warning lands in the owner's inbox on the phone.

**Reset demo** (top right) restores the starting data.

## Run locally

```bash
npm install
npm run dev      # development server
npm test         # unit tests for the business rules
npm run build    # static build in dist/
```

## Project layout

| Path | Content |
|---|---|
| `src/domain/` | Business rules, simulation and seed data – pure TypeScript, unit-tested |
| `src/state/` | Store (localStorage, synced across tabs) and hash routing |
| `src/views/`, `src/components/` | React UI |
| `docs/` | Design docs: vision, capabilities, decisions, open questions, legal Q&A prep |

Deployment: every push to `main` builds and publishes to GitHub Pages (`.github/workflows/deploy.yml`).
