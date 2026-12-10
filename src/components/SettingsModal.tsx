import React, { useState } from 'react';
import { X, Copy, Check, Cloud, HardDrive } from 'lucide-react';
import type { VaultSettings } from '../types';

interface SettingsModalProps {
  settings: VaultSettings;
  isCloudSynced: boolean;
  vaultId: string;
  onSave: (updates: Partial<VaultSettings>) => void;
  onClose: () => void;
}

const CURRENCIES = ['$', '€', '£', '¥', 'A$', 'C$'];

export const SettingsModal: React.FC<SettingsModalProps> = ({
  settings,
  isCloudSynced,
  vaultId,
  onSave,
  onClose,
}) => {
  const [kidName, setKidName] = useState(settings.kidName);
  const [currency, setCurrency] = useState(settings.currency);
  const [copied, setCopied] = useState(false);

  const shareUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}${window.location.pathname}?vault=${encodeURIComponent(vaultId)}`
      : '';

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback ignored
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      kidName: kidName.trim() || 'Little Saver',
      currency,
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl animate-pop-in"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-5">
          <h2 className="font-display text-2xl font-bold text-slate-900">
            ⚙️ Family Settings
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-600 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
              Kid&apos;s Name
            </label>
            <input
              type="text"
              value={kidName}
              onChange={(e) => setKidName(e.target.value)}
              maxLength={28}
              placeholder="e.g. Leo"
              className="w-full rounded-xl border-2 border-slate-200 px-3.5 py-2.5 text-sm font-bold text-slate-800 focus:border-amber-400 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
              Currency Symbol
            </label>
            <div className="flex flex-wrap gap-2">
              {CURRENCIES.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setCurrency(c)}
                  className={`h-10 min-w-12 rounded-xl border-2 px-3 font-display text-base font-bold transition cursor-pointer ${
                    currency === c
                      ? 'border-amber-400 bg-amber-50 text-amber-900'
                      : 'border-slate-100 bg-slate-50 text-slate-600 hover:border-slate-200'
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>

          {/* Family Share Link */}
          <div className="rounded-2xl bg-slate-50 border border-slate-200/80 p-3.5">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Secret Family Link
              </span>
              <span
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                  isCloudSynced
                    ? 'bg-emerald-100 text-emerald-700'
                    : 'bg-amber-100 text-amber-800'
                }`}
              >
                {isCloudSynced ? (
                  <>
                    <Cloud className="w-3 h-3" /> Firebase Live Sync
                  </>
                ) : (
                  <>
                    <HardDrive className="w-3 h-3" /> Local Preview
                  </>
                )}
              </span>
            </div>
            <p className="text-xs text-slate-500 mb-2">
              Bookmark or share this exact URL with your husband so you both update the same piggy bank!
            </p>
            <div className="flex items-center gap-2">
              <input
                type="text"
                readOnly
                value={shareUrl}
                className="flex-1 rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-mono text-slate-600 truncate"
              />
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1 rounded-xl bg-slate-900 px-3 py-1.5 text-xs font-bold text-white hover:bg-slate-800 transition cursor-pointer"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                {copied ? 'Copied' : 'Copy'}
              </button>
            </div>
          </div>

          <button
            type="submit"
            className="w-full rounded-2xl bg-gradient-to-r from-amber-400 to-orange-400 py-3.5 font-display text-base font-bold text-white shadow-md hover:brightness-105 active:scale-98 transition cursor-pointer"
          >
            Save Settings
          </button>
        </form>
      </div>
    </div>
  );
};
