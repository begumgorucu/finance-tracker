import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import { getTheme } from '../constants/theme';
import { t } from '../i18n';
import useSettingsStore from '../store/useSettingsStore';
import useGroupStore from '../store/useGroupStore';
import TabNavigator from './TabNavigator';
import AddTransactionScreen from '../screens/AddTransactionScreen';
import GroupDetailScreen from '../screens/GroupDetailScreen';
import AddSharedExpenseScreen from '../screens/AddSharedExpenseScreen';
import SettleUpScreen from '../screens/SettleUpScreen';
import SavingsScreen from '../screens/SavingsScreen';
import ReportsScreen from '../screens/ReportsScreen';
import SettingsScreen from '../screens/SettingsScreen';

const Stack = createStackNavigator();

export default function AppNavigator() {
  const themeMode = useSettingsStore((s) => s.settings.theme);
  const language = useSettingsStore((s) => s.settings.language);
  const theme = getTheme(themeMode);

  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: {
          backgroundColor: theme.colors.surface,
          shadowColor: 'transparent',
          elevation: 0,
        },
        headerTintColor: theme.colors.textPrimary,
        headerTitleStyle: {
          fontWeight: '600',
          fontSize: 17,
        },
        headerBackTitleVisible: false,
        cardStyle: { backgroundColor: theme.colors.background },
      }}
    >
      <Stack.Screen
        name="Main"
        component={TabNavigator}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="AddTransaction"
        component={AddTransactionScreen}
        options={({ route }) => ({
          title: route.params?.transaction ? t('addTransaction.editTitle') : t('addTransaction.newTitle'),
        })}
      />
      <Stack.Screen
        name="GroupDetail"
        component={GroupDetailScreen}
        options={({ route }) => {
          const groupId = route.params?.groupId;
          const groups = useGroupStore.getState().groups;
          const group = groups.find((g) => g.id === groupId);
          return { title: group ? `${group.icon} ${group.name}` : t('nav.groups') };
        }}
      />
      <Stack.Screen
        name="AddSharedExpense"
        component={AddSharedExpenseScreen}
        options={{ title: t('sharedExpense.title') }}
      />
      <Stack.Screen
        name="SettleUp"
        component={SettleUpScreen}
        options={{ title: t('settleUp.title') }}
      />
      <Stack.Screen
        name="Savings"
        component={SavingsScreen}
        options={{ title: t('nav.savings') }}
      />
      <Stack.Screen
        name="Reports"
        component={ReportsScreen}
        options={{ title: t('nav.reports') }}
      />
      <Stack.Screen
        name="Settings"
        component={SettingsScreen}
        options={{ title: t('nav.settings') }}
      />
    </Stack.Navigator>
  );
}
