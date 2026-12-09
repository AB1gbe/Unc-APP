// Accessibility check (session 107): runs axe-core (the standard automated
// checker) on the main pages, logged out and logged in, on a phone and a
// laptop, in English AND Arabic. Checks WCAG 2.1 A and AA: alt text, colour
// contrast, form labels, button names, headings, landmarks, keyboard focus
// order problems axe can see, and more. Fails on any violation.
// Needs the app running with demo data: `npm run seed`, then `npm start`.
//   BASE_URL=http://localhost:4000 node e2e/a11y.mjs
// Automated checks find about a third of real problems; a person using a
// screen reader and a keyboard should still try the main journeys.
import fs from 'node:fs';
import { createRequire } from 'node:module';
import { chromium } from 'playwright';

const require = createRequire(import.meta.url);
const AXE = fs.readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');
const BASE = process.env.BASE_URL || 'http://localhost:4000';
const SIZES = [[390, 844, 'phone'], [1280, 800, 'laptop']];
const PUBLIC = ['/', '/browse', '/for-sale', '/housing', '/jobs', '/shops', '/login', '/register', '/help', '/terms', '/privacy', '/cookies', '/refunds', '/credits', '/forgot-password'];
const MEMBER = ['/', '/account', '/my-requests', '/messages', '/notifications', '/requests/new', '/requests/new?section=housing', '/requests/new?section=forsale', '/saved', '/verification'];

const browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});
const login = await (await browser.newContext()).newPage();
await login.goto(BASE + '/login');
await login.fill('#email', 'buyer@demo.local'); await login.fill('#password', 'Password123');
await login.click('form button.btn.block'); await login.waitForURL(BASE + '/');
const state = await login.context().storageState();
const ids = await login.evaluate(async () => {
  const mine = await (await fetch('/api/listings/mine')).json();
  const convs = await (await fetch('/api/conversations')).json();
  const ads = await (await fetch('/api/listings?section=forsale')).json();
  return { listing: mine.listings[0]?.id, conv: convs.conversations[0]?.id, shop: convs.conversations[0]?.other.id, ad: ads.listings[0]?.id };
});
if (ids.ad) PUBLIC.push(`/requests/${ids.ad}`);
if (ids.shop) PUBLIC.push(`/members/${ids.shop}`);
if (ids.listing) MEMBER.push(`/requests/${ids.listing}`);
if (ids.conv) MEMBER.push(`/messages/${ids.conv}`);

const found = new Map(); // rule -> { impact, help, where: Set }
for (const [w, h, size] of SIZES) {
  for (const lang of ['en', 'ar']) {
    for (const [who, pages, storage] of [['visitor', PUBLIC, undefined], ['member', MEMBER, state]]) {
      // bypassCSP: only so the test can load axe; the app's own policy is unchanged.
      const ctx = await browser.newContext({ viewport: { width: w, height: h }, storageState: storage, bypassCSP: true });
      await ctx.addInitScript((l) => { localStorage.setItem('unc.language', l); localStorage.setItem('unc.cookies-seen', '0'); }, lang);
      const page = await ctx.newPage();
      for (const p of pages) {
        await page.goto(BASE + p, { waitUntil: 'networkidle' });
        await page.waitForTimeout(250);
        await page.addScriptTag({ content: AXE });
        const result = await page.evaluate(() => window.axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] } }));
        for (const v of result.violations) {
          const f = found.get(v.id) ?? { impact: v.impact, help: v.help, where: new Set() };
          for (const n of v.nodes.slice(0, 3)) f.where.add(`${lang} ${size} ${who} ${p}  ${n.target.join(' ')}${n.any?.[0]?.message ? `  (${n.any[0].message})` : ''}`);
          found.set(v.id, f);
        }
      }
      await ctx.close();
    }
  }
}
// Keyboard (session 107): Tab through the sign-up and log-in forms. Every
// field must be reachable, and whatever has focus must show it.
const kb = await (await browser.newContext({ viewport: { width: 390, height: 844 } })).newPage();
for (const [p, fields] of [['/register', ['displayName', 'email', 'password', 'city', 'acceptTerms']], ['/login', ['email', 'password']]]) {
  await kb.goto(BASE + p, { waitUntil: 'networkidle' });
  const reached = new Set();
  for (let i = 0; i < 45; i += 1) {
    await kb.keyboard.press('Tab');
    const f = await kb.evaluate(() => {
      const el = document.activeElement;
      if (!el || el === document.body) return null;
      const cs = getComputedStyle(el);
      const box = el.closest('.market-search');
      const shown = (cs.outlineStyle !== 'none' && parseFloat(cs.outlineWidth) > 0) || cs.boxShadow !== 'none'
        || (box && getComputedStyle(box).outlineStyle !== 'none');
      return { id: el.id, tag: el.tagName, text: (el.textContent || '').trim().slice(0, 30), shown };
    });
    if (!f) continue;
    if (f.id) reached.add(f.id);
    if (!f.shown) {
      const g = found.get('focus-visible') ?? { impact: 'serious', help: 'Keyboard focus must be visible', where: new Set() };
      g.where.add(`en phone visitor ${p}  ${f.tag}#${f.id} "${f.text}"`); found.set('focus-visible', g);
    }
  }
  for (const id of fields) {
    if (!reached.has(id)) {
      const g = found.get('keyboard') ?? { impact: 'serious', help: 'Every form field must be reachable with the Tab key', where: new Set() };
      g.where.add(`en phone visitor ${p}  #${id} never got focus`); found.set('keyboard', g);
    }
  }
}
await browser.close();
if (found.size) {
  for (const [id, f] of found) {
    console.log(`\n✗ ${id} [${f.impact}] ${f.help}`);
    for (const w of [...f.where].slice(0, 12)) console.log(`   ${w}`);
    if (f.where.size > 12) console.log(`   …and ${f.where.size - 12} more`);
  }
  process.exit(1);
}
console.log(`A11Y OK (${SIZES.length} sizes × 2 languages, ${PUBLIC.length} public + ${MEMBER.length} member pages)`);
