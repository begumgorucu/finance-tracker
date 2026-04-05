import { t } from '../i18n';

export const incomeCategories = [
  { name: 'Maaş', nameKey: 'category.income.salary', icon: '💼', color: '#27AE60' },
  { name: 'Serbest Çalışma', nameKey: 'category.income.freelance', icon: '💻', color: '#3498DB' },
  { name: 'Yatırım', nameKey: 'category.income.investment', icon: '📈', color: '#8E44AD' },
  { name: 'Kira Geliri', nameKey: 'category.income.rental', icon: '🏠', color: '#E67E22' },
  { name: 'Hediye', nameKey: 'category.income.gift', icon: '🎁', color: '#E74C3C' },
  { name: 'Diğer', nameKey: 'category.income.other', icon: '💰', color: '#95A5A6' },
];

export const expenseCategories = [
  { name: 'Market', nameKey: 'category.expense.groceries', icon: '🛒', color: '#27AE60' },
  { name: 'Yemek & Restoran', nameKey: 'category.expense.food', icon: '🍔', color: '#E74C3C' },
  { name: 'Ulaşım', nameKey: 'category.expense.transport', icon: '🚗', color: '#3498DB' },
  { name: 'Kira', nameKey: 'category.expense.rent', icon: '🏠', color: '#E67E22' },
  { name: 'Faturalar', nameKey: 'category.expense.bills', icon: '💡', color: '#F39C12' },
  { name: 'Sağlık', nameKey: 'category.expense.health', icon: '🏥', color: '#1ABC9C' },
  { name: 'Eğlence', nameKey: 'category.expense.entertainment', icon: '🎬', color: '#9B59B6' },
  { name: 'Giyim', nameKey: 'category.expense.clothing', icon: '👕', color: '#E91E63' },
  { name: 'Eğitim', nameKey: 'category.expense.education', icon: '📚', color: '#00BCD4' },
  { name: 'Spor', nameKey: 'category.expense.sports', icon: '🏋️', color: '#4CAF50' },
  { name: 'Teknoloji', nameKey: 'category.expense.technology', icon: '📱', color: '#607D8B' },
  { name: 'Güzellik', nameKey: 'category.expense.beauty', icon: '💅', color: '#FF69B4' },
  { name: 'Seyahat', nameKey: 'category.expense.travel', icon: '✈️', color: '#00ACC1' },
  { name: 'Evcil Hayvan', nameKey: 'category.expense.pets', icon: '🐾', color: '#8D6E63' },
  { name: 'Abonelikler', nameKey: 'category.expense.subscriptions', icon: '🔄', color: '#5C6BC0' },
  { name: 'Diğer', nameKey: 'category.expense.other', icon: '💸', color: '#95A5A6' },
];

export const paymentMethods = [
  { name: 'Nakit', nameKey: 'payment.cash', icon: '💵' },
  { name: 'Banka Kartı', nameKey: 'payment.debit', icon: '💳' },
  { name: 'Kredi Kartı', nameKey: 'payment.credit', icon: '💳' },
  { name: 'Havale/EFT', nameKey: 'payment.transfer', icon: '🏦' },
  { name: 'Diğer', nameKey: 'payment.other', icon: '📋' },
];

export function getCategoryByName(name, type) {
  const categories = type === 'income' ? incomeCategories : expenseCategories;
  return categories.find((c) => c.name === name) || { name, icon: '📋', color: '#95A5A6' };
}

export function getCategoryDisplayName(name, type) {
  const categories = type === 'income' ? incomeCategories : expenseCategories;
  const cat = categories.find((c) => c.name === name);
  return cat ? t(cat.nameKey) : name;
}

export function getAllCategoryDisplayName(name) {
  const all = [...incomeCategories, ...expenseCategories];
  const cat = all.find((c) => c.name === name);
  return cat ? t(cat.nameKey) : name;
}
