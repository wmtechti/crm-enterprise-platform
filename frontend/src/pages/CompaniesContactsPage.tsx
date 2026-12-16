import { useCallback, useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import {
  createCompany,
  createContact,
  deleteCompany,
  deleteContact,
  fetchCompanies,
  fetchContacts,
  getApiErrorMessage,
} from '../services/api';
import type { Company, Contact } from '../types/api';
import { formatDate } from '../components/badges';
import Modal from '../components/Modal';
import { useI18n } from '../i18n/I18nContext';

type Tab = 'companies' | 'contacts';
type FormKind = Tab | null;

export default function CompaniesContactsPage() {
  const { t, lang } = useI18n();
  const [tab, setTab] = useState<Tab>('companies');
  const [search, setSearch] = useState('');
  const [companies, setCompanies] = useState<Company[]>([]);
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [formKind, setFormKind] = useState<FormKind>(null);
  const [creating, setCreating] = useState(false);

  // Company form
  const [companyName, setCompanyName] = useState('');
  const [segment, setSegment] = useState('');
  const [website, setWebsite] = useState('');
  const [companyPhone, setCompanyPhone] = useState('');

  // Contact form
  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [contactRole, setContactRole] = useState('');
  const [contactCompanyId, setContactCompanyId] = useState('');
  const [contactSource, setContactSource] = useState('');

  const reload = useCallback(
    async (query: string) => {
      try {
        const [freshCompanies, freshContacts] = await Promise.all([
          fetchCompanies(query),
          fetchContacts(query),
        ]);
        setCompanies(freshCompanies);
        setContacts(freshContacts);
        setError(null);
      } catch (err) {
        setError(getApiErrorMessage(err, t('companies.loadError')));
      }
    },
    [t],
  );

  useEffect(() => {
    const id = window.setTimeout(() => void reload(search), 250);
    return () => window.clearTimeout(id);
  }, [search, reload]);

  const openCompanyForm = () => {
    setCompanyName('');
    setSegment('');
    setWebsite('');
    setCompanyPhone('');
    setError(null);
    setFormKind('companies');
  };

  const openContactForm = () => {
    setContactName('');
    setContactEmail('');
    setContactPhone('');
    setContactRole('');
    setContactCompanyId('');
    setContactSource('');
    setError(null);
    setFormKind('contacts');
  };

  const handleCreateCompany = async (e: FormEvent) => {
    e.preventDefault();
    if (!companyName.trim()) {
      setError(t('form.required'));
      return;
    }
    setCreating(true);
    setError(null);
    try {
      await createCompany({
        name: companyName.trim(),
        segment: segment.trim() || null,
        website: website.trim() || null,
        phone: companyPhone.trim() || null,
      });
      setNotice(t('companies.createSuccess'));
      setFormKind(null);
      await reload(search);
    } catch (err) {
      setError(getApiErrorMessage(err, t('companies.createError')));
    } finally {
      setCreating(false);
    }
  };

  const handleCreateContact = async (e: FormEvent) => {
    e.preventDefault();
    if (!contactName.trim()) {
      setError(t('form.required'));
      return;
    }
    setCreating(true);
    setError(null);
    try {
      await createContact({
        name: contactName.trim(),
        email: contactEmail.trim() || null,
        phone: contactPhone.trim() || null,
        role: contactRole.trim() || null,
        companyId: contactCompanyId || null,
        source: contactSource.trim() || null,
      });
      setNotice(t('companies.createSuccess'));
      setFormKind(null);
      await reload(search);
    } catch (err) {
      setError(getApiErrorMessage(err, t('companies.createError')));
    } finally {
      setCreating(false);
    }
  };

  const handleDeleteCompany = async (company: Company) => {
    if (!window.confirm(`${t('common.delete')}: ${company.name}?`)) return;
    try {
      await deleteCompany(company.id);
      await reload(search);
    } catch (err) {
      setError(getApiErrorMessage(err, t('companies.loadError')));
    }
  };

  const handleDeleteContact = async (contact: Contact) => {
    if (!window.confirm(`${t('common.delete')}: ${contact.name}?`)) return;
    try {
      await deleteContact(contact.id);
      await reload(search);
    } catch (err) {
      setError(getApiErrorMessage(err, t('companies.loadError')));
    }
  };

  return (
    <>
      <div className="page-header">
        <div>
          <h1 className="page-title">{t('companies.title')}</h1>
          <p className="page-sub">{t('companies.subtitle')}</p>
        </div>
        <div className="page-actions">
          {tab === 'companies' ? (
            <button type="button" className="btn btn-primary" onClick={openCompanyForm}>
              {t('companies.newCompany')}
            </button>
          ) : (
            <button type="button" className="btn btn-primary" onClick={openContactForm}>
              {t('companies.newContact')}
            </button>
          )}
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

      <div className="toolbar">
        <div className="segmented inline-segmented" role="tablist" aria-label={t('companies.title')}>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'companies'}
            className={tab === 'companies' ? 'is-active' : ''}
            onClick={() => setTab('companies')}
          >
            {t('companies.tabCompanies')} ({companies.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'contacts'}
            className={tab === 'contacts' ? 'is-active' : ''}
            onClick={() => setTab('contacts')}
          >
            {t('companies.tabContacts')} ({contacts.length})
          </button>
        </div>
        <input
          type="search"
          className="search-input"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder={t('companies.searchHint')}
          aria-label={t('common.search')}
        />
      </div>

      {tab === 'companies' ? (
        <div className="table-wrap">
          <table className="ticket-table">
            <thead>
              <tr>
                <th>{t('companies.name')}</th>
                <th>{t('companies.segment')}</th>
                <th>{t('companies.website')}</th>
                <th>{t('companies.phone')}</th>
                <th>{t('companies.createdAt')}</th>
                <th aria-label={t('common.delete')} />
              </tr>
            </thead>
            <tbody>
              {companies.length === 0 ? (
                <tr>
                  <td colSpan={6} className="muted empty-cell">
                    {t('companies.emptyCompanies')}
                  </td>
                </tr>
              ) : (
                companies.map((company) => (
                  <tr key={company.id}>
                    <td className="cell-strong">{company.name}</td>
                    <td>{company.segment ?? '—'}</td>
                    <td className="mono-cell">{company.website ?? '—'}</td>
                    <td className="nowrap">{company.phone ?? '—'}</td>
                    <td className="nowrap">{formatDate(company.createdAt, lang)}</td>
                    <td>
                      <button
                        type="button"
                        className="btn btn-danger-outline btn-sm"
                        onClick={() => void handleDeleteCompany(company)}
                      >
                        {t('common.delete')}
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="table-wrap">
          <table className="ticket-table">
            <thead>
              <tr>
                <th>{t('companies.name')}</th>
                <th>{t('companies.email')}</th>
                <th>{t('companies.phone')}</th>
                <th>{t('companies.role')}</th>
                <th>{t('companies.tabCompanies')}</th>
                <th>{t('companies.source')}</th>
                <th aria-label={t('common.delete')} />
              </tr>
            </thead>
            <tbody>
              {contacts.length === 0 ? (
                <tr>
                  <td colSpan={7} className="muted empty-cell">
                    {t('companies.emptyContacts')}
                  </td>
                </tr>
              ) : (
                contacts.map((contact) => (
                  <tr key={contact.id}>
                    <td className="cell-strong">{contact.name}</td>
                    <td className="mono-cell">{contact.email ?? '—'}</td>
                    <td className="nowrap">{contact.phone ?? '—'}</td>
                    <td>{contact.role ?? '—'}</td>
                    <td>{contact.companyName ?? '—'}</td>
                    <td>{contact.source ?? '—'}</td>
                    <td>
                      <button
                        type="button"
                        className="btn btn-danger-outline btn-sm"
                        onClick={() => void handleDeleteContact(contact)}
                      >
                        {t('common.delete')}
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {formKind === 'companies' && (
        <Modal title={t('companies.newCompany')} onClose={() => setFormKind(null)}>
          <form onSubmit={handleCreateCompany}>
            <div className="field">
              <label htmlFor="company-name">{t('companies.name')} *</label>
              <input
                id="company-name"
                type="text"
                required
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                placeholder="Ex.: TechBrasil Sistemas"
              />
            </div>
            <div className="field-row">
              <div className="field">
                <label htmlFor="company-segment">{t('companies.segment')}</label>
                <input
                  id="company-segment"
                  type="text"
                  value={segment}
                  onChange={(e) => setSegment(e.target.value)}
                  placeholder="Ex.: Tecnologia"
                />
              </div>
              <div className="field">
                <label htmlFor="company-phone">{t('companies.phone')}</label>
                <input
                  id="company-phone"
                  type="tel"
                  value={companyPhone}
                  onChange={(e) => setCompanyPhone(e.target.value)}
                />
              </div>
            </div>
            <div className="field">
              <label htmlFor="company-website">{t('companies.website')}</label>
              <input
                id="company-website"
                type="url"
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
                placeholder="https://…"
              />
            </div>
            <div className="modal-actions">
              <button type="button" className="btn btn-ghost" onClick={() => setFormKind(null)}>
                {t('common.cancel')}
              </button>
              <button type="submit" className="btn btn-primary" disabled={creating}>
                {creating ? '…' : t('common.create')}
              </button>
            </div>
          </form>
        </Modal>
      )}

      {formKind === 'contacts' && (
        <Modal title={t('companies.newContact')} onClose={() => setFormKind(null)}>
          <form onSubmit={handleCreateContact}>
            <div className="field">
              <label htmlFor="contact-name">{t('companies.name')} *</label>
              <input
                id="contact-name"
                type="text"
                required
                value={contactName}
                onChange={(e) => setContactName(e.target.value)}
                placeholder="Ex.: Mariana Costa"
              />
            </div>
            <div className="field-row">
              <div className="field">
                <label htmlFor="contact-email">{t('companies.email')}</label>
                <input
                  id="contact-email"
                  type="email"
                  value={contactEmail}
                  onChange={(e) => setContactEmail(e.target.value)}
                  placeholder="nome@empresa.com"
                />
              </div>
              <div className="field">
                <label htmlFor="contact-phone">{t('companies.phone')}</label>
                <input
                  id="contact-phone"
                  type="tel"
                  value={contactPhone}
                  onChange={(e) => setContactPhone(e.target.value)}
                />
              </div>
            </div>
            <div className="field-row">
              <div className="field">
                <label htmlFor="contact-role">{t('companies.role')}</label>
                <input
                  id="contact-role"
                  type="text"
                  value={contactRole}
                  onChange={(e) => setContactRole(e.target.value)}
                />
              </div>
              <div className="field">
                <label htmlFor="contact-source">{t('companies.source')}</label>
                <input
                  id="contact-source"
                  type="text"
                  value={contactSource}
                  onChange={(e) => setContactSource(e.target.value)}
                  placeholder="Ex.: Indicação"
                />
              </div>
            </div>
            <div className="field">
              <label htmlFor="contact-company">{t('companies.tabCompanies')}</label>
              <select
                id="contact-company"
                value={contactCompanyId}
                onChange={(e) => setContactCompanyId(e.target.value)}
              >
                <option value="">—</option>
                {companies.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="modal-actions">
              <button type="button" className="btn btn-ghost" onClick={() => setFormKind(null)}>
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
