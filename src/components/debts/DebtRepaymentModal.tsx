import React, { useState, useEffect } from 'react';
import { Modal } from '../common/Modal';
import { useFinance } from '../../context/FinanceContext';
import { Debt } from '../../types';
import { formatBDT } from '../../utils/formatters';

interface DebtRepaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  debt: Debt | null;
}

export const DebtRepaymentModal: React.FC<DebtRepaymentModalProps> = ({
  isOpen,
  onClose,
  debt,
}) => {
  const { accounts, recordDebtRepayment, settings } = useFinance();

  const [amount, setAmount] = useState('');
  const [principal, setPrincipal] = useState('');
  const [interest, setInterest] = useState('0');
  const [accountId, setAccountId] = useState('');
  const [date, setDate] = useState(new Date().toISOString().slice(0, 16));
  const [notes, setNotes] = useState('');

  useEffect(() => {
    if (debt) {
      const suggested = debt.minimumPayment || Math.min(debt.outstandingBalance, 5000);
      setAmount(suggested.toString());
      setPrincipal(suggested.toString());
      setInterest('0');
      setAccountId(accounts[0]?.id || '');
      setDate(new Date().toISOString().slice(0, 16));
      setNotes(`Installment payment for ${debt.title}`);
    }
  }, [debt, accounts]);

  if (!debt) return null;

  const handleTotalAmountChange = (val: string) => {
    setAmount(val);
    const num = parseFloat(val) || 0;
    const intr = parseFloat(interest) || 0;
    setPrincipal(Math.max(0, num - intr).toString());
  };

  const handleInterestChange = (val: string) => {
    setInterest(val);
    const num = parseFloat(amount) || 0;
    const intr = parseFloat(val) || 0;
    setPrincipal(Math.max(0, num - intr).toString());
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const totalAmt = parseFloat(amount);
    const princ = parseFloat(principal);
    const intr = parseFloat(interest) || 0;

    if (isNaN(totalAmt) || totalAmt <= 0) {
      alert('Please enter a valid repayment amount');
      return;
    }

    recordDebtRepayment(debt.id, {
      amount: totalAmt,
      principal: princ,
      interest: intr,
      accountId,
      date,
      notes,
    });

    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Record Loan Repayment (কিস্তি পরিশোধ)"
      subtitle={`Payment toward: ${debt.title}`}
      maxWidth="sm"
    >
      <form onSubmit={handleSubmit} className="space-y-3.5">
        <div className="p-3 bg-amber-50 rounded-xl border border-amber-200 text-xs">
          <div className="flex justify-between items-center mb-1">
            <span className="text-amber-800 font-semibold">Current Outstanding Balance:</span>
            <span className="text-sm font-extrabold text-amber-950 tabular-nums">
              {formatBDT(debt.outstandingBalance, { useBengali: settings.useBengaliNumerals })}
            </span>
          </div>
          <p className="text-[11px] text-amber-700">
            Principal reduces debt liability directly. Interest is recorded as an expense.
          </p>
        </div>

        {/* Total Payment Amount */}
        <div>
          <label className="block text-[11px] font-bold text-slate-500 uppercase mb-1">
            Total Paid in BDT (টাকা) *
          </label>
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xl font-bold text-slate-400">
              ৳
            </span>
            <input
              type="number"
              required
              min="1"
              value={amount}
              onChange={(e) => handleTotalAmountChange(e.target.value)}
              className="w-full pl-8 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xl font-bold text-slate-900 tabular-nums"
            />
          </div>
        </div>

        {/* Principal vs Interest breakdown */}
        <div className="grid grid-cols-2 gap-2 text-xs">
          <div>
            <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">
              Principal Reduction (মূলধন)
            </label>
            <input
              type="number"
              value={principal}
              onChange={(e) => setPrincipal(e.target.value)}
              className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-semibold tabular-nums"
            />
          </div>
          <div>
            <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">
              Interest Expense (সুদ/চার্জ)
            </label>
            <input
              type="number"
              value={interest}
              onChange={(e) => handleInterestChange(e.target.value)}
              className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-semibold tabular-nums"
            />
          </div>
        </div>

        {/* Source Account */}
        <div>
          <label className="block text-[11px] font-bold text-slate-500 uppercase mb-1">
            Paid From Account *
          </label>
          <select
            value={accountId}
            onChange={(e) => setAccountId(e.target.value)}
            required
            className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-900"
          >
            {accounts.map((acc) => (
              <option key={acc.id} value={acc.id}>
                {acc.name}
              </option>
            ))}
          </select>
        </div>

        {/* Date */}
        <div>
          <label className="block text-[11px] font-bold text-slate-500 uppercase mb-1">
            Payment Date
          </label>
          <input
            type="datetime-local"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="w-full p-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold"
          />
        </div>

        {/* Notes */}
        <div>
          <label className="block text-[11px] font-bold text-slate-500 uppercase mb-1">
            Notes (Optional)
          </label>
          <input
            type="text"
            placeholder="Receipt or bank reference"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className="w-full p-2 bg-slate-50 border border-slate-200 rounded-xl text-xs"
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
            className="flex-1 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs shadow-md"
          >
            Record Payment
          </button>
        </div>
      </form>
    </Modal>
  );
};
