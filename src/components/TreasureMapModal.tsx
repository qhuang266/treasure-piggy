import React from 'react';
import { X, CheckCircle2, Lock } from 'lucide-react';
import { TREASURE_LEVELS, getLevelForBalance } from '../levels';

interface TreasureMapModalProps {
  balance: number;
  currency: string;
  onClose: () => void;
}

export const TreasureMapModal: React.FC<TreasureMapModalProps> = ({
  balance,
  currency,
  onClose,
}) => {
  const { current } = getLevelForBalance(balance);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl animate-pop-in max-h-[88vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="font-display text-2xl font-bold text-slate-900">
              🗺️ Treasure Map
            </h2>
            <p className="text-xs font-semibold text-slate-500">
              Save more coins to unlock awesome treasure ranks!
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-600 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-3">
          {TREASURE_LEVELS.map((lvl) => {
            const unlocked = balance >= lvl.minBalance;
            const isCurrent = lvl.level === current.level;

            return (
              <div
                key={lvl.level}
                className={`flex items-center gap-3.5 rounded-2xl border-2 p-3.5 transition ${
                  isCurrent
                    ? 'border-amber-400 bg-amber-50/90 shadow-sm'
                    : unlocked
                      ? 'border-emerald-200 bg-emerald-50/40'
                      : 'border-slate-100 bg-slate-50/60 opacity-75'
                }`}
              >
                <div
                  className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl text-2xl shadow-sm ${
                    unlocked
                      ? `bg-gradient-to-br ${lvl.badgeColor} text-white`
                      : 'bg-slate-200 text-slate-400 grayscale'
                  }`}
                >
                  {lvl.emoji}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-display font-bold text-slate-900">
                      Lvl {lvl.level}: {lvl.title}
                    </span>
                    {isCurrent && (
                      <span className="rounded-full bg-amber-400 px-2 py-0.5 text-[10px] font-extrabold uppercase text-amber-950">
                        You&apos;re Here!
                      </span>
                    )}
                  </div>
                  <p className="text-xs font-semibold text-slate-500 mt-0.5">
                    Reach {currency}
                    {lvl.minBalance}
                  </p>
                </div>

                <div className="shrink-0">
                  {unlocked ? (
                    <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                  ) : (
                    <Lock className="w-4 h-4 text-slate-400" />
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
