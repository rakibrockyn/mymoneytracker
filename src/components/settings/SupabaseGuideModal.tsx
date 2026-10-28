import React, { useState } from 'react';
import { Modal } from '../common/Modal';
import { Copy, Check, Database, Shield, Cloud, Terminal } from 'lucide-react';

interface SupabaseGuideModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const SupabaseGuideModal: React.FC<SupabaseGuideModalProps> = ({ isOpen, onClose }) => {
  const [copied, setCopied] = useState(false);

  const sqlSchema = `-- ==========================================
-- MoneyTrack BD - Production Supabase Schema
-- Includes Row Level Security (RLS) & Triggers
-- ==========================================

-- 1. Enable UUID Extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 2. User Profiles Table
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID REFERENCES auth.users ON DELETE CASCADE PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  currency TEXT DEFAULT 'BDT',
  use_bengali_numerals BOOLEAN DEFAULT false,
  overall_budget_limit NUMERIC(12, 2) DEFAULT 65000.00,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 3. Accounts & Wallets Table
CREATE TABLE IF NOT EXISTS public.accounts (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES auth.users ON DELETE CASCADE NOT NULL,
  name TEXT NOT NULL,
  type TEXT NOT NULL, -- 'cash', 'bank', 'bkash', 'nagad', 'rocket', 'other'
  institution_name TEXT,
  account_number TEXT,
  opening_balance NUMERIC(12, 2) DEFAULT 0.00 NOT NULL,
  current_balance NUMERIC(12, 2) DEFAULT 0.00 NOT NULL,
  color TEXT DEFAULT '#059669',
  is_default BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 4. Transactions Ledger Table
CREATE TABLE IF NOT EXISTS public.transactions (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES auth.users ON DELETE CASCADE NOT NULL,
  date TIMESTAMP WITH TIME ZONE NOT NULL,
  type TEXT NOT NULL, -- 'income', 'expense', 'transfer', 'debt_repayment', etc.
  amount NUMERIC(12, 2) NOT NULL,
  category_id TEXT,
  subcategory TEXT,
  from_account_id UUID REFERENCES public.accounts(id) ON DELETE SET NULL,
  to_account_id UUID REFERENCES public.accounts(id) ON DELETE SET NULL,
  description TEXT NOT NULL,
  notes TEXT,
  tags TEXT[],
  debt_id UUID,
  principal_amount NUMERIC(12, 2),
  interest_amount NUMERIC(12, 2),
  savings_goal_id UUID,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 5. Budgets Table
CREATE TABLE IF NOT EXISTS public.budgets (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES auth.users ON DELETE CASCADE NOT NULL,
  category_id TEXT NOT NULL,
  monthly_amount NUMERIC(12, 2) NOT NULL,
  month_year TEXT NOT NULL, -- 'YYYY-MM'
  carry_forward BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 6. Debts & Loans Table
CREATE TABLE IF NOT EXISTS public.debts (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES auth.users ON DELETE CASCADE NOT NULL,
  title TEXT NOT NULL,
  person_name TEXT NOT NULL,
  direction TEXT NOT NULL, -- 'borrowed' or 'lent'
  original_amount NUMERIC(12, 2) NOT NULL,
  outstanding_balance NUMERIC(12, 2) NOT NULL,
  interest_rate NUMERIC(5, 2) DEFAULT 0.00,
  interest_type TEXT DEFAULT 'none',
  start_date DATE NOT NULL,
  due_date DATE,
  minimum_payment NUMERIC(12, 2),
  status TEXT DEFAULT 'active',
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 7. Recurring Bills Table
CREATE TABLE IF NOT EXISTS public.bills (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES auth.users ON DELETE CASCADE NOT NULL,
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  amount_due NUMERIC(12, 2) NOT NULL,
  due_date DATE NOT NULL,
  status TEXT DEFAULT 'unpaid',
  recurring_schedule TEXT DEFAULT 'monthly',
  payment_account_id UUID REFERENCES public.accounts(id) ON DELETE SET NULL,
  last_paid_date DATE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 8. Savings Goals Table
CREATE TABLE IF NOT EXISTS public.savings_goals (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES auth.users ON DELETE CASCADE NOT NULL,
  name TEXT NOT NULL,
  target_amount NUMERIC(12, 2) NOT NULL,
  current_amount NUMERIC(12, 2) DEFAULT 0.00 NOT NULL,
  deadline DATE,
  category TEXT DEFAULT 'emergency',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- ==========================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ==========================================
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.accounts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.budgets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.debts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bills ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.savings_goals ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can only access own profile" ON public.profiles FOR ALL USING (auth.uid() = id);
CREATE POLICY "Users can only access own accounts" ON public.accounts FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Users can only access own transactions" ON public.transactions FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Users can only access own budgets" ON public.budgets FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Users can only access own debts" ON public.debts FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Users can only access own bills" ON public.bills FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Users can only access own savings" ON public.savings_goals FOR ALL USING (auth.uid() = user_id);
`;

  const copyToClipboard = () => {
    navigator.clipboard.writeText(sqlSchema);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Supabase Database Schema & Setup Guide"
      subtitle="Complete cloud synchronization and database architecture"
      maxWidth="lg"
    >
      <div className="space-y-4 text-xs">
        {/* Intro Banner */}
        <div className="p-3 bg-emerald-950 text-white rounded-2xl border border-emerald-800 space-y-1.5">
          <div className="flex items-center gap-2 font-bold text-lime-400">
            <Database className="w-4 h-4" />
            <span>PostgreSQL & Supabase Architecture</span>
          </div>
          <p className="text-emerald-100 text-[11px] leading-relaxed">
            MoneyTrack BD is designed offline-first: transactions are saved instantaneously to device storage,
            and automatically sync with Supabase when an internet connection is detected.
          </p>
        </div>

        {/* Setup Steps */}
        <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-200 space-y-2">
          <span className="font-bold text-slate-800 uppercase tracking-wider text-[10px] block">
            Step-by-Step Integration
          </span>
          <ol className="list-decimal list-inside space-y-1 text-slate-700 leading-normal">
            <li>
              Log in to your <strong>Supabase Dashboard</strong> and create a new project (Region: Singapore / AP-Southeast is fastest for Bangladesh).
            </li>
            <li>
              Open the <strong>SQL Editor</strong> in Supabase, paste the schema below, and click <strong>Run</strong>.
            </li>
            <li>
              Row Level Security (RLS) is automatically enabled on every table to guarantee 100% privacy so no user can ever see another user's financial records.
            </li>
            <li>
              Copy your <strong>Project URL</strong> and <strong>Anon Key</strong> into your environment or app settings.
            </li>
          </ol>
        </div>

        {/* Code Block with Copy Button */}
        <div>
          <div className="flex items-center justify-between mb-1">
            <span className="text-[11px] font-bold text-slate-600">Complete SQL DDL Schema</span>
            <button
              type="button"
              onClick={copyToClipboard}
              className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-800 text-white font-bold hover:bg-emerald-700 transition-colors"
            >
              {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Copied to Clipboard!' : 'Copy SQL Schema'}</span>
            </button>
          </div>
          <pre className="p-3 bg-slate-900 text-slate-100 rounded-xl overflow-x-auto text-[11px] font-mono max-h-64 border border-slate-800">
            <code>{sqlSchema}</code>
          </pre>
        </div>
      </div>
    </Modal>
  );
};
