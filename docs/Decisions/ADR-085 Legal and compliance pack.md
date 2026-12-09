---
tags: [decision, legal]
date: 2026-12-09
status: accepted
---
# ADR-085 Legal and compliance pack

## Context
The owner sent a 20-point "don't get sued" checklist (privacy policy, terms, cookies, refunds, consent, minimum data, accessibility, fake reviews, claims, business details, image copyright, local laws) and said "do all of these and don't make any mistakes". Facts about Bahrain come from [[Bahrain Business and Legal Research 2026-12-09]].

## Choices made
| Question | Options | Chosen | Why |
|---|---|---|---|
| Cookie consent | Accept/Reject banner; one-time notice; nothing | **One-time notice** | Only one strictly necessary cookie. A "Reject" button that changes nothing would mislead. If anything optional is added, a real consent step is required first |
| ID photo retention | Keep until the account is deleted; delete at the decision; **delete 30 days after** | **30 days** | Keep as little as possible (PDPL), but leave time for an appeal or a fraud check. Pending checks are never touched. The CR document stays as the record of the business check |
| ID-check consent | Implied by submitting; **explicit box, checked by the server and saved** | Explicit | Biometric matching needs consent |
| Company details | Placeholder text; **settings, with an honest "not registered yet"** | `BUSINESS_*` settings | Never show a made-up CR number |
| Banned items | Refuse; **hold for a person** | Hold | The words also appear in honest ads (glue gun, nail gun) |
| Who may post jobs | Businesses with a CR only; **anyone who passed the ID check** | ID check (unchanged) | Households hire drivers and helpers. The texts were corrected to match the rule instead |
| RERA | **Owner or licensed agent; agent's licence number shown; owner approval box** | As listed | RERA's 2024 advertising circular |
| Demo data | Keep the rated deal and faces; **remove** | Remove (migration 47) | Reviews between made-up members are fake reviews; real people's photos on fake members look like endorsements |
| Terms v2 | Keep the "deals agreed on Unc are finished on Unc… charge the fee" clause | **Removed** | Unc charges no deal fees, so the threat wasn't true. Pay in parts was removed too (it is switched off and may need a Central Bank licence) |
| Contrast | Keep the exact sky blue; **slightly deeper shades** | Deeper | WCAG 4.5:1 for normal text (axe) |

## Revisit when
- A lawyer has reviewed the pages.
- Analytics, ads or any optional cookie is considered (a consent step is then needed).
- A KYC provider is used (it may set its own retention).
- Pay in parts or the wallet is turned on (a licence first, then new Terms).
