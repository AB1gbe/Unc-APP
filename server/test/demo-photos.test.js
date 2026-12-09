// The example photos in the demo data (session 54).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { setup } from './helpers.js';

const t = await setup();
const { seedDemo } = await import('../src/seed.js');

test('npm run seed gives the demo requests, offers and shops real photos, once, with no fake reviews or faces', async () => {
  await seedDemo(t.db);
  await seedDemo(t.db); // seeding again adds nothing
  // 4 original demo requests + one photo for each example request in server/src/demo-requests.js (session 72).
  const { DEMO_REQUESTS } = await import('../src/demo-requests.js');
  const { DEMO_ADS } = await import('../src/demo-ads.js');
  // + one photo per For sale demo ad (session 84).
  assert.equal(t.db.prepare('SELECT COUNT(*) AS n FROM listing_images').get().n, 4 + DEMO_REQUESTS.length + DEMO_ADS.filter((a) => a[13]).length);
  // Every category has at least one open example request.
  const { CATEGORIES } = await import('../src/lib/categories.js');
  for (const c of CATEGORIES) assert.ok(t.db.prepare("SELECT 1 FROM listings WHERE category = ? AND status = 'open'").get(c), `no open demo request in ${c}`);
  assert.equal(t.db.prepare('SELECT COUNT(*) AS n FROM messages WHERE image IS NOT NULL').get().n, 2);
  // All 4 demo shops have a cover. No demo member has a profile photo, and
  // there are no ratings, deals or stories between made-up members
  // (session 107: no borrowed faces, no fake reviews).
  assert.equal(t.db.prepare("SELECT COUNT(*) AS n FROM users WHERE email LIKE '%@demo.local' AND avatar IS NOT NULL").get().n, 0);
  for (const table of ['ratings', 'deals', 'stories']) assert.equal(t.db.prepare(`SELECT COUNT(*) AS n FROM ${table}`).get().n, 0, table);
  assert.equal(t.db.prepare("SELECT COUNT(*) AS n FROM users WHERE account_type = 'business' AND cover IS NOT NULL").get().n, 4);

  // They are served like any upload: request photos publicly...
  const browse = (await t.request(t.app).get('/api/listings').expect(200)).body.listings;
  const ps5 = browse.find((l) => l.title.startsWith('Looking for a used PS5'));
  assert.equal(ps5.images.length, 1);
  const img = await t.request(t.app).get(ps5.images[0]).expect(200);
  assert.match(img.headers['content-type'], /image\/jpeg/);
  // ...and offer photos only inside the buyer's chat.
  const buyer = t.request.agent(t.app);
  await buyer.post('/api/auth/login').send({ email: 'buyer@demo.local', password: 'Password123' }).expect(200);
  const convs = (await buyer.get(`/api/listings/${ps5.id}/conversations`).expect(200)).body.conversations;
  assert.ok(convs.every((c) => c.compare.photoUrl), 'both offers show their photo in Compare offers');
  await buyer.get(convs[0].compare.photoUrl).expect(200);
  await t.request(t.app).get(convs[0].compare.photoUrl).expect(401);
});

test('demo members are labelled as samples on their profile', async () => {
  const shop = t.db.prepare("SELECT id FROM users WHERE email = 'vendor@demo.local'").get();
  const m = (await t.request(t.app).get(`/api/members/${shop.id}`).expect(200)).body.member;
  assert.equal(m.sample, true);
  assert.equal(m.rating?.count ?? 0, 0, 'no made-up ratings');
});

test('migration 47 removes fake reviews and faces from a site seeded before session 107', async () => {
  const { MIGRATION_SQL } = await import('../src/db.js');
  const db = t.db;
  const [buyer, shop] = ['buyer@demo.local', 'vendor@demo.local'].map((e) => db.prepare('SELECT id FROM users WHERE email = ?').get(e).id);
  const real = await t.user();
  const l = db.prepare("SELECT id FROM listings WHERE buyer_id = ? LIMIT 1").get(buyer).id;
  const conv = Number(db.prepare('INSERT INTO conversations (listing_id, buyer_id, vendor_id) VALUES (?, ?, ?)').run(l, buyer, shop).lastInsertRowid);
  const deal = Number(db.prepare('INSERT INTO deals (listing_id, conversation_id, buyer_id, vendor_id) VALUES (?, ?, ?, ?)').run(l, conv, buyer, shop).lastInsertRowid);
  db.prepare('INSERT INTO ratings (deal_id, rater_id, ratee_id, stars, comment) VALUES (?, ?, ?, 5, ?)').run(deal, buyer, shop, 'Great');
  db.prepare('INSERT INTO stories (deal_id, author_id, body) VALUES (?, ?, ?)').run(deal, buyer, 'Found it');
  db.prepare("UPDATE users SET avatar = 'face.jpg' WHERE id IN (?, ?)").run(buyer, real.id);
  db.exec(MIGRATION_SQL[46]);
  for (const table of ['ratings', 'stories', 'deals']) assert.equal(db.prepare(`SELECT COUNT(*) AS n FROM ${table}`).get().n, 0, table);
  assert.equal(db.prepare('SELECT avatar FROM users WHERE id = ?').get(buyer).avatar, null);
  assert.equal(db.prepare('SELECT avatar FROM users WHERE id = ?').get(real.id).avatar, 'face.jpg', 'real members keep their photo');
});
