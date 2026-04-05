import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Alert,
} from 'react-native';
import { colors } from '../../constants/colors';
import { typography, spacing, radius } from '../../constants/theme';
import { getTheme } from '../../constants/theme';
import { incomeCategories, expenseCategories, paymentMethods } from '../../constants/categories';
import { t } from '../../i18n';
import useSettingsStore from '../../store/useSettingsStore';
import Input from '../common/Input';
import Button from '../common/Button';

export default function TransactionForm({ initialData, onSubmit, onCancel }) {
  const theme = getTheme(useSettingsStore((s) => s.settings.theme));
  const language = useSettingsStore((s) => s.settings.language);
  const [type, setType] = useState(initialData?.type || 'expense');
  const [amount, setAmount] = useState(initialData?.amount?.toString() || '');
  const [category, setCategory] = useState(initialData?.category || '');
  const [categoryIcon, setCategoryIcon] = useState(initialData?.categoryIcon || '');
  const [description, setDescription] = useState(initialData?.description || '');
  const [errors, setErrors] = useState({});

  const categories = type === 'income' ? incomeCategories : expenseCategories;

  const validate = () => {
    const newErrors = {};
    if (!amount || parseFloat(amount) <= 0) {
      newErrors.amount = t('form.amountError');
    }
    if (!category) {
      newErrors.category = t('form.categoryError');
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = () => {
    if (!validate()) return;
    onSubmit({
      type,
      amount: parseFloat(amount),
      category,
      categoryIcon,
      description: description.trim(),
      date: initialData?.date || new Date().toISOString(),
    });
  };

  const handleTypeChange = (newType) => {
    setType(newType);
    setCategory('');
    setCategoryIcon('');
  };

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: theme.colors.background }}
      contentContainerStyle={styles.container}
      showsVerticalScrollIndicator={false}
    >
      {/* Tip Seçici */}
      <View style={styles.typeSelector}>
        <TouchableOpacity
          style={[
            styles.typeButton,
            {
              backgroundColor: type === 'income' ? colors.accent : theme.colors.surfaceLight,
              borderColor: type === 'income' ? colors.accent : theme.colors.border,
            },
          ]}
          onPress={() => handleTypeChange('income')}
        >
          <Text
            style={[
              styles.typeText,
              { color: type === 'income' ? '#FFF' : theme.colors.textSecondary },
            ]}
          >
            {t('common.income')}
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[
            styles.typeButton,
            {
              backgroundColor: type === 'expense' ? colors.danger : theme.colors.surfaceLight,
              borderColor: type === 'expense' ? colors.danger : theme.colors.border,
            },
          ]}
          onPress={() => handleTypeChange('expense')}
        >
          <Text
            style={[
              styles.typeText,
              { color: type === 'expense' ? '#FFF' : theme.colors.textSecondary },
            ]}
          >
            {t('common.expense')}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Tutar */}
      <Input
        label={t('form.amount')}
        value={amount}
        onChangeText={setAmount}
        placeholder="0.00"
        keyboardType="decimal-pad"
        prefix="₺"
        error={errors.amount}
      />

      {/* Kategori */}
      <Text style={[styles.label, { color: theme.colors.textSecondary }]}>
        {t('form.category')}
      </Text>
      {errors.category && (
        <Text style={styles.errorText}>{errors.category}</Text>
      )}
      <View style={styles.categoryGrid}>
        {categories.map((cat) => (
          <TouchableOpacity
            key={cat.name}
            style={[
              styles.categoryItem,
              {
                backgroundColor:
                  category === cat.name ? cat.color + '20' : theme.colors.surfaceLight,
                borderColor:
                  category === cat.name ? cat.color : theme.colors.border,
              },
            ]}
            onPress={() => {
              setCategory(cat.name);
              setCategoryIcon(cat.icon);
              setErrors((e) => ({ ...e, category: undefined }));
            }}
          >
            <Text style={styles.categoryIcon}>{cat.icon}</Text>
            <Text
              style={[
                styles.categoryName,
                {
                  color:
                    category === cat.name ? cat.color : theme.colors.textSecondary,
                },
              ]}
              numberOfLines={1}
            >
              {t(cat.nameKey)}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Açıklama */}
      <Input
        label={t('form.description')}
        value={description}
        onChangeText={setDescription}
        placeholder={t('form.descriptionPlaceholder')}
      />

      {/* Kaydet */}
      <Button
        title={initialData ? t('common.update') : t('common.save')}
        onPress={handleSubmit}
        style={{ marginTop: spacing.lg }}
      />

      {onCancel && (
        <Button
          title={t('common.cancel')}
          onPress={onCancel}
          variant="ghost"
          style={{ marginTop: spacing.sm }}
        />
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: spacing.base,
    paddingBottom: spacing.xxxl,
  },
  typeSelector: {
    flexDirection: 'row',
    gap: spacing.md,
    marginBottom: spacing.xl,
  },
  typeButton: {
    flex: 1,
    paddingVertical: spacing.md,
    borderRadius: radius.md,
    alignItems: 'center',
    borderWidth: 1.5,
  },
  typeText: {
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.semibold,
  },
  label: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.medium,
    marginBottom: spacing.sm,
  },
  errorText: {
    color: colors.danger,
    fontSize: typography.sizes.xs,
    marginBottom: spacing.xs,
  },
  categoryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginBottom: spacing.xl,
  },
  categoryItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: radius.full,
    borderWidth: 1,
  },
  categoryIcon: {
    fontSize: 16,
    marginRight: spacing.xs,
  },
  categoryName: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.medium,
  },
});
