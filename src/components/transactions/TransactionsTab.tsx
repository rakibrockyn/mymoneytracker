import React, { useState } from 'react';
import { useFinance } from '../../context/FinanceContext';
import { formatBDT, formatDateBD } from '../../utils/formatters';
import {
  Search,
  Filter,
  Download,
  ArrowUpDown,
  Plus,
  FileSpreadsheet,
  Calendar,
  X,
  CreditCard,
  Building2,
  Banknote,
  Smartphone,
} from 'lucide-react';
import { exportTransactionsToCSV, exportExcelWorkbook } from '../../utils/exportUtils';

export const TransactionsTab: React.FC = () => {
  const {
    filteredTransactions,
    accounts,
    categories,
    filters,
    setFilters,
    setSelectedTxForDetail,
    setIsAddTxModalOpen,
    setPresetTxType,
    settings,
  } = useFinance();

  const [showFiltersDrawer, setShowFiltersDrawer] = useState(false);

  const handleExportCSV = () => {
    exportTransactionsToCSV(filteredTransactions, accounts, categories);
  };

  const handleExportExcel = () => {
    exportExcelWorkbook(filteredTransactions, accounts, categories);
  };

  const clearAllFilters = () => {
    setFilters({
      period: 'all',
      type: 'all',
      accountId: 'all',
      categoryId: 'all',
      searchQuery: '',
      sortBy: 'date_desc',
    });
  };

  const hasActiveFilters =
    filters.period !== 'all' ||
    filters.type !== 'all' ||
    filters.accountId !== 'all' ||
    filters.categoryId !== 'all' ||
    Boolean(filters.searchQuery?.trim());

  return (
    <div className="space-y-4 pb-24">
      {/* Header Bar with Count & Export Actions */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-lg font-bold text-slate-900 tracking-tight">Ledger & Transactions</h1>
          <p className="text-xs text-slate-500">
            Showing {filteredTransactions.length} records in Asia/Dhaka time
          </p>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={handleExportCSV}
            title="Export CSV"
            className="p-2 rounded-lg bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 text-xs font-semibold flex items-center gap-1 shadow-xs"
          >
            <Download className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">CSV</span>
          </button>
          <button
            type="button"
            onClick={handleExportExcel}
            title="Export Excel Worksheet"
            className="p-2 rounded-lg bg-emerald-800 text-white hover:bg-emerald-700 text-xs font-semibold flex items-center gap-1 shadow-xs"
          >
            <FileSpreadsheet className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Excel</span>
          </button>
        </div>
      </div>

      {/* Search & Filter Bar */}
      <div className="space-y-2">
        <div className="flex items-center gap-2">
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search amount, description, tags..."
              value={filters.searchQuery || ''}
              onChange={(e) => setFilters((prev) => ({ ...prev, searchQuery: e.target.value }))}
              className="w-full pl-9 pr-4 py-2 bg-white border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
            {filters.searchQuery && (
              <button
                type="button"
                onClick={() => setFilters((prev) => ({ ...prev, searchQuery: '' }))}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={() => setShowFiltersDrawer(!showFiltersDrawer)}
            className={`p-2 rounded-xl border text-xs font-semibold flex items-center gap-1.5 transition-colors ${
              hasActiveFilters
                ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
            }`}
          >
            <Filter className="w-4 h-4" />
            <span className="hidden sm:inline">Filter</span>
          </button>

          {/* Sort Dropdown */}
          <select
            value={filters.sortBy || 'date_desc'}
            onChange={(e) =>
              setFilters((prev) => ({
                ...prev,
                sortBy: e.target.value as any,
              }))
            }
            className="p-2 bg-white border border-slate-200 rounded-xl text-xs font-semibold text-slate-700"
          >
            <option value="date_desc">Latest First</option>
            <option value="date_asc">Oldest First</option>
            <option value="amount_desc">Highest Amount</option>
            <option value="amount_asc">Lowest Amount</option>
          </select>
        </div>

        {/* Expandable Filter Panel */}
        {showFiltersDrawer && (
          <div className="p-3 bg-white rounded-2xl border border-slate-200 shadow-sm space-y-3 animate-in fade-in">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2">
              <span className="text-xs font-bold text-slate-700">Filter By Attributes</span>
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={clearAllFilters}
                  className="text-[11px] text-rose-600 font-semibold hover:underline"
                >
                  Clear All
                </button>
              )}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
              {/* Type */}
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Type</label>
                <select
                  value={filters.type || 'all'}
                  onChange={(e) => setFilters((prev) => ({ ...prev, type: e.target.value as any }))}
                  className="w-full p-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs"
                >
                  <option value="all">All Types</option>
                  <option value="expense">Expense</option>
                  <option value="income">Income</option>
                  <option value="transfer">Transfer</option>
                  <option value="debt_repayment">Debt Repayment</option>
                  <option value="savings_deposit">Savings Deposit</option>
                </select>
              </div>

              {/* Period */}
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Period</label>
                <select
                  value={filters.period || 'all'}
                  onChange={(e) => setFilters((prev) => ({ ...prev, period: e.target.value as any }))}
                  className="w-full p-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs"
                >
                  <option value="all">All Time</option>
                  <option value="today">Today</option>
                  <option value="week">This Week</option>
                  <option value="month">This Month</option>
                  <option value="year">This Year</option>
                </select>
              </div>

              {/* Account */}
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Account</label>
                <select
                  value={filters.accountId || 'all'}
                  onChange={(e) => setFilters((prev) => ({ ...prev, accountId: e.target.value }))}
                  className="w-full p-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs"
                >
                  <option value="all">All Accounts</option>
                  {accounts.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Category */}
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Category</label>
                <select
                  value={filters.categoryId || 'all'}
                  onChange={(e) => setFilters((prev) => ({ ...prev, categoryId: e.target.value }))}
                  className="w-full p-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs"
                >
                  <option value="all">All Categories</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Transactions List */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
        {filteredTransactions.length === 0 ? (
          <div className="py-12 px-4 text-center">
            <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center mx-auto mb-2 text-slate-400">
              <Search className="w-6 h-6" />
            </div>
            <p className="text-sm font-semibold text-slate-700">No transactions match your criteria</p>
            <p className="text-xs text-slate-400 mt-0.5">Try clearing filters or recording a new transaction.</p>
            <button
              type="button"
              onClick={() => {
                setPresetTxType('expense');
                setIsAddTxModalOpen(true);
              }}
              className="mt-4 px-4 py-2 rounded-xl bg-emerald-800 text-white font-bold text-xs"
            >
              + Record Transaction
            </button>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {filteredTransactions.map((tx) => {
              const isIncome = tx.type === 'income' || tx.type === 'refund';
              const isTransfer = tx.type === 'transfer';
              const isDebt = tx.type === 'debt_repayment' || tx.type === 'debt_received';

              const fromAccount = accounts.find((a) => a.id === tx.fromAccountId);
              const toAccount = accounts.find((a) => a.id === tx.toAccountId);
              const category = categories.find((c) => c.id === tx.categoryId);

              return (
                <div
                  key={tx.id}
                  onClick={() => setSelectedTxForDetail(tx)}
                  className="p-3 flex items-center justify-between cursor-pointer hover:bg-slate-50 transition-colors"
                >
                  <div className="flex items-center gap-3 truncate">
                    {/* Visual Icon Badge */}
                    <div
                      className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold text-sm shrink-0 ${
                        isIncome
                          ? 'bg-emerald-100 text-emerald-800'
                          : isTransfer
                          ? 'bg-blue-100 text-blue-800'
                          : isDebt
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-rose-100 text-rose-800'
                      }`}
                    >
                      {isIncome ? '+' : isTransfer ? '⇄' : '-'}
                    </div>

                    <div className="truncate">
                      <div className="text-xs font-bold text-slate-900 truncate">
                        {tx.description}
                      </div>

                      {/* Unboxed Metadata with · separator (Zero-pill discipline) */}
                      <div className="flex items-center gap-1.5 text-[11px] text-slate-400 mt-0.5 truncate">
                        <span>{formatDateBD(tx.date, 'short')}</span>
                        <span aria-hidden="true">·</span>
                        {category ? (
                          <span className="truncate">{category.name}</span>
                        ) : isTransfer ? (
                          <span>Transfer</span>
                        ) : (
                          <span>{tx.type}</span>
                        )}
                        {tx.subcategory && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="truncate text-slate-500">{tx.subcategory}</span>
                          </>
                        )}
                        {(fromAccount || toAccount) && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="truncate text-slate-600 font-medium">
                              {isTransfer
                                ? `${fromAccount?.name.split(' ')[0]} → ${toAccount?.name.split(' ')[0]}`
                                : fromAccount
                                ? fromAccount.name.split(' ')[0]
                                : toAccount?.name.split(' ')[0]}
                            </span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Right side Amount */}
                  <div className="text-right shrink-0 ml-3">
                    <div
                      className={`text-sm font-bold tabular-nums ${
                        isIncome ? 'text-emerald-700' : isTransfer ? 'text-blue-700' : 'text-slate-900'
                      }`}
                    >
                      {isIncome ? '+' : isTransfer ? '' : '-'}
                      {formatBDT(tx.amount, { useBengali: settings.useBengaliNumerals })}
                    </div>
                    {tx.tags && tx.tags.length > 0 && (
                      <span className="text-[10px] text-slate-400">#{tx.tags[0]}</span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
