// Housing ads and RERA's advertising rules (session 107): every home ad
// says who advertises it; a licensed agent gives their RERA licence number
// (shown on the ad) and confirms the owner's approval.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { setup } from './helpers.js';

const t = await setup();
const flat = { section: 'housing', title: '2 bedroom flat in Juffair', description: 'Sea view, parking, bills not included.', category: 'Flats & apartments', rent: 380, bedrooms: 2, city: 'Juffair' };

test('a home ad must say whether the owner or an agent posts it', async () => {
  const u = await t.user();
  const r = await u.post('/api/listings').send(flat).expect(400);
  assert.equal(r.body.field, 'advertiser');
});

test('an owner ad is labelled as the owner; no licence needed', async () => {
  const u = await t.user();
  const ad = (await u.post('/api/listings').send({ ...flat, advertiser: 'owner' }).expect(201)).body.listing;
  assert.equal(ad.advertiser, 'owner');
  assert.equal(ad.reraLicence, null);
});

test('an agent needs a RERA licence number and the owner’s approval; the number is shown', async () => {
  const u = await t.user();
  assert.equal((await u.post('/api/listings').send({ ...flat, title: 'Agent flat one', advertiser: 'agent', ownerApproval: true }).expect(400)).body.field, 'reraLicence');
  assert.equal((await u.post('/api/listings').send({ ...flat, title: 'Agent flat two', advertiser: 'agent', reraLicence: '<b>x</b>', ownerApproval: true }).expect(400)).body.field, 'reraLicence');
  assert.equal((await u.post('/api/listings').send({ ...flat, title: 'Agent flat three', advertiser: 'agent', reraLicence: 'RB-12345' }).expect(400)).body.field, 'ownerApproval');
  const ad = (await u.post('/api/listings').send({ ...flat, title: 'Agent flat four', advertiser: 'agent', reraLicence: 'RB-12345', ownerApproval: 'true' }).expect(201)).body.listing;
  assert.equal(ad.advertiser, 'agent');
  assert.equal(ad.reraLicence, 'RB-12345');
  const shown = (await t.request(t.app).get(`/api/listings/${ad.id}`).expect(200)).body.listing;
  assert.equal(shown.reraLicence, 'RB-12345');
  // Editing keeps the rule.
  await u.patch(`/api/listings/${ad.id}`).send({ ...flat, title: 'Agent flat four', advertiser: 'agent', reraLicence: 'RB-12345' }).expect(400);
});

test('other sections never carry RERA fields', async () => {
  const u = await t.user();
  const ad = (await u.post('/api/listings').send({ section: 'forsale', title: 'Road bike, 54cm frame', description: 'Used road bike in good condition', category: 'Sports & Outdoors', price: 95, condition: 'used', city: 'Manama', advertiser: 'agent', reraLicence: 'RB-1' }).expect(201)).body.listing;
  assert.equal(ad.advertiser, null);
  assert.equal(ad.reraLicence, null);
});
