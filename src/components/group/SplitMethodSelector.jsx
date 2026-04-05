import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { colors } from '../../constants/colors';
import { typography, spacing, radius } from '../../constants/theme';
import { getTheme } from '../../constants/theme';
import { t } from '../../i18n';
import useSettingsStore from '../../store/useSettingsStore';

const methods = [
  { key: 'equal', labelKey: 'sharedExpense.splitEqual', icon: '⚖️' },
  { key: 'exact', labelKey: 'sharedExpense.splitExact', icon: '💰' },
  { key: 'percentage', labelKey: 'sharedExpense.splitPercentage', icon: '📊' },
  { key: 'shares', labelKey: 'sharedExpense.splitShares', icon: '🍕' },
];

export default function SplitMethodSelector({ selected, onSelect }) {
  const theme = getTheme(useSettingsStore((s) => s.settings.theme));

  return (
    <View style={styles.container}>
      <Text style={[styles.label, { color: theme.colors.textSecondary }]}>
        {t('sharedExpense.splitMethod')}
      </Text>
      <View style={styles.row}>
        {methods.map((m) => {
          const isActive = selected === m.key;
          return (
            <TouchableOpacity
              key={m.key}
              style={[
                styles.option,
                {
                  backgroundColor: isActive ? colors.primary : theme.colors.surfaceLight,
                  borderColor: isActive ? colors.primary : theme.colors.border,
                },
              ]}
              onPress={() => onSelect(m.key)}
              activeOpacity={0.7}
            >
              <Text style={styles.optionIcon}>{m.icon}</Text>
              <Text
                style={[
                  styles.optionLabel,
                  { color: isActive ? '#FFF' : theme.colors.textPrimary },
                ]}
              >
                {t(m.labelKey)}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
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
  row: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  option: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.xs,
    borderRadius: radius.md,
    borderWidth: 1,
  },
  optionIcon: {
    fontSize: 18,
    marginBottom: 2,
  },
  optionLabel: {
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.medium,
  },
});
