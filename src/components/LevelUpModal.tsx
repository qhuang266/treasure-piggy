import React, { useEffect } from 'react';
import confetti from 'canvas-confetti';
import type { TreasureLevel } from '../levels';

interface LevelUpModalProps {
  level: TreasureLevel;
  kidName: string;
  onClose: () => void;
}

export const LevelUpModal: React.FC<LevelUpModalProps> = ({
  level,
  kidName,
  onClose,
}) => {
  useEffect(() => {
    // Multi-burst confetti celebration!
    const colors = ['#FBBF24', '#F472B6', '#34D399', '#60A5FA', '#A78BFA', '#FB923C'];

    confetti({
      particleCount: 90,
      spread: 80,
      origin: { y: 0.6 },
      colors,
    });

    const t1 = setTimeout(() => {
      confetti({
        particleCount: 55,
        angle: 60,
        spread: 60,
        origin: { x: 0, y: 0.65 },
        colors,
      });
      confetti({
        particleCount: 55,
        angle: 120,
        spread: 60,
        origin: { x: 1, y: 0.65 },
        colors,
      });
    }, 300);

    const t2 = setTimeout(() => {
      confetti({
        particleCount: 70,
        spread: 100,
        origin: { y: 0.45 },
        colors,
      });
    }, 750);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, []);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/65 backdrop-blur-sm p-4"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-sm overflow-hidden rounded-3xl bg-white p-7 text-center shadow-2xl animate-pop-in border-4 border-amber-300"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Spinning rays behind the badge */}
        <div className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 h-64 w-64 rounded-full bg-gradient-to-tr from-yellow-200/60 via-amber-100/20 to-pink-200/60 blur-xl animate-spin-slow" />

        <div className="relative z-10">
          <p className="inline-block rounded-full bg-amber-100 px-4 py-1 text-xs font-extrabold uppercase tracking-widest text-amber-800 mb-4">
            🎉 Level Up! 🎉
          </p>

          <div
            className={`mx-auto flex h-28 w-28 items-center justify-center rounded-full bg-gradient-to-br ${level.badgeColor} text-6xl shadow-xl ring-8 ${level.ringColor} mb-5 animate-gentle-bob`}
          >
            {level.emoji}
          </div>

          <h2 className="font-display text-3xl font-bold text-slate-900">
            Woohoo, {kidName}!
          </h2>
          <p className="mt-1 font-display text-lg font-bold text-amber-600">
            Level {level.level}: {level.title}
          </p>
          <p className="mt-3 text-sm font-semibold text-slate-600 leading-relaxed">
            {level.message}
          </p>

          <button
            type="button"
            onClick={onClose}
            className="mt-6 w-full rounded-2xl bg-gradient-to-r from-amber-400 via-orange-400 to-pink-500 py-3.5 font-display text-lg font-bold text-white shadow-lg shadow-amber-200 hover:brightness-105 active:scale-95 transition cursor-pointer"
          >
            Awesome! Keep Saving! 🚀
          </button>
        </div>
      </div>
    </div>
  );
};
