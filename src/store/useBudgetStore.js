import { create } from 'zustand';
import { saveData, loadData, STORAGE_KEYS } from '../utils/storage';

const useBudgetStore = create((set, get) => ({
  budgets: [],
  isLoading: true,

  loadBudgets: async () => {
    try {
      const data = await loadData(STORAGE_KEYS.BUDGETS);
      set({ budgets: data || [], isLoading: false });
    } catch {
      set({ isLoading: false });
    }
  },

  addBudget: async (budget) => {
    const newBudget = {
      ...budget,
      id: `budget-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
      spent: 0,
    };
    const updated = [...get().budgets, newBudget];
    set({ budgets: updated });
    await saveData(STORAGE_KEYS.BUDGETS, updated);
    return newBudget;
  },

  updateBudget: async (id, changes) => {
    const updated = get().budgets.map((b) =>
      b.id === id ? { ...b, ...changes } : b
    );
    set({ budgets: updated });
    await saveData(STORAGE_KEYS.BUDGETS, updated);
  },

  deleteBudget: async (id) => {
    const updated = get().budgets.filter((b) => b.id !== id);
    set({ budgets: updated });
    await saveData(STORAGE_KEYS.BUDGETS, updated);
  },

  getBudgetsByMonth: (month) => {
    return get().budgets.filter((b) => b.month === month);
  },

  getBudgetProgress: (id) => {
    const budget = get().budgets.find((b) => b.id === id);
    if (!budget) return { limit: 0, spent: 0, percentage: 0 };
    const percentage = budget.monthlyLimit > 0
      ? Math.round((budget.spent / budget.monthlyLimit) * 100)
      : 0;
    return {
      limit: budget.monthlyLimit,
      spent: budget.spent,
      remaining: budget.monthlyLimit - budget.spent,
      percentage,
    };
  },

  updateBudgetSpending: async (category, month, amount) => {
    const budgets = get().budgets;
    const budget = budgets.find((b) => b.category === category && b.month === month);
    if (budget) {
      const updated = budgets.map((b) =>
        b.id === budget.id ? { ...b, spent: b.spent + amount } : b
      );
      set({ budgets: updated });
      await saveData(STORAGE_KEYS.BUDGETS, updated);
    }
  },

  recalculateBudgetSpending: async (transactions) => {
    const budgets = get().budgets.map((budget) => {
      const spent = transactions
        .filter(
          (t) =>
            t.type === 'expense' &&
            t.category === budget.category &&
            t.date.startsWith(budget.month)
        )
        .reduce((sum, t) => sum + t.amount, 0);
      return { ...budget, spent };
    });
    set({ budgets });
    await saveData(STORAGE_KEYS.BUDGETS, budgets);
  },

  setBudgets: async (budgets) => {
    set({ budgets });
    await saveData(STORAGE_KEYS.BUDGETS, budgets);
  },
}));

export default useBudgetStore;
