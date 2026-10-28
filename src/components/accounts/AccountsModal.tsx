import React, { useState } from 'react';
import { Modal } from '../common/Modal';
import { useFinance } from '../../context/FinanceContext';
import { Account, AccountType } from '../../types';
import { formatBDT } from '../../utils/formatters';
import { BANGLADESH_ACCOUNTS_PRESETS } from '../../data/bangladeshDefaults';
import {
  Wallet,
  Plus,
  ArrowRightLeft,
  Trash2,
  Building2,
  Smartphone,
  Banknote,
  CheckCircle,
} from 'lucide-react';

export const AccountsModal: React.FC = () => {
  const {
    accounts,
    accountBalances,
    totalAvailableCash,
    addAccount,
    deleteAccount,
    addTransaction,
    isAccountsModalOpen,
    setIsAccountsModalOpen,
    quickTransferModalOpen,
    setQuickTransferModalOpen,
    settings,
  } = useFinance();

  const [isAddingAccount, setIsAddingAccount] = useState(false);
  const [name, setName] = useState('');
  const [type, setType] = useState<AccountType>('bank');
  const [institutionName, setInstitutionName] = useState('');
  const [accountNumber, setAccountNumber] = useState('');
  const [openingBalance, setOpeningBalance] = useState('');
  const [color, setColor] = useState('#059669');

  // Quick Transfer State
  const [transferFrom, setTransferFrom] = useState(accounts[0]?.id || '');
  const [transferTo, setTransferTo] = useState(accounts[1]?.id || '');
  const [transferAmount, setTransferAmount] = useState('');
  const [transferNotes, setTransferNotes] = useState('');

  const handleCreateAccount = (e: React.FormEvent) => {
    e.preventDefault();
    const opBal = parseFloat(openingBalance) || 0;
    if (!name.trim()) return;

    addAccount({
      name: name.trim(),
      type,
      institutionName: institutionName.trim() || undefined,
      accountNumber: accountNumber.trim() || undefined,
      openingBalance: opBal,
      color,
      icon: type === 'cash' ? 'Banknote' : type === 'bank' ? 'Landmark' : 'Smartphone',
    });

    setName('');
    setInstitutionName('');
    setAccountNumber('');
    setOpeningBalance('');
    setIsAddingAccount(false);
  };

  const handleExecuteTransfer = (e: React.FormEvent) => {
    e.preventDefault();
    const amt = parseFloat(transferAmount);
    if (isNaN(amt) || amt <= 0) {
      alert('Please enter a valid transfer amount');
      return;
    }
    if (transferFrom === transferTo) {
      alert('Source and destination accounts must be different');
      return;
    }

    const fromAcc = accounts.find((a) => a.id === transferFrom);
    const toAcc = accounts.find((a) => a.id === transferTo);

    addTransaction(
      {
        date: new Date().toISOString().slice(0, 16),
        type: 'transfer',
        amount: amt,
        categoryId: '',
        fromAccountId: transferFrom,
        toAccountId: transferTo,
        description: `Transfer: ${fromAcc?.name.split(' ')[0]} to ${toAcc?.name.split(' ')[0]}`,
        notes: transferNotes || undefined,
      },
      true
    );

    setTransferAmount('');
    setTransferNotes('');
    setQuickTransferModalOpen(false);
  };

  const selectPreset = (preset: typeof BANGLADESH_ACCOUNTS_PRESETS[0]) => {
    setName(preset.name);
    setType(preset.type);
    setColor(preset.color);
    setInstitutionName(preset.institutionName || '');
  };

  return (
    <>
      <Modal
        isOpen={isAccountsModalOpen}
        onClose={() => {
          setIsAccountsModalOpen(false);
          setIsAddingAccount(false);
        }}
        title="Accounts & Wallets (হিসাব ও ওয়ালেট)"
        subtitle="Manage cash in hand, bKash, Nagad, and bank accounts"
        maxWidth="md"
      >
        <div className="space-y-4">
          {/* Total Available Cash Banner */}
          <div className="p-3.5 bg-emerald-950 text-white rounded-2xl border border-emerald-800 flex items-center justify-between">
            <div>
              <span className="text-[10px] font-bold text-emerald-300 uppercase tracking-wider block">
                Total Available Balance
              </span>
              <div className="text-xl font-extrabold text-lime-400 tabular-nums">
                {formatBDT(totalAvailableCash, { useBengali: settings.useBengaliNumerals })}
              </div>
            </div>
            <button
              type="button"
              onClick={() => setQuickTransferModalOpen(true)}
              className="px-3 py-1.5 bg-emerald-800 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold flex items-center gap-1 shadow-xs"
            >
              <ArrowRightLeft className="w-3.5 h-3.5" />
              <span>Transfer</span>
            </button>
          </div>

          {/* New Account Form */}
          {isAddingAccount ? (
            <form onSubmit={handleCreateAccount} className="p-3 bg-slate-50 rounded-2xl border border-slate-200 space-y-3">
              <div className="flex items-center justify-between border-b pb-1.5">
                <span className="text-xs font-bold text-slate-800">New Account Setup</span>
                <button
                  type="button"
                  onClick={() => setIsAddingAccount(false)}
                  className="text-xs text-slate-400 hover:text-slate-600"
                >
                  Cancel
                </button>
              </div>

              {/* Bangladesh Presets */}
              <div>
                <span className="block text-[10px] font-bold text-slate-400 uppercase mb-1">
                  Quick Bangladesh Presets:
                </span>
                <div className="flex gap-1.5 overflow-x-auto pb-1 text-xs">
                  {BANGLADESH_ACCOUNTS_PRESETS.map((p, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => selectPreset(p)}
                      className="px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-slate-700 text-[11px] font-medium whitespace-nowrap hover:bg-slate-100 shrink-0"
                    >
                      {p.name.split(' ')[0]}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs">
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase mb-0.5">Account Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. bKash Personal"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full p-2 bg-white border border-slate-200 rounded-lg font-semibold"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase mb-0.5">Account Type</label>
                  <select
                    value={type}
                    onChange={(e) => setType(e.target.value as any)}
                    className="w-full p-2 bg-white border border-slate-200 rounded-lg font-semibold"
                  >
                    <option value="cash">Cash in Hand</option>
                    <option value="bkash">bKash</option>
                    <option value="nagad">Nagad</option>
                    <option value="rocket">Rocket</option>
                    <option value="bank">Bank Account</option>
                    <option value="other">Other MFS</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs">
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase mb-0.5">Opening Balance (BDT)</label>
                  <input
                    type="number"
                    placeholder="0"
                    value={openingBalance}
                    onChange={(e) => setOpeningBalance(e.target.value)}
                    className="w-full p-2 bg-white border border-slate-200 rounded-lg font-bold"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase mb-0.5">Account Number (Optional)</label>
                  <input
                    type="text"
                    placeholder="017... or Bank A/C"
                    value={accountNumber}
                    onChange={(e) => setAccountNumber(e.target.value)}
                    className="w-full p-2 bg-white border border-slate-200 rounded-lg"
                  />
                </div>
              </div>

              <div className="flex gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setIsAddingAccount(false)}
                  className="flex-1 py-2 bg-slate-200 rounded-lg text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2 bg-emerald-800 text-white rounded-lg text-xs font-bold"
                >
                  Create Account
                </button>
              </div>
            </form>
          ) : (
            <button
              type="button"
              onClick={() => setIsAddingAccount(true)}
              className="w-full py-2.5 rounded-xl border border-dashed border-slate-300 text-slate-600 hover:text-emerald-800 hover:border-emerald-500 hover:bg-emerald-50/50 text-xs font-bold flex items-center justify-center gap-1.5 transition-colors"
            >
              <Plus className="w-4 h-4" />
              <span>Add Cash, MFS or Bank Account</span>
            </button>
          )}

          {/* Account Rows */}
          <div className="divide-y divide-slate-100 bg-white rounded-2xl border border-slate-200/80 overflow-hidden">
            {accounts.map((acc) => {
              const currentBal = accountBalances[acc.id] !== undefined ? accountBalances[acc.id] : acc.openingBalance;

              return (
                <div key={acc.id} className="p-3 flex items-center justify-between hover:bg-slate-50 transition-colors">
                  <div className="flex items-center gap-3 truncate">
                    <div
                      className="w-10 h-10 rounded-xl flex items-center justify-center text-white shrink-0 shadow-xs"
                      style={{ backgroundColor: acc.color }}
                    >
                      {acc.type === 'cash' ? (
                        <Banknote className="w-5 h-5" />
                      ) : acc.type === 'bank' ? (
                        <Building2 className="w-5 h-5" />
                      ) : (
                        <Smartphone className="w-5 h-5" />
                      )}
                    </div>
                    <div className="truncate">
                      <div className="text-xs font-bold text-slate-900 truncate">{acc.name}</div>
                      <div className="text-[11px] text-slate-400">
                        {acc.institutionName || acc.type.toUpperCase()}{' '}
                        {acc.accountNumber && `· ${acc.accountNumber}`}
                      </div>
                    </div>
                  </div>

                  <div className="text-right shrink-0 ml-3">
                    <div className="text-sm font-extrabold text-slate-900 tabular-nums">
                      {formatBDT(currentBal, { useBengali: settings.useBengaliNumerals })}
                    </div>
                    {accounts.length > 1 && (
                      <button
                        type="button"
                        onClick={() => deleteAccount(acc.id)}
                        className="text-[10px] text-slate-400 hover:text-rose-600 transition-colors"
                      >
                        Remove
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </Modal>

      {/* Quick Transfer Modal */}
      <Modal
        isOpen={quickTransferModalOpen}
        onClose={() => setQuickTransferModalOpen(false)}
        title="Transfer Funds Between Accounts"
        subtitle="Zero effect on income or expenses — just updates balances"
        maxWidth="sm"
      >
        <form onSubmit={handleExecuteTransfer} className="space-y-3.5">
          <div>
            <label className="block text-[11px] font-bold text-slate-500 uppercase mb-1">From Account (Source)</label>
            <select
              value={transferFrom}
              onChange={(e) => setTransferFrom(e.target.value)}
              className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold"
            >
              {accounts.map((acc) => (
                <option key={acc.id} value={acc.id}>
                  {acc.name} (Balance: {formatBDT(accountBalances[acc.id] || 0)})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-bold text-slate-500 uppercase mb-1">To Account (Destination)</label>
            <select
              value={transferTo}
              onChange={(e) => setTransferTo(e.target.value)}
              className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold"
            >
              {accounts
                .filter((a) => a.id !== transferFrom)
                .map((acc) => (
                  <option key={acc.id} value={acc.id}>
                    {acc.name} (Balance: {formatBDT(accountBalances[acc.id] || 0)})
                  </option>
                ))}
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-bold text-slate-500 uppercase mb-1">Transfer Amount (BDT) *</label>
            <input
              type="number"
              required
              min="1"
              placeholder="0"
              value={transferAmount}
              onChange={(e) => setTransferAmount(e.target.value)}
              className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-lg font-bold tabular-nums"
            />
          </div>

          <div>
            <label className="block text-[11px] font-bold text-slate-500 uppercase mb-1">Notes (Optional)</label>
            <input
              type="text"
              placeholder="e.g. ATM withdrawal, add money to bKash"
              value={transferNotes}
              onChange={(e) => setTransferNotes(e.target.value)}
              className="w-full p-2 bg-slate-50 border border-slate-200 rounded-xl text-xs"
            />
          </div>

          <div className="flex gap-2 pt-2">
            <button
              type="button"
              onClick={() => setQuickTransferModalOpen(false)}
              className="flex-1 py-2.5 rounded-xl border border-slate-200 text-slate-700 font-semibold text-xs"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-md"
            >
              Transfer Now
            </button>
          </div>
        </form>
      </Modal>
    </>
  );
};
