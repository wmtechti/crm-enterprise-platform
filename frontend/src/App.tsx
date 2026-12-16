import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import type { ReactNode } from 'react';
import Header from './components/Header';
import Sidebar from './components/Sidebar';
import DashboardPage from './pages/DashboardPage';
import PipelinePage from './pages/PipelinePage';
import CompaniesContactsPage from './pages/CompaniesContactsPage';
import ActivitiesPage from './pages/ActivitiesPage';
import ArchitecturePage from './pages/ArchitecturePage';
import LoginPage from './pages/LoginPage';
import { useAuth } from './context/AuthContext';
import { useI18n } from './i18n/I18nContext';
import { API_BASE } from './services/api';
import './App.css';

function RequireAuth({ children }: { children: ReactNode }) {
  const { isAuthenticated } = useAuth();
  const location = useLocation();
  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }
  return <>{children}</>;
}

export default function App() {
  const { t } = useI18n();

  return (
    <div className="shell">
      <Header />
      <div className="main">
        <Sidebar />
        <main className="content">
          <Routes>
            <Route path="/" element={<DashboardPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/architecture" element={<ArchitecturePage />} />
            <Route
              path="/pipeline"
              element={
                <RequireAuth>
                  <PipelinePage />
                </RequireAuth>
              }
            />
            <Route
              path="/companies"
              element={
                <RequireAuth>
                  <CompaniesContactsPage />
                </RequireAuth>
              }
            />
            <Route
              path="/activities"
              element={
                <RequireAuth>
                  <ActivitiesPage />
                </RequireAuth>
              }
            />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
          <footer className="app-footer">
            <span>
              {t('footer.version')} · {t('footer.stack')} · © wmaldonado ·{' '}
              <a href="mailto:contato@maldonadopro.com">{t('footer.contact')}</a>
            </span>
            <a href={`${API_BASE}/swagger`} target="_blank" rel="noopener noreferrer">
              {t('footer.swagger')}
            </a>
          </footer>
        </main>
      </div>
    </div>
  );
}
