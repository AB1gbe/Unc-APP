// Photo credits (session 107, image copyright). The site's own photos and
// the demo data's photos come from Pexels (free to use, also commercially;
// credit isn't required but we give it). The lists are the same files the
// photo scripts write: client/public/art/credits.json and
// server/demo-photos/credits.json (copied into the built site).
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { t } from '../i18n.jsx';

function useCredits(url) {
  const [list, setList] = useState([]);
  useEffect(() => {
    fetch(url).then((r) => (r.ok ? r.json() : {})).then((d) => setList(Object.entries(d))).catch(() => setList([]));
  }, [url]);
  return list;
}

function CreditList({ items }) {
  return (
    <ul className="credit-list">
      {items.map(([file, c]) => (
        <li key={file}>
          <a href={c.page} target="_blank" rel="noreferrer"><bdi>{c.photographer}</bdi></a>
          <span className="muted small"> · Pexels · <span className="ltr">{file}</span></span>
        </li>
      ))}
    </ul>
  );
}

export default function Credits() {
  const site = useCredits('/art/credits.json');
  const demo = useCredits('/demo-photos/credits.json');
  return (
    <article className="narrow card terms">
      <h1>{t('Photo credits')}</h1>
      <p>{t('The photos Unc uses on its own pages come from Pexels and are used under the Pexels licence. Thank you to the photographers.')}</p>
      <p className="muted small">{t('Photos in ads and requests belong to the members who posted them. If you think a photo on Unc uses your work without permission, tell us through the Get help page.')} <Link to="/help">{t('Get help')}</Link></p>
      {site.length > 0 && <><h2>{t('Photos on Unc’s pages')}</h2><CreditList items={site} /></>}
      {demo.length > 0 && <><h2>{t('Photos in the demo data')}</h2><CreditList items={demo} /></>}
    </article>
  );
}
