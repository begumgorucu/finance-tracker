import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { colors } from '../../constants/colors';
import { typography, spacing } from '../../constants/theme';
import { getTheme } from '../../constants/theme';
import { formatCurrency } from '../../utils/formatCurrency';
import useSettingsStore from '../../store/useSettingsStore';
import { t } from '../../i18n';
import MemberAvatar from './MemberAvatar';

export default function SettlementItem({ settlement, members }) {
  const theme = getTheme(useSettingsStore((s) => s.settings.theme));
  const from = members.find((m) => m.id === settlement.fromMemberId);
  const to = members.find((m) => m.id === settlement.toMemberId);

  return (
    <View style={[styles.container, { borderBottomColor: theme.colors.borderLight }]}>
      <View style={styles.flow}>
        <View style={styles.person}>
          <MemberAvatar emoji={from?.emoji || '?'} size="sm" />
          <Text style={[styles.name, { color: theme.colors.textPrimary }]} numberOfLines={1}>
            {from?.isMe ? t('groups.me') : from?.name || '?'}
          </Text>
        </View>
        <Text style={[styles.arrow, { color: colors.success }]}>→</Text>
        <View style={styles.person}>
          <MemberAvatar emoji={to?.emoji || '?'} size="sm" />
          <Text style={[styles.name, { color: theme.colors.textPrimary }]} numberOfLines={1}>
            {to?.isMe ? t('groups.me') : to?.name || '?'}
          </Text>
        </View>
      </View>
      <View style={styles.right}>
        <Text style={[styles.amount, { color: colors.success }]}>
          {formatCurrency(settlement.amount)}
        </Text>
        {settlement.note ? (
          <Text style={[styles.note, { color: theme.colors.textMuted }]} numberOfLines={1}>
            {settlement.note}
          </Text>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
  },
  flow: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  person: {
    alignItems: 'center',
    width: 52,
  },
  name: {
    fontSize: typography.sizes.xs,
    marginTop: 2,
    maxWidth: 52,
    textAlign: 'center',
  },
  arrow: {
    fontSize: 18,
    fontWeight: '700',
    marginHorizontal: spacing.sm,
  },
  right: {
    alignItems: 'flex-end',
  },
  amount: {
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.bold,
  },
  note: {
    fontSize: typography.sizes.xs,
    marginTop: 2,
  },
});
