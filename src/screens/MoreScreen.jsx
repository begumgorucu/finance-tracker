import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { typography, spacing, radius, shadows } from '../constants/theme';
import { getTheme } from '../constants/theme';
import { t } from '../i18n';
import useSettingsStore from '../store/useSettingsStore';
import Card from '../components/common/Card';

const menuItems = [
  { key: 'Savings', icon: '💎', labelKey: 'nav.savings' },
  { key: 'Reports', icon: '📊', labelKey: 'nav.reports' },
  { key: 'Settings', icon: '⚙️', labelKey: 'nav.settings' },
];

export default function MoreScreen({ navigation }) {
  const theme = getTheme(useSettingsStore((s) => s.settings.theme));

  return (
    <View style={[styles.screen, { backgroundColor: theme.colors.background }]}>
      <Card noPadding style={styles.card}>
        {menuItems.map((item, index) => (
          <React.Fragment key={item.key}>
            <TouchableOpacity
              style={styles.row}
              onPress={() => navigation.navigate(item.key)}
              activeOpacity={0.7}
            >
              <Text style={styles.icon}>{item.icon}</Text>
              <Text style={[styles.label, { color: theme.colors.textPrimary }]}>
                {t(item.labelKey)}
              </Text>
              <Text style={[styles.chevron, { color: theme.colors.textMuted }]}>›</Text>
            </TouchableOpacity>
            {index < menuItems.length - 1 && (
              <View style={[styles.divider, { backgroundColor: theme.colors.borderLight }]} />
            )}
          </React.Fragment>
        ))}
      </Card>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    padding: spacing.base,
  },
  card: {
    marginTop: spacing.base,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.base,
    paddingHorizontal: spacing.base,
  },
  icon: {
    fontSize: 24,
    marginRight: spacing.md,
  },
  label: {
    flex: 1,
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.medium,
  },
  chevron: {
    fontSize: 24,
    fontWeight: typography.weights.light,
  },
  divider: {
    height: 1,
    marginLeft: 52,
  },
});
