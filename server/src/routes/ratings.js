// Rating a deal, and public member profiles with their reviews.
// (A profile has NO way to message the member: contact stays listing-only.)
import { Router } from 'express';
import { audit } from '../db.js';
import { HttpError, notFound } from '../lib/http.js';
import * as v from '../lib/validate.js';
import { parseInterests, requireAuth, shopFields } from '../middleware/auth.js';
import { avatarUrl } from '../lib/uploads.js';
import { RATE_WINDOW_DAYS, VISIBLE, canStillRate, ratingQueries } from '../lib/ratings.js';
import { notify } from '../lib/notify.js';
import { activityQueries } from '../lib/activity.js';
import { badgeQueries } from '../lib/badges.js';
import { storiesAbout } from './stories.js';
import { nameFor } from '../../../shared/names.js';

export const DEAL_PROBLEMS = ['not-as-described', 'no-show', 'payment', 'other'];

export function ratingRoutes(db) {
  const r = Router();
  const ratings = ratingQueries(db);
  const activity = activityQueries(db);
  const badgesFor = badgeQueries(db, ratings, activity);

  r.post('/deals/:id/rating', requireAuth, (req, res) => {
    const deal = db.prepare('SELECT * FROM deals WHERE id = ?').get(Number(req.params.id));
    const me = req.user.id;
    // Outsiders get 404, like conversations, so deal ids can't be probed.
    if (!deal || (deal.buyer_id !== me && deal.vendor_id !== me)) throw notFound('Deal not found.');
    if (!canStillRate(deal.created_at)) {
      throw new HttpError(409, `Ratings can only be left within ${RATE_WINDOW_DAYS} days of the deal.`);
    }
    const stars = v.int(req.body, 'stars', { min: 1, max: 5 });
    const comment = v.str(req.body, 'comment', { max: 500, optional: true });
    const ratee = deal.buyer_id === me ? deal.vendor_id : deal.buyer_id;
    try {
      db.prepare('INSERT INTO ratings (deal_id, rater_id, ratee_id, stars, comment) VALUES (?, ?, ?, ?, ?)')
        .run(deal.id, me, ratee, stars, comment);
    } catch (err) {
      if (/UNIQUE constraint failed: ratings\.deal_id, ratings\.rater_id/.test(err.message)) {
        throw new HttpError(409, 'You already rated this deal.');
      }
      throw err;
    }
    audit(db, me, 'rating.created', `deal:${deal.id}`, { stars });
    notify(db, ratee, 'rating', { actorId: me, listingId: deal.listing_id, conversationId: deal.conversation_id });
    res.status(201).json({ ok: true });
  });

  // "Something went wrong with this deal" (session 34): either side tells
  // the team. It becomes a report on the deal's conversation, so an admin
  // can read that chat (and only that one). One open report per person.
  r.post('/deals/:id/problem', requireAuth, (req, res) => {
    const deal = db.prepare('SELECT * FROM deals WHERE id = ?').get(Number(req.params.id));
    if (!deal || (deal.buyer_id !== req.user.id && deal.vendor_id !== req.user.id)) throw notFound('Deal not found.');
    const kind = v.oneOf(req.body, 'kind', DEAL_PROBLEMS);
    const details = v.str(req.body, 'details', { min: 10, max: 1000 });
    if (db.prepare(`SELECT 1 FROM reports WHERE deal_id = ? AND reporter_id = ? AND status = 'open'`).get(deal.id, req.user.id)) {
      throw new HttpError(409, 'You already told us about this deal. Our team will be in touch by email.');
    }
    db.prepare('INSERT INTO reports (reporter_id, conversation_id, deal_id, kind, reason) VALUES (?, ?, ?, ?, ?)')
      .run(req.user.id, deal.conversation_id, deal.id, kind, details);
    audit(db, req.user.id, 'deal.problem', `deal:${deal.id}`, { kind });
    res.status(201).json({ ok: true });
  });

  r.get('/members/:id', (req, res) => {
    const m = db.prepare('SELECT * FROM users WHERE id = ?').get(Number(req.params.id));
    // Only checked, non-banned members have a public profile: ID-checked,
    // or (session 102) a person who posts with a confirmed phone.
    if (!m || (m.kyc_status !== 'approved' && !m.phone_verified_at) || (m.banned_at && req.user?.role !== 'admin')) {
      throw notFound('Member not found.');
    }
    const reviews = db.prepare(`
      SELECT r.stars, r.comment, r.created_at, u.id AS from_id, u.display_name AS from_name, u.short_name AS from_short, u.avatar AS from_avatar,
             l.title AS listing_title, CASE WHEN d.vendor_id = r.ratee_id THEN 'vendor' ELSE 'buyer' END AS role
      FROM ratings r JOIN deals d ON d.id = r.deal_id
      JOIN users u ON u.id = r.rater_id
      JOIN listings l ON l.id = d.listing_id
      WHERE r.ratee_id = ? AND ${VISIBLE}
      ORDER BY r.created_at DESC, r.id DESC LIMIT 50
    `).all(m.id);
    const { deals } = db.prepare('SELECT COUNT(*) AS deals FROM deals WHERE buyer_id = ? OR vendor_id = ?').get(m.id, m.id);
    // Their open requests, newest first (the same cards as Browse).
    const openRequests = db.prepare(`
      SELECT id, title, category, budget_min, budget_max, currency, city, created_at
      FROM listings WHERE buyer_id = ? AND status = 'open' ORDER BY created_at DESC, id DESC LIMIT 6
    `).all(m.id).map((l) => ({
      id: l.id, title: l.title, category: l.category, budgetMin: l.budget_min, budgetMax: l.budget_max,
      currency: l.currency, city: l.city, createdAt: l.created_at, description: '',
    }));
    res.json({
      member: {
        id: m.id,
        // "Show only my first name" (session 34): everyone but the member sees "Sam B.".
        displayName: req.user?.id === m.id ? m.display_name : nameFor(m.display_name, m.short_name),
        accountType: m.account_type,
        verified: true,
        idChecked: m.kyc_status === 'approved',
        // A made-up member from the demo data (session 107): labelled on the profile.
        sample: /@demo\.local$/.test(m.email),
        memberSince: m.created_at,
        avatarUrl: avatarUrl(m.avatar),
        bio: m.bio,
        city: m.city,
        interests: parseInterests(m.interests),
        deals,
        rating: ratings.summaryFor(m.id),
        activity: req.user ? activity.summaryFor(m.id) : undefined,
        badges: badgesFor(m.id),
        ...shopFields(m),
        favouriteCount: db.prepare('SELECT COUNT(*) AS n FROM favourites WHERE seller_id = ?').get(m.id).n,
        favourite: req.user ? Boolean(db.prepare('SELECT 1 FROM favourites WHERE user_id = ? AND seller_id = ?').get(req.user.id, m.id)) : undefined,
      },
      stories: storiesAbout(db, m.id),
      openRequests,
      reviews: reviews.map((x) => ({
        stars: x.stars,
        comment: x.comment,
        createdAt: x.created_at,
        role: x.role, // what the reviewed member was in that deal
        from: { id: x.from_id, displayName: nameFor(x.from_name, x.from_short), avatarUrl: avatarUrl(x.from_avatar) },
        listingTitle: x.listing_title,
      })),
    });
  });

  return r;
}
