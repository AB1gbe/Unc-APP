// The legal pages (session 40; rewritten in session 107, ADR-085): Terms,
// Privacy, Cookies and Refunds share this page. The words are in
// client/src/legal/content.js. A DRAFT: a lawyer in Bahrain must review them
// before Unc launches. Changing what members agree to? Also raise
// TERMS_VERSION in server/src/lib/terms.js so everyone is asked again.
import { Link } from 'react-router-dom';
import { useAuth } from '../auth.jsx';
import { useMeta } from '../hooks.js';
import { formatDate, t } from '../i18n.jsx';
import { toDate } from '../api.js';
import TermsAccept from '../components/TermsAccept.jsx';
import { COOKIES, LEGAL_UPDATED, PRIVACY, REFUNDS, TERMS } from '../legal/content.js';

export const LEGAL_PAGES = {
  terms: { path: '/terms', title: () => t('Terms of use'), sections: TERMS },
  privacy: { path: '/privacy', title: () => t('Privacy policy'), sections: PRIVACY },
  cookies: { path: '/cookies', title: () => t('Cookie policy'), sections: COOKIES },
  refunds: { path: '/refunds', title: () => t('Refund policy'), sections: REFUNDS },
};

// The company behind Unc, from the BUSINESS_* settings. Never made up:
// until the CR is issued the page says so.
export function BusinessDetails() {
  const { business } = useMeta();
  if (!business?.name) {
    return (
      <p className="muted">
        {t('Unc is not yet a registered company. Its company name, CR number and address will be shown here once the Commercial Registration is issued.')}{' '}
        <Link to="/help">{t('Contact us through the Get help page.')}</Link>
      </p>
    );
  }
  return (
    <dl className="business-details">
      <dt>{t('Company')}</dt><dd><bdi>{business.name}</bdi></dd>
      {business.cr && <><dt>{t('CR number')}</dt><dd className="ltr">{business.cr}</dd></>}
      {business.address && <><dt>{t('Address')}</dt><dd><bdi>{business.address}</bdi></dd></>}
      <dt>{t('Contact')}</dt>
      <dd>{business.email ? <a href={`mailto:${business.email}`} className="ltr">{business.email}</a> : <Link to="/help">{t('Get help')}</Link>}</dd>
    </dl>
  );
}

export default function Legal({ page = 'terms' }) {
  const { user } = useAuth();
  const info = LEGAL_PAGES[page];
  return (
    <article className="narrow card terms legal">
      <h1>{info.title()}</h1>
      <p className="muted small">{t('Last updated {date}', { date: formatDate(toDate(LEGAL_UPDATED), { day: 'numeric', month: 'long', year: 'numeric' }) })}</p>
      <p className="alert warn">{t('Draft: a lawyer in Bahrain must review this page before Unc launches.')}</p>
      <nav className="legal-links" aria-label={t('Legal pages')}>
        {Object.entries(LEGAL_PAGES).map(([k, p]) => (k === page
          ? <b key={k} aria-current="page">{p.title()}</b>
          : <Link key={k} to={p.path}>{p.title()}</Link>))}
      </nav>
      {info.sections().map(([title, paras]) => (
        <section key={title}>
          <h2>{title}</h2>
          {paras.map((p) => <p key={p}>{p}</p>)}
        </section>
      ))}
      <section>
        <h2>{t('Company details and contact')}</h2>
        <BusinessDetails />
      </section>
      {page === 'terms' && user && !user.termsAccepted && <TermsAccept />}
      {page === 'terms' && !user && <p><Link className="btn" to="/register">{t('Create account')}</Link></p>}
    </article>
  );
}
