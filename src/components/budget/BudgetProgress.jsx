import React from 'react';
import { View, StyleSheet } from 'react-native';
import { radius, spacing } from '../../constants/theme';
import { getTheme } from '../../constants/theme';
import useSettingsStore from '../../store/useSettingsStore';

export default function BudgetProgress({ percentage, color, height = 10 }) {
  const theme = getTheme(useSettingsStore((s) => s.settings.theme));
  const clampedPercentage = Math.min(percentage, 100);

  return (
    <View
      style={[
        styles.track,
        {
          height,
          backgroundColor: theme.colors.surfaceLight,
        },
      ]}
    >
      <View
        style={[
          styles.fill,
          {
            width: `${clampedPercentage}%`,
            height,
            backgroundColor: color,
          },
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    borderRadius: radius.full,
    overflow: 'hidden',
  },
  fill: {
    borderRadius: radius.full,
  },
});
