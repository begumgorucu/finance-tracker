import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { colors } from '../../constants/colors';
import { typography, spacing, radius } from '../../constants/theme';
import { t } from '../../i18n';
import { formatCurrency } from '../../utils/formatCurrency';
import MemberAvatar from './MemberAvatar';

export default function BalanceCard({ balances, totalExpenses, isSettled }) {
  const gradientColors = isSettled
    ? ['#27AE60', '#2ECC71']
    : ['#2C5F8A', '#4A9ECF'];

  return (
    <LinearGradient colors={gradientColors} style={styles.card} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}>
      <Text style={styles.label}>{t('groupDetail.totalExpenses')}</Text>
      <Text style={styles.amount}>{formatCurrency(totalExpenses)}</Text>

      {isSettled && (
        <View style={styles.settledBanner}>
          <Text style={styles.settledEmoji}>🎉</Text>
          <Text style={styles.settledText}>{t('groupDetail.settled')}</Text>
        </View>
      )}

      <View style={styles.balancesRow}>
        {balances.map(({ member, balance }) => (
          <View key={member.id} style={styles.balanceItem}>
            <MemberAvatar emoji={member.emoji} size="sm" style={styles.avatar} />
            <Text style={styles.memberName} numberOfLines={1}>
              {member.isMe ? t('groups.me') : member.name}
            </Text>
            <Text
              style={[
                styles.balanceAmount,
                {
                  color:
                    balance > 0.01
                      ? '#A8FFD0'
                      : balance < -0.01
                      ? '#FFB3B3'
                      : '#FFFFFF99',
                },
              ]}
            >
              {balance > 0 ? '+' : ''}
              {formatCurrency(balance)}
            </Text>
          </View>
        ))}
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: radius.xl,
    padding: spacing.lg,
    marginBottom: spacing.base,
  },
  label: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.medium,
  },
  amount: {
    color: '#FFFFFF',
    fontSize: typography.sizes.xxl,
    fontWeight: typography.weights.heavy,
    marginTop: spacing.xs,
  },
  settledBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: radius.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    marginTop: spacing.md,
    alignSelf: 'flex-start',
  },
  settledEmoji: {
    fontSize: 16,
    marginRight: spacing.xs,
  },
  settledText: {
    color: '#FFFFFF',
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.semibold,
  },
  balancesRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: spacing.base,
    gap: spacing.md,
  },
  balanceItem: {
    alignItems: 'center',
    minWidth: 64,
  },
  avatar: {
    backgroundColor: 'rgba(255,255,255,0.2)',
  },
  memberName: {
    color: 'rgba(255,255,255,0.9)',
    fontSize: typography.sizes.xs,
    marginTop: spacing.xs,
    maxWidth: 64,
    textAlign: 'center',
  },
  balanceAmount: {
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.bold,
    marginTop: 2,
  },
});
