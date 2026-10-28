import { Account, Transaction, Budget, Debt, Bill, SavingsGoal } from '../types';

export interface CalculatedAccountBalance {
  accountId: string;
  calculatedBalance: number;
  totalIncome: number;
  totalExpense: number;
  totalTransfersIn: number;
  totalTransfersOut: number;
}

export interface PeriodSummary {
  totalIncome: number;
  totalExpenses: number;
  netCashFlow: number;
  savingsDeposits: number;
  savingsWithdrawals: number;
  netSavings: number;
  savingsRate: number; // percentage (0 - 100)
  debtRepaymentsPrincipal: number;
  debtRepaymentsInterest: number;
  totalDebtRepaid: number;
  borrowedNew: number;
}

export interface NetWorthSummary {
  totalAvailableCash: number;
  totalInSavingsGoals: number;
  totalLentToOthers: number; // Assets
  totalBorrowedDebts: number; // Liabilities
  netWorth: number; // (Cash + Savings + Lent) - Borrowed
}

export interface CategorySpending {
  categoryId: string;
  categoryName: string;
  color: string;
  icon: string;
  amount: number;
  percentage: number;
  budget?: number;
  remaining?: number;
  isOverBudget?: boolean;
}

/**
 * Reconcile each account balance strictly based on opening balance and all historical transactions
 */
export function calculateAccountBalances(
  accounts: Account[],
  transactions: Transaction[]
): Record<string, number> {
  const balances: Record<string, number> = {};

  // Initialize with opening balances
  for (const acc of accounts) {
    balances[acc.id] = Number(acc.openingBalance) || 0;
  }

  // Sort transactions chronologically
  const sorted = [...transactions].sort(
    (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
  );

  for (const tx of sorted) {
    const amount = Number(tx.amount) || 0;

    switch (tx.type) {
      case 'income':
        if (tx.toAccountId && balances[tx.toAccountId] !== undefined) {
          balances[tx.toAccountId] += amount;
        }
        break;

      case 'expense':
        if (tx.fromAccountId && balances[tx.fromAccountId] !== undefined) {
          balances[tx.fromAccountId] -= amount;
        }
        break;

      case 'transfer':
        if (tx.fromAccountId && balances[tx.fromAccountId] !== undefined) {
          balances[tx.fromAccountId] -= amount;
        }
        if (tx.toAccountId && balances[tx.toAccountId] !== undefined) {
          balances[tx.toAccountId] += amount;
        }
        break;

      case 'debt_received':
        // Borrowing money brings liquid cash into destination account
        if (tx.toAccountId && balances[tx.toAccountId] !== undefined) {
          balances[tx.toAccountId] += amount;
        }
        break;

      case 'debt_repayment':
        // Paying back debt leaves from source account
        if (tx.fromAccountId && balances[tx.fromAccountId] !== undefined) {
          balances[tx.fromAccountId] -= amount;
        }
        break;

      case 'savings_deposit':
        // Transfer to savings allocation leaves operating wallet
        if (tx.fromAccountId && balances[tx.fromAccountId] !== undefined) {
          balances[tx.fromAccountId] -= amount;
        }
        break;

      case 'savings_withdrawal':
        // Withdrawing from savings returns money into wallet
        if (tx.toAccountId && balances[tx.toAccountId] !== undefined) {
          balances[tx.toAccountId] += amount;
        }
        break;

      case 'refund':
        // Refund restores money back into account
        if (tx.toAccountId && balances[tx.toAccountId] !== undefined) {
          balances[tx.toAccountId] += amount;
        }
        break;
    }
  }

  return balances;
}

/**
 * Filter transactions by date range
 */
export function filterTransactionsByDate(
  transactions: Transaction[],
  period: 'today' | 'week' | 'month' | 'year' | 'custom' | 'all',
  customStart?: string,
  customEnd?: string
): Transaction[] {
  const now = new Date();

  return transactions.filter((tx) => {
    const txDate = new Date(tx.date);

    if (period === 'all') return true;

    if (period === 'today') {
      return (
        txDate.getDate() === now.getDate() &&
        txDate.getMonth() === now.getMonth() &&
        txDate.getFullYear() === now.getFullYear()
      );
    }

    if (period === 'week') {
      const oneWeekAgo = new Date(now);
      oneWeekAgo.setDate(now.getDate() - 7);
      return txDate >= oneWeekAgo && txDate <= now;
    }

    if (period === 'month') {
      return (
        txDate.getMonth() === now.getMonth() &&
        txDate.getFullYear() === now.getFullYear()
      );
    }

    if (period === 'year') {
      return txDate.getFullYear() === now.getFullYear();
    }

    if (period === 'custom' && customStart && customEnd) {
      const start = new Date(customStart);
      const end = new Date(customEnd);
      end.setHours(23, 59, 59, 999);
      return txDate >= start && txDate <= end;
    }

    return true;
  });
}

/**
 * Calculate comprehensive summary for a given set of transactions
 */
export function calculatePeriodSummary(transactions: Transaction[]): PeriodSummary {
  let totalIncome = 0;
  let totalExpenses = 0;
  let savingsDeposits = 0;
  let savingsWithdrawals = 0;
  let debtRepaymentsPrincipal = 0;
  let debtRepaymentsInterest = 0;
  let borrowedNew = 0;

  for (const tx of transactions) {
    const amount = Number(tx.amount) || 0;

    switch (tx.type) {
      case 'income':
        totalIncome += amount;
        break;

      case 'expense':
        totalExpenses += amount;
        break;

      case 'refund':
        // A refund reduces total expense
        totalExpenses = Math.max(0, totalExpenses - amount);
        break;

      case 'savings_deposit':
        savingsDeposits += amount;
        break;

      case 'savings_withdrawal':
        savingsWithdrawals += amount;
        break;

      case 'debt_received':
        borrowedNew += amount;
        break;

      case 'debt_repayment':
        const princ = Number(tx.principalAmount) || amount;
        const intr = Number(tx.interestAmount) || 0;
        debtRepaymentsPrincipal += princ;
        debtRepaymentsInterest += intr;
        // Interest on debt is an ordinary expense
        totalExpenses += intr;
        break;

      case 'transfer':
        // Internal transfer does NOT change income or expense
        break;
    }
  }

  const netSavings = savingsDeposits - savingsWithdrawals;
  const netCashFlow = totalIncome - totalExpenses;
  const totalDebtRepaid = debtRepaymentsPrincipal + debtRepaymentsInterest;

  // Savings rate = percentage of income allocated to savings and retained surplus
  const savingsRate =
    totalIncome > 0
      ? Math.min(100, Math.max(0, Math.round(((netSavings + Math.max(0, netCashFlow - netSavings)) / totalIncome) * 100)))
      : 0;

  return {
    totalIncome,
    totalExpenses,
    netCashFlow,
    savingsDeposits,
    savingsWithdrawals,
    netSavings,
    savingsRate,
    debtRepaymentsPrincipal,
    debtRepaymentsInterest,
    totalDebtRepaid,
    borrowedNew,
  };
}

/**
 * Calculate Total Net Worth (Assets minus Liabilities)
 */
export function calculateNetWorth(
  accountBalances: Record<string, number>,
  savingsGoals: SavingsGoal[],
  debts: Debt[]
): NetWorthSummary {
  const totalAvailableCash = Object.values(accountBalances).reduce(
    (sum, val) => sum + Math.max(0, val),
    0
  );

  const totalInSavingsGoals = savingsGoals.reduce(
    (sum, g) => sum + (Number(g.currentAmount) || 0),
    0
  );

  let totalLentToOthers = 0;
  let totalBorrowedDebts = 0;

  for (const d of debts) {
    if (d.status === 'active') {
      if (d.direction === 'lent') {
        totalLentToOthers += Number(d.outstandingBalance) || 0;
      } else {
        totalBorrowedDebts += Number(d.outstandingBalance) || 0;
      }
    }
  }

  const netWorth = totalAvailableCash + totalInSavingsGoals + totalLentToOthers - totalBorrowedDebts;

  return {
    totalAvailableCash,
    totalInSavingsGoals,
    totalLentToOthers,
    totalBorrowedDebts,
    netWorth,
  };
}

/**
 * Detect possible duplicate transaction (same amount, same account, within 15 minutes)
 */
export function detectDuplicateTransaction(
  newTx: Partial<Transaction>,
  existingTxs: Transaction[]
): Transaction | null {
  if (!newTx.amount || !newTx.date) return null;

  const newTime = new Date(newTx.date).getTime();
  const toleranceMs = 15 * 60 * 1000; // 15 minutes

  return (
    existingTxs.find((tx) => {
      if (tx.id === newTx.id) return false;
      const isSameAmount = Math.abs(tx.amount - (newTx.amount || 0)) < 0.01;
      const isSameType = tx.type === newTx.type;
      const isSameAccount =
        tx.fromAccountId === newTx.fromAccountId ||
        tx.toAccountId === newTx.toAccountId;

      const timeDiff = Math.abs(new Date(tx.date).getTime() - newTime);
      return isSameAmount && isSameType && isSameAccount && timeDiff <= toleranceMs;
    }) || null
  );
}

/**
 * Calculate amortization payoff estimate for debt
 */
export function calculateLoanPayoff(
  balance: number,
  annualInterestRate: number,
  monthlyPayment: number
): { months: number; totalInterest: number; payoffDate: string; isPayable: boolean } {
  if (balance <= 0) {
    return { months: 0, totalInterest: 0, payoffDate: 'Paid Off', isPayable: true };
  }

  const monthlyRate = annualInterestRate / 100 / 12;

  // If interest rate is 0 (e.g. friendly loan)
  if (monthlyRate === 0) {
    if (monthlyPayment <= 0) return { months: 999, totalInterest: 0, payoffDate: 'Never', isPayable: false };
    const months = Math.ceil(balance / monthlyPayment);
    const date = new Date();
    date.setMonth(date.getMonth() + months);
    return {
      months,
      totalInterest: 0,
      payoffDate: date.toLocaleDateString('en-GB', { month: 'short', year: 'numeric' }),
      isPayable: true,
    };
  }

  // If monthly payment doesn't even cover the interest
  const minRequiredInterest = balance * monthlyRate;
  if (monthlyPayment <= minRequiredInterest) {
    return { months: 999, totalInterest: 0, payoffDate: 'Payment too low', isPayable: false };
  }

  let remaining = balance;
  let totalInterest = 0;
  let months = 0;
  const maxMonths = 360; // 30 years cap

  while (remaining > 0.01 && months < maxMonths) {
    months++;
    const interest = remaining * monthlyRate;
    totalInterest += interest;
    const principal = monthlyPayment - interest;
    remaining -= principal;
  }

  const payoffDate = new Date();
  payoffDate.setMonth(payoffDate.getMonth() + months);

  return {
    months,
    totalInterest: Math.round(totalInterest),
    payoffDate: payoffDate.toLocaleDateString('en-GB', { month: 'short', year: 'numeric' }),
    isPayable: true,
  };
}
