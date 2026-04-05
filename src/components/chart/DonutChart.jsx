import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Svg, { Circle, G } from 'react-native-svg';
import { typography, spacing } from '../../constants/theme';
import { getTheme } from '../../constants/theme';
import { categoryColors } from '../../constants/colors';
import { formatCurrency } from '../../utils/formatCurrency';
import { t } from '../../i18n';
import useSettingsStore from '../../store/useSettingsStore';

export default function DonutChart({ data, totalAmount, size = 180 }) {
  const theme = getTheme(useSettingsStore((s) => s.settings.theme));
  const language = useSettingsStore((s) => s.settings.language);
  const strokeWidth = 24;
  const r = (size - strokeWidth) / 2;
  const cx = size / 2;
  const cy = size / 2;
  const circumference = 2 * Math.PI * r;

  let cumulativePercent = 0;

  if (!data || data.length === 0) {
    return (
      <View style={[styles.container, { width: size, height: size }]}>
        <Svg width={size} height={size}>
          <Circle
            cx={cx}
            cy={cy}
            r={r}
            stroke={theme.colors.border}
            strokeWidth={strokeWidth}
            fill="none"
          />
        </Svg>
        <View style={styles.centerLabel}>
          <Text style={[styles.totalLabel, { color: theme.colors.textMuted }]}>
            {t('common.total')}
          </Text>
          <Text style={[styles.totalAmount, { color: theme.colors.textPrimary }]}>
            ₺0
          </Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.wrapper}>
      <View style={[styles.container, { width: size, height: size }]}>
        <Svg width={size} height={size}>
          <G rotation="-90" origin={`${cx}, ${cy}`}>
            {data.map((item, index) => {
              const percent = item.percentage / 100;
              const dashLength = circumference * percent;
              const dashGap = circumference - dashLength;
              const offset = circumference * cumulativePercent;
              cumulativePercent += percent;

              return (
                <Circle
                  key={item.category}
                  cx={cx}
                  cy={cy}
                  r={r}
                  stroke={categoryColors[index % categoryColors.length]}
                  strokeWidth={strokeWidth}
                  strokeDasharray={`${dashLength} ${dashGap}`}
                  strokeDashoffset={-offset}
                  strokeLinecap="round"
                  fill="none"
                />
              );
            })}
          </G>
        </Svg>
        <View style={styles.centerLabel}>
          <Text style={[styles.totalLabel, { color: theme.colors.textMuted }]}>
            {t('common.total')}
          </Text>
          <Text style={[styles.totalAmount, { color: theme.colors.textPrimary }]}>
            {formatCurrency(totalAmount)}
          </Text>
        </View>
      </View>
      <View style={styles.legend}>
        {data.slice(0, 5).map((item, index) => (
          <View key={item.category} style={styles.legendItem}>
            <View
              style={[
                styles.legendDot,
                { backgroundColor: categoryColors[index % categoryColors.length] },
              ]}
            />
            <Text
              style={[styles.legendText, { color: theme.colors.textSecondary }]}
              numberOfLines={1}
            >
              {item.icon} {item.category}
            </Text>
            <Text style={[styles.legendPercent, { color: theme.colors.textPrimary }]}>
              %{item.percentage}
            </Text>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    alignItems: 'center',
  },
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  centerLabel: {
    position: 'absolute',
    alignItems: 'center',
  },
  totalLabel: {
    fontSize: typography.sizes.sm,
  },
  totalAmount: {
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.bold,
  },
  legend: {
    marginTop: spacing.base,
    width: '100%',
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  legendDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginRight: spacing.sm,
  },
  legendText: {
    flex: 1,
    fontSize: typography.sizes.sm,
  },
  legendPercent: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.semibold,
  },
});
