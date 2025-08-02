import { banks, transactions } from './data';
import { Bank, Transaction } from './types';

export const getTransactions = (): Promise<Transaction[]> => {
  return new Promise(resolve => {
    setTimeout(() => {
      resolve(transactions);
    }, 500);
  });
};

export const getBanks = (): Promise<Bank[]> => {
  return new Promise(resolve => {
    setTimeout(() => {
      resolve(banks);
    }, 500);
  });
};

// utils/budget.ts

export function formatDate(dateString: string): string {
  const date = new Date(dateString);
  const day = date.getDate().toString().padStart(2, '0');
  const month = date.toLocaleString('default', { month: 'short' });
  const year = date.getFullYear();
  return `${day} ${month} ${year}`;
}

export function formatCurrency(amount: number): string {
  return amount.toLocaleString('en-PK', {
    style: 'currency',
    currency: 'PKR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  });
}
