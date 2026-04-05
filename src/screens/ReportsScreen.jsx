import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { parseISO } from 'date-fns';
import { colors } from '../constants/colors';
import { typography, spacing, radius } from '../constants/theme';
import { getTheme } from '../constants/theme';
import { formatCurrency } from '../utils/formatCurrency';
import {
  getMonthlyTrend,
  getTopCategory,
  getDailyAverage,
  getSavingsRate,
  getLargestExpense,
  getCategoryBreakdown,
} from '../utils/calculations';
import { t } from '../i18n';
import useFinanceStore from '../store/useFinanceStore';
import useSettingsStore from '../store/useSettingsStore';
import Card from '../components/common/Card';
import LineChart from '../components/chart/LineChart';
import BarChart from '../components/chart/BarChart';
import EmptyState from '../components/common/EmptyState';

export default function ReportsScreen() {
  const theme = getTheme(useSettingsStore((s) => s.settings.theme));
  const language = useSettingsStore((s) => s.settings.language);
  const { transactions, loadTransactions } = useFinanceStore();
  const [activeTab, setActiveTab] = useState('monthly');

  useFocusEffect(
    useCallback(() => {
      loadTransactions();
    }, [])
  );

  const tabs = [
    { key: 'monthly', label: t('reports.monthlySummary') },
    { key: 'category', label: t('reports.category') },
    { key: 'compare', label: t('reports.comparison') },
  ];

  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth();

  const monthTx = transactions.filter((tx) => {
    const d = parseISO(tx.date);
    return d.getFullYear() === year && d.getMonth() === month;
  });

  const prevMonthTx = transactions.filter((tx) => {
    const d = parseISO(tx.date);
    const pm = month === 0 ? 11 : month - 1;
    const py = month === 0 ? year - 1 : year;
    return d.getFullYear() === py && d.getMonth() === pm;
  });

  const monthIncome = monthTx.filter((tx) => tx.type === 'income').reduce((s, tx) => s + tx.amount, 0);
  const monthExpense = monthTx.filter((tx) => tx.type === 'expense').reduce((s, tx) => s + tx.amount, 0);
  const prevIncome = prevMonthTx.filter((tx) => tx.type === 'income').reduce((s, tx) => s + tx.amount, 0);
  const prevExpense = prevMonthTx.filter((tx) => tx.type === 'expense').reduce((s, tx) => s + tx.amount, 0);

  const trend = getMonthlyTrend(transactions, 6);
  const topCategory = getTopCategory(monthTx);
  const dailyAvg = getDailyAverage(transactions, year, month);
  const savingsRate = getSavingsRate(monthIncome, monthExpense);
  const largestExpense = getLargestExpense(monthTx);
  const categoryBreakdown = getCategoryBreakdown(monthTx, 'expense');

  if (transactions.length === 0) {
    return (
      <View style={[styles.screen, { backgroundColor: theme.colors.background }]}>
        <EmptyState
          icon="📊"
          title={t('reports.emptyTitle')}
          description={t('reports.emptyDescription')}
        />
      </View>
    );
  }

  return (
    <View style={[styles.screen, { backgroundColor: theme.colors.background }]}>
      {/* Sekme Bar */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.tabBar}
        contentContainerStyle={styles.tabBarContent}
      >
        {tabs.map((tab) => (
          <TouchableOpacity
            key={tab.key}
            style={[
              styles.tab,
              {
                backgroundColor:
                  activeTab === tab.key ? colors.primary : theme.colors.surfaceLight,
                borderColor:
                  activeTab === tab.key ? colors.primary : theme.colors.border,
              },
            ]}
            onPress={() => setActiveTab(tab.key)}
          >
            <Text
              style={[
                styles.tabText,
                {
                  color:
                    activeTab === tab.key ? '#FFF' : theme.colors.textSecondary,
                },
              ]}
            >
              {tab.label}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Metrik Kartları */}
        <View style={styles.metricsRow}>
          <Card style={styles.metricCard}>
            <Text style={[styles.metricLabel, { color: theme.colors.textMuted }]}>
              {t('reports.savingsRate')}
            </Text>
            <Text
              style={[
                styles.metricValue,
                { color: savingsRate >= 0 ? colors.success : colors.danger },
              ]}
            >
              %{savingsRate}
            </Text>
          </Card>
          <Card style={styles.metricCard}>
            <Text style={[styles.metricLabel, { color: theme.colors.textMuted }]}>
              {t('reports.dailyAverage')}
            </Text>
            <Text style={[styles.metricValue, { color: theme.colors.textPrimary }]}>
              {formatCurrency(dailyAvg)}
            </Text>
          </Card>
        </View>

        <View style={styles.metricsRow}>
          <Card style={styles.metricCard}>
            <Text style={[styles.metricLabel, { color: theme.colors.textMuted }]}>
              {t('reports.topCategory')}
            </Text>
            <Text style={[styles.metricValue, { color: theme.colors.textPrimary }]} numberOfLines={1}>
              {topCategory.category || '-'}
            </Text>
          </Card>
          <Card style={styles.metricCard}>
            <Text style={[styles.metricLabel, { color: theme.colors.textMuted }]}>
              {t('reports.largestExpense')}
            </Text>
            <Text style={[styles.metricValue, { color: colors.danger }]}>
              {largestExpense ? formatCurrency(largestExpense.amount) : '-'}
            </Text>
          </Card>
        </View>

        {/* Aylık Özet */}
        {activeTab === 'monthly' && (
          <Card style={styles.chartCard}>
            <Text style={[styles.chartTitle, { color: theme.colors.textPrimary }]}>
              {t('reports.incomeExpenseTrend')}
            </Text>
            <LineChart
              incomeData={trend.map((m) => m.income)}
              expenseData={trend.map((m) => m.expense)}
              labels={trend.map((m) => m.label)}
            />
          </Card>
        )}

        {/* Kategori Analizi */}
        {activeTab === 'category' && (
          <Card style={styles.chartCard}>
            <Text style={[styles.chartTitle, { color: theme.colors.textPrimary }]}>
              {t('reports.categoryExpenses')}
            </Text>
            {categoryBreakdown.length > 0 ? (
              <>
                <BarChart
                  data={categoryBreakdown.slice(0, 8).map((c, i) => ({
                    label: c.icon,
                    value: c.amount,
                    color: colors.primary,
                  }))}
                  height={200}
                />
                <View style={styles.categoryList}>
                  {categoryBreakdown.map((c) => (
                    <View key={c.category} style={styles.categoryRow}>
                      <Text style={{ fontSize: 18 }}>{c.icon}</Text>
                      <Text
                        style={[styles.categoryName, { color: theme.colors.textPrimary }]}
                        numberOfLines={1}
                      >
                        {c.category}
                      </Text>
                      <Text style={[styles.categoryAmount, { color: theme.colors.textSecondary }]}>
                        {formatCurrency(c.amount)}
                      </Text>
                      <Text style={[styles.categoryPercent, { color: colors.primary }]}>
                        %{c.percentage}
                      </Text>
                    </View>
                  ))}
                </View>
              </>
            ) : (
              <Text style={[styles.noData, { color: theme.colors.textMuted }]}>
                {t('reports.noExpenseData')}
              </Text>
            )}
          </Card>
        )}

        {/* Karşılaştırma */}
        {activeTab === 'compare' && (
          <Card style={styles.chartCard}>
            <Text style={[styles.chartTitle, { color: theme.colors.textPrimary }]}>
              {t('reports.thisVsLast')}
            </Text>
            <View style={styles.compareRow}>
              <View style={styles.compareItem}>
                <Text style={[styles.compareLabel, { color: theme.colors.textMuted }]}>
                  {t('common.income')}
                </Text>
                <Text style={[styles.compareValue, { color: colors.accent }]}>
                  {formatCurrency(monthIncome)}
                </Text>
                <Text style={[styles.comparePrev, { color: theme.colors.textMuted }]}>
                  {t('reports.lastMonth')}: {formatCurrency(prevIncome)}
                </Text>
                {prevIncome > 0 && (
                  <Text
                    style={[
                      styles.compareChange,
                      {
                        color:
                          monthIncome >= prevIncome ? colors.success : colors.danger,
                      },
                    ]}
                  >
                    {monthIncome >= prevIncome ? '↑' : '↓'}{' '}
                    %{Math.abs(Math.round(((monthIncome - prevIncome) / prevIncome) * 100))}
                  </Text>
                )}
              </View>
              <View
                style={[styles.compareDivider, { backgroundColor: theme.colors.border }]}
              />
              <View style={styles.compareItem}>
                <Text style={[styles.compareLabel, { color: theme.colors.textMuted }]}>
                  {t('common.expense')}
                </Text>
                <Text style={[styles.compareValue, { color: colors.danger }]}>
                  {formatCurrency(monthExpense)}
                </Text>
                <Text style={[styles.comparePrev, { color: theme.colors.textMuted }]}>
                  {t('reports.lastMonth')}: {formatCurrency(prevExpense)}
                </Text>
                {prevExpense > 0 && (
                  <Text
                    style={[
                      styles.compareChange,
                      {
                        color:
                          monthExpense <= prevExpense ? colors.success : colors.danger,
                      },
                    ]}
                  >
                    {monthExpense <= prevExpense ? '↓' : '↑'}{' '}
                    %{Math.abs(Math.round(((monthExpense - prevExpense) / prevExpense) * 100))}
                  </Text>
                )}
              </View>
            </View>

            <BarChart
              data={[
                { label: t('reports.lastMonthIncome'), value: prevIncome, color: colors.accent + '80' },
                { label: t('reports.thisMonthIncome'), value: monthIncome, color: colors.accent },
                { label: t('reports.lastMonthExpense'), value: prevExpense, color: colors.danger + '80' },
                { label: t('reports.thisMonthExpense'), value: monthExpense, color: colors.danger },
              ]}
              height={180}
            />
          </Card>
        )}

        <View style={{ height: 40 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  tabBar: {
    maxHeight: 50,
  },
  tabBarContent: {
    paddingHorizontal: spacing.base,
    paddingVertical: spacing.sm,
    gap: spacing.sm,
  },
  tab: {
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.base,
    borderRadius: radius.full,
    borderWidth: 1,
  },
  tabText: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.medium,
  },
  metricsRow: {
    flexDirection: 'row',
    paddingHorizontal: spacing.base,
    gap: spacing.md,
    marginTop: spacing.md,
  },
  metricCard: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: spacing.md,
  },
  metricLabel: {
    fontSize: typography.sizes.xs,
    marginBottom: spacing.xs,
  },
  metricValue: {
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.bold,
  },
  chartCard: {
    margin: spacing.base,
    marginTop: spacing.lg,
  },
  chartTitle: {
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.bold,
    marginBottom: spacing.base,
  },
  categoryList: {
    marginTop: spacing.lg,
  },
  categoryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.sm,
    gap: spacing.sm,
  },
  categoryName: {
    flex: 1,
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.medium,
  },
  categoryAmount: {
    fontSize: typography.sizes.sm,
  },
  categoryPercent: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.semibold,
    minWidth: 35,
    textAlign: 'right',
  },
  noData: {
    textAlign: 'center',
    paddingVertical: spacing.xl,
    fontSize: typography.sizes.base,
  },
  compareRow: {
    flexDirection: 'row',
    marginBottom: spacing.xl,
  },
  compareItem: {
    flex: 1,
    alignItems: 'center',
  },
  compareDivider: {
    width: 1,
    marginHorizontal: spacing.base,
  },
  compareLabel: {
    fontSize: typography.sizes.sm,
    marginBottom: spacing.xs,
  },
  compareValue: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.bold,
  },
  comparePrev: {
    fontSize: typography.sizes.xs,
    marginTop: spacing.xs,
  },
  compareChange: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.semibold,
    marginTop: spacing.xs,
  },
});
