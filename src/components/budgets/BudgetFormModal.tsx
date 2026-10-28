import React, { useState } from 'react';
import { Modal } from '../common/Modal';
import { useFinance } from '../../context/FinanceContext';
import { Budget } from '../../types';

interface BudgetFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  editingBudget?: Budget | null;
}

export const BudgetFormModal: React.FC<BudgetFormModalProps> = ({
  isOpen,
  onClose,
  editingBudget,
}) => {
  const { categories, setCategoryBudget, budgets } = useFinance();

  const [categoryId, setCategoryId] = useState<string>(
    editingBudget ? editingBudget.categoryId : categories.find((c) => c.type === 'expense')?.id || ''
  );
  const [monthlyAmount, setMonthlyAmount] = useState<string>(
    editingBudget ? editingBudget.monthlyAmount.toString() : ''
  );
  const [carryForward, setCarryForward] = useState<boolean>(
    editingBudget?.carryForward || false
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const amount = parseFloat(monthlyAmount);
    if (isNaN(amount) || amount <= 0) {
      alert('Please enter a valid monthly budget amount');
      return;
    }

    setCategoryBudget(categoryId, amount, '2026-10', carryForward);
    onClose();
  };

  const expenseCategories = categories.filter((c) => c.type === 'expense');

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={editingBudget ? 'Edit Monthly Budget' : 'Set Category Budget (মাসিক বাজেট)'}
      subtitle="Establish spending targets to prevent overspending"
      maxWidth="sm"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-[11px] font-bold text-slate-500 uppercase mb-1">
            Expense Category *
          </label>
          <select
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
            disabled={!!editingBudget}
            className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-900"
          >
            {expenseCategories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-[11px] font-bold text-slate-500 uppercase mb-1">
            Monthly Limit in BDT (টাকা) *
          </label>
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-lg font-bold text-slate-400">
              ৳
            </span>
            <input
              type="number"
              min="100"
              required
              value={monthlyAmount}
              onChange={(e) => setMonthlyAmount(e.target.value)}
              placeholder="e.g. 15000"
              className="w-full pl-8 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-lg font-bold text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500 tabular-nums"
            />
          </div>
        </div>

        <div className="flex items-center gap-2 p-2.5 bg-slate-50 rounded-xl border border-slate-100">
          <input
            type="checkbox"
            id="carryForwardCheck"
            checked={carryForward}
            onChange={(e) => setCarryForward(e.target.checked)}
            className="w-4 h-4 text-emerald-600 rounded"
          />
          <label htmlFor="carryForwardCheck" className="text-xs text-slate-700 cursor-pointer">
            <span className="font-semibold block">Carry forward unused budget</span>
            <span className="text-[11px] text-slate-400">Unspent funds roll over into next month</span>
          </label>
        </div>

        <div className="flex items-center gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 py-2.5 rounded-xl border border-slate-200 text-slate-700 font-semibold text-xs"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="flex-1 py-2.5 rounded-xl bg-emerald-800 hover:bg-emerald-700 text-white font-bold text-xs shadow-md shadow-emerald-900/20"
          >
            Save Budget
          </button>
        </div>
      </form>
    </Modal>
  );
};
