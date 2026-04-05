import React from 'react';
import { View, Text, StyleSheet, Dimensions } from 'react-native';
import { typography, spacing, radius } from '../../constants/theme';
import { getTheme } from '../../constants/theme';
import { formatCurrencyShort } from '../../utils/formatCurrency';
import useSettingsStore from '../../store/useSettingsStore';

const screenWidth = Dimensions.get('window').width;

export default function BarChart({ data, barColor, height = 200 }) {
  const theme = getTheme(useSettingsStore((s) => s.settings.theme));
  const maxValue = Math.max(...data.map((d) => d.value), 1);

  return (
    <View style={[styles.container, { height }]}>
      <View style={styles.bars}>
        {data.map((item, index) => {
          const barHeight = (item.value / maxValue) * (height - 50);
          return (
            <View key={index} style={styles.barWrapper}>
              <Text style={[styles.value, { color: theme.colors.textSecondary }]}>
                {formatCurrencyShort(item.value)}
              </Text>
              <View
                style={[
                  styles.bar,
                  {
                    height: Math.max(barHeight, 4),
                    backgroundColor: item.color || barColor || theme.colors.primary,
                  },
                ]}
              />
              <Text
                style={[styles.label, { color: theme.colors.textMuted }]}
                numberOfLines={1}
              >
                {item.label}
              </Text>
            </View>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: spacing.sm,
  },
  bars: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-around',
  },
  barWrapper: {
    alignItems: 'center',
    flex: 1,
    marginHorizontal: 2,
  },
  value: {
    fontSize: typography.sizes.xs,
    marginBottom: spacing.xs,
    fontWeight: typography.weights.medium,
  },
  bar: {
    width: '60%',
    minWidth: 20,
    maxWidth: 40,
    borderTopLeftRadius: radius.sm,
    borderTopRightRadius: radius.sm,
  },
  label: {
    fontSize: typography.sizes.xs,
    marginTop: spacing.xs,
    textAlign: 'center',
  },
});
