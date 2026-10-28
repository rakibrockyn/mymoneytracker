import React, { useState } from 'react';
import { Lock, Delete, ShieldCheck, Fingerprint } from 'lucide-react';

interface PinLockScreenProps {
  correctPin: string;
  onUnlocked: () => void;
  userName: string;
}

export const PinLockScreen: React.FC<PinLockScreenProps> = ({
  correctPin,
  onUnlocked,
  userName,
}) => {
  const [pin, setPin] = useState('');
  const [error, setError] = useState(false);

  const handleKeyPress = (num: string) => {
    if (pin.length < 4) {
      const nextPin = pin + num;
      setPin(nextPin);
      setError(false);

      if (nextPin.length === 4) {
        if (nextPin === correctPin) {
          setTimeout(() => {
            onUnlocked();
          }, 150);
        } else {
          setTimeout(() => {
            setError(true);
            setPin('');
          }, 200);
        }
      }
    }
  };

  const handleDelete = () => {
    setPin((prev) => prev.slice(0, -1));
    setError(false);
  };

  const handleBiometricSim = () => {
    onUnlocked();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950 text-white flex flex-col items-center justify-between p-6 select-none animate-in fade-in duration-300">
      {/* Top Header */}
      <div className="text-center pt-8">
        <div className="w-14 h-14 rounded-2xl bg-emerald-800 text-lime-400 flex items-center justify-center mx-auto mb-3 shadow-lg shadow-emerald-950">
          <Lock className="w-6 h-6" />
        </div>
        <h1 className="text-xl font-bold tracking-tight">MoneyTrack BD</h1>
        <p className="text-xs text-slate-400 mt-1">Welcome back, {userName}</p>
        <p className="text-[11px] text-emerald-400 mt-0.5">Enter 4-Digit Security PIN (Default: {correctPin})</p>
      </div>

      {/* PIN Dots */}
      <div className="py-6">
        <div className={`flex items-center gap-4 ${error ? 'animate-shake' : ''}`}>
          {[0, 1, 2, 3].map((idx) => (
            <div
              key={idx}
              className={`w-4 h-4 rounded-full transition-all duration-200 ${
                pin.length > idx
                  ? 'bg-lime-400 scale-110 shadow-sm shadow-lime-400/50'
                  : 'bg-slate-800 border border-slate-700'
              }`}
            />
          ))}
        </div>
        {error && (
          <p className="text-center text-xs text-rose-400 font-semibold mt-3 animate-pulse">
            Incorrect PIN. Try again.
          </p>
        )}
      </div>

      {/* Numeric Keypad */}
      <div className="w-full max-w-xs space-y-3 pb-8">
        <div className="grid grid-cols-3 gap-3">
          {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((digit) => (
            <button
              key={digit}
              type="button"
              onClick={() => handleKeyPress(digit)}
              className="h-16 rounded-2xl bg-slate-900/80 hover:bg-slate-800 text-xl font-bold text-white flex items-center justify-center border border-slate-800/80 active:scale-95 transition-all shadow-xs"
            >
              {digit}
            </button>
          ))}

          {/* Biometric Trigger */}
          <button
            type="button"
            onClick={handleBiometricSim}
            title="Biometric Fingerprint Unlock"
            className="h-16 rounded-2xl bg-slate-900/40 hover:bg-slate-800 text-emerald-400 flex items-center justify-center border border-slate-800 active:scale-95 transition-all"
          >
            <Fingerprint className="w-6 h-6" />
          </button>

          {/* 0 */}
          <button
            type="button"
            onClick={() => handleKeyPress('0')}
            className="h-16 rounded-2xl bg-slate-900/80 hover:bg-slate-800 text-xl font-bold text-white flex items-center justify-center border border-slate-800/80 active:scale-95 transition-all"
          >
            0
          </button>

          {/* Delete */}
          <button
            type="button"
            onClick={handleDelete}
            className="h-16 rounded-2xl bg-slate-900/40 hover:bg-slate-800 text-slate-400 hover:text-white flex items-center justify-center border border-slate-800 active:scale-95 transition-all"
          >
            <Delete className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
};
