/**
 * i18n Dia 0 — catálogo das 20 línguas do `i18n-kit-hub`
 * (`core/languages.json`), copiado para este repo (sem dependência de
 * pacote externo: o build Vite fica autocontido). `pt-BR` é o idioma
 * default DESTE produto, como manda a tarefa da Fase 2 — diverge do
 * default `en` do kit apenas neste app.
 *
 * Integração segue `i18n-kit-hub/INTEGRATION.md` (adapter JS):
 * detecção (persistido → navigator.languages → default) + persistência
 * em `localStorage` com chave própria. O motor de tradução em si fica
 * em `./translations.ts` (dicionário tipado + fallback pt-BR/esp/en).
 */
export interface LanguageMeta {
  code: string;
  nativeName: string;
  flag: string;
  rtl: boolean;
}

export const LANGUAGES: LanguageMeta[] = [
  { code: 'en', nativeName: 'English', flag: '🇺🇸', rtl: false },
  { code: 'pt-BR', nativeName: 'Português', flag: '🇧🇷', rtl: false },
  { code: 'ru', nativeName: 'Русский', flag: '🇷🇺', rtl: false },
  { code: 'fr', nativeName: 'Français', flag: '🇫🇷', rtl: false },
  { code: 'de', nativeName: 'Deutsch', flag: '🇩🇪', rtl: false },
  { code: 'es', nativeName: 'Español', flag: '🇪🇸', rtl: false },
  { code: 'it', nativeName: 'Italiano', flag: '🇮🇹', rtl: false },
  { code: 'hi', nativeName: 'हिन्दी', flag: '🇮🇳', rtl: false },
  { code: 'tr', nativeName: 'Türkçe', flag: '🇹🇷', rtl: false },
  { code: 'pl', nativeName: 'Polski', flag: '🇵🇱', rtl: false },
  { code: 'id', nativeName: 'Bahasa Indonesia', flag: '🇮🇩', rtl: false },
  { code: 'ar', nativeName: 'العربية', flag: '🇸🇦', rtl: true },
  { code: 'uk', nativeName: 'Українська', flag: '🇺🇦', rtl: false },
  { code: 'nl', nativeName: 'Nederlands', flag: '🇳🇱', rtl: false },
  { code: 'zh', nativeName: '中文', flag: '🇨🇳', rtl: false },
  { code: 'ja', nativeName: '日本語', flag: '🇯🇵', rtl: false },
  { code: 'ko', nativeName: '한국어', flag: '🇰🇷', rtl: false },
  { code: 'pt-PT', nativeName: 'Português (Portugal)', flag: '🇵🇹', rtl: false },
  { code: 'sv', nativeName: 'Svenska', flag: '🇸🇪', rtl: false },
  { code: 'vi', nativeName: 'Tiếng Việt', flag: '🇻🇳', rtl: false },
];

export const DEFAULT_LANGUAGE = 'pt-BR';
export const SUPPORTED_CODES: string[] = LANGUAGES.map((l) => l.code);
export const LOCALE_STORAGE_KEY = 'crm_locale';

export function getLanguageMeta(code: string): LanguageMeta | null {
  return LANGUAGES.find((l) => l.code === code) ?? null;
}

export function isRtl(code: string): boolean {
  return getLanguageMeta(code)?.rtl ?? false;
}

/** Casa um código de navegador (`es-MX`) contra os suportados: exato, depois prefixo. */
export function matchSupported(code: string | null | undefined): string | null {
  if (!code) return null;
  const exact = SUPPORTED_CODES.find((c) => c.toLowerCase() === code.toLowerCase());
  if (exact) return exact;
  const prefix = code.split('-')[0].toLowerCase();
  return SUPPORTED_CODES.find((c) => c.split('-')[0].toLowerCase() === prefix) ?? null;
}

export function getPersistedLanguage(storageKey: string = LOCALE_STORAGE_KEY): string | null {
  try {
    const stored = localStorage.getItem(storageKey);
    return stored && SUPPORTED_CODES.includes(stored) ? stored : null;
  } catch {
    return null;
  }
}

export function persistLanguage(code: string, storageKey: string = LOCALE_STORAGE_KEY): void {
  try {
    localStorage.setItem(storageKey, code);
  } catch {
    // localStorage indisponível (modo privado/quota): a escolha vale só na sessão.
  }
}

/** Persistido → `navigator.languages` → `DEFAULT_LANGUAGE` (nunca lança). */
export function detectInitialLanguage(storageKey: string = LOCALE_STORAGE_KEY): string {
  const persisted = getPersistedLanguage(storageKey);
  if (persisted) return persisted;
  const candidates =
    typeof navigator !== 'undefined' ? navigator.languages ?? [navigator.language] : [];
  for (const candidate of candidates) {
    const match = matchSupported(candidate);
    if (match) return match;
  }
  return DEFAULT_LANGUAGE;
}
