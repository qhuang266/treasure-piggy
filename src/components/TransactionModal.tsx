import React, { useState } from 'react';
import { X, PlusCircle, ShoppingBag } from 'lucide-react';
import {
  EARN_PRESETS,
  SPEND_PRESETS,
  WHO_OPTIONS,
  type TransactionType,
} from '../types';

interface TransactionModalProps {
  type: TransactionType;
  currency: string;
  currentBalance: number;
  defaultWho: string;
  onClose: () => void;
  onSubmit: (data: {
    type: TransactionType;
    amount: number;
    title: string;
    emoji: string;
    by: string;
  }) => Promise<void> | void;
}

const QUICK_AMOUNTS = [1, 2, 5, 10, 20];

export const TransactionModal: React.FC<TransactionModalProps> = ({
  type,
  currency,
  currentBalance,
  defaultWho,
  onClose,
  onSubmit,
}) => {
  const isEarn = type === 'earn';
  const presets = isEarn ? EARN_PRESETS : SPEND_PRESETS;

  const [selectedPreset, setSelectedPreset] = useState(presets[0]);
  const [amountStr, setAmountStr] = useState(String(presets[0].defaultAmount));
  const [title, setTitle] = useState(presets[0].label);
  const [emoji, setEmoji] = useState(presets[0].emoji);
  const [by, setBy] = useState(defaultWho || 'Mom');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handlePresetClick = (preset: (typeof presets)[number]) => {
    setSelectedPreset(preset);
    setTitle(preset.label);
    setEmoji(preset.emoji);
    setAmountStr(String(preset.defaultAmount));
    setError('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = parseFloat(amountStr);
    if (isNaN(parsed) || parsed <= 0) {
      setError('Please enter an amount greater than 0.');
      return;
    }
    const rounded = Math.round(parsed * 100) / 100;
    if (!isEarn && rounded > currentBalance) {
      setError(
        `Oops! You only have ${currency}${currentBalance.toFixed(2)} in the piggy bank right now.`
      );
      return;
    }

    setSubmitting(true);
    try {
      await onSubmit({
        type,
        amount: rounded,
        title: title.trim() || (isEarn ? 'Saved Money' : 'Bought Something'),
        emoji: emoji || (isEarn ? '🪙' : '🛍️'),
        by,
      });
      onClose();
    } catch {
      setError('Could not save right now. Please try again!');
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-900/50 backdrop-blur-xs p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-t-3xl sm:rounded-3xl bg-white p-6 shadow-2xl animate-pop-in max-h-[92vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-2.5">
            <div
              className={`flex h-10 w-10 items-center justify-center rounded-2xl ${
                isEarn
                  ? 'bg-emerald-100 text-emerald-600'
                  : 'bg-rose-100 text-rose-600'
              }`}
            >
              {isEarn ? (
                <PlusCircle className="w-6 h-6" />
              ) : (
                <ShoppingBag className="w-6 h-6" />
              )}
            </div>
            <div>
              <h2 className="font-display text-xl font-bold text-slate-900">
                {isEarn ? 'Earn / Add Money' : 'Spend Money'}
              </h2>
              <p className="text-xs font-semibold text-slate-500">
                {isEarn
                  ? 'Drop shiny coins into the piggy bank!'
                  : `Available balance: ${currency}${currentBalance.toFixed(2)}`}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Quick Presets */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
              {isEarn ? 'How was it earned?' : 'What is it for?'}
            </label>
            <div className="grid grid-cols-3 gap-2">
              {presets.map((p) => {
                const active = selectedPreset.label === p.label && title === p.label;
                return (
                  <button
                    key={p.label}
                    type="button"
                    onClick={() => handlePresetClick(p)}
                    className={`flex flex-col items-center justify-center rounded-2xl border-2 p-2.5 text-center transition cursor-pointer ${
                      active
                        ? isEarn
                          ? 'border-emerald-400 bg-emerald-50 text-emerald-900 shadow-xs'
                          : 'border-rose-400 bg-rose-50 text-rose-900 shadow-xs'
                        : 'border-slate-100 bg-slate-50/70 text-slate-700 hover:border-slate-200'
                    }`}
                  >
                    <span className="text-2xl mb-1">{p.emoji}</span>
                    <span className="text-xs font-bold leading-tight">{p.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Amount Input + Quick Pills */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
              Amount
            </label>
            <div className="relative flex items-center">
              <span className="absolute left-4 font-display text-2xl font-bold text-slate-400">
                {currency}
              </span>
              <input
                type="number"
                step="0.01"
                min="0.01"
                inputMode="decimal"
                value={amountStr}
                onChange={(e) => {
                  setAmountStr(e.target.value);
                  setError('');
                }}
                placeholder="0.00"
                className="w-full rounded-2xl border-2 border-slate-200 bg-slate-50 py-3.5 pl-11 pr-4 font-display text-3xl font-bold text-slate-900 focus:border-amber-400 focus:bg-white focus:outline-none transition"
                required
              />
            </div>

            <div className="flex flex-wrap gap-2 mt-2.5">
              {QUICK_AMOUNTS.map((amt) => (
                <button
                  key={amt}
                  type="button"
                  onClick={() => {
                    setAmountStr(String(amt));
                    setError('');
                  }}
                  className="rounded-full bg-amber-100/80 hover:bg-amber-200 px-3.5 py-1 text-xs font-extrabold text-amber-900 transition cursor-pointer"
                >
                  {currency}
                  {amt}
                </button>
              ))}
            </div>
          </div>

          {/* Custom Note */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
              Note
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              maxLength={48}
              placeholder={isEarn ? 'e.g. Cleaned bedroom!' : 'e.g. Lego set'}
              className="w-full rounded-xl border-2 border-slate-200 px-3.5 py-2.5 text-sm font-semibold text-slate-800 focus:border-amber-400 focus:outline-none"
            />
          </div>

          {/* Who updated it */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
              Updated by
            </label>
            <div className="flex gap-2">
              {WHO_OPTIONS.map((w) => (
                <button
                  key={w.label}
                  type="button"
                  onClick={() => setBy(w.label)}
                  className={`flex-1 flex items-center justify-center gap-1.5 rounded-xl border-2 py-2 text-sm font-bold transition cursor-pointer ${
                    by === w.label
                      ? 'border-amber-400 bg-amber-50 text-amber-900'
                      : 'border-slate-100 bg-slate-50 text-slate-600 hover:border-slate-200'
                  }`}
                >
                  <span>{w.emoji}</span>
                  <span>{w.label}</span>
                </button>
              ))}
            </div>
          </div>

          {error && (
            <div className="rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-sm font-bold text-rose-700">
              {error}
            </div>
          )}

          {/* Submit */}
          <button
            type="submit"
            disabled={submitting}
            className={`w-full rounded-2xl py-4 font-display text-lg font-bold text-white shadow-lg transition active:scale-98 disabled:opacity-60 cursor-pointer ${
              isEarn
                ? 'bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 shadow-emerald-200'
                : 'bg-gradient-to-r from-rose-500 to-orange-500 hover:from-rose-600 hover:to-orange-600 shadow-rose-200'
            }`}
          >
            {submitting
              ? 'Saving...'
              : isEarn
                ? `Add ${currency}${amountStr || '0'} to Piggy Bank! 🪙`
                : `Spend ${currency}${amountStr || '0'} 🛍️`}
          </button>
        </form>
      </div>
    </div>
  );
};
