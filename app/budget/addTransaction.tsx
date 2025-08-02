import CustomPicker from '@/components/CustomPicker';
import { formatCurrency } from '@/utils/budget';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';

const BUDGET_ACCENT = '#38ef7d';

interface Bank {
  id: string;
  name: string;
  balance: number;
}

interface Transaction {
  id: string;
  title: string;
  amount: number;
  date: string;
  type: 'income' | 'expense';
  category: string;
  bankId: string;
}

export default function AddTransaction() {
  const router = useRouter();
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [type, setType] = useState<'income' | 'expense'>('expense');
  const [category, setCategory] = useState('');
  const [bankId, setBankId] = useState<string | null>(null);
  const [banks, setBanks] = useState<Bank[]>([]);

  useEffect(() => {
    const loadBanks = async () => {
      const banksData = await AsyncStorage.getItem('banks');
      setBanks(banksData ? JSON.parse(banksData) : []);
    };
    loadBanks();
  }, []);

  const handleAddTransaction = async () => {
    if (!title || !amount || !category || !bankId) {
      alert('Please fill all fields');
      return;
    }

    const newTransaction: Transaction = {
      id: Date.now().toString(),
      title,
      amount: parseFloat(amount),
      date: new Date().toISOString(),
      type,
      category,
      bankId,
    };

    const transactionsData = await AsyncStorage.getItem('transactions');
    const transactions = transactionsData ? JSON.parse(transactionsData) : [];
    transactions.push(newTransaction);
    await AsyncStorage.setItem('transactions', JSON.stringify(transactions));

    const selectedBank = banks.find((b) => b.id === bankId);
    if (selectedBank) {
      const updatedBalance =
        type === 'income'
          ? selectedBank.balance + newTransaction.amount
          : selectedBank.balance - newTransaction.amount;
      const updatedBanks = banks.map((b) =>
        b.id === bankId ? { ...b, balance: updatedBalance } : b
      );
      await AsyncStorage.setItem('banks', JSON.stringify(updatedBanks));
    }

    router.back();
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
      <Text style={styles.header}>Add Transaction</Text>

      <TextInput
        style={styles.input}
        placeholder="Title"
        placeholderTextColor="#888"
        value={title}
        onChangeText={setTitle}
      />
      <TextInput
        style={styles.input}
        placeholder="Amount"
        placeholderTextColor="#888"
        value={amount}
        onChangeText={setAmount}
        keyboardType="numeric"
      />
      <TextInput
        style={styles.input}
        placeholder="Category"
        placeholderTextColor="#888"
        value={category}
        onChangeText={setCategory}
      />

      <View style={styles.typeSelector}>
        <TouchableOpacity
          style={[styles.typeButton, type === 'income' && styles.typeButtonSelected]}
          onPress={() => setType('income')}
        >
          <Text style={styles.typeButtonText}>Income</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.typeButton, type === 'expense' && styles.typeButtonSelected]}
          onPress={() => setType('expense')}
        >
          <Text style={styles.typeButtonText}>Expense</Text>
        </TouchableOpacity>
      </View>

      <CustomPicker
        selectedValue={bankId as any}
        onValueChange={(itemValue) => setBankId(itemValue)}
        items={banks.map((b) => ({ label: `${b.name} (${formatCurrency(b.balance)})`, value: b.id }))}
        placeholder="Select Bank"
      />

      <TouchableOpacity style={styles.addButton} onPress={handleAddTransaction}>
        <Text style={styles.addButtonText}>Add Transaction</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  contentContainer: {
    padding: 16,
    paddingTop: 60,
  },
  header: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#fff',
    textAlign: 'center',
    marginVertical: 20,
  },
  input: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 10,
    padding: 15,
    color: '#fff',
    fontSize: 16,
    marginBottom: 15,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  typeSelector: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 15,
  },
  typeButton: {
    paddingVertical: 12,
    paddingHorizontal: 30,
    borderRadius: 10,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
  },
  typeButtonSelected: {
    backgroundColor: BUDGET_ACCENT,
  },
  typeButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  addButton: {
    backgroundColor: BUDGET_ACCENT,
    borderRadius: 10,
    padding: 15,
    alignItems: 'center',
    marginTop: 20,
  },
  addButtonText: {
    color: '#000',
    fontSize: 18,
    fontWeight: 'bold',
  },
});