# Do Reminders Turn Negligence into Intent?

Q&A preparation for the pitch (Q-7). This is our reading of the statutes, not legal advice. Statute wording was checked on gesetze-im-internet.de on 2026-12-11.

## The concern

A professor raised this concern: an owner who gets a reminder and still lets the subcontractor keep working acts with intent (*Vorsatz*) instead of negligence (*Fahrlässigkeit*). So some customers might not want reminders.

## Short answer

Not knowing does not protect the owner. For two of the four proofs, liability does not depend on fault at all. For the other two, the owner escapes liability only by **proving** he was not at fault, and having no tracking at all is itself a fault. Intent matters mainly for the **size of fines**. And even there, negligent ignorance is already punishable.

## Proof by proof

| Proof | Liability rule | Does the owner's knowledge matter? |
|---|---|---|
| Tax exemption | § 48a Abs. 3 EStG: "Der Leistungsempfänger haftet für einen nicht oder zu niedrig abgeführten Abzugsbetrag." Protection only if a certificate "im Zeitpunkt der Gegenleistung … vorgelegen hat". | **No.** What counts is whether a valid certificate existed at the moment of payment. An expired one protects nobody, whatever the owner knew. |
| Minimum wage | § 13 MiLoG → § 14 AEntG: liable "wie ein Bürge, der auf die Einrede der Vorausklage verzichtet hat". | **No.** The section has no fault clause, so liability is strict. |
| Social security | § 28e Abs. 3a/3b SGB IV: liable as a "selbstschuldnerischer Bürge", unless he "nachweist", "dass er ohne eigenes Verschulden davon ausgehen konnte", that the sub pays. Proof: "lückenlose Unbedenklichkeitsbescheinigungen" (Abs. 3f). Applies from €275,000 per building (Abs. 3d). | **Only in the owner's favour, and only with proof.** Any fault, including simple negligence, makes him liable, and the burden of proof is on him. *Lückenlos* (without gaps) is exactly what timely reminders maintain. |
| Accident insurance (BG BAU) | § 150 Abs. 3 SGB VII applies "§ 28e Absatz 3a bis 3f" accordingly, with a "qualifizierte Unbedenklichkeitsbescheinigung" of the BG. | Same as social security. |

## Where intent vs. negligence really matters: fines

- **Minimum wage**, § 21 Abs. 2 and 3 MiLoG: a fine of up to €500,000 for an owner who commissions a sub "von dem er weiß **oder fahrlässig nicht weiß**", that the sub does not pay the wage. Under § 17 Abs. 2 OWiG, the maximum for negligence is half, so €250,000.
- **Tax withholding**, § 380 AO: an owner who "vorsätzlich **oder leichtfertig**" fails to withhold faces up to €25,000.

So knowing does raise the maximum fine. But:

1. Negligent ignorance is covered as well, so "better not to know" is no safe harbour.
2. *Our reading, unverified:* an expired certificate is not the same as knowing that the sub does not pay wages. For the MiLoG fine it is an indicator, not proof.
3. A reminder creates knowledge only if the owner ignores it. Our product turns it into action: request the document, hold the payment, or (parked feature) pay with 15 % withheld. Knowledge plus action is diligence, not intent.

## How the product design answers it

- **Reminders go to the subcontractor first**, weeks before expiry (60/30/14 days, B-8). In the normal case the renewed document arrives before any gap exists, so the owner never "knows" about a gap.
- **The owner warning is opt-in (D-7).** By default the owner sees the status only on the dashboard, when he decides on a payment, which is when the law asks him to check anyway. Owners who want an early warning switch it on.
- **The activity log is the evidence** for the exculpation in § 28e Abs. 3b SGB IV. The owner must prove that he was not at fault, and the log shows when he checked and what he did.
- **Honest weak spot: the override log.** An owner who overrides a red status documents his own knowledge. That is deliberate, because the override needs a reason. It is still the one place where the professor's concern applies directly, so it is worth saying so before someone else does.

## Likely questions, short answers

- **"Isn't it safer for the customer not to know?"** No. Tax and minimum-wage liability apply without fault. For social security, the customer must prove diligence, and ignorance is not diligence.
- **"Doesn't the reminder prove intent?"** It proves knowledge of a lapsed document. Intent would mean ignoring it and paying anyway, and the product makes doing the right thing the easier path.
- **"Will customers want the reminders off?"** The reminders go to the subcontractor; the warning to the owner is already optional (opt-in). We would not go further and sell "plausible deniability", because ignorance by design could itself count as an organisational fault (*Organisationsverschulden*). That last point is unverified; ask a lawyer.

## What we have not verified

- Case law on how courts treat "should have known" for these liabilities.
- Whether criminal law (e.g. § 266a StGB, aiding the sub's offence) plays a role. That needs intent and concerns the sub as the employer; it is beyond our scope.
- Whether a lawyer would phrase any of this differently. Before the pitch, one question to a law-faculty contact would settle it.
