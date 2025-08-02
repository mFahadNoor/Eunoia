import { Bank, Transaction } from './types';

export const banks: Bank[] = [
  {
    id: '1',
    name: 'Bank A',
    balance: 10000,
  },
  {
    id: '2',
    name: 'Bank B',
    balance: 20000,
  },
];

export const transactions: Transaction[] = [
  {
    id: '1',
    name: 'Groceries',
    amount: 100,
    date: '2024-07-20',
    category: 'Food',
    bankId: '1',
  },
  {
    id: '2',
    name: 'Gas',
    amount: 50,
    date: '2024-07-19',
    category: 'Transport',
    bankId: '1',
  },
  {
    id: '3',
    name: 'Dinner',
    amount: 75,
    date: '2024-07-18',
    category: 'Food',
    bankId: '2',
  },
  {
    id: '4',
    name: 'Movie tickets',
    amount: 30,
    date: '2024-07-17',
    category: 'Entertainment',
    bankId: '2',
  },
];