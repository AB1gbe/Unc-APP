import fs from 'node:fs';
import path from 'node:path';
import { config } from '../config.js';
import { KYC_DIR } from '../lib/uploads.js';
import { audit, tx } from '../db.js';
import { manualProvider } from './providers/manual.js';
import { notify } from '../lib/notify.js';
import { rewardReferral } from '../lib/referrals.js';

const PROVIDERS = { manual: manualProvider };

export function getProvider() {
  const p = PROVIDERS[config.kycProvider];
  if (!p) throw new Error(`Unknown KYC_PROVIDER "${config.kycProvider}"`);
  return p;
}

// The single place where a KYC decision is applied, whether it came from an
// admin clicking a button or from a provider webhook. Keeps the user's
// kyc_status and the submission in sync.
export function applyDecision(db, submissionId, decision, note, reviewerId = null) {
  return tx(db, () => {
    const sub = db.prepare('SELECT * FROM kyc_submissions WHERE id = ?').get(submissionId);
    if (!sub) throw new Error('submission not found');
    db.prepare(`
      UPDATE kyc_submissions SET status = ?, review_note = ?, reviewer_id = ?, reviewed_at = datetime('now')
      WHERE id = ?
    `).run(decision, note ?? null, reviewerId, submissionId);
    // Only the user's NEWEST submission decides their status, so reviewing an
    // older leftover submission can't undo a newer decision.
    const latest = db.prepare('SELECT MAX(id) AS id FROM kyc_submissions WHERE user_id = ?').get(sub.user_id).id;
    if (latest === submissionId) {
      db.prepare('UPDATE users SET kyc_status = ? WHERE id = ?').run(decision, sub.user_id);
      notify(db, sub.user_id, decision === 'approved' ? 'kyc_approved' : 'kyc_rejected');
      if (decision === 'approved') rewardReferral(db, sub.user_id); // refer a friend (session 58)
    }
    audit(db, reviewerId, `kyc.${decision}`, `kyc_submission:${submissionId}`, { userId: sub.user_id, note });
    return sub;
  });
}

// ID photos are kept only as long as needed (session 107, ADR-085): the ID
// card photos and the selfie are deleted KYC_PHOTO_DAYS after the decision.
// That leaves time for an appeal or a fraud check. Kept: the decision, the
// name and date of birth, the last 4 characters of the ID number, its
// one-way code (stops one ID opening two accounts) and, for businesses,
// the CR document (the record of the business check). Pending checks are
// never touched. Runs hourly (server/src/index.js, cloudflare/start.js).
export const KYC_PHOTO_DAYS = 30;
export function purgeKycPhotos(db) {
  const due = db.prepare(`
    SELECT id, doc_front, doc_back, selfie FROM kyc_submissions
    WHERE status IN ('approved', 'rejected') AND photos_deleted_at IS NULL AND reviewed_at <= datetime('now', ?)
  `).all(`-${KYC_PHOTO_DAYS} days`);
  for (const k of due) {
    for (const f of [k.doc_front, k.doc_back, k.selfie]) if (f) fs.rmSync(path.join(KYC_DIR(), path.basename(f)), { force: true });
    db.prepare(`UPDATE kyc_submissions SET doc_front = '', doc_back = NULL, selfie = '', photos_deleted_at = datetime('now') WHERE id = ?`).run(k.id);
  }
  if (due.length) audit(db, null, 'kyc.photos_deleted', 'kyc_submissions', { count: due.length });
  return due.length;
}
