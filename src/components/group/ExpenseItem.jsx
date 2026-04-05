import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { typography, spacing, radius } from '../../constants/theme';
import { getTheme } from '../../constants/theme';
import { t } from '../../i18n';
import { formatCurrency } from '../../utils/formatCurrency';
import useSettingsStore from '../../store/useSettingsStore';

export default function ExpenseItem({ expense, members, onPress, onLongPress }) {
  const theme = getTheme(useSettingsStore((s) => s.settings.theme));
  const payer = members.find((m) => m.id === expense.paidBy);

  return (
    <TouchableOpacity
      style={[styles.container, { borderBottomColor: theme.colors.borderLight }]}
      onPress={onPress}
      onLongPress={onLongPress}
      activeOpacity={0.7}
    >
      <Text style={styles.icon}>{expense.categoryIcon}</Text>
      <View style={styles.info}>
        <Text style={[styles.description, { color: theme.colors.textPrimary }]}>
          {expense.description}
        </Text>
        <Text style={[styles.paidBy, { color: theme.colors.textSecondary }]}>
          {t('groupDetail.paidBy')}: {payer?.isMe ? t('groups.me') : payer?.name || '?'}
        </Text>
      </View>
      <Text style={[styles.amount, { color: theme.colors.textPrimary }]}>
        {formatCurrency(expense.amount)}
      </Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
  },
  icon: {
    fontSize: 28,
    marginRight: spacing.md,
  },
  info: {
    flex: 1,
  },
  description: {
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.medium,
  },
  paidBy: {
    fontSize: typography.sizes.sm,
    marginTop: 2,
  },
  amount: {
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.bold,
  },
});
