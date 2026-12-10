export type TransactionType = 'earn' | 'spend';

export interface Transaction {
  id: string;
  type: TransactionType;
  amount: number; // positive number in dollars/currency units
  title: string;
  emoji: string;
  by: string; // e.g., 'Mom', 'Dad', 'Kid'
  createdAt: number; // epoch ms
}

export interface VaultSettings {
  kidName: string;
  currency: string;
  highestLevelReached: number;
}

export interface VaultData {
  settings: VaultSettings;
  transactions: Transaction[];
}

export interface PresetItem {
  label: string;
  emoji: string;
  defaultAmount: number;
}

export const EARN_PRESETS: PresetItem[] = [
  { label: 'Chores', emoji: '🧹', defaultAmount: 5 },
  { label: 'Allowance', emoji: '🎁', defaultAmount: 10 },
  { label: 'Reading', emoji: '📚', defaultAmount: 2 },
  { label: 'Helping Out', emoji: '⭐', defaultAmount: 3 },
  { label: 'Good Habit', emoji: '🦷', defaultAmount: 1 },
  { label: 'Birthday / Gift', emoji: '🎂', defaultAmount: 20 },
];

export const SPEND_PRESETS: PresetItem[] = [
  { label: 'Toy', emoji: '🧸', defaultAmount: 10 },
  { label: 'Ice Cream / Treat', emoji: '🍦', defaultAmount: 4 },
  { label: 'Game / App', emoji: '🎮', defaultAmount: 5 },
  { label: 'Book / Comic', emoji: '📖', defaultAmount: 8 },
  { label: 'Snacks', emoji: '🍿', defaultAmount: 3 },
  { label: 'Special Buy', emoji: '🛍️', defaultAmount: 15 },
];

export const WHO_OPTIONS = [
  { label: 'Mom', emoji: '👩' },
  { label: 'Dad', emoji: '👨' },
  { label: 'Kid', emoji: '🧒' },
];
