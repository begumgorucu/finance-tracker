import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { colors } from '../../constants/colors';
import { typography, spacing, radius } from '../../constants/theme';
import { getTheme } from '../../constants/theme';
import { formatCurrency } from '../../utils/formatCurrency';
import { t } from '../../i18n';
import useSettingsStore from '../../store/useSettingsStore';
import BudgetProgress from './BudgetProgress';

export default function BudgetCard({ budget, onPress, onLongPress }) {
  const theme = getTheme(useSettingsStore((s) => s.settings.theme));
  const language = useSettingsStore((s) => s.settings.language);
  const percentage = budget.monthlyLimit > 0
    ? Math.round((budget.spent / budget.monthlyLimit) * 100)
    : 0;

  const getStatusColor = () => {
    if (percentage > 100) return colors.budgetOver;
    if (percentage > 85) return colors.budgetDanger;
    if (percentage > 60) return colors.budgetWarning;
    return colors.budgetSafe;
  };

  const statusColor = getStatusColor();
  const remaining = budget.monthlyLimit - budget.spent;
  const isOver = remaining < 0;

  return (
    <TouchableOpacity
      style={[
        styles.container,
        {
          backgroundColor: theme.colors.surface,
          borderColor: isOver ? colors.danger + '40' : theme.colors.borderLight,
        },
      ]}
      onPress={() => onPress?.(budget)}
      onLongPress={() => onLongPress?.(budget)}
      activeOpacity={0.7}
    >
      <View style={styles.header}>
        <View style={styles.categoryInfo}>
          <Text style={styles.icon}>{budget.icon}</Text>
          <Text style={[styles.category, { color: theme.colors.textPrimary }]}>
            {budget.category}
          </Text>
        </View>
        <Text style={[styles.percentage, { color: statusColor }]}>
          %{percentage}
        </Text>
      </View>

      <BudgetProgress percentage={percentage} color={statusColor} />

      <View style={styles.footer}>
        <Text style={[styles.spent, { color: theme.colors.textSecondary }]}>
          {formatCurrency(budget.spent)} / {formatCurrency(budget.monthlyLimit)}
        </Text>
        {isOver ? (
          <Text style={[styles.over, { color: colors.danger }]}>
            {formatCurrency(Math.abs(remaining))} {t('common.exceeded')}
          </Text>
        ) : (
          <Text style={[styles.remaining, { color: colors.budgetSafe }]}>
            {formatCurrency(remaining)} {t('common.remaining')}
          </Text>
        )}
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: spacing.base,
    borderRadius: radius.lg,
    borderWidth: 1,
    marginBottom: spacing.md,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  categoryInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  icon: {
    fontSize: 22,
    marginRight: spacing.sm,
  },
  category: {
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.semibold,
  },
  percentage: {
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.bold,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: spacing.sm,
  },
  spent: {
    fontSize: typography.sizes.sm,
  },
  remaining: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.medium,
  },
  over: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.semibold,
  },
});
