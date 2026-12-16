import { useState } from 'react';
import type { FormEvent } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getApiErrorMessage } from '../services/api';
import { useI18n } from '../i18n/I18nContext';

const DEMO_EMAIL = 'admin@maldonadopro.com';
const DEMO_PASSWORD = 'Admin@123!';

type Mode = 'login' | 'register';

export default function LoginPage() {
  const { isAuthenticated, login, register } = useAuth();
  const { t } = useI18n();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: string } | null)?.from ?? '/';

  const [mode, setMode] = useState<Mode>('login');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [demoSubmitting, setDemoSubmitting] = useState(false);

  if (isAuthenticated) return <Navigate to={from} replace />;

  const switchMode = (next: Mode) => {
    setMode(next);
    setError(null);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      if (mode === 'login') {
        await login(email.trim(), password);
      } else {
        await register(fullName.trim(), email.trim(), password);
      }
      navigate(from, { replace: true });
    } catch (err) {
      setError(getApiErrorMessage(err, t('login.errorFallback')));
    } finally {
      setSubmitting(false);
    }
  };

  const handleDemoLogin = async () => {
    setError(null);
    setDemoSubmitting(true);
    try {
      await login(DEMO_EMAIL, DEMO_PASSWORD);
      navigate(from, { replace: true });
    } catch (err) {
      setError(getApiErrorMessage(err, t('login.errorFallback')));
    } finally {
      setDemoSubmitting(false);
    }
  };

  return (
    <div className="narrow-wrap">
      <section className="ws-card">
        <div className="ws-card-stripe" />
        <div className="ws-card-body">
          <h1 className="page-title">
            {mode === 'login' ? t('login.title') : t('login.register')}
          </h1>
          <p className="page-sub">{t('login.subtitle')}</p>

          <div className="segmented" role="tablist" aria-label="Entrar ou criar conta">
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'login'}
              className={mode === 'login' ? 'is-active' : ''}
              onClick={() => switchMode('login')}
            >
              Login
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'register'}
              className={mode === 'register' ? 'is-active' : ''}
              onClick={() => switchMode('register')}
            >
              {t('login.register')}
            </button>
          </div>

          <form onSubmit={handleSubmit}>
            {mode === 'register' && (
              <div className="field">
                <label htmlFor="auth-name">{t('login.fullName')}</label>
                <input
                  id="auth-name"
                  type="text"
                  autoComplete="name"
                  required
                  minLength={2}
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Ex.: Maria Silva"
                />
              </div>
            )}

            <div className="field">
              <label htmlFor="auth-email">{t('login.email')}</label>
              <input
                id="auth-email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={t('login.emailPlaceholder')}
              />
            </div>

            <div className="field">
              <label htmlFor="auth-password">{t('login.password')}</label>
              <input
                id="auth-password"
                type="password"
                autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={t('login.passwordPlaceholder')}
              />
            </div>

            {error && (
              <p className="alert alert-error" role="alert">
                {error}
              </p>
            )}

            <button type="submit" className="btn btn-primary btn-block" disabled={submitting || demoSubmitting}>
              {submitting ? 'Aguarde…' : t('login.submit')}
            </button>
          </form>

          <button
            type="button"
            className="btn btn-ghost btn-block demo-login-btn"
            onClick={handleDemoLogin}
            disabled={submitting || demoSubmitting}
          >
            {demoSubmitting ? t('login.demoAuto') : t('login.demoButton')}
          </button>

          <details className="demo-hint">
            <summary>{t('login.demoHintTitle')}</summary>
            <p>
              {t('login.demoHint')} <code>{DEMO_EMAIL}</code> · <code>{DEMO_PASSWORD}</code>.
            </p>
          </details>
        </div>
      </section>
    </div>
  );
}
