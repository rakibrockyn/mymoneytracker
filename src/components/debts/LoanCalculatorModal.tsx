import React, { useState } from 'react';
import { Modal } from '../common/Modal';
import { calculateLoanPayoff } from '../../utils/financeEngine';
import { formatBDT } from '../../utils/formatters';
import { Calculator, ArrowRight, ShieldCheck } from 'lucide-react';

interface LoanCalculatorModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const LoanCalculatorModal: React.FC<LoanCalculatorModalProps> = ({
  isOpen,
  onClose,
}) => {
  const [loanAmount, setLoanAmount] = useState('100000');
  const [annualRate, setAnnualRate] = useState('9');
  const [monthlyPayment, setMonthlyPayment] = useState('5000');

  const balance = parseFloat(loanAmount) || 0;
  const rate = parseFloat(annualRate) || 0;
  const payment = parseFloat(monthlyPayment) || 0;

  const result = calculateLoanPayoff(balance, rate, payment);

  // Accelerated plan with +৳1,000 extra per month
  const extraPayment = payment + 1000;
  const acceleratedResult = calculateLoanPayoff(balance, rate, extraPayment);

  const interestSaved = Math.max(0, result.totalInterest - acceleratedResult.totalInterest);
  const monthsSaved = Math.max(0, result.months - acceleratedResult.months);

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Loan Payoff & EMI Simulator"
      subtitle="Simulate debt payoff strategies and interest savings"
      maxWidth="md"
    >
      <div className="space-y-4">
        {/* Input Parameters */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          <div>
            <label className="block text-[11px] font-bold text-slate-500 uppercase mb-1">
              Loan Balance (BDT)
            </label>
            <input
              type="number"
              value={loanAmount}
              onChange={(e) => setLoanAmount(e.target.value)}
              className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold"
            />
          </div>
          <div>
            <label className="block text-[11px] font-bold text-slate-500 uppercase mb-1">
              Annual Interest (%)
            </label>
            <input
              type="number"
              step="any"
              value={annualRate}
              onChange={(e) => setAnnualRate(e.target.value)}
              className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold"
            />
          </div>
          <div>
            <label className="block text-[11px] font-bold text-slate-500 uppercase mb-1">
              Monthly Payment (BDT)
            </label>
            <input
              type="number"
              value={monthlyPayment}
              onChange={(e) => setMonthlyPayment(e.target.value)}
              className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold"
            />
          </div>
        </div>

        {/* Calculation Result Card */}
        {result.isPayable ? (
          <div className="p-4 bg-emerald-950 text-white rounded-2xl border border-emerald-800 space-y-3">
            <div className="flex items-center justify-between border-b border-emerald-800/80 pb-2">
              <span className="text-xs font-semibold text-emerald-200">Estimated Payoff Timeline</span>
              <span className="text-xs font-bold text-lime-400">{result.payoffDate}</span>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div>
                <span className="text-slate-300 block text-[11px]">Total Duration:</span>
                <span className="text-lg font-extrabold text-white">
                  {result.months} months ({(result.months / 12).toFixed(1)} yrs)
                </span>
              </div>
              <div>
                <span className="text-slate-300 block text-[11px]">Total Bank Interest Cost:</span>
                <span className="text-lg font-extrabold text-amber-300">
                  {formatBDT(result.totalInterest)}
                </span>
              </div>
            </div>

            {/* Smart Acceleration Insight */}
            {payment > 0 && (
              <div className="pt-2 border-t border-emerald-800/60 text-xs">
                <div className="flex items-center gap-1.5 text-lime-400 font-bold mb-1">
                  <ShieldCheck className="w-4 h-4" />
                  <span>Accelerated Payoff Strategy</span>
                </div>
                <p className="text-emerald-100 text-[11px] leading-relaxed">
                  Paying an extra <strong>৳1,000/month</strong> ({formatBDT(extraPayment)} total) will pay off this loan{' '}
                  <strong className="text-lime-300">{monthsSaved} months sooner</strong> and save you{' '}
                  <strong className="text-lime-300">{formatBDT(interestSaved)} in interest</strong>!
                </p>
              </div>
            )}
          </div>
        ) : (
          <div className="p-4 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-800">
            <strong>Payment Too Low!</strong> The monthly payment must be higher than the monthly interest charge to reduce the principal balance.
          </div>
        )}

        <div className="text-right">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 bg-slate-900 text-white rounded-xl text-xs font-bold"
          >
            Close Calculator
          </button>
        </div>
      </div>
    </Modal>
  );
};
