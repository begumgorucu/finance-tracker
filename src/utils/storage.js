import AsyncStorage from '@react-native-async-storage/async-storage';

export const STORAGE_KEYS = {
  TRANSACTIONS: '@finansapp_transactions',
  BUDGETS: '@finansapp_budgets',
  SAVINGS: '@finansapp_savings',
  SETTINGS: '@finansapp_settings',
  GROUPS: '@finansapp_groups',
  SHARED_EXPENSES: '@finansapp_shared_expenses',
  SETTLEMENTS: '@finansapp_settlements',
};

export async function saveData(key, data) {
  try {
    const jsonValue = JSON.stringify(data);
    await AsyncStorage.setItem(key, jsonValue);
    return true;
  } catch (error) {
    console.error(`Veri kaydetme hatası (${key}):`, error);
    throw new Error('Veri kaydedilemedi. Lütfen tekrar deneyin.');
  }
}

export async function loadData(key) {
  try {
    const jsonValue = await AsyncStorage.getItem(key);
    return jsonValue != null ? JSON.parse(jsonValue) : null;
  } catch (error) {
    console.error(`Veri yükleme hatası (${key}):`, error);
    throw new Error('Veri yüklenemedi. Lütfen tekrar deneyin.');
  }
}

export async function deleteData(key) {
  try {
    await AsyncStorage.removeItem(key);
    return true;
  } catch (error) {
    console.error(`Veri silme hatası (${key}):`, error);
    throw new Error('Veri silinemedi. Lütfen tekrar deneyin.');
  }
}

export async function clearAllData() {
  try {
    const keys = Object.values(STORAGE_KEYS);
    await AsyncStorage.multiRemove(keys);
    return true;
  } catch (error) {
    console.error('Tüm verileri silme hatası:', error);
    throw new Error('Veriler silinemedi. Lütfen tekrar deneyin.');
  }
}

export async function exportAllData() {
  try {
    const data = {};
    for (const [name, key] of Object.entries(STORAGE_KEYS)) {
      data[name] = await loadData(key);
    }
    return data;
  } catch (error) {
    console.error('Veri dışa aktarma hatası:', error);
    throw new Error('Veriler dışa aktarılamadı.');
  }
}
