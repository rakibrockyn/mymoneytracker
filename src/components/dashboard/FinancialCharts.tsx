import React, { useState } from 'react';
import { Transaction, Category } from '../../types';
import { formatBDT } from '../../utils/formatters';

interface FinancialChartsProps {
  transactions: Transaction[];
  categories: Category[];
  useBengaliNumerals?: boolean;
}

export const FinancialCharts: React.FC<FinancialChartsProps> = ({
  transactions,
  categories,
  useBengaliNumerals = false,
}) => {
  const [activeSegmentIndex, setActiveSegmentIndex] = useState<number | null>(null);

  // Group expenses by category
  const categoryMap = new Map(categories.map((c) => [c.id, c]));
  const expenseMap = new Map<string, number>();
  let totalExpenseAmount = 0;

  for (const tx of transactions) {
    if (tx.type === 'expense') {
      const catId = tx.categoryId || 'cat_other_exp';
      const prev = expenseMap.get(catId) || 0;
      expenseMap.set(catId, prev + tx.amount);
      totalExpenseAmount += tx.amount;
    }
  }

  const categoryBreakdown = Array.from(expenseMap.entries())
    .map(([catId, amount]) => {
      const cat = categoryMap.get(catId);
      const percentage = totalExpenseAmount > 0 ? (amount / totalExpenseAmount) * 100 : 0;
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

  // Calculate last 6 months Income vs Expense for Bar Chart
  const monthlyData: Array<{ monthLabel: string; income: number; expense: number }> = [];
  const now = new Date();

  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const mStr = d.toLocaleDateString('en-GB', { month: 'short' });
    const mNum = d.getMonth();
    const yNum = d.getFullYear();

    let inc = 0;
    let exp = 0;

    for (const tx of transactions) {
      const txDate = new Date(tx.date);
      if (txDate.getMonth() === mNum && txDate.getFullYear() === yNum) {
        if (tx.type === 'income') inc += tx.amount;
        if (tx.type === 'expense') exp += tx.amount;
        if (tx.type === 'debt_repayment' && tx.interestAmount) exp += tx.interestAmount;
      }
    }

    monthlyData.push({ monthLabel: mStr, income: inc, expense: exp });
  }

  const maxBarValue = Math.max(
    ...monthlyData.map((m) => Math.max(m.income, m.expense)),
    50000
  );

  // Donut SVG Math
  const radius = 64;
  const strokeWidth = 24;
  const circumference = 2 * Math.PI * radius;
  let accumulatedAngle = 0;

  return (
    <div className="space-y-4">
      {/* 6-Month Cash Flow Bar Chart */}
      <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs">
        <div className="flex items-center justify-between mb-3">
          <div>
            <h3 className="text-xs font-bold text-slate-700 tracking-tight">6-Month Cash Flow (আয় ও ব্যয়)</h3>
            <p className="text-[11px] text-slate-400">Income vs Actual Spending in BDT</p>
          </div>
          <div className="flex items-center gap-3 text-[11px]">
            <div className="flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded-sm bg-emerald-700" />
              <span className="text-slate-600 font-medium">Income</span>
            </div>
            <div className="flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded-sm bg-rose-500" />
              <span className="text-slate-600 font-medium">Expense</span>
            </div>
          </div>
        </div>

        {/* Bar Graphic */}
        <div className="h-40 flex items-end justify-between gap-2 pt-6 px-1 border-b border-slate-100">
          {monthlyData.map((item, idx) => {
            const incHeight = (item.income / maxBarValue) * 100;
            const expHeight = (item.expense / maxBarValue) * 100;

            return (
              <div key={idx} className="flex-1 flex flex-col items-center gap-1 h-full justify-end group">
                <div className="w-full flex items-end justify-center gap-1 h-32">
                  {/* Income Bar */}
                  <div
                    title={`Income: ${formatBDT(item.income)}`}
                    style={{ height: `${Math.max(incHeight, 4)}%` }}
                    className="w-1/2 max-w-[14px] bg-emerald-700 rounded-t-sm transition-all duration-300 group-hover:brightness-110"
                  />
                  {/* Expense Bar */}
                  <div
                    title={`Expense: ${formatBDT(item.expense)}`}
                    style={{ height: `${Math.max(expHeight, 4)}%` }}
                    className="w-1/2 max-w-[14px] bg-rose-500 rounded-t-sm transition-all duration-300 group-hover:brightness-110"
                  />
                </div>
                <span className="text-[10px] font-semibold text-slate-500">{item.monthLabel}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Expense Category Donut Breakdown */}
      <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs">
        <div className="flex items-center justify-between mb-3">
          <div>
            <h3 className="text-xs font-bold text-slate-700 tracking-tight">Spending by Category (খাতভিত্তিক ব্যয়)</h3>
            <p className="text-[11px] text-slate-400">Total: {formatBDT(totalExpenseAmount, { useBengali: useBengaliNumerals })}</p>
          </div>
        </div>

        {categoryBreakdown.length === 0 ? (
          <div className="py-8 text-center text-xs text-slate-400">No expense records found for this period.</div>
        ) : (
          <div className="flex flex-col sm:flex-row items-center gap-6">
            {/* SVG Donut */}
            <div className="relative w-44 h-44 shrink-0 flex items-center justify-center">
              <svg className="w-full h-full -rotate-90" viewBox="0 0 160 160">
                {/* Background Ring */}
                <circle cx="80" cy="80" r={radius} fill="none" stroke="#f1f5f9" strokeWidth={strokeWidth} />
                {categoryBreakdown.map((item, idx) => {
                  const strokeDasharray = `${(item.percentage * circumference) / 100} ${circumference}`;
                  const strokeDashoffset = -accumulatedAngle;
                  accumulatedAngle += (item.percentage * circumference) / 100;

                  return (
                    <circle
                      key={item.id}
                      cx="80"
                      cy="80"
                      r={radius}
                      fill="none"
                      stroke={item.color}
                      strokeWidth={activeSegmentIndex === idx ? strokeWidth + 4 : strokeWidth}
                      strokeDasharray={strokeDasharray}
                      strokeDashoffset={strokeDashoffset}
                      className="cursor-pointer transition-all duration-200 hover:opacity-90"
                      onMouseEnter={() => setActiveSegmentIndex(idx)}
                      onMouseLeave={() => setActiveSegmentIndex(null)}
                      onClick={() => setActiveSegmentIndex(idx === activeSegmentIndex ? null : idx)}
                    />
                  );
                })}
              </svg>
              {/* Center Donut Label */}
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none text-center px-4">
                {activeSegmentIndex !== null && categoryBreakdown[activeSegmentIndex] ? (
                  <>
                    <span className="text-[10px] font-semibold text-slate-500 truncate max-w-[100px]">
                      {categoryBreakdown[activeSegmentIndex].name}
                    </span>
                    <span className="text-xs font-bold text-slate-900 tabular-nums">
                      {formatBDT(categoryBreakdown[activeSegmentIndex].amount, { useBengali: useBengaliNumerals })}
                    </span>
                    <span className="text-[10px] text-emerald-700 font-semibold">
                      {categoryBreakdown[activeSegmentIndex].percentage.toFixed(1)}%
                    </span>
                  </>
                ) : (
                  <>
                    <span className="text-[10px] text-slate-400 font-medium">Expenses</span>
                    <span className="text-xs font-extrabold text-slate-800 tabular-nums">
                      {formatBDT(totalExpenseAmount, { compact: true, useBengali: useBengaliNumerals })}
                    </span>
                    <span className="text-[9px] text-slate-400">100% Total</span>
                  </>
                )}
              </div>
            </div>

            {/* Category breakdown rows */}
            <div className="flex-1 w-full space-y-2">
              {categoryBreakdown.slice(0, 5).map((item, idx) => (
                <div
                  key={item.id}
                  onMouseEnter={() => setActiveSegmentIndex(idx)}
                  onMouseLeave={() => setActiveSegmentIndex(null)}
                  className={`flex items-center justify-between p-1.5 rounded-lg text-xs transition-colors cursor-pointer ${
                    activeSegmentIndex === idx ? 'bg-slate-100' : 'hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center gap-2 truncate">
                    <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: item.color }} />
                    <span className="font-medium text-slate-800 truncate">{item.name}</span>
                  </div>
                  <div className="text-right shrink-0">
                    <span className="font-bold text-slate-900 tabular-nums">
                      {formatBDT(item.amount, { useBengali: useBengaliNumerals })}
                    </span>
                    <span className="text-[10px] text-slate-400 ml-1.5 font-medium">
                      ({item.percentage.toFixed(0)}%)
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
