export interface TreasureLevel {
  level: number;
  title: string;
  minBalance: number;
  emoji: string;
  badgeColor: string;
  ringColor: string;
  message: string;
}

export const TREASURE_LEVELS: TreasureLevel[] = [
  {
    level: 1,
    title: 'Coin Collector',
    minBalance: 0,
    emoji: '🪙',
    badgeColor: 'from-amber-400 to-yellow-500',
    ringColor: 'ring-amber-300',
    message: 'Every big treasure starts with the very first shiny coin!',
  },
  {
    level: 2,
    title: 'Piggy Pal',
    minBalance: 10,
    emoji: '🐷',
    badgeColor: 'from-pink-400 to-rose-500',
    ringColor: 'ring-pink-300',
    message: 'Your piggy bank is getting happy and full! Keep saving!',
  },
  {
    level: 3,
    title: 'Treasure Hunter',
    minBalance: 25,
    emoji: '🗺️',
    badgeColor: 'from-emerald-400 to-teal-500',
    ringColor: 'ring-emerald-300',
    message: 'X marks the spot! You are a real Treasure Hunter now!',
  },
  {
    level: 4,
    title: 'Gem Keeper',
    minBalance: 50,
    emoji: '💎',
    badgeColor: 'from-sky-400 to-indigo-500',
    ringColor: 'ring-sky-300',
    message: 'Whoa! Sparkling gems unlocked — amazing saving skills!',
  },
  {
    level: 5,
    title: 'Treasure Captain',
    minBalance: 100,
    emoji: '👑',
    badgeColor: 'from-purple-500 to-fuchsia-500',
    ringColor: 'ring-purple-300',
    message: 'All hail the Treasure Captain! Triple digits reached!',
  },
  {
    level: 6,
    title: 'Dragon Vault Master',
    minBalance: 200,
    emoji: '🐉',
    badgeColor: 'from-orange-500 to-red-500',
    ringColor: 'ring-orange-300',
    message: 'A mighty dragon guards your legendary pile of gold!',
  },
  {
    level: 7,
    title: 'Legendary Tycoon',
    minBalance: 500,
    emoji: '🌟',
    badgeColor: 'from-yellow-400 via-amber-500 to-orange-500',
    ringColor: 'ring-yellow-300',
    message: 'UNBELIEVABLE! You reached the highest treasure rank!',
  },
];

export function getLevelForBalance(balance: number): {
  current: TreasureLevel;
  next: TreasureLevel | null;
  progressPercent: number;
  amountToNext: number;
} {
  let current = TREASURE_LEVELS[0];
  for (const lvl of TREASURE_LEVELS) {
    if (balance >= lvl.minBalance) {
      current = lvl;
    }
  }

  const nextIndex = TREASURE_LEVELS.findIndex((l) => l.level === current.level) + 1;
  const next = nextIndex < TREASURE_LEVELS.length ? TREASURE_LEVELS[nextIndex] : null;

  if (!next) {
    return { current, next: null, progressPercent: 100, amountToNext: 0 };
  }

  const span = next.minBalance - current.minBalance;
  const gained = Math.max(0, balance - current.minBalance);
  const progressPercent = Math.min(100, Math.round((gained / span) * 100));
  const amountToNext = Math.max(0, Number((next.minBalance - balance).toFixed(2)));

  return { current, next, progressPercent, amountToNext };
}
