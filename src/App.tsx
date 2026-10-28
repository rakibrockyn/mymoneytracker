import React, { useState } from 'react';
import { FinanceProvider, useFinance } from './context/FinanceContext';
import { Header } from './components/common/Header';
import { BottomNav } from './components/common/BottomNav';
import { DashboardTab } from './components/dashboard/DashboardTab';
import { TransactionsTab } from './components/transactions/TransactionsTab';
import { BudgetsTab } from './components/budgets/BudgetsTab';
import { DebtsTab } from './components/debts/DebtsTab';
import { ReportsTab } from './components/reports/ReportsTab';
import { TransactionFormModal } from './components/transactions/TransactionFormModal';
import { TransactionDetailModal } from './components/transactions/TransactionDetailModal';
import { AccountsModal } from './components/accounts/AccountsModal';
import { BillsModal } from './components/bills/BillsModal';
import { SavingsGoalsModal } from './components/savings/SavingsGoalsModal';
import { SettingsModal } from './components/settings/SettingsModal';
import { SupabaseGuideModal } from './components/settings/SupabaseGuideModal';
import { MobileBuildGuideModal } from './components/settings/MobileBuildGuideModal';
import { PinLockScreen } from './components/security/PinLockScreen';

const MainAppContent: React.FC = () => {
  const {
    activeTab,
    settings,
    isSupabaseGuideOpen,
    setIsSupabaseGuideOpen,
    isMobileBuildGuideOpen,
    setIsMobileBuildGuideOpen,
  } = useFinance();

  const [deviceViewMode, setDeviceViewMode] = useState<'mobile' | 'responsive'>('mobile');
  const [isUnlocked, setIsUnlocked] = useState(!settings.isPinLocked);

  // If user enabled PIN lock and has not unlocked yet
  if (settings.isPinLocked && !isUnlocked) {
    return (
      <PinLockScreen
        correctPin={settings.pinCode || '1234'}
        userName={settings.userName}
        onUnlocked={() => setIsUnlocked(true)}
      />
    );
  }

  return (
    <div className="min-h-screen bg-slate-900 flex flex-col items-center justify-start text-slate-900 antialiased selection:bg-emerald-600 selection:text-white">
      {/* Outer wrapper: If deviceViewMode is 'mobile', wrap in smartphone shell container */}
      <div
        className={`w-full transition-all duration-300 flex flex-col ${
          deviceViewMode === 'mobile'
            ? 'max-w-[430px] my-0 sm:my-4 sm:rounded-[40px] sm:border-[8px] sm:border-slate-800 shadow-2xl overflow-hidden bg-slate-50 min-h-[92vh]'
            : 'max-w-5xl my-0 min-h-screen bg-slate-50 shadow-sm'
        }`}
      >
        {/* Mobile Device Status / Speaker bar simulation for Phone frame on desktop */}
        {deviceViewMode === 'mobile' && (
          <div className="hidden sm:flex items-center justify-between px-6 pt-2 pb-1 bg-slate-900 text-white text-[10px] font-semibold tracking-wider select-none">
            <span>9:41</span>
            <div className="w-20 h-4 bg-slate-950 rounded-full mx-auto" />
            <div className="flex items-center gap-1">
              <span>5G</span>
              <div className="w-5 h-2.5 border border-white/60 rounded-xs p-0.5 flex items-center">
                <div className="w-full h-full bg-lime-400 rounded-2xs" />
              </div>
            </div>
          </div>
        )}

        {/* Global Top App Bar */}
        <Header deviceViewMode={deviceViewMode} setDeviceViewMode={setDeviceViewMode} />

        {/* Tab View Container */}
        <main className="flex-1 px-3.5 sm:px-4 pt-3.5 pb-20 overflow-y-auto">
          {activeTab === 'home' && <DashboardTab />}
          {activeTab === 'transactions' && <TransactionsTab />}
          {activeTab === 'budgets' && <BudgetsTab />}
          {activeTab === 'debts' && <DebtsTab />}
          {activeTab === 'reports' && <ReportsTab />}
        </main>

        {/* Global Bottom Navigation Tab Bar */}
        <BottomNav />

        {/* Globally Mounted Modals */}
        <TransactionFormModal />
        <TransactionDetailModal />
        <AccountsModal />
        <BillsModal />
        <SavingsGoalsModal />
        <SettingsModal />
        <SupabaseGuideModal
          isOpen={isSupabaseGuideOpen}
          onClose={() => setIsSupabaseGuideOpen(false)}
        />
        <MobileBuildGuideModal
          isOpen={isMobileBuildGuideOpen}
          onClose={() => setIsMobileBuildGuideOpen(false)}
        />
      </div>
    </div>
  );
};

export default function App() {
  return (
    <FinanceProvider>
      <MainAppContent />
    </FinanceProvider>
  );
}
