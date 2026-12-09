---
tags: [architecture, database]
---
# Database Schema

Source of truth: `server/src/db.js` → `MIGRATIONS`: migration 1 = initial schema, 2 = `password_resets` (session 02), 3 = performance indexes (session 05), 4 = `deals` + `ratings` (session 09), 5 = `users.language` (session 12), 6 = profile columns on `users`, 7 = `messages.image`, 8 = `saved_listings`, 9 = `notifications` (all session 13), 10 = `push_subscriptions` (session 15), 11 = `users.email_offers` (session 17), 12 = `messages.kind` + `messages.reply_to`, 13 = `users.last_seen_at` + `listing_views`, 14 = `stories` (all session 20), 15 = `users.hide_activity` (session 22), 16 = `users.cover` + `shop_area` + `shop_hours` (session 24), 17 = feed indexes `idx_deals_created`, `idx_conversations_created`, `idx_users_new_shops` (partial: business accounts) (session 26), 18 = `favourites` (session 28), 19 = `alerts` + `idx_alerts_user` + `idx_alerts_category`, 20 = `blocks` + `idx_blocks_blocked`, 21 = `listings.renewed_at` + `expiry_reminded_at` + `expired_at` (all session 31), 22 = `users.short_name` + `listings.contact_rule`, 23 = `messages.proof`, 24 = `messages.offer_condition` + `offer_warranty` + `offer_returns` + `offer_valid_until`, 25 = `reports.deal_id` + `reports.kind` + `idx_reports_deal` (all session 34), 26 = `users.delete_requested_at` + `deleted_at` + `banned_id_hashes`, 27 = `users.away_until` + `away_periods` + `idx_away_user`, 28 = `reports.outcome` + `listings.budget_raised_at` (all session 37), 29 = `messages.had_contact`, 30 = `conversations.got_it_asked_at`, 31 = `users.terms_version` + `terms_accepted_at`, 32 = `payment_cards` + `users.card_added_at`, 33 = `installment_plans` + `idx_plans_conversation` + `installment_parts` + `idx_parts_due` (all session 40), 34 = `idx_listings_created` + `idx_users_last_seen` (live counters, session 56), 35 = `wallet_entries`, 36 = `users.referral_code` + `idx_users_referral_code` (unique) + `users.referred_by` + `idx_users_referred_by`, 37 = `messages.video` (all session 58), 38 = `support_tickets` + `idx_support_user` + `idx_support_status` + `support_messages` + `idx_support_messages` (session 60). `PRAGMA user_version` = 38 on an up-to-date database (`MIGRATION_COUNT`). Database file: `server/data/unc.sqlite`.

```
users ─┬─< sessions
       ├─< password_resets
       ├─< deals (buyer/vendor, 1 per listing, 1 per conversation) ─┬─< ratings (≤ 2 per deal)
       │                                                            └─< stories (≤ 2 per deal, 1 per side)
       ├─< email_codes (1:1)
       ├─< kyc_submissions
       ├─< saved_listings >── listings (a member's saved requests)
       ├─< listing_views >── listings (who opened a request, once each)
       ├─< notifications (→ actor user, listing?, conversation?)
       ├─< favourites >── users (seller)
       ├─< alerts (saved searches, ≤ 10 per member, session 31)
       ├─< blocks >── users (blocked member, session 31)
       ├─< away_periods (every time away mode was on, session 37)
       ├── payment_cards (1:1, the member's card: token + last 4 only, session 40)
       ├─< wallet_entries (Unc credit, one row per change, session 58)
       ├─< users (referred_by → the member who invited them, session 58)
       ├─< support_tickets (Get Help questions to the Unc team, session 60) ─< support_messages
       ├─< listings ─┬─< listing_images
       │             └─< conversations >── users (vendor)
       │                     ├─< messages (optional private image and video; reply_to → the price message answered)
       │                     └─< installment_plans (paying in parts, session 40) ─< installment_parts
       ├─< reports (→ listing or conversation; deal? since session 34)
       └─< audit_log

banned_id_hashes (on its own: ID fingerprints of deleted banned members, session 37)
```

| Table | Key columns | Notes |
|---|---|---|
| `users` | language `en/ar/NULL` (session 12, NULL = no preference), avatar, bio, interests, onboarded_at (session 13, see below), email_offers `1/0` (session 17, default 1 = email me about new offers), last_seen_at (session 20, see below), hide_activity `0/1` (session 22: 1 = "Hide when I'm online"; `last_seen_at` is then cleared and not recorded), cover / shop_area / shop_hours (session 24, business accounts only: cover photo file in public `uploads/covers`, area text ≤80, hours JSON = 7 entries Sunday…Saturday, each `null` or `{open, close}` "HH:MM"), short_name `0/1` (session 34, see below), delete_requested_at / deleted_at / away_until (session 37, see below), terms_version / terms_accepted_at / card_added_at (session 40, see below), referral_code / referred_by (session 58, see below), email (unique), password_hash, display_name, account_type `individual/business`, role `user/admin`, email_verified_at, **kyc_status** `unverified/pending/approved/rejected`, banned_at | `kyc_status` is the fast flag every gate checks |
| `sessions` | token_hash (PK), user_id, expires_at | Only SHA-256 of the cookie token |
| `password_resets` | token_hash (PK), user_id, expires_at, used_at | Only SHA-256 of the emailed token; 30 min; single use. Added in migration 2 (session 02) |
| `email_codes` | user_id (PK), code_hash, expires_at, attempts | 6-digit code, peppered hash, 15 min, 5 tries |
| `kyc_submissions` | legal_name, date_of_birth, country, id_type, **id_number_last4**, **id_number_hash**, business_name, business_reg_number, doc_front, doc_back, selfie, business_doc, status, review_note, reviewer_id | Full ID number never stored. File columns hold random filenames in `uploads/kyc/` |
| `listings` | buyer_id, title, description, category, budget_min/max, currency, city, needed_by, status `open/fulfilled/closed`, renewed_at / expiry_reminded_at / expired_at (session 31, see below), contact_rule (session 34, see below), budget_raised_at (session 37, see below) | The buyer's *request*. `city` is free text, but known Bahrain areas are saved in one spelling by `normalizeCity()` (`shared/areas.js`, session 31) — same for `users.city` and `alerts.city` |
| `listing_images` | listing_id, file | Up to 6 (`MAX_PHOTOS`, was 3 before session 13), public in `uploads/listings/`; the owner can add/remove them later |
| `conversations` | listing_id **NOT NULL**, buyer_id, vendor_id, last_message_at, got_it_asked_at (session 40, see below) | `UNIQUE(listing_id, vendor_id)`, `CHECK(buyer_id <> vendor_id)` |
| `messages` | conversation_id, sender_id, body, offer_price, read_at, image | `image` (migration 7, session 13) = random filename in `uploads/chat/` — **private**, only served to the two participants (and admins via a report). Body may be empty when a photo is attached. `kind` + `reply_to` (migration 12, session 20): see below. `proof` and the four `offer_*` columns (migrations 23–24, session 34): see below. `had_contact` (migration 29, session 40): see below. `video` (migration 37, session 58): see below |
| `deals` | listing_id (unique), conversation_id (unique), buyer_id, vendor_id, created_at | Recorded when the buyer marks a request fulfilled and picks the seller. Session 09 |
| `ratings` | deal_id, rater_id, ratee_id, stars 1–5, comment, created_at | `UNIQUE(deal_id, rater_id)`; visibility rule in `lib/ratings.js`. Session 09 |
| `saved_listings` | user_id, listing_id, created_at | `PRIMARY KEY(user_id, listing_id)`; both `ON DELETE CASCADE`. The "♡ Save" list. Migration 8, session 13 |
| `notifications` | user_id, kind, actor_id?, listing_id?, conversation_id?, created_at, read_at | kind = `offer/deal/rating/kyc_approved/kyc_rejected/favourite-request/alert-match/expiring/expired/found-elsewhere/request-closed/report-action/report-no-action/budget-raised/did-you-get-it/plan-proposed/plan-accepted/plan-declined/part-paid/part-confirmed/part-due/part-late/referral-reward/support-reply` (`KINDS` in `lib/notify.js`; `alert-match`, `expiring`, `expired` added in session 31, `found-elsewhere` and `request-closed` in session 34, `report-action`, `report-no-action` and `budget-raised` in session 37, `did-you-get-it` and the seven `plan-*` / `part-*` kinds in session 40, `referral-reward` in session 58, `support-reply` in session 60). No text stored: the app writes the wording from `kind`, in the reader's language. `actor_id` → `ON DELETE SET NULL`, the rest cascade. Migration 9, session 13 |
| `push_subscriptions` | user_id, endpoint (UNIQUE), p256dh, auth, created_at | One row per phone/computer that turned on push notifications. `endpoint` is the push service's address for that device; `p256dh`/`auth` encrypt the message so only that device can read it. Cascade on user delete. Migration 10, session 15 |
| `listing_views` | listing_id, user_id, first_seen_at | `PRIMARY KEY(listing_id, user_id)`: each logged-in member counted once per request (never the buyer). Drives "👀 N people looked at it" (`viewCount`, owner only). Both cascade. Migration 13, session 20 |
| `stories` | deal_id, author_id, body (5–280 chars), image?, created_at, hidden_at | "Found it" stories. `UNIQUE(deal_id, author_id)`: buyer and seller may each share one per deal. `image` = random filename in `uploads/stories/` (**public**). `hidden_at` = hidden by an admin. Both cascade. Migration 14, session 20 |
| `favourites` | user_id, seller_id, created_at | `PRIMARY KEY(user_id, seller_id)` (my favourites), `idx_favourites_seller` (count on profiles); both cascade. Migration 18, session 28 |
| `alerts` | id, user_id, q?, category?, city?, min_budget?, created_at | Request alerts: a seller's saved search. Empty field = any; at least one is set (checked in `routes/alerts.js`), at most 10 per member. `idx_alerts_user` (my alerts), `idx_alerts_category` (matching every new request; checked in `server/test/performance.test.js`). Cascade on user delete. Migration 19, session 31 |
| `blocks` | user_id (blocker), blocked_id, created_at | `PRIMARY KEY(user_id, blocked_id)`; `idx_blocks_blocked` for the other direction. Both cascade. Rules in `server/src/lib/blocks.js`. Migration 20, session 31 |
| `reports` | reporter_id, listing_id?, conversation_id?, reason, status, deal_id?, kind?, outcome? | `deal_id` + `kind` (migration 25, session 34) and `outcome` (migration 28, session 37): see below |
| `away_periods` | id, user_id, starts_at, ends_at | One row each time a member turned on away mode. `ends_at` = the day after the last away day (or the moment they came back early). Reply times leave out messages that arrived inside one of these periods. `idx_away_user (user_id, ends_at)`. Cascade on user delete. Migration 27, session 37 |
| `banned_id_hashes` | id_number_hash (PK), created_at | The ID-number fingerprint (same hash as `kyc_submissions.id_number_hash`) of a **banned** member whose account was deleted, so the same ID can't verify a new account. Never the ID number itself. Migration 26, session 37 |
| `payment_cards` | user_id (PK), provider, provider_ref, brand, last4, exp_month, exp_year, created_at | One card per member (adding a new one replaces it). **Never the card number**: only the payment company's token (`provider_ref`), the brand, the last 4 digits and the expiry. Cascade on user delete; also removed by `deleteNow()`. Migration 32, session 40 |
| `installment_plans` | id, conversation_id, buyer_id, vendor_id, proposed_by, provider, total, currency, parts, every, status, created_at, decided_at | "Paying in parts" for one chat. `idx_plans_conversation`. Cascade when the conversation is deleted. Migration 33, session 40, see below |
| `installment_parts` | id, plan_id, n, amount, due_on, paid_at, confirmed_at, reminded_at, late_notified_at | One row per payment of a plan. `UNIQUE(plan_id, n)`; `idx_parts_due (due_on)` for the hourly reminders. Cascade when the plan is deleted. Migration 33, session 40 |
| `wallet_entries` | id, user_id, amount, reason, ref, created_at | Unc credit: one row per change. `UNIQUE(user_id, reason, ref)`. Cascade on user delete; also removed by `deleteNow()`. Migration 35, session 58, see below |
| `support_tickets` | id, user_id, topic, status, created_at, updated_at | A member's question to the Unc team (Get Help). Members only ever see their own. Cascade on user delete; also removed by `deleteNow()`. Migration 38, session 60, see below |
| `support_messages` | id, ticket_id, from_admin, body, created_at | The messages in one question: the member's and the team's answers. Cascade when the question is deleted. Migration 38, session 60 |
| `audit_log` | actor_id, action, target, meta (JSON) | KYC decisions, file views, bans, etc. |

## Indexes added in session 05 (migration 3)
| Index | Speeds up |
|---|---|
| `idx_conversations_buyer (buyer_id, last_message_at)` / `idx_conversations_vendor (vendor_id, last_message_at)` | inbox, unread counter |
| `idx_messages_unread (conversation_id, sender_id) WHERE read_at IS NULL` | unread counter, marking read (partial: only unread rows) |
| `idx_listings_buyer (buyer_id, created_at)` | My requests |
| `idx_listing_images (listing_id)` | photos per request |
| `idx_sessions_user (user_id)` | log out everywhere / bans |
Why: [[ADR-013 Performance]].

## Profile columns on `users` (session 13, migration 6)
| Column | Notes |
|---|---|
| `avatar` | random filename in `uploads/avatars/` (public); NULL = show the first letter. Never the KYC selfie |
| `bio` | up to 300 characters |
| `interests` | `NOT NULL DEFAULT '[]'` — JSON list of up to 8 categories; drives `GET /api/listings/for-you` |
| `onboarded_at` | set when the welcome step is finished or skipped (`POST /api/auth/onboarded`) |

## Session 20 columns (migrations 12–13)
| Column | Notes |
|---|---|
| `messages.kind` | `NULL` = normal message, `'accept'` / `'decline'` = a one-tap answer to the other side's price (`CHECK`) |
| `messages.reply_to` | the price message that was answered (`REFERENCES messages(id) ON DELETE CASCADE`); a price can be answered only once |
| `users.last_seen_at` | set by `loadUser` (`server/src/middleware/auth.js`) at most once a minute; "🟢 Active now" = within 5 minutes (`ACTIVE_MINUTES` in `lib/activity.js`) |

Index `idx_messages_reply (reply_to) WHERE reply_to IS NOT NULL` (migration 12) answers "has this price been answered?". `listing_views` counts use its primary key (`sqlite_autoindex_listing_views_1`); that and the reply-time query in `lib/activity.js` are checked in `server/test/performance.test.js`.

## Session 31 columns on `listings` (migration 21)
| Column | Notes |
|---|---|
| `renewed_at` | when the 30 days last restarted ("Keep it open" = `POST /api/listings/:id/renew`, or reopening via `/status`). The request expires 30 days after `COALESCE(renewed_at, created_at)` (`EXPIRES_AT_SQL` in `lib/expiry.js`) |
| `expiry_reminded_at` | when the "Still looking?" reminder (day 27) went out; cleared on renew/reopen so it can be sent again |
| `expired_at` | set when `runExpiry()` closed the request at day 30; cleared on reopen |

## Session 34 columns (migrations 22–25)
| Column | Notes |
|---|---|
| `users.short_name` | `INTEGER NOT NULL DEFAULT 0`. 1 = "Show only my first name": other members see "Sam B." instead of "Sam Buyer" (`nameFor()` in `shared/names.js`). Personal accounts only (shops always show their full name). Migration 22 |
| `listings.contact_rule` | `TEXT NOT NULL DEFAULT 'anyone'`: who may make offers on this request — `anyone`, `shops` (business accounts), `rated` (at least one visible rating and an average of 4★ or more), `favourites` (the buyer's favourite sellers). No `CHECK` in the database: the list is checked in code (`CONTACT_RULES` in `server/src/lib/contact.js`). Sellers who already have a conversation on the request are never cut off. Migration 22 |
| `messages.proof` | `NULL`, `'photo'` (the seller's photo showing the chat's code on paper) or `'ask'` (the buyer asked for one) (`CHECK`). A new column because `messages.kind` only allows `accept/decline`. Migration 23 |
| `messages.offer_condition` | `new / like-new / good / fair`, or NULL. Only on a seller's message with a price. Migration 24 |
| `messages.offer_warranty` | `none / 1m / 3m / 6m / 12m`, or NULL. Migration 24 |
| `messages.offer_returns` | `none / 3d / 7d`, or NULL. Migration 24 |
| `messages.offer_valid_until` | a date (`YYYY-MM-DD`), today up to 60 days ahead; the last day the price can be accepted. Migration 24 |
| `reports.deal_id` | the deal a "Something went wrong" report is about (`REFERENCES deals(id) ON DELETE SET NULL`); index `idx_reports_deal`. The report also points at the deal's conversation. Migration 25 |
| `reports.kind` | `not-as-described / no-show / payment / other` (`DEAL_PROBLEMS` in `server/src/routes/ratings.js`; checked in code, not in the database). NULL for ordinary reports. Migration 25 |

The offer-detail values are checked in `server/src/lib/offers.js`, not by the database. "What people are asking for" (`GET /api/demand`) reads open requests through `idx_listings_status (status, created_at)`, an index from migration 1 — no new index needed (checked in `server/test/performance.test.js`).

## Session 37 columns and tables (migrations 26–28)
| Column / table | Notes |
|---|---|
| `users.delete_requested_at` | When the member asked to delete their account ("Delete my account"). NULL = no request, or they cancelled. After 7 days (`DELETE_AFTER_DAYS` in `server/src/lib/deletion.js`) the account is wiped. Migration 26. See [[ADR-043 Download and delete my data]] |
| `users.deleted_at` | When the account was wiped. The row stays (so other people's chats, deals and ratings still make sense) but becomes "Deleted member", with a made-up email (`deleted-<id>@deleted.invalid`), an unusable password, no photo, bio or city, and `banned_at` set so it is hidden like a suspended account. Migration 26 |
| `banned_id_hashes` | New table, see above. Filled by `deleteNow()` only when the deleted member was banned. `POST /api/kyc` refuses an ID whose fingerprint is in it. Migration 26 |
| `users.away_until` | Away mode: the **last** away day (`YYYY-MM-DD`), from today up to 60 days ahead (`MAX_AWAY_DAYS` in `lib/activity.js`), or NULL. While away: no alert, favourite or budget heads-ups. From the day after, the member counts as back. Migration 27. See [[ADR-045 Away mode]] |
| `away_periods` | New table, see above. Written by `setAway()` in `lib/activity.js`: turning away mode on closes any running period and starts a new one; "I'm back" ends the running one now. Migration 27 |
| `reports.outcome` | `action` (the team did something) or `nothing` (nothing against the rules) (`CHECK`), or NULL (old reports, or resolved without an answer). Set by `POST /api/admin/reports/:id/resolve`; the reporter gets a 🔔 `report-action` / `report-no-action`. Migration 28. See [[ADR-047 Report follow-up and raise my budget]] |
| `listings.budget_raised_at` | When the buyer last used "Raise my budget" (`POST /api/listings/:id/budget`). Used to allow it only once every 24 hours. Migration 28 |

The owner dashboard (`GET /api/admin/metrics`, `server/src/lib/metrics.js`) adds no tables or columns: it counts rows already in `listings`, `conversations`, `deals` and `users`. See [[ADR-044 Owner dashboard]].

## Session 40 columns and tables (migrations 29–33)
| Column / table | Notes |
|---|---|
| `messages.had_contact` | `INTEGER NOT NULL DEFAULT 0`. 1 = the message had a phone number, email, link or @handle when it was sent (`hasContacts()` in `shared/contact-mask.js`). The text is saved as written; until a price is accepted in that chat, the **other** person sees those parts as 📵. The comment in `db.js` says it is also "counted for the owner dashboard", but `lib/metrics.js` does not read it yet. Migration 29. See [[ADR-048 Hide contact details until a price is agreed]] and [[Keeping Deals on Unc]] |
| `conversations.got_it_asked_at` | When the buyer was sent the 🔔 "Did you get it?" (3 days after a price was accepted, if the request is still open). Set once, so the buyer is asked only once per chat. Migration 30. See [[ADR-049 Did you get it]] |
| `users.terms_version` | `INTEGER NOT NULL DEFAULT 0`: the version of the Terms the member agreed to. Members whose number is lower than `TERMS_VERSION` (`server/src/lib/terms.js`, now 1) must agree again before posting, offering or answering. Members who joined before session 40 have 0. Migration 31. See [[ADR-050 Terms of use]] |
| `users.terms_accepted_at` | When they agreed (at sign-up, or with "I agree" later). Migration 31 |
| `payment_cards` | New table, see above. Written by `POST /api/payments/card`. In showcase mode (`PAYMENT_PROVIDER=test`) `provider` = `test` and `provider_ref` is a made-up token like `tok_test_visa_4242_12_39`. Migration 32. See [[ADR-051 Payment card when joining]] |
| `users.card_added_at` | When the member last added a card. NULL = no card yet: posting, offering and answering are refused (`CARD_REQUIRED`). Migration 32 |
| `installment_plans` | New table, see above. `provider` = `seller` (the buyer and seller agree it themselves; Unc records it and sends reminders, no money goes through Unc) or `partner` (kept for an installment company later) (`CHECK`). `total` = the accepted price; `parts` = 2–6 payments; `every` = `week` / `2weeks` / `month` (`CHECK`); `status` = `proposed` / `active` / `declined` / `cancelled` / `completed` (`CHECK`); `decided_at` = when it was accepted, declined, cancelled or completed. Migration 33. See [[ADR-052 Paying in parts]] |
| `installment_parts` | New table, see above. `n` = 1, 2, 3…; `amount` = equal parts, with whatever doesn't divide added to the first one; `due_on` = `YYYY-MM-DD`. `paid_at` = the buyer pressed "I've paid"; `confirmed_at` = the seller pressed "Received" (this also fills `paid_at` if it was empty). `reminded_at` / `late_notified_at` make sure each reminder goes out only once. Migration 33 |

How it fits together: [[Deals, Terms, Cards and Installments]].

## Session 58 columns and tables (migrations 35–37)
| Column / table | Notes |
|---|---|
| `wallet_entries` | New table, see above. `amount` = `INTEGER NOT NULL`, in thousandths of a dinar (fils): 1000 = BD 1.000; + adds credit, − would take it away. `reason` = `referral` (to the inviter) or `referral-welcome` (to the friend who joined); checked in code, not by the database. `ref` = what the credit is for (e.g. `user:42` = the friend's member number), may be NULL. The `UNIQUE(user_id, reason, ref)` rule means the same reward can never be given twice: `addCredit()` (`server/src/lib/wallet.js`) uses `INSERT OR IGNORE`. The balance is the sum of a member's rows (`balanceOf()`); the currency is always `BHD` (`CREDIT_CURRENCY`). Not real money yet: it can't be paid out. Migration 35. See [[ADR-056 Orders and wallet credit]] |
| `users.referral_code` | The member's invite code: 8 characters from `A–Z` and `2–9` without the look-alikes `0 O 1 I`. Made the first time the member opens the invite page (`referralCodeOf()` in `server/src/lib/referrals.js`), NULL before that. Unique index `idx_users_referral_code`. Migration 36. See [[ADR-057 Refer a friend]] |
| `users.referred_by` | The member who invited them (`REFERENCES users(id) ON DELETE SET NULL`), saved at sign-up from the `ref` code; NULL if no code, an unknown code, or a banned inviter. Index `idx_users_referred_by` (counts on the invite page). Migration 36 |
| `messages.video` | Random filename (`.mp4`, `.mov` or `.webm`) in `uploads/chat/` — **private** like `image`: only served to the two people in the chat (and admins via a report). Body may be empty when a video is attached. Migration 37. See [[ADR-058 Short videos in chats]] |

The orders page (`GET /api/orders`) adds no table: it reads `conversations`, `messages` (`kind = 'accept'`), `deals`, `ratings` and `installment_plans`. How it fits together: [[Orders, Wallet, Invites and Video]].

## Session 60 tables (migration 38)
| Column / table | Notes |
|---|---|
| `support_tickets` | New table, see above. `user_id` → `users(id) ON DELETE CASCADE`. `topic` = `account` / `verification` / `offers` / `payments` / `safety` / `other` (`SUPPORT_TOPICS` in `server/src/routes/support.js`; checked in code, not by the database). `status` = `open` (waiting for the team), `answered` (the team replied last) or `closed` (`CHECK`, default `open`). `updated_at` changes with every new message and when the question is closed. A member may have at most 3 questions that are not closed (`MAX_OPEN_TICKETS`). Indexes: `idx_support_user (user_id)` (my questions) and `idx_support_status (status, updated_at)` (the admins' queue, oldest first) |
| `support_messages` | New table, see above. `ticket_id` → `support_tickets(id) ON DELETE CASCADE`. `from_admin` = `INTEGER NOT NULL DEFAULT 0`: 1 = an answer from the Unc team, 0 = the member. `body` = the text (member: 10–2000 characters for the first message, 2–2000 for a follow-up; team: 2–4000), checked in code. Index `idx_support_messages (ticket_id)` |

This is **not** a way for members to message each other: only the member who asked and the admins can see a question. Because a deleted account's row stays ("Deleted member"), the cascade never fires on deletion, so `deleteNow()` removes the member's questions and their messages itself. How it fits together: [[Get Help]].

## Indexes added in session 13
| Index | Speeds up |
|---|---|
| `idx_saved_listing (listing_id)` | cascade/lookups by request (the primary key already covers "my saved list") |
| `idx_notifications_user (user_id, id)` | the 🔔 list, newest first |
| `idx_notifications_unread (user_id) WHERE read_at IS NULL` | the 🔔 unread badge (partial: only unread rows) |
| `idx_push_user (user_id)` | finding a member's devices when an offer arrives (session 15) |
Checked in `server/test/performance.test.js`.

## Housekeeping
`cleanupExpired(db)` deletes expired sessions, expired email codes and expired/used reset links at start-up and every hour. `runExpiry(db)` (`server/src/lib/expiry.js`, session 31) runs at the same times: it reminds buyers about open requests at day 27 and closes them at day 30. `runDeletions(db)` (`server/src/lib/deletion.js`, session 37) also runs at start-up and every hour: it wipes accounts whose 7-day wait is over. Session 40 adds two more at the same times: `askDidYouGetIt(db)` (`server/src/lib/notify.js`) sends the "Did you get it?" 🔔, and `runInstallmentReminders(db)` (`server/src/lib/installments.js`) reminds the buyer the day before a part is due and tells both sides when a part is 3 days late.

## How migrations work
- `PRAGMA user_version` stores how many migrations have run.
- On start, `migrate()` runs every migration after that number, each in a transaction.
- **To change the schema:** append a new string to `MIGRATIONS` (e.g. `ALTER TABLE users ADD COLUMN phone TEXT;`). **Never edit an old one** — existing databases have already run it.

## Inspect the database by hand
Install *DB Browser for SQLite* (free, https://sqlitebrowser.org) and open `server/data/unc.sqlite`. Stop the server first or open read-only.

## Migrations 39–40 (session 77)
- **39:** `listings.item_condition` TEXT NOT NULL DEFAULT 'any' (any/new/used); `listings.sample` INTEGER NOT NULL DEFAULT 0 (1 = demo data from `npm run seed`).
- **40:** `messages.offer_stock` TEXT (in-stock/order); `messages.offer_delivery` TEXT (pickup/delivery/both).
See [[ADR-068 Marketplace first]].

## Migration 41 (session 80): Bahraini Dinar
- **41:** `TO_BHD_SQL` (exported from `db.js`, also run by the seed). Converts `messages.offer_price` (by the listing's currency), `installment_parts.amount`, `installment_plans.total` and `listings.budget_min/max` from USD/EUR/GBP/CAD/AUD to BHD and sets `currency = 'BHD'`. No new columns; the `currency` columns stay for later. See [[ADR-070 Bahraini Dinar only]].

## Migration 42 (session 82): sections
- `listings.section` TEXT NOT NULL DEFAULT 'wanted' CHECK IN ('wanted','housing','jobs'); `bedrooms` INTEGER; `furnished` INTEGER (1/0/NULL); `job_type` TEXT CHECK IN ('full-time','part-time','contract'); `held_at`, `held_reason` (held by the scam checks; hidden from others); `checked_at` (approved by an admin; not held again). Housing rent is stored in `budget_min` = `budget_max`. Index `idx_listings_section(section, status, created_at)`. See [[ADR-071 Craigslist-style sections]].

## Migration 43 (session 84): For sale
- `listings.section` now also allows `'forsale'`. Done by swapping the column (add `section_new` with the new CHECK, copy, drop the index and the old column, rename, recreate `idx_listings_section`), because SQLite can't change a CHECK rule. No rows are deleted. For sale ads keep the asking price in `budget_min` = `budget_max` and New/Used in `item_condition`. See [[ADR-072 For sale section and calmer ad rows]].

## Migration 44 (session 88): businesses
- `ad_credit` (user_id, amount fils ±, reason pack/ad/refund/grant, listing_id, payment_id): balance = SUM(amount).
- `ad_payments` (user_id, receipt_no UNIQUE, kind pack/ad, pack, amount, credit, listing_id, card_brand, card_last4, provider_ref, actor_id).
- `listings.paid_fils`, `listings.posted_by`.
- `team_members` (business_id, user_id).
- `team_invites` (business_id, email).
- `sessions.actor_id` (a team member using the business).

See [[ADR-077 Business accounts, paying for ads and teams]].

## Migration 45 (session 102): thumbnails
- `listing_images.thumb` TEXT: a ~480px copy made by the browser (NULL for older photos; the full photo is used).

## Migration 46 (session 102): phone codes
- `users.phone` (`+973XXXXXXXX`, unique when set), `users.phone_verified_at`.
- `phone_codes` (one row per member): `phone`, `code_hash`, `expires_at`, `attempts`, `sends`, `first_sent_at` (for the 5-a-day limit). See [[Phone Codes]].

## Migrations 47–49 (session 107): legal and compliance
- 47: deletes demo ratings, stories and deals between demo members, and clears demo avatars (no fake reviews or borrowed faces).
- 48: `kyc_submissions.photos_deleted_at` (ID photos and selfie deleted 30 days after the decision) and `consent_at`.
- 49: `listings.advertiser` (`owner`/`agent`, housing) and `listings.rera_licence`.
See [[Legal and Compliance]].
