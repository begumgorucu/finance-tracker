import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { colors } from '../../constants/colors';
import { typography, spacing, radius } from '../../constants/theme';
import { getTheme } from '../../constants/theme';
import { formatCurrency } from '../../utils/formatCurrency';
import { formatDateShort } from '../../utils/formatDate';
import useSettingsStore from '../../store/useSettingsStore';

export default function TransactionItem({ transaction, onPress, onLongPress }) {
  const theme = getTheme(useSettingsStore((s) => s.settings.theme));
  const isIncome = transaction.type === 'income';

  return (
    <TouchableOpacity
      style={[styles.container, { backgroundColor: theme.colors.surface }]}
      onPress={() => onPress?.(transaction)}
      onLongPress={() => onLongPress?.(transaction)}
      activeOpacity={0.7}
    >
      <View
        style={[
          styles.iconContainer,
          { backgroundColor: (isIncome ? colors.accent : colors.danger) + '15' },
        ]}
      >
        <Text style={styles.icon}>{transaction.categoryIcon || '📋'}</Text>
      </View>
      <View style={styles.details}>
        <Text
          style={[styles.category, { color: theme.colors.textPrimary }]}
          numberOfLines={1}
        >
          {transaction.category}
        </Text>
        {transaction.description ? (
          <Text
            style={[styles.description, { color: theme.colors.textMuted }]}
            numberOfLines={1}
          >
            {transaction.description}
          </Text>
        ) : (
          <Text style={[styles.description, { color: theme.colors.textMuted }]}>
            {formatDateShort(transaction.date)}
          </Text>
        )}
      </View>
      <Text
        style={[
          styles.amount,
          { color: isIncome ? colors.accent : colors.danger },
        ]}
      >
        {isIncome ? '+' : '-'}{formatCurrency(transaction.amount)}
      </Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.base,
  },
  iconContainer: {
    width: 44,
    height: 44,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  icon: {
    fontSize: 22,
  },
  details: {
    flex: 1,
    marginRight: spacing.sm,
  },
  category: {
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.medium,
    marginBottom: 2,
  },
  description: {
    fontSize: typography.sizes.sm,
  },
  amount: {
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.semibold,
  },
});
