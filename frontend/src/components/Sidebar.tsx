import { Link, useLocation } from 'react-router-dom';
import { API_BASE } from '../services/api';
import { CLOUD_PLATFORM } from '../config/cloud';
import { DEAL_STAGES_ORDER } from '../types/api';
import { stageKey } from '../i18n/translations';
import { useI18n } from '../i18n/I18nContext';

export default function Sidebar() {
  const location = useLocation();
  const { t } = useI18n();
  const onPipeline = location.pathname.startsWith('/pipeline');
  const stageParam = new URLSearchParams(location.search).get('stage');

  const isActive = (path: string) =>
    path === '/' ? location.pathname === '/' : location.pathname.startsWith(path);

  return (
    <aside className="sidebar" aria-label="Menu lateral">
      <div className="sidebar-label">{t('nav.navigation')}</div>
      <Link to="/" className={isActive('/') ? 'nav-item active' : 'nav-item'}>
        {t('nav.dashboard')}
      </Link>
      <Link
        to="/pipeline"
        className={onPipeline && !stageParam ? 'nav-item active' : 'nav-item'}
      >
        {t('nav.pipeline')}
      </Link>
      <Link to="/companies" className={isActive('/companies') ? 'nav-item active' : 'nav-item'}>
        {t('nav.companiesContacts')}
      </Link>
      <Link to="/activities" className={isActive('/activities') ? 'nav-item active' : 'nav-item'}>
        {t('nav.activities')}
      </Link>

      <div className="sidebar-label">{t('nav.views')}</div>
      {DEAL_STAGES_ORDER.map((stage) => (
        <Link
          key={stage}
          to={`/pipeline?stage=${stage}`}
          className={
            onPipeline && stageParam === String(stage) ? 'nav-item active' : 'nav-item'
          }
        >
          {t(stageKey(stage))}
        </Link>
      ))}

      <div className="sidebar-label">{t('nav.reference')}</div>
      <Link to="/architecture" className={isActive('/architecture') ? 'nav-item active' : 'nav-item'}>
        {t('nav.architecture')}
        <span className="nav-badge">Cloud</span>
      </Link>
      <a
        href={`${API_BASE}/swagger`}
        target="_blank"
        rel="noopener noreferrer"
        className="nav-item"
      >
        Swagger API
        <span className="nav-badge">OpenAPI</span>
      </a>

      <div className="sidebar-footer">
        <span>Plataforma alvo</span>
        <code>{CLOUD_PLATFORM.badge}</code>
      </div>
    </aside>
  );
}
