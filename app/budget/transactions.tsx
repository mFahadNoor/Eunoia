import { formatCurrency, formatDate } from '@/utils/budget';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect, useRouter } from 'expo-router';
import React, { useCallback, useState } from 'react';
import {
  Dimensions,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';

const { width, height } = Dimensions.get('window');

// --- Type Definition ---
interface Transaction {
  id: string;
  title: string;
  amount: number;
  date: string;
  type: 'income' | 'expense';
  category: string;
  bankId: string;
}

interface Bank {
  id: string;
  name: string;
  balance: number;
}



// --- Main Screen Component ---
export default function TransactionsScreen() {
  const [banks, setBanks] = useState<Bank[]>([]);
  useFocusEffect(
    useCallback(() => {
      const fetchBanks = async () => {
        const data = await AsyncStorage.getItem('banks');
        if (data) {
          setBanks(JSON.parse(data));
        }
      };
      fetchBanks();
    }, [])
  );
  const getBankName = (bankId: string): string => {
    const bank = banks.find(b => b.id === bankId);
    return bank ? bank.name : 'Unknown Bank';
  };
// --- Reusable Component ---
const TransactionCard = ({ transaction }: { transaction: Transaction }) => {
  const cardScale = useSharedValue(1);

  const onPressIn = () => {
    cardScale.value = withSpring(0.98);
  };

  const onPressOut = () => {
    cardScale.value = withSpring(1);
  };

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: cardScale.value }],
  }));

  const amountColor = transaction.type === 'income' ? styles.income : styles.expense;

  return (
    <Animated.View style={[styles.item, animatedStyle]}>
      <Pressable onPressIn={onPressIn} onPressOut={onPressOut}>
        <View style={styles.itemContent}>
          {/* Header: Category + Amount */}
          <View style={styles.itemHeader}>
            <Text style={styles.category}>{transaction.category}</Text>
            <Text style={[styles.amount, amountColor]}>
              {transaction.type === 'income' ? '+' : '-'}{formatCurrency(transaction.amount)}
            </Text>
          </View>

          {/* Optional Title */}
          {transaction.title ? (
            <Text style={styles.title}>{transaction.title}</Text>
          ) : null}

          {/* Footer: Date + Bank */}
          <View style={styles.itemFooter}>
            <Text style={styles.subtext}>{formatDate(transaction.date)}</Text>
            <Text style={styles.subtext}>{getBankName(transaction.bankId)}</Text>
          </View>
        </View>
      </Pressable>
    </Animated.View>
  );
};

  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const router = useRouter();

  useFocusEffect(
    useCallback(() => {
      loadTransactions();
    }, [])
  );

  const loadTransactions = async () => {
    try {
      const stored = await AsyncStorage.getItem('transactions');
      if (stored) {
        setTransactions(JSON.parse(stored).reverse());
      }
    } catch (err) {
      console.error('Failed to load transactions', err);
    }
  };

  return (
    <View style={styles.container}>
      {/* <LottieView
        source={require('../../assets/animations/cyberpunk-background.json')}
        autoPlay
        loop
        style={styles.lottieBackground}
      /> */}
      <Text style={styles.header}>All Transactions</Text>
      <FlatList
        data={transactions}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => <TransactionCard transaction={item} />}
        contentContainerStyle={{ paddingBottom: 100, paddingHorizontal: 16 }}
      />
      <TouchableOpacity
        onPress={() => router.push('/budget/addTransaction')}
        style={styles.fab}
      >
        <Ionicons name="add" size={32} color="#000" />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
    category: {
    fontSize: 16,
    fontWeight: 'bold',
    color: 'white',
    fontFamily: 'monospace',
    maxWidth: '60%', // Prevent overflow
  },
  title: {
    fontSize: 16,
    color: '#fff',
    fontFamily: 'monospace',
    marginVertical: 6,
    flexShrink: 1,
  },
  amount: {
    fontSize: 18,
    fontWeight: 'bold',
    fontFamily: 'monospace',
    flexShrink: 1,
    textAlign: 'right',
  },
  itemHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 6,
  },
  itemFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 10,
  },

  container: {
    flex: 1,
    backgroundColor: '#000',
    padding: 16,
    paddingTop: 40,
  },
  lottieBackground: {
    position: 'absolute',
    width: width,
    height: height,
    top: 0,
    left: 0,
  },
  header: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#fff',
    textAlign: 'center',
    marginVertical: 20,
    fontFamily: 'monospace',
    textShadowColor: '#38ef7d',
    textShadowOffset: { width: -1, height: 1 },
    textShadowRadius: 10,
  },
  item: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 15,
    marginVertical: 8,
    overflow: 'hidden',
  },
  itemContent: {
    padding: 16,
  },
  
  income: {
    color: '#00f2ff',
  },
  expense: {
    color: '#ff4757',
  },
  subtext: {
    fontSize: 14,
    color: '#ccc',
    fontFamily: 'monospace',
  },
  fab: {
    position: 'absolute',
    right: 30,
    bottom: 30,
    backgroundColor: '#38ef7d',
    width: 60,
    height: 60,
    borderRadius: 30,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#00f2ff',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 1,
    shadowRadius: 15,
    elevation: 10,
  },
});
