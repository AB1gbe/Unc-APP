// The footer on every page (session 107): the legal pages, photo credits,
// help, and the company details (or, until the CR is issued, a plain note).
import { Link } from 'react-router-dom';
import { useMeta } from '../hooks.js';
import { t } from '../i18n.jsx';

export default function SiteFooter() {
  const { business, testSite } = useMeta();
  return (
    <footer className="site-footer">
      <nav aria-label={t('Legal and help')}>
        <Link to="/terms">{t('Terms of use')}</Link>
        <Link to="/privacy">{t('Privacy policy')}</Link>
        <Link to="/cookies">{t('Cookie policy')}</Link>
        <Link to="/refunds">{t('Refund policy')}</Link>
        <Link to="/credits">{t('Photo credits')}</Link>
        <Link to="/help">{t('Get help')}</Link>
      </nav>
      <p>
        © {new Date().getFullYear()} Unc
        {business?.name ? <> · <bdi>{business.name}</bdi>{business.cr && <> · {t('CR')} <span className="ltr">{business.cr}</span></>}</> : <> · {t('Not yet a registered company')}</>}
        {testSite && <> · {t('Test site: ads marked Sample are made up.')}</>}
      </p>
    </footer>
  );
}
