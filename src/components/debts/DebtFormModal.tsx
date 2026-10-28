import React, { useState } from 'react';
import { Modal } from '../common/Modal';
import { useFinance } from '../../context/FinanceContext';
import { DebtDirection, Debt } from '../../types';

interface DebtFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  editingDebt?: Debt | null;
}

export const DebtFormModal: React.FC<DebtFormModalProps> = ({
  isOpen,
  onClose,
  editingDebt,
}) => {
  const { addDebt, updateDebt } = useFinance();

  const [title, setTitle] = useState(editingDebt?.title || '');
  const [personName, setPersonName] = useState(editingDebt?.personName || '');
  const [direction, setDirection] = useState<DebtDirection>(editingDebt?.direction || 'borrowed');
  const [originalAmount, setOriginalAmount] = useState(editingDebt?.originalAmount.toString() || '');
  const [outstandingBalance, setOutstandingBalance] = useState(
    editingDebt?.outstandingBalance.toString() || ''
  );
  const [interestRate, setInterestRate] = useState(editingDebt?.interestRate.toString() || '0');
  const [interestType, setInterestType] = useState<'annual' | 'monthly' | 'none'>(
    editingDebt?.interestType || 'none'
  );
  const [startDate, setStartDate] = useState(
    editingDebt?.startDate || new Date().toISOString().slice(0, 10)
  );
  const [dueDate, setDueDate] = useState(editingDebt?.dueDate || '');
  const [minimumPayment, setMinimumPayment] = useState(
    editingDebt?.minimumPayment?.toString() || ''
  );
  const [notes, setNotes] = useState(editingDebt?.notes || '');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const orig = parseFloat(originalAmount);
    const curr = parseFloat(outstandingBalance) || orig;
    const rate = parseFloat(interestRate) || 0;
    const minPay = minimumPayment ? parseFloat(minimumPayment) : undefined;

    if (isNaN(orig) || orig <= 0) {
      alert('Please enter a valid loan amount');
      return;
    }

    if (editingDebt) {
      updateDebt(editingDebt.id, {
        title,
        personName,
        direction,
        originalAmount: orig,
        outstandingBalance: curr,
        interestRate: rate,
        interestType,
        startDate,
        dueDate: dueDate || undefined,
        minimumPayment: minPay,
        notes: notes.trim() || undefined,
      });
    } else {
      addDebt({
        title,
        personName,
        direction,
        originalAmount: orig,
        outstandingBalance: curr,
        interestRate: rate,
        interestType,
        startDate,
        dueDate: dueDate || undefined,
        minimumPayment: minPay,
        status: 'active',
        notes: notes.trim() || undefined,
      });
    }

    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={editingDebt ? 'Edit Debt Record' : 'Record New Loan / Debt (ঋণ)'}
      subtitle="Track borrowed money or loans given to friends & family"
      maxWidth="md"
    >
      <form onSubmit={handleSubmit} className="space-y-3.5">
        {/* Direction Switcher (Borrowed vs Lent) */}
        <div>
          <label className="block text-[11px] font-bold text-slate-500 uppercase mb-1">
            Debt Type *
          </label>
          <div className="grid grid-cols-2 gap-2 p-1 bg-slate-100 rounded-xl text-xs">
            <button
              type="button"
              onClick={() => setDirection('borrowed')}
              className={`py-2 rounded-lg font-bold transition-all ${
                direction === 'borrowed'
                  ? 'bg-amber-600 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              I Borrowed (আমার দেনা)
            </button>
            <button
              type="button"
              onClick={() => setDirection('lent')}
              className={`py-2 rounded-lg font-bold transition-all ${
                direction === 'lent'
                  ? 'bg-emerald-700 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              I Lent to Someone (আমার পাওনা)
            </button>
          </div>
        </div>

        {/* Title & Counterparty */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          <div>
            <label className="block text-[11px] font-bold text-slate-500 uppercase mb-1">
              Loan Title / Purpose *
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Bike EMI, Friendly Loan"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold"
            />
          </div>
          <div>
            <label className="block text-[11px] font-bold text-slate-500 uppercase mb-1">
              {direction === 'borrowed' ? 'Lender Name (ব্যাংক বা ব্যক্তির নাম) *' : 'Borrower Name (গ্রহীতার নাম) *'}
            </label>
            <input
              type="text"
              required
              placeholder="e.g. City Bank, Hasan Bhai"
              value={personName}
              onChange={(e) => setPersonName(e.target.value)}
              className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold"
            />
          </div>
        </div>

        {/* Amounts */}
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="block text-[11px] font-bold text-slate-500 uppercase mb-1">
              Original Amount (BDT) *
            </label>
            <input
              type="number"
              required
              min="1"
              placeholder="0"
              value={originalAmount}
              onChange={(e) => {
                setOriginalAmount(e.target.value);
                if (!outstandingBalance) setOutstandingBalance(e.target.value);
              }}
              className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold tabular-nums"
            />
          </div>
          <div>
            <label className="block text-[11px] font-bold text-slate-500 uppercase mb-1">
              Current Outstanding Balance *
            </label>
            <input
              type="number"
              required
              min="0"
              placeholder="0"
              value={outstandingBalance}
              onChange={(e) => setOutstandingBalance(e.target.value)}
              className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold tabular-nums"
            />
          </div>
        </div>

        {/* Interest Configuration */}
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="block text-[11px] font-bold text-slate-500 uppercase mb-1">
              Interest Type
            </label>
            <select
              value={interestType}
              onChange={(e) => setInterestType(e.target.value as any)}
              className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold"
            >
              <option value="none">No Interest (Qard al-Hasan)</option>
              <option value="annual">Annual Rate (%)</option>
              <option value="monthly">Monthly Rate (%)</option>
            </select>
          </div>
          <div>
            <label className="block text-[11px] font-bold text-slate-500 uppercase mb-1">
              Interest Rate (%)
            </label>
            <input
              type="number"
              step="any"
              min="0"
              disabled={interestType === 'none'}
              placeholder="0"
              value={interestRate}
              onChange={(e) => setInterestRate(e.target.value)}
              className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold tabular-nums disabled:opacity-50"
            />
          </div>
        </div>

        {/* Dates */}
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="block text-[11px] font-bold text-slate-500 uppercase mb-1">
              Start Date *
            </label>
            <input
              type="date"
              required
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold"
            />
          </div>
          <div>
            <label className="block text-[11px] font-bold text-slate-500 uppercase mb-1">
              Due Date / Expected Payoff
            </label>
            <input
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold"
            />
          </div>
        </div>

        <div>
          <label className="block text-[11px] font-bold text-slate-500 uppercase mb-1">
            Minimum Monthly Payment (Optional)
          </label>
          <input
            type="number"
            placeholder="e.g. 5000"
            value={minimumPayment}
            onChange={(e) => setMinimumPayment(e.target.value)}
            className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold tabular-nums"
          />
        </div>

        <div>
          <label className="block text-[11px] font-bold text-slate-500 uppercase mb-1">
            Notes & Terms
          </label>
          <textarea
            rows={2}
            placeholder="Repayment schedule, guarantor, bank terms..."
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs"
          />
        </div>

        <div className="flex gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 py-2.5 rounded-xl border border-slate-200 text-slate-700 font-semibold text-xs"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="flex-1 py-2.5 rounded-xl bg-emerald-800 text-white font-bold text-xs shadow-md"
          >
            Save Loan Record
          </button>
        </div>
      </form>
    </Modal>
  );
};
