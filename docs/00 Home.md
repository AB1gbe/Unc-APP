---
tags: [home, index]
updated: 2026-11-12 (session 80)
---
# Unc — Project Vault

> **Unc** is a *reverse marketplace*. Instead of sellers posting items, **buyers post what they want** ("Looking for a used PS5"). Verified shops and freelancers (people who find items for others) then **contact the buyer privately about that specific request**.

This vault is the complete record of the project: **how** everything was built, **why** each choice was made, **where** the code lives, every **option** considered, and every **mistake** made and how it was fixed. It is written so you can rebuild the whole app **without an AI**.

## How to use this vault
1. Install [Obsidian](https://obsidian.md) (free).
2. Obsidian → *Open folder as vault* → choose the `docs` folder of this repository.
3. Start here and follow the links. The left sidebar shows all folders.

## Map of the vault

### Start here
- [[01 Project Brief]] — what we're building and the three MUSTs
- [[Install Prerequisites]] → [[Run the App Locally]] — get it running in ~10 minutes
- [[Watch Changes Live]] — watch the app update while Claude builds (optional)
- [[Pull and Push]] — type `pull` or `push` instead of git commands

### Market
- [[Bahrain Market Research]] — similar apps in Bahrain, gaps, what Unc would need
- [[Siin Competitor Study]] — Siin (live-stream shopping) vs Unc: offering and position
- [[Figma Design Prompt]] — a ready-to-paste prompt for a Figma design of the whole app
- `docs/Design/Unc screens.pdf` — every tab and page, computer and phone ([[Step 67 - Screens PDF]])
- [[Marketplace Design Study]] — how real marketplaces look, and the "AI look" to avoid
- Idea lists: [[Social Marketplace Ideas]] · [[More Ideas for the Vision]] · [[Fresh Ideas for the Vision]] · [[New Directions for the Vision]] · [[Keeping Deals on Unc]] · [[Publishing as an App]]
- [[Glossary]] — every technical word used here, explained

### Rebuild it from zero (step by step)
- [[Step 01 - Create the repo and workspaces]]
- [[Step 02 - Server skeleton]]
- [[Step 03 - Database]]
- [[Step 04 - Accounts, sessions and email codes]]
- [[Step 05 - KYC verification]]
- [[Step 06 - Requests (listings)]]
- [[Step 07 - Listing-bound messaging]]
- [[Step 08 - Admin and moderation]]
- [[Step 09 - Automated API tests]]
- [[Step 10 - Client setup]]
- [[Step 11 - Client pages]]
- [[Step 12 - End-to-end check]]
- [[Step 13 - Real email sending]]
- [[Step 14 - Password reset]]
- [[Step 15 - Performance and hardening]]
- [[Step 16 - Ratings]]
- [[Step 17 - Arabic and RTL]]
- [[Step 18 - Profiles, welcome and home]]
- [[Step 19 - Phones, tablets and app icons]]
- [[Step 20 - Photos everywhere]]
- [[Step 21 - Saved requests and notifications]]
- [[Step 22 - Push notifications]]
- [[Step 23 - Email for new offers]]
- [[Step 24 - Warm wording and celebrations]]
- [[Step 25 - Offer cards and quick replies]]
- [[Step 26 - Activity and views]]
- [[Step 27 - Share and link previews]]
- [[Step 28 - Stories and badges]]
- [[Step 29 - Hide my activity]]
- [[Step 30 - Shop pages]]
- [[Step 31 - Happening near you]]
- [[Step 32 - Favourite sellers]]
- [[Step 33 - Compare offers]]
- [[Step 34 - Request alerts]]
- [[Step 35 - Bahrain areas]]
- [[Step 36 - Block and scam warnings]]
- [[Step 37 - Expiry and tips]]
- [[Step 38 - Who may contact me and first name only]]
- [[Step 39 - Unmet demand board]]
- [[Step 40 - Proof photos]]
- [[Step 41 - Offer details]]
- [[Step 42 - Closing note and deal problems]]
- [[Step 43 - Download and delete my data]]
- [[Step 44 - Owner dashboard]]
- [[Step 45 - Away mode]]
- [[Step 46 - Pickup checklist and big-deal card]]
- [[Step 47 - Report follow-up and raise my budget]]
- [[Step 48 - Hide contact details until a price is agreed]]
- [[Step 49 - Did you get it]]
- [[Step 50 - Terms of use]]
- [[Step 51 - Payment card when joining]]
- [[Step 52 - Paying in parts]]
- [[Step 53 - Test as an app on your phone for free]]
- [[Step 54 - Example photos in the demo data]]
- [[Step 55 - Live counters and closing badge]]
- [[Step 56 - Orders and wallet]]
- [[Step 57 - Refer a friend]]
- [[Step 58 - Short videos in chats]]
- [[Step 59 - Get Help]]
- [[Step 60 - The new look]]
- [[Step 61 - Real photos from Pexels]]
- [[Step 62 - Photo-first marketplace look]]
- [[Step 63 - Less AI-looking details]]
- [[Step 64 - Shops first and fewer categories]]
- [[Step 65 - Calm home page and tabs]]
- [[Step 66 - App-style side bar]]
- [[Step 67 - Screens PDF]]
- [[Step 68 - Marketplace first]]
- [[Step 69 - Cloudflare test site]]
- [[Step 70 - Bahraini Dinar]]
- [[Step 71 - Craigslist-style sections]]
- [[Step 72 - For sale and calmer rows]]
- [[Step 73 - Marketplace layout and light colours]]
- [[Step 74 - Business panel, billing and teams]]
- [[Step 75 - Trust ladder]]
- [[Step 76 - Launch readiness]]
- [[Step 77 - Phone code for casual sellers]]
- [[Step 78 - Search and link previews]]
- [[Step 79 - Legal and compliance pack]]
- [[Test Logins]] (demo accounts for the test site)

### How it works
- [[Architecture Overview]] · [[Folder Map]] · [[Database Schema]] · [[API Reference]]
- Features: [[KYC Verification]] · [[Listing-Bound Messaging]] · [[Email Verification]] · [[Email Sending]] · [[Password Reset]] · [[Ratings]] · [[Arabic and RTL]] · [[Profiles and Onboarding]] · [[Phones and Devices]] · [[Photos]] · [[Saved Requests and Notifications]] · [[Push Notifications]] · [[Social Touches]] · [[Shop Pages]] · [[Choosing, Alerts and Safety]] · [[Privacy, Demand and Trust]] · [[Your Data, Dashboard and Care]] · [[Deals, Terms, Cards and Installments]] · [[Orders, Wallet, Invites and Video]] · [[Get Help]] · [[Admin and Moderation]] · [[Phone Codes]] · [[Search]] · [[Legal and Compliance]] · [[Design System]]

### Why it is built this way
- [[Decisions Index]] — every decision record (ADR) with the options we compared

### What went wrong and how we fixed it
- [[Mistakes and Fixes]] — the running log (read this before changing things!)

### History
- [[Sessions Index]] — one note per working session / chat
- [[Roadmap]] — what's next

### Going live
- [[Environment Variables]] · [[Deploying to Production]]

## Status (2026-11-12, after session 79)
| Area | State |
|---|---|
| Accounts + email verification | ✅ done |
| KYC (manual review, pluggable providers) | ✅ done |
| Requests: post / browse / search / edit / close | ✅ done |
| Listing-bound private messaging | ✅ done |
| Admin: KYC queue, reports, bans | ✅ done |
| Password reset + change password | ✅ done |
| Real email (SMTP or Resend) | ✅ done — needs your provider details in `.env` |
| Performance (indexes, gzip, caching, lazy pages) | ✅ done — see [[ADR-013 Performance]] |
| Code review: 15 bugs | ✅ all fixed, each with a test |
| Ratings after a deal (blind, two-way) + member profiles | ✅ done — in `main` since session 11 |
| Live preview while building (`npm run live`) | ✅ done |
| One-word `pull` / `push` | ✅ done |
| Arabic + right-to-left (pages, server messages, emails) | ✅ done — in `main` since session 14 |
| Profiles (photo, bio, interests), welcome step, member home | ✅ done — in `main` since session 14 |
| Photos: request (6), offer, private chat photos, full-screen viewer | ✅ done — in `main` since session 14 |
| Phones, tablets, every screen size; installable (Add to Home Screen) | ✅ done — in `main` since session 14 |
| Saved requests (♡) and notifications (🔔) | ✅ done — in `main` since session 14 |
| Email to the buyer for every new offer (switch in Account) | ✅ done — in `main` since session 18 |
| Push notifications to the phone for new offers | ✅ done — in `main` since session 16; real-phone test still to do → [[Push Notifications]] |
| Feels human: greetings and celebrations, offer cards, "Active now", share with previews, stories and badges | ✅ done — in `main` since session 21 → [[Social Touches]] |
| "Hide when I'm online" privacy setting | ✅ done — in `main` since session 23 |
| Shop pages for business accounts (cover, area, opening hours, no contact details) | ✅ done — in `main` since session 25 → [[Shop Pages]] |
| "Happening near you" feed | ✅ done — in `main` since session 27 → [[Social Touches]] |
| Favourite sellers (heads-up on new requests) | ✅ done — in `main` since session 29 → [[Social Touches]] |
| Compare offers, request alerts, Bahrain areas, block + scam warnings, expiry + tips | ✅ done — on branch (session 31) → [[Choosing, Alerts and Safety]] |
| Who may contact me + first name only, unmet demand board, proof photos, offer details, closing note + deal problems | ✅ done — on branch (session 34) → [[Privacy, Demand and Trust]] |
| Download/delete my data, owner dashboard, away mode, pickup checklist + big-deal card, report follow-up + raise my budget | ✅ done — on branch (session 37) → [[Your Data, Dashboard and Care]] |
| Hidden numbers until a price is agreed, "Did you get it?", Terms (draft), card when joining (showcase), paying in parts | ✅ done — on branch (session 40) → [[Deals, Terms, Cards and Installments]] |
| Example photos in the demo data (requests, offers, profiles, shop cover, story) | ✅ done — on branch (session 54) → [[Photos]] |
| Live counters + "Closes in N days" on request cards | ✅ done — on branch (session 56) → [[Social Touches]] |
| Orders + wallet (Unc credit), refer a friend, short videos in chats | ✅ done — on branch (session 58) → [[Orders, Wallet, Invites and Video]] |
| Get Help: common questions + questions to the Unc team, answered on the Admin page | ✅ done — in `main` since session 61 → [[Get Help]] |
| New look: dark theme, serif headings, coral accent, pictures on the front page, cards and Help | ✅ done — in `main` since session 63 → [[Design System#The new look (session 62)]] |
| Real photos from Pexels (demo data, steps, categories, Help) | ✅ done — in `main` since session 65 → [[Photo Credits]] |
| Smaller corners + back-glow behind photo cards (square redesign tried and reverted) | ✅ done — in `main` since session 69 → [[ADR-063 Smaller corners and back-glow]] |
| Less AI-looking: line icons, local wording, Readex Pro + IBM Plex, fewer frames, glow on categories | ✅ done — in `main` since session 71 → [[ADR-064 Less AI-looking details]] |
| Shops first (Verified shops, /shops), 4 categories + /categories, softer glow, Plus Jakarta Sans + Almarai | ✅ done — in `main` since session 73 → [[ADR-065 Shops first and fewer categories]] |
| Example requests in every category; calm home page; tabs Home · Requests · Shops · Categories | ✅ done — in `main` since session 73 → [[ADR-066 Calm home page and tabs]] |
| App-style side bar on computers (opens and folds), slim header + tab bar on phones | ✅ done — in `main` since session 73 → [[ADR-067 App-style side bar]] |
| Phones: app-like search and category tiles, floating glass tab bar, dark system bars | ✅ done — in `main` since session 78 → [[2026-11-11 Session 74]] |
| Marketplace first: filters + sort, who answered (no prices), offer status, stock/delivery, home rebuilt | ✅ done — in `main` since session 78 → [[ADR-068 Marketplace first]] |
| Cloudflare test site (unc.b1gbe.org), auto-publish on `main` | ✅ **live** on Cloudflare (unc-app, Workers Builds); every merge to `main` publishes by itself → [[Step 69 - Cloudflare test site]] |
| Prices in Bahraini Dinar only ("BD 120" / "120 د.ب"), old prices converted | ✅ **live** → [[Step 70 - Bahraini Dinar]] |
| Test site sign-up fix ("Request failed (500)") | ✅ **live** → [[Mistakes and Fixes#M143]] |
| Craigslist-style: Housing, Jobs and Wanted sections, front page, scam checks + review queue | ✅ **live** on unc.b1gbe.org → [[Housing, Jobs and Wanted]] |
| For sale section; calmer ad rows with photos | ✅ **live** → [[Step 72 - For sale and calmer rows]] |
| Marketplace layout (photo grid, Today's picks) and light colours | ✅ **live**; colours now white/grey/blue/yellow and the new logo (on the branch) → [[ADR-074 White, grey, blue and yellow]], [[ADR-075 Logo]], [[ADR-076 Colours that mean something]] |
| Business accounts: CR required, pay per ad / packs, business panel, team members | ✅ **live** (test payments, no real money; free during launch) → [[Business Accounts and Billing]] |
| Trust ladder: reply with an email code; ID check to post and offer; card only for businesses | ✅ **live** → [[ADR-080 Trust ladder]] |
| Launch readiness: photo thumbnails, free for businesses, extra features hidden, Wanted first, report-to-hide, disguised scam words, backup download | ✅ **live** (PR #43) → [[Step 76 - Launch readiness]], [[Launch Plan]] |
| Phone code for casual sellers (For sale, Wanted); ID check for Housing, Jobs, businesses; requests first on home; wording fixes | ✅ **live** (PR #44) → [[ADR-082 Phone code for casual sellers]], [[Phone Codes]] |
| WhatsApp/Google previews and page titles on Cloudflare, robots.txt + sitemap.xml, Arabic-aware any-order search | ✅ **live** (PR #45) → [[ADR-083 Search and link previews]], [[Search]] |
| Colorway: sky blue, cloud white, scarlet logo dot; green still means go | ✅ **live** (PR #46) → [[ADR-084 Sky blue, cloud white and scarlet]] |
| Colour switcher on the test site (options A–E) while the owner picks colours | ✅ live after PR #47 → [[Colour Options 2026-11-17]] |
| Legal and compliance pack: Terms v2, Privacy, Cookies, Refunds, footer + company details, cookie notice, ID-check consent + photos deleted after 30 days, RERA fields, banned items, no fake reviews, accessibility check | ✅ on the branch → [[Legal and Compliance]] |
| API tests | ✅ 252 passing |
| Browser tests: English journey, Arabic journey, all devices, accessibility | ✅ passing (`npm run e2e`, `e2e:ar`, `e2e:devices`, `e2e:a11y`) |
| Automated KYC provider (Stripe Identity etc.) | ⏳ interface ready — see [[KYC Verification]] |
