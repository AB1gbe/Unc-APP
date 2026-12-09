---
tags: [feature, legal]
date: 2026-12-09
---
# Legal and Compliance

The 20-point "don't get sued" checklist the owner sent in session 107, and where each point lives in the app. Why: [[ADR-085 Legal and compliance pack]]. Background: [[Bahrain Business and Legal Research 2026-12-09]].

> **All legal texts are drafts.** A lawyer in Bahrain must review the Terms, Privacy, Cookie and Refund pages before launch. Each page says so at the top.

| # | Point | What Unc does | Where |
|---|---|---|---|
| 1 | Privacy policy | `/privacy`: what is collected, why, who sees it, storage abroad, how long, rights (incl. complaint to the PDPA), security, 18+ | `client/src/legal/content.js` `PRIVACY` |
| 2 | Terms & conditions | `/terms` v2: all sections, posting rules, banned items, RERA, jobs, fees, content rights, reviews, removal, liability, Bahrain law and courts. `TERMS_VERSION = 2`: every member is asked to agree again | `content.js` `TERMS`, `server/src/lib/terms.js` |
| 3 | Cookie policy | `/cookies`: one necessary cookie (`unc_session`, httpOnly, 14 days) and on-device settings; no analytics or tracking | `content.js` `COOKIES` |
| 4 | Cookie consent | A one-time notice ("one necessary cookie, no tracking", **Got it**). It is not a consent choice, because nothing optional is used. If anything optional is ever added, it must ask first | `client/src/components/CookieNotice.jsx` |
| 5 | Refund policy | `/refunds`: people never pay; member deals are between members; ad fee refunds (double charge, our fault), none for rule-breaking ads, pack credit | `content.js` `REFUNDS` |
| 6 | Form consent | Sign-up: "I am 18 or over and agree to the Terms. I have read the Privacy policy" (required). ID check: an "I agree that Unc checks my ID photos and selfie" box, also required by the server (`consent=yes`, saved as `consent_at`). Phone code: says why the number is used | `Register.jsx`, `Verification.jsx`, `server/src/routes/kyc.js`, `PhoneCheck.jsx` |
| 7 | Only necessary data | ID photos and the selfie are **deleted 30 days after the decision** (`purgeKycPhotos`, hourly). Only the result, the last 4 characters and a one-way code are kept. No analytics or tracking data | `server/src/kyc/index.js` |
| 8 | Analytics tracking | None. Said in the Cookie and Privacy pages | — |
| 9 | Third-party embeds | None (no maps, videos or social buttons). Links to WhatsApp or Google Maps open those sites. Fonts are part of the app | — |
| 10 | Accessibility | `npm run e2e:a11y`: axe-core (WCAG 2.1 A/AA) on 29 pages, in English and Arabic, on phone and laptop, plus a keyboard Tab check | `e2e/a11y.mjs` |
| 11 | Alt text | Ad photos are named "Photo 1 of 3: *title*"; decorative images use `alt=""`; the axe image rules pass | `ListingDetail.jsx` |
| 12 | Colour contrast | All text reaches 4.5:1. `--brand` #1672a8, `--warn`/`--bad` #c62025, `--muted` #5b6672 | `client/src/styles.css` |
| 13 | Keyboard-friendly forms | Every field can be reached with Tab; visible focus outline everywhere | `styles.css` (`:focus-visible`), `e2e/a11y.mjs` |
| 14 | Clear button labels | The axe `button-name`/`link-name` rules pass; icon buttons have labels | — |
| 15 | No fake reviews | The demo data has no ratings, deal or "found it" story between made-up members (migration 47 cleans existing sites). Demo members show **Sample account**, not "Verified". The Terms ban fake or paid reviews | `server/src/seed.js`, `MemberProfile.jsx`, `ListingDetail.jsx` |
| 16 | Unsupported claims | Every claim checked against the code; wrong ones fixed (card for everyone, "everyone is ID-checked", "blocked", "every report", meeting spots, pay in parts, CR for jobs) | see [[2026-12-09 Session 107]] |
| 17 | Business details | The footer and legal pages show the company name, CR, address and email from `BUSINESS_NAME`, `BUSINESS_CR`, `BUSINESS_ADDRESS`, `BUSINESS_EMAIL`. Until they are set: "Unc is not yet a registered company" (never made up) | `SiteFooter.jsx`, `Terms.jsx` `BusinessDetails` |
| 18 | Image copyright | All site photos are Pexels with credits on `/credits`. Real people's photos were removed from the demo members. The Terms say members must own their photos, with a takedown route through Get help | `Credits.jsx`, [[Photo Credits]] |
| 19 | Local laws | PDPL (consent, retention, rights); RERA (owner or agent, licence number shown, owner approval); jobs (no fees to job seekers, ID check, no discrimination); consumer protection; Bahraini law and courts in the Terms | `listings.js`, `NewListing.jsx` |
| 20 | Other legal risks | Banned items held for a check (weapons, drugs, alcohol, fake documents); 18+; pay in parts and wallet stay off (Central Bank licence); liability limits "as far as the law allows" | `shared/scam-check.js`, `features.js` |

## Owner steps
- **When the CR is issued (required before launch):** set these in Cloudflare → Workers → `unc-app` → Settings → Variables:
  - `BUSINESS_NAME` (e.g. *Unc W.L.L.*);
  - `BUSINESS_CR` (e.g. *12345-1*);
  - `BUSINESS_ADDRESS`;
  - `BUSINESS_EMAIL`.
  - Then Retry build.
- **Lawyer:** have the four legal pages reviewed, in both languages. After any change to what members agree to, raise `TERMS_VERSION` in `server/src/lib/terms.js` and `LEGAL_UPDATED` in `client/src/legal/content.js`.
- **Data protection authority:** notify the PDPA and ask for authorisation for the selfie and ID matching (see the research note).
