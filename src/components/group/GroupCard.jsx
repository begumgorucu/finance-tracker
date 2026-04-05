import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { colors } from '../../constants/colors';
import { typography, spacing, radius, shadows } from '../../constants/theme';
import { getTheme } from '../../constants/theme';
import { t } from '../../i18n';
import { formatCurrency } from '../../utils/formatCurrency';
import useSettingsStore from '../../store/useSettingsStore';
import useGroupStore from '../../store/useGroupStore';
import MemberAvatar from './MemberAvatar';

export default function GroupCard({ group, onPress }) {
  const theme = getTheme(useSettingsStore((s) => s.settings.theme));
  const summary = useGroupStore.getState().getGroupSummary(group.id);

  return (
    <TouchableOpacity
      style={[
        styles.card,
        shadows.sm,
        {
          backgroundColor: theme.colors.surface,
          borderColor: summary.isSettled ? colors.success : theme.colors.borderLight,
          borderLeftColor: summary.isSettled ? colors.success : group.color,
        },
      ]}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <View style={styles.topRow}>
        <Text style={styles.icon}>{group.icon}</Text>
        <View style={styles.info}>
          <Text style={[styles.name, { color: theme.colors.textPrimary }]}>
            {group.name}
          </Text>
          <Text style={[styles.meta, { color: theme.colors.textSecondary }]}>
            {group.members.length} {t('groups.members').toLowerCase()} · {summary.expenseCount} {t('groups.expenses')}
          </Text>
        </View>
      </View>

      <View style={styles.bottomRow}>
        <View style={styles.avatarRow}>
          {group.members.slice(0, 4).map((m) => (
            <MemberAvatar key={m.id} emoji={m.emoji} size="sm" style={styles.avatar} />
          ))}
          {group.members.length > 4 && (
            <Text style={[styles.moreMembers, { color: theme.colors.textMuted }]}>
              +{group.members.length - 4}
            </Text>
          )}
        </View>

        {summary.isSettled ? (
          <View style={styles.settledBadge}>
            <Text style={styles.settledText}>{t('groups.allSettled')}</Text>
          </View>
        ) : summary.totalUnpaid > 0 ? (
          <Text style={[styles.unpaid, { color: colors.danger }]}>
            {formatCurrency(summary.totalUnpaid)} {t('groups.unpaidAmount')}
          </Text>
        ) : null}
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: radius.lg,
    borderWidth: 1,
    borderLeftWidth: 4,
    padding: spacing.base,
    marginBottom: spacing.md,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  icon: {
    fontSize: 32,
    marginRight: spacing.md,
  },
  info: {
    flex: 1,
  },
  name: {
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.semibold,
  },
  meta: {
    fontSize: typography.sizes.sm,
    marginTop: 2,
  },
  bottomRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  avatarRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatar: {
    marginRight: -6,
  },
  moreMembers: {
    fontSize: typography.sizes.xs,
    marginLeft: spacing.sm,
  },
  unpaid: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.semibold,
  },
  settledBadge: {
    backgroundColor: colors.success + '18',
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: radius.sm,
  },
  settledText: {
    color: colors.success,
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.semibold,
  },
});
