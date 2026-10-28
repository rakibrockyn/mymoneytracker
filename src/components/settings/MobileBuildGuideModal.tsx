import React, { useState } from 'react';
import { Modal } from '../common/Modal';
import { Smartphone, Apple, Terminal, Check, Copy } from 'lucide-react';

interface MobileBuildGuideModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const MobileBuildGuideModal: React.FC<MobileBuildGuideModalProps> = ({ isOpen, onClose }) => {
  const [activeTab, setActiveTab] = useState<'apk' | 'ios' | 'local' | 'guide'>('apk');
  const [copiedCmd, setCopiedCmd] = useState<string | null>(null);

  const copyText = (cmd: string) => {
    navigator.clipboard.writeText(cmd);
    setCopiedCmd(cmd);
    setTimeout(() => setCopiedCmd(null), 2000);
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Mobile Deployment & Build Guide"
      subtitle="Android APK, iOS distribution, and local setup instructions"
      maxWidth="lg"
    >
      <div className="space-y-4 text-xs">
        {/* Navigation Tabs */}
        <div className="grid grid-cols-4 gap-1 p-1 bg-slate-100 rounded-xl text-xs">
          <button
            type="button"
            onClick={() => setActiveTab('apk')}
            className={`py-1.5 rounded-lg font-bold transition-all ${
              activeTab === 'apk' ? 'bg-emerald-800 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Android APK
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('ios')}
            className={`py-1.5 rounded-lg font-bold transition-all ${
              activeTab === 'ios' ? 'bg-emerald-800 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            iOS Build
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('local')}
            className={`py-1.5 rounded-lg font-bold transition-all ${
              activeTab === 'local' ? 'bg-emerald-800 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Local Dev
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('guide')}
            className={`py-1.5 rounded-lg font-bold transition-all ${
              activeTab === 'guide' ? 'bg-emerald-800 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            User Guide
          </button>
        </div>

        {/* Tab 1: Android APK Build */}
        {activeTab === 'apk' && (
          <div className="space-y-3 animate-in fade-in">
            <div className="p-3 bg-slate-50 rounded-2xl border border-slate-200 space-y-2">
              <span className="font-bold text-slate-800 block text-xs">Option A: Capacitor Native Android APK (Recommended)</span>
              <p className="text-slate-600 leading-relaxed text-[11px]">
                Convert this web app into a native Android APK using Capacitor in 4 commands:
              </p>
              <div className="p-2.5 bg-slate-900 text-slate-100 rounded-xl font-mono text-[11px] space-y-1">
                <div>npm install @capacitor/core @capacitor/cli @capacitor/android</div>
                <div>npx cap init "MoneyTrack BD" "com.moneytrack.bd"</div>
                <div>npm run build</div>
                <div>npx cap add android</div>
                <div>npx cap open android</div>
              </div>
              <p className="text-slate-500 text-[11px]">
                Android Studio will open. Click <strong>Build &gt; Build Bundle(s) / APK(s) &gt; Build APK(s)</strong>.
                Your signed or debug APK will be generated immediately in `android/app/build/outputs/apk/debug/app-debug.apk`.
              </p>
            </div>

            <div className="p-3 bg-slate-50 rounded-2xl border border-slate-200 space-y-2">
              <span className="font-bold text-slate-800 block text-xs">Option B: Cloud APK via Expo EAS</span>
              <div className="p-2.5 bg-slate-900 text-slate-100 rounded-xl font-mono text-[11px] space-y-1">
                <div>npm install -g eas-cli</div>
                <div>eas login</div>
                <div>eas build --platform android --profile preview</div>
              </div>
              <p className="text-slate-500 text-[11px]">
                EAS will build the APK in the cloud and give you a direct download link and QR code to install on any Android phone.
              </p>
            </div>
          </div>
        )}

        {/* Tab 2: iOS Build */}
        {activeTab === 'ios' && (
          <div className="space-y-3 animate-in fade-in">
            <div className="p-3 bg-slate-50 rounded-2xl border border-slate-200 space-y-2">
              <span className="font-bold text-slate-800 block text-xs">Building for iPhone / iOS via Capacitor</span>
              <p className="text-slate-600 leading-relaxed text-[11px]">
                On macOS with Xcode installed, execute:
              </p>
              <div className="p-2.5 bg-slate-900 text-slate-100 rounded-xl font-mono text-[11px] space-y-1">
                <div>npm install @capacitor/ios</div>
                <div>npm run build</div>
                <div>npx cap add ios</div>
                <div>npx cap open ios</div>
              </div>
              <p className="text-slate-500 text-[11px]">
                Xcode opens automatically. Select your connected iPhone or iOS Simulator and press <strong>Cmd + R</strong> to run or <strong>Product &gt; Archive</strong> to publish to TestFlight and the App Store.
              </p>
            </div>
          </div>
        )}

        {/* Tab 3: Local Dev */}
        {activeTab === 'local' && (
          <div className="space-y-3 animate-in fade-in">
            <div className="p-3 bg-slate-50 rounded-2xl border border-slate-200 space-y-2">
              <span className="font-bold text-slate-800 block text-xs">Running MoneyTrack BD Locally</span>
              <p className="text-slate-600 text-[11px]">Clone or extract repository and launch:</p>
              <div className="p-2.5 bg-slate-900 text-slate-100 rounded-xl font-mono text-[11px] space-y-1">
                <div>git clone &lt;repo-url&gt;</div>
                <div>cd moneytrack-bd</div>
                <div>npm install</div>
                <div>npm run dev</div>
              </div>
              <p className="text-slate-500 text-[11px]">
                Open <strong>http://localhost:3000</strong> in any modern browser. Fully supports hot reloading and offline storage.
              </p>
            </div>
          </div>
        )}

        {/* Tab 4: User Guide */}
        {activeTab === 'guide' && (
          <div className="space-y-3 animate-in fade-in">
            <div className="p-3 bg-slate-50 rounded-2xl border border-slate-200 space-y-2 text-slate-700 leading-relaxed text-[11px]">
              <span className="font-bold text-slate-900 block text-xs">MoneyTrack BD User Handbook</span>
              <ul className="list-disc list-inside space-y-1 text-slate-600">
                <li><strong>Adding Transactions:</strong> Tap the green + button in the bottom navigation. Choose Income, Expense, or Transfer and enter amount in BDT.</li>
                <li><strong>Wallets:</strong> Tap the Wallet icon in the top header to manage cash, bKash, Nagad, and banks. Transfers between wallets never falsely inflate expenses.</li>
                <li><strong>Debts & Loans:</strong> Log borrowed money or loans to friends. Principal repayments reduce your balance directly, while bank interest is tracked as an expense.</li>
                <li><strong>Budgets:</strong> Set monthly category limits (Food, Rent, Transport) and watch color-coded alerts at 50%, 80%, and 100%.</li>
                <li><strong>Export & Backup:</strong> In the Reports or Settings tab, export to CSV, Excel, or JSON anytime.</li>
              </ul>
            </div>
          </div>
        )}
      </div>
    </Modal>
  );
};
