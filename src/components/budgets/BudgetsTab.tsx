import React, { useState } from 'react';
import { useFinance } from '../../context/FinanceContext';
import { formatBDT } from '../../utils/formatters';
import { Budget } from '../../types';
import { BudgetFormModal } from './BudgetFormModal';
import { Plus, AlertCircle, CheckCircle2, AlertTriangle, Trash2, Edit2 } from 'lucide-react';

export const BudgetsTab: React.FC = () => {
  const {
    budgets,
    categories,
    transactions,
    settings,
    updateSettings,
    deleteCategoryBudget,
  } = useFinance();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingBudget, setEditingBudget] = useState<Budget | null>(null);
  const [overallLimitInput, setOverallLimitInput] = useState(settings.monthlyOverallBudgetLimit.toString());
  const [isEditingOverall, setIsEditingOverall] = useState(false);

  // Calculate actual spending for current month per category
  const now = new Date();
  const currentMonthTxs = transactions.filter((tx) => {
    const d = new Date(tx.date);
    return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
  });

  const categorySpentMap = new Map<string, number>();
  let totalSpentThisMonth = 0;

  for (const tx of currentMonthTxs) {
    if (tx.type === 'expense') {
      const prev = categorySpentMap.get(tx.categoryId) || 0;
      categorySpentMap.set(tx.categoryId, prev + tx.amount);
      totalSpentThisMonth += tx.amount;
    }
  }

  const categoryMap = new Map(categories.map((c) => [c.id, c]));

  const totalBudgeted = budgets.reduce((sum, b) => sum + b.monthlyAmount, 0);
  const overallLimit = settings.monthlyOverallBudgetLimit || totalBudgeted || 65000;
  const overallPercentage = Math.round((totalSpentThisMonth / overallLimit) * 100);

  const saveOverallLimit = () => {
    const limit = parseFloat(overallLimitInput);
    if (!isNaN(limit) && limit > 0) {
      updateSettings({ monthlyOverallBudgetLimit: limit });
      setIsEditingOverall(false);
    }
  };

  return (
    <div className="space-y-4 pb-24">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-lg font-bold text-slate-900 tracking-tight">Monthly Budget Planner</h1>
          <p className="text-xs text-slate-500">Track and limit spending by category in BDT</p>
        </div>
        <button
          type="button"
          onClick={() => {
            setEditingBudget(null);
            setIsModalOpen(true);
          }}
          className="px-3 py-1.5 rounded-xl bg-emerald-800 text-white font-bold text-xs flex items-center gap-1.5 shadow-xs hover:bg-emerald-700 transition-colors"
        >
          <Plus className="w-4 h-4" />
          <span>Set Budget</span>
        </button>
      </div>

      {/* Overall Spending Target Card */}
      <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs">
        <div className="flex items-center justify-between mb-2">
          <div>
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
              Total Monthly Spending Limit
            </span>
            <div className="text-2xl font-extrabold text-slate-900 tabular-nums">
              {formatBDT(overallLimit, { useBengali: settings.useBengaliNumerals })}
            </div>
          </div>
          <button
            type="button"
            onClick={() => setIsEditingOverall(!isEditingOverall)}
            className="text-xs text-emerald-800 font-bold hover:underline"
          >
            {isEditingOverall ? 'Close' : 'Adjust Limit'}
          </button>
        </div>

        {isEditingOverall && (
          <div className="flex items-center gap-2 mb-3 pt-2 border-t border-slate-100">
            <input
              type="number"
              value={overallLimitInput}
              onChange={(e) => setOverallLimitInput(e.target.value)}
              className="flex-1 p-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-bold"
            />
            <button
              type="button"
              onClick={saveOverallLimit}
              className="px-3 py-2 bg-emerald-800 text-white font-bold text-xs rounded-lg"
            >
              Save
            </button>
          </div>
        )}

        {/* Big Overall Gauge Bar */}
        <div className="w-full bg-slate-100 rounded-full h-3.5 overflow-hidden">
          <div
            style={{ width: `${Math.min(overallPercentage, 100)}%` }}
            className={`h-full rounded-full transition-all duration-500 ${
              overallPercentage >= 100
                ? 'bg-rose-600'
                : overallPercentage >= 80
                ? 'bg-amber-500'
                : 'bg-emerald-600'
            }`}
          />
        </div>

        <div className="flex items-center justify-between text-xs text-slate-500 mt-2 font-medium">
          <span>Spent: {formatBDT(totalSpentThisMonth)}</span>
          <span className={`font-bold ${overallPercentage >= 100 ? 'text-rose-600' : 'text-slate-700'}`}>
            {overallPercentage}% Used
          </span>
          <span>
            {overallLimit >= totalSpentThisMonth
              ? `Left: ${formatBDT(overallLimit - totalSpentThisMonth)}`
              : `Exceeded by: ${formatBDT(totalSpentThisMonth - overallLimit)}`}
          </span>
        </div>
      </div>

      {/* Threshold Legends */}
      <div className="flex items-center justify-between text-[11px] text-slate-500 px-1">
        <div className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-emerald-500" />
          <span>&lt; 50% Safe</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-amber-500" />
          <span>50-80% Moderate</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-orange-500" />
          <span>80-100% Critical</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-rose-600" />
          <span>&gt; 100% Exceeded</span>
        </div>
      </div>

      {/* Category Budgets List */}
      <div className="space-y-3">
        {budgets.length === 0 ? (
          <div className="bg-white rounded-2xl p-8 text-center border border-slate-200/80">
            <p className="text-xs font-semibold text-slate-600">No category budgets created yet.</p>
            <p className="text-[11px] text-slate-400 mt-0.5">
              Set limits for Food, Rent, Transport to keep your finances disciplined.
            </p>
            <button
              type="button"
              onClick={() => setIsModalOpen(true)}
              className="mt-3 px-4 py-2 bg-emerald-800 text-white rounded-xl text-xs font-bold"
            >
              + Create Category Budget
            </button>
          </div>
        ) : (
          budgets.map((b) => {
            const cat = categoryMap.get(b.categoryId);
            const spent = categorySpentMap.get(b.categoryId) || 0;
            const percentage = Math.round((spent / b.monthlyAmount) * 100);
            const remaining = b.monthlyAmount - spent;
            const isExceeded = spent > b.monthlyAmount;

            let statusColor = 'bg-emerald-600 text-emerald-800';
            let barColor = 'bg-emerald-600';
            if (percentage >= 100) {
              statusColor = 'bg-rose-100 text-rose-800';
              barColor = 'bg-rose-600';
            } else if (percentage >= 80) {
              statusColor = 'bg-orange-100 text-orange-800';
              barColor = 'bg-orange-500';
            } else if (percentage >= 50) {
              statusColor = 'bg-amber-100 text-amber-800';
              barColor = 'bg-amber-500';
            }

            return (
              <div
                key={b.id}
                className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs space-y-2.5"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span
                      className="w-3 h-3 rounded-full shrink-0"
                      style={{ backgroundColor: cat?.color || '#059669' }}
                    />
                    <div>
                      <h3 className="text-xs font-bold text-slate-900">{cat?.name || 'Category'}</h3>
                      {cat?.bengaliName && (
                        <p className="text-[10px] text-slate-400">{cat.bengaliName}</p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingBudget(b);
                        setIsModalOpen(true);
                      }}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
                      title="Edit Budget"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteCategoryBudget(b.id)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50"
                      title="Delete Budget"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Progress Bar */}
                <div className="w-full bg-slate-100 rounded-full h-2.5 overflow-hidden">
                  <div
                    style={{ width: `${Math.min(percentage, 100)}%` }}
                    className={`h-full rounded-full transition-all duration-300 ${barColor}`}
                  />
                </div>

                {/* Numbers */}
                <div className="flex items-center justify-between text-xs tabular-nums">
                  <div className="text-slate-600">
                    Spent: <span className="font-bold text-slate-900">{formatBDT(spent)}</span> of{' '}
                    <span className="font-bold text-slate-700">{formatBDT(b.monthlyAmount)}</span>
                  </div>
                  <div className="text-right">
                    {isExceeded ? (
                      <span className="text-rose-600 font-bold">
                        +{formatBDT(spent - b.monthlyAmount)} over
                      </span>
                    ) : (
                      <span className="text-slate-500 font-medium">
                        {formatBDT(remaining)} left ({percentage}%)
                      </span>
                    )}
                  </div>
                </div>

                {b.carryForward && (
                  <div className="text-[10px] text-slate-400 italic">
                    Carry-forward enabled
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      <BudgetFormModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setEditingBudget(null);
        }}
        editingBudget={editingBudget}
      />
    </div>
  );
};
