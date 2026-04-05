import React, { useState, useCallback, useMemo } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Alert,
  StyleSheet,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { colors } from '../constants/colors';
import { typography, spacing, radius, shadows } from '../constants/theme';
import { getTheme } from '../constants/theme';
import { t } from '../i18n';
import { formatCurrency } from '../utils/formatCurrency';
import { getAllCategoryDisplayName } from '../constants/categories';
import useSettingsStore from '../store/useSettingsStore';
import useGroupStore from '../store/useGroupStore';
import BalanceCard from '../components/group/BalanceCard';
import DebtCard from '../components/group/DebtCard';
import ExpenseItem from '../components/group/ExpenseItem';
import SettlementItem from '../components/group/SettlementItem';
import MemberAvatar from '../components/group/MemberAvatar';
import Modal from '../components/common/Modal';

export default function GroupDetailScreen({ route, navigation }) {
  const { groupId } = route.params;
  const theme = getTheme(useSettingsStore((s) => s.settings.theme));
  const {
    groups,
    loadGroups,
    getGroupBalances,
    getSimplifiedDebts,
    getRawDebts,
    getGroupSummary,
    getExpensesByGroup,
    getSettlementsByGroup,
    deleteSharedExpense,
  } = useGroupStore();

  const [filterCategory, setFilterCategory] = useState(null);
  const [filterPerson, setFilterPerson] = useState(null);
  const [debtDetailVisible, setDebtDetailVisible] = useState(false);

  useFocusEffect(
    useCallback(() => {
      loadGroups();
    }, [])
  );

  const group = groups.find((g) => g.id === groupId);
  if (!group) return null;

  const balances = getGroupBalances(groupId);
  const debts = getSimplifiedDebts(groupId);
  const rawDebts = getRawDebts(groupId);
  const summary = getGroupSummary(groupId);
  const expenses = getExpensesByGroup(groupId);
  const settlements = getSettlementsByGroup(groupId);

  // Unique categories from expenses
  const categories = useMemo(() => {
    const cats = [];
    const seen = new Set();
    expenses.forEach((e) => {
      if (!seen.has(e.category)) {
        seen.add(e.category);
        cats.push({ name: e.category, icon: e.categoryIcon });
      }
    });
    return cats;
  }, [expenses]);

  // Filtered expenses
  const filteredExpenses = useMemo(() => {
    let result = expenses;
    if (filterCategory) {
      result = result.filter((e) => e.category === filterCategory);
    }
    if (filterPerson) {
      result = result.filter((e) => e.paidBy === filterPerson);
    }
    return result;
  }, [expenses, filterCategory, filterPerson]);

  const handleDeleteExpense = (expense) => {
    Alert.alert(
      t('groupDetail.deleteExpenseTitle'),
      t('groupDetail.deleteExpenseMessage'),
      [
        { text: t('common.cancel'), style: 'cancel' },
        {
          text: t('common.delete'),
          style: 'destructive',
          onPress: () => deleteSharedExpense(expense.id),
        },
      ]
    );
  };

  const getOptimistMessage = () => {
    if (summary.isSettled) return null;
    if (debts.length === 1) return t('groupDetail.lastStep');
    if (debts.length <= 2) return t('groupDetail.almostDone');
    return null;
  };

  const optimistMessage = getOptimistMessage();
  const hasActiveFilters = filterCategory || filterPerson;

  return (
    <View style={[styles.screen, { backgroundColor: theme.colors.background }]}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        <BalanceCard
          balances={balances}
          totalExpenses={summary.totalExpenses}
          isSettled={summary.isSettled}
        />

        {/* Optimist message */}
        {optimistMessage && (
          <View style={styles.optimistBanner}>
            <Text style={styles.optimistText}>{optimistMessage}</Text>
          </View>
        )}

        {/* Debts */}
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: theme.colors.textSecondary }]}>
            {t('groupDetail.debts')}
          </Text>
          {debts.length > 0 && (
            <TouchableOpacity
              style={[styles.debtDetailBtn, { backgroundColor: colors.primary + '14' }]}
              onPress={() => setDebtDetailVisible(true)}
            >
              <Text style={[styles.debtDetailBtnText, { color: colors.primary }]}>
                {t('groupDetail.debtDetail')}
              </Text>
            </TouchableOpacity>
          )}
        </View>
        {debts.length > 0 ? (
          debts.map((debt, index) => (
            <DebtCard
              key={`${debt.from.id}-${debt.to.id}-${index}`}
              debt={debt}
              onSettleUp={() =>
                navigation.navigate('SettleUp', {
                  groupId,
                  fromMemberId: debt.from.id,
                  toMemberId: debt.to.id,
                  amount: debt.amount,
                })
              }
            />
          ))
        ) : (
          <View style={[styles.emptySection, { backgroundColor: theme.colors.surface, borderColor: theme.colors.borderLight }]}>
            <Text style={{ fontSize: 32 }}>🎉</Text>
            <Text style={[styles.emptyText, { color: theme.colors.textSecondary }]}>
              {expenses.length > 0 ? t('groupDetail.settled') : t('groupDetail.noDebts')}
            </Text>
          </View>
        )}

        {/* Expenses */}
        <Text style={[styles.sectionTitle, { color: theme.colors.textSecondary }]}>
          {t('groupDetail.expenses')} ({expenses.length})
        </Text>

        {/* Filters */}
        {expenses.length > 0 && (
          <View style={styles.filterContainer}>
            {/* Category filters */}
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterRow}>
              <TouchableOpacity
                style={[
                  styles.filterChip,
                  {
                    backgroundColor: !filterCategory ? colors.primary : theme.colors.surfaceLight,
                    borderColor: !filterCategory ? colors.primary : theme.colors.border,
                  },
                ]}
                onPress={() => setFilterCategory(null)}
              >
                <Text style={[styles.filterChipText, { color: !filterCategory ? '#FFF' : theme.colors.textSecondary }]}>
                  {t('groupDetail.filterAll')}
                </Text>
              </TouchableOpacity>
              {categories.map((cat) => {
                const isActive = filterCategory === cat.name;
                return (
                  <TouchableOpacity
                    key={cat.name}
                    style={[
                      styles.filterChip,
                      {
                        backgroundColor: isActive ? colors.primary : theme.colors.surfaceLight,
                        borderColor: isActive ? colors.primary : theme.colors.border,
                      },
                    ]}
                    onPress={() => setFilterCategory(isActive ? null : cat.name)}
                  >
                    <Text style={styles.filterChipIcon}>{cat.icon}</Text>
                    <Text style={[styles.filterChipText, { color: isActive ? '#FFF' : theme.colors.textSecondary }]}>
                      {getAllCategoryDisplayName(cat.name)}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>

            {/* Person filters */}
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterRow}>
              <TouchableOpacity
                style={[
                  styles.filterChip,
                  {
                    backgroundColor: !filterPerson ? colors.primary : theme.colors.surfaceLight,
                    borderColor: !filterPerson ? colors.primary : theme.colors.border,
                  },
                ]}
                onPress={() => setFilterPerson(null)}
              >
                <Text style={[styles.filterChipText, { color: !filterPerson ? '#FFF' : theme.colors.textSecondary }]}>
                  {t('groupDetail.filterAll')}
                </Text>
              </TouchableOpacity>
              {group.members.map((member) => {
                const isActive = filterPerson === member.id;
                return (
                  <TouchableOpacity
                    key={member.id}
                    style={[
                      styles.filterChip,
                      {
                        backgroundColor: isActive ? colors.primary : theme.colors.surfaceLight,
                        borderColor: isActive ? colors.primary : theme.colors.border,
                      },
                    ]}
                    onPress={() => setFilterPerson(isActive ? null : member.id)}
                  >
                    <Text style={styles.filterChipIcon}>{member.emoji}</Text>
                    <Text style={[styles.filterChipText, { color: isActive ? '#FFF' : theme.colors.textSecondary }]}>
                      {member.isMe ? t('groups.me') : member.name}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          </View>
        )}

        {filteredExpenses.length > 0 ? (
          <View style={[styles.listCard, { backgroundColor: theme.colors.surface, borderColor: theme.colors.borderLight }]}>
            {filteredExpenses.map((expense) => (
              <ExpenseItem
                key={expense.id}
                expense={expense}
                members={group.members}
                onLongPress={() => handleDeleteExpense(expense)}
              />
            ))}
          </View>
        ) : (
          <View style={[styles.emptySection, { backgroundColor: theme.colors.surface, borderColor: theme.colors.borderLight }]}>
            <Text style={[styles.emptyText, { color: theme.colors.textMuted }]}>
              {hasActiveFilters
                ? t('transactions.emptySearchDescription')
                : t('groupDetail.noExpenses')}
            </Text>
          </View>
        )}

        {/* Settlements */}
        {settlements.length > 0 && (
          <>
            <Text style={[styles.sectionTitle, { color: theme.colors.textSecondary }]}>
              {t('groupDetail.settlements')} ({settlements.length})
            </Text>
            <View style={[styles.listCard, { backgroundColor: theme.colors.surface, borderColor: theme.colors.borderLight }]}>
              {settlements.map((s) => (
                <SettlementItem key={s.id} settlement={s} members={group.members} />
              ))}
            </View>
          </>
        )}

        <View style={{ height: 100 }} />
      </ScrollView>

      <TouchableOpacity
        style={[styles.fab, shadows.lg]}
        onPress={() => navigation.navigate('AddSharedExpense', { groupId })}
        activeOpacity={0.8}
      >
        <Text style={styles.fabText}>+</Text>
      </TouchableOpacity>

      {/* Debt Detail Modal */}
      <Modal
        visible={debtDetailVisible}
        onClose={() => setDebtDetailVisible(false)}
        title={t('groupDetail.debtDetailTitle')}
      >
        <Text style={[styles.debtDetailDesc, { color: theme.colors.textMuted }]}>
          {t('groupDetail.debtDetailDesc')}
        </Text>
        <ScrollView showsVerticalScrollIndicator={false} style={styles.debtDetailScroll}>
          {rawDebts.length > 0 ? (
            rawDebts.map((rd, index) => (
              <View
                key={`${rd.expenseId}-${rd.from.id}-${index}`}
                style={[styles.rawDebtRow, { borderBottomColor: theme.colors.borderLight }]}
              >
                <View style={styles.rawDebtLeft}>
                  <View style={styles.rawDebtFlow}>
                    <MemberAvatar emoji={rd.from.emoji} size="sm" />
                    <Text style={[styles.rawDebtArrow, { color: colors.danger }]}>→</Text>
                    <MemberAvatar emoji={rd.to.emoji} size="sm" />
                  </View>
                  <View style={styles.rawDebtNames}>
                    <Text style={[styles.rawDebtName, { color: theme.colors.textPrimary }]}>
                      {rd.from.isMe ? t('groups.me') : rd.from.name}
                    </Text>
                    <Text style={[styles.rawDebtArrowSmall, { color: theme.colors.textMuted }]}>→</Text>
                    <Text style={[styles.rawDebtName, { color: theme.colors.textPrimary }]}>
                      {rd.to.isMe ? t('groups.me') : rd.to.name}
                    </Text>
                  </View>
                </View>
                <View style={styles.rawDebtRight}>
                  <Text style={[styles.rawDebtAmount, { color: colors.danger }]}>
                    {formatCurrency(rd.amount)}
                  </Text>
                  <Text style={[styles.rawDebtExpense, { color: theme.colors.textMuted }]} numberOfLines={1}>
                    {rd.expenseCategoryIcon} {rd.expenseDescription}
                  </Text>
                </View>
              </View>
            ))
          ) : (
            <View style={styles.emptySection}>
              <Text style={[styles.emptyText, { color: theme.colors.textMuted }]}>
                {t('groupDetail.noRawDebts')}
              </Text>
            </View>
          )}
        </ScrollView>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  content: {
    padding: spacing.base,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: spacing.lg,
    marginBottom: spacing.md,
  },
  sectionTitle: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.semibold,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginTop: spacing.lg,
    marginBottom: spacing.md,
  },
  listCard: {
    borderRadius: radius.lg,
    borderWidth: 1,
    paddingHorizontal: spacing.base,
  },
  emptySection: {
    borderRadius: radius.lg,
    borderWidth: 1,
    padding: spacing.xl,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: typography.sizes.base,
    marginTop: spacing.sm,
  },
  optimistBanner: {
    backgroundColor: colors.accent + '18',
    borderRadius: radius.md,
    padding: spacing.md,
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  optimistText: {
    color: colors.accent,
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.semibold,
  },
  fab: {
    position: 'absolute',
    right: spacing.lg,
    bottom: spacing.xl,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fabText: {
    color: '#FFF',
    fontSize: 28,
    fontWeight: '300',
    marginTop: -2,
  },

  // Filters
  filterContainer: {
    marginBottom: spacing.md,
    gap: spacing.sm,
  },
  filterRow: {
    flexDirection: 'row',
  },
  filterChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.full,
    borderWidth: 1,
    marginRight: spacing.sm,
  },
  filterChipIcon: {
    fontSize: 14,
    marginRight: 4,
  },
  filterChipText: {
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.medium,
  },

  // Debt Detail button
  debtDetailBtn: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.sm,
  },
  debtDetailBtnText: {
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.semibold,
  },

  // Debt Detail Modal
  debtDetailDesc: {
    fontSize: typography.sizes.sm,
    marginBottom: spacing.base,
  },
  debtDetailScroll: {
    maxHeight: 400,
  },
  rawDebtRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
  },
  rawDebtLeft: {
    flex: 1,
  },
  rawDebtFlow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  rawDebtNames: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: spacing.xs,
    gap: 4,
  },
  rawDebtName: {
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.medium,
  },
  rawDebtArrow: {
    fontSize: 14,
    fontWeight: '700',
  },
  rawDebtArrowSmall: {
    fontSize: 10,
  },
  rawDebtRight: {
    alignItems: 'flex-end',
    marginLeft: spacing.md,
  },
  rawDebtAmount: {
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.bold,
  },
  rawDebtExpense: {
    fontSize: typography.sizes.xs,
    marginTop: 2,
    maxWidth: 120,
  },
});
