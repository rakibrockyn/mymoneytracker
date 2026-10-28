import React, { useState } from 'react';
import { Modal } from '../common/Modal';
import { useFinance } from '../../context/FinanceContext';
import { SavingsGoal } from '../../types';
import { formatBDT, formatDateBD } from '../../utils/formatters';
import { PiggyBank, Plus, ArrowUpRight, ArrowDownLeft, Trash2, Target, CheckCircle2 } from 'lucide-react';

export const SavingsGoalsModal: React.FC = () => {
  const {
    savingsGoals,
    accounts,
    addSavingsGoal,
    depositToSavingsGoal,
    withdrawFromSavingsGoal,
    deleteSavingsGoal,
    isSavingsModalOpen,
    setIsSavingsModalOpen,
    settings,
  } = useFinance();

  const [isAdding, setIsAdding] = useState(false);
  const [name, setName] = useState('');
  const [targetAmount, setTargetAmount] = useState('');
  const [deadline, setDeadline] = useState('');
  const [category, setCategory] = useState<SavingsGoal['category']>('emergency');
  const [notes, setNotes] = useState('');

  // Deposit/Withdraw Action Drawer
  const [activeGoal, setActiveGoal] = useState<SavingsGoal | null>(null);
  const [actionType, setActionType] = useState<'deposit' | 'withdraw'>('deposit');
  const [actionAmount, setActionAmount] = useState('');
  const [selectedAccountId, setSelectedAccountId] = useState(accounts[0]?.id || '');
  const [actionNotes, setActionNotes] = useState('');

  const handleCreateGoal = (e: React.FormEvent) => {
    e.preventDefault();
    const target = parseFloat(targetAmount);
    if (isNaN(target) || target <= 0 || !name.trim()) return;

    addSavingsGoal({
      name: name.trim(),
      targetAmount: target,
      deadline: deadline || undefined,
      category,
      icon: 'PiggyBank',
      color: '#059669',
      notes: notes.trim() || undefined,
    });

    setName('');
    setTargetAmount('');
    setIsAdding(false);
  };

  const handleExecuteAction = (e: React.FormEvent) => {
    e.preventDefault();
    const amt = parseFloat(actionAmount);
    if (!activeGoal || isNaN(amt) || amt <= 0) return;

    if (actionType === 'deposit') {
      depositToSavingsGoal(activeGoal.id, amt, selectedAccountId, actionNotes);
    } else {
      withdrawFromSavingsGoal(activeGoal.id, amt, selectedAccountId, actionNotes);
    }

    setActiveGoal(null);
    setActionAmount('');
    setActionNotes('');
  };

  const totalSaved = savingsGoals.reduce((sum, g) => sum + g.currentAmount, 0);
  const totalTarget = savingsGoals.reduce((sum, g) => sum + g.targetAmount, 0);

  return (
    <Modal
      isOpen={isSavingsModalOpen}
      onClose={() => {
        setIsSavingsModalOpen(false);
        setIsAdding(false);
        setActiveGoal(null);
      }}
      title="Savings Goals & Reserves (সঞ্চয় লক্ষ্য)"
      subtitle="Track your DPS, Emergency Fund, Umrah, and asset targets"
      maxWidth="md"
    >
      <div className="space-y-4">
        {/* Total Savings Overview */}
        <div className="p-3.5 bg-teal-950 text-white rounded-2xl border border-teal-800 flex items-center justify-between">
          <div>
            <span className="text-[10px] font-bold text-teal-300 uppercase tracking-wider block">
              Total Accumulated Savings
            </span>
            <div className="text-xl font-extrabold text-lime-400 tabular-nums">
              {formatBDT(totalSaved, { useBengali: settings.useBengaliNumerals })}
            </div>
            <span className="text-[11px] text-teal-200">
              Target: {formatBDT(totalTarget)} ({Math.round((totalSaved / (totalTarget || 1)) * 100)}% achieved)
            </span>
          </div>
          <button
            type="button"
            onClick={() => setIsAdding(!isAdding)}
            className="px-3 py-1.5 bg-teal-800 hover:bg-teal-700 text-white rounded-xl text-xs font-bold flex items-center gap-1 shadow-xs"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>New Goal</span>
          </button>
        </div>

        {/* Create Form */}
        {isAdding && (
          <form onSubmit={handleCreateGoal} className="p-3 bg-slate-50 rounded-2xl border border-slate-200 space-y-3">
            <div className="flex items-center justify-between border-b pb-1.5">
              <span className="text-xs font-bold text-slate-800">New Financial Goal</span>
              <button
                type="button"
                onClick={() => setIsAdding(false)}
                className="text-xs text-slate-400 hover:text-slate-600"
              >
                Cancel
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs">
              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase mb-0.5">Goal Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Emergency Fund, Hajj"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full p-2 bg-white border border-slate-200 rounded-lg font-semibold"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase mb-0.5">Category</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as any)}
                  className="w-full p-2 bg-white border border-slate-200 rounded-lg font-semibold"
                >
                  <option value="emergency">Emergency Reserve</option>
                  <option value="hajj">Hajj / Umrah Fund</option>
                  <option value="education">Higher Education</option>
                  <option value="gadget">Laptop / Phone</option>
                  <option value="travel">Travel & Vacation</option>
                  <option value="family">Family Security</option>
                  <option value="business">Business Capital</option>
                  <option value="other">Other Goal</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs">
              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase mb-0.5">Target Amount (BDT) *</label>
                <input
                  type="number"
                  required
                  min="1"
                  placeholder="0"
                  value={targetAmount}
                  onChange={(e) => setTargetAmount(e.target.value)}
                  className="w-full p-2 bg-white border border-slate-200 rounded-lg font-bold tabular-nums"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase mb-0.5">Target Deadline</label>
                <input
                  type="date"
                  value={deadline}
                  onChange={(e) => setDeadline(e.target.value)}
                  className="w-full p-2 bg-white border border-slate-200 rounded-lg font-semibold"
                />
              </div>
            </div>

            <div className="flex gap-2 pt-1">
              <button
                type="button"
                onClick={() => setIsAdding(false)}
                className="flex-1 py-2 bg-slate-200 rounded-lg text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="flex-1 py-2 bg-teal-800 text-white rounded-lg text-xs font-bold"
              >
                Save Goal
              </button>
            </div>
          </form>
        )}

        {/* Deposit / Withdraw Modal Sub-form */}
        {activeGoal && (
          <form onSubmit={handleExecuteAction} className="p-3 bg-teal-50 border border-teal-200 rounded-2xl space-y-3">
            <div className="flex items-center justify-between border-b border-teal-200/80 pb-1.5">
              <span className="text-xs font-bold text-teal-950">
                {actionType === 'deposit' ? 'Deposit to' : 'Withdraw from'}: {activeGoal.name}
              </span>
              <button
                type="button"
                onClick={() => setActiveGoal(null)}
                className="text-xs text-teal-700 hover:text-teal-900"
              >
                Cancel
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs">
              <div>
                <label className="block text-[10px] font-bold text-teal-900 uppercase mb-0.5">Action</label>
                <div className="flex gap-1">
                  <button
                    type="button"
                    onClick={() => setActionType('deposit')}
                    className={`flex-1 py-1.5 rounded-lg text-xs font-bold ${
                      actionType === 'deposit' ? 'bg-teal-800 text-white' : 'bg-white text-teal-800'
                    }`}
                  >
                    Deposit
                  </button>
                  <button
                    type="button"
                    onClick={() => setActionType('withdraw')}
                    className={`flex-1 py-1.5 rounded-lg text-xs font-bold ${
                      actionType === 'withdraw' ? 'bg-teal-800 text-white' : 'bg-white text-teal-800'
                    }`}
                  >
                    Withdraw
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-teal-900 uppercase mb-0.5">Account</label>
                <select
                  value={selectedAccountId}
                  onChange={(e) => setSelectedAccountId(e.target.value)}
                  className="w-full p-2 bg-white border border-teal-200 rounded-lg text-xs font-semibold"
                >
                  {accounts.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-bold text-teal-900 uppercase mb-0.5">Amount in BDT *</label>
              <input
                type="number"
                required
                min="1"
                placeholder="0"
                value={actionAmount}
                onChange={(e) => setActionAmount(e.target.value)}
                className="w-full p-2 bg-white border border-teal-200 rounded-lg text-base font-bold tabular-nums"
              />
            </div>

            <div className="flex gap-2 pt-1">
              <button
                type="button"
                onClick={() => setActiveGoal(null)}
                className="flex-1 py-1.5 bg-slate-200 rounded-lg text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="flex-1 py-1.5 bg-teal-800 text-white rounded-lg text-xs font-bold shadow-xs"
              >
                Confirm {actionType === 'deposit' ? 'Deposit' : 'Withdrawal'}
              </button>
            </div>
          </form>
        )}

        {/* Goals List */}
        <div className="space-y-3">
          {savingsGoals.map((goal) => {
            const percent = Math.min(100, Math.round((goal.currentAmount / goal.targetAmount) * 100));

            return (
              <div key={goal.id} className="p-3.5 bg-white rounded-2xl border border-slate-200/80 shadow-xs space-y-2.5">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="text-xs font-bold text-slate-900">{goal.name}</h3>
                    <div className="text-[11px] text-slate-400 capitalize">
                      {goal.category} {goal.deadline && `· Due ${formatDateBD(goal.deadline, 'short')}`}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => deleteSavingsGoal(goal.id)}
                    className="p-1 text-slate-300 hover:text-rose-600"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* Progress */}
                <div className="space-y-1">
                  <div className="flex justify-between text-xs tabular-nums font-semibold">
                    <span className="text-emerald-700">{formatBDT(goal.currentAmount)}</span>
                    <span className="text-slate-500">{formatBDT(goal.targetAmount)}</span>
                  </div>

                  <div className="w-full bg-slate-100 rounded-full h-2.5 overflow-hidden">
                    <div
                      style={{ width: `${percent}%` }}
                      className="h-full bg-emerald-600 rounded-full transition-all duration-300"
                    />
                  </div>

                  <div className="flex justify-between text-[10px] text-slate-400">
                    <span>{percent}% completed</span>
                    <span>Remaining: {formatBDT(Math.max(0, goal.targetAmount - goal.currentAmount))}</span>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-2 pt-1 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => {
                      setActiveGoal(goal);
                      setActionType('deposit');
                      setActionAmount('');
                    }}
                    className="flex-1 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-[11px] font-bold flex items-center justify-center gap-1 transition-colors"
                  >
                    <ArrowDownLeft className="w-3.5 h-3.5" />
                    <span>Deposit</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setActiveGoal(goal);
                      setActionType('withdraw');
                      setActionAmount('');
                    }}
                    className="flex-1 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-[11px] font-bold flex items-center justify-center gap-1 transition-colors"
                  >
                    <ArrowUpRight className="w-3.5 h-3.5" />
                    <span>Withdraw</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </Modal>
  );
};
