# Changelog

All notable changes to this project. Versions follow [SemVer](https://semver.org/).

## [0.2.0] – 2026-12-11

Two subscription plans after the professor feedback round (D-5 to D-7).

### Added
- Plan switch Basic / Pro in the top bar (`#/basic`, `#/pro`); both plans share one data set.
- Basic: "Request documents" opens a share dialog with the upload link, a copy button and a fixed sample QR code; 5 / 10 slot counter.
- Pro: simulated mail inbox on the phone for each subcontractor and the owner; request and result e-mails.
- Pro automation: reminders 60/30/14 days before expiry and weekly while overdue; "Run tonight's check now" demo button; opt-in warning e-mail to the owner.
- "Add subcontractor" button with an empty form (not saved).
- Legal Q&A brief on intent vs. negligence (`docs/legal-intent-vs-negligence.md`).
- Tests for reminder timing, the nightly check, the owner warning and both request channels.

### Changed
- E-mail replaces WhatsApp everywhere; the WhatsApp chat and the `wa.me` share link are gone.
- Saved demo data from 0.1.0 is discarded once (new storage format).

## [0.1.0] – 2026-12-09

First clickable prototype for the professor feedback round.

### Added
- Owner dashboard: subcontractors × four proof types (tax exemption, social security, BG BAU, minimum wage) with green/amber/red status, counters and payment-release status.
- Simulated subcontractor phone: WhatsApp-style chat with upload link, no-login upload page with photo or sample certificates.
- Simulated check: five visible steps (received, AI reading, BZSt/issuer check, rules, verdict).
- Payments: release when all proofs are valid; owner override with a logged reason when blocked.
- Activity log and automatic 60/30/14-day expiry reminders (simulated).
- Demo reset and seed data relative to today's date.
- Unit tests for proof status, payment release, reminders and the demo flow.
- Design docs (`docs/`) and GitHub Pages deployment workflow.
