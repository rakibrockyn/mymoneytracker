import React, { useState } from 'react';
import { useFinance } from '../../context/FinanceContext';
import { formatBDT, formatDateBD } from '../../utils/formatters';
import { Debt, DebtDirection } from '../../types';
import { DebtFormModal } from './DebtFormModal';
import { DebtRepaymentModal } from './DebtRepaymentModal';
import { LoanCalculatorModal } from './LoanCalculatorModal';
import {
  Scale,
  Plus,
  Calculator,
  ChevronDown,
  ChevronUp,
  History,
  CheckCircle2,
  AlertCircle,
  Trash2,
  Edit,
} from 'lucide-react';

export const DebtsTab: React.FC = () => {
  const {
    debts,
    deleteDebt,
    setSelectedDebtForRepay,
    selectedDebtForRepay,
    isLoanCalcOpen,
    setIsLoanCalcOpen,
    settings,
  } = useFinance();

  const [activeDirection, setActiveDirection] = useState<DebtDirection>('borrowed');
  const [isAddDebtModalOpen, setIsAddDebtModalOpen] = useState(false);
  const [editingDebt, setEditingDebt] = useState<Debt | null>(null);
  const [expandedDebtId, setExpandedDebtId] = useState<string | null>(null);

  // Financial aggregates
  const totalBorrowed = debts
    .filter((d) => d.direction === 'borrowed' && d.status === 'active')
    .reduce((sum, d) => sum + d.outstandingBalance, 0);

  const totalLent = debts
    .filter((d) => d.direction === 'lent' && d.status === 'active')
    .reduce((sum, d) => sum + d.outstandingBalance, 0);

  const displayedDebts = debts.filter((d) => d.direction === activeDirection);

  return (
    <div className="space-y-4 pb-24">
      {/* Header with Calculator & Add Action */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-lg font-bold text-slate-900 tracking-tight">Debt & Loan Manager</h1>
          <p className="text-xs text-slate-500">Track liabilities, lent funds, and payoff timelines</p>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setIsLoanCalcOpen(true)}
            className="px-2.5 py-1.5 rounded-xl bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 text-xs font-bold flex items-center gap-1 shadow-xs"
          >
            <Calculator className="w-3.5 h-3.5 text-emerald-700" />
            <span className="hidden sm:inline">Payoff Simulator</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setEditingDebt(null);
              setIsAddDebtModalOpen(true);
            }}
            className="px-3 py-1.5 rounded-xl bg-emerald-800 text-white font-bold text-xs flex items-center gap-1 shadow-xs hover:bg-emerald-700"
          >
            <Plus className="w-4 h-4" />
            <span>Add Loan</span>
          </button>
        </div>
      </div>

      {/* Aggregate Balance Cards */}
      <div className="grid grid-cols-2 gap-2.5">
        <div
          onClick={() => setActiveDirection('borrowed')}
          className={`p-3.5 rounded-2xl border cursor-pointer transition-all ${
            activeDirection === 'borrowed'
              ? 'bg-amber-50/80 border-amber-300 ring-2 ring-amber-400/40 shadow-xs'
              : 'bg-white border-slate-200 hover:bg-slate-50'
          }`}
        >
          <span className="text-[10px] font-bold text-amber-800 uppercase tracking-wider block mb-0.5">
            I Owe (আমার দেনা)
          </span>
          <div className="text-lg sm:text-xl font-extrabold text-amber-950 tabular-nums">
            {formatBDT(totalBorrowed, { useBengali: settings.useBengaliNumerals })}
          </div>
          <span className="text-[11px] text-amber-700">
            {debts.filter((d) => d.direction === 'borrowed' && d.status === 'active').length} active loans
          </span>
        </div>

        <div
          onClick={() => setActiveDirection('lent')}
          className={`p-3.5 rounded-2xl border cursor-pointer transition-all ${
            activeDirection === 'lent'
              ? 'bg-emerald-50/80 border-emerald-300 ring-2 ring-emerald-400/40 shadow-xs'
              : 'bg-white border-slate-200 hover:bg-slate-50'
          }`}
        >
          <span className="text-[10px] font-bold text-emerald-800 uppercase tracking-wider block mb-0.5">
            Lent Out (আমার পাওনা)
          </span>
          <div className="text-lg sm:text-xl font-extrabold text-emerald-950 tabular-nums">
            {formatBDT(totalLent, { useBengali: settings.useBengaliNumerals })}
          </div>
          <span className="text-[11px] text-emerald-700">
            {debts.filter((d) => d.direction === 'lent' && d.status === 'active').length} active lendings
          </span>
        </div>
      </div>

      {/* Direction Segmented Control */}
      <div className="flex items-center gap-1 p-1 bg-slate-200/70 rounded-xl">
        <button
          type="button"
          onClick={() => setActiveDirection('borrowed')}
          className={`flex-1 py-1.5 rounded-lg text-xs font-bold transition-all text-center ${
            activeDirection === 'borrowed'
              ? 'bg-amber-600 text-white shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          I Borrowed (Liabilities)
        </button>
        <button
          type="button"
          onClick={() => setActiveDirection('lent')}
          className={`flex-1 py-1.5 rounded-lg text-xs font-bold transition-all text-center ${
            activeDirection === 'lent'
              ? 'bg-emerald-700 text-white shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          I Lent to Others (Receivables)
        </button>
      </div>

      {/* Debt Cards List */}
      <div className="space-y-3">
        {displayedDebts.length === 0 ? (
          <div className="bg-white rounded-2xl p-8 text-center border border-slate-200/80">
            <Scale className="w-10 h-10 text-slate-300 mx-auto mb-2" />
            <p className="text-xs font-semibold text-slate-700">No {activeDirection} records found</p>
            <p className="text-[11px] text-slate-400 mt-0.5">
              Keep complete track of loans, bank EMIs, and repayments.
            </p>
            <button
              type="button"
              onClick={() => setIsAddDebtModalOpen(true)}
              className="mt-3 px-4 py-2 bg-emerald-800 text-white rounded-xl text-xs font-bold"
            >
              + Record {activeDirection === 'borrowed' ? 'Borrowed Loan' : 'Money Lent'}
            </button>
          </div>
        ) : (
          displayedDebts.map((debt) => {
            const repaidAmount = Math.max(0, debt.originalAmount - debt.outstandingBalance);
            const progressPercent = Math.min(100, Math.round((repaidAmount / debt.originalAmount) * 100));
            const isExpanded = expandedDebtId === debt.id;

            return (
              <div
                key={debt.id}
                className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs space-y-3"
              >
                {/* Top Row: Title, Counterparty & Status */}
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="text-xs font-bold text-slate-900">{debt.title}</h3>
                    <div className="text-[11px] text-slate-500 font-medium">
                      {debt.direction === 'borrowed' ? 'Lender' : 'Borrower'}:{' '}
                      <span className="text-slate-800 font-semibold">{debt.personName}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
                        debt.status === 'paid'
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {debt.status}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingDebt(debt);
                        setIsAddDebtModalOpen(true);
                      }}
                      className="p-1 rounded text-slate-400 hover:text-slate-600"
                    >
                      <Edit className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteDebt(debt.id)}
                      className="p-1 rounded text-slate-400 hover:text-rose-600"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Progress Bar & Amount Row */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs tabular-nums">
                    <div>
                      <span className="text-[10px] text-slate-400 block">Outstanding Due:</span>
                      <span className="text-base font-extrabold text-slate-900">
                        {formatBDT(debt.outstandingBalance)}
                      </span>
                    </div>
                    <div className="text-right">
                      <span className="text-[10px] text-slate-400 block">Original Loan:</span>
                      <span className="font-semibold text-slate-600">{formatBDT(debt.originalAmount)}</span>
                    </div>
                  </div>

                  <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
                    <div
                      style={{ width: `${progressPercent}%` }}
                      className="h-full bg-emerald-600 rounded-full transition-all duration-300"
                    />
                  </div>

                  <div className="flex items-center justify-between text-[10px] text-slate-500">
                    <span>{progressPercent}% Repaid ({formatBDT(repaidAmount)})</span>
                    {debt.interestRate > 0 ? (
                      <span>{debt.interestRate}% {debt.interestType} interest</span>
                    ) : (
                      <span className="text-emerald-700 font-semibold">0% Interest-free</span>
                    )}
                  </div>
                </div>

                {/* Dates & Quick Repay Action */}
                <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                  <div className="text-[11px] text-slate-400">
                    {debt.dueDate ? `Due: ${formatDateBD(debt.dueDate, 'short')}` : `Started: ${formatDateBD(debt.startDate, 'short')}`}
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setExpandedDebtId(isExpanded ? null : debt.id)}
                      className="text-[11px] font-semibold text-slate-500 hover:text-slate-800 flex items-center gap-0.5"
                    >
                      <History className="w-3.5 h-3.5" />
                      <span>{debt.repayments?.length || 0} Repayments</span>
                      {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                    </button>

                    {debt.outstandingBalance > 0 && (
                      <button
                        type="button"
                        onClick={() => setSelectedDebtForRepay(debt)}
                        className="px-3 py-1 rounded-lg bg-emerald-800 hover:bg-emerald-700 text-white font-bold text-xs shadow-xs"
                      >
                        Record Repayment
                      </button>
                    )}
                  </div>
                </div>

                {/* Expanded Repayment History */}
                {isExpanded && (
                  <div className="mt-2 pt-2 border-t border-slate-100 text-xs space-y-1.5 animate-in fade-in">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                      Payment History (পরিশোধের ইতিহাস)
                    </span>
                    {!debt.repayments || debt.repayments.length === 0 ? (
                      <p className="text-[11px] text-slate-400 italic">No repayments recorded yet.</p>
                    ) : (
                      <div className="divide-y divide-slate-100 bg-slate-50 rounded-xl p-2">
                        {debt.repayments.map((rep) => (
                          <div key={rep.id} className="py-1.5 flex items-center justify-between">
                            <div>
                              <div className="font-semibold text-slate-800">
                                {formatBDT(rep.amount)}
                              </div>
                              <div className="text-[10px] text-slate-400">
                                {formatDateBD(rep.date, 'short')} · Principal: {formatBDT(rep.principal)}
                                {rep.interest > 0 && ` + Interest: ${formatBDT(rep.interest)}`}
                              </div>
                            </div>
                            {rep.notes && (
                              <span className="text-[10px] text-slate-500 italic max-w-[120px] truncate">
                                {rep.notes}
                              </span>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      <DebtFormModal
        isOpen={isAddDebtModalOpen}
        onClose={() => {
          setIsAddDebtModalOpen(false);
          setEditingDebt(null);
        }}
        editingDebt={editingDebt}
      />

      <DebtRepaymentModal
        isOpen={!!selectedDebtForRepay}
        onClose={() => setSelectedDebtForRepay(null)}
        debt={selectedDebtForRepay}
      />

      <LoanCalculatorModal
        isOpen={isLoanCalcOpen}
        onClose={() => setIsLoanCalcOpen(false)}
      />
    </div>
  );
};
