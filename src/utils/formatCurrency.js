import useSettingsStore from '../store/useSettingsStore';

function getLocale() {
  const lang = useSettingsStore.getState().settings.language || 'tr';
  return lang === 'en' ? 'en-TR' : 'tr-TR';
}

export function formatCurrency(amount, currency = 'TRY') {
  try {
    return new Intl.NumberFormat(getLocale(), {
      style: 'currency',
      currency,
      minimumFractionDigits: 2,
    }).format(amount);
  } catch {
    return `₺${Number(amount).toFixed(2)}`;
  }
}

export function formatCurrencyShort(amount) {
  const abs = Math.abs(amount);
  const sign = amount < 0 ? '-' : '';
  if (abs >= 1000000) {
    return `${sign}₺${(abs / 1000000).toFixed(1)}M`;
  }
  if (abs >= 1000) {
    return `${sign}₺${(abs / 1000).toFixed(1)}K`;
  }
  return `${sign}₺${abs.toFixed(0)}`;
}
