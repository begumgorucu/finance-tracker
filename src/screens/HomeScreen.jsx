import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  RefreshControl,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useFocusEffect } from '@react-navigation/native';
import { colors } from '../constants/colors';
import { typography, spacing, radius, shadows } from '../constants/theme';
import { getTheme } from '../constants/theme';
import { formatCurrency } from '../utils/formatCurrency';
import { formatMonthYear } from '../utils/formatDate';
import { t } from '../i18n';
import useFinanceStore from '../store/useFinanceStore';
import useSettingsStore from '../store/useSettingsStore';
import Card from '../components/common/Card';
import DonutChart from '../components/chart/DonutChart';
import TransactionItem from '../components/transaction/TransactionItem';
import EmptyState from '../components/common/EmptyState';

export default function HomeScreen({ navigation }) {
  const theme = getTheme(useSettingsStore((s) => s.settings.theme));
  const language = useSettingsStore((s) => s.settings.language);
  const {
    transactions,
    loadTransactions,
    getTransactionsByMonth,
    getTotalIncome,
    getTotalExpense,
    getNetBalance,
    getCategoryBreakdown,
  } = useFinanceStore();

  const [refreshing, setRefreshing] = useState(false);
  const now = new Date();
  const [selectedYear, setSelectedYear] = useState(now.getFullYear());
  const [selectedMonth, setSelectedMonth] = useState(now.getMonth());

  useFocusEffect(
    useCallback(() => {
      loadTransactions();
    }, [])
  );

  const onRefresh = async () => {
    setRefreshing(true);
    await loadTransactions();
    setRefreshing(false);
  };

  const income = getTotalIncome(selectedYear, selectedMonth);
  const expense = getTotalExpense(selectedYear, selectedMonth);
  const netBalance = getNetBalance(selectedYear, selectedMonth);
  const categoryBreakdown = getCategoryBreakdown(selectedYear, selectedMonth);
  const monthTransactions = getTransactionsByMonth(selectedYear, selectedMonth)
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .slice(0, 5);

  const isNegative = netBalance < 0;
  const gradientColors = isNegative
    ? ['#E74C3C', '#C0392B']
    : ['#2C5F8A', '#00C896'];

  const changeMonth = (direction) => {
    let newMonth = selectedMonth + direction;
    let newYear = selectedYear;
    if (newMonth > 11) { newMonth = 0; newYear++; }
    if (newMonth < 0) { newMonth = 11; newYear--; }
    setSelectedMonth(newMonth);
    setSelectedYear(newYear);
  };

  return (
    <View style={[styles.screen, { backgroundColor: theme.colors.background }]}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {/* Ay Seçici */}
        <View style={styles.monthSelector}>
          <TouchableOpacity onPress={() => changeMonth(-1)}>
            <Text style={[styles.arrow, { color: theme.colors.textPrimary }]}>‹</Text>
          </TouchableOpacity>
          <Text style={[styles.monthTitle, { color: theme.colors.textPrimary }]}>
            {formatMonthYear(new Date(selectedYear, selectedMonth))}
          </Text>
          <TouchableOpacity onPress={() => changeMonth(1)}>
            <Text style={[styles.arrow, { color: theme.colors.textPrimary }]}>›</Text>
          </TouchableOpacity>
        </View>

        {/* Bakiye Kartı */}
        <LinearGradient
          colors={gradientColors}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.balanceCard}
        >
          <Text style={styles.balanceLabel}>{t('home.netBalance')}</Text>
          <Text style={styles.balanceAmount}>{formatCurrency(netBalance)}</Text>
          <View style={styles.balanceRow}>
            <View style={styles.balanceItem}>
              <Text style={styles.balanceItemLabel}>{t('common.income')}</Text>
              <Text style={styles.balanceItemAmount}>
                ↑ {formatCurrency(income)}
              </Text>
            </View>
            <View style={[styles.balanceDivider]} />
            <View style={styles.balanceItem}>
              <Text style={styles.balanceItemLabel}>{t('common.expense')}</Text>
              <Text style={styles.balanceItemAmount}>
                ↓ {formatCurrency(expense)}
              </Text>
            </View>
          </View>
        </LinearGradient>

        {/* Harcama Dağılımı */}
        {categoryBreakdown.length > 0 && (
          <Card style={styles.section}>
            <Text style={[styles.sectionTitle, { color: theme.colors.textPrimary }]}>
              {t('home.expenseBreakdown')}
            </Text>
            <DonutChart data={categoryBreakdown} totalAmount={expense} />
          </Card>
        )}

        {/* Son İşlemler */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: theme.colors.textPrimary }]}>
              {t('home.recentTransactions')}
            </Text>
            {monthTransactions.length > 0 && (
              <TouchableOpacity
                onPress={() => navigation.navigate('Transactions')}
              >
                <Text style={[styles.seeAll, { color: colors.primary }]}>
                  {t('home.seeAll')}
                </Text>
              </TouchableOpacity>
            )}
          </View>
          {monthTransactions.length > 0 ? (
            <Card noPadding>
              {monthTransactions.map((tx) => (
                <TransactionItem
                  key={tx.id}
                  transaction={tx}
                  onPress={() =>
                    navigation.navigate('AddTransaction', { transaction: tx })
                  }
                />
              ))}
            </Card>
          ) : (
            <EmptyState
              icon="📋"
              title={t('home.emptyTitle')}
              description={t('home.emptyDescription')}
            />
          )}
        </View>

        <View style={{ height: 100 }} />
      </ScrollView>

      {/* FAB */}
      <TouchableOpacity
        style={styles.fab}
        onPress={() => navigation.navigate('AddTransaction')}
        activeOpacity={0.8}
      >
        <LinearGradient
          colors={[colors.primary, colors.primaryLight]}
          style={styles.fabGradient}
        >
          <Text style={styles.fabText}>+</Text>
        </LinearGradient>
      </TouchableOpacity>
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
  balanceCard: {
    marginHorizontal: spacing.base,
    borderRadius: radius.xl,
    padding: spacing.xl,
    ...shadows.lg,
  },
  balanceLabel: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.medium,
  },
  balanceAmount: {
    color: '#FFF',
    fontSize: typography.sizes.hero,
    fontWeight: typography.weights.heavy,
    marginVertical: spacing.sm,
  },
  balanceRow: {
    flexDirection: 'row',
    marginTop: spacing.md,
  },
  balanceItem: {
    flex: 1,
  },
  balanceItemLabel: {
    color: 'rgba(255,255,255,0.7)',
    fontSize: typography.sizes.sm,
    marginBottom: spacing.xs,
  },
  balanceItemAmount: {
    color: '#FFF',
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.semibold,
  },
  balanceDivider: {
    width: 1,
    backgroundColor: 'rgba(255,255,255,0.3)',
    marginHorizontal: spacing.base,
  },
  section: {
    marginTop: spacing.xl,
    marginHorizontal: spacing.base,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  sectionTitle: {
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.bold,
    marginBottom: spacing.md,
  },
  seeAll: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.medium,
    marginBottom: spacing.md,
  },
  fab: {
    position: 'absolute',
    right: spacing.xl,
    bottom: spacing.xl,
    ...shadows.lg,
  },
  fabGradient: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fabText: {
    color: '#FFF',
    fontSize: 30,
    fontWeight: typography.weights.regular,
    marginTop: -2,
  },
});
