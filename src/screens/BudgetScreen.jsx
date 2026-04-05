import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Alert,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { format } from 'date-fns';
import { colors } from '../constants/colors';
import { typography, spacing, radius, shadows } from '../constants/theme';
import { getTheme } from '../constants/theme';
import { formatCurrency } from '../utils/formatCurrency';
import { formatMonthYear } from '../utils/formatDate';
import { expenseCategories } from '../constants/categories';
import { t } from '../i18n';
import useFinanceStore from '../store/useFinanceStore';
import useBudgetStore from '../store/useBudgetStore';
import useSettingsStore from '../store/useSettingsStore';
import Card from '../components/common/Card';
import BudgetCard from '../components/budget/BudgetCard';
import BudgetProgress from '../components/budget/BudgetProgress';
import Modal from '../components/common/Modal';
import Input from '../components/common/Input';
import Button from '../components/common/Button';
import EmptyState from '../components/common/EmptyState';

export default function BudgetScreen() {
  const theme = getTheme(useSettingsStore((s) => s.settings.theme));
  const language = useSettingsStore((s) => s.settings.language);
  const { loadBudgets, budgets, addBudget, deleteBudget, recalculateBudgetSpending } =
    useBudgetStore();
  const { transactions, loadTransactions } = useFinanceStore();

  const now = new Date();
  const [selectedMonth, setSelectedMonth] = useState(format(now, 'yyyy-MM'));
  const [modalVisible, setModalVisible] = useState(false);
  const [newCategory, setNewCategory] = useState('');
  const [newCategoryIcon, setNewCategoryIcon] = useState('');
  const [newLimit, setNewLimit] = useState('');

  useFocusEffect(
    useCallback(() => {
      loadBudgets();
      loadTransactions();
    }, [])
  );

  useFocusEffect(
    useCallback(() => {
      if (transactions.length > 0 && budgets.length > 0) {
        recalculateBudgetSpending(transactions);
      }
    }, [transactions.length, budgets.length])
  );

  const monthBudgets = budgets.filter((b) => b.month === selectedMonth);
  const totalLimit = monthBudgets.reduce((s, b) => s + b.monthlyLimit, 0);
  const totalSpent = monthBudgets.reduce((s, b) => s + b.spent, 0);
  const totalPercentage = totalLimit > 0 ? Math.round((totalSpent / totalLimit) * 100) : 0;

  const handleAddBudget = async () => {
    if (!newCategory || !newLimit || parseFloat(newLimit) <= 0) {
      Alert.alert(t('common.error'), t('budget.validationError'));
      return;
    }
    await addBudget({
      category: newCategory,
      icon: newCategoryIcon,
      monthlyLimit: parseFloat(newLimit),
      month: selectedMonth,
      color: expenseCategories.find((c) => c.name === newCategory)?.color || '#95A5A6',
    });
    await recalculateBudgetSpending(transactions);
    setModalVisible(false);
    setNewCategory('');
    setNewCategoryIcon('');
    setNewLimit('');
  };

  const handleDeleteBudget = (budget) => {
    Alert.alert(
      t('budget.deleteTitle'),
      `"${budget.category}" ${t('budget.deleteMessage')}`,
      [
        { text: t('common.cancel'), style: 'cancel' },
        {
          text: t('common.delete'),
          style: 'destructive',
          onPress: () => deleteBudget(budget.id),
        },
      ]
    );
  };

  const changeMonth = (direction) => {
    const parts = selectedMonth.split('-');
    let year = parseInt(parts[0]);
    let month = parseInt(parts[1]) - 1 + direction;
    if (month > 11) { month = 0; year++; }
    if (month < 0) { month = 11; year--; }
    setSelectedMonth(format(new Date(year, month), 'yyyy-MM'));
  };

  const usedCategories = monthBudgets.map((b) => b.category);
  const availableCategories = expenseCategories.filter(
    (c) => !usedCategories.includes(c.name)
  );

  return (
    <View style={[styles.screen, { backgroundColor: theme.colors.background }]}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Ay Seçici */}
        <View style={styles.monthSelector}>
          <TouchableOpacity onPress={() => changeMonth(-1)}>
            <Text style={[styles.arrow, { color: theme.colors.textPrimary }]}>‹</Text>
          </TouchableOpacity>
          <Text style={[styles.monthTitle, { color: theme.colors.textPrimary }]}>
            {formatMonthYear(new Date(selectedMonth + '-01'))}
          </Text>
          <TouchableOpacity onPress={() => changeMonth(1)}>
            <Text style={[styles.arrow, { color: theme.colors.textPrimary }]}>›</Text>
          </TouchableOpacity>
        </View>

        {/* Genel Özet */}
        {monthBudgets.length > 0 && (
          <Card style={styles.summaryCard}>
            <Text style={[styles.summaryLabel, { color: theme.colors.textSecondary }]}>
              {t('budget.totalUsage')}
            </Text>
            <Text style={[styles.summaryAmount, { color: theme.colors.textPrimary }]}>
              {formatCurrency(totalSpent)} / {formatCurrency(totalLimit)}
            </Text>
            <BudgetProgress
              percentage={totalPercentage}
              color={
                totalPercentage > 100
                  ? colors.budgetOver
                  : totalPercentage > 85
                  ? colors.budgetDanger
                  : totalPercentage > 60
                  ? colors.budgetWarning
                  : colors.budgetSafe
              }
              height={12}
            />
            <Text
              style={[
                styles.summaryRemaining,
                {
                  color:
                    totalSpent > totalLimit ? colors.danger : colors.success,
                },
              ]}
            >
              {totalSpent > totalLimit
                ? `₺${(totalSpent - totalLimit).toFixed(2)} ${t('budget.budgetExceeded')}`
                : `₺${(totalLimit - totalSpent).toFixed(2)} ${t('common.remaining')}`}
            </Text>
          </Card>
        )}

        {/* Bütçe Kartları */}
        <View style={styles.budgetList}>
          {monthBudgets.length > 0 ? (
            monthBudgets.map((budget) => (
              <BudgetCard
                key={budget.id}
                budget={budget}
                onLongPress={handleDeleteBudget}
              />
            ))
          ) : (
            <EmptyState
              icon="🎯"
              title={t('budget.emptyTitle')}
              description={t('budget.emptyDescription')}
              buttonTitle={t('budget.addBudget')}
              onButtonPress={() => setModalVisible(true)}
            />
          )}
        </View>

        <View style={{ height: 100 }} />
      </ScrollView>

      {/* Bütçe Ekle Butonu */}
      {monthBudgets.length > 0 && (
        <TouchableOpacity
          style={styles.addButton}
          onPress={() => setModalVisible(true)}
          activeOpacity={0.8}
        >
          <View style={[styles.addButtonInner, { backgroundColor: colors.primary }]}>
            <Text style={styles.addButtonText}>+ {t('budget.addBudget')}</Text>
          </View>
        </TouchableOpacity>
      )}

      {/* Bütçe Ekleme Modalı */}
      <Modal
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        title={t('budget.newBudget')}
      >
        <Text style={[styles.modalLabel, { color: theme.colors.textSecondary }]}>
          {t('form.category')}
        </Text>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.categoryScroll}
        >
          {availableCategories.map((cat) => (
            <TouchableOpacity
              key={cat.name}
              style={[
                styles.categoryChip,
                {
                  backgroundColor:
                    newCategory === cat.name ? cat.color + '20' : theme.colors.surfaceLight,
                  borderColor:
                    newCategory === cat.name ? cat.color : theme.colors.border,
                },
              ]}
              onPress={() => {
                setNewCategory(cat.name);
                setNewCategoryIcon(cat.icon);
              }}
            >
              <Text style={styles.chipIcon}>{cat.icon}</Text>
              <Text
                style={[
                  styles.chipText,
                  {
                    color:
                      newCategory === cat.name ? cat.color : theme.colors.textSecondary,
                  },
                ]}
              >
                {t(cat.nameKey)}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        <Input
          label={t('budget.monthlyLimit')}
          value={newLimit}
          onChangeText={setNewLimit}
          placeholder="0.00"
          keyboardType="decimal-pad"
          prefix="₺"
        />

        <Button title={t('common.save')} onPress={handleAddBudget} style={{ marginTop: spacing.md }} />
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  monthSelector: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.md,
  },
  arrow: {
    fontSize: 28,
    fontWeight: typography.weights.bold,
    paddingHorizontal: spacing.lg,
  },
  monthTitle: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.semibold,
    minWidth: 160,
    textAlign: 'center',
  },
  summaryCard: {
    marginHorizontal: spacing.base,
    marginBottom: spacing.lg,
  },
  summaryLabel: {
    fontSize: typography.sizes.sm,
    marginBottom: spacing.xs,
  },
  summaryAmount: {
    fontSize: typography.sizes.xl,
    fontWeight: typography.weights.bold,
    marginBottom: spacing.md,
  },
  summaryRemaining: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.medium,
    marginTop: spacing.sm,
    textAlign: 'right',
  },
  budgetList: {
    paddingHorizontal: spacing.base,
  },
  addButton: {
    position: 'absolute',
    bottom: spacing.xl,
    left: spacing.xl,
    right: spacing.xl,
  },
  addButtonInner: {
    paddingVertical: spacing.md,
    borderRadius: radius.md,
    alignItems: 'center',
    ...shadows.md,
  },
  addButtonText: {
    color: '#FFF',
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.semibold,
  },
  modalLabel: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.medium,
    marginBottom: spacing.sm,
  },
  categoryScroll: {
    marginBottom: spacing.lg,
  },
  categoryChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: radius.full,
    borderWidth: 1,
    marginRight: spacing.sm,
  },
  chipIcon: {
    fontSize: 16,
    marginRight: spacing.xs,
  },
  chipText: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.medium,
  },
});
