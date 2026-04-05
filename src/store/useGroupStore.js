import { create } from 'zustand';
import { saveData, loadData, STORAGE_KEYS } from '../utils/storage';

const useGroupStore = create((set, get) => ({
  groups: [],
  sharedExpenses: [],
  settlements: [],
  isLoading: true,

  loadGroups: async () => {
    try {
      const [groups, sharedExpenses, settlements] = await Promise.all([
        loadData(STORAGE_KEYS.GROUPS),
        loadData(STORAGE_KEYS.SHARED_EXPENSES),
        loadData(STORAGE_KEYS.SETTLEMENTS),
      ]);
      set({
        groups: groups || [],
        sharedExpenses: sharedExpenses || [],
        settlements: settlements || [],
        isLoading: false,
      });
    } catch {
      set({ isLoading: false });
    }
  },

  // --- Groups ---
  addGroup: async (group) => {
    const newGroup = {
      ...group,
      id: `group-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
      createdAt: new Date().toISOString(),
    };
    const updated = [newGroup, ...get().groups];
    set({ groups: updated });
    await saveData(STORAGE_KEYS.GROUPS, updated);
    return newGroup;
  },

  updateGroup: async (id, changes) => {
    const updated = get().groups.map((g) =>
      g.id === id ? { ...g, ...changes } : g
    );
    set({ groups: updated });
    await saveData(STORAGE_KEYS.GROUPS, updated);
  },

  deleteGroup: async (id) => {
    const updatedGroups = get().groups.filter((g) => g.id !== id);
    const updatedExpenses = get().sharedExpenses.filter((e) => e.groupId !== id);
    const updatedSettlements = get().settlements.filter((s) => s.groupId !== id);
    set({
      groups: updatedGroups,
      sharedExpenses: updatedExpenses,
      settlements: updatedSettlements,
    });
    await Promise.all([
      saveData(STORAGE_KEYS.GROUPS, updatedGroups),
      saveData(STORAGE_KEYS.SHARED_EXPENSES, updatedExpenses),
      saveData(STORAGE_KEYS.SETTLEMENTS, updatedSettlements),
    ]);
  },

  // --- Shared Expenses ---
  addSharedExpense: async (expense) => {
    const newExpense = {
      ...expense,
      id: `sexp-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
      createdAt: new Date().toISOString(),
    };
    const updated = [newExpense, ...get().sharedExpenses];
    set({ sharedExpenses: updated });
    await saveData(STORAGE_KEYS.SHARED_EXPENSES, updated);
    return newExpense;
  },

  deleteSharedExpense: async (id) => {
    const updated = get().sharedExpenses.filter((e) => e.id !== id);
    set({ sharedExpenses: updated });
    await saveData(STORAGE_KEYS.SHARED_EXPENSES, updated);
  },

  getExpensesByGroup: (groupId) => {
    return get().sharedExpenses.filter((e) => e.groupId === groupId);
  },

  // --- Settlements ---
  addSettlement: async (settlement) => {
    const newSettlement = {
      ...settlement,
      id: `settle-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
      createdAt: new Date().toISOString(),
    };
    const updated = [newSettlement, ...get().settlements];
    set({ settlements: updated });
    await saveData(STORAGE_KEYS.SETTLEMENTS, updated);
    return newSettlement;
  },

  getSettlementsByGroup: (groupId) => {
    return get().settlements.filter((s) => s.groupId === groupId);
  },

  // --- Balance Calculation ---
  getGroupBalances: (groupId) => {
    const group = get().groups.find((g) => g.id === groupId);
    if (!group) return [];

    const expenses = get().getExpensesByGroup(groupId);
    const settlements = get().getSettlementsByGroup(groupId);
    const balances = {};

    group.members.forEach((m) => {
      balances[m.id] = 0;
    });

    // For each expense: payer gets +amount, each split member gets -splitAmount
    expenses.forEach((exp) => {
      if (balances[exp.paidBy] !== undefined) {
        balances[exp.paidBy] += exp.amount;
      }
      exp.splits.forEach((split) => {
        if (balances[split.memberId] !== undefined) {
          balances[split.memberId] -= split.amount;
        }
      });
    });

    // Settlements: from pays to → from balance goes up, to balance goes down
    settlements.forEach((s) => {
      if (balances[s.fromMemberId] !== undefined) {
        balances[s.fromMemberId] += s.amount;
      }
      if (balances[s.toMemberId] !== undefined) {
        balances[s.toMemberId] -= s.amount;
      }
    });

    return group.members.map((m) => ({
      member: m,
      balance: Math.round(balances[m.id] * 100) / 100,
    }));
  },

  // --- Debt Simplification (Greedy) ---
  getSimplifiedDebts: (groupId) => {
    const balances = get().getGroupBalances(groupId);
    const debtors = []; // negative balance = owes money
    const creditors = []; // positive balance = is owed money

    balances.forEach(({ member, balance }) => {
      if (balance < -0.01) {
        debtors.push({ member, amount: Math.abs(balance) });
      } else if (balance > 0.01) {
        creditors.push({ member, amount: balance });
      }
    });

    // Sort descending
    debtors.sort((a, b) => b.amount - a.amount);
    creditors.sort((a, b) => b.amount - a.amount);

    const debts = [];
    let i = 0;
    let j = 0;

    while (i < debtors.length && j < creditors.length) {
      const transferAmount = Math.min(debtors[i].amount, creditors[j].amount);
      if (transferAmount > 0.01) {
        debts.push({
          from: debtors[i].member,
          to: creditors[j].member,
          amount: Math.round(transferAmount * 100) / 100,
        });
      }
      debtors[i].amount -= transferAmount;
      creditors[j].amount -= transferAmount;

      if (debtors[i].amount < 0.01) i++;
      if (creditors[j].amount < 0.01) j++;
    }

    return debts;
  },

  // --- Raw Debts (before simplification, per expense) ---
  getRawDebts: (groupId) => {
    const group = get().groups.find((g) => g.id === groupId);
    if (!group) return [];

    const expenses = get().getExpensesByGroup(groupId);
    const rawDebts = [];

    expenses.forEach((exp) => {
      const payer = group.members.find((m) => m.id === exp.paidBy);
      if (!payer) return;

      exp.splits.forEach((split) => {
        if (split.memberId === exp.paidBy) return; // skip self
        if (split.amount <= 0.01) return;
        const debtor = group.members.find((m) => m.id === split.memberId);
        if (!debtor) return;

        rawDebts.push({
          from: debtor,
          to: payer,
          amount: Math.round(split.amount * 100) / 100,
          expenseId: exp.id,
          expenseDescription: exp.description,
          expenseCategoryIcon: exp.categoryIcon,
          date: exp.date,
        });
      });
    });

    return rawDebts;
  },

  // --- Group Summary ---
  getGroupSummary: (groupId) => {
    const expenses = get().getExpensesByGroup(groupId);
    const debts = get().getSimplifiedDebts(groupId);
    const totalExpenses = expenses.reduce((sum, e) => sum + e.amount, 0);
    const totalUnpaid = debts.reduce((sum, d) => sum + d.amount, 0);
    const isSettled = debts.length === 0;
    return { totalExpenses, totalUnpaid, isSettled, debtCount: debts.length, expenseCount: expenses.length };
  },

  // --- Bulk setters for seed/clear ---
  setGroups: async (groups) => {
    set({ groups });
    await saveData(STORAGE_KEYS.GROUPS, groups);
  },

  setSharedExpenses: async (expenses) => {
    set({ sharedExpenses: expenses });
    await saveData(STORAGE_KEYS.SHARED_EXPENSES, expenses);
  },

  setSettlements: async (settlements) => {
    set({ settlements });
    await saveData(STORAGE_KEYS.SETTLEMENTS, settlements);
  },
}));

export default useGroupStore;
