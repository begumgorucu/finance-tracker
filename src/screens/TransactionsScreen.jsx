import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { colors } from '../constants/colors';
import { typography, spacing, radius } from '../constants/theme';
import { getTheme } from '../constants/theme';
import { t } from '../i18n';
import useFinanceStore from '../store/useFinanceStore';
import useSettingsStore from '../store/useSettingsStore';
import TransactionList from '../components/transaction/TransactionList';

export default function TransactionsScreen({ navigation }) {
  const theme = getTheme(useSettingsStore((s) => s.settings.theme));
  const language = useSettingsStore((s) => s.settings.language);
  const { transactions, loadTransactions, deleteTransaction } = useFinanceStore();
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');

  useFocusEffect(
    useCallback(() => {
      loadTransactions();
    }, [])
  );

  const filtered = transactions
    .filter((tx) => {
      if (filter === 'income') return tx.type === 'income';
      if (filter === 'expense') return tx.type === 'expense';
      return true;
    })
    .filter((tx) => {
      if (!search.trim()) return true;
      const q = search.toLowerCase();
      return (
        tx.category?.toLowerCase().includes(q) ||
        tx.description?.toLowerCase().includes(q)
      );
    })
    .sort((a, b) => new Date(b.date) - new Date(a.date));

  const handleDelete = (transaction) => {
    Alert.alert(
      t('transactions.deleteTitle'),
      `"${transaction.category}" ${t('transactions.deleteMessage')}`,
      [
        { text: t('common.cancel'), style: 'cancel' },
        {
          text: t('common.delete'),
          style: 'destructive',
          onPress: () => deleteTransaction(transaction.id),
        },
      ]
    );
  };

  const filterButtons = [
    { key: 'all', label: t('common.all') },
    { key: 'income', label: t('common.income') },
    { key: 'expense', label: t('common.expense') },
  ];

  const headerComponent = (
    <View>
      {/* Arama */}
      <View style={[styles.searchContainer, { backgroundColor: theme.colors.surfaceLight, borderColor: theme.colors.border }]}>
        <Text style={styles.searchIcon}>🔍</Text>
        <TextInput
          style={[styles.searchInput, { color: theme.colors.textPrimary }]}
          placeholder={t('transactions.searchPlaceholder')}
          placeholderTextColor={theme.colors.textMuted}
          value={search}
          onChangeText={setSearch}
        />
        {search.length > 0 && (
          <TouchableOpacity onPress={() => setSearch('')}>
            <Text style={{ color: theme.colors.textMuted, fontSize: 18 }}>✕</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Filtreler */}
      <View style={styles.filters}>
        {filterButtons.map((btn) => (
          <TouchableOpacity
            key={btn.key}
            style={[
              styles.filterBtn,
              {
                backgroundColor:
                  filter === btn.key ? colors.primary : theme.colors.surfaceLight,
                borderColor:
                  filter === btn.key ? colors.primary : theme.colors.border,
              },
            ]}
            onPress={() => setFilter(btn.key)}
          >
            <Text
              style={[
                styles.filterText,
                {
                  color:
                    filter === btn.key ? '#FFF' : theme.colors.textSecondary,
                },
              ]}
            >
              {btn.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );

  return (
    <View style={[styles.screen, { backgroundColor: theme.colors.background }]}>
      <TransactionList
        transactions={filtered}
        ListHeaderComponent={headerComponent}
        onItemPress={(tx) =>
          navigation.navigate('AddTransaction', { transaction: tx })
        }
        onItemLongPress={handleDelete}
        emptyTitle={t('transactions.emptyTitle')}
        emptyDescription={
          search ? t('transactions.emptySearchDescription') : t('transactions.emptyDescription')
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    margin: spacing.base,
    paddingHorizontal: spacing.md,
    height: 44,
    borderRadius: radius.md,
    borderWidth: 1,
  },
  searchIcon: {
    fontSize: 16,
    marginRight: spacing.sm,
  },
  searchInput: {
    flex: 1,
    fontSize: typography.sizes.base,
    height: '100%',
  },
  filters: {
    flexDirection: 'row',
    paddingHorizontal: spacing.base,
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  filterBtn: {
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.base,
    borderRadius: radius.full,
    borderWidth: 1,
  },
  filterText: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.medium,
  },
});
