---
tags: [setup, config]
updated: 2026-10-21 (session 20)
---
# Environment Variables

All settings live in `server/src/config.js`. Each reads an environment variable with a safe development default.

## The easy way: a `.env` file
1. In the project folder copy `.env.example` → `.env` (Windows: `copy .env.example .env`; Mac/Linux: `cp .env.example .env`).
2. Edit `.env`: one `NAME=value` per line, `#` starts a comment.
3. Restart the app. `npm run dev`, `npm start` and `npm run seed` load it automatically through Node's built-in flag `--env-file-if-exists=../.env` (in `server/package.json`) — no extra package needed.
4. `.env` is in `.gitignore`: it is **never committed**, so passwords and API keys stay on your machine.
> Tests (`npm test`) deliberately ignore `.env` and always use the in-memory mailer, so they can never send real email.

## All variables
| Variable | Default | Purpose |
|---|---|---|
| `NODE_ENV` | (unset) | `production` when live: secure cookies, no dev codes, requires `SECRET_PEPPER` and a real `MAIL_TRANSPORT`. |
| `PORT` | `4000` | Port the API listens on. |
| `DATA_DIR` | `server/data` | Database + uploads. **Back this up.** |
| `DB_FILE` | `$DATA_DIR/unc.sqlite` | Database file path. |
| `CLIENT_DIST` | `client/dist` | **Optional — leave unset.** Folder of the built website (`npm run build`) that `npm start` serves. Tests point it at a small stand-in `index.html`. Session 20. |
| `SECRET_PEPPER` | `dev-only-pepper-change-me` | Secret mixed into ID-number and email-code hashes. **Required in production.** Generate: `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`. Never change after launch. |
| `ADMIN_EMAIL` | `admin@unc.local` | Admin created on first start. |
| `ADMIN_PASSWORD` | `ChangeMe123!` | Its password (only used when first created). **Change in production.** |
| `TRUST_PROXY` | `0` | Number of proxies in front of the app. **0 locally; 1 on Render/Railway/Fly or behind one nginx.** Needed so rate limits see each visitor's real IP. See [[ADR-014 Rate limiting]]. |
| `KYC_PROVIDER` | `manual` | See [[KYC Verification]]. |
| `APP_URL` | `http://localhost:5173` | Public website address, used to build links in emails (password reset) and, since session 20, the link-preview card (`og:url`, `og:image`) WhatsApp & co. show for a pasted link. Production: **must** be the public `https://yourdomain.com`, or previews show no picture. If you run `npm start` locally, use `http://localhost:4000`. |
| `MAIL_TRANSPORT` | `console` | `console` (print), `smtp`, or `resend`. Production refuses to start with `console`. See [[Email Sending]]. |
| `MAIL_FROM` | `Unc <no-reply@unc.local>` | Sender shown in emails. Must be an address/domain your provider has verified. |
| `SMTP_HOST` | — | e.g. `smtp.resend.com`, `smtp.gmail.com` |
| `SMTP_PORT` | `587` | 587 (STARTTLS) or 465 (TLS) |
| `SMTP_SECURE` | `false` | `true` only for port 465 |
| `SMTP_USER` / `SMTP_PASS` | — | Login from your provider. For `smtp.gmail.com` spaces in `SMTP_PASS` are removed automatically (App Passwords are shown with spaces). |
| `RESEND_API_KEY` | — | For `MAIL_TRANSPORT=resend` |
| `SMS_TRANSPORT` | `console` | Phone codes ([[Phone Codes]]): `console` (print; the test site shows the code on screen) or `twilio`. A real site with `console` turns phone codes off. |
| `TWILIO_ACCOUNT_SID` | — | For `SMS_TRANSPORT=twilio` |
| `TWILIO_AUTH_TOKEN` | — | For `SMS_TRANSPORT=twilio` (a secret) |
| `TWILIO_FROM` | — | The number or sender name texts come from |
| `BUSINESS_NAME` | — | Company name shown in the footer and legal pages (session 107). Leave empty until the CR is issued: the site then says "not yet a registered company" |
| `BUSINESS_CR` | — | CR number shown next to the name |
| `BUSINESS_ADDRESS` | — | Registered address |
| `BUSINESS_EMAIL` | — | Contact email for privacy, refunds and copyright requests (else the Get help page) |
| `CHROMIUM_PATH` | — | Browser tests only: path to a Chrome/Chromium when Playwright's own is missing |
| `VAPID_PUBLIC_KEY` / `VAPID_PRIVATE_KEY` | generated | **Optional.** Keys for phone notifications ([[Push Notifications]]). Empty = made automatically once and kept in `server/data/vapid.json`. Set them only if that folder isn't kept between deploys. Make a pair with `npx web-push generate-vapid-keys` (inside `Unc-APP`). Never change them casually: every phone would have to turn notifications on again. |
| `VAPID_SUBJECT` | `APP_URL` if it starts with https, else `mailto:admin@unc.local` | Contact the push services can use. iPhones refuse fake addresses: set your real site address (`https://…`) or `mailto:you@yourdomain.com` when you go live. |

## Other ways to set them
- **One-off, Mac/Linux:** `PORT=4001 npm start`
- **One-off, Windows PowerShell:** `$env:PORT=4001; npm start`
- **Hosting platforms:** the dashboard's "Environment" page (Render, Railway, Fly.io…). Real environment variables win over `.env`.
