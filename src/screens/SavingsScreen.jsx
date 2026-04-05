import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Alert,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { colors } from '../constants/colors';
import { typography, spacing, radius, shadows } from '../constants/theme';
import { getTheme } from '../constants/theme';
import { formatCurrency } from '../utils/formatCurrency';
import { getDaysRemaining } from '../utils/formatDate';
import { t } from '../i18n';
import useSavingsStore from '../store/useSavingsStore';
import useSettingsStore from '../store/useSettingsStore';
import Card from '../components/common/Card';
import Modal from '../components/common/Modal';
import Input from '../components/common/Input';
import Button from '../components/common/Button';
import BudgetProgress from '../components/budget/BudgetProgress';
import EmptyState from '../components/common/EmptyState';

const goalIcons = ['✈️', '🏠', '🚗', '💻', '📱', '🎓', '💍', '🛡️', '🎯', '💰'];
const goalColors = ['#4ECDC4', '#FF6B6B', '#45B7D1', '#96CEB4', '#FFEAA7', '#DDA0DD', '#F7DC6F'];

export default function SavingsScreen() {
  const theme = getTheme(useSettingsStore((s) => s.settings.theme));
  const language = useSettingsStore((s) => s.settings.language);
  const { goals, loadGoals, addGoal, deleteGoal, addContribution, getTotalSavings } =
    useSavingsStore();

  const [addGoalModal, setAddGoalModal] = useState(false);
  const [contributeModal, setContributeModal] = useState(null);
  const [goalName, setGoalName] = useState('');
  const [goalTarget, setGoalTarget] = useState('');
  const [goalDeadline, setGoalDeadline] = useState('');
  const [goalIcon, setGoalIcon] = useState('🎯');
  const [goalColor, setGoalColor] = useState('#4ECDC4');
  const [contributeAmount, setContributeAmount] = useState('');
  const [contributeNote, setContributeNote] = useState('');

  useFocusEffect(
    useCallback(() => {
      loadGoals();
    }, [])
  );

  const totalSavings = getTotalSavings();

  const handleAddGoal = async () => {
    if (!goalName.trim() || !goalTarget || parseFloat(goalTarget) <= 0) {
      Alert.alert(t('common.error'), t('savings.validationError'));
      return;
    }
    await addGoal({
      name: goalName.trim(),
      targetAmount: parseFloat(goalTarget),
      deadline: goalDeadline || null,
      icon: goalIcon,
      color: goalColor,
    });
    setAddGoalModal(false);
    resetGoalForm();
  };

  const resetGoalForm = () => {
    setGoalName('');
    setGoalTarget('');
    setGoalDeadline('');
    setGoalIcon('🎯');
    setGoalColor('#4ECDC4');
  };

  const handleContribute = async () => {
    if (!contributeAmount || parseFloat(contributeAmount) <= 0) {
      Alert.alert(t('common.error'), t('savings.amountError'));
      return;
    }
    await addContribution(contributeModal.id, parseFloat(contributeAmount), contributeNote);
    setContributeModal(null);
    setContributeAmount('');
    setContributeNote('');
  };

  const handleDeleteGoal = (goal) => {
    Alert.alert(
      t('savings.deleteTitle'),
      `"${goal.name}" ${t('savings.deleteMessage')}`,
      [
        { text: t('common.cancel'), style: 'cancel' },
        {
          text: t('common.delete'),
          style: 'destructive',
          onPress: () => deleteGoal(goal.id),
        },
      ]
    );
  };

  const getStatusBadge = (goal) => {
    if (goal.isCompleted) return { label: t('common.completed'), color: colors.success, emoji: '🏆' };
    if (goal.deadline) {
      const days = getDaysRemaining(goal.deadline);
      if (days < 0) return { label: t('common.expired'), color: colors.danger, emoji: '⏰' };
    }
    return { label: t('common.active'), color: colors.accent, emoji: '🟢' };
  };

  return (
    <View style={[styles.screen, { backgroundColor: theme.colors.background }]}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Toplam Birikim */}
        <Card style={styles.totalCard}>
          <Text style={[styles.totalLabel, { color: theme.colors.textSecondary }]}>
            {t('savings.totalSavings')}
          </Text>
          <Text style={[styles.totalAmount, { color: colors.accent }]}>
            {formatCurrency(totalSavings)}
          </Text>
          <Text style={[styles.goalCount, { color: theme.colors.textMuted }]}>
            {goals.length} {t('common.goal')}
          </Text>
        </Card>

        {/* Hedef Kartları */}
        <View style={styles.goalsList}>
          {goals.length > 0 ? (
            goals.map((goal) => {
              const percentage = goal.targetAmount > 0
                ? Math.round((goal.currentAmount / goal.targetAmount) * 100)
                : 0;
              const status = getStatusBadge(goal);
              const daysLeft = goal.deadline ? getDaysRemaining(goal.deadline) : null;

              return (
                <TouchableOpacity
                  key={goal.id}
                  onLongPress={() => handleDeleteGoal(goal)}
                  activeOpacity={0.7}
                >
                  <Card style={styles.goalCard}>
                    <View style={styles.goalHeader}>
                      <View style={styles.goalInfo}>
                        <Text style={styles.goalIcon}>{goal.icon}</Text>
                        <View>
                          <Text style={[styles.goalName, { color: theme.colors.textPrimary }]}>
                            {goal.name}
                          </Text>
                          <Text style={[styles.goalStatus, { color: status.color }]}>
                            {status.emoji} {status.label}
                          </Text>
                        </View>
                      </View>
                      <Text style={[styles.goalPercentage, { color: goal.color }]}>
                        %{percentage}
                      </Text>
                    </View>

                    <View style={styles.goalAmounts}>
                      <Text style={[styles.goalCurrent, { color: theme.colors.textPrimary }]}>
                        {formatCurrency(goal.currentAmount)}
                      </Text>
                      <Text style={[styles.goalTarget, { color: theme.colors.textMuted }]}>
                        / {formatCurrency(goal.targetAmount)}
                      </Text>
                    </View>

                    <BudgetProgress
                      percentage={percentage}
                      color={goal.color || colors.accent}
                      height={8}
                    />

                    {daysLeft !== null && !goal.isCompleted && (
                      <Text style={[styles.deadline, { color: theme.colors.textSecondary }]}>
                        {daysLeft > 0 ? `${daysLeft} ${t('savings.daysLeft')}` : t('common.expired')}
                      </Text>
                    )}

                    {!goal.isCompleted && (
                      <Button
                        title={t('savings.addMoney')}
                        onPress={() => setContributeModal(goal)}
                        variant="outline"
                        size="sm"
                        style={{ marginTop: spacing.md }}
                      />
                    )}

                    {goal.isCompleted && (
                      <View style={styles.completedBanner}>
                        <Text style={styles.completedText}>🎉 {t('savings.congratulations')}</Text>
                      </View>
                    )}
                  </Card>
                </TouchableOpacity>
              );
            })
          ) : (
            <EmptyState
              icon="💎"
              title={t('savings.emptyTitle')}
              description={t('savings.emptyDescription')}
              buttonTitle={t('savings.addGoal')}
              onButtonPress={() => setAddGoalModal(true)}
            />
          )}
        </View>

        <View style={{ height: 100 }} />
      </ScrollView>

      {/* Hedef Ekle Butonu */}
      {goals.length > 0 && (
        <TouchableOpacity
          style={styles.addButton}
          onPress={() => setAddGoalModal(true)}
          activeOpacity={0.8}
        >
          <View style={[styles.addButtonInner, { backgroundColor: colors.accent }]}>
            <Text style={styles.addButtonText}>{t('savings.newGoalButton')}</Text>
          </View>
        </TouchableOpacity>
      )}

      {/* Hedef Ekle Modalı */}
      <Modal
        visible={addGoalModal}
        onClose={() => { setAddGoalModal(false); resetGoalForm(); }}
        title={t('savings.newGoal')}
      >
        <Input
          label={t('savings.goalName')}
          value={goalName}
          onChangeText={setGoalName}
          placeholder={t('savings.goalNamePlaceholder')}
        />
        <Input
          label={t('savings.goalAmount')}
          value={goalTarget}
          onChangeText={setGoalTarget}
          placeholder="0.00"
          keyboardType="decimal-pad"
          prefix="₺"
        />
        <Input
          label={t('savings.deadline')}
          value={goalDeadline}
          onChangeText={setGoalDeadline}
          placeholder={t('savings.deadlinePlaceholder')}
        />
        <Text style={[styles.label, { color: theme.colors.textSecondary }]}>
          {t('savings.icon')}
        </Text>
        <View style={styles.iconRow}>
          {goalIcons.map((icon) => (
            <TouchableOpacity
              key={icon}
              style={[
                styles.iconBtn,
                {
                  backgroundColor:
                    goalIcon === icon ? colors.primary + '20' : theme.colors.surfaceLight,
                  borderColor:
                    goalIcon === icon ? colors.primary : theme.colors.border,
                },
              ]}
              onPress={() => setGoalIcon(icon)}
            >
              <Text style={{ fontSize: 22 }}>{icon}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <Button title={t('common.save')} onPress={handleAddGoal} style={{ marginTop: spacing.lg }} />
      </Modal>

      {/* Para Ekle Modalı */}
      <Modal
        visible={!!contributeModal}
        onClose={() => { setContributeModal(null); setContributeAmount(''); setContributeNote(''); }}
        title={`${contributeModal?.icon || ''} ${contributeModal?.name || ''}`}
      >
        {contributeModal && (
          <>
            <Text style={[styles.contributeInfo, { color: theme.colors.textSecondary }]}>
              {t('common.current')}: {formatCurrency(contributeModal.currentAmount)} / {formatCurrency(contributeModal.targetAmount)}
            </Text>
            <Input
              label={t('savings.amountToAdd')}
              value={contributeAmount}
              onChangeText={setContributeAmount}
              placeholder="0.00"
              keyboardType="decimal-pad"
              prefix="₺"
            />
            <Input
              label={t('savings.note')}
              value={contributeNote}
              onChangeText={setContributeNote}
              placeholder={t('savings.notePlaceholder')}
            />
            <Button
              title={t('common.save')}
              onPress={handleContribute}
              variant="accent"
              style={{ marginTop: spacing.md }}
            />
          </>
        )}
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  totalCard: {
    margin: spacing.base,
    alignItems: 'center',
    paddingVertical: spacing.xl,
  },
  totalLabel: {
    fontSize: typography.sizes.sm,
    marginBottom: spacing.xs,
  },
  totalAmount: {
    fontSize: typography.sizes.xxl,
    fontWeight: typography.weights.heavy,
  },
  goalCount: {
    fontSize: typography.sizes.sm,
    marginTop: spacing.xs,
  },
  goalsList: {
    paddingHorizontal: spacing.base,
  },
  goalCard: {
    marginBottom: spacing.md,
  },
  goalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  goalInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  goalIcon: {
    fontSize: 28,
    marginRight: spacing.md,
  },
  goalName: {
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.semibold,
  },
  goalStatus: {
    fontSize: typography.sizes.xs,
    marginTop: 2,
  },
  goalPercentage: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.bold,
  },
  goalAmounts: {
    flexDirection: 'row',
    alignItems: 'baseline',
    marginBottom: spacing.sm,
  },
  goalCurrent: {
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.bold,
  },
  goalTarget: {
    fontSize: typography.sizes.sm,
    marginLeft: spacing.xs,
  },
  deadline: {
    fontSize: typography.sizes.sm,
    marginTop: spacing.sm,
  },
  completedBanner: {
    backgroundColor: colors.success + '15',
    padding: spacing.md,
    borderRadius: radius.md,
    marginTop: spacing.md,
    alignItems: 'center',
  },
  completedText: {
    color: colors.success,
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.semibold,
  },
  addButton: {
    position: 'absolute',
    bottom: spacing.xl,
    left: spacing.xl,
    right: spacing.xl,
  },
  addButtonInner: {
    paddingVertical: spacing.md,
    borderRadius: radius.md,
    alignItems: 'center',
    ...shadows.md,
  },
  addButtonText: {
    color: '#FFF',
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.semibold,
  },
  label: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.medium,
    marginBottom: spacing.sm,
  },
  iconRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginBottom: spacing.base,
  },
  iconBtn: {
    width: 44,
    height: 44,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  contributeInfo: {
    fontSize: typography.sizes.base,
    marginBottom: spacing.lg,
  },
});
