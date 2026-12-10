import React, { useState } from 'react';
import { Trash2, History } from 'lucide-react';
import type { Transaction } from '../types';

interface TransactionListProps {
  transactions: Transaction[];
  currency: string;
  onDelete: (id: string) => void;
}

type FilterType = 'all' | 'earn' | 'spend';

function formatTime(ts: number): string {
  const date = new Date(ts);
  const now = new Date();
  const isToday =
    date.getDate() === now.getDate() &&
    date.getMonth() === now.getMonth() &&
    date.getFullYear() === now.getFullYear();

  const timeStr = date.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
  if (isToday) return `Today, ${timeStr}`;

  return date.toLocaleDateString([], {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

export const TransactionList: React.FC<TransactionListProps> = ({
  transactions,
  currency,
  onDelete,
}) => {
  const [filter, setFilter] = useState<FilterType>('all');
  const [confirmId, setConfirmId] = useState<string | null>(null);

  const filtered = transactions.filter((t) =>
    filter === 'all' ? true : t.type === filter
  );

  return (
    <div className="rounded-3xl bg-white p-5 sm:p-6 shadow-lg shadow-slate-200/60 border border-slate-100">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <h2 className="font-display text-xl font-bold text-slate-900 flex items-center gap-2">
          <History className="w-5 h-5 text-amber-500" />
          Treasure History
        </h2>

        <div className="inline-flex rounded-xl bg-slate-100 p-1 text-xs font-bold">
          {(['all', 'earn', 'spend'] as FilterType[]).map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setFilter(f)}
              className={`rounded-lg px-3 py-1.5 capitalize transition cursor-pointer ${
                filter === f
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              {f === 'all' ? 'All' : f === 'earn' ? 'Earned' : 'Spent'}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl bg-amber-50/60 border border-dashed border-amber-200 py-10 px-4 text-center">
          <div className="text-4xl mb-2">🪙</div>
          <p className="font-display text-base font-bold text-slate-700">
            No transactions yet!
          </p>
          <p className="text-xs font-semibold text-slate-500 mt-1">
            Tap &ldquo;Earn Money&rdquo; above to drop the very first coins in!
          </p>
        </div>
      ) : (
        <ul className="divide-y divide-slate-100">
          {filtered.map((tx) => {
            const isEarn = tx.type === 'earn';
            const isConfirming = confirmId === tx.id;
            return (
              <li
                key={tx.id}
                className="flex items-center justify-between gap-3 py-3.5 first:pt-1 last:pb-1"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl text-2xl ${
                      isEarn ? 'bg-emerald-50' : 'bg-rose-50'
                    }`}
                  >
                    {tx.emoji}
                  </div>
                  <div className="min-w-0">
                    <p className="font-bold text-slate-800 truncate">{tx.title}</p>
                    <p className="text-xs font-semibold text-slate-400">
                      {formatTime(tx.createdAt)} · by{' '}
                      <span className="text-slate-600">{tx.by}</span>
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <span
                    className={`font-display text-lg font-bold ${
                      isEarn ? 'text-emerald-600' : 'text-rose-500'
                    }`}
                  >
                    {isEarn ? '+' : '-'}
                    {currency}
                    {tx.amount.toFixed(2)}
                  </span>

                  {isConfirming ? (
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => {
                          onDelete(tx.id);
                          setConfirmId(null);
                        }}
                        className="rounded-lg bg-rose-500 px-2 py-1 text-[11px] font-bold text-white hover:bg-rose-600 cursor-pointer"
                      >
                        Undo
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmId(null)}
                        className="rounded-lg bg-slate-100 px-2 py-1 text-[11px] font-bold text-slate-600 hover:bg-slate-200 cursor-pointer"
                      >
                        Keep
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmId(tx.id)}
                      title="Undo / delete entry"
                      className="rounded-lg p-1.5 text-slate-300 hover:bg-slate-100 hover:text-rose-500 transition cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
};
