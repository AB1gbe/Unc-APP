---
tags: [build-guide]
date: 2026-12-09
---
# Step 79 - Legal and compliance pack

Why: [[ADR-085 Legal and compliance pack]]. What is where: [[Legal and Compliance]].
- Folder `Unc-APP`, branch `claude/vibrant-edison-r9o798`.
- Database: migrations 47, 48 and 49.

## 1. Demo data without fake reviews or faces
- `server/src/seed.js`: no profile photos, no deal, ratings or story between demo members.
- `cloudflare/start.js` `DEMO_PHOTOS`: the face photos are gone.
- `scripts/fetch-photos.mjs` and `scripts/make-demo-photos.mjs`: the entries for those photos are removed.
- `server/demo-photos/avatar-*.jpg` and `story-found-it.jpg` are deleted (`git rm`).
- Migration 47 removes demo ratings, stories, deals and avatars from existing sites.
- `server/src/routes/ratings.js`: the profile returns `sample`. The client shows **Sample account**.

## 2. True claims
Wording changed in:
- `PaymentCard.jsx`, `Help.jsx` (pay in parts only if `FEATURES.installments`), `PickupCard.jsx`, `Board.jsx` and `Verification.jsx`;
- `client/index.html` and `server/src/lib/previews.js`;
- Arabic in `ar.js`.

## 3. ID check
- `server/src/routes/kyc.js`: the server requires `consent=yes` (checked after the fields) and saves `consent_at`.
- `server/src/kyc/index.js`: `purgeKycPhotos()` with `KYC_PHOTO_DAYS = 30`. It is called hourly in `server/src/index.js` and `cloudflare/start.js`.
- Migration 48 adds `kyc_submissions.photos_deleted_at` and `consent_at`.

## 4. Legal pages, footer and cookie notice
- `client/src/legal/content.js` (`TERMS`, `PRIVACY`, `COOKIES`, `REFUNDS`, `LEGAL_UPDATED`).
- `client/src/pages/Terms.jsx` renders all four (`page` prop) plus `BusinessDetails`. `client/src/pages/Credits.jsx` is the photo credits page.
- Routes in `client/src/App.jsx`: `/terms`, `/privacy`, `/cookies`, `/refunds`, `/credits`.
- `client/src/components/SiteFooter.jsx` and `CookieNotice.jsx`, mounted in `Layout.jsx`.
- `server/src/config.js` `business` (`BUSINESS_*`); `/api/meta` returns `business` and `testSite`.
- `server/src/lib/terms.js` `TERMS_VERSION = 2`.

## 5. RERA, jobs and banned items
- Migration 49 adds `listings.advertiser` and `rera_licence`.
- `server/src/routes/listings.js` `readListingBody`:
  - housing needs `advertiser`;
  - an agent also needs `reraLicence` and `ownerApproval`.
- `NewListing.jsx` asks "Who is advertising?". `ListingDetail.jsx` shows "Direct from owner" or "Licensed agent · RERA licence …". The jobs form has a no-fees notice.
- `shared/scam-check.js` `PROHIBITED` holds ads with "May be an item that is not allowed".

## 6. Accessibility
- `client/src/styles.css`:
  - deeper `--brand`, `--warn`/`--bad` and `--muted`;
  - underlined links inside text;
  - `:focus-visible` outlines;
  - the fieldset style.
- `e2e/a11y.mjs` with `axe-core` (dev dependency): `npm run e2e:a11y`.

## Tests
`demo-photos.test.js` (3), `kyc-privacy.test.js` (2), `rera.test.js` (4), `prohibited.test.js` (2) and `previews.test.js`. Each new test fails on the old code.

## Check (Windows cmd, in `Unc-APP`)
```
npm test
npm run seed
npm start
```
- `npm test`: 252 should pass.
- With `npm start` still running, run each of these in a second window:
  ```
  npm run e2e:devices
  npm run e2e:a11y
  ```
- If Playwright says its browser is missing, point it at an installed Chrome or Chromium, e.g.:
  ```
  set CHROMIUM_PATH=C:\Program Files\Google\Chrome\Application\chrome.exe
  ```
