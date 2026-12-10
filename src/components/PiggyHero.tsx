import React, { useEffect, useRef, useState } from 'react';
import { Sparkles, Map, TrendingUp } from 'lucide-react';
import { getLevelForBalance } from '../levels';

interface PiggyHeroProps {
  kidName: string;
  currency: string;
  balance: number;
  coinDropTrigger: number;
  shakeTrigger: number;
  onPiggyTap: () => void;
  onOpenTreasureMap: () => void;
}

export const PiggyHero: React.FC<PiggyHeroProps> = ({
  kidName,
  currency,
  balance,
  coinDropTrigger,
  shakeTrigger,
  onPiggyTap,
  onOpenTreasureMap,
}) => {
  const [displayBalance, setDisplayBalance] = useState(balance);
  const [piggyAnim, setPiggyAnim] = useState<'idle' | 'happy' | 'shake'>('idle');
  const [coins, setCoins] = useState<number[]>([]);
  const [hearts, setHearts] = useState<{ id: number; x: number; emoji: string }[]>([]);
  const prevBalanceRef = useRef(balance);

  // Smooth animated balance counter
  useEffect(() => {
    const start = prevBalanceRef.current;
    const end = balance;
    if (start === end) {
      setDisplayBalance(end);
      return;
    }

    const duration = 550;
    const startTime = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      const t = Math.min(1, (now - startTime) / duration);
      // easeOutCubic
      const eased = 1 - Math.pow(1 - t, 3);
      const val = start + (end - start) * eased;
      setDisplayBalance(val);
      if (t < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        setDisplayBalance(end);
        prevBalanceRef.current = end;
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [balance]);

  // Coin drop & happy bounce when money is added
  useEffect(() => {
    if (coinDropTrigger === 0) return;
    setPiggyAnim('happy');
    const batch = [Date.now(), Date.now() + 1, Date.now() + 2];
    setCoins(batch);

    const t1 = setTimeout(() => setPiggyAnim('idle'), 700);
    const t2 = setTimeout(() => setCoins([]), 1000);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [coinDropTrigger]);

  // Gentle shake when spending
  useEffect(() => {
    if (shakeTrigger === 0) return;
    setPiggyAnim('shake');
    const t = setTimeout(() => setPiggyAnim('idle'), 500);
    return () => clearTimeout(t);
  }, [shakeTrigger]);

  const handleTap = () => {
    onPiggyTap();
    setPiggyAnim('happy');
    setTimeout(() => setPiggyAnim('idle'), 650);
    const emojis = ['✨', '💖', '🪙', '⭐', '🎉'];
    const emoji = emojis[Math.floor(Math.random() * emojis.length)];
    const id = Date.now() + Math.random();
    const x = Math.round((Math.random() - 0.5) * 90);
    setHearts((prev) => [...prev, { id, x, emoji }]);
    setTimeout(() => {
      setHearts((prev) => prev.filter((h) => h.id !== id));
    }, 950);
  };

  const { current, next, progressPercent, amountToNext } = getLevelForBalance(balance);

  const formattedBalance = displayBalance.toLocaleString(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

  return (
    <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-amber-100 via-yellow-50 to-rose-100 p-6 sm:p-8 shadow-xl shadow-amber-200/50 border-2 border-white">
      {/* Subtle decorative sparkles */}
      <div className="pointer-events-none absolute -top-10 -right-10 h-40 w-40 rounded-full bg-yellow-300/30 blur-2xl" />
      <div className="pointer-events-none absolute -bottom-12 -left-10 h-44 w-44 rounded-full bg-pink-300/25 blur-2xl" />

      {/* Top row: Level Pill + Treasure Map button */}
      <div className="relative flex flex-wrap items-center justify-between gap-2 mb-4">
        <button
          onClick={onOpenTreasureMap}
          className={`inline-flex items-center gap-2 rounded-full bg-gradient-to-r ${current.badgeColor} px-4 py-1.5 text-sm font-bold text-white shadow-md hover:scale-105 active:scale-95 transition-transform cursor-pointer`}
        >
          <span className="text-base">{current.emoji}</span>
          <span>
            Level {current.level}: {current.title}
          </span>
        </button>

        <button
          onClick={onOpenTreasureMap}
          className="inline-flex items-center gap-1.5 rounded-full bg-white/80 hover:bg-white px-3.5 py-1.5 text-xs font-bold text-amber-800 shadow-sm border border-amber-200/80 transition cursor-pointer"
        >
          <Map className="w-3.5 h-3.5 text-amber-600" />
          Treasure Map
        </button>
      </div>

      {/* Center: Interactive Piggy Bank + Balance */}
      <div className="relative flex flex-col items-center text-center my-2">
        <div className="relative flex items-center justify-center h-36 w-44">
          {/* Animated falling coins */}
          {coins.map((id, idx) => (
            <div
              key={id}
              className="pointer-events-none absolute top-0 z-20 animate-coin-drop"
              style={{
                left: `${42 + (idx - 1) * 14}%`,
                animationDelay: `${idx * 110}ms`,
              }}
            >
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-yellow-300 via-amber-400 to-yellow-500 border-2 border-yellow-100 shadow-md text-xs font-black text-amber-900">
                {currency}
              </div>
            </div>
          ))}

          {/* Floating tap sparkles */}
          {hearts.map((h) => (
            <div
              key={h.id}
              className="pointer-events-none absolute top-4 z-20 text-2xl animate-float-up"
              style={{ left: `calc(50% + ${h.x}px)` }}
            >
              {h.emoji}
            </div>
          ))}

          {/* Clickable Custom SVG Piggy Bank */}
          <button
            type="button"
            onClick={handleTap}
            aria-label="Tap the piggy bank!"
            title="Tap me!"
            className={`relative z-10 cursor-pointer focus:outline-none select-none transition-transform hover:scale-105 ${
              piggyAnim === 'happy'
                ? 'animate-piggy-happy'
                : piggyAnim === 'shake'
                  ? 'animate-piggy-shake'
                  : 'animate-gentle-bob'
            }`}
          >
            <svg viewBox="0 0 180 150" className="w-36 h-32 drop-shadow-lg">
              {/* Shadow */}
              <ellipse cx="90" cy="136" rx="52" ry="9" fill="#F59E0B" fillOpacity="0.22" />

              {/* Curly tail */}
              <path
                d="M144 82 C158 76, 162 62, 152 58 C144 55, 142 66, 150 69 C158 72, 166 64, 168 56"
                fill="none"
                stroke="#F472B6"
                strokeWidth="5"
                strokeLinecap="round"
              />

              {/* Back legs */}
              <rect x="52" y="106" width="18" height="24" rx="8" fill="#EC4899" />
              <rect x="110" y="106" width="18" height="24" rx="8" fill="#EC4899" />

              {/* Main round body */}
              <ellipse cx="92" cy="82" rx="56" ry="44" fill="#F9A8D4" />
              <ellipse cx="92" cy="78" rx="52" ry="39" fill="#FBCFE8" />

              {/* Belly highlight */}
              <ellipse cx="86" cy="64" rx="30" ry="15" fill="#FCE7F3" fillOpacity="0.85" />

              {/* Front legs */}
              <rect x="64" y="110" width="18" height="23" rx="8" fill="#F472B6" />
              <rect x="102" y="110" width="18" height="23" rx="8" fill="#F472B6" />

              {/* Coin slot on top */}
              <rect x="76" y="42" width="32" height="7" rx="3.5" fill="#9D174D" />
              <rect x="78" y="43" width="28" height="3" rx="1.5" fill="#500724" />

              {/* Little golden crown for Level 5+ */}
              {current.level >= 5 && (
                <g transform="translate(72, 16)">
                  <path
                    d="M4 24 L0 6 L12 14 L20 2 L28 14 L40 6 L36 24 Z"
                    fill="#FBBF24"
                    stroke="#D97706"
                    strokeWidth="2"
                    strokeLinejoin="round"
                  />
                  <circle cx="20" cy="16" r="2.5" fill="#EF4444" />
                </g>
              )}

              {/* Ears */}
              <path d="M52 48 C42 28, 62 24, 70 42 Z" fill="#F472B6" />
              <path d="M55 45 C49 34, 60 32, 65 42 Z" fill="#FDA4AF" />

              {/* Snout */}
              <ellipse cx="36" cy="84" rx="16" ry="13" fill="#F472B6" />
              <ellipse cx="32" cy="84" rx="3" ry="4.5" fill="#9D174D" />
              <ellipse cx="41" cy="84" rx="3" ry="4.5" fill="#9D174D" />

              {/* Cute eye */}
              <circle cx="56" cy="69" r="6" fill="#1E293B" />
              <circle cx="54" cy="67" r="2.2" fill="#FFFFFF" />

              {/* Rosy cheek */}
              <ellipse cx="64" cy="84" rx="8" ry="5" fill="#FB7185" fillOpacity="0.45" />

              {/* Happy smile */}
              <path
                d="M46 95 Q55 103 64 96"
                fill="none"
                stroke="#9D174D"
                strokeWidth="3"
                strokeLinecap="round"
              />
            </svg>
          </button>
        </div>

        <p className="text-sm font-bold uppercase tracking-wider text-amber-700/80 mt-1">
          {kidName}&apos;s Treasure Balance
        </p>

        <div className="font-display text-5xl sm:text-6xl font-bold tracking-tight text-slate-900 mt-1 flex items-baseline justify-center gap-1">
          <span className="text-3xl sm:text-4xl text-amber-500">{currency}</span>
          <span>{formattedBalance}</span>
        </div>
      </div>

      {/* Progress to next level */}
      <div className="relative mt-6 rounded-2xl bg-white/80 p-4 border border-amber-200/70 shadow-sm">
        {next ? (
          <>
            <div className="flex items-center justify-between text-xs sm:text-sm font-bold mb-2">
              <span className="text-slate-600 flex items-center gap-1.5">
                <TrendingUp className="w-4 h-4 text-emerald-500" />
                Next: <span className="text-slate-900">{next.emoji} {next.title}</span>
              </span>
              <span className="text-amber-700">
                {currency}
                {amountToNext.toFixed(2)} to go!
              </span>
            </div>
            <div className="h-4 w-full overflow-hidden rounded-full bg-amber-100 p-0.5 shadow-inner">
              <div
                className={`h-full rounded-full bg-gradient-to-r ${current.badgeColor} transition-all duration-700 ease-out relative`}
                style={{ width: `${Math.max(progressPercent, 4)}%` }}
              >
                <div className="absolute inset-0 bg-white/25 rounded-full" />
              </div>
            </div>
            <div className="flex justify-between text-[11px] font-bold text-slate-400 mt-1.5">
              <span>
                {currency}
                {current.minBalance}
              </span>
              <span className="text-amber-600">{progressPercent}%</span>
              <span>
                {currency}
                {next.minBalance}
              </span>
            </div>
          </>
        ) : (
          <div className="flex items-center justify-center gap-2 text-sm font-bold text-amber-700 py-1">
            <Sparkles className="w-5 h-5 text-amber-500" />
            <span>MAX LEVEL REACHED! You are a Legendary Tycoon! 🌟</span>
          </div>
        )}
      </div>
    </div>
  );
};
