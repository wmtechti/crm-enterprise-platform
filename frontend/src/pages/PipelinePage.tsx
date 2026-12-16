import { useCallback, useEffect, useMemo, useState } from 'react';
import type { FormEvent } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  createDeal,
  fetchCompanies,
  fetchContacts,
  fetchDeals,
  getApiErrorMessage,
  updateDealStage,
} from '../services/api';
import type { Company, Contact, Deal, DealStageValue } from '../types/api';
import { DEAL_STAGE, DEAL_STAGES_ORDER, DEFAULT_PROBABILITY } from '../types/api';
import { formatCurrency } from '../components/badges';
import Modal from '../components/Modal';
import { useI18n } from '../i18n/I18nContext';
import { stageKey } from '../i18n/translations';

function parseStageParam(raw: string | null): DealStageValue | null {
  const n = Number(raw);
  return DEAL_STAGES_ORDER.includes(n as DealStageValue) ? (n as DealStageValue) : null;
}

export default function PipelinePage() {
  const { t, lang } = useI18n();
  const [searchParams] = useSearchParams();
  const stageFilter = parseStageParam(searchParams.get('stage'));

  const [deals, setDeals] = useState<Deal[]>([]);
  const [companies, setCompanies] = useState<Company[]>([]);
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [movingId, setMovingId] = useState<string | null>(null);

  // Form state
  const [title, setTitle] = useState('');
  const [value, setValue] = useState('0');
  const [stage, setStage] = useState<DealStageValue>(DEAL_STAGE.Lead);
  const [probability, setProbability] = useState('10');
  const [companyId, setCompanyId] = useState('');
  const [contactId, setContactId] = useState('');
  const [creating, setCreating] = useState(false);

  const reload = useCallback(async () => {
    try {
      const [freshDeals, freshCompanies, freshContacts] = await Promise.all([
        fetchDeals(),
        fetchCompanies(),
        fetchContacts(),
      ]);
      setDeals(freshDeals);
      setCompanies(freshCompanies);
      setContacts(freshContacts);
      setError(null);
    } catch (err) {
      setError(getApiErrorMessage(err, t('pipeline.loadError')));
    }
  }, [t]);

  useEffect(() => {
    void reload();
  }, [reload]);

  const visibleDeals = useMemo(
    () => (stageFilter ? deals.filter((d) => d.stage === stageFilter) : deals),
    [deals, stageFilter],
  );

  const dealsByStage = useMemo(() => {
    const map = new Map<DealStageValue, Deal[]>();
    for (const stageValue of DEAL_STAGES_ORDER) map.set(stageValue, []);
    for (const deal of visibleDeals) map.get(deal.stage)?.push(deal);
    return map;
  }, [visibleDeals]);

  const moveDeal = async (deal: Deal, nextStage: DealStageValue) => {
    setMovingId(deal.id);
    setError(null);
    try {
      const updated = await updateDealStage(deal.id, nextStage);
      setDeals((prev) => prev.map((d) => (d.id === deal.id ? updated : d)));
    } catch (err) {
      setError(getApiErrorMessage(err, t('pipeline.moveError')));
    } finally {
      setMovingId(null);
    }
  };

  const openForm = () => {
    setTitle('');
    setValue('0');
    setStage(stageFilter ?? DEAL_STAGE.Lead);
    setProbability(String(DEFAULT_PROBABILITY[stageFilter ?? DEAL_STAGE.Lead]));
    setCompanyId('');
    setContactId('');
    setError(null);
    setNotice(null);
    setShowForm(true);
  };

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError(t('form.required'));
      return;
    }
    setCreating(true);
    setError(null);
    try {
      const created = await createDeal({
        title: title.trim(),
        value: Number(value) || 0,
        stage,
        probability: Number(probability) || 0,
        companyId: companyId || null,
        contactId: contactId || null,
      });
      setDeals((prev) => [created, ...prev]);
      setNotice(t('pipeline.createSuccess'));
      setShowForm(false);
    } catch (err) {
      setError(getApiErrorMessage(err, t('pipeline.createError')));
    } finally {
      setCreating(false);
    }
  };

  return (
    <>
      <div className="page-header">
        <div>
          <h1 className="page-title">{t('pipeline.title')}</h1>
          <p className="page-sub">{t('pipeline.subtitle', { count: deals.length })}</p>
        </div>
        <div className="page-actions">
          <button type="button" className="btn btn-primary" onClick={openForm}>
            {t('pipeline.newOpportunity')}
          </button>
        </div>
      </div>

      {error && (
        <p className="alert alert-error" role="alert">
          {error}
        </p>
      )}
      {notice && (
        <p className="alert alert-success" role="status">
          {notice}
        </p>
      )}

      <section className="kanban" aria-label={t('pipeline.title')}>
        {DEAL_STAGES_ORDER.map((stageValue) => {
          const columnDeals = dealsByStage.get(stageValue) ?? [];
          const isFilteredOut = stageFilter !== null && stageFilter !== stageValue;
          return (
            <div key={stageValue} className={`kanban-column${isFilteredOut ? ' is-dimmed' : ''}`}>
              <div className="kanban-column-header">
                <h2>{t(stageKey(stageValue))}</h2>
                <span className="pill pill-status-closed">{columnDeals.length}</span>
              </div>
              <div className="kanban-cards">
                {columnDeals.length === 0 ? (
                  <p className="muted small kanban-empty">{t('pipeline.emptyColumn')}</p>
                ) : (
                  columnDeals.map((deal) => {
                    const stageIndex = DEAL_STAGES_ORDER.indexOf(deal.stage);
                    const prevStage = DEAL_STAGES_ORDER[stageIndex - 1] as DealStageValue | undefined;
                    const nextStage = DEAL_STAGES_ORDER[stageIndex + 1] as DealStageValue | undefined;
                    const isMoving = movingId === deal.id;
                    return (
                      <article key={deal.id} className="deal-card">
                        <h3 className="deal-title">{deal.title}</h3>
                        <p className="muted small">
                          {deal.companyName ?? t('pipeline.noCompany')}
                          {deal.contactName ? ` · ${deal.contactName}` : ''}
                        </p>
                        <div className="deal-meta">
                          <span className="mono deal-value">{formatCurrency(deal.value, lang)}</span>
                          <span className="pill pill-status-progress">{deal.probability}%</span>
                        </div>
                        <div className="deal-progress" aria-hidden="true">
                          <div className="deal-progress-bar" style={{ width: `${deal.probability}%` }} />
                        </div>
                        <div className="deal-actions">
                          <button
                            type="button"
                            className="btn btn-ghost btn-sm"
                            disabled={!prevStage || isMoving}
                            onClick={() => prevStage && void moveDeal(deal, prevStage)}
                            aria-label={`${t('common.backStage')}: ${deal.title}`}
                          >
                            ← {t('common.backStage')}
                          </button>
                          <button
                            type="button"
                            className="btn btn-ghost btn-sm"
                            disabled={!nextStage || isMoving}
                            onClick={() => nextStage && void moveDeal(deal, nextStage)}
                            aria-label={`${t('common.advance')}: ${deal.title}`}
                          >
                            {t('common.advance')} →
                          </button>
                        </div>
                      </article>
                    );
                  })
                )}
              </div>
            </div>
          );
        })}
      </section>

      {showForm && (
        <Modal title={t('pipeline.newTitle')} onClose={() => setShowForm(false)}>
          <form onSubmit={handleCreate}>
            <div className="field">
              <label htmlFor="deal-title">{t('pipeline.titleField')} *</label>
              <input
                id="deal-title"
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Ex.: Implantação CRM corporativo"
              />
            </div>
            <div className="field-row">
              <div className="field">
                <label htmlFor="deal-value">{t('pipeline.value')}</label>
                <input
                  id="deal-value"
                  type="number"
                  min="0"
                  step="0.01"
                  value={value}
                  onChange={(e) => setValue(e.target.value)}
                />
              </div>
              <div className="field">
                <label htmlFor="deal-probability">{t('pipeline.probability')}</label>
                <input
                  id="deal-probability"
                  type="number"
                  min="0"
                  max="100"
                  value={probability}
                  onChange={(e) => setProbability(e.target.value)}
                />
              </div>
            </div>
            <div className="field-row">
              <div className="field">
                <label htmlFor="deal-stage">{t('pipeline.stage')}</label>
                <select
                  id="deal-stage"
                  value={stage}
                  onChange={(e) => {
                    const next = Number(e.target.value) as DealStageValue;
                    setStage(next);
                    setProbability(String(DEFAULT_PROBABILITY[next]));
                  }}
                >
                  {DEAL_STAGES_ORDER.map((s) => (
                    <option key={s} value={s}>
                      {t(stageKey(s))}
                    </option>
                  ))}
                </select>
              </div>
              <div className="field">
                <label htmlFor="deal-company">{t('pipeline.company')}</label>
                <select id="deal-company" value={companyId} onChange={(e) => setCompanyId(e.target.value)}>
                  <option value="">{t('pipeline.noCompany')}</option>
                  {companies.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div className="field">
              <label htmlFor="deal-contact">{t('pipeline.contact')}</label>
              <select id="deal-contact" value={contactId} onChange={(e) => setContactId(e.target.value)}>
                <option value="">{t('pipeline.noContact')}</option>
                {contacts.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="modal-actions">
              <button type="button" className="btn btn-ghost" onClick={() => setShowForm(false)}>
                {t('common.cancel')}
              </button>
              <button type="submit" className="btn btn-primary" disabled={creating}>
                {creating ? '…' : t('common.create')}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </>
  );
}
