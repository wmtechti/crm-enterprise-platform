import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import {
  DEFAULT_LANGUAGE,
  SUPPORTED_CODES,
  detectInitialLanguage,
  isRtl,
  matchSupported,
  persistLanguage,
} from './languages';
import { translate } from './translations';
import type { TranslationKey } from './translations';

interface I18nContextValue {
  lang: string;
  setLanguage: (code: string) => void;
  t: (key: TranslationKey, params?: Record<string, string | number>) => string;
  isRtlLang: boolean;
}

const I18nContext = createContext<I18nContextValue | null>(null);

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<string>(() => detectInitialLanguage());

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = isRtl(lang) ? 'rtl' : 'ltr';
  }, [lang]);

  const setLanguage = useCallback((code: string) => {
    const next = matchSupported(code) ?? DEFAULT_LANGUAGE;
    persistLanguage(next);
    setLangState(next);
  }, []);

  const t = useCallback(
    (key: TranslationKey, params: Record<string, string | number> = {}) =>
      translate(lang, key, params),
    [lang],
  );

  const value = useMemo<I18nContextValue>(
    () => ({ lang, setLanguage, t, isRtlLang: isRtl(lang) }),
    [lang, setLanguage, t],
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18nContextValue {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error('useI18n deve ser usado dentro de <I18nProvider>');
  return ctx;
}

export { SUPPORTED_CODES };
