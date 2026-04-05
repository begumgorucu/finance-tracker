import React from 'react';
import { View, Text, FlatList, StyleSheet } from 'react-native';
import { parseISO, format } from 'date-fns';
import { tr } from 'date-fns/locale';
import { typography, spacing } from '../../constants/theme';
import { getTheme } from '../../constants/theme';
import useSettingsStore from '../../store/useSettingsStore';
import TransactionItem from './TransactionItem';
import EmptyState from '../common/EmptyState';

function groupTransactionsByDate(transactions) {
  const groups = {};
  transactions.forEach((tx) => {
    const dateKey = format(parseISO(tx.date), 'yyyy-MM-dd');
    if (!groups[dateKey]) {
      groups[dateKey] = { date: tx.date, transactions: [] };
    }
    groups[dateKey].transactions.push(tx);
  });
  return Object.values(groups).sort(
    (a, b) => new Date(b.date) - new Date(a.date)
  );
}

export default function TransactionList({
  transactions,
  onItemPress,
  onItemLongPress,
  ListHeaderComponent,
  emptyTitle = 'Henüz işlem yok',
  emptyDescription = 'İlk işleminizi ekleyerek başlayın',
  emptyIcon = '📋',
}) {
  const theme = getTheme(useSettingsStore((s) => s.settings.theme));
  const grouped = groupTransactionsByDate(transactions);

  if (transactions.length === 0) {
    return (
      <View>
        {ListHeaderComponent}
        <EmptyState
          icon={emptyIcon}
          title={emptyTitle}
          description={emptyDescription}
        />
      </View>
    );
  }

  return (
    <FlatList
      data={grouped}
      keyExtractor={(item) => item.date}
      ListHeaderComponent={ListHeaderComponent}
      showsVerticalScrollIndicator={false}
      renderItem={({ item: group }) => (
        <View style={styles.group}>
          <Text style={[styles.dateHeader, { color: theme.colors.textSecondary }]}>
            {format(parseISO(group.date), 'd MMMM yyyy, EEEE', { locale: tr })}
          </Text>
          {group.transactions.map((tx) => (
            <TransactionItem
              key={tx.id}
              transaction={tx}
              onPress={onItemPress}
              onLongPress={onItemLongPress}
            />
          ))}
        </View>
      )}
    />
  );
}

const styles = StyleSheet.create({
  group: {
    marginBottom: spacing.sm,
  },
  dateHeader: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.medium,
    paddingHorizontal: spacing.base,
    paddingVertical: spacing.sm,
  },
});
