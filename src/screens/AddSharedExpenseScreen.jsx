import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  StyleSheet,
} from 'react-native';
import { colors } from '../constants/colors';
import { typography, spacing, radius } from '../constants/theme';
import { getTheme } from '../constants/theme';
import { t } from '../i18n';
import { formatCurrency } from '../utils/formatCurrency';
import { expenseCategories } from '../constants/categories';
import useSettingsStore from '../store/useSettingsStore';
import useGroupStore from '../store/useGroupStore';
import Input from '../components/common/Input';
import Button from '../components/common/Button';
import MemberAvatar from '../components/group/MemberAvatar';
import SplitMethodSelector from '../components/group/SplitMethodSelector';

export default function AddSharedExpenseScreen({ route, navigation }) {
  const { groupId } = route.params;
  const theme = getTheme(useSettingsStore((s) => s.settings.theme));
  const { groups, addSharedExpense } = useGroupStore();
  const group = groups.find((g) => g.id === groupId);

  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [paidBy, setPaidBy] = useState(null);
  const [splitMethod, setSplitMethod] = useState('equal');
  const [includedMembers, setIncludedMembers] = useState(
    group ? group.members.map((m) => m.id) : []
  );
  const [exactAmounts, setExactAmounts] = useState({});
  const [percentages, setPercentages] = useState({});
  const [sharesCounts, setSharesCounts] = useState({});

  if (!group) return null;

  const totalAmount = parseFloat(amount) || 0;

  const toggleMemberInclusion = (memberId) => {
    setIncludedMembers((prev) =>
      prev.includes(memberId)
        ? prev.filter((id) => id !== memberId)
        : [...prev, memberId]
    );
  };

  const computeSplits = () => {
    const included = group.members.filter((m) => includedMembers.includes(m.id));
    if (included.length === 0 || totalAmount <= 0) return [];

    switch (splitMethod) {
      case 'equal': {
        const perPerson = Math.round((totalAmount / included.length) * 100) / 100;
        // Adjust last person for rounding
        return included.map((m, i) => ({
          memberId: m.id,
          amount: i === included.length - 1
            ? Math.round((totalAmount - perPerson * (included.length - 1)) * 100) / 100
            : perPerson,
        }));
      }
      case 'exact':
        return included.map((m) => ({
          memberId: m.id,
          amount: parseFloat(exactAmounts[m.id]) || 0,
        }));
      case 'percentage':
        return included.map((m) => ({
          memberId: m.id,
          amount: Math.round(totalAmount * ((parseFloat(percentages[m.id]) || 0) / 100) * 100) / 100,
        }));
      case 'shares': {
        const totalShares = included.reduce((s, m) => s + (parseInt(sharesCounts[m.id]) || 1), 0);
        return included.map((m) => ({
          memberId: m.id,
          amount: Math.round(totalAmount * ((parseInt(sharesCounts[m.id]) || 1) / totalShares) * 100) / 100,
        }));
      }
      default:
        return [];
    }
  };

  const splits = computeSplits();
  const splitsTotal = splits.reduce((s, sp) => s + sp.amount, 0);

  const getValidationMessage = () => {
    if (splitMethod === 'exact' && totalAmount > 0 && Math.abs(splitsTotal - totalAmount) > 0.01) {
      return t('sharedExpense.totalMismatch');
    }
    if (splitMethod === 'percentage') {
      const totalPct = group.members
        .filter((m) => includedMembers.includes(m.id))
        .reduce((s, m) => s + (parseFloat(percentages[m.id]) || 0), 0);
      if (totalAmount > 0 && Math.abs(totalPct - 100) > 0.01) {
        return t('sharedExpense.percentageMismatch');
      }
    }
    return null;
  };

  const validationMsg = getValidationMessage();

  const handleSave = async () => {
    if (!totalAmount || !description.trim() || !paidBy || !selectedCategory) {
      Alert.alert(t('common.error'), t('sharedExpense.validationError'));
      return;
    }
    if (validationMsg) {
      Alert.alert(t('common.error'), validationMsg);
      return;
    }
    try {
      await addSharedExpense({
        groupId,
        description: description.trim(),
        amount: totalAmount,
        category: selectedCategory.name,
        categoryIcon: selectedCategory.icon,
        paidBy,
        splitMethod,
        splits,
        date: new Date().toISOString(),
      });
      navigation.goBack();
    } catch {
      Alert.alert(t('common.error'), t('sharedExpense.saveError'));
    }
  };

  return (
    <View style={[styles.screen, { backgroundColor: theme.colors.background }]}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        <Input
          label={t('sharedExpense.amount')}
          value={amount}
          onChangeText={setAmount}
          keyboardType="decimal-pad"
          prefix="₺"
          placeholder="0.00"
        />

        <Input
          label={t('sharedExpense.description')}
          value={description}
          onChangeText={setDescription}
          placeholder={t('sharedExpense.descriptionPlaceholder')}
        />

        {/* Category */}
        <Text style={[styles.label, { color: theme.colors.textSecondary }]}>
          {t('sharedExpense.category')}
        </Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.catRow}>
          {expenseCategories.map((cat) => {
            const isActive = selectedCategory?.name === cat.name;
            return (
              <TouchableOpacity
                key={cat.name}
                style={[
                  styles.catOption,
                  {
                    backgroundColor: isActive ? cat.color + '20' : theme.colors.surfaceLight,
                    borderColor: isActive ? cat.color : theme.colors.border,
                  },
                ]}
                onPress={() => setSelectedCategory(cat)}
              >
                <Text style={{ fontSize: 20 }}>{cat.icon}</Text>
                <Text style={[styles.catLabel, { color: isActive ? cat.color : theme.colors.textSecondary }]} numberOfLines={1}>
                  {t(cat.nameKey)}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {/* Paid By */}
        <Text style={[styles.label, { color: theme.colors.textSecondary }]}>
          {t('sharedExpense.paidBy')}
        </Text>
        <View style={styles.memberSelectRow}>
          {group.members.map((member) => {
            const isActive = paidBy === member.id;
            return (
              <TouchableOpacity
                key={member.id}
                style={[
                  styles.memberOption,
                  {
                    backgroundColor: isActive ? colors.primary + '18' : theme.colors.surfaceLight,
                    borderColor: isActive ? colors.primary : theme.colors.border,
                  },
                ]}
                onPress={() => setPaidBy(member.id)}
              >
                <MemberAvatar emoji={member.emoji} size="sm" />
                <Text
                  style={[
                    styles.memberOptionName,
                    { color: isActive ? colors.primary : theme.colors.textPrimary },
                  ]}
                  numberOfLines={1}
                >
                  {member.isMe ? t('groups.me') : member.name}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Split Method */}
        <SplitMethodSelector selected={splitMethod} onSelect={setSplitMethod} />

        {/* Split Details */}
        <View style={[styles.splitDetails, { backgroundColor: theme.colors.surface, borderColor: theme.colors.borderLight }]}>
          {group.members.map((member) => {
            const included = includedMembers.includes(member.id);
            const split = splits.find((s) => s.memberId === member.id);
            return (
              <View key={member.id} style={[styles.splitRow, { borderBottomColor: theme.colors.borderLight }]}>
                {splitMethod === 'equal' && (
                  <TouchableOpacity
                    style={[
                      styles.checkbox,
                      {
                        backgroundColor: included ? colors.primary : 'transparent',
                        borderColor: included ? colors.primary : theme.colors.border,
                      },
                    ]}
                    onPress={() => toggleMemberInclusion(member.id)}
                  >
                    {included && <Text style={{ color: '#FFF', fontSize: 12 }}>✓</Text>}
                  </TouchableOpacity>
                )}
                <MemberAvatar emoji={member.emoji} size="sm" />
                <Text style={[styles.splitName, { color: theme.colors.textPrimary }]} numberOfLines={1}>
                  {member.isMe ? t('groups.me') : member.name}
                </Text>

                {splitMethod === 'equal' && included && (
                  <Text style={[styles.splitAmount, { color: theme.colors.textSecondary }]}>
                    {formatCurrency(split?.amount || 0)}
                  </Text>
                )}

                {splitMethod === 'exact' && (
                  <TextInput
                    style={[styles.splitInput, { color: theme.colors.textPrimary, borderColor: theme.colors.border, backgroundColor: theme.colors.surfaceLight }]}
                    value={exactAmounts[member.id] || ''}
                    onChangeText={(val) => setExactAmounts({ ...exactAmounts, [member.id]: val })}
                    keyboardType="decimal-pad"
                    placeholder="₺0"
                    placeholderTextColor={theme.colors.textMuted}
                  />
                )}

                {splitMethod === 'percentage' && (
                  <View style={styles.splitInputRow}>
                    <TextInput
                      style={[styles.splitInput, { color: theme.colors.textPrimary, borderColor: theme.colors.border, backgroundColor: theme.colors.surfaceLight }]}
                      value={percentages[member.id] || ''}
                      onChangeText={(val) => setPercentages({ ...percentages, [member.id]: val })}
                      keyboardType="decimal-pad"
                      placeholder="0"
                      placeholderTextColor={theme.colors.textMuted}
                    />
                    <Text style={[styles.splitSuffix, { color: theme.colors.textMuted }]}>%</Text>
                  </View>
                )}

                {splitMethod === 'shares' && (
                  <View style={styles.splitInputRow}>
                    <TextInput
                      style={[styles.splitInput, { color: theme.colors.textPrimary, borderColor: theme.colors.border, backgroundColor: theme.colors.surfaceLight }]}
                      value={sharesCounts[member.id] || ''}
                      onChangeText={(val) => setSharesCounts({ ...sharesCounts, [member.id]: val })}
                      keyboardType="number-pad"
                      placeholder="1"
                      placeholderTextColor={theme.colors.textMuted}
                    />
                    <Text style={[styles.splitSuffix, { color: theme.colors.textMuted }]}>
                      {t('sharedExpense.shares')}
                    </Text>
                  </View>
                )}
              </View>
            );
          })}

          {/* Total line */}
          {totalAmount > 0 && (
            <View style={styles.totalRow}>
              <Text style={[styles.totalLabel, { color: theme.colors.textSecondary }]}>
                {t('common.total')}:
              </Text>
              <Text
                style={[
                  styles.totalAmount,
                  {
                    color: validationMsg ? colors.danger : colors.success,
                  },
                ]}
              >
                {formatCurrency(splitsTotal)} / {formatCurrency(totalAmount)}
              </Text>
            </View>
          )}
          {validationMsg && (
            <Text style={styles.validationMsg}>{validationMsg}</Text>
          )}
        </View>

        <Button
          title={t('common.save')}
          onPress={handleSave}
          style={{ marginTop: spacing.base }}
        />

        <View style={{ height: 40 }} />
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
  label: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.medium,
    marginBottom: spacing.sm,
    marginTop: spacing.sm,
  },
  catRow: {
    marginBottom: spacing.base,
  },
  catOption: {
    alignItems: 'center',
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    marginRight: spacing.sm,
    minWidth: 64,
  },
  catLabel: {
    fontSize: typography.sizes.xs,
    marginTop: 2,
    maxWidth: 64,
    textAlign: 'center',
  },
  memberSelectRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginBottom: spacing.base,
  },
  memberOption: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    gap: spacing.sm,
  },
  memberOptionName: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.medium,
  },
  splitDetails: {
    borderRadius: radius.lg,
    borderWidth: 1,
    overflow: 'hidden',
  },
  splitRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.base,
    borderBottomWidth: 1,
    gap: spacing.sm,
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 4,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  splitName: {
    flex: 1,
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.medium,
  },
  splitAmount: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.semibold,
  },
  splitInput: {
    width: 70,
    height: 36,
    borderWidth: 1,
    borderRadius: radius.sm,
    paddingHorizontal: spacing.sm,
    fontSize: typography.sizes.sm,
    textAlign: 'center',
  },
  splitInputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  splitSuffix: {
    fontSize: typography.sizes.sm,
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.base,
  },
  totalLabel: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.medium,
  },
  totalAmount: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.bold,
  },
  validationMsg: {
    color: colors.danger,
    fontSize: typography.sizes.xs,
    textAlign: 'center',
    paddingBottom: spacing.md,
  },
});
