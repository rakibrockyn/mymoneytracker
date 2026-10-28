import React, { createContext, useContext, useState, useEffect, useMemo, useCallback } from 'react';
import {
  Account,
  Transaction,
  Category,
  Budget,
  Debt,
  Bill,
  SavingsGoal,
  UserSettings,
  FilterOptions,
} from '../types';
import { DEFAULT_CATEGORIES } from '../data/bangladeshDefaults';
import {
  INITIAL_USER_SETTINGS,
  DEMO_ACCOUNTS,
  DEMO_TRANSACTIONS,
  DEMO_BUDGETS,
  DEMO_DEBTS,
  DEMO_BILLS,
  DEMO_SAVINGS_GOALS,
} from '../data/initialDemoData';
import {
  calculateAccountBalances,
  calculatePeriodSummary,
  calculateNetWorth,
  filterTransactionsByDate,
  detectDuplicateTransaction,
  PeriodSummary,
  NetWorthSummary,
} from '../utils/financeEngine';
import { FullAppData } from '../utils/exportUtils';

interface FinanceContextType {
  // Data State
  accounts: Account[];
  transactions: Transaction[];
  categories: Category[];
  budgets: Budget[];
  debts: Debt[];
  bills: Bill[];
  savingsGoals: SavingsGoal[];
  settings: UserSettings;
  isDemoData: boolean;

  // Real-time Calculated Metrics
  accountBalances: Record<string, number>;
  totalAvailableCash: number;
  periodSummary: PeriodSummary;
  netWorthSummary: NetWorthSummary;
  filteredTransactions: Transaction[];

  // Active filters & navigation
  activeTab: 'home' | 'transactions' | 'budgets' | 'debts' | 'reports';
  setActiveTab: (tab: 'home' | 'transactions' | 'budgets' | 'debts' | 'reports') => void;
  filters: FilterOptions;
  setFilters: React.Dispatch<React.SetStateAction<FilterOptions>>;

  // Actions - Transactions
  addTransaction: (tx: Omit<Transaction, 'id' | 'createdAt'>, force?: boolean) => { success: boolean; duplicateWarning?: Transaction };
  updateTransaction: (id: string, updates: Partial<Transaction>) => void;
  deleteTransaction: (id: string) => void;

  // Actions - Accounts
  addAccount: (acc: Omit<Account, 'id' | 'createdAt' | 'balance'>) => void;
  updateAccount: (id: string, updates: Partial<Account>) => void;
  deleteAccount: (id: string) => void;

  // Actions - Categories
  addCategory: (cat: Omit<Category, 'id'>) => void;

  // Actions - Budgets
  setCategoryBudget: (categoryId: string, amount: number, monthYear?: string, carryForward?: boolean) => void;
  deleteCategoryBudget: (id: string) => void;

  // Actions - Debts
  addDebt: (debt: Omit<Debt, 'id' | 'createdAt' | 'repayments'>) => void;
  updateDebt: (id: string, updates: Partial<Debt>) => void;
  recordDebtRepayment: (debtId: string, payment: { amount: number; principal: number; interest: number; accountId: string; date: string; notes?: string }) => void;
  deleteDebt: (id: string) => void;

  // Actions - Bills
  addBill: (bill: Omit<Bill, 'id'>) => void;
  updateBill: (id: string, updates: Partial<Bill>) => void;
  markBillAsPaid: (billId: string, accountId: string, date?: string) => void;
  deleteBill: (id: string) => void;

  // Actions - Savings Goals
  addSavingsGoal: (goal: Omit<SavingsGoal, 'id' | 'createdAt' | 'currentAmount'>) => void;
  depositToSavingsGoal: (goalId: string, amount: number, fromAccountId: string, notes?: string) => void;
  withdrawFromSavingsGoal: (goalId: string, amount: number, toAccountId: string, notes?: string) => void;
  deleteSavingsGoal: (id: string) => void;

  // Actions - System & Data Management
  resetToCleanState: () => void;
  loadDemoData: () => void;
  updateSettings: (updates: Partial<UserSettings>) => void;
  importAppData: (data: FullAppData) => boolean;

  // Active Modals & Dialogs
  isAddTxModalOpen: boolean;
  setIsAddTxModalOpen: (open: boolean) => void;
  presetTxType: Transaction['type'];
  setPresetTxType: (type: Transaction['type']) => void;
  selectedTxForDetail: Transaction | null;
  setSelectedTxForDetail: (tx: Transaction | null) => void;
  isAccountsModalOpen: boolean;
  setIsAccountsModalOpen: (open: boolean) => void;
  isBillsModalOpen: boolean;
  setIsBillsModalOpen: (open: boolean) => void;
  isSavingsModalOpen: boolean;
  setIsSavingsModalOpen: (open: boolean) => void;
  isSettingsModalOpen: boolean;
  setIsSettingsModalOpen: (open: boolean) => void;
  isSupabaseGuideOpen: boolean;
  setIsSupabaseGuideOpen: (open: boolean) => void;
  isMobileBuildGuideOpen: boolean;
  setIsMobileBuildGuideOpen: (open: boolean) => void;
  isLoanCalcOpen: boolean;
  setIsLoanCalcOpen: (open: boolean) => void;
  selectedDebtForRepay: Debt | null;
  setSelectedDebtForRepay: (debt: Debt | null) => void;
  quickTransferModalOpen: boolean;
  setQuickTransferModalOpen: (open: boolean) => void;
}

const STORAGE_KEYS = {
  ACCOUNTS: 'moneytrack_bd_accounts_v1',
  TRANSACTIONS: 'moneytrack_bd_transactions_v1',
  CATEGORIES: 'moneytrack_bd_categories_v1',
  BUDGETS: 'moneytrack_bd_budgets_v1',
  DEBTS: 'moneytrack_bd_debts_v1',
  BILLS: 'moneytrack_bd_bills_v1',
  SAVINGS: 'moneytrack_bd_savings_v1',
  SETTINGS: 'moneytrack_bd_settings_v1',
  IS_DEMO: 'moneytrack_bd_is_demo_v1',
};

const FinanceContext = createContext<FinanceContextType | undefined>(undefined);

export const FinanceProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Load initial states from LocalStorage or default to Dhaka demo
  const [isDemoData, setIsDemoData] = useState<boolean>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.IS_DEMO);
    return saved !== null ? JSON.parse(saved) : true;
  });

  const [settings, setSettings] = useState<UserSettings>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.SETTINGS);
    return saved ? JSON.parse(saved) : INITIAL_USER_SETTINGS;
  });

  const [accounts, setAccounts] = useState<Account[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.ACCOUNTS);
    return saved ? JSON.parse(saved) : DEMO_ACCOUNTS;
  });

  const [transactions, setTransactions] = useState<Transaction[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.TRANSACTIONS);
    return saved ? JSON.parse(saved) : DEMO_TRANSACTIONS;
  });

  const [categories, setCategories] = useState<Category[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.CATEGORIES);
    return saved ? JSON.parse(saved) : DEFAULT_CATEGORIES;
  });

  const [budgets, setBudgets] = useState<Budget[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.BUDGETS);
    return saved ? JSON.parse(saved) : DEMO_BUDGETS;
  });

  const [debts, setDebts] = useState<Debt[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.DEBTS);
    return saved ? JSON.parse(saved) : DEMO_DEBTS;
  });

  const [bills, setBills] = useState<Bill[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.BILLS);
    return saved ? JSON.parse(saved) : DEMO_BILLS;
  });

  const [savingsGoals, setSavingsGoals] = useState<SavingsGoal[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.SAVINGS);
    return saved ? JSON.parse(saved) : DEMO_SAVINGS_GOALS;
  });

  // UI Navigation & Modals
  const [activeTab, setActiveTab] = useState<'home' | 'transactions' | 'budgets' | 'debts' | 'reports'>('home');
  const [isAddTxModalOpen, setIsAddTxModalOpen] = useState(false);
  const [presetTxType, setPresetTxType] = useState<Transaction['type']>('expense');
  const [selectedTxForDetail, setSelectedTxForDetail] = useState<Transaction | null>(null);
  const [isAccountsModalOpen, setIsAccountsModalOpen] = useState(false);
  const [isBillsModalOpen, setIsBillsModalOpen] = useState(false);
  const [isSavingsModalOpen, setIsSavingsModalOpen] = useState(false);
  const [isSettingsModalOpen, setIsSettingsModalOpen] = useState(false);
  const [isSupabaseGuideOpen, setIsSupabaseGuideOpen] = useState(false);
  const [isMobileBuildGuideOpen, setIsMobileBuildGuideOpen] = useState(false);
  const [isLoanCalcOpen, setIsLoanCalcOpen] = useState(false);
  const [selectedDebtForRepay, setSelectedDebtForRepay] = useState<Debt | null>(null);
  const [quickTransferModalOpen, setQuickTransferModalOpen] = useState(false);

  // Filters
  const [filters, setFilters] = useState<FilterOptions>({
    period: 'month',
    type: 'all',
    accountId: 'all',
    categoryId: 'all',
    searchQuery: '',
    sortBy: 'date_desc',
  });

  // Persist to LocalStorage on changes
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
  }, [settings]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.ACCOUNTS, JSON.stringify(accounts));
  }, [accounts]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.TRANSACTIONS, JSON.stringify(transactions));
  }, [transactions]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.CATEGORIES, JSON.stringify(categories));
  }, [categories]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.BUDGETS, JSON.stringify(budgets));
  }, [budgets]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.DEBTS, JSON.stringify(debts));
  }, [debts]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.BILLS, JSON.stringify(bills));
  }, [bills]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.SAVINGS, JSON.stringify(savingsGoals));
  }, [savingsGoals]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.IS_DEMO, JSON.stringify(isDemoData));
  }, [isDemoData]);

  // Reconciled Account Balances
  const accountBalances = useMemo(() => {
    return calculateAccountBalances(accounts, transactions);
  }, [accounts, transactions]);

  // Total Available Cash
  const totalAvailableCash = useMemo(() => {
    return Object.values(accountBalances).reduce((acc, curr) => acc + Math.max(0, curr), 0);
  }, [accountBalances]);

  // Filtered Transactions
  const filteredTransactions = useMemo(() => {
    let result = filterTransactionsByDate(
      transactions,
      filters.period,
      filters.startDate,
      filters.endDate
    );

    if (filters.type && filters.type !== 'all') {
      result = result.filter((tx) => tx.type === filters.type);
    }

    if (filters.accountId && filters.accountId !== 'all') {
      result = result.filter(
        (tx) => tx.fromAccountId === filters.accountId || tx.toAccountId === filters.accountId
      );
    }

    if (filters.categoryId && filters.categoryId !== 'all') {
      result = result.filter((tx) => tx.categoryId === filters.categoryId);
    }

    if (filters.searchQuery?.trim()) {
      const q = filters.searchQuery.toLowerCase();
      result = result.filter(
        (tx) =>
          tx.description.toLowerCase().includes(q) ||
          tx.subcategory?.toLowerCase().includes(q) ||
          tx.amount.toString().includes(q) ||
          tx.tags?.some((t) => t.toLowerCase().includes(q))
      );
    }

    // Sorting
    result.sort((a, b) => {
      if (filters.sortBy === 'date_asc') return new Date(a.date).getTime() - new Date(b.date).getTime();
      if (filters.sortBy === 'amount_desc') return b.amount - a.amount;
      if (filters.sortBy === 'amount_asc') return a.amount - b.amount;
      // Default: date_desc
      return new Date(b.date).getTime() - new Date(a.date).getTime();
    });

    return result;
  }, [transactions, filters]);

  // Period Summary
  const periodSummary = useMemo(() => {
    return calculatePeriodSummary(filteredTransactions);
  }, [filteredTransactions]);

  // Net Worth Summary
  const netWorthSummary = useMemo(() => {
    return calculateNetWorth(accountBalances, savingsGoals, debts);
  }, [accountBalances, savingsGoals, debts]);

  // Transaction Actions
  const addTransaction = useCallback(
    (txData: Omit<Transaction, 'id' | 'createdAt'>, force = false) => {
      // Duplicate detection if enabled
      if (settings.autoDetectDuplicates && !force) {
        const potentialDup = detectDuplicateTransaction(txData, transactions);
        if (potentialDup) {
          return { success: false, duplicateWarning: potentialDup };
        }
      }

      const newTx: Transaction = {
        ...txData,
        id: `tx_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
        createdAt: new Date().toISOString(),
      };

      setTransactions((prev) => [newTx, ...prev]);

      // If it's a savings deposit, increment savings goal
      if (newTx.type === 'savings_deposit' && newTx.savingsGoalId) {
        setSavingsGoals((prev) =>
          prev.map((g) =>
            g.id === newTx.savingsGoalId
              ? { ...g, currentAmount: (Number(g.currentAmount) || 0) + Number(newTx.amount) }
              : g
          )
        );
      }

      // If it's a savings withdrawal, decrement savings goal
      if (newTx.type === 'savings_withdrawal' && newTx.savingsGoalId) {
        setSavingsGoals((prev) =>
          prev.map((g) =>
            g.id === newTx.savingsGoalId
              ? { ...g, currentAmount: Math.max(0, (Number(g.currentAmount) || 0) - Number(newTx.amount)) }
              : g
          )
        );
      }

      // If it's a debt repayment with debtId, update outstanding balance
      if (newTx.type === 'debt_repayment' && newTx.debtId) {
        const princ = Number(newTx.principalAmount) || Number(newTx.amount);
        setDebts((prev) =>
          prev.map((d) => {
            if (d.id === newTx.debtId) {
              const newBal = Math.max(0, d.outstandingBalance - princ);
              const repRecord = {
                id: `rep_${Date.now()}`,
                date: newTx.date,
                amount: newTx.amount,
                principal: princ,
                interest: Number(newTx.interestAmount) || 0,
                notes: newTx.notes,
                accountId: newTx.fromAccountId,
              };
              return {
                ...d,
                outstandingBalance: newBal,
                status: newBal <= 0 ? 'paid' : 'active',
                repayments: [repRecord, ...d.repayments],
              };
            }
            return d;
          })
        );
      }

      return { success: true };
    },
    [transactions, settings.autoDetectDuplicates]
  );

  const updateTransaction = useCallback((id: string, updates: Partial<Transaction>) => {
    setTransactions((prev) =>
      prev.map((tx) => (tx.id === id ? { ...tx, ...updates } : tx))
    );
  }, []);

  const deleteTransaction = useCallback((id: string) => {
    setTransactions((prev) => prev.filter((tx) => tx.id !== id));
  }, []);

  // Account Actions
  const addAccount = useCallback((acc: Omit<Account, 'id' | 'createdAt' | 'balance'>) => {
    const newAcc: Account = {
      ...acc,
      id: `acc_${Date.now()}`,
      balance: acc.openingBalance,
      createdAt: new Date().toISOString(),
    };
    setAccounts((prev) => [...prev, newAcc]);
  }, []);

  const updateAccount = useCallback((id: string, updates: Partial<Account>) => {
    setAccounts((prev) =>
      prev.map((acc) => (acc.id === id ? { ...acc, ...updates } : acc))
    );
  }, []);

  const deleteAccount = useCallback((id: string) => {
    setAccounts((prev) => prev.filter((acc) => acc.id !== id));
  }, []);

  // Category Actions
  const addCategory = useCallback((cat: Omit<Category, 'id'>) => {
    const newCat: Category = {
      ...cat,
      id: `cat_custom_${Date.now()}`,
      isCustom: true,
    };
    setCategories((prev) => [...prev, newCat]);
  }, []);

  // Budget Actions
  const setCategoryBudget = useCallback(
    (categoryId: string, amount: number, monthYear = '2026-10', carryForward = false) => {
      setBudgets((prev) => {
        const existing = prev.find((b) => b.categoryId === categoryId && b.monthYear === monthYear);
        if (existing) {
          return prev.map((b) =>
            b.id === existing.id ? { ...b, monthlyAmount: amount, carryForward } : b
          );
        }
        return [
          ...prev,
          {
            id: `b_${Date.now()}`,
            categoryId,
            monthlyAmount: amount,
            monthYear,
            carryForward,
          },
        ];
      });
    },
    []
  );

  const deleteCategoryBudget = useCallback((id: string) => {
    setBudgets((prev) => prev.filter((b) => b.id !== id));
  }, []);

  // Debt Actions
  const addDebt = useCallback((debt: Omit<Debt, 'id' | 'createdAt' | 'repayments'>) => {
    const newDebt: Debt = {
      ...debt,
      id: `debt_${Date.now()}`,
      repayments: [],
      createdAt: new Date().toISOString(),
    };
    setDebts((prev) => [newDebt, ...prev]);
  }, []);

  const updateDebt = useCallback((id: string, updates: Partial<Debt>) => {
    setDebts((prev) => prev.map((d) => (d.id === id ? { ...d, ...updates } : d)));
  }, []);

  const recordDebtRepayment = useCallback(
    (
      debtId: string,
      payment: { amount: number; principal: number; interest: number; accountId: string; date: string; notes?: string }
    ) => {
      const debt = debts.find((d) => d.id === debtId);
      if (!debt) return;

      // Automatically create a debt_repayment transaction
      addTransaction(
        {
          date: payment.date,
          type: 'debt_repayment',
          amount: payment.amount,
          principalAmount: payment.principal,
          interestAmount: payment.interest,
          debtId,
          categoryId: payment.interest > 0 ? 'cat_debt_interest' : '',
          fromAccountId: payment.accountId,
          description: `Repayment for ${debt.title}`,
          notes: payment.notes,
        },
        true
      );
    },
    [debts, addTransaction]
  );

  const deleteDebt = useCallback((id: string) => {
    setDebts((prev) => prev.filter((d) => d.id !== id));
  }, []);

  // Bill Actions
  const addBill = useCallback((bill: Omit<Bill, 'id'>) => {
    const newBill: Bill = {
      ...bill,
      id: `bill_${Date.now()}`,
    };
    setBills((prev) => [...prev, newBill]);
  }, []);

  const updateBill = useCallback((id: string, updates: Partial<Bill>) => {
    setBills((prev) => prev.map((b) => (b.id === id ? { ...b, ...updates } : b)));
  }, []);

  const markBillAsPaid = useCallback(
    (billId: string, accountId: string, date = new Date().toISOString().slice(0, 16)) => {
      const bill = bills.find((b) => b.id === billId);
      if (!bill) return;

      // Create an expense transaction for the bill payment
      addTransaction(
        {
          date,
          type: 'expense',
          amount: bill.amountDue,
          categoryId: 'cat_utilities',
          subcategory: bill.category,
          fromAccountId: accountId,
          description: `Bill Payment: ${bill.name}`,
          notes: `Paid on ${date.slice(0, 10)}`,
        },
        true
      );

      // Update bill status
      setBills((prev) =>
        prev.map((b) =>
          b.id === billId ? { ...b, status: 'paid', lastPaidDate: date.slice(0, 10) } : b
        )
      );
    },
    [bills, addTransaction]
  );

  const deleteBill = useCallback((id: string) => {
    setBills((prev) => prev.filter((b) => b.id !== id));
  }, []);

  // Savings Goal Actions
  const addSavingsGoal = useCallback((goal: Omit<SavingsGoal, 'id' | 'createdAt' | 'currentAmount'>) => {
    const newGoal: SavingsGoal = {
      ...goal,
      id: `goal_${Date.now()}`,
      currentAmount: 0,
      createdAt: new Date().toISOString(),
    };
    setSavingsGoals((prev) => [...prev, newGoal]);
  }, []);

  const depositToSavingsGoal = useCallback(
    (goalId: string, amount: number, fromAccountId: string, notes?: string) => {
      const goal = savingsGoals.find((g) => g.id === goalId);
      if (!goal) return;

      addTransaction(
        {
          date: new Date().toISOString().slice(0, 16),
          type: 'savings_deposit',
          amount,
          savingsGoalId: goalId,
          categoryId: '',
          fromAccountId,
          description: `Deposit to ${goal.name}`,
          notes,
        },
        true
      );
    },
    [savingsGoals, addTransaction]
  );

  const withdrawFromSavingsGoal = useCallback(
    (goalId: string, amount: number, toAccountId: string, notes?: string) => {
      const goal = savingsGoals.find((g) => g.id === goalId);
      if (!goal) return;

      addTransaction(
        {
          date: new Date().toISOString().slice(0, 16),
          type: 'savings_withdrawal',
          amount,
          savingsGoalId: goalId,
          categoryId: '',
          toAccountId,
          description: `Withdrawal from ${goal.name}`,
          notes,
        },
        true
      );
    },
    [savingsGoals, addTransaction]
  );

  const deleteSavingsGoal = useCallback((id: string) => {
    setSavingsGoals((prev) => prev.filter((g) => g.id !== id));
  }, []);

  // System & Reset Actions
  const resetToCleanState = useCallback(() => {
    setIsDemoData(false);
    setTransactions([]);
    setBudgets([]);
    setDebts([]);
    setBills([]);
    setSavingsGoals([]);
    // Setup clean default accounts with 0 balance
    const cleanAccounts: Account[] = [
      {
        id: 'acc_cash_clean',
        name: 'Cash in Hand (নগদ টাকা)',
        type: 'cash',
        openingBalance: 0,
        balance: 0,
        color: '#059669',
        icon: 'Banknote',
        isDefault: true,
        createdAt: new Date().toISOString(),
      },
      {
        id: 'acc_bkash_clean',
        name: 'bKash Personal',
        type: 'bkash',
        openingBalance: 0,
        balance: 0,
        color: '#e11d48',
        icon: 'Smartphone',
        createdAt: new Date().toISOString(),
      },
    ];
    setAccounts(cleanAccounts);
  }, []);

  const loadDemoData = useCallback(() => {
    setIsDemoData(true);
    setAccounts(DEMO_ACCOUNTS);
    setTransactions(DEMO_TRANSACTIONS);
    setBudgets(DEMO_BUDGETS);
    setDebts(DEMO_DEBTS);
    setBills(DEMO_BILLS);
    setSavingsGoals(DEMO_SAVINGS_GOALS);
  }, []);

  const updateSettings = useCallback((updates: Partial<UserSettings>) => {
    setSettings((prev) => ({ ...prev, ...updates }));
  }, []);

  const importAppData = useCallback((data: FullAppData): boolean => {
    try {
      if (data.accounts) setAccounts(data.accounts);
      if (data.transactions) setTransactions(data.transactions);
      if (data.categories) setCategories(data.categories);
      if (data.budgets) setBudgets(data.budgets);
      if (data.debts) setDebts(data.debts);
      if (data.bills) setBills(data.bills);
      if (data.savingsGoals) setSavingsGoals(data.savingsGoals);
      if (data.settings) setSettings(data.settings);
      setIsDemoData(false);
      return true;
    } catch (e) {
      console.error('Failed to import data', e);
      return false;
    }
  }, []);

  return (
    <FinanceContext.Provider
      value={{
        accounts,
        transactions,
        categories,
        budgets,
        debts,
        bills,
        savingsGoals,
        settings,
        isDemoData,

        accountBalances,
        totalAvailableCash,
        periodSummary,
        netWorthSummary,
        filteredTransactions,

        activeTab,
        setActiveTab,
        filters,
        setFilters,

        addTransaction,
        updateTransaction,
        deleteTransaction,

        addAccount,
        updateAccount,
        deleteAccount,

        addCategory,
        setCategoryBudget,
        deleteCategoryBudget,

        addDebt,
        updateDebt,
        recordDebtRepayment,
        deleteDebt,

        addBill,
        updateBill,
        markBillAsPaid,
        deleteBill,

        addSavingsGoal,
        depositToSavingsGoal,
        withdrawFromSavingsGoal,
        deleteSavingsGoal,

        resetToCleanState,
        loadDemoData,
        updateSettings,
        importAppData,

        isAddTxModalOpen,
        setIsAddTxModalOpen,
        presetTxType,
        setPresetTxType,
        selectedTxForDetail,
        setSelectedTxForDetail,
        isAccountsModalOpen,
        setIsAccountsModalOpen,
        isBillsModalOpen,
        setIsBillsModalOpen,
        isSavingsModalOpen,
        setIsSavingsModalOpen,
        isSettingsModalOpen,
        setIsSettingsModalOpen,
        isSupabaseGuideOpen,
        setIsSupabaseGuideOpen,
        isMobileBuildGuideOpen,
        setIsMobileBuildGuideOpen,
        isLoanCalcOpen,
        setIsLoanCalcOpen,
        selectedDebtForRepay,
        setSelectedDebtForRepay,
        quickTransferModalOpen,
        setQuickTransferModalOpen,
      }}
    >
      {children}
    </FinanceContext.Provider>
  );
};

export const useFinance = (): FinanceContextType => {
  const context = useContext(FinanceContext);
  if (!context) {
    throw new Error('useFinance must be used within a FinanceProvider');
  }
  return context;
};
