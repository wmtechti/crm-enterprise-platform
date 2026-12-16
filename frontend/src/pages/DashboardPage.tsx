import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { API_BASE, clearDemo, fetchDashboardSummary, getApiErrorMessage, seedDemo } from '../services/api';
import type { DashboardSummary } from '../types/api';
import { DEAL_STAGES_ORDER } from '../types/api';
import { formatCurrency, StageBadge } from '../components/badges';
import { useAuth } from '../context/AuthContext';
import { useI18n } from '../i18n/I18nContext';
import { stageKey } from '../i18n/translations';
import { CLOUD_PLATFORM } from '../config/cloud';

export default function DashboardPage() {
  const { isAuthenticated, user } = useAuth();
  const { t, lang } = useI18n();
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [seeding, setSeeding] = useState(false);
  const [clearing, setClearing] = useState(false);

  const reload = useCallback(async () => {
    try {
      const fresh = await fetchDashboardSummary();
      setSummary(fresh);
      setError(null);
    } catch (err) {
      setError(getApiErrorMessage(err, t('dashboard.loadError')));
    }
  }, [t]);

  useEffect(() => {
    if (!isAuthenticated) return;
    let cancelled = false;
    (async () => {
      try {
        const fresh = await fetchDashboardSummary();
        if (!cancelled) {
          setSummary(fresh);
          setError(null);
        }
      } catch (err) {
        if (!cancelled) setError(getApiErrorMessage(err, t('dashboard.loadError')));
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [isAuthenticated, t]);

  const handleSeed = async () => {
    if (!window.confirm(t('dashboard.seedConfirm'))) return;
    setSeeding(true);
    setError(null);
    setNotice(null);
    try {
      const res = await seedDemo();
      setNotice(
        t('dashboard.seedDone', {
          companies: res.createdCompanies,
          contacts: res.createdContacts,
          deals: res.createdDeals,
          activities: res.createdActivities,
        }),
      );
      await reload();
    } catch (err) {
      setError(getApiErrorMessage(err, t('dashboard.loadError')));
    } finally {
      setSeeding(false);
    }
  };

  const handleClear = async () => {
    if (!window.confirm(t('dashboard.clearConfirm'))) return;
    setClearing(true);
    setError(null);
    setNotice(null);
    try {
      const res = await clearDemo();
      setNotice(
        t('dashboard.clearDone', {
          companies: res.clearedCompanies,
          contacts: res.clearedContacts,
          deals: res.clearedDeals,
          activities: res.clearedActivities,
        }),
      );
      await reload();
    } catch (err) {
      setError(getApiErrorMessage(err, t('dashboard.loadError')));
    } finally {
      setClearing(false);
    }
  };

  const busy = seeding || clearing;

  const statCards = summary
    ? [
        {
          label: t('dashboard.companies'),
          value: String(summary.totalCompanies),
          foot: 'Base geral',
          stripe: 'stat-stripe-blue',
        },
        {
          label: t('dashboard.contacts'),
          value: String(summary.totalContacts),
          foot: `${summary.totalDeals} deals`,
          stripe: 'stat-stripe-purple',
        },
        {
          label: t('dashboard.openPipeline'),
          value: formatCurrency(summary.pipelineValue, lang),
          foot: t('dashboard.legendaPipeline'),
          stripe: 'stat-stripe-orange',
        },
        {
          label: t('dashboard.won'),
          value: formatCurrency(summary.wonValue, lang),
          foot: `${summary.wonDeals} won · ${summary.lostDeals} lost`,
          stripe: 'stat-stripe-accent',
        },
        {
          label: t('dashboard.pendingActivities'),
          value: String(summary.pendingActivities),
          foot: `${summary.overdueActivities} overdue`,
          stripe: 'stat-stripe-blue',
        },
      ]
    : [];

  const byStageMap = new Map((summary?.byStage ?? []).map((row) => [row.stage, row]));

  return (
    <>
      <div className="page-header">
        <div>
          <h1 className="page-title">{t('dashboard.title')}</h1>
          <p className="page-sub">
            {t('dashboard.subtitle')} <code>{API_BASE || 'same-origin'}</code> · {CLOUD_PLATFORM.badge}
          </p>
        </div>
        {isAuthenticated && (
          <div className="page-actions">
            <button type="button" className="btn btn-primary" onClick={handleSeed} disabled={busy}>
              {seeding ? t('dashboard.seeding') : t('dashboard.seed')}
            </button>
            <button
              type="button"
              className="btn btn-danger-outline"
              onClick={handleClear}
              disabled={busy}
            >
              {clearing ? t('dashboard.clearing') : t('dashboard.clear')}
            </button>
          </div>
        )}
      </div>

      {!isAuthenticated ? (
        <article className="ws-card">
          <div className="ws-card-stripe" />
          <div className="ws-card-body">
            <h2 className="ws-name">{t('dashboard.needLogin')}</h2>
            <p className="ws-desc">{t('dashboard.needLoginDesc')}</p>
            <div className="demo-credentials">
              <span>
                E-mail: <code>admin@maldonadopro.com</code>
              </span>
              <span>
                Senha: <code>Admin@123!</code>
              </span>
            </div>
          </div>
          <div className="ws-card-footer">
            <span>JWT Bearer · Sessão segura</span>
            <div className="page-actions">
              <a
                href={`${API_BASE}/swagger`}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-ghost btn-sm"
              >
                Swagger API ↗
              </a>
              <Link to="/login" className="btn btn-primary btn-sm">
                {t('common.signIn')}
              </Link>
            </div>
          </div>
        </article>
      ) : (
        <>
          {error && (
            <p className="alert alert-error" role="alert">
              {error} — se acabou de subir o ambiente, aguarde alguns segundos e recarregue a página.
            </p>
          )}
          {notice && (
            <p className="alert alert-success" role="status">
              {notice}
            </p>
          )}

          <section className="stats stats-5" aria-label="Indicadores do CRM">
            {statCards.map((card) => (
              <article key={card.label} className="stat-card">
                <div className={`stat-stripe ${card.stripe}`} aria-hidden="true" />
                <div className="stat-label">{card.label}</div>
                <div className="stat-value">{card.value}</div>
                <div className="stat-foot">{card.foot}</div>
              </article>
            ))}
            {!summary && !error && (
              <article className="stat-card">
                <div className="stat-label">{t('common.loading')}</div>
              </article>
            )}
          </section>

          <section className="card" aria-label={t('dashboard.byStage')}>
            <div className="card-header-row">
              <h2>{t('dashboard.byStage')}</h2>
              <span className="muted small">
                {user ? `${user.fullName} · ${user.email}` : ''}
              </span>
            </div>
            <div className="table-wrap">
              <table className="ticket-table compact-table">
                <thead>
                  <tr>
                    <th>{t('dashboard.stage')}</th>
                    <th>{t('dashboard.count')}</th>
                    <th>{t('dashboard.totalValue')}</th>
                  </tr>
                </thead>
                <tbody>
                  {DEAL_STAGES_ORDER.map((stage) => {
                    const row = byStageMap.get(stage);
                    return (
                      <tr key={stage}>
                        <td>
                          <StageBadge stage={stage} t={t} />
                          <span className="sr-only">{t(stageKey(stage))}</span>
                        </td>
                        <td className="mono">{row?.count ?? 0}</td>
                        <td className="mono">{formatCurrency(row?.totalValue ?? 0, lang)}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}
    </>
  );
}
