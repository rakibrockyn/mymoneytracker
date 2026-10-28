import React, { useState, useEffect } from 'react';
import { Modal } from '../common/Modal';
import { useFinance } from '../../context/FinanceContext';
import { TransactionType, Transaction } from '../../types';
import { formatBDT } from '../../utils/formatters';
import { AlertCircle, Check, Camera, Image, Tag, ArrowRight } from 'lucide-react';

export const TransactionFormModal: React.FC = () => {
  const {
    isAddTxModalOpen,
    setIsAddTxModalOpen,
    presetTxType,
    accounts,
    categories,
    savingsGoals,
    debts,
    addTransaction,
    settings,
  } = useFinance();

  const [type, setType] = useState<TransactionType>(presetTxType || 'expense');
  const [amount, setAmount] = useState<string>('');
  const [categoryId, setCategoryId] = useState<string>('');
  const [subcategory, setSubcategory] = useState<string>('');
  const [fromAccountId, setFromAccountId] = useState<string>('');
  const [toAccountId, setToAccountId] = useState<string>('');
  const [savingsGoalId, setSavingsGoalId] = useState<string>('');
  const [debtId, setDebtId] = useState<string>('');
  const [principalAmount, setPrincipalAmount] = useState<string>('');
  const [interestAmount, setInterestAmount] = useState<string>('');
  const [description, setDescription] = useState<string>('');
  const [notes, setNotes] = useState<string>('');
  const [tagInput, setTagInput] = useState<string>('');
  const [tags, setTags] = useState<string[]>([]);
  const [dateTime, setDateTime] = useState<string>(() => new Date().toISOString().slice(0, 16));
  const [duplicateWarningTx, setDuplicateWarningTx] = useState<Transaction | null>(null);

  // Sync preset type when opening
  useEffect(() => {
    if (isAddTxModalOpen) {
      setType(presetTxType || 'expense');
      setAmount('');
      setDescription('');
      setNotes('');
      setTags([]);
      setTagInput('');
      setDateTime(new Date().toISOString().slice(0, 16));
      setDuplicateWarningTx(null);

      // Default account selection
      const defAcc = accounts.find((a) => a.isDefault)?.id || accounts[0]?.id || '';
      if (presetTxType === 'income') {
        setToAccountId(defAcc);
        setFromAccountId('');
      } else {
        setFromAccountId(defAcc);
        setToAccountId(accounts[1]?.id || '');
      }

      // Default category
      const defaultCats = categories.filter((c) => c.type === (presetTxType === 'income' ? 'income' : 'expense'));
      if (defaultCats.length > 0) {
        setCategoryId(defaultCats[0].id);
        setSubcategory(defaultCats[0].subcategories[0] || '');
      }
    }
  }, [isAddTxModalOpen, presetTxType, accounts, categories]);

  // When type changes, update suitable category and account defaults
  const handleTypeChange = (newType: TransactionType) => {
    setType(newType);
    const catType = newType === 'income' ? 'income' : 'expense';
    const availableCats = categories.filter((c) => c.type === catType);
    if (availableCats.length > 0) {
      setCategoryId(availableCats[0].id);
      setSubcategory(availableCats[0].subcategories[0] || '');
    } else {
      setCategoryId('');
      setSubcategory('');
    }
  };

  const selectedCategory = categories.find((c) => c.id === categoryId);

  const handleSubmit = (e?: React.FormEvent, forceBypassDuplicate = false) => {
    if (e) e.preventDefault();
    const numAmount = parseFloat(amount);
    if (isNaN(numAmount) || numAmount <= 0) {
      alert('Please enter a valid amount in BDT');
      return;
    }

    const txPayload: Omit<Transaction, 'id' | 'createdAt'> = {
      date: dateTime,
      type,
      amount: numAmount,
      categoryId: type === 'transfer' ? '' : categoryId,
      subcategory: type === 'transfer' ? '' : subcategory,
      fromAccountId:
        type === 'income' || type === 'debt_received' || type === 'savings_withdrawal' || type === 'refund'
          ? undefined
          : fromAccountId,
      toAccountId:
        type === 'expense' || type === 'debt_repayment' || type === 'savings_deposit'
          ? undefined
          : toAccountId,
      description: description.trim() || `${type.replace('_', ' ').toUpperCase()} (${formatBDT(numAmount)})`,
      notes: notes.trim() || undefined,
      tags: tags.length > 0 ? tags : undefined,
      savingsGoalId: savingsGoalId || undefined,
      debtId: debtId || undefined,
      principalAmount: principalAmount ? parseFloat(principalAmount) : undefined,
      interestAmount: interestAmount ? parseFloat(interestAmount) : undefined,
    };

    const res = addTransaction(txPayload, forceBypassDuplicate);

    if (!res.success && res.duplicateWarning) {
      setDuplicateWarningTx(res.duplicateWarning);
      return;
    }

    setIsAddTxModalOpen(false);
  };

  const handleAddTag = () => {
    if (tagInput.trim() && !tags.includes(tagInput.trim())) {
      setTags([...tags, tagInput.trim()]);
      setTagInput('');
    }
  };

  const removeTag = (tagToRemove: string) => {
    setTags(tags.filter((t) => t !== tagToRemove));
  };

  const filteredCategories = categories.filter((c) => {
    if (type === 'income') return c.type === 'income';
    if (type === 'expense') return c.type === 'expense';
    return true;
  });

  return (
    <Modal
      isOpen={isAddTxModalOpen}
      onClose={() => setIsAddTxModalOpen(false)}
      title="Record Transaction (নতুন লেনদেন)"
      subtitle="Enter your payment or receipt details in BDT"
      maxWidth="md"
    >
      {/* Duplicate Warning Prompt */}
      {duplicateWarningTx && (
        <div className="mb-4 p-3 bg-amber-50 border border-amber-300 rounded-xl text-amber-900 text-xs animate-in fade-in">
          <div className="flex items-start gap-2">
            <AlertCircle className="w-4 h-4 text-amber-600 mt-0.5 shrink-0" />
            <div>
              <div className="font-bold">Possible Duplicate Detected!</div>
              <p className="mt-1">
                A transaction for <strong>{formatBDT(duplicateWarningTx.amount)}</strong> was recorded recently on{' '}
                {duplicateWarningTx.date.slice(0, 16)}.
              </p>
              <div className="flex items-center gap-2 mt-2">
                <button
                  type="button"
                  onClick={() => handleSubmit(undefined, true)}
                  className="px-3 py-1 rounded-lg bg-amber-600 text-white font-semibold hover:bg-amber-700"
                >
                  Save Anyway
                </button>
                <button
                  type="button"
                  onClick={() => setDuplicateWarningTx(null)}
                  className="px-3 py-1 rounded-lg bg-slate-200 text-slate-800 font-semibold hover:bg-slate-300"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <form onSubmit={(e) => handleSubmit(e)} className="space-y-4">
        {/* 1. Transaction Type Selector Tabs */}
        <div>
          <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">
            Transaction Type
          </label>
          <div className="grid grid-cols-4 gap-1 p-1 bg-slate-100 rounded-xl text-xs">
            <button
              type="button"
              onClick={() => handleTypeChange('expense')}
              className={`py-1.5 px-2 rounded-lg font-semibold transition-all ${
                type === 'expense' ? 'bg-rose-600 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Expense
            </button>
            <button
              type="button"
              onClick={() => handleTypeChange('income')}
              className={`py-1.5 px-2 rounded-lg font-semibold transition-all ${
                type === 'income' ? 'bg-emerald-700 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Income
            </button>
            <button
              type="button"
              onClick={() => handleTypeChange('transfer')}
              className={`py-1.5 px-2 rounded-lg font-semibold transition-all ${
                type === 'transfer' ? 'bg-blue-600 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Transfer
            </button>
            <button
              type="button"
              onClick={() => handleTypeChange('debt_repayment')}
              className={`py-1.5 px-2 rounded-lg font-semibold transition-all ${
                type === 'debt_repayment' ? 'bg-amber-600 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Debt Pay
            </button>
          </div>
          {/* Secondary Type Pill Row */}
          <div className="flex items-center gap-1.5 mt-1.5 overflow-x-auto text-[11px]">
            <button
              type="button"
              onClick={() => handleTypeChange('savings_deposit')}
              className={`px-2.5 py-1 rounded-md font-medium shrink-0 ${
                type === 'savings_deposit' ? 'bg-teal-700 text-white' : 'bg-slate-100 text-slate-600'
              }`}
            >
              + Savings Deposit
            </button>
            <button
              type="button"
              onClick={() => handleTypeChange('savings_withdrawal')}
              className={`px-2.5 py-1 rounded-md font-medium shrink-0 ${
                type === 'savings_withdrawal' ? 'bg-teal-700 text-white' : 'bg-slate-100 text-slate-600'
              }`}
            >
              - Savings Withdraw
            </button>
            <button
              type="button"
              onClick={() => handleTypeChange('refund')}
              className={`px-2.5 py-1 rounded-md font-medium shrink-0 ${
                type === 'refund' ? 'bg-purple-700 text-white' : 'bg-slate-100 text-slate-600'
              }`}
            >
              Refund
            </button>
          </div>
        </div>

        {/* 2. Amount Input (Big, clear with BDT ৳ symbol) */}
        <div>
          <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1">
            Amount in BDT (টাকার পরিমাণ) *
          </label>
          <div className="relative">
            <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-2xl font-bold text-slate-400">
              ৳
            </span>
            <input
              type="number"
              step="any"
              min="1"
              required
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="0"
              className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-2xl font-bold text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500 tabular-nums"
              autoFocus
            />
          </div>
        </div>

        {/* 3. Account Selectors */}
        {type === 'transfer' ? (
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-[11px] font-bold text-slate-500 uppercase mb-1">From Account *</label>
              <select
                value={fromAccountId}
                onChange={(e) => setFromAccountId(e.target.value)}
                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-900"
              >
                {accounts.map((acc) => (
                  <option key={acc.id} value={acc.id}>
                    {acc.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-bold text-slate-500 uppercase mb-1">To Account *</label>
              <select
                value={toAccountId}
                onChange={(e) => setToAccountId(e.target.value)}
                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-900"
              >
                {accounts
                  .filter((a) => a.id !== fromAccountId)
                  .map((acc) => (
                    <option key={acc.id} value={acc.id}>
                      {acc.name}
                    </option>
                  ))}
              </select>
            </div>
          </div>
        ) : type === 'income' || type === 'debt_received' || type === 'savings_withdrawal' || type === 'refund' ? (
          <div>
            <label className="block text-[11px] font-bold text-slate-500 uppercase mb-1">Deposit To Account *</label>
            <select
              value={toAccountId}
              onChange={(e) => setToAccountId(e.target.value)}
              className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-900"
            >
              {accounts.map((acc) => (
                <option key={acc.id} value={acc.id}>
                  {acc.name}
                </option>
              ))}
            </select>
          </div>
        ) : (
          <div>
            <label className="block text-[11px] font-bold text-slate-500 uppercase mb-1">Payment Method / Account *</label>
            <select
              value={fromAccountId}
              onChange={(e) => setFromAccountId(e.target.value)}
              className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-900"
            >
              {accounts.map((acc) => (
                <option key={acc.id} value={acc.id}>
                  {acc.name}
                </option>
              ))}
            </select>
          </div>
        )}

        {/* 4. Category & Subcategory (for Income/Expense/Refund) */}
        {type !== 'transfer' && type !== 'savings_deposit' && type !== 'savings_withdrawal' && (
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-[11px] font-bold text-slate-500 uppercase mb-1">Category *</label>
              <select
                value={categoryId}
                onChange={(e) => {
                  setCategoryId(e.target.value);
                  const cat = categories.find((c) => c.id === e.target.value);
                  setSubcategory(cat?.subcategories[0] || '');
                }}
                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-900"
              >
                {filteredCategories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-500 uppercase mb-1">Subcategory</label>
              {selectedCategory && selectedCategory.subcategories.length > 0 ? (
                <select
                  value={subcategory}
                  onChange={(e) => setSubcategory(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-900"
                >
                  <option value="">General</option>
                  {selectedCategory.subcategories.map((sub) => (
                    <option key={sub} value={sub}>
                      {sub}
                    </option>
                  ))}
                </select>
              ) : (
                <input
                  type="text"
                  placeholder="e.g. Rice, Rickshaw"
                  value={subcategory}
                  onChange={(e) => setSubcategory(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-900"
                />
              )}
            </div>
          </div>
        )}

        {/* Savings Goal Target (if savings deposit/withdraw) */}
        {(type === 'savings_deposit' || type === 'savings_withdrawal') && (
          <div>
            <label className="block text-[11px] font-bold text-slate-500 uppercase mb-1">Savings Goal *</label>
            <select
              value={savingsGoalId}
              onChange={(e) => setSavingsGoalId(e.target.value)}
              required
              className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-900"
            >
              <option value="">-- Select Goal --</option>
              {savingsGoals.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.name} (Saved: {formatBDT(g.currentAmount)})
                </option>
              ))}
            </select>
          </div>
        )}

        {/* Debt Association (if debt repayment) */}
        {type === 'debt_repayment' && debts.length > 0 && (
          <div className="space-y-2 bg-amber-50/70 p-3 rounded-xl border border-amber-200">
            <div>
              <label className="block text-[11px] font-bold text-amber-900 uppercase mb-1">Select Debt Loan *</label>
              <select
                value={debtId}
                onChange={(e) => {
                  setDebtId(e.target.value);
                  const selected = debts.find((d) => d.id === e.target.value);
                  if (selected && amount) {
                    const amt = parseFloat(amount) || 0;
                    setPrincipalAmount(amt.toString());
                    setInterestAmount('0');
                  }
                }}
                className="w-full p-2 bg-white border border-amber-300 rounded-lg text-xs font-semibold text-slate-900"
              >
                <option value="">-- Independent Debt Payment --</option>
                {debts.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.title} (Due: {formatBDT(d.outstandingBalance)})
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs">
              <div>
                <label className="block text-[10px] text-slate-600 font-medium">Principal Reduction</label>
                <input
                  type="number"
                  placeholder="Principal"
                  value={principalAmount}
                  onChange={(e) => setPrincipalAmount(e.target.value)}
                  className="w-full p-2 bg-white border border-amber-200 rounded-lg text-xs font-semibold"
                />
              </div>
              <div>
                <label className="block text-[10px] text-slate-600 font-medium">Interest Expense</label>
                <input
                  type="number"
                  placeholder="Interest"
                  value={interestAmount}
                  onChange={(e) => setInterestAmount(e.target.value)}
                  className="w-full p-2 bg-white border border-amber-200 rounded-lg text-xs font-semibold"
                />
              </div>
            </div>
          </div>
        )}

        {/* 5. Description and Date/Time */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          <div>
            <label className="block text-[11px] font-bold text-slate-500 uppercase mb-1">Description</label>
            <input
              type="text"
              placeholder="e.g. Shantinagar raw bazar, Uber ride"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-900"
            />
          </div>
          <div>
            <label className="block text-[11px] font-bold text-slate-500 uppercase mb-1">Date & Time (Asia/Dhaka)</label>
            <input
              type="datetime-local"
              value={dateTime}
              onChange={(e) => setDateTime(e.target.value)}
              className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-900"
            />
          </div>
        </div>

        {/* 6. Tags */}
        <div>
          <label className="block text-[11px] font-bold text-slate-500 uppercase mb-1">Tags (Optional)</label>
          <div className="flex gap-1.5 mb-1.5">
            <input
              type="text"
              placeholder="Add tag (e.g., eid, urgent, business)"
              value={tagInput}
              onChange={(e) => setTagInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleAddTag();
                }
              }}
              className="flex-1 p-2 bg-slate-50 border border-slate-200 rounded-lg text-xs"
            />
            <button
              type="button"
              onClick={handleAddTag}
              className="px-3 py-2 bg-slate-200 hover:bg-slate-300 rounded-lg text-xs font-bold text-slate-700"
            >
              Add
            </button>
          </div>
          {tags.length > 0 && (
            <div className="flex flex-wrap gap-1">
              {tags.map((tag) => (
                <span
                  key={tag}
                  onClick={() => removeTag(tag)}
                  className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 text-[11px] cursor-pointer hover:bg-rose-100 hover:text-rose-700 flex items-center gap-1"
                >
                  #{tag} &times;
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Action Buttons */}
        <div className="pt-2 flex items-center gap-2">
          <button
            type="button"
            onClick={() => setIsAddTxModalOpen(false)}
            className="flex-1 py-3 px-4 rounded-xl border border-slate-200 text-slate-700 font-semibold text-xs hover:bg-slate-50 transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="flex-1 py-3 px-4 rounded-xl bg-emerald-800 hover:bg-emerald-700 text-white font-bold text-xs shadow-md shadow-emerald-900/20 active:scale-[0.98] transition-all"
          >
            Save Transaction
          </button>
        </div>
      </form>
    </Modal>
  );
};
