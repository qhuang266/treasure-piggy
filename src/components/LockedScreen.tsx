import React, { useState } from 'react';
import { Lock, KeyRound, AlertCircle } from 'lucide-react';

interface LockedScreenProps {
  invalidAttempt: boolean;
}

export const LockedScreen: React.FC<LockedScreenProps> = ({ invalidAttempt }) => {
  const [vaultKey, setVaultKey] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = vaultKey.trim();
    if (!trimmed) return;
    window.location.search = '?vault=' + encodeURIComponent(trimmed);
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="w-full max-w-md rounded-3xl bg-white p-7 sm:p-8 shadow-xl shadow-amber-200/50 border-2 border-amber-100 text-center animate-pop-in">
        <div className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-3xl bg-gradient-to-br from-amber-100 to-rose-100 shadow-inner relative">
          <span className="text-4xl">🐷</span>
          <div className="absolute -bottom-1.5 -right-1.5 flex h-8 w-8 items-center justify-center rounded-full bg-amber-500 text-white shadow-md ring-4 ring-white">
            <Lock className="w-4 h-4" />
          </div>
        </div>

        <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
          Private Family Piggy Bank
        </h1>
        <p className="mt-2 text-sm font-semibold text-slate-500 leading-relaxed">
          Open your secret family bookmark link, or enter your family vault key below to unlock.
        </p>

        {invalidAttempt && (
          <div className="mt-4 flex items-start gap-2 rounded-2xl bg-rose-50 border border-rose-200 px-3.5 py-3 text-left text-xs sm:text-sm font-bold text-rose-700">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-500" />
            <span>
              That vault key didn&apos;t match. Please double-check your secret family link.
            </span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-3 text-left">
          <div className="relative flex items-center">
            <KeyRound className="w-4 h-4 text-slate-400 absolute left-3.5 pointer-events-none" />
            <input
              type="password"
              value={vaultKey}
              onChange={(e) => setVaultKey(e.target.value)}
              placeholder="Enter family vault key..."
              autoComplete="off"
              className="w-full rounded-2xl border-2 border-slate-200 bg-slate-50 py-3.5 pl-10 pr-4 text-sm font-bold text-slate-800 focus:border-amber-400 focus:bg-white focus:outline-none transition"
            />
          </div>

          <button
            type="submit"
            disabled={!vaultKey.trim()}
            className="w-full rounded-2xl bg-gradient-to-r from-amber-400 via-orange-400 to-pink-500 py-3.5 font-display text-base font-bold text-white shadow-lg shadow-amber-200/80 hover:brightness-105 active:scale-98 disabled:opacity-50 transition cursor-pointer"
          >
            Unlock Piggy Bank 🔒
          </button>
        </form>
      </div>
    </div>
  );
};
