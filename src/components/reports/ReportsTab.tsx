import React, { useState } from 'react';
import { useFinance } from '../../context/FinanceContext';
import { formatBDT, formatDateBD } from '../../utils/formatters';
import { exportTransactionsToCSV, exportExcelWorkbook } from '../../utils/exportUtils';
import {
  Download,
  Printer,
  FileSpreadsheet,
  TrendingUp,
  TrendingDown,
  PieChart,
  Scale,
  PiggyBank,
  ArrowUpRight,
  ShieldCheck,
  CheckCircle,
} from 'lucide-react';

export const ReportsTab: React.FC = () => {
  const {
    transactions,
    accounts,
    categories,
    budgets,
    debts,
    savingsGoals,
    periodSummary,
    netWorthSummary,
    settings,
    filters,
    setFilters,
  } = useFinance();

  const [activeReportPeriod, setActiveReportPeriod] = useState<'month' | 'year' | 'all'>('month');

  // Trigger browser print for printable report
  const handlePrint = () => {
    window.print();
  };

  // Calculate expense category totals
  const categoryMap = new Map(categories.map((c) => [c.id, c]));
  const categoryExpenseMap = new Map<string, number>();
  let totalReportExpenses = 0;

  for (const tx of transactions) {
    if (tx.type === 'expense') {
      const catId = tx.categoryId || 'cat_other_exp';
      const prev = categoryExpenseMap.get(catId) || 0;
      categoryExpenseMap.set(catId, prev + tx.amount);
      totalReportExpenses += tx.amount;
    }
  }

  const categoryBreakdown = Array.from(categoryExpenseMap.entries())
    .map(([catId, amount]) => {
      const cat = categoryMap.get(catId);
      const percentage = totalReportExpenses > 0 ? (amount / totalReportExpenses) * 100 : 0;
      return {
        id: catId,
        name: cat ? cat.name : 'Other',
        bengaliName: cat?.bengaliName,
        color: cat?.color || '#94a3b8',
        amount,
        percentage,
      };
    })
    .sort((a, b) => b.amount - a.amount);

  return (
    <div className="space-y-4 pb-24">
      {/* Header with Export Controls */}
      <div className="flex items-center justify-between no-print">
        <div>
          <h1 className="text-lg font-bold text-slate-900 tracking-tight">Financial Analytics & Reports</h1>
          <p className="text-xs text-slate-500">Executive financial statement & variance report</p>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={handlePrint}
            title="Print or Save PDF Statement"
            className="p-2 rounded-xl bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 text-xs font-bold flex items-center gap-1 shadow-xs"
          >
            <Printer className="w-4 h-4 text-slate-600" />
            <span className="hidden sm:inline">Print / PDF</span>
          </button>
          <button
            type="button"
            onClick={() => exportExcelWorkbook(transactions, accounts, categories)}
            title="Download Excel Workbook"
            className="px-3 py-2 rounded-xl bg-emerald-800 text-white hover:bg-emerald-700 text-xs font-bold flex items-center gap-1 shadow-xs"
          >
            <FileSpreadsheet className="w-4 h-4" />
            <span>Export Excel</span>
          </button>
        </div>
      </div>

      {/* Printable Statement Header (visible during print) */}
      <div className="hidden print:block mb-6 text-center border-b pb-4">
        <h1 className="text-2xl font-bold text-slate-900">MoneyTrack BD - Personal Financial Statement</h1>
        <p className="text-xs text-slate-500 mt-1">
          Statement Period: {new Date().toLocaleDateString('en-GB', { month: 'long', year: 'numeric', timeZone: 'Asia/Dhaka' })} · Currency: BDT (৳)
        </p>
        <p className="text-xs text-slate-400">Account Holder: {settings.userName} ({settings.userEmail})</p>
      </div>

      {/* 1. Executive Cash Flow Summary Matrix */}
      <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-xs font-bold text-slate-800 tracking-tight">Executive Cash Flow Statement</h2>
          <span className="text-[11px] font-semibold text-slate-400">Asia/Dhaka Time</span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          <div className="p-3 bg-emerald-50/70 border border-emerald-100 rounded-xl">
            <span className="text-[10px] font-bold text-emerald-800 uppercase block mb-0.5">
              Total Earned
            </span>
            <div className="text-base sm:text-lg font-extrabold text-emerald-950 tabular-nums">
              {formatBDT(periodSummary.totalIncome, { useBengali: settings.useBengaliNumerals })}
            </div>
            <span className="text-[10px] text-emerald-700">Salary, Freelance, Bonus</span>
          </div>

          <div className="p-3 bg-rose-50/70 border border-rose-100 rounded-xl">
            <span className="text-[10px] font-bold text-rose-800 uppercase block mb-0.5">
              Total Expended
            </span>
            <div className="text-base sm:text-lg font-extrabold text-rose-950 tabular-nums">
              {formatBDT(periodSummary.totalExpenses, { useBengali: settings.useBengaliNumerals })}
            </div>
            <span className="text-[10px] text-rose-700">Living, Bills, Rent</span>
          </div>

          <div className="p-3 bg-blue-50/70 border border-blue-100 rounded-xl">
            <span className="text-[10px] font-bold text-blue-800 uppercase block mb-0.5">
              Net Surplus / Cashflow
            </span>
            <div
              className={`text-base sm:text-lg font-extrabold tabular-nums ${
                periodSummary.netCashFlow >= 0 ? 'text-blue-950' : 'text-rose-950'
              }`}
            >
              {formatBDT(periodSummary.netCashFlow, { useBengali: settings.useBengaliNumerals, showSign: true })}
            </div>
            <span className="text-[10px] text-blue-700">Income minus Outflows</span>
          </div>

          <div className="p-3 bg-teal-50/70 border border-teal-100 rounded-xl">
            <span className="text-[10px] font-bold text-teal-800 uppercase block mb-0.5">
              Savings Rate
            </span>
            <div className="text-base sm:text-lg font-extrabold text-teal-950 tabular-nums">
              {periodSummary.savingsRate}%
            </div>
            <span className="text-[10px] text-teal-700">
              {periodSummary.savingsRate >= 20 ? 'Optimal Healthy Rate' : 'Improve to 20%+'}
            </span>
          </div>
        </div>
      </div>

      {/* 2. Balance Sheet: Assets vs Liabilities */}
      <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs space-y-3">
        <h2 className="text-xs font-bold text-slate-800 tracking-tight">Net Worth & Balance Sheet Reconciliation</h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          {/* Assets Side */}
          <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 space-y-2">
            <div className="flex items-center justify-between font-bold text-slate-800 border-b pb-1.5">
              <span>Current Assets (মোট সম্পদ)</span>
              <span className="text-emerald-700 tabular-nums">
                {formatBDT(
                  netWorthSummary.totalAvailableCash +
                    netWorthSummary.totalInSavingsGoals +
                    netWorthSummary.totalLentToOthers
                )}
              </span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>Liquid Cash & MFS (bKash/Nagad/DBBL)</span>
              <span className="font-semibold tabular-nums">{formatBDT(netWorthSummary.totalAvailableCash)}</span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>Dedicated Savings & DPS Goals</span>
              <span className="font-semibold tabular-nums">{formatBDT(netWorthSummary.totalInSavingsGoals)}</span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>Receivables (Money Lent to Friends)</span>
              <span className="font-semibold tabular-nums">{formatBDT(netWorthSummary.totalLentToOthers)}</span>
            </div>
          </div>

          {/* Liabilities Side */}
          <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 space-y-2">
            <div className="flex items-center justify-between font-bold text-slate-800 border-b pb-1.5">
              <span>Liabilities (মোট ঋণ ও দেনা)</span>
              <span className="text-amber-700 tabular-nums">
                {formatBDT(netWorthSummary.totalBorrowedDebts)}
              </span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>Outstanding Bank Loans & EMIs</span>
              <span className="font-semibold tabular-nums">{formatBDT(netWorthSummary.totalBorrowedDebts)}</span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>Total Debt Principal Repaid to Date</span>
              <span className="font-semibold text-emerald-700 tabular-nums">
                {formatBDT(periodSummary.debtRepaymentsPrincipal)}
              </span>
            </div>
            <div className="pt-2 border-t flex justify-between font-extrabold text-slate-900">
              <span>Total Net Worth (নিট সম্পদ):</span>
              <span className="text-emerald-800 tabular-nums">
                {formatBDT(netWorthSummary.netWorth)}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* 3. Category Spending Breakdown Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex items-center justify-between">
          <h2 className="text-xs font-bold text-slate-800">Category Expense Ledger</h2>
          <span className="text-[11px] text-slate-400">Ranked by highest spend</span>
        </div>

        <div className="divide-y divide-slate-100">
          {categoryBreakdown.map((cat, idx) => (
            <div key={cat.id} className="p-3 flex items-center justify-between text-xs">
              <div className="flex items-center gap-2.5 truncate">
                <span className="text-[11px] font-bold text-slate-400 w-4">{idx + 1}.</span>
                <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: cat.color }} />
                <div className="truncate">
                  <span className="font-bold text-slate-900">{cat.name}</span>
                  {cat.bengaliName && <span className="text-[11px] text-slate-400 ml-1.5">({cat.bengaliName})</span>}
                </div>
              </div>
              <div className="text-right shrink-0">
                <span className="font-bold text-slate-900 tabular-nums">{formatBDT(cat.amount)}</span>
                <span className="text-[11px] text-slate-400 ml-2 font-medium">({cat.percentage.toFixed(1)}%)</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
