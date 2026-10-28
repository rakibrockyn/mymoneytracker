export type AccountType = 'cash' | 'bank' | 'bkash' | 'nagad' | 'rocket' | 'upay' | 'other';

export interface Account {
  id: string;
  name: string;
  type: AccountType;
  accountNumber?: string;
  institutionName?: string;
  balance: number; // in BDT
  openingBalance: number;
  color: string;
  icon: string;
  isDefault?: boolean;
  notes?: string;
  createdAt: string;
}

export type TransactionType =
  | 'income'
  | 'expense'
  | 'transfer'
  | 'debt_received'
  | 'debt_repayment'
  | 'savings_deposit'
  | 'savings_withdrawal'
  | 'refund';

export interface Transaction {
  id: string;
  date: string; // ISO string YYYY-MM-DDTHH:mm
  type: TransactionType;
  amount: number; // in BDT
  categoryId: string;
  subcategory?: string;
  fromAccountId?: string; // for expense, transfer, debt_repayment, savings_deposit
  toAccountId?: string;   // for income, transfer, debt_received, savings_withdrawal, refund
  description: string;
  notes?: string;
  receiptPhotoUrl?: string;
  tags?: string[];
  debtId?: string;
  principalAmount?: number;
  interestAmount?: number;
  savingsGoalId?: string;
  originalExpenseId?: string;
  isRecurring?: boolean;
  recurringFrequency?: 'daily' | 'weekly' | 'monthly';
  createdAt: string;
}

export interface Category {
  id: string;
  name: string;
  bengaliName?: string;
  type: 'income' | 'expense';
  icon: string;
  color: string;
  subcategories: string[];
  isCustom?: boolean;
}

export interface Budget {
  id: string;
  categoryId: string;
  monthlyAmount: number;
  monthYear: string; // 'YYYY-MM'
  carryForward?: boolean;
  carriedAmount?: number;
}

export type DebtDirection = 'borrowed' | 'lent'; // borrowed = I owe them, lent = they owe me

export interface DebtRepaymentRecord {
  id: string;
  date: string;
  amount: number;
  principal: number;
  interest: number;
  notes?: string;
  accountId?: string;
}

export interface Debt {
  id: string;
  title: string;
  personName: string;
  direction: DebtDirection;
  originalAmount: number;
  outstandingBalance: number;
  interestRate: number; // percentage
  interestType: 'annual' | 'monthly' | 'none';
  startDate: string;
  dueDate?: string;
  minimumPayment?: number;
  status: 'active' | 'paid' | 'defaulted';
  notes?: string;
  repayments: DebtRepaymentRecord[];
  createdAt: string;
}

export interface Bill {
  id: string;
  name: string;
  bengaliName?: string;
  category: string;
  amountDue: number;
  dueDate: string; // YYYY-MM-DD
  status: 'unpaid' | 'paid' | 'overdue';
  recurringSchedule: 'monthly' | 'quarterly' | 'yearly' | 'one-time';
  paymentAccountId?: string;
  lastPaidDate?: string;
  notes?: string;
}

export interface SavingsGoal {
  id: string;
  name: string;
  bengaliName?: string;
  targetAmount: number;
  currentAmount: number;
  deadline?: string; // YYYY-MM-DD
  category: 'emergency' | 'hajj' | 'education' | 'travel' | 'gadget' | 'family' | 'business' | 'other';
  icon: string;
  color: string;
  notes?: string;
  createdAt: string;
}

export interface UserSettings {
  userName: string;
  userEmail: string;
  phone?: string;
  currencySymbol: string;
  useBengaliNumerals: boolean;
  isPinLocked: boolean;
  pinCode?: string;
  defaultAccountId: string;
  autoDetectDuplicates: boolean;
  deviceViewMode: 'mobile' | 'responsive';
  theme: 'forest' | 'dark' | 'light';
  monthlyOverallBudgetLimit: number;
  lastBackupDate?: string;
}

export interface FilterOptions {
  period: 'today' | 'week' | 'month' | 'year' | 'custom' | 'all';
  startDate?: string;
  endDate?: string;
  type?: TransactionType | 'all';
  accountId?: string | 'all';
  categoryId?: string | 'all';
  searchQuery?: string;
  sortBy?: 'date_desc' | 'date_asc' | 'amount_desc' | 'amount_asc';
}
