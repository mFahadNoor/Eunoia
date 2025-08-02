import CustomPicker from '@/components/CustomPicker';
import { formatCurrency } from '@/utils/budget';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect, useRouter } from 'expo-router';
import React, { useCallback, useMemo, useState } from 'react';
import { Dimensions, Pressable, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { PieChart } from 'react-native-gifted-charts';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';

const { width } = Dimensions.get('window');
const BUDGET_ACCENT = '#38ef7d';

// --- Type Definitions ---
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

// --- Reusable Components ---
const StatCard = ({ label, value, children }: { label: string; value: string; children?: React.ReactNode }) => {
  const cardScale = useSharedValue(1);
  const onPressIn = () => (cardScale.value = withSpring(0.98));
  const onPressOut = () => (cardScale.value = withSpring(1));
  const animatedStyle = useAnimatedStyle(() => ({ transform: [{ scale: cardScale.value }] }));

  return (
    <Animated.View style={[styles.card, animatedStyle]}>
      <Pressable onPressIn={onPressIn} onPressOut={onPressOut}>
        <Text style={styles.cardLabel}>{label}</Text>
        <Text style={styles.cardValue}>{value}</Text>
        {children}
      </Pressable>
    </Animated.View>
  );
};

const NavCard = ({ label, icon, onPress }: { label: string; icon: any; onPress: () => void; }) => {
  const cardScale = useSharedValue(1);
  const onPressIn = () => (cardScale.value = withSpring(0.98));
  const onPressOut = () => (cardScale.value = withSpring(1));
  const animatedStyle = useAnimatedStyle(() => ({ transform: [{ scale: cardScale.value }] }));

  return (
    <Animated.View style={[styles.card, styles.navCard, animatedStyle]}>
      <TouchableOpacity onPress={onPress} onPressIn={onPressIn} onPressOut={onPressOut}>
        <View style={styles.navContent}>
          <Ionicons name={icon} size={24} color={BUDGET_ACCENT} />
          <Text style={styles.navLabel}>{label}</Text>
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
};

// --- Main Screen Component ---
export default function BudgetDashboard() {
  const router = useRouter();
  const [banks, setBanks] = useState<Bank[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('All');

  useFocusEffect(
    useCallback(() => {
      const loadData = async () => {
        const banksData = await AsyncStorage.getItem('banks');
        setBanks(banksData ? JSON.parse(banksData) : []);
        const transactionsData = await AsyncStorage.getItem('transactions');
        setTransactions(transactionsData ? JSON.parse(transactionsData) : []);
      };
      loadData();
    }, [])
  );

  const totalBalance = banks.reduce((acc, b) => acc + (b.balance || 0), 0);

  const thisMonth = new Date().getMonth();

  const categories = useMemo(() => {
    const uniqueCategories = new Set(transactions.map(t => t.category));
    return ['All', ...Array.from(uniqueCategories)];
  }, [transactions]);

  const filteredMonthlyTransactions = useMemo(() => {
    return transactions.filter(t => {
      const transactionMonth = new Date(t.date).getMonth();
      const isThisMonth = transactionMonth === thisMonth;
      const isSelectedCategory = selectedCategory === 'All' || t.category === selectedCategory;
      return isThisMonth && isSelectedCategory;
    });
  }, [transactions, thisMonth, selectedCategory]);

  const incomeSum = filteredMonthlyTransactions
    .filter(t => t.type === 'income')
    .reduce((acc, t) => acc + t.amount, 0);
  const expenseSum = filteredMonthlyTransactions
    .filter(t => t.type === 'expense')
    .reduce((acc, t) => acc + t.amount, 0);

  const pieData = [
    { value: incomeSum || 0, color: BUDGET_ACCENT, text: `PKR ${incomeSum}` },
    { value: expenseSum || 0, color: '#ff4757', text: `PKR ${expenseSum}` },
  ];

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
      <Text style={styles.header}>Budget Dashboard</Text>

      <StatCard label="Total Balance" value={formatCurrency(totalBalance)} />

      <View style={styles.card}>
        <View style={styles.pieContainer}>
          <PieChart
            data={pieData}
            donut
            radius={width / 4}
            innerRadius={width / 6}
            showText={false}
            focusOnPress
            centerLabelComponent={() => (
              <View>
                <Text style={styles.pieCenterLabel}>Net</Text>
                <Text style={[styles.pieCenterValue, { color: incomeSum - expenseSum >= 0 ? BUDGET_ACCENT : '#ff4757' }]}>
                  {formatCurrency(incomeSum - expenseSum)}
                </Text>
              </View>
            )}
          />
        </View>
        <Text style={styles.cardLabel}>This Months Flow</Text>
        <CustomPicker
          selectedValue={selectedCategory}
          onValueChange={(itemValue) => setSelectedCategory(itemValue)}
          items={categories.map(cat => ({ label: cat, value: cat }))}
        />
        <View style={styles.legendContainer}>
          <View style={styles.legendItem}>
            <View style={[styles.legendDot, { backgroundColor: BUDGET_ACCENT }]} />
            <Text style={styles.legendText}>Income: {formatCurrency(incomeSum)}</Text>
          </View>
          <View style={styles.legendItem}>
            <View style={[styles.legendDot, { backgroundColor: '#ff4757' }]} />
            <Text style={styles.legendText}>Expenses: {formatCurrency(expenseSum)}</Text>
          </View>
        </View>
      </View>

      <View style={styles.navRow}>
        <View style={styles.summaryCard}>
          <Text style={styles.cardLabel}>Bank Summary</Text>
          <View style={styles.navCardContent}>
            {banks.length > 0 ? (
              banks.map((bank, index) => (
                <View key={index} style={styles.navCardItem}>
                  <Text style={styles.navCardText}>{bank.name}</Text>
                  <Text style={styles.navCardText}>{formatCurrency(bank.balance)}</Text>
                </View>
              ))
            ) : (
              <Text style={styles.navCardText}>No banks added yet.</Text>
            )}
          </View>
          <NavCard label="Manage Banks" icon="wallet-outline" onPress={() => router.push('/budget/banks')} />
        </View>
        <View style={styles.summaryCard}>
          <Text style={styles.cardLabel}>Recent Transactions</Text>
          <View style={styles.navCardContent}>
            {transactions.length > 0 ? (
              transactions
                .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
                .slice(0, 5)
                .map((transaction, index) => (
                  <View key={index} style={styles.navCardItem}>
                    <Text style={styles.navCardText}>{transaction.title}</Text>
                    <Text style={[styles.navCardText, { color: transaction.type === 'income' ? BUDGET_ACCENT : '#ff4757' }]}>
                      {transaction.type === 'expense' ? '-' : '+'}{formatCurrency(transaction.amount)}
                    </Text>
                  </View>
                ))
            ) : (
              <Text style={styles.navCardText}>No transactions yet.</Text>
            )}
          </View>
          <NavCard label="All Transactions" icon="list-outline" onPress={() => router.push('/budget/transactions')} />
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
    paddingTop: 40,
  },
  contentContainer: {
    padding: 16,
    paddingBottom: 100,
  },
  header: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#fff',
    textAlign: 'center',
    marginVertical: 20,
  },
  card: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 15,
    padding: 20,
    marginVertical: 10,
  },
  cardLabel: {
    fontSize: 18,
    color: '#ccc',
    marginBottom: 8,
  },
  cardValue: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#fff',
  },
  pieContainer: {
    alignItems: 'center',
    marginVertical: 20,
  },
  pieCenterLabel: {
    textAlign: 'center',
    color: '#ccc',
    fontSize: 16,
  },
  pieCenterValue: {
    textAlign: 'center',
    fontSize: 20,
    fontWeight: 'bold',
  },
  legendContainer: {
    flexDirection: 'column',
    alignItems: 'flex-start',
    marginTop: 16,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  legendDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginRight: 8,
  },
  legendText: {
    color: '#fff',
    fontSize: 14,
  },
  navRow: {
    flexDirection: 'column',
    justifyContent: 'space-between',
    marginVertical: 10,
  },
  summaryCard: {
    width: '100%',
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 15,
    padding: 20,
    marginVertical: 10,
    justifyContent: 'space-between',
  },
  navCard: {
    width: '100%',
    marginTop: 10,
  },
  navContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  navLabel: {
    color: '#fff',
    fontSize: 16,
    marginLeft: 12,
  },
  navCardContent: {
    marginTop: 12,
  },
  navCardItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginVertical: 4,
  },
  navCardText: {
    color: '#ccc',
    fontSize: 12,
  },
});