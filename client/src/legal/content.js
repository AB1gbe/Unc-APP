// The legal pages (session 107, ADR-085): Terms, Privacy, Cookies and
// Refunds, written to match what the app really does. A DRAFT: a lawyer in
// Bahrain must review them before launch (see docs/Research/Bahrain
// Business and Legal Research 2026-12-09.md).
//
// Each page is a list of [heading, [paragraphs]]. Every text goes through
// t() so it has Arabic (client/src/locales/ar.js).
//
// Changing what members agree to in the Terms or the Privacy policy?
// Raise TERMS_VERSION in server/src/lib/terms.js and LEGAL_UPDATED below.
import { t } from '../i18n.jsx';

export const LEGAL_UPDATED = '2026-12-09';

export const TERMS = () => [
  [t('1. What Unc is'), [
    t('Unc is an online marketplace for Bahrain. People and businesses post things for sale, homes for rent and jobs, and people post what they are looking for (Wanted) so shops and sellers can answer with offers.'),
    t('Unc is not the buyer, seller, landlord, employer or agent in any deal. The deal is between the members. Unc does not own, check or deliver the items, and does not take or hold payments between members.'),
  ]],
  [t('2. Who can use Unc'), [
    t('You must be at least 18. One person or business, one account. The details you give must be true and your own.'),
    t('Businesses (such as shops, companies and real estate agencies) need a valid Bahraini Commercial Registration (CR) and must pass the ID check. Team members act for the business and the business is responsible for what they do.'),
    t('Keep your password safe. You are responsible for what happens on your account.'),
  ]],
  [t('3. Checks and badges'), [
    t('A confirmed email lets you reply and chat. A confirmed mobile number lets a person sell their own things and post Wanted requests. The ID check is needed to post housing and job ads, to post as a business and to make offers on requests.'),
    t('Badges such as ID-checked and Phone-checked only mean that check was done. They do not promise that a member, an item or an ad is honest. Always take the usual care before you pay.'),
  ]],
  [t('4. Posting rules'), [
    t('Ads and requests must be honest, describe the real item, place or job, use your own photos or photos you have the right to use, and stay in the right section and category.'),
    t('Do not put phone numbers, emails or links in ads. Members talk inside the ad’s chat.'),
    t('Not allowed: stolen, fake or illegal items; weapons, ammunition and explosives; drugs and medicines; alcohol and tobacco products; animals and wildlife; adult content; documents, ID cards and accounts; money, gift cards and crypto; anything that needs a licence the seller does not have; and anything against the law of Bahrain.'),
    t('Never ask for money before the buyer has seen the item or the place, or before a job starts. Unc refuses or holds ads that look like scams.'),
    t('Housing: say whether you are the owner or a licensed real estate agent. Agents must give their RERA licence number, which is shown on the ad, and must have the owner’s approval to advertise.'),
    t('Jobs: everyone who posts a job must pass the ID check, and a business must have a valid CR. Never ask job seekers for money (for visas, training, uniforms or anything else). Do not discriminate. Unc is an ad board, not a recruitment agency.'),
  ]],
  [t('5. Chats'), [
    t('Members contact each other only inside the chat of an ad or a request. Until a price is agreed, Unc hides phone numbers, emails and links in chats.'),
    t('No spam, harassment, threats or insults. Our team may read a chat when it is reported.'),
  ]],
  [t('6. Deals between members'), [
    t('Buyers and sellers agree the price, the hand-over, the payment and any warranty or returns between themselves. Shops must also follow Bahrain’s consumer protection law.'),
    t('Meet in a public place, check the item before you pay, and never pay to someone who pushes you to leave Unc. Unc is not responsible for items, payments, delivery or what members do, except where the law says otherwise.'),
  ]],
  [t('7. Fees for businesses'), [
    t('People never pay Unc. Businesses pay for ads: the price is shown before you post or buy a pack. During the launch period ads are free.'),
    t('Payments are taken by a licensed payment company. Unc never sees or stores your full card number. Prices will include VAT when Unc is registered for VAT. Refunds follow the Refund policy.'),
  ]],
  [t('8. Your content'), [
    t('You keep the rights to what you post. You let Unc show, store and resize it on Unc and in link previews while it is on Unc.'),
    t('Only post photos and text that you made or have the right to use. If you think something on Unc uses your work without permission, tell us through the Get help page and we will check it and remove it if it does.'),
  ]],
  [t('9. Reviews'), [
    t('Ratings come only from deals marked on Unc and must be honest and about the deal. Fake reviews, reviewing yourself, and offering or asking for anything in return for a review are not allowed.'),
  ]],
  [t('10. Reports, removal and suspension'), [
    t('You can report an ad, a request, a chat or a member. Unc may hold or remove ads, limit or close accounts that break these Terms or the law, and keep records needed for safety or by law. Unc may share information with the police or other authorities when the law requires it.'),
  ]],
  [t('11. Your data'), [
    t('How Unc uses your data is explained in the Privacy policy. You can download your data and delete your account from your Account page.'),
  ]],
  [t('12. Responsibility'), [
    t('Unc is provided as it is. As far as the law allows, Unc is not responsible for losses caused by members, items, ads or deals, or by the site being unavailable. Nothing in these Terms limits rights that Bahraini law does not allow to be limited.'),
  ]],
  [t('13. Changes'), [
    t('If these Terms change in an important way, we will show the new version and ask you to agree again before you post, offer or answer.'),
  ]],
  [t('14. Law'), [
    t('These Terms are governed by the laws of the Kingdom of Bahrain, and the courts of Bahrain decide any dispute.'),
  ]],
];

export const PRIVACY = () => [
  [t('Who we are'), [
    t('Unc runs this website and app and decides how your personal data is used. Our details are at the bottom of this page. Bahrain’s Personal Data Protection Law (Law No. 30 of 2018) applies.'),
  ]],
  [t('What we collect'), [
    t('Your account: name, email, password (stored only as a one-way hash), account type, area, language and when you agreed to the Terms.'),
    t('Your profile, if you add it: photo, short bio, interests and, for shops, a cover photo, area and opening hours.'),
    t('Your mobile number, if you confirm it. It is never shown to other members.'),
    t('The ID check: legal name, date of birth, country, ID type, the last 4 characters of your ID number with a one-way code made from it, photos of your ID and a selfie and, for businesses, the business name, CR number and CR document.'),
    t('What you post and send: ads, requests, photos, offers, chat messages, ratings, reports and help questions.'),
    t('How you use Unc: when you were last active, which ads you looked at, saved searches and notification settings, and technical data such as your IP address, kept for security and to stop abuse.'),
    t('Payments for businesses: the card’s brand, last 4 digits and expiry date, and your receipts. The full card number is kept only by the payment company.'),
  ]],
  [t('Why we use it'), [
    t('To run your account and the marketplace: showing ads, chats, offers and notifications (needed to provide the service you asked for).'),
    t('To keep Unc safe: checks, scam detection, moderation of reports and stopping one person opening many accounts (our legitimate interest in a safe marketplace, and legal duties).'),
    t('The ID check, including matching your selfie to your ID, only with your consent, which you give when you submit it.'),
    t('Push notifications only if you turn them on. Unc does not sell your data and does not use it for advertising.'),
  ]],
  [t('Who sees it'), [
    t('Other members see your public profile (name or first name, photo, area, ratings and badges), your ads and requests, and the messages you send them. They never see your email, mobile number or ID documents.'),
    t('The Unc team sees what it needs to: ID checks, reported ads and chats, and help questions.'),
    t('Companies that run parts of Unc for us, only for that purpose: Cloudflare (hosting and storage), our email provider, our text message provider, our payment company and, if you turn on notifications, your browser’s push service (Apple, Google or Mozilla).'),
    t('The police or other authorities when the law requires it.'),
  ]],
  [t('Storage outside Bahrain'), [
    t('Unc is hosted by Cloudflare, whose servers may be outside Bahrain. Email, text message and push providers may also process data abroad. We use only what each provider needs.'),
  ]],
  [t('How long we keep it'), [
    t('ID photos and the selfie: deleted 30 days after the decision. The result, the last 4 characters and the one-way code stay while your account exists.'),
    t('Login sessions end after 14 days. Codes sent by email or text expire within minutes. Read notifications are deleted after 90 days.'),
    t('Your account and what you posted stay until you delete your account. Deleting waits 7 days so you can change your mind; then your details, photos and documents are deleted and your name is replaced by “Deleted member” in other people’s chats. Payment receipts are kept as long as accounting law requires.'),
    t('If an account is closed for breaking the rules, we keep the one-way code of its ID so the same person cannot come back.'),
  ]],
  [t('Your rights'), [
    t('You can see and download your data (Account → Your data), correct it (edit your profile), delete your account, withdraw a consent you gave, and object to how we use your data. Ask us through the Get help page or the email below.'),
    t('You can also complain to the Personal Data Protection Authority in Bahrain.'),
  ]],
  [t('Security'), [
    t('Passwords are hashed, connections are encrypted (HTTPS), ID documents are never public and only the checking team can open them, and every opening is logged. If a breach puts your data at risk, we will tell you and the Authority as the law requires.'),
  ]],
  [t('Children'), [
    t('Unc is for people aged 18 and over. We do not knowingly collect data from children.'),
  ]],
  [t('Changes'), [
    t('If this policy changes in an important way, we will show the new version in the app.'),
  ]],
];

export const COOKIES = () => [
  [t('What we use'), [
    t('Unc uses one cookie, unc_session, to keep you logged in. It is strictly necessary, cannot be read by scripts on the page and ends after 14 days or when you log out.'),
    t('Your browser also keeps a few settings on your device only: your language, whether the side bar is open, that you have seen the cookie notice, the ticks on a meet-up checklist and, on the test site, the colour option you picked. They are never sent to anyone.'),
    t('If you turn on notifications, your browser stores a notification subscription so we can tell you about new messages.'),
  ]],
  [t('What we do not use'), [
    t('No analytics, no advertising or tracking cookies, and no social media buttons, maps or videos embedded from other companies. Fonts are part of the app.'),
    t('Links that open WhatsApp or Google Maps take you to those sites, where their own cookies and policies apply.'),
  ]],
  [t('Your choice'), [
    t('Because we only use what is strictly necessary for Unc to work, there is nothing to switch off. You can delete cookies and site data in your browser settings at any time; you will then need to log in again.'),
    t('If we ever add anything that is not strictly necessary, we will ask you first.'),
  ]],
];

export const REFUNDS = () => [
  [t('People'), [
    t('People never pay Unc, so there is nothing to refund.'),
  ]],
  [t('Deals between members'), [
    t('Unc is not the seller and does not take payments between members. Returns and refunds are between you and the seller, as stated in the offer or the ad. Shops must also follow Bahrain’s consumer protection law. If something went wrong, use “Something went wrong with this deal?” in the chat and our team will look at it.'),
  ]],
  [t('Business ad fees'), [
    t('During the launch period ads are free. When fees start, the price is shown before you pay.'),
    t('We refund an ad fee in full if you were charged twice or by mistake, if a technical fault on Unc stopped the ad from showing, or if we remove the ad by mistake. The money goes back to the same card, usually within 14 days.'),
    t('There is no refund for an ad removed because it broke the Terms, or for an ad you removed yourself after it was shown.'),
    t('Ad credit from packs does not expire. Unused paid credit is refunded if Unc closes or stops selling ads; the bonus credit is not paid out.'),
    t('To ask for a refund, use the Get help page within 30 days of the payment and include the receipt number.'),
  ]],
];
