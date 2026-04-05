import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { typography, spacing, radius } from '../../constants/theme';

export default function Badge({ label, color, textColor = '#FFF', size = 'md' }) {
  return (
    <View
      style={[
        styles.badge,
        { backgroundColor: color + '20' },
        size === 'sm' && styles.badgeSm,
      ]}
    >
      <Text
        style={[
          styles.text,
          { color },
          size === 'sm' && styles.textSm,
        ]}
      >
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radius.full,
  },
  badgeSm: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
  },
  text: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.semibold,
  },
  textSm: {
    fontSize: typography.sizes.xs,
  },
});
