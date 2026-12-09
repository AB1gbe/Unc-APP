// ID-check privacy (session 107, ADR-085): the member must agree to the
// check, and the ID photos and selfie are deleted 30 days after the
// decision. The result, the last 4 characters and the CR document stay.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { setup } from './helpers.js';
import { purgeKycPhotos, KYC_PHOTO_DAYS } from '../src/kyc/index.js';
import { KYC_DIR } from '../src/lib/uploads.js';

const t = await setup();

test('an ID check without the member agreeing is refused', async () => {
  const u = await t.user('email');
  const r = await t.kyc(u, { consent: '' }).expect(400);
  assert.equal(r.body.field, 'consent');
  const ok = (await t.kyc(u).expect(201)).body.submission;
  assert.ok(t.db.prepare('SELECT consent_at FROM kyc_submissions WHERE id = ?').get(ok.id).consent_at, 'when they agreed is recorded');
});

test('ID photos and selfie are deleted 30 days after the decision; pending checks and the CR document stay', async () => {
  assert.equal(KYC_PHOTO_DAYS, 30);
  const shop = await t.user('approved', 'business');
  const sub = t.db.prepare('SELECT * FROM kyc_submissions WHERE user_id = ?').get(shop.id);
  const files = [sub.doc_front, sub.doc_back, sub.selfie].filter(Boolean).map((f) => path.join(KYC_DIR(), f));
  for (const f of files) assert.ok(fs.existsSync(f));
  const waiting = await t.user('pending');
  const pending = t.db.prepare('SELECT * FROM kyc_submissions WHERE user_id = ?').get(waiting.id);

  // 29 days after the decision: still there.
  t.db.prepare(`UPDATE kyc_submissions SET reviewed_at = datetime('now', '-29 days') WHERE id = ?`).run(sub.id);
  purgeKycPhotos(t.db);
  for (const f of files) assert.ok(fs.existsSync(f), 'kept for 30 days');

  // 31 days: gone.
  t.db.prepare(`UPDATE kyc_submissions SET reviewed_at = datetime('now', '-31 days') WHERE id = ?`).run(sub.id);
  assert.ok(purgeKycPhotos(t.db) >= 1);
  for (const f of files) assert.ok(!fs.existsSync(f), `${f} deleted`);
  const after = t.db.prepare('SELECT * FROM kyc_submissions WHERE id = ?').get(sub.id);
  assert.ok(after.photos_deleted_at);
  assert.equal(after.status, 'approved');
  assert.equal(after.id_number_last4.length, 4);
  assert.ok(after.business_doc && fs.existsSync(path.join(KYC_DIR(), after.business_doc)), 'the CR document stays');
  assert.equal(t.db.prepare('SELECT kyc_status FROM users WHERE id = ?').get(shop.id).kyc_status, 'approved', 'still verified');

  // The admin page shows no photo links any more.
  const view = (await t.admin.get(`/api/admin/kyc/${sub.id}`).expect(200)).body.submission;
  assert.equal(view.files.docFront, null);
  assert.equal(view.files.selfie, null);
  // A pending check is never touched.
  assert.ok(fs.existsSync(path.join(KYC_DIR(), pending.doc_front)));
});
