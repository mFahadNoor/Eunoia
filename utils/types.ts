export interface Transaction {
  id: string;
  name: string;
  amount: number;
  date: string;
  category: string;
  bankId: string;
}

export interface Bank {
  id: string;
  name: string;
  balance: number;
}