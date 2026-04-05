import React, { useEffect } from 'react';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { NavigationContainer } from '@react-navigation/native';
import AppNavigator from './src/navigation/AppNavigator';
import useSettingsStore from './src/store/useSettingsStore';
import useFinanceStore from './src/store/useFinanceStore';
import useBudgetStore from './src/store/useBudgetStore';
import useSavingsStore from './src/store/useSavingsStore';
import useGroupStore from './src/store/useGroupStore';

export default function App() {
  const themeMode = useSettingsStore((s) => s.settings.theme);
  const loadSettings = useSettingsStore((s) => s.loadSettings);
  const loadTransactions = useFinanceStore((s) => s.loadTransactions);
  const loadBudgets = useBudgetStore((s) => s.loadBudgets);
  const loadGoals = useSavingsStore((s) => s.loadGoals);
  const loadGroups = useGroupStore((s) => s.loadGroups);

  useEffect(() => {
    loadSettings();
    loadTransactions();
    loadBudgets();
    loadGoals();
    loadGroups();
  }, []);

  return (
    <SafeAreaProvider>
      <NavigationContainer>
        <AppNavigator />
        <StatusBar style={themeMode === 'dark' ? 'light' : 'dark'} />
      </NavigationContainer>
    </SafeAreaProvider>
  );
}
