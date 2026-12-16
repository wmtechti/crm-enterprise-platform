import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useApiHealth } from '../hooks/useApiHealth';
import { useAuth } from '../context/AuthContext';
import { API_BASE } from '../services/api';
import { CLOUD_PLATFORM } from '../config/cloud';
import { useI18n } from '../i18n/I18nContext';
import LanguageSelector from './LanguageSelector';

const NAV_LINKS = [
  { to: '/', key: 'nav.dashboard' },
  { to: '/pipeline', key: 'nav.pipeline' },
  { to: '/companies', key: 'nav.companiesContacts' },
  { to: '/activities', key: 'nav.activities' },
] as const;

export default function Header() {
  const health = useApiHealth();
  const { user, logout } = useAuth();
  const { t } = useI18n();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <>
      <header className="topbar">
        <Link to="/" className="topbar-brand" aria-label="CRM Enterprise Platform — página inicial">
          <span className="brand-icon" aria-hidden="true">
            CRM
          </span>
          <span>CRM Enterprise</span>
        </Link>

        <span className="cloud-pill" title={`Ambiente: ${CLOUD_PLATFORM.badge}`}>
          {CLOUD_PLATFORM.badge}
        </span>

        <div className="topbar-sep" />

        <LanguageSelector />

        <a
          href={`${API_BASE}/swagger`}
          target="_blank"
          rel="noopener noreferrer"
          className="topbar-link"
          title="Abrir documentação interativa OpenAPI / Swagger"
        >
          Swagger API ↗
        </a>

        <span
          className={`topbar-pill health-${health}`}
          role="status"
          title={
            health === 'ok' ? t('health.hint') : 'Verifique se o backend está no ar (docker compose up)'
          }
        >
          <span className="dot" aria-hidden="true" />
          {health === 'checking' ? t('health.checking') : health === 'ok' ? t('health.ok') : t('health.offline')}
        </span>

        {user ? (
          <div className="topbar-user">
            <span className="avatar" aria-hidden="true">
              {user.fullName.trim().charAt(0).toUpperCase() || '?'}
            </span>
            <span className="logged-user-name" title={user.email}>
              {user.fullName}
            </span>
            {user.role === 'Admin' && <span className="pill pill-role">Admin</span>}
            <button type="button" className="btn btn-ghost btn-sm" onClick={handleLogout}>
              {t('common.signOut')}
            </button>
          </div>
        ) : (
          <Link to="/login" className="btn btn-primary btn-sm">
            {t('common.signIn')}
          </Link>
        )}
      </header>

      <nav className="mobile-nav" aria-label="Navegação rápida">
        {NAV_LINKS.map((link) => (
          <Link
            key={link.to}
            to={link.to}
            className={location.pathname === link.to ? 'active' : ''}
          >
            {t(link.key)}
          </Link>
        ))}
        <a href={`${API_BASE}/swagger`} target="_blank" rel="noopener noreferrer">
          Swagger API ↗
        </a>
      </nav>
    </>
  );
}
