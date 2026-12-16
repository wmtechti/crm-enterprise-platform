import { useCallback, useEffect, useMemo, useState } from 'react';
import type { FormEvent } from 'react';
import {
  createActivity,
  deleteActivity,
  fetchActivities,
  fetchContacts,
  fetchDeals,
  getApiErrorMessage,
  toggleActivity,
} from '../services/api';
import type { Activity, ActivityTypeValue, Contact, Deal } from '../types/api';
import { ACTIVITY_TYPE } from '../types/api';
import { ActivityTypeBadge, formatDate } from '../components/badges';
import Modal from '../components/Modal';
import { useI18n } from '../i18n/I18nContext';
import { activityTypeKey } from '../i18n/translations';

type Filter = 'all' | 'pending' | 'completed';

const ACTIVITY_TYPES: ActivityTypeValue[] = [
  ACTIVITY_TYPE.Call,
  ACTIVITY_TYPE.Meeting,
  ACTIVITY_TYPE.Email,
  ACTIVITY_TYPE.Note,
  ACTIVITY_TYPE.Task,
];

export default function ActivitiesPage() {
  const { t, lang } = useI18n();
  const [activities, setActivities] = useState<Activity[]>([]);
  const [deals, setDeals] = useState<Deal[]>([]);
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [filter, setFilter] = useState<Filter>('all');
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [togglingId, setTogglingId] = useState<string | null>(null);

  // Form
  const [subject, setSubject] = useState('');
  const [type, setType] = useState<ActivityTypeValue>(ACTIVITY_TYPE.Task);
  const [notes, setNotes] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [dealId, setDealId] = useState('');
  const [contactId, setContactId] = useState('');
  const [creating, setCreating] = useState(false);

  const reload = useCallback(async () => {
    try {
      const [freshActivities, freshDeals, freshContacts] = await Promise.all([
        fetchActivities(),
        fetchDeals(),
        fetchContacts(),
      ]);
      setActivities(freshActivities);
      setDeals(freshDeals);
      setContacts(freshContacts);
      setError(null);
    } catch (err) {
      setError(getApiErrorMessage(err, t('activities.loadError')));
    }
  }, [t]);

  useEffect(() => {
    void reload();
  }, [reload]);

  const visible = useMemo(() => {
    if (filter === 'pending') return activities.filter((a) => !a.completed);
    if (filter === 'completed') return activities.filter((a) => a.completed);
    return activities;
  }, [activities, filter]);

  const pendingCount = useMemo(() => activities.filter((a) => !a.completed).length, [activities]);
  const completedCount = activities.length - pendingCount;

  const handleToggle = async (activity: Activity) => {
    setTogglingId(activity.id);
    setError(null);
    try {
      const updated = await toggleActivity(activity.id);
      setActivities((prev) => prev.map((a) => (a.id === activity.id ? updated : a)));
    } catch (err) {
      setError(getApiErrorMessage(err, t('activities.toggleError')));
    } finally {
      setTogglingId(null);
    }
  };

  const handleDelete = async (activity: Activity) => {
    if (!window.confirm(`${t('common.delete')}: ${activity.subject}?`)) return;
    try {
      await deleteActivity(activity.id);
      setActivities((prev) => prev.filter((a) => a.id !== activity.id));
    } catch (err) {
      setError(getApiErrorMessage(err, t('activities.loadError')));
    }
  };

  const openForm = () => {
    setSubject('');
    setType(ACTIVITY_TYPE.Task);
    setNotes('');
    setDueDate('');
    setDealId('');
    setContactId('');
    setError(null);
    setNotice(null);
    setShowForm(true);
  };

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    if (!subject.trim()) {
      setError(t('form.required'));
      return;
    }
    setCreating(true);
    setError(null);
    try {
      const created = await createActivity({
        subject: subject.trim(),
        type,
        notes: notes.trim() || null,
        dueDate: dueDate || null,
        dealId: dealId || null,
        contactId: contactId || null,
      });
      setActivities((prev) => [created, ...prev]);
      setNotice(t('activities.createSuccess'));
      setShowForm(false);
    } catch (err) {
      setError(getApiErrorMessage(err, t('activities.createError')));
    } finally {
      setCreating(false);
    }
  };

  const filterButtons: { value: Filter; label: string; count: number }[] = [
    { value: 'all', label: t('activities.all'), count: activities.length },
    { value: 'pending', label: t('activities.pending'), count: pendingCount },
    { value: 'completed', label: t('activities.completed'), count: completedCount },
  ];

  return (
    <>
      <div className="page-header">
        <div>
          <h1 className="page-title">{t('activities.title')}</h1>
          <p className="page-sub">{t('activities.subtitle')}</p>
        </div>
        <div className="page-actions">
          <button type="button" className="btn btn-primary" onClick={openForm}>
            {t('activities.newActivity')}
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

      <div className="toolbar" role="tablist" aria-label={t('activities.status')}>
        {filterButtons.map((btn) => (
          <button
            key={btn.value}
            type="button"
            role="tab"
            aria-selected={filter === btn.value}
            className={`chip${filter === btn.value ? ' is-active' : ''}`}
            onClick={() => setFilter(btn.value)}
          >
            {btn.label} ({btn.count})
          </button>
        ))}
      </div>

      <section className="card" aria-label={t('activities.title')}>
        {visible.length === 0 ? (
          <p className="muted empty-state">{t('activities.empty')}</p>
        ) : (
          <ul className="recent-list">
            {visible.map((activity) => (
              <li key={activity.id} className={`activity-row${activity.completed ? ' is-completed' : ''}`}>
                <label className="activity-check">
                  <input
                    type="checkbox"
                    checked={activity.completed}
                    disabled={togglingId === activity.id}
                    onChange={() => void handleToggle(activity)}
                    aria-label={activity.completed ? t('activities.togglePending') : t('activities.toggleDone')}
                  />
                </label>
                <span className="recent-main">
                  <span className={activity.completed ? 'activity-subject done' : 'activity-subject'}>
                    {activity.subject}
                  </span>
                  <span className="muted small">
                    {activity.dueDate ? `${t('activities.dueDate')}: ${formatDate(activity.dueDate, lang)}` : ''}
                    {activity.dealTitle ? ` · ${activity.dealTitle}` : ''}
                    {activity.contactName ? ` · ${activity.contactName}` : ''}
                  </span>
                  {activity.notes && <span className="muted small">{activity.notes}</span>}
                </span>
                <span className="recent-badges">
                  <ActivityTypeBadge type={activity.type} t={t} />
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    disabled={togglingId === activity.id}
                    onClick={() => void handleToggle(activity)}
                  >
                    {activity.completed ? t('activities.togglePending') : t('activities.toggleDone')}
                  </button>
                  <button
                    type="button"
                    className="btn btn-danger-outline btn-sm"
                    onClick={() => void handleDelete(activity)}
                  >
                    {t('common.delete')}
                  </button>
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>

      {showForm && (
        <Modal title={t('activities.newActivity')} onClose={() => setShowForm(false)}>
          <form onSubmit={handleCreate}>
            <div className="field">
              <label htmlFor="activity-subject">{t('activities.subject')} *</label>
              <input
                id="activity-subject"
                type="text"
                required
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="Ex.: Follow-up proposta PDV"
              />
            </div>
            <div className="field-row">
              <div className="field">
                <label htmlFor="activity-type">{t('activities.type')}</label>
                <select
                  id="activity-type"
                  value={type}
                  onChange={(e) => setType(Number(e.target.value) as ActivityTypeValue)}
                >
                  {ACTIVITY_TYPES.map((value) => (
                    <option key={value} value={value}>
                      {t(activityTypeKey(value))}
                    </option>
                  ))}
                </select>
              </div>
              <div className="field">
                <label htmlFor="activity-due">{t('activities.dueDate')}</label>
                <input
                  id="activity-due"
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                />
              </div>
            </div>
            <div className="field">
              <label htmlFor="activity-notes">{t('activities.notes')}</label>
              <textarea
                id="activity-notes"
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              />
            </div>
            <div className="field-row">
              <div className="field">
                <label htmlFor="activity-deal">{t('pipeline.titleField')}</label>
                <select id="activity-deal" value={dealId} onChange={(e) => setDealId(e.target.value)}>
                  <option value="">—</option>
                  {deals.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.title}
                    </option>
                  ))}
                </select>
              </div>
              <div className="field">
                <label htmlFor="activity-contact">{t('pipeline.contact')}</label>
                <select id="activity-contact" value={contactId} onChange={(e) => setContactId(e.target.value)}>
                  <option value="">—</option>
                  {contacts.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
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
