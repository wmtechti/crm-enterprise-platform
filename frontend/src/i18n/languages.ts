/**
 * Catálogo multilíngue nativo do CRM (build Vite autocontido, sem dependência externa).
 * `pt-BR` é o idioma default deste produto, com detecção (persistido -> navigator -> default)
 * e persistência em `localStorage` (`crm_locale`).
 */
export interface LanguageMeta {
  code: string;
  nativeName: string;
  flag: string;
  rtl: boolean;
}

export const LANGUAGES: LanguageMeta[] = [
  { code: 'pt-BR', nativeName: 'Português', flag: '🇧🇷', rtl: false },
  { code: 'en', nativeName: 'English', flag: '🇺🇸', rtl: false },
  { code: 'es', nativeName: 'Español', flag: '🇪🇸', rtl: false },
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
