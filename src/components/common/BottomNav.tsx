import React from 'react';
import { Home, ReceiptText, PieChart, Scale, BarChart3, Plus } from 'lucide-react';
import { useFinance } from '../../context/FinanceContext';

export const BottomNav: React.FC = () => {
  const { activeTab, setActiveTab, setIsAddTxModalOpen, setPresetTxType } = useFinance();

  const handleOpenAddModal = () => {
    setPresetTxType('expense');
    setIsAddTxModalOpen(true);
  };

  const navItems = [
    { id: 'home', label: 'Home', icon: Home },
    { id: 'transactions', label: 'Ledger', icon: ReceiptText },
    { id: 'add', label: 'Add', isAction: true },
    { id: 'budgets', label: 'Budgets', icon: PieChart },
    { id: 'debts', label: 'Debts', icon: Scale },
    { id: 'reports', label: 'Reports', icon: BarChart3 },
  ];

  return (
    <nav
      aria-label="Bottom Navigation"
      className="fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200/80 shadow-lg px-2"
    >
      <div className="max-w-md md:max-w-xl mx-auto flex items-center justify-around h-16">
        {/* Tab 1: Home */}
        <button
          type="button"
          onClick={() => setActiveTab('home')}
          className={`flex flex-col items-center justify-center min-h-[48px] min-w-[52px] rounded-lg transition-colors ${
            activeTab === 'home' ? 'text-emerald-800 font-bold' : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          <Home className={`w-5 h-5 ${activeTab === 'home' ? 'stroke-[2.5px]' : 'stroke-[1.8px]'}`} />
          <span className="text-[10px] mt-1 tracking-tight">Home</span>
        </button>

        {/* Tab 2: Transactions */}
        <button
          type="button"
          onClick={() => setActiveTab('transactions')}
          className={`flex flex-col items-center justify-center min-h-[48px] min-w-[52px] rounded-lg transition-colors ${
            activeTab === 'transactions' ? 'text-emerald-800 font-bold' : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          <ReceiptText className={`w-5 h-5 ${activeTab === 'transactions' ? 'stroke-[2.5px]' : 'stroke-[1.8px]'}`} />
          <span className="text-[10px] mt-1 tracking-tight">Transactions</span>
        </button>

        {/* Center Prominent Add Button */}
        <div className="relative -top-3">
          <button
            type="button"
            onClick={handleOpenAddModal}
            aria-label="Add financial transaction"
            className="w-13 h-13 rounded-2xl bg-gradient-to-tr from-emerald-800 to-emerald-600 text-lime-300 flex items-center justify-center shadow-lg shadow-emerald-900/30 active:scale-95 transition-all hover:bg-emerald-700 focus:outline-none focus:ring-3 focus:ring-emerald-400"
          >
            <Plus className="w-7 h-7 stroke-[2.5px]" />
          </button>
        </div>

        {/* Tab 3: Budgets */}
        <button
          type="button"
          onClick={() => setActiveTab('budgets')}
          className={`flex flex-col items-center justify-center min-h-[48px] min-w-[52px] rounded-lg transition-colors ${
            activeTab === 'budgets' ? 'text-emerald-800 font-bold' : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          <PieChart className={`w-5 h-5 ${activeTab === 'budgets' ? 'stroke-[2.5px]' : 'stroke-[1.8px]'}`} />
          <span className="text-[10px] mt-1 tracking-tight">Budgets</span>
        </button>

        {/* Tab 4: Debts */}
        <button
          type="button"
          onClick={() => setActiveTab('debts')}
          className={`flex flex-col items-center justify-center min-h-[48px] min-w-[52px] rounded-lg transition-colors ${
            activeTab === 'debts' ? 'text-emerald-800 font-bold' : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          <Scale className={`w-5 h-5 ${activeTab === 'debts' ? 'stroke-[2.5px]' : 'stroke-[1.8px]'}`} />
          <span className="text-[10px] mt-1 tracking-tight">Debts</span>
        </button>

        {/* Tab 5: Reports */}
        <button
          type="button"
          onClick={() => setActiveTab('reports')}
          className={`flex flex-col items-center justify-center min-h-[48px] min-w-[52px] rounded-lg transition-colors ${
            activeTab === 'reports' ? 'text-emerald-800 font-bold' : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          <BarChart3 className={`w-5 h-5 ${activeTab === 'reports' ? 'stroke-[2.5px]' : 'stroke-[1.8px]'}`} />
          <span className="text-[10px] mt-1 tracking-tight">Reports</span>
        </button>
      </div>
    </nav>
  );
};
