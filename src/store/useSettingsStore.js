import { create } from 'zustand';
import { saveData, loadData, STORAGE_KEYS } from '../utils/storage';

const defaultSettings = {
  currency: 'TRY',
  currencySymbol: '₺',
  theme: 'light',
  language: 'tr',
  monthlyIncomeGoal: 20000,
  notifications: {
    budgetAlerts: true,
    savingsReminders: true,
  },
};

const useSettingsStore = create((set, get) => ({
  settings: defaultSettings,
  isLoading: true,

  loadSettings: async () => {
    try {
      const data = await loadData(STORAGE_KEYS.SETTINGS);
      set({ settings: data || defaultSettings, isLoading: false });
    } catch {
      set({ isLoading: false });
    }
  },

  updateSettings: async (changes) => {
    const updated = { ...get().settings, ...changes };
    set({ settings: updated });
    await saveData(STORAGE_KEYS.SETTINGS, updated);
  },

  toggleTheme: async () => {
    const current = get().settings.theme;
    const newTheme = current === 'light' ? 'dark' : 'light';
    await get().updateSettings({ theme: newTheme });
  },

  changeLanguage: async (lang) => {
    await get().updateSettings({ language: lang });
  },
}));

export default useSettingsStore;
