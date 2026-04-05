import React from 'react';
import { View, TouchableOpacity, StyleSheet, Text } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { colors } from '../constants/colors';
import { typography, spacing, shadows } from '../constants/theme';
import { getTheme } from '../constants/theme';
import { t } from '../i18n';
import useSettingsStore from '../store/useSettingsStore';
import HomeScreen from '../screens/HomeScreen';
import TransactionsScreen from '../screens/TransactionsScreen';
import GroupsScreen from '../screens/GroupsScreen';
import BudgetScreen from '../screens/BudgetScreen';
import MoreScreen from '../screens/MoreScreen';

const Tab = createBottomTabNavigator();

const tabIcons = {
  Home: '🏠',
  Transactions: '💳',
  Groups: '👥',
  Budget: '🎯',
  More: '•••',
};

const tabLabelKeys = {
  Home: 'nav.home',
  Transactions: 'nav.transactions',
  Groups: 'nav.groups',
  Budget: 'nav.budget',
  More: 'nav.more',
};

export default function TabNavigator() {
  const themeMode = useSettingsStore((s) => s.settings.theme);
  const language = useSettingsStore((s) => s.settings.language);
  const theme = getTheme(themeMode);

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused }) => {
          const icon = tabIcons[route.name];
          return (
            <Text style={{ fontSize: route.name === 'More' ? 18 : 22, opacity: focused ? 1 : 0.5 }}>
              {icon}
            </Text>
          );
        },
        tabBarLabel: t(tabLabelKeys[route.name]),
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: theme.colors.textMuted,
        tabBarStyle: {
          backgroundColor: theme.colors.surface,
          borderTopColor: theme.colors.border,
          paddingTop: spacing.xs,
          height: 85,
        },
        tabBarLabelStyle: {
          fontSize: typography.sizes.xs,
          fontWeight: typography.weights.medium,
        },
        headerStyle: {
          backgroundColor: theme.colors.surface,
          shadowColor: 'transparent',
          elevation: 0,
        },
        headerTitleStyle: {
          color: theme.colors.textPrimary,
          fontSize: typography.sizes.lg,
          fontWeight: typography.weights.bold,
        },
      })}
    >
      <Tab.Screen
        name="Home"
        component={HomeScreen}
        options={{ title: t('nav.home') }}
      />
      <Tab.Screen
        name="Transactions"
        component={TransactionsScreen}
        options={{ title: t('nav.transactions') }}
      />
      <Tab.Screen
        name="Groups"
        component={GroupsScreen}
        options={{ title: t('nav.groups') }}
      />
      <Tab.Screen
        name="Budget"
        component={BudgetScreen}
        options={{ title: t('nav.budget') }}
      />
      <Tab.Screen
        name="More"
        component={MoreScreen}
        options={{ title: t('nav.more') }}
      />
    </Tab.Navigator>
  );
}

const styles = StyleSheet.create({});
