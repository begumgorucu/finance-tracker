import { create } from 'zustand';
import { parseISO } from 'date-fns';
import { saveData, loadData, STORAGE_KEYS } from '../utils/storage';

const useFinanceStore = create((set, get) => ({
  transactions: [],
  isLoading: true,

  loadTransactions: async () => {
    try {
      const data = await loadData(STORAGE_KEYS.TRANSACTIONS);
      set({ transactions: data || [], isLoading: false });
    } catch {
      set({ isLoading: false });
    }
  },

  addTransaction: async (transaction) => {
    const newTx = {
      ...transaction,
      id: `tx-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
      createdAt: new Date().toISOString(),
    };
    const updated = [newTx, ...get().transactions];
    set({ transactions: updated });
    await saveData(STORAGE_KEYS.TRANSACTIONS, updated);
    return newTx;
  },

  updateTransaction: async (id, changes) => {
    const updated = get().transactions.map((t) =>
      t.id === id ? { ...t, ...changes } : t
    );
    set({ transactions: updated });
    await saveData(STORAGE_KEYS.TRANSACTIONS, updated);
  },

  deleteTransaction: async (id) => {
    const updated = get().transactions.filter((t) => t.id !== id);
    set({ transactions: updated });
    await saveData(STORAGE_KEYS.TRANSACTIONS, updated);
  },

  getTransactionsByMonth: (year, month) => {
    return get().transactions.filter((t) => {
      const d = parseISO(t.date);
      return d.getFullYear() === year && d.getMonth() === month;
    });
  },

  getTotalIncome: (year, month) => {
    return get()
      .getTransactionsByMonth(year, month)
      .filter((t) => t.type === 'income')
      .reduce((sum, t) => sum + t.amount, 0);
  },

  getTotalExpense: (year, month) => {
    return get()
      .getTransactionsByMonth(year, month)
      .filter((t) => t.type === 'expense')
      .reduce((sum, t) => sum + t.amount, 0);
  },

  getNetBalance: (year, month) => {
    return get().getTotalIncome(year, month) - get().getTotalExpense(year, month);
  },

  getCategoryBreakdown: (year, month) => {
    const txs = get()
      .getTransactionsByMonth(year, month)
      .filter((t) => t.type === 'expense');
    const total = txs.reduce((sum, t) => sum + t.amount, 0);
    const map = {};
    txs.forEach((t) => {
      if (!map[t.category]) {
        map[t.category] = { amount: 0, icon: t.categoryIcon };
      }
      map[t.category].amount += t.amount;
    });
    return Object.entries(map)
      .map(([category, data]) => ({
        category,
        icon: data.icon,
        amount: data.amount,
        percentage: total > 0 ? Math.round((data.amount / total) * 100) : 0,
      }))
      .sort((a, b) => b.amount - a.amount);
  },

  setTransactions: async (transactions) => {
    set({ transactions });
    await saveData(STORAGE_KEYS.TRANSACTIONS, transactions);
  },
}));

export default useFinanceStore;
