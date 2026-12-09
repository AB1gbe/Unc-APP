import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { api } from '../api.js';
import { useAuth } from '../auth.jsx';
import { ErrorBox } from '../components/ui.jsx';
import { t, tj } from '../i18n.jsx';
import CityField from '../components/CityField.jsx';

export default function Register() {
  const { setUser } = useAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const ref = params.get('ref') || undefined; // invited by a friend (session 58)
  const [form, setForm] = useState({ displayName: '', email: '', password: '', accountType: 'individual', city: '', acceptTerms: false });
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const { user, devCode, emailSent } = await api('/auth/register', { method: 'POST', body: { ...form, ref } });
      setUser(user);
      navigate('/verify-email', { state: { devCode, emailFailed: emailSent === false } });
    } catch (err) {
      setError(err);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="narrow card">
      <h1>{t('Create your account')}</h1>
      <p className="muted">{t("Post what you're looking for, or find buyers for what you sell.")}</p>
      {ref && <p className="alert info">{t('A friend invited you. Once you are verified, you both get Unc credit.')}</p>}
      <ErrorBox error={error} />
      <form onSubmit={submit}>
        <div className="field">
          <label>{t('I am…')}</label>
          <div className="field-row">
            {[['business', t('A business'), t('A shop, company or agency with a CR')], ['individual', t('A person'), t('Buying, selling or renting out my own things')]].map(([v, title, hint]) => (
              <label key={v} className="card" style={{ cursor: 'pointer', borderColor: form.accountType === v ? 'var(--brand)' : undefined, fontWeight: 400 }}>
                <input type="radio" name="accountType" value={v} checked={form.accountType === v} onChange={set('accountType')} style={{ width: 'auto', marginInlineEnd: '.4rem' }} />
                <b>{title}</b>
                <div className="hint">{hint}</div>
              </label>
            ))}
          </div>
        </div>
        <div className="field">
          <label htmlFor="displayName">{form.accountType === 'business' ? t('Business name (shown to others)') : t('Your name (shown to others)')}</label>
          <input id="displayName" required minLength={2} maxLength={60} value={form.displayName} onChange={set('displayName')} />
        </div>
        <div className="field">
          <label htmlFor="email">{t('Email')}</label>
          <input id="email" type="email" autoComplete="email" required value={form.email} onChange={set('email')} />
        </div>
        <div className="field">
          <label htmlFor="password">{t('Password')}</label>
          <input id="password" type="password" autoComplete="new-password" required minLength={8} value={form.password} onChange={set('password')} />
          <div className="hint">{t('At least 8 characters, with letters and numbers.')}</div>
        </div>
        <div className="field">
          <label htmlFor="city">{t('City')} <span className="muted">{t('(optional)')}</span></label>
          <CityField id="city" value={form.city} onChange={set('city')} />
        </div>
        <label className="toggle-row terms-check">
          <input id="acceptTerms" type="checkbox" required checked={form.acceptTerms} onChange={(e) => setForm({ ...form, acceptTerms: e.target.checked })} />
          <span>{tj('I am 18 or over and agree to the {terms}. I have read the {privacy}.', { terms: <Link to="/terms" target="_blank">{t('Terms of use')}</Link>, privacy: <Link to="/privacy" target="_blank">{t('Privacy policy')}</Link> })}</span>
        </label>
        <button className="btn block" disabled={busy}>{busy ? t('Creating…') : t('Create account')}</button>
      </form>
      <p className="muted small center" style={{ marginTop: '1rem' }}>{tj('Already have an account? {link}', { link: <Link to="/login">{t('Log in')}</Link> })}</p>
    </div>
  );
}
