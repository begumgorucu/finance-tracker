import React, { useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Switch,
  StyleSheet,
  Alert,
  Share,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { colors } from '../constants/colors';
import { typography, spacing, radius } from '../constants/theme';
import { getTheme } from '../constants/theme';
import { t } from '../i18n';
import useSettingsStore from '../store/useSettingsStore';
import useFinanceStore from '../store/useFinanceStore';
import useBudgetStore from '../store/useBudgetStore';
import useSavingsStore from '../store/useSavingsStore';
import useGroupStore from '../store/useGroupStore';
import { clearAllData, exportAllData } from '../utils/storage';
import { sampleTransactions, sampleBudgets, sampleSavingsGoals, sampleGroups, sampleSharedExpenses, sampleSettlements } from '../utils/seedData';
import Card from '../components/common/Card';

function SettingRow({ icon, label, value, onPress, rightComponent }) {
  const theme = getTheme(useSettingsStore((s) => s.settings.theme));
  return (
    <TouchableOpacity
      style={styles.settingRow}
      onPress={onPress}
      disabled={!onPress}
      activeOpacity={onPress ? 0.7 : 1}
    >
      <Text style={styles.settingIcon}>{icon}</Text>
      <Text style={[styles.settingLabel, { color: theme.colors.textPrimary }]}>
        {label}
      </Text>
      {rightComponent || (
        <Text style={[styles.settingValue, { color: theme.colors.textMuted }]}>
          {value}
        </Text>
      )}
    </TouchableOpacity>
  );
}

export default function SettingsScreen() {
  const { settings, loadSettings, updateSettings, toggleTheme, changeLanguage } = useSettingsStore();
  const theme = getTheme(settings.theme);

  useFocusEffect(
    useCallback(() => {
      loadSettings();
    }, [])
  );

  const handleExport = async () => {
    try {
      const data = await exportAllData();
      const jsonString = JSON.stringify(data, null, 2);
      await Share.share({
        message: jsonString,
        title: t('settings.exportTitle'),
      });
    } catch (error) {
      Alert.alert(t('common.error'), t('settings.exportError'));
    }
  };

  const handleClearData = () => {
    Alert.alert(
      t('settings.deleteConfirmTitle'),
      t('settings.deleteConfirmMessage'),
      [
        { text: t('common.cancel'), style: 'cancel' },
        {
          text: t('settings.deleteConfirmButton'),
          style: 'destructive',
          onPress: async () => {
            try {
              await clearAllData();
              await useFinanceStore.getState().loadTransactions();
              await useBudgetStore.getState().loadBudgets();
              await useSavingsStore.getState().loadGoals();
              await useGroupStore.getState().loadGroups();
              Alert.alert(t('common.success'), t('settings.deleteSuccess'));
            } catch {
              Alert.alert(t('common.error'), t('settings.deleteError'));
            }
          },
        },
      ]
    );
  };

  const handleLoadSeedData = () => {
    Alert.alert(
      t('settings.seedConfirmTitle'),
      t('settings.seedConfirmMessage'),
      [
        { text: t('common.cancel'), style: 'cancel' },
        {
          text: t('settings.seedConfirmButton'),
          onPress: async () => {
            try {
              await useFinanceStore.getState().setTransactions(sampleTransactions);
              await useBudgetStore.getState().setBudgets(sampleBudgets);
              await useSavingsStore.getState().setGoals(sampleSavingsGoals);
              await useGroupStore.getState().setGroups(sampleGroups);
              await useGroupStore.getState().setSharedExpenses(sampleSharedExpenses);
              await useGroupStore.getState().setSettlements(sampleSettlements);
              Alert.alert(t('common.success'), t('settings.seedSuccess'));
            } catch {
              Alert.alert(t('common.error'), t('settings.seedError'));
            }
          },
        },
      ]
    );
  };

  const toggleLanguage = () => {
    const newLang = settings.language === 'tr' ? 'en' : 'tr';
    changeLanguage(newLang);
  };

  return (
    <View style={[styles.screen, { backgroundColor: theme.colors.background }]}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Tercihler */}
        <Text style={[styles.sectionTitle, { color: theme.colors.textSecondary }]}>
          {t('settings.preferences')}
        </Text>
        <Card noPadding style={styles.card}>
          <SettingRow
            icon="🎨"
            label={t('settings.theme')}
            rightComponent={
              <View style={styles.themeToggle}>
                <Text style={[styles.settingValue, { color: theme.colors.textMuted }]}>
                  {settings.theme === 'dark' ? t('settings.themeDark') : t('settings.themeLight')}
                </Text>
                <Switch
                  value={settings.theme === 'dark'}
                  onValueChange={toggleTheme}
                  trackColor={{ false: colors.border, true: colors.primary }}
                  thumbColor="#FFF"
                />
              </View>
            }
          />
          <View style={[styles.divider, { backgroundColor: theme.colors.borderLight }]} />
          <SettingRow
            icon="🌐"
            label={t('settings.language')}
            rightComponent={
              <View style={styles.themeToggle}>
                <Text style={[styles.settingValue, { color: theme.colors.textMuted }]}>
                  {settings.language === 'en' ? t('settings.languageEn') : t('settings.languageTr')}
                </Text>
                <Switch
                  value={settings.language === 'en'}
                  onValueChange={toggleLanguage}
                  trackColor={{ false: colors.border, true: colors.primary }}
                  thumbColor="#FFF"
                />
              </View>
            }
          />
          <View style={[styles.divider, { backgroundColor: theme.colors.borderLight }]} />
          <SettingRow icon="💵" label={t('settings.currency')} value="₺ TRY" />
        </Card>

        {/* Bildirimler */}
        <Text style={[styles.sectionTitle, { color: theme.colors.textSecondary }]}>
          {t('settings.notifications')}
        </Text>
        <Card noPadding style={styles.card}>
          <SettingRow
            icon="🔔"
            label={t('settings.budgetAlert')}
            rightComponent={
              <Switch
                value={settings.notifications?.budgetAlerts}
                onValueChange={(val) =>
                  updateSettings({
                    notifications: { ...settings.notifications, budgetAlerts: val },
                  })
                }
                trackColor={{ false: colors.border, true: colors.primary }}
                thumbColor="#FFF"
              />
            }
          />
          <View style={[styles.divider, { backgroundColor: theme.colors.borderLight }]} />
          <SettingRow
            icon="💎"
            label={t('settings.savingsReminder')}
            rightComponent={
              <Switch
                value={settings.notifications?.savingsReminders}
                onValueChange={(val) =>
                  updateSettings({
                    notifications: { ...settings.notifications, savingsReminders: val },
                  })
                }
                trackColor={{ false: colors.border, true: colors.primary }}
                thumbColor="#FFF"
              />
            }
          />
        </Card>

        {/* Veri Yönetimi */}
        <Text style={[styles.sectionTitle, { color: theme.colors.textSecondary }]}>
          {t('settings.dataManagement')}
        </Text>
        <Card noPadding style={styles.card}>
          <SettingRow
            icon="📤"
            label={t('settings.exportData')}
            value="JSON"
            onPress={handleExport}
          />
          <View style={[styles.divider, { backgroundColor: theme.colors.borderLight }]} />
          <SettingRow
            icon="📥"
            label={t('settings.loadSeedData')}
            value=""
            onPress={handleLoadSeedData}
          />
          <View style={[styles.divider, { backgroundColor: theme.colors.borderLight }]} />
          <SettingRow
            icon="🗑️"
            label={t('settings.deleteAllData')}
            value=""
            onPress={handleClearData}
          />
        </Card>

        {/* Hakkında */}
        <Text style={[styles.sectionTitle, { color: theme.colors.textSecondary }]}>
          {t('settings.about')}
        </Text>
        <Card noPadding style={styles.card}>
          <SettingRow icon="📱" label={t('settings.version')} value="1.0.0" />
          <View style={[styles.divider, { backgroundColor: theme.colors.borderLight }]} />
          <SettingRow icon="💰" label="FinansApp" value="React Native + Expo" />
        </Card>

        <View style={{ height: 40 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  sectionTitle: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.semibold,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginTop: spacing.xl,
    marginBottom: spacing.sm,
    marginHorizontal: spacing.base,
  },
  card: {
    marginHorizontal: spacing.base,
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.base,
  },
  settingIcon: {
    fontSize: 20,
    marginRight: spacing.md,
  },
  settingLabel: {
    flex: 1,
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.medium,
  },
  settingValue: {
    fontSize: typography.sizes.sm,
  },
  themeToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  divider: {
    height: 1,
    marginLeft: 52,
  },
});
