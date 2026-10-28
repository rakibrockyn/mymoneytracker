import React, { useState } from 'react';
import { Modal } from '../common/Modal';
import { useFinance } from '../../context/FinanceContext';
import { formatBDT, formatDateBD } from '../../utils/formatters';
import { Trash2, Edit3, Tag, Calendar, Wallet, Check, AlertTriangle } from 'lucide-react';

export const TransactionDetailModal: React.FC = () => {
  const {
    selectedTxForDetail,
    setSelectedTxForDetail,
    deleteTransaction,
    updateTransaction,
    accounts,
    categories,
    settings,
  } = useFinance();

  const [isEditing, setIsEditing] = useState(false);
  const [editAmount, setEditAmount] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const [editNotes, setEditNotes] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);

  if (!selectedTxForDetail) return null;

  const tx = selectedTxForDetail;
  const category = categories.find((c) => c.id === tx.categoryId);
  const fromAcc = accounts.find((a) => a.id === tx.fromAccountId);
  const toAcc = accounts.find((a) => a.id === tx.toAccountId);

  const startEdit = () => {
    setEditAmount(tx.amount.toString());
    setEditDescription(tx.description);
    setEditNotes(tx.notes || '');
    setIsEditing(true);
  };

  const saveEdit = () => {
    const num = parseFloat(editAmount);
    if (isNaN(num) || num <= 0) return;
    updateTransaction(tx.id, {
      amount: num,
      description: editDescription,
      notes: editNotes,
    });
    setIsEditing(false);
    setSelectedTxForDetail(null);
  };

  const handleDelete = () => {
    deleteTransaction(tx.id);
    setSelectedTxForDetail(null);
  };

  const isIncome = tx.type === 'income' || tx.type === 'refund';
  const isTransfer = tx.type === 'transfer';

  return (
    <Modal
      isOpen={!!selectedTxForDetail}
      onClose={() => {
        setSelectedTxForDetail(null);
        setIsEditing(false);
        setConfirmDelete(false);
      }}
      title="Transaction Details (লেনদেনের বিবরণ)"
      maxWidth="sm"
    >
      <div className="space-y-4">
        {/* Top Hero Amount */}
        <div className="text-center py-4 bg-slate-50 rounded-2xl border border-slate-100">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            {tx.type.replace('_', ' ')}
          </span>
          <div
            className={`text-3xl font-extrabold tabular-nums mt-1 ${
              isIncome ? 'text-emerald-700' : isTransfer ? 'text-blue-700' : 'text-slate-900'
            }`}
          >
            {isIncome ? '+' : isTransfer ? '' : '-'}
            {formatBDT(tx.amount, { useBengali: settings.useBengaliNumerals })}
          </div>
          <div className="text-xs font-semibold text-slate-700 mt-1">{tx.description}</div>
        </div>

        {isEditing ? (
          <div className="space-y-3 bg-slate-50 p-3 rounded-xl border border-slate-200">
            <div>
              <label className="block text-[11px] font-bold text-slate-500 mb-1">Amount (BDT)</label>
              <input
                type="number"
                value={editAmount}
                onChange={(e) => setEditAmount(e.target.value)}
                className="w-full p-2 bg-white border border-slate-300 rounded-lg text-sm font-bold"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-slate-500 mb-1">Description</label>
              <input
                type="text"
                value={editDescription}
                onChange={(e) => setEditDescription(e.target.value)}
                className="w-full p-2 bg-white border border-slate-300 rounded-lg text-xs"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-slate-500 mb-1">Notes</label>
              <textarea
                value={editNotes}
                onChange={(e) => setEditNotes(e.target.value)}
                rows={2}
                className="w-full p-2 bg-white border border-slate-300 rounded-lg text-xs"
              />
            </div>
            <div className="flex gap-2 pt-1">
              <button
                type="button"
                onClick={() => setIsEditing(false)}
                className="flex-1 py-2 text-xs font-semibold rounded-lg bg-slate-200 text-slate-700"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={saveEdit}
                className="flex-1 py-2 text-xs font-bold rounded-lg bg-emerald-800 text-white"
              >
                Save Changes
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-2.5 text-xs">
            {/* Date & Time */}
            <div className="flex items-center justify-between py-1.5 border-b border-slate-100">
              <span className="text-slate-500 flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-slate-400" />
                Date & Time
              </span>
              <span className="font-semibold text-slate-800">
                {formatDateBD(tx.date, 'full')} {formatDateBD(tx.date, 'time')}
              </span>
            </div>

            {/* Category */}
            {category && (
              <div className="flex items-center justify-between py-1.5 border-b border-slate-100">
                <span className="text-slate-500">Category</span>
                <span className="font-semibold text-slate-800">
                  {category.name} {tx.subcategory && `(${tx.subcategory})`}
                </span>
              </div>
            )}

            {/* Account Details */}
            {fromAcc && (
              <div className="flex items-center justify-between py-1.5 border-b border-slate-100">
                <span className="text-slate-500 flex items-center gap-1.5">
                  <Wallet className="w-3.5 h-3.5 text-slate-400" />
                  Paid From
                </span>
                <span className="font-semibold text-slate-800">{fromAcc.name}</span>
              </div>
            )}

            {toAcc && (
              <div className="flex items-center justify-between py-1.5 border-b border-slate-100">
                <span className="text-slate-500 flex items-center gap-1.5">
                  <Wallet className="w-3.5 h-3.5 text-slate-400" />
                  Received In
                </span>
                <span className="font-semibold text-slate-800">{toAcc.name}</span>
              </div>
            )}

            {/* Notes */}
            {tx.notes && (
              <div className="py-1.5 border-b border-slate-100">
                <span className="text-slate-500 block mb-0.5">Notes</span>
                <span className="text-slate-800 italic">{tx.notes}</span>
              </div>
            )}

            {/* Tags */}
            {tx.tags && tx.tags.length > 0 && (
              <div className="py-1.5">
                <span className="text-slate-500 block mb-1">Tags</span>
                <div className="flex flex-wrap gap-1">
                  {tx.tags.map((tag) => (
                    <span key={tag} className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 text-[10px]">
                      #{tag}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Delete Confirmation */}
        {confirmDelete && (
          <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-900">
            <div className="flex items-center gap-1.5 font-bold mb-1">
              <AlertTriangle className="w-4 h-4 text-rose-600" />
              Delete this transaction?
            </div>
            <p>Account balances will be automatically re-adjusted.</p>
            <div className="flex gap-2 mt-2">
              <button
                type="button"
                onClick={handleDelete}
                className="px-3 py-1 bg-rose-600 text-white rounded-lg font-bold"
              >
                Yes, Delete
              </button>
              <button
                type="button"
                onClick={() => setConfirmDelete(false)}
                className="px-3 py-1 bg-slate-200 text-slate-800 rounded-lg font-bold"
              >
                Cancel
              </button>
            </div>
          </div>
        )}

        {/* Footer Actions */}
        {!isEditing && !confirmDelete && (
          <div className="flex items-center gap-2 pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={startEdit}
              className="flex-1 py-2.5 px-3 rounded-xl border border-slate-200 text-slate-700 font-semibold text-xs hover:bg-slate-50 flex items-center justify-center gap-1.5 transition-colors"
            >
              <Edit3 className="w-4 h-4" />
              <span>Edit</span>
            </button>
            <button
              type="button"
              onClick={() => setConfirmDelete(true)}
              className="py-2.5 px-4 rounded-xl text-rose-600 hover:bg-rose-50 font-semibold text-xs flex items-center justify-center gap-1.5 transition-colors"
            >
              <Trash2 className="w-4 h-4" />
              <span>Delete</span>
            </button>
          </div>
        )}
      </div>
    </Modal>
  );
};
