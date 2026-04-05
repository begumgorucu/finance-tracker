import React from 'react';
import { View, Text, TextInput, StyleSheet } from 'react-native';
import { colors } from '../../constants/colors';
import { typography, spacing, radius } from '../../constants/theme';
import useSettingsStore from '../../store/useSettingsStore';
import { getTheme } from '../../constants/theme';

export default function Input({
  label,
  value,
  onChangeText,
  placeholder,
  keyboardType = 'default',
  multiline = false,
  error,
  prefix,
  style,
  ...props
}) {
  const theme = getTheme(useSettingsStore((s) => s.settings.theme));

  return (
    <View style={[styles.container, style]}>
      {label && (
        <Text style={[styles.label, { color: theme.colors.textSecondary }]}>
          {label}
        </Text>
      )}
      <View
        style={[
          styles.inputWrapper,
          {
            backgroundColor: theme.colors.surfaceLight,
            borderColor: error ? colors.danger : theme.colors.border,
          },
          multiline && { height: 80, alignItems: 'flex-start' },
        ]}
      >
        {prefix && (
          <Text style={[styles.prefix, { color: theme.colors.textMuted }]}>
            {prefix}
          </Text>
        )}
        <TextInput
          style={[
            styles.input,
            { color: theme.colors.textPrimary },
            multiline && { textAlignVertical: 'top', paddingTop: spacing.md },
          ]}
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={theme.colors.textMuted}
          keyboardType={keyboardType}
          multiline={multiline}
          {...props}
        />
      </View>
      {error && <Text style={styles.error}>{error}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: spacing.base,
  },
  label: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.medium,
    marginBottom: spacing.sm,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: radius.md,
    paddingHorizontal: spacing.base,
    height: 48,
  },
  prefix: {
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.semibold,
    marginRight: spacing.sm,
  },
  input: {
    flex: 1,
    fontSize: typography.sizes.base,
    height: '100%',
  },
  error: {
    color: colors.danger,
    fontSize: typography.sizes.xs,
    marginTop: spacing.xs,
  },
});
