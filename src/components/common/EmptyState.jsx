import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { typography, spacing } from '../../constants/theme';
import useSettingsStore from '../../store/useSettingsStore';
import { getTheme } from '../../constants/theme';
import Button from './Button';

export default function EmptyState({ icon, title, description, buttonTitle, onButtonPress }) {
  const theme = getTheme(useSettingsStore((s) => s.settings.theme));

  return (
    <View style={styles.container}>
      <Text style={styles.icon}>{icon}</Text>
      <Text style={[styles.title, { color: theme.colors.textPrimary }]}>
        {title}
      </Text>
      {description && (
        <Text style={[styles.description, { color: theme.colors.textSecondary }]}>
          {description}
        </Text>
      )}
      {buttonTitle && onButtonPress && (
        <Button
          title={buttonTitle}
          onPress={onButtonPress}
          style={{ marginTop: spacing.lg }}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.xxxl,
    paddingHorizontal: spacing.xl,
  },
  icon: {
    fontSize: 64,
    marginBottom: spacing.base,
  },
  title: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.semibold,
    textAlign: 'center',
    marginBottom: spacing.sm,
  },
  description: {
    fontSize: typography.sizes.base,
    textAlign: 'center',
    lineHeight: 22,
  },
});
