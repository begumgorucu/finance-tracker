import { create } from 'zustand';
import { saveData, loadData, STORAGE_KEYS } from '../utils/storage';

const useSavingsStore = create((set, get) => ({
  goals: [],
  isLoading: true,

  loadGoals: async () => {
    try {
      const data = await loadData(STORAGE_KEYS.SAVINGS);
      set({ goals: data || [], isLoading: false });
    } catch {
      set({ isLoading: false });
    }
  },

  addGoal: async (goal) => {
    const newGoal = {
      ...goal,
      id: `savings-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
      currentAmount: 0,
      contributions: [],
      isCompleted: false,
    };
    const updated = [...get().goals, newGoal];
    set({ goals: updated });
    await saveData(STORAGE_KEYS.SAVINGS, updated);
    return newGoal;
  },

  updateGoal: async (id, changes) => {
    const updated = get().goals.map((g) =>
      g.id === id ? { ...g, ...changes } : g
    );
    set({ goals: updated });
    await saveData(STORAGE_KEYS.SAVINGS, updated);
  },

  deleteGoal: async (id) => {
    const updated = get().goals.filter((g) => g.id !== id);
    set({ goals: updated });
    await saveData(STORAGE_KEYS.SAVINGS, updated);
  },

  addContribution: async (goalId, amount, note = '') => {
    const goals = get().goals;
    const goal = goals.find((g) => g.id === goalId);
    if (!goal) return;

    const contribution = {
      id: `c-${Date.now()}`,
      amount,
      date: new Date().toISOString().split('T')[0],
      note,
    };

    const newCurrentAmount = goal.currentAmount + amount;
    const isCompleted = newCurrentAmount >= goal.targetAmount;

    const updated = goals.map((g) =>
      g.id === goalId
        ? {
            ...g,
            currentAmount: newCurrentAmount,
            contributions: [...g.contributions, contribution],
            isCompleted,
          }
        : g
    );
    set({ goals: updated });
    await saveData(STORAGE_KEYS.SAVINGS, updated);
  },

  getTotalSavings: () => {
    return get().goals.reduce((sum, g) => sum + g.currentAmount, 0);
  },

  setGoals: async (goals) => {
    set({ goals });
    await saveData(STORAGE_KEYS.SAVINGS, goals);
  },
}));

export default useSavingsStore;
