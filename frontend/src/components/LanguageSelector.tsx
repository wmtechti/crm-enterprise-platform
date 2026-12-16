import { LANGUAGES } from '../i18n/languages';
import { useI18n } from '../i18n/I18nContext';

/** Seletor dos 20 idiomas do i18n-kit-hub (Dia 0), persistido em `crm_locale`. */
export default function LanguageSelector() {
  const { lang, setLanguage, t } = useI18n();

  return (
    <label className="lang-select-wrap">
      <span className="sr-only">{t('language.label')}</span>
      <select
        className="lang-select"
        value={lang}
        onChange={(e) => setLanguage(e.target.value)}
        aria-label={t('language.label')}
        title={t('language.label')}
      >
        {LANGUAGES.map((language) => (
          <option key={language.code} value={language.code}>
            {language.flag} {language.nativeName}
          </option>
        ))}
      </select>
    </label>
  );
}
