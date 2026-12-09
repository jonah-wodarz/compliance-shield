# Changelog

All notable changes to this project. Versions follow [SemVer](https://semver.org/).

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
