import type { ActivityTypeValue, DealStageValue } from '../types/api';
import { activityTypeKey, stageKey } from '../i18n/translations';
import type { TranslationKey } from '../i18n/translations';

type TFn = (key: TranslationKey, params?: Record<string, string | number>) => string;

function localeFor(lang: string): string {
  try {
    return new Intl.Locale(lang).toString();
  } catch {
    return 'pt-BR';
  }
}

export function formatCurrency(value: number, lang: string): string {
  const currency = lang === 'pt-BR' || lang === 'pt-PT' ? 'BRL' : lang === 'en' ? 'USD' : 'USD';
  try {
    return new Intl.NumberFormat(localeFor(lang), {
      style: 'currency',
      currency,
      maximumFractionDigits: 0,
    }).format(value);
  } catch {
    return `$ ${value.toLocaleString('pt-BR')}`;
  }
}

export function formatDate(value: string | null | undefined, lang: string): string {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  try {
    return date.toLocaleDateString(localeFor(lang));
  } catch {
    return date.toLocaleDateString('pt-BR');
  }
}

const STAGE_PILL_CLASS: Record<DealStageValue, string> = {
  1: 'pill-status-open',
  2: 'pill-status-progress',
  3: 'pill-status-progress',
  4: 'pill-priority-high',
  5: 'pill-status-resolved',
  6: 'pill-status-closed',
};

export function StageBadge({ stage, t }: { stage: DealStageValue; t: TFn }) {
  return <span className={`pill ${STAGE_PILL_CLASS[stage]}`}>{t(stageKey(stage))}</span>;
}

const ACTIVITY_PILL_CLASS: Record<ActivityTypeValue, string> = {
  1: 'pill-status-open',
  2: 'pill-status-progress',
  3: 'pill-priority-medium',
  4: 'pill-status-closed',
  5: 'pill-priority-high',
};

export function ActivityTypeBadge({ type, t }: { type: ActivityTypeValue; t: TFn }) {
  return <span className={`pill ${ACTIVITY_PILL_CLASS[type]}`}>{t(activityTypeKey(type))}</span>;
}
