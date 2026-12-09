---
tags: [plan]
date: 2026-11-15
---
# Launch Plan

Why: [[Honest Review 2026-11-15]] point 3 and [[ADR-081 Launch focus]]. A marketplace with no people in it is empty for everyone. Start small, so that the first people find something.

## Next steps, in order (session 106, from [[Bahrain Business and Legal Research 2026-12-09]])
**Phase 1: legal company (weeks 1–3)**
1. **Decide on the name first** (Arabic-friendly?), because the CR, domain and trademark all use it.
2. **CR on sijilat.bh** with activity **ISIC 6312** (eMarketplace / web portal):
   - a Sijili virtual CR to start (Bahraini founder, no office);
   - or a single-shareholder WLL if you'll take investors soon.
   - Enter the website address in Sijilat.
3. **Bank account:** ila Bank or NBB. Then enter the bank details on Sijilat.
4. **Write to MOIC and the Ministry of Information:** is 6312 enough, and does a classifieds site need an advertising licence?
5. **Trademark:** file classes 35 and 42 (approx. BD 650 per class). Domain: .com plus .bh / .com.bh.

**Phase 2: legal must-dos before real users (weeks 2–6, with a lawyer)**
6. **Data protection (PDPA):**
   - notify the Authority;
   - ask for authorisation for selfie and ID matching;
   - decide where ID photos are kept: Bahrain region, or the approved-country list;
   - privacy policy;
   - a 72-hour breach plan;
   - a data protection officer.
7. **Terms, privacy, refunds and banned-items pages in Arabic and English**, with the CR number shown.
8. **Payments:** Tap Payments (needs an active CR with licence, an IBAN certificate and a public Instagram); sell ad **packs**.
9. **Email (Resend) and SMS:** register the "Unc" sender name; add WhatsApp codes later (cheaper).

**Phase 3: app changes (Claude can do these)**
10. **Housing:** Owner / Licensed agent choice, agent RERA licence number shown, "Direct from owner" label.
11. **Delete ID photos after the check** (keep only the result and the masked number); a KYC consent screen.
12. **Footer:** CR number and contact. Jobs terms: no fees to job seekers, no discrimination. A banned-items list. A "screenshot isn't payment" warning in chats.
13. **Billing:** a VAT switch (off until BD 37,500 a year) and tax invoices; packs first.
14. **Remove the test-site settings and demo data; go-live check.**

**Phase 4: launch (days 1–90)**
15. **3 Wanted categories** (phones/electronics, furniture/appliances, car parts). **20–30 shops in Juffair, Adliya and Manama** signed up in person, free for 90 days, with a promise to reply within 2 hours.
16. Seed For sale with expat "leaving Bahrain" sales and students; friends post real Wanted requests daily.
17. **Measure weekly:**
    - requests per day;
    - time to first offer;
    - deals;
    - active shops;
    - scam reports.
18. **Safety campaign** built on published scam warnings; micro-influencers; University of Bahrain and Polytechnic; expat communities.
19. **Day 61–90:** Housing (verified agents) in Juffair, Jobs (CR employers), then switch on paid ads.
20. **Apply to Tamkeen Riyada** (next round), Brinc, the AUBH incubator; use the Tamkeen Wage Increment Program for Bahraini hires.

**Every year:**
- renew the CR;
- audited accounts within 6 months of year-end (WLL);
- watch the VAT threshold and the proposed 2027 corporate tax.

## Where and what
- **Area:** Manama and Juffair first. They're dense, with many expats who rent and buy second-hand.
- **What:**
  - **Wanted** (people say what they need, shops answer). This is Unc's own idea.
  - Plus **one or two** of: Phones, Furniture, Flats for rent.
  - Don't push every category at once.
- **Free for businesses** until there are buyers. Charging stays off: `CHARGE_BUSINESSES` is not set.

## First 30 shops, by hand
1. List 50 phone, furniture and electronics shops in Manama and Juffair, from Google Maps and Instagram.
2. Visit or message them. Offer: "Free: customers tell you what they want, you answer."
3. Help each one sign up (CR + ID check), and check the CR yourself.
4. Post 5–10 real Wanted requests a day in the first weeks, from friends and family, so shops see demand.
5. Every week, look at:
   - which requests got no offer;
   - which shops never answer.

## Things only the owner can do before a real launch
| What | Why it matters | Where |
|---|---|---|
| Real email provider (SMTP / `MAIL_TRANSPORT`) | Sign-up codes and password resets must reach people's inboxes | [[Email Sending]] |
| Tap Payments account | Cards for businesses and paid ads later | [[Business Accounts and Billing]] |
| A lawyer to read the Terms and Privacy pages | Bahrain law (PDPL), selling rules, liability | `client/src/pages/Terms.jsx` |
| Decide where ID photos are kept (PDPL) | ID photos are personal data; Bahrain's law has rules on keeping them and sending them abroad | [[KYC Verification]] |
| SMS provider for phone codes (Twilio or Unifonic) | People selling their own things confirm their phone; without it a real site can't send codes | [[Phone Codes]] |
| An ID-check provider (instead of checking IDs by hand) | Checking by hand doesn't scale and makes mistakes | [[KYC Verification]] |
| Someone reads reports and the review queue **every day** | Scams hidden by reports wait for a person to check them | [[Admin and Moderation]] |
| Weekly backup download | See [[Step 76 - Launch readiness]] | Admin page |
| A real designer for a final pass | The app is consistent now but not designed by a professional | — |

## When to start charging
When there are steady buyers: for example, most Wanted requests get an offer within a day, for a month. Then turn on `CHARGE_BUSINESSES=1` and revisit [[ADR-077 Business accounts, paying for ads and teams]].
