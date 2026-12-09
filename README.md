# Compliance Shield – Prototype

Clickable prototype for the course *Real Project Digitalization*: subcontractor compliance for owner-run construction firms in Germany.

Before paying a subcontractor, the owner needs valid proofs (tax exemption certificate § 48b EStG, social security, BG BAU, minimum wage). Without them, he is personally liable – e.g. 15 % of the invoice to the tax office. The prototype shows how the proofs get from the subcontractor's phone to a green/red payment decision:

1. **Request** – the owner sends a no-login upload link via WhatsApp.
2. **Upload** – the subcontractor photographs the certificate on the phone.
3. **Check** – the document is read and checked (simulated AI and tax-office query).
4. **Decide** – the payment release turns green, or stays red until the owner overrides it (logged).

> **Everything is simulated.** No real AI, tax-office (BZSt) or WhatsApp service is called; all data is fictional and stays in your browser.

## Demo script (about 1 minute)

1. *Overview*: Weber Roofing is red – the tax exemption expired, €80,000 payment blocked, €12,000 tax liability at stake.
2. Click **Request documents** on Weber → the WhatsApp message appears on the phone on the right.
3. On the phone, tap **Secure document upload** → **use valid sample** → **Send 1 document**.
4. Watch the check run on the dashboard; Weber turns green.
5. *Payments* → **Release payment**. *Activity* shows every step documented.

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
| `docs/` | Design docs: vision, capabilities, decisions, open questions |

Deployment: every push to `main` builds and publishes to GitHub Pages (`.github/workflows/deploy.yml`).
