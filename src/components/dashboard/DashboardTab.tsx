import React, { useState } from 'react';
import {
  Eye,
  EyeOff,
  TrendingUp,
  TrendingDown,
  ArrowRightLeft,
  PlusCircle,
  MinusCircle,
  PiggyBank,
  Scale,
  CalendarCheck,
  ChevronRight,
  ShieldAlert,
  Sparkles,
} from 'lucide-react';
import { useFinance } from '../../context/FinanceContext';
import { formatBDT, formatDateBD } from '../../utils/formatters';
import { FinancialCharts } from './FinancialCharts';

export const DashboardTab: React.FC = () => {
  const {
    totalAvailableCash,
    periodSummary,
    netWorthSummary,
    transactions,
    categories,
    budgets,
    bills,
    settings,
    filters,
    setFilters,
    setIsAddTxModalOpen,
    setPresetTxType,
    setSelectedTxForDetail,
    setIsBillsModalOpen,
    setIsAccountsModalOpen,
    setIsSavingsModalOpen,
    setIsLoanCalcOpen,
    setQuickTransferModalOpen,
    setActiveTab,
  } = useFinance();

  const [isBalanceHidden, setIsBalanceHidden] = useState(false);

  // Calculate Monthly Budget vs Actual Spending
  const totalBudgeted = budgets.reduce((acc, b) => acc + b.monthlyAmount, 0) || settings.monthlyOverallBudgetLimit || 60000;
  const currentExpenses = periodSummary.totalExpenses;
  const budgetPercentage = totalBudgeted > 0 ? Math.min(150, Math.round((currentExpenses / totalBudgeted) * 100)) : 0;
  const budgetRemaining = Math.max(0, totalBudgeted - currentExpenses);

  // Quick Action Handler
  const handleQuickAction = (type: 'income' | 'expense' | 'transfer' | 'debt_repayment' | 'savings_deposit') => {
    if (type === 'transfer') {
      setQuickTransferModalOpen(true);
    } else {
      setPresetTxType(type);
      setIsAddTxModalOpen(true);
    }
  };

  // Recent transactions (last 5)
  const recentTransactions = transactions.slice(0, 5);

  // Upcoming & Overdue Bills
  const upcomingBills = bills.filter((b) => b.status === 'unpaid' || b.status === 'overdue');

  return (
    <div className="space-y-4 pb-24">
      {/* 1. Master Financial Hero Card (Deep Forest Green & Lime Accents) */}
      <div className="bg-gradient-to-br from-emerald-950 via-emerald-900 to-slate-900 rounded-3xl p-5 text-white shadow-xl border border-emerald-800/40 relative overflow-hidden">
        {/* Subtle decorative glow */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />

        {/* Top row: Available Balance Header & Visibility Toggle */}
        <div className="flex items-center justify-between relative z-10">
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-emerald-200 tracking-wide uppercase">
              Total Liquid Balance (মোট সঞ্চিত টাকা)
            </span>
            <button
              type="button"
              onClick={() => setIsBalanceHidden(!isBalanceHidden)}
              className="text-emerald-300 hover:text-white transition-colors"
              aria-label={isBalanceHidden ? 'Show balance' : 'Hide balance'}
            >
              {isBalanceHidden ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
          <button
            onClick={() => setIsAccountsModalOpen(true)}
            className="text-[11px] font-semibold text-lime-400 hover:text-lime-300 transition-colors flex items-center gap-0.5"
          >
            <span>All Wallets</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Main Balance Display */}
        <div className="mt-2 mb-4 relative z-10">
          <div className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white tabular-nums flex items-baseline gap-1">
            {isBalanceHidden ? (
              <span className="tracking-widest text-emerald-300">৳ ••••••••</span>
            ) : (
              formatBDT(totalAvailableCash, { useBengali: settings.useBengaliNumerals })
            )}
          </div>
          <div className="flex items-center gap-2 text-xs text-emerald-300 mt-1 font-medium">
            <span>Net Worth: {formatBDT(netWorthSummary.netWorth, { useBengali: settings.useBengaliNumerals })}</span>
            <span aria-hidden="true">·</span>
            <span className="text-lime-400">Savings Rate: {periodSummary.savingsRate}%</span>
          </div>
        </div>

        {/* 2-Column KPI Strip: Income vs Expense in Selected Period */}
        <div className="grid grid-cols-2 gap-2.5 pt-3 border-t border-emerald-800/60 relative z-10">
          <div className="bg-emerald-900/40 rounded-xl p-2.5 border border-emerald-700/30">
            <div className="flex items-center gap-1.5 text-xs text-emerald-300 mb-0.5">
              <TrendingUp className="w-3.5 h-3.5 text-lime-400" />
              <span>Income</span>
            </div>
            <div className="text-sm sm:text-base font-bold text-white tabular-nums">
              {isBalanceHidden ? '••••' : formatBDT(periodSummary.totalIncome, { useBengali: settings.useBengaliNumerals })}
            </div>
          </div>

          <div className="bg-emerald-900/40 rounded-xl p-2.5 border border-emerald-700/30">
            <div className="flex items-center gap-1.5 text-xs text-rose-300 mb-0.5">
              <TrendingDown className="w-3.5 h-3.5 text-rose-400" />
              <span>Expense</span>
            </div>
            <div className="text-sm sm:text-base font-bold text-white tabular-nums">
              {isBalanceHidden ? '••••' : formatBDT(periodSummary.totalExpenses, { useBengali: settings.useBengaliNumerals })}
            </div>
          </div>
        </div>

        {/* Secondary KPI Row: Net Cash Flow & Outstanding Debt */}
        <div className="grid grid-cols-2 gap-2.5 mt-2 relative z-10 text-xs">
          <div className="flex items-center justify-between px-2 py-1 bg-black/20 rounded-lg text-emerald-200">
            <span className="text-slate-300">Net Cashflow:</span>
            <span className={`font-bold tabular-nums ${periodSummary.netCashFlow >= 0 ? 'text-lime-400' : 'text-rose-400'}`}>
              {formatBDT(periodSummary.netCashFlow, { useBengali: settings.useBengaliNumerals, showSign: true })}
            </span>
          </div>
          <div className="flex items-center justify-between px-2 py-1 bg-black/20 rounded-lg text-emerald-200">
            <span className="text-slate-300">Debt Due:</span>
            <span className="font-bold tabular-nums text-amber-300">
              {formatBDT(netWorthSummary.totalBorrowedDebts, { useBengali: settings.useBengaliNumerals })}
            </span>
          </div>
        </div>
      </div>

      {/* 2. Quick Action Bar (Add Income, Add Expense, Transfer, Debt, Savings) */}
      <div className="bg-white rounded-2xl p-3 border border-slate-200/80 shadow-xs">
        <div className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-2 px-1">
          Quick Financial Actions
        </div>
        <div className="grid grid-cols-5 gap-1.5">
          <button
            type="button"
            onClick={() => handleQuickAction('income')}
            className="flex flex-col items-center justify-center py-2 px-1 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-900 transition-colors active:scale-95"
          >
            <div className="w-8 h-8 rounded-full bg-emerald-700 text-white flex items-center justify-center mb-1">
              <PlusCircle className="w-4 h-4" />
            </div>
            <span className="text-[10px] font-bold tracking-tight">Income</span>
          </button>

          <button
            type="button"
            onClick={() => handleQuickAction('expense')}
            className="flex flex-col items-center justify-center py-2 px-1 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-900 transition-colors active:scale-95"
          >
            <div className="w-8 h-8 rounded-full bg-rose-600 text-white flex items-center justify-center mb-1">
              <MinusCircle className="w-4 h-4" />
            </div>
            <span className="text-[10px] font-bold tracking-tight">Expense</span>
          </button>

          <button
            type="button"
            onClick={() => handleQuickAction('transfer')}
            className="flex flex-col items-center justify-center py-2 px-1 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-900 transition-colors active:scale-95"
          >
            <div className="w-8 h-8 rounded-full bg-blue-600 text-white flex items-center justify-center mb-1">
              <ArrowRightLeft className="w-4 h-4" />
            </div>
            <span className="text-[10px] font-bold tracking-tight">Transfer</span>
          </button>

          <button
            type="button"
            onClick={() => handleQuickAction('debt_repayment')}
            className="flex flex-col items-center justify-center py-2 px-1 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-900 transition-colors active:scale-95"
          >
            <div className="w-8 h-8 rounded-full bg-amber-600 text-white flex items-center justify-center mb-1">
              <Scale className="w-4 h-4" />
            </div>
            <span className="text-[10px] font-bold tracking-tight">Debt Pay</span>
          </button>

          <button
            type="button"
            onClick={() => handleQuickAction('savings_deposit')}
            className="flex flex-col items-center justify-center py-2 px-1 rounded-xl bg-teal-50 hover:bg-teal-100 text-teal-900 transition-colors active:scale-95"
          >
            <div className="w-8 h-8 rounded-full bg-teal-600 text-white flex items-center justify-center mb-1">
              <PiggyBank className="w-4 h-4" />
            </div>
            <span className="text-[10px] font-bold tracking-tight">Savings</span>
          </button>
        </div>
      </div>

      {/* 3. Date-Range Period Filter Tabs */}
      <div className="flex items-center gap-1 p-1 bg-slate-200/70 rounded-xl overflow-x-auto">
        {(['today', 'week', 'month', 'year', 'all'] as const).map((p) => {
          const labels = {
            today: 'Daily',
            week: 'Weekly',
            month: 'Monthly',
            year: 'Yearly',
            all: 'All Time',
          };
          const isActive = filters.period === p;
          return (
            <button
              key={p}
              type="button"
              onClick={() => setFilters((prev) => ({ ...prev, period: p }))}
              className={`flex-1 py-1.5 px-3 rounded-lg text-xs font-semibold transition-all whitespace-nowrap shrink-0 text-center ${
                isActive
                  ? 'bg-emerald-900 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-white/50'
              }`}
            >
              {labels[p]}
            </button>
          );
        })}
      </div>

      {/* 4. Monthly Budget vs Actual Spending Progress Bar */}
      <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs">
        <div className="flex items-center justify-between mb-2">
          <div>
            <h3 className="text-xs font-bold text-slate-800">Monthly Budget vs Actual (বাজেট ও খরচ)</h3>
            <p className="text-[11px] text-slate-500">
              {budgetPercentage > 100 ? (
                <span className="text-rose-600 font-bold">Over budget by {formatBDT(currentExpenses - totalBudgeted)}</span>
              ) : (
                <span>Remaining: {formatBDT(budgetRemaining)}</span>
              )}
            </p>
          </div>
          <button
            onClick={() => setActiveTab('budgets')}
            className="text-[11px] font-bold text-emerald-800 hover:underline"
          >
            Manage
          </button>
        </div>

        {/* Progress Bar Container */}
        <div className="w-full bg-slate-100 rounded-full h-3 overflow-hidden">
          <div
            style={{ width: `${Math.min(budgetPercentage, 100)}%` }}
            className={`h-full rounded-full transition-all duration-500 ${
              budgetPercentage >= 100
                ? 'bg-rose-600'
                : budgetPercentage >= 80
                ? 'bg-amber-500'
                : 'bg-emerald-600'
            }`}
          />
        </div>

        <div className="flex items-center justify-between text-[11px] text-slate-500 mt-1.5 font-medium tabular-nums">
          <span>Spent: {formatBDT(currentExpenses, { useBengali: settings.useBengaliNumerals })}</span>
          <span className="font-bold text-slate-700">{budgetPercentage}%</span>
          <span>Target: {formatBDT(totalBudgeted, { useBengali: settings.useBengaliNumerals })}</span>
        </div>
      </div>

      {/* 5. Interactive Financial Charts */}
      <FinancialCharts
        transactions={transactions}
        categories={categories}
        useBengaliNumerals={settings.useBengaliNumerals}
      />

      {/* 6. Upcoming Bills Widget */}
      {upcomingBills.length > 0 && (
        <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs">
          <div className="flex items-center justify-between mb-2.5">
            <div className="flex items-center gap-1.5">
              <CalendarCheck className="w-4 h-4 text-emerald-700" />
              <h3 className="text-xs font-bold text-slate-800">Upcoming Bills (আসন্ন বিল)</h3>
            </div>
            <button
              onClick={() => setIsBillsModalOpen(true)}
              className="text-[11px] font-bold text-emerald-800 hover:underline"
            >
              View All ({upcomingBills.length})
            </button>
          </div>

          <div className="space-y-2">
            {upcomingBills.slice(0, 2).map((bill) => (
              <div
                key={bill.id}
                className="flex items-center justify-between p-2.5 bg-slate-50 rounded-xl border border-slate-100"
              >
                <div>
                  <div className="text-xs font-semibold text-slate-900">{bill.name}</div>
                  <div className="text-[10px] text-slate-500">Due: {formatDateBD(bill.dueDate, 'short')}</div>
                </div>
                <div className="text-right">
                  <div className="text-xs font-bold text-slate-900 tabular-nums">
                    {formatBDT(bill.amountDue, { useBengali: settings.useBengaliNumerals })}
                  </div>
                  <span
                    className={`text-[9px] font-bold uppercase ${
                      bill.status === 'overdue' ? 'text-rose-600' : 'text-amber-600'
                    }`}
                  >
                    {bill.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 7. Recent Transactions Feed */}
      <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-xs font-bold text-slate-800">Recent Transactions (সাম্প্রতিক লেনদেন)</h3>
          <button
            type="button"
            onClick={() => setActiveTab('transactions')}
            className="text-[11px] font-bold text-emerald-800 hover:underline flex items-center gap-0.5"
          >
            <span>Full Ledger</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {recentTransactions.length === 0 ? (
          <div className="py-8 text-center text-xs text-slate-400">
            No transactions recorded yet. Tap + to record your first transaction.
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {recentTransactions.map((tx) => {
              const isIncome = tx.type === 'income' || tx.type === 'refund';
              const isTransfer = tx.type === 'transfer';
              const isDebt = tx.type === 'debt_repayment' || tx.type === 'debt_received';

              return (
                <div
                  key={tx.id}
                  onClick={() => setSelectedTxForDetail(tx)}
                  className="py-2.5 flex items-center justify-between cursor-pointer hover:bg-slate-50 px-1 rounded-lg transition-colors"
                >
                  <div className="flex items-center gap-2.5 truncate">
                    <div
                      className={`w-9 h-9 rounded-xl flex items-center justify-center font-bold text-sm shrink-0 ${
                        isIncome
                          ? 'bg-emerald-100 text-emerald-800'
                          : isTransfer
                          ? 'bg-blue-100 text-blue-800'
                          : isDebt
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-rose-100 text-rose-800'
                      }`}
                    >
                      {isIncome ? '+' : isTransfer ? '⇄' : '-'}
                    </div>
                    <div className="truncate">
                      <div className="text-xs font-semibold text-slate-900 truncate">
                        {tx.description}
                      </div>
                      <div className="text-[11px] text-slate-400">
                        {formatDateBD(tx.date, 'short')} {tx.subcategory && `· ${tx.subcategory}`}
                      </div>
                    </div>
                  </div>

                  <div className="text-right shrink-0 ml-2">
                    <div
                      className={`text-xs font-bold tabular-nums ${
                        isIncome ? 'text-emerald-700' : isTransfer ? 'text-blue-700' : 'text-slate-900'
                      }`}
                    >
                      {isIncome ? '+' : isTransfer ? '' : '-'}
                      {formatBDT(tx.amount, { useBengali: settings.useBengaliNumerals })}
                    </div>
                    <span className="text-[10px] text-slate-400 font-medium capitalize">
                      {tx.type.replace('_', ' ')}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
