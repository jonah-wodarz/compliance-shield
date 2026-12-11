# Decisions

Pivotal decisions only, newest last. Entries are not edited; a later entry supersedes an earlier one.

## D-1 · 2026-12-09 · Simulate the data flow instead of building real integrations

- **Decision:** AI reading, the tax-office check and messaging are simulated; the prototype only has to look real (V-3).
- **Alternatives:** real AI reading via a paid vision model; real WhatsApp Business API.
- **Why:** other teams have no developer, so the bar is medium-low; the project must not spend money (V-6); time is about one week, part-time.
- **Revisit if:** professor feedback asks for a working core.

## D-2 · 2026-12-09 · "Payment blocker" means a release status, not a bank block

- **Decision:** the prototype shows a payment-release status per subcontractor that stays red until proofs are valid or the owner decides. It never touches a bank.
- **Why:** blocking real transfers needs a banking or accounting-software integration; the mid-term slide already words it as "payment release turns red, stays red until the owner decides".

## D-3 · 2026-12-09 · One-device demo as a static site

- **Decision:** dashboard and subcontractor phone run on the same device, sharing browser storage. No backend. Hosted free on GitHub Pages.
- **Alternatives:** real phone → laptop with a small backend (about twice the work, needs hosting).
- **Why:** fits the time budget and V-6; the upload page still opens on a real phone, its data just stays on that phone.

## D-4 · 2026-12-09 · Stack: Vite + React + TypeScript, plain CSS, Vitest

- **Why:** a fast static build for GitHub Pages; types and unit tests keep the rule logic (status, payment release) checkable; no UI framework, so there are few dependencies to learn or break.

## D-5 · 2026-12-11 · Two plans, Basic and Pro, each with its own interface

- **Decision:** the product is sold as two subscriptions. *Basic*: up to 10 subcontractor slots; the owner sends upload links or QR codes himself. *Pro*: unlimited slots; requests and reminders go out automatically. The prototype shows both interfaces.
- **Why:** business-team decision after the professor feedback round (2026-12-10); a cheap entry plan plus an upgrade path.
- **Supersedes:** the single-plan flow of S-4 (v0.1.0).

## D-6 · 2026-12-11 · E-mail replaces WhatsApp; Basic has no automatic messages

- **Decision:** no WhatsApp anywhere. Basic produces a link and a QR code that the owner passes on through any channel. Pro sends e-mails automatically when a proof nears its expiry date. Sending stays simulated (D-1).
- **Why:** business-team decision after the feedback round. E-mail needs no Meta verification or per-message fees, which suits automatic sending.
- **Rejected:** `wa.me` share link (parked in v0.1.0); dropped with WhatsApp.

## D-7 · 2026-12-11 · Pro reminds subcontractors automatically; the owner warning is opt-in

- **Decision:** automatic e-mails go to subcontractors (before expiry and while overdue). The owner gets a warning e-mail only if he switches it on.
- **Why:** a professor raised the concern that knowing about a lapsed proof may turn negligence into intent (Q-7). Reminding the subcontractor early usually prevents the gap altogether. Making the owner warning opt-in leaves that choice to the customer, without making the product depend on the legal answer.
- **Alternatives:** always warn the owner; never warn the owner (the owner then relies on the dashboard alone).
