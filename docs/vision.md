# Vision (L0)

Status: settled (2026-12-09)

## Purpose

- **V-1** The prototype makes the product's core flow believable: a subcontractor's certificate goes from a phone upload, through an automated check, to a green/red payment-release decision for the owner ("Markus").
- **V-2** Audience: the course professors (feedback round in the week of 2026-12-09) and the final pitch. Real owners testing it on site is not a goal for now.
- **V-3** Quality bar: medium-low. A simulated data flow that looks real is enough. If professor feedback asks for more, we raise the bar then.

## Success criteria

- **V-4** Someone watching for about one minute understands how a certificate gets from the subcontractor to the owner's payment decision.
- **V-5** The prototype is reachable from the GitHub repository the team submits.

## Pillars

1. **Believable end-to-end flow:** the three steps (upload → check → dashboard) are connected and visibly react to each other.
2. **Owner-first simplicity:** status is readable at a glance (green/red); the owner does no data entry.
3. **Honest simulation:** simulated parts (AI reading, tax-office check, messaging) look real in the demo and are named as simulated in the docs and slides.
4. **Cheap to build and change:** one developer, part-time, about one week, zero spending.

## Constraints

- **V-6** No money is spent (no paid APIs, no paid hosting).
- **V-7** The UI language is English.
- **V-8** The code goes to GitHub (exact submission place still to be confirmed – see open questions).
- **V-9** The presentation upload is due around 2026-12-16; the prototype gets about one minute and 1–2 slides, at a position not yet fixed.

## Out of scope

- Real AI/OCR reading of documents – no budget (V-6), simulation is enough (V-3).
- A real query to the federal tax office (BZSt) – no public API is known to us; simulated instead.
- Really sending e-mails (Pro) – simulated in the demo like the rest of messaging (D-1, D-6).
- Actually stopping bank transfers – needs a banking/accounting integration far beyond a prototype.
- User accounts and login.
