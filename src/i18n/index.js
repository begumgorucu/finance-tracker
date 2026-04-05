import useSettingsStore from '../store/useSettingsStore';
import tr from './tr';
import en from './en';

const translations = { tr, en };

export function t(key) {
  const lang = useSettingsStore.getState().settings.language || 'tr';
  return translations[lang]?.[key] || translations['tr'][key] || key;
}
