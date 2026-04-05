import React from 'react';
import { Alert } from 'react-native';
import useFinanceStore from '../store/useFinanceStore';
import useBudgetStore from '../store/useBudgetStore';
import TransactionForm from '../components/transaction/TransactionForm';
import { getMonthKey } from '../utils/formatDate';
import { t } from '../i18n';

export default function AddTransactionScreen({ navigation, route }) {
  const existingTransaction = route?.params?.transaction;
  const { addTransaction, updateTransaction } = useFinanceStore();
  const { recalculateBudgetSpending } = useBudgetStore();

  const handleSubmit = async (data) => {
    try {
      if (existingTransaction) {
        await updateTransaction(existingTransaction.id, data);
      } else {
        await addTransaction(data);
      }
      const allTransactions = useFinanceStore.getState().transactions;
      await recalculateBudgetSpending(allTransactions);
      navigation.goBack();
    } catch (error) {
      Alert.alert(t('common.error'), t('addTransaction.saveError'));
    }
  };

  return (
    <TransactionForm
      initialData={existingTransaction}
      onSubmit={handleSubmit}
      onCancel={() => navigation.goBack()}
    />
  );
}
