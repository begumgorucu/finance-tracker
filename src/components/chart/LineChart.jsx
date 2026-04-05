import React from 'react';
import { View, Text, StyleSheet, Dimensions } from 'react-native';
import Svg, { Polyline, Circle, Line } from 'react-native-svg';
import { colors } from '../../constants/colors';
import { typography, spacing } from '../../constants/theme';
import { getTheme } from '../../constants/theme';
import { formatCurrencyShort } from '../../utils/formatCurrency';
import { t } from '../../i18n';
import useSettingsStore from '../../store/useSettingsStore';

export default function LineChart({
  incomeData = [],
  expenseData = [],
  labels = [],
  height = 200,
}) {
  const theme = getTheme(useSettingsStore((s) => s.settings.theme));
  const language = useSettingsStore((s) => s.settings.language);
  const width = Dimensions.get('window').width - 64;
  const chartHeight = height - 40;
  const chartWidth = width - 40;

  const allValues = [...incomeData, ...expenseData];
  const maxValue = Math.max(...allValues, 1);
  const padding = 20;

  const getPoints = (data) => {
    if (data.length === 0) return '';
    const stepX = chartWidth / Math.max(data.length - 1, 1);
    return data
      .map((val, i) => {
        const x = padding + i * stepX;
        const y = chartHeight - (val / maxValue) * (chartHeight - 20) + 10;
        return `${x},${y}`;
      })
      .join(' ');
  };

  const getCircles = (data, color) => {
    if (data.length === 0) return null;
    const stepX = chartWidth / Math.max(data.length - 1, 1);
    return data.map((val, i) => {
      const x = padding + i * stepX;
      const y = chartHeight - (val / maxValue) * (chartHeight - 20) + 10;
      return <Circle key={i} cx={x} cy={y} r={4} fill={color} />;
    });
  };

  return (
    <View>
      <Svg width={width} height={height}>
        {/* Grid lines */}
        {[0, 0.25, 0.5, 0.75, 1].map((ratio) => (
          <Line
            key={ratio}
            x1={padding}
            y1={chartHeight - ratio * (chartHeight - 20) + 10}
            x2={width - padding}
            y2={chartHeight - ratio * (chartHeight - 20) + 10}
            stroke={theme.colors.border}
            strokeWidth={0.5}
          />
        ))}

        {/* Income line */}
        {incomeData.length > 1 && (
          <Polyline
            points={getPoints(incomeData)}
            fill="none"
            stroke={colors.accent}
            strokeWidth={2.5}
          />
        )}
        {getCircles(incomeData, colors.accent)}

        {/* Expense line */}
        {expenseData.length > 1 && (
          <Polyline
            points={getPoints(expenseData)}
            fill="none"
            stroke={colors.danger}
            strokeWidth={2.5}
          />
        )}
        {getCircles(expenseData, colors.danger)}
      </Svg>

      {/* X axis labels */}
      <View style={styles.labels}>
        {labels.map((label, i) => (
          <Text
            key={i}
            style={[styles.label, { color: theme.colors.textMuted }]}
          >
            {label}
          </Text>
        ))}
      </View>

      {/* Legend */}
      <View style={styles.legend}>
        <View style={styles.legendItem}>
          <View style={[styles.legendDot, { backgroundColor: colors.accent }]} />
          <Text style={[styles.legendText, { color: theme.colors.textSecondary }]}>
            {t('common.income')}
          </Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.legendDot, { backgroundColor: colors.danger }]} />
          <Text style={[styles.legendText, { color: theme.colors.textSecondary }]}>
            {t('common.expense')}
          </Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  labels: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingHorizontal: spacing.lg,
    marginTop: spacing.xs,
  },
  label: {
    fontSize: typography.sizes.xs,
  },
  legend: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: spacing.lg,
    marginTop: spacing.md,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  legendDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: spacing.xs,
  },
  legendText: {
    fontSize: typography.sizes.sm,
  },
});
