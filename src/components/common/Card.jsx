import React from 'react';
import { View, StyleSheet } from 'react-native';
import { spacing, radius, shadows } from '../../constants/theme';
import useSettingsStore from '../../store/useSettingsStore';
import { getTheme } from '../../constants/theme';

export default function Card({ children, style, noPadding = false }) {
  const theme = getTheme(useSettingsStore((s) => s.settings.theme));

  return (
    <View
      style={[
        styles.card,
        shadows.sm,
        {
          backgroundColor: theme.colors.surface,
          borderColor: theme.colors.borderLight,
        },
        !noPadding && { padding: spacing.base },
        style,
      ]}
    >
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: radius.lg,
    borderWidth: 1,
  },
});
