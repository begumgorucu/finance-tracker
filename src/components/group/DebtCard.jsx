import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { colors } from '../../constants/colors';
import { typography, spacing, radius, shadows } from '../../constants/theme';
import { getTheme } from '../../constants/theme';
import { t } from '../../i18n';
import { formatCurrency } from '../../utils/formatCurrency';
import useSettingsStore from '../../store/useSettingsStore';
import MemberAvatar from './MemberAvatar';
import Button from '../common/Button';

export default function DebtCard({ debt, onSettleUp }) {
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
      ]}
    >
      <View style={styles.flow}>
        <View style={styles.person}>
          <MemberAvatar emoji={debt.from.emoji} size="md" />
          <Text style={[styles.name, { color: theme.colors.textPrimary }]} numberOfLines={1}>
            {debt.from.isMe ? t('groups.me') : debt.from.name}
          </Text>
        </View>

        <View style={styles.arrowSection}>
          <Text style={[styles.amount, { color: colors.danger }]}>
            {formatCurrency(debt.amount)}
          </Text>
          <Text style={[styles.owes, { color: theme.colors.textMuted }]}>
            {t('groupDetail.owes')} →
          </Text>
        </View>

        <View style={styles.person}>
          <MemberAvatar emoji={debt.to.emoji} size="md" />
          <Text style={[styles.name, { color: theme.colors.textPrimary }]} numberOfLines={1}>
            {debt.to.isMe ? t('groups.me') : debt.to.name}
          </Text>
        </View>
      </View>

      <Button
        title={t('groupDetail.markAsPaid')}
        onPress={onSettleUp}
        variant="accent"
        size="sm"
        style={styles.button}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: radius.lg,
    borderWidth: 1,
    padding: spacing.base,
    marginBottom: spacing.md,
  },
  flow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.md,
  },
  person: {
    alignItems: 'center',
    width: 70,
  },
  name: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.medium,
    marginTop: spacing.xs,
    textAlign: 'center',
    maxWidth: 70,
  },
  arrowSection: {
    alignItems: 'center',
    flex: 1,
  },
  amount: {
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.bold,
  },
  owes: {
    fontSize: typography.sizes.xs,
    marginTop: 2,
  },
  button: {
    alignSelf: 'stretch',
  },
});
