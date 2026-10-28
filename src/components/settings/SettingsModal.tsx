import React, { useState, useRef } from 'react';
import { Modal } from '../common/Modal';
import { useFinance } from '../../context/FinanceContext';
import {
  exportAppJSONBackup,
  exportTransactionsToCSV,
  exportExcelWorkbook,
  FullAppData,
} from '../../utils/exportUtils';
import {
  Settings as SettingsIcon,
  Shield,
  Download,
  Upload,
  RotateCcw,
  Database,
  Smartphone,
  Lock,
  FileSpreadsheet,
  Check,
  AlertTriangle,
} from 'lucide-react';

export const SettingsModal: React.FC = () => {
  const {
    settings,
    updateSettings,
    accounts,
    transactions,
    categories,
    budgets,
    debts,
    bills,
    savingsGoals,
    resetToCleanState,
    loadDemoData,
    isDemoData,
    importAppData,
    isSettingsModalOpen,
    setIsSettingsModalOpen,
    setIsSupabaseGuideOpen,
    setIsMobileBuildGuideOpen,
  } = useFinance();

  const [userName, setUserName] = useState(settings.userName);
  const [userEmail, setUserEmail] = useState(settings.userEmail);
  const [pinCode, setPinCode] = useState(settings.pinCode || '1234');
  const [isPinLocked, setIsPinLocked] = useState(settings.isPinLocked);
  const [useBengaliNumerals, setUseBengaliNumerals] = useState(settings.useBengaliNumerals);
  const [autoDetectDuplicates, setAutoDetectDuplicates] = useState(settings.autoDetectDuplicates);
  const [confirmReset, setConfirmReset] = useState(false);
  const [importSuccess, setImportSuccess] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    updateSettings({
      userName,
      userEmail,
      pinCode,
      isPinLocked,
      useBengaliNumerals,
      autoDetectDuplicates,
    });
    alert('Settings successfully updated!');
  };

  const handleBackupJSON = () => {
    const fullData: FullAppData = {
      version: '1.0.0',
      exportedAt: new Date().toISOString(),
      settings,
      accounts,
      transactions,
      categories,
      budgets,
      debts,
      bills,
      savingsGoals,
    };
    exportAppJSONBackup(fullData);
  };

  const handleFileImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const parsed = JSON.parse(event.target?.result as string);
        const ok = importAppData(parsed);
        if (ok) {
          setImportSuccess(true);
          setTimeout(() => setImportSuccess(false), 3000);
        } else {
          alert('Invalid backup file format');
        }
      } catch (err) {
        alert('Could not parse JSON backup file');
      }
    };
    reader.readAsText(file);
  };

  return (
    <Modal
      isOpen={isSettingsModalOpen}
      onClose={() => {
        setIsSettingsModalOpen(false);
        setConfirmReset(false);
      }}
      title="Settings & System (সেটিংস ও নিরাপত্তা)"
      subtitle="Customize profile, security PIN, cloud sync, and data backup"
      maxWidth="md"
    >
      <div className="space-y-4 text-xs">
        {/* Profile and Preferences */}
        <form onSubmit={handleSaveProfile} className="p-3.5 bg-slate-50 rounded-2xl border border-slate-200 space-y-3">
          <span className="font-bold text-slate-800 uppercase tracking-wider text-[10px] block">
            User Profile & Preferences
          </span>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase mb-0.5">Your Name</label>
              <input
                type="text"
                value={userName}
                onChange={(e) => setUserName(e.target.value)}
                className="w-full p-2 bg-white border border-slate-200 rounded-lg font-semibold"
              />
            </div>
            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase mb-0.5">Email Address</label>
              <input
                type="email"
                value={userEmail}
                onChange={(e) => setUserEmail(e.target.value)}
                className="w-full p-2 bg-white border border-slate-200 rounded-lg font-semibold"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 pt-1 border-t border-slate-200/60">
            {/* Bengali Numerals */}
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="bengaliNumCheck"
                checked={useBengaliNumerals}
                onChange={(e) => setUseBengaliNumerals(e.target.checked)}
                className="w-4 h-4 text-emerald-600 rounded"
              />
              <label htmlFor="bengaliNumCheck" className="text-slate-700 cursor-pointer">
                <span className="font-semibold block">Bengali Numerals (বাংলা সংখ্যা)</span>
                <span className="text-[10px] text-slate-400">e.g. ৳ ২৫,০০০</span>
              </label>
            </div>

            {/* Duplicate Detection */}
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="dupCheck"
                checked={autoDetectDuplicates}
                onChange={(e) => setAutoDetectDuplicates(e.target.checked)}
                className="w-4 h-4 text-emerald-600 rounded"
              />
              <label htmlFor="dupCheck" className="text-slate-700 cursor-pointer">
                <span className="font-semibold block">Duplicate Protection</span>
                <span className="text-[10px] text-slate-400">Warn on accidental duplicate clicks</span>
              </label>
            </div>
          </div>

          {/* PIN Lock Setup */}
          <div className="pt-2 border-t border-slate-200/60 space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Lock className="w-4 h-4 text-slate-600" />
                <div>
                  <span className="font-bold text-slate-800 block">4-Digit Security PIN App Lock</span>
                  <span className="text-[10px] text-slate-400">Requires PIN on app launch</span>
                </div>
              </div>
              <input
                type="checkbox"
                checked={isPinLocked}
                onChange={(e) => setIsPinLocked(e.target.checked)}
                className="w-4 h-4 text-emerald-600 rounded"
              />
            </div>

            {isPinLocked && (
              <div className="flex items-center gap-2 pl-6">
                <span className="text-[11px] font-semibold text-slate-600">PIN Code:</span>
                <input
                  type="text"
                  maxLength={4}
                  value={pinCode}
                  onChange={(e) => setPinCode(e.target.value.replace(/\D/g, ''))}
                  className="w-24 p-1.5 bg-white border border-slate-300 rounded-lg text-center font-bold tracking-widest text-sm"
                />
              </div>
            )}
          </div>

          <div className="text-right pt-1">
            <button
              type="submit"
              className="px-4 py-2 bg-emerald-800 text-white rounded-xl font-bold text-xs shadow-xs"
            >
              Save Preferences
            </button>
          </div>
        </form>

        {/* Database & Mobile Native Guides */}
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => setIsSupabaseGuideOpen(true)}
            className="p-3 rounded-2xl bg-slate-900 text-white hover:bg-slate-800 text-left space-y-1 transition-colors"
          >
            <div className="flex items-center gap-1.5 text-lime-400 font-bold">
              <Database className="w-4 h-4" />
              <span>Supabase Schema</span>
            </div>
            <p className="text-[10px] text-slate-400">View PostgreSQL DDL & RLS rules</p>
          </button>

          <button
            type="button"
            onClick={() => setIsMobileBuildGuideOpen(true)}
            className="p-3 rounded-2xl bg-emerald-950 text-white hover:bg-emerald-900 text-left space-y-1 border border-emerald-800 transition-colors"
          >
            <div className="flex items-center gap-1.5 text-lime-400 font-bold">
              <Smartphone className="w-4 h-4" />
              <span>APK & iOS Build</span>
            </div>
            <p className="text-[10px] text-emerald-300">Expo & Capacitor native guide</p>
          </button>
        </div>

        {/* Data Backup & Restore */}
        <div className="p-3.5 bg-white rounded-2xl border border-slate-200/80 shadow-xs space-y-2.5">
          <span className="font-bold text-slate-800 uppercase tracking-wider text-[10px] block">
            Data Backup & Migration
          </span>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={handleBackupJSON}
              className="py-2 px-3 rounded-xl border border-slate-200 hover:bg-slate-50 font-semibold text-slate-700 flex items-center justify-center gap-1.5 transition-colors"
            >
              <Download className="w-4 h-4 text-slate-500" />
              <span>Download JSON Backup</span>
            </button>

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="py-2 px-3 rounded-xl border border-slate-200 hover:bg-slate-50 font-semibold text-slate-700 flex items-center justify-center gap-1.5 transition-colors"
            >
              <Upload className="w-4 h-4 text-slate-500" />
              <span>Restore JSON Backup</span>
            </button>
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileImport}
              accept=".json"
              className="hidden"
            />
          </div>

          {importSuccess && (
            <div className="p-2 bg-emerald-50 text-emerald-800 rounded-lg flex items-center gap-1.5 text-[11px] font-bold">
              <Check className="w-4 h-4" />
              <span>Data restored successfully!</span>
            </div>
          )}
        </div>

        {/* Reset / Clean State Options */}
        <div className="p-3.5 bg-rose-50/60 rounded-2xl border border-rose-200 space-y-2">
          <div className="flex items-center justify-between">
            <div>
              <span className="font-bold text-rose-900 block text-xs">Reset Application Data</span>
              <span className="text-[10px] text-rose-700">Clear sample figures or reload Dhaka demo data</span>
            </div>
            {isDemoData ? (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="px-3 py-1 rounded-lg bg-rose-600 text-white font-bold text-xs"
              >
                Clear Slate
              </button>
            ) : (
              <button
                type="button"
                onClick={loadDemoData}
                className="px-3 py-1 rounded-lg bg-emerald-800 text-white font-bold text-xs"
              >
                Load Sample Data
              </button>
            )}
          </div>

          {confirmReset && (
            <div className="p-2.5 bg-white rounded-xl border border-rose-300 text-xs text-rose-900 space-y-2">
              <p className="font-bold">Are you sure you want to reset to a clean state?</p>
              <p className="text-[11px] text-slate-600">
                All sample transactions and budgets will be cleared so you can enter your real finances.
              </p>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    resetToCleanState();
                    setConfirmReset(false);
                  }}
                  className="px-3 py-1 bg-rose-600 text-white font-bold rounded-lg"
                >
                  Confirm Reset
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="px-3 py-1 bg-slate-200 text-slate-800 font-bold rounded-lg"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </Modal>
  );
};
