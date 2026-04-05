import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  Alert,
  StyleSheet,
} from 'react-native';
import { colors } from '../constants/colors';
import { typography, spacing, radius } from '../constants/theme';
import { getTheme } from '../constants/theme';
import { t } from '../i18n';
import { formatCurrency } from '../utils/formatCurrency';
import useSettingsStore from '../store/useSettingsStore';
import useGroupStore from '../store/useGroupStore';
import Input from '../components/common/Input';
import Button from '../components/common/Button';
import MemberAvatar from '../components/group/MemberAvatar';

export default function SettleUpScreen({ route, navigation }) {
  const { groupId, fromMemberId, toMemberId, amount: suggestedAmount } = route.params;
  const theme = getTheme(useSettingsStore((s) => s.settings.theme));
  const { groups, addSettlement, getSimplifiedDebts } = useGroupStore();
  const group = groups.find((g) => g.id === groupId);

  const [amount, setAmount] = useState(suggestedAmount?.toString() || '');
  const [note, setNote] = useState('');

  if (!group) return null;

  const fromMember = group.members.find((m) => m.id === fromMemberId);
  const toMember = group.members.find((m) => m.id === toMemberId);

  if (!fromMember || !toMember) return null;

  const parsedAmount = parseFloat(amount) || 0;

  // Check if this payment will clear all debts
  const debts = getSimplifiedDebts(groupId);
  const willClearAll =
    debts.length === 1 &&
    debts[0].from.id === fromMemberId &&
    debts[0].to.id === toMemberId &&
    Math.abs(parsedAmount - debts[0].amount) < 0.01;

  const handleSave = async () => {
    if (parsedAmount <= 0) {
      Alert.alert(t('common.error'), t('settleUp.validationError'));
      return;
    }
    try {
      await addSettlement({
        groupId,
        fromMemberId,
        toMemberId,
        amount: parsedAmount,
        note: note.trim(),
        date: new Date().toISOString(),
      });

      // Check if all debts are settled now
      const remainingDebts = useGroupStore.getState().getSimplifiedDebts(groupId);
      if (remainingDebts.length === 0) {
        Alert.alert(
          t('settleUp.celebrationTitle'),
          t('settleUp.celebrationMessage'),
          [{ text: t('groupDetail.greatJob'), onPress: () => navigation.goBack() }]
        );
      } else {
        navigation.goBack();
      }
    } catch {
      Alert.alert(t('common.error'), t('settleUp.saveError'));
    }
  };

  return (
    <View style={[styles.screen, { backgroundColor: theme.colors.background }]}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        {/* Visual flow */}
        <View style={[styles.flowCard, { backgroundColor: theme.colors.surface, borderColor: theme.colors.borderLight }]}>
          <View style={styles.person}>
            <MemberAvatar emoji={fromMember.emoji} size="lg" />
            <Text style={[styles.personName, { color: theme.colors.textPrimary }]}>
              {fromMember.isMe ? t('groups.me') : fromMember.name}
            </Text>
            <Text style={[styles.personRole, { color: theme.colors.textMuted }]}>
              {t('settleUp.from')}
            </Text>
          </View>

          <View style={styles.arrowContainer}>
            <Text style={[styles.arrow, { color: colors.success }]}>→</Text>
          </View>

          <View style={styles.person}>
            <MemberAvatar emoji={toMember.emoji} size="lg" />
            <Text style={[styles.personName, { color: theme.colors.textPrimary }]}>
              {toMember.isMe ? t('groups.me') : toMember.name}
            </Text>
            <Text style={[styles.personRole, { color: theme.colors.textMuted }]}>
              {t('settleUp.to')}
            </Text>
          </View>
        </View>

        {/* Will clear all debts */}
        {willClearAll && (
          <View style={styles.clearAllBanner}>
            <Text style={{ fontSize: 18 }}>🎉</Text>
            <Text style={styles.clearAllText}>{t('settleUp.allCleared')}</Text>
          </View>
        )}

        <Input
          label={t('settleUp.amount')}
          value={amount}
          onChangeText={setAmount}
          keyboardType="decimal-pad"
          prefix="₺"
        />

        <Input
          label={t('settleUp.note')}
          value={note}
          onChangeText={setNote}
          placeholder={t('settleUp.notePlaceholder')}
        />

        <Button
          title={t('common.save')}
          onPress={handleSave}
          style={{ marginTop: spacing.base }}
        />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  content: {
    padding: spacing.base,
  },
  flowCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    borderRadius: radius.xl,
    borderWidth: 1,
    padding: spacing.xl,
    marginBottom: spacing.lg,
  },
  person: {
    alignItems: 'center',
  },
  personName: {
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.semibold,
    marginTop: spacing.sm,
  },
  personRole: {
    fontSize: typography.sizes.xs,
    marginTop: 2,
  },
  arrowContainer: {
    paddingHorizontal: spacing.base,
  },
  arrow: {
    fontSize: 32,
    fontWeight: '700',
  },
  clearAllBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.accent + '18',
    borderRadius: radius.md,
    padding: spacing.md,
    marginBottom: spacing.base,
    gap: spacing.sm,
  },
  clearAllText: {
    color: colors.accent,
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.semibold,
    flex: 1,
  },
});
