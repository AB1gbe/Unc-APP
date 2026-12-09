// Items not allowed on Unc (session 107; Terms section 4): weapons, drugs,
// alcohol and fake documents are held for a person to check, while honest
// ads with the same words ("glue gun") go straight up.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { setup } from './helpers.js';
import { checkAd } from '../../shared/scam-check.js';

const held = (title) => checkAd({ section: 'forsale', title, description: 'In good condition, collect from Manama' }).hold;

test('weapons, drugs, alcohol and fake documents are held; honest look-alikes are not', () => {
  for (const t of ['Hunting rifle', '9mm pistol', 'Gun for sale', 'Bottle of vodka', 'Tramadol tablets', 'Fake passport service', 'مسدس للبيع']) {
    assert.ok(held(t).includes('May be an item that is not allowed'), t);
  }
  for (const t of ['Glue gun and sticks', 'Hot glue gun', 'Bosch nail gun', 'Kids water gun', 'Wine glasses set of 6', 'Beer mug', 'iPhone 14 Pro']) {
    assert.deepEqual(held(t), [], t);
  }
});

test('a held For sale ad waits for the Unc team before anyone sees it', async () => {
  const t = await setup();
  const u = await t.user();
  const r = await u.post('/api/listings').send({ section: 'forsale', title: 'Hunting rifle with scope', description: 'Barely used, collect from Riffa', category: 'Sports & Outdoors', price: 300, condition: 'used', city: 'Riffa' }).expect(201);
  assert.deepEqual(r.body.held, ['May be an item that is not allowed']);
  const list = (await t.request(t.app).get('/api/listings?section=forsale').expect(200)).body.listings;
  assert.ok(!list.some((l) => l.id === r.body.listing.id), 'hidden until checked');
});
