# Capabilities (L1) and Screens (L2)

Status: L1 settled, plans added 2026-12-11 (D-5) · L2 draft, built as v0.2.0

## Parts (L1)

| ID | Part | Scope |
|---|---|---|
| C-1 | **Upload page** – subcontractor's phone, opened from a link, no login | in |
| C-2 | **Simulated check** – reading → extracted fields → tax-office query → verdict, shown step by step | in |
| C-3 | **Owner dashboard** – subcontractors × four proof types, green/red, counters, "request documents" | in |
| C-4 | **Payment release** – open invoices; release blocked while a proof is missing or expired; logged override | in |
| C-5 | **Demo reset** – one click restores the starting data | in |
| C-6 | **Automatic e-mail requests and reminders** – Pro only, simulated sending (D-6, D-7) | in |
| C-7 | **Audit export** (PDF dossier) | parked |
| C-8 | **Plans** – Basic and Pro interfaces, switchable in the demo (D-5) | in |
| C-9 | **Link & QR hand-off** – Basic: the owner copies a link or shows a QR code (D-6) | in |

- **C-R1** All four proof types are shown: tax exemption (§ 48b EStG), social security (§ 28e SGB IV), accident insurance (BG BAU, § 150 SGB VII), minimum wage (§ 13 MiLoG). Every type goes through the same simulated check.
- **C-R2** The demo runs on one device: dashboard and a phone frame side by side, sharing stored data (D-3).
- **C-R3** Both plans use one data set; Basic hides the Pro-only records (e-mails and their log entries).

## Screens and flow (L2, draft)

- **S-1 Demo view** (`#/basic`, default, and `#/pro`): plan switch in the top bar, dashboard, and a simulated phone that can be hidden. Pro's phone shows the mail inbox of a subcontractor or the owner; Basic's phone shows the links the subcontractor received.
- **S-2 Owner dashboard** has three tabs: *Overview* (counters incl. slots, subcontractor table, "Add subcontractor"), *Payments* (open invoices with release status), *Activity* (log; in Pro also the automation panel).
- **S-3 Upload page** (`#/upload/<token>`, also shown inside the phone frame): greeting naming the requesting firm → list of requested proofs → photo or sample certificate per proof → submit → thank-you.
- **S-4 Demo flow, Basic:** red subcontractor with a blocked invoice → "Request documents" → share dialog with link and QR code → "Demo: … scans the code" → upload page on the phone → the check runs → the row turns green → the invoice can be released.
- **S-5 Demo flow, Pro:** the subcontractor's inbox already holds automatic reminders → "Upload documents" from the e-mail → check → green, result e-mail arrives. In *Activity & automation*: switch on the owner warning → "Run tonight's check now" → a reminder goes to Yilmaz and a warning to the owner.

## Behaviour rules (L2, draft)

- **B-1** A proof's status is *missing*, *expired*, *expiring soon* (60 days or less left) or *valid*. *Expiring soon* still counts as valid.
- **B-2** A subcontractor's payment release is green only when all four proofs are valid; otherwise it is red, and the reasons are listed.
- **B-3** Releasing a red invoice needs an explicit owner override with a reason; the override is logged.
- **B-4** Every check, request, release and override appears in the activity log ("every check is documented").
- **B-5** Seed data is computed relative to today's date, so the demo never goes stale.
- **B-6** Basic allows at most 10 subcontractors; Pro has no limit (D-5).
- **B-7** Basic never sends anything itself: a request yields a link and a QR code for the owner to pass on (D-6).
- **B-8** Pro e-mails the subcontractor an upload link 60, 30 and 14 days before a proof expires (one e-mail per stage and proof), and every 7 days while a proof is missing or expired (D-7). A renewed proof starts a new cycle.
- **B-9** The QR code is a fixed, visibly fake picture stamped "DEMO". A working code is not central to the demo and would invite scanning, while links only work on the demo device (D-3).
- **B-10** Pro owners can opt in to a warning e-mail listing proofs that are overdue or lapse within 7 days (placeholder value); at most one per day. Off by default; switching it on or off is logged (D-7).
- **B-11** Automatic e-mails go out in a nightly run; the demo triggers it with "Run tonight's check now".
- **B-12** "Add subcontractor" opens an empty form that cannot be saved; Basic disables it at 10 subcontractors (B-6).
