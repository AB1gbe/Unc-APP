// One-time cookie notice (session 107). Unc uses only one strictly
// necessary cookie (staying logged in) and no tracking, so there is no
// choice to offer and nothing is blocked before "OK": this only tells
// people, once per device, and links to the Cookie policy. If Unc ever
// adds analytics or anything else that isn't strictly necessary, this must
// become a real consent choice that is asked BEFORE it runs.
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { t } from '../i18n.jsx';

const KEY = 'unc.cookies-seen';
const seen = () => { try { return localStorage.getItem(KEY) === '1'; } catch { return false; } };

export default function CookieNotice() {
  const [show, setShow] = useState(() => !seen());
  if (!show) return null;
  const close = () => { try { localStorage.setItem(KEY, '1'); } catch { /* private mode: shown again next visit */ } setShow(false); };
  return (
    <div className="cookie-notice" role="region" aria-label={t('Cookies')}>
      <p>{t('Unc uses one necessary cookie to keep you logged in, and no tracking or advertising cookies.')} <Link to="/cookies">{t('Cookie policy')}</Link></p>
      <button type="button" className="btn sm secondary" onClick={close}>{t('Got it')}</button>
    </div>
  );
}
