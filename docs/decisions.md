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
