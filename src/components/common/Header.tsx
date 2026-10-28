import React from 'react';
import {
  Wallet,
  CalendarCheck,
  PiggyBank,
  Settings as SettingsIcon,
  Smartphone,
  Monitor,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import { useFinance } from '../../context/FinanceContext';

interface HeaderProps {
  deviceViewMode: 'mobile' | 'responsive';
  setDeviceViewMode: (mode: 'mobile' | 'responsive') => void;
}

export const Header: React.FC<HeaderProps> = ({ deviceViewMode, setDeviceViewMode }) => {
  const {
    isDemoData,
    resetToCleanState,
    loadDemoData,
    bills,
    setIsAccountsModalOpen,
    setIsBillsModalOpen,
    setIsSavingsModalOpen,
    setIsSettingsModalOpen,
  } = useFinance();

  const unpaidBillsCount = bills.filter((b) => b.status === 'unpaid' || b.status === 'overdue').length;

  return (
    <header className="sticky top-0 z-30 bg-slate-900 text-white border-b border-emerald-950/40">
      {/* Demo Data Banner if demo dataset is active */}
      {isDemoData && (
        <div className="bg-emerald-950/80 border-b border-emerald-500/20 px-3 py-1.5 flex items-center justify-between text-xs text-emerald-200">
          <div className="flex items-center gap-1.5 truncate">
            <Sparkles className="w-3.5 h-3.5 text-lime-400 shrink-0" />
            <span className="truncate">Sample Dhaka lifestyle dataset active</span>
          </div>
          <button
            onClick={resetToCleanState}
            className="flex items-center gap-1 text-[11px] font-semibold text-lime-400 hover:text-white px-2 py-0.5 rounded bg-emerald-900/60 hover:bg-emerald-800 transition-colors shrink-0"
            title="Clear sample data to enter your real finances"
          >
            <RotateCcw className="w-3 h-3" />
            <span>Clean Slate</span>
          </button>
        </div>
      )}

      {/* Main Top Bar */}
      <div className="flex items-center justify-between px-4 py-2.5 max-w-7xl mx-auto">
        {/* Brand Lockup */}
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-emerald-500 to-lime-500 flex items-center justify-center font-extrabold text-slate-950 shadow-sm text-sm">
            ৳
          </div>
          <div>
            <span className="text-base font-bold tracking-tight text-white flex items-center gap-1.5">
              MoneyTrack <span className="text-lime-400 font-extrabold">BD</span>
            </span>
            <span className="hidden sm:inline-block text-[10px] text-slate-400 font-medium">
              Excel-Grade Finance Dashboard
            </span>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-1 sm:gap-1.5">
          {/* Viewport Frame Toggle (Mobile / Full Responsive) */}
          <button
            type="button"
            onClick={() => setDeviceViewMode(deviceViewMode === 'mobile' ? 'responsive' : 'mobile')}
            title={deviceViewMode === 'mobile' ? 'Switch to Full Screen View' : 'Switch to Mobile Frame'}
            className="min-h-[38px] px-2.5 py-1 flex items-center gap-1.5 rounded-lg text-xs font-medium text-slate-300 hover:text-white hover:bg-slate-800 transition-colors"
          >
            {deviceViewMode === 'mobile' ? (
              <>
                <Monitor className="w-4 h-4 text-lime-400" />
                <span className="hidden md:inline">Full View</span>
              </>
            ) : (
              <>
                <Smartphone className="w-4 h-4 text-lime-400" />
                <span className="hidden md:inline">Phone Frame</span>
              </>
            )}
          </button>

          {/* Wallets & Accounts Modal Trigger */}
          <button
            type="button"
            onClick={() => setIsAccountsModalOpen(true)}
            title="Accounts & Wallets (bKash, Nagad, Cash, Banks)"
            className="min-h-[38px] min-w-[38px] flex items-center justify-center rounded-lg text-slate-300 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <Wallet className="w-4 h-4" />
          </button>

          {/* Bills Modal Trigger */}
          <button
            type="button"
            onClick={() => setIsBillsModalOpen(true)}
            title="Recurring Bills & Reminders"
            className="relative min-h-[38px] min-w-[38px] flex items-center justify-center rounded-lg text-slate-300 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <CalendarCheck className="w-4 h-4" />
            {unpaidBillsCount > 0 && (
              <span className="absolute 1 top-1.5 right-1.5 w-4 h-4 rounded-full bg-rose-500 text-white text-[10px] font-bold flex items-center justify-center leading-none">
                {unpaidBillsCount}
              </span>
            )}
          </button>

          {/* Savings Goals Trigger */}
          <button
            type="button"
            onClick={() => setIsSavingsModalOpen(true)}
            title="Savings Goals (Emergency, Hajj, Gadget)"
            className="min-h-[38px] min-w-[38px] flex items-center justify-center rounded-lg text-slate-300 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <PiggyBank className="w-4 h-4" />
          </button>

          {/* Settings Trigger */}
          <button
            type="button"
            onClick={() => setIsSettingsModalOpen(true)}
            title="Settings, PIN Lock, Cloud Sync & Export"
            className="min-h-[38px] min-w-[38px] flex items-center justify-center rounded-lg text-slate-300 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <SettingsIcon className="w-4 h-4" />
          </button>
        </div>
      </div>
    </header>
  );
};
