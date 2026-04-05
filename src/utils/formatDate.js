import { format, isToday, isYesterday, parseISO } from 'date-fns';
import { tr, enUS } from 'date-fns/locale';
import useSettingsStore from '../store/useSettingsStore';
import { t } from '../i18n';

function getLocale() {
  const lang = useSettingsStore.getState().settings.language || 'tr';
  return lang === 'en' ? enUS : tr;
}

export function formatDate(date) {
  const d = typeof date === 'string' ? parseISO(date) : date;
  if (isToday(d)) return t('date.today');
  if (isYesterday(d)) return t('date.yesterday');
  return format(d, 'd MMMM yyyy', { locale: getLocale() });
}

export function formatDateShort(date) {
  const d = typeof date === 'string' ? parseISO(date) : date;
  if (isToday(d)) return t('date.today');
  if (isYesterday(d)) return t('date.yesterday');
  return format(d, 'd MMM', { locale: getLocale() });
}

export function formatMonthYear(date) {
  const d = typeof date === 'string' ? parseISO(date) : date;
  return format(d, 'MMMM yyyy', { locale: getLocale() });
}

export function formatMonthShort(date) {
  const d = typeof date === 'string' ? parseISO(date) : date;
  return format(d, 'MMM', { locale: getLocale() });
}

export function getMonthKey(date) {
  const d = typeof date === 'string' ? parseISO(date) : date;
  return format(d, 'yyyy-MM');
}

export function getDaysRemaining(deadline) {
  const d = typeof deadline === 'string' ? parseISO(deadline) : deadline;
  const now = new Date();
  const diff = d.getTime() - now.getTime();
  return Math.ceil(diff / (1000 * 60 * 60 * 24));
}
