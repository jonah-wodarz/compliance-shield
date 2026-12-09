# Capabilities (L1) and Screens (L2)

Status: L1 settled (2026-12-09) · L2 first draft, built as v0.1.0 for the professor meeting on 2026-12-10

## Parts (L1)

| ID | Part | Scope |
|---|---|---|
| C-1 | **Upload page** – subcontractor's phone, opened from a link, no login | in |
| C-2 | **Simulated check** – reading → extracted fields → tax-office query → verdict, shown step by step | in |
| C-3 | **Owner dashboard** – subcontractors × four proof types, green/red, counters, "request documents" | in |
| C-4 | **Payment release** – open invoices; release blocked while a proof is missing or expired; logged override | in |
| C-5 | **Demo reset** – one click restores the starting data | in |
| C-6 | **Expiry reminders** – list of simulated WhatsApp reminders | light |
| C-7 | **Audit export** (PDF dossier) | parked |

- **C-R1** All four proof types are shown: tax exemption (§ 48b EStG), social security (§ 28e SGB IV), accident insurance (BG BAU, § 150 SGB VII), minimum wage (§ 13 MiLoG). Every type goes through the same simulated check.
- **C-R2** The demo runs on one device: dashboard and a phone frame side by side, sharing stored data (D-3).

## Screens and flow (L2, draft)

- **S-1 Demo view** (`#/`): dashboard plus a phone frame labelled as the subcontractor's phone (simulated). The phone can be hidden.
- **S-2 Owner dashboard** has three tabs: *Overview* (counters + subcontractor table), *Payments* (open invoices with release status), *Activity* (check log + reminders).
- **S-3 Upload page** (`#/upload/<token>`, also shown inside the phone frame): greeting naming the requesting firm → list of requested proofs → photo or sample certificate per proof → submit → thank-you.
- **S-4 Demo flow:** owner sees a red subcontractor with a blocked invoice → "Request documents" → the WhatsApp message appears on the phone → subcontractor opens the link and uploads → the dashboard shows the check running → the row turns green → the invoice can be released.

## Behaviour rules (L2, draft)

- **B-1** A proof's status is *missing*, *expired*, *expiring soon* (60 days or less left) or *valid*. *Expiring soon* still counts as valid.
- **B-2** A subcontractor's payment release is green only when all four proofs are valid; otherwise it is red, and the reasons are listed.
- **B-3** Releasing a red invoice needs an explicit owner override with a reason; the override is logged.
- **B-4** Every check, request, release and override appears in the activity log ("every check is documented").
- **B-5** Seed data is computed relative to today's date, so the demo never goes stale.
