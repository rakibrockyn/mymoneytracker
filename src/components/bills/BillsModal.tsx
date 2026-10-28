import React, { useState } from 'react';
import { Modal } from '../common/Modal';
import { useFinance } from '../../context/FinanceContext';
import { Bill } from '../../types';
import { formatBDT, formatDateBD } from '../../utils/formatters';
import { CalendarCheck, Plus, Check, Clock, AlertTriangle, Trash2 } from 'lucide-react';

export const BillsModal: React.FC = () => {
  const {
    bills,
    accounts,
    addBill,
    markBillAsPaid,
    deleteBill,
    isBillsModalOpen,
    setIsBillsModalOpen,
    settings,
  } = useFinance();

  const [isAdding, setIsAdding] = useState(false);
  const [name, setName] = useState('');
  const [category, setCategory] = useState('Electricity');
  const [amountDue, setAmountDue] = useState('');
  const [dueDate, setDueDate] = useState(new Date().toISOString().slice(0, 10));
  const [recurringSchedule, setRecurringSchedule] = useState<'monthly' | 'quarterly' | 'yearly' | 'one-time'>('monthly');
  const [paymentAccountId, setPaymentAccountId] = useState(accounts[0]?.id || '');
  const [notes, setNotes] = useState('');

  const [selectedBillForPay, setSelectedBillForPay] = useState<Bill | null>(null);
  const [payFromAccount, setPayFromAccount] = useState(accounts[0]?.id || '');

  const handleCreateBill = (e: React.FormEvent) => {
    e.preventDefault();
    const amt = parseFloat(amountDue);
    if (isNaN(amt) || amt <= 0 || !name.trim()) return;

    addBill({
      name: name.trim(),
      category,
      amountDue: amt,
      dueDate,
      status: 'unpaid',
      recurringSchedule,
      paymentAccountId,
      notes: notes.trim() || undefined,
    });

    setName('');
    setAmountDue('');
    setIsAdding(false);
  };

  const handleConfirmPay = () => {
    if (!selectedBillForPay) return;
    markBillAsPaid(selectedBillForPay.id, payFromAccount);
    setSelectedBillForPay(null);
  };

  return (
    <Modal
      isOpen={isBillsModalOpen}
      onClose={() => {
        setIsBillsModalOpen(false);
        setIsAdding(false);
        setSelectedBillForPay(null);
      }}
      title="Recurring Bills & Utilities (বিল ও ইউটিলিটি)"
      subtitle="Track monthly rent, electricity, gas, internet & water"
      maxWidth="md"
    >
      <div className="space-y-4">
        {/* New Bill Form */}
        {isAdding ? (
          <form onSubmit={handleCreateBill} className="p-3 bg-slate-50 rounded-2xl border border-slate-200 space-y-3">
            <div className="flex items-center justify-between border-b pb-1.5">
              <span className="text-xs font-bold text-slate-800">New Bill Setup</span>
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
                <label className="block text-[10px] font-bold text-slate-500 uppercase mb-0.5">Bill Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. DESCO Electricity"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full p-2 bg-white border border-slate-200 rounded-lg font-semibold"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase mb-0.5">Category</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full p-2 bg-white border border-slate-200 rounded-lg font-semibold"
                >
                  <option value="Electricity">Electricity (DESCO/DPDC)</option>
                  <option value="Internet">Broadband Internet</option>
                  <option value="Gas">Gas (Titas/LPG)</option>
                  <option value="Water">Water (WASA)</option>
                  <option value="Housing">House Rent</option>
                  <option value="Service">Service Charge</option>
                  <option value="Other">Other</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs">
              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase mb-0.5">Amount Due (BDT) *</label>
                <input
                  type="number"
                  required
                  min="1"
                  placeholder="0"
                  value={amountDue}
                  onChange={(e) => setAmountDue(e.target.value)}
                  className="w-full p-2 bg-white border border-slate-200 rounded-lg font-bold tabular-nums"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase mb-0.5">Due Date *</label>
                <input
                  type="date"
                  required
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className="w-full p-2 bg-white border border-slate-200 rounded-lg font-semibold"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs">
              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase mb-0.5">Schedule</label>
                <select
                  value={recurringSchedule}
                  onChange={(e) => setRecurringSchedule(e.target.value as any)}
                  className="w-full p-2 bg-white border border-slate-200 rounded-lg font-semibold"
                >
                  <option value="monthly">Monthly Recurring</option>
                  <option value="quarterly">Quarterly</option>
                  <option value="yearly">Yearly</option>
                  <option value="one-time">One-time Bill</option>
                </select>
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase mb-0.5">Pay via Account</label>
                <select
                  value={paymentAccountId}
                  onChange={(e) => setPaymentAccountId(e.target.value)}
                  className="w-full p-2 bg-white border border-slate-200 rounded-lg font-semibold"
                >
                  {accounts.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.name}
                    </option>
                  ))}
                </select>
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
                className="flex-1 py-2 bg-emerald-800 text-white rounded-lg text-xs font-bold"
              >
                Save Bill Reminder
              </button>
            </div>
          </form>
        ) : (
          <button
            type="button"
            onClick={() => setIsAdding(true)}
            className="w-full py-2.5 rounded-xl border border-dashed border-slate-300 text-slate-600 hover:text-emerald-800 hover:border-emerald-500 hover:bg-emerald-50/50 text-xs font-bold flex items-center justify-center gap-1.5 transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>Add Bill or Subscription</span>
          </button>
        )}

        {/* Quick Pay Confirmation Prompt */}
        {selectedBillForPay && (
          <div className="p-3 bg-emerald-50 border border-emerald-300 rounded-2xl text-xs space-y-2">
            <div className="font-bold text-emerald-900">
              Pay {selectedBillForPay.name} ({formatBDT(selectedBillForPay.amountDue)})
            </div>
            <p className="text-emerald-800 text-[11px]">
              This will record an expense transaction and update your account balance.
            </p>
            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Pay From:</label>
              <select
                value={payFromAccount}
                onChange={(e) => setPayFromAccount(e.target.value)}
                className="w-full p-2 bg-white border border-slate-200 rounded-lg text-xs font-semibold"
              >
                {accounts.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex gap-2 pt-1">
              <button
                type="button"
                onClick={() => setSelectedBillForPay(null)}
                className="flex-1 py-1.5 bg-slate-200 rounded-lg text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmPay}
                className="flex-1 py-1.5 bg-emerald-800 text-white rounded-lg text-xs font-bold"
              >
                Confirm Payment
              </button>
            </div>
          </div>
        )}

        {/* Bills List */}
        <div className="divide-y divide-slate-100 bg-white rounded-2xl border border-slate-200/80 overflow-hidden">
          {bills.map((bill) => {
            const isOverdue = bill.status === 'overdue' || (bill.status === 'unpaid' && new Date(bill.dueDate) < new Date());
            const isPaid = bill.status === 'paid';

            return (
              <div key={bill.id} className="p-3 flex items-center justify-between hover:bg-slate-50 transition-colors">
                <div className="truncate">
                  <div className="text-xs font-bold text-slate-900 flex items-center gap-1.5 truncate">
                    <span>{bill.name}</span>
                    <span
                      className={`text-[9px] px-1.5 py-0.5 rounded font-bold uppercase ${
                        isPaid
                          ? 'bg-emerald-100 text-emerald-800'
                          : isOverdue
                          ? 'bg-rose-100 text-rose-800'
                          : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {isPaid ? 'Paid' : isOverdue ? 'Overdue' : 'Due'}
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-400 mt-0.5">
                    Due: {formatDateBD(bill.dueDate, 'short')} · {bill.recurringSchedule}
                    {bill.lastPaidDate && ` · Last paid ${bill.lastPaidDate}`}
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0 ml-2">
                  <div className="text-right">
                    <div className="text-xs font-bold text-slate-900 tabular-nums">
                      {formatBDT(bill.amountDue, { useBengali: settings.useBengaliNumerals })}
                    </div>
                  </div>

                  {!isPaid && (
                    <button
                      type="button"
                      onClick={() => {
                        setPayFromAccount(bill.paymentAccountId || accounts[0]?.id || '');
                        setSelectedBillForPay(bill);
                      }}
                      className="px-2.5 py-1 rounded-lg bg-emerald-800 hover:bg-emerald-700 text-white text-[11px] font-bold"
                    >
                      Pay
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => deleteBill(bill.id)}
                    className="p-1 rounded text-slate-300 hover:text-rose-600"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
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
