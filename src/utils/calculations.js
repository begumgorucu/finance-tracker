import { parseISO, format, getDaysInMonth } from 'date-fns';

export function getSavingsRate(income, expense) {
  if (income === 0) return 0;
  return Math.round(((income - expense) / income) * 100);
}

export function getDailyAverage(transactions, year, month) {
  const expenses = transactions.filter((t) => {
    const d = parseISO(t.date);
    return t.type === 'expense' && d.getFullYear() === year && d.getMonth() === month;
  });
  const total = expenses.reduce((sum, t) => sum + t.amount, 0);
  const daysInMonth = getDaysInMonth(new Date(year, month));
  return total / daysInMonth;
}

export function getTopCategory(transactions) {
  const categoryMap = {};
  transactions
    .filter((t) => t.type === 'expense')
    .forEach((t) => {
      categoryMap[t.category] = (categoryMap[t.category] || 0) + t.amount;
    });

  let topCategory = null;
  let maxAmount = 0;
  Object.entries(categoryMap).forEach(([category, amount]) => {
    if (amount > maxAmount) {
      maxAmount = amount;
      topCategory = category;
    }
  });
  return { category: topCategory, amount: maxAmount };
}

export function getCategoryBreakdown(transactions, type = 'expense') {
  const categoryMap = {};
  const filtered = transactions.filter((t) => t.type === type);
  const total = filtered.reduce((sum, t) => sum + t.amount, 0);

  filtered.forEach((t) => {
    if (!categoryMap[t.category]) {
      categoryMap[t.category] = { amount: 0, icon: t.categoryIcon };
    }
    categoryMap[t.category].amount += t.amount;
  });

  return Object.entries(categoryMap)
    .map(([category, data]) => ({
      category,
      icon: data.icon,
      amount: data.amount,
      percentage: total > 0 ? Math.round((data.amount / total) * 100) : 0,
    }))
    .sort((a, b) => b.amount - a.amount);
}

export function getMonthlyTrend(transactions, monthCount = 6) {
  const now = new Date();
  const months = [];

  for (let i = monthCount - 1; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const year = d.getFullYear();
    const month = d.getMonth();
    const key = format(d, 'yyyy-MM');
    const label = format(d, 'MMM');

    const monthTx = transactions.filter((t) => {
      const td = parseISO(t.date);
      return td.getFullYear() === year && td.getMonth() === month;
    });

    const income = monthTx
      .filter((t) => t.type === 'income')
      .reduce((s, t) => s + t.amount, 0);
    const expense = monthTx
      .filter((t) => t.type === 'expense')
      .reduce((s, t) => s + t.amount, 0);

    months.push({ key, label, income, expense, net: income - expense });
  }
  return months;
}

export function getLargestExpense(transactions) {
  const expenses = transactions.filter((t) => t.type === 'expense');
  if (expenses.length === 0) return null;
  return expenses.reduce((max, t) => (t.amount > max.amount ? t : max), expenses[0]);
}
