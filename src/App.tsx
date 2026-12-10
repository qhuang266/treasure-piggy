import { useEffect, useMemo, useState } from 'react';
import {
  Plus,
  ShoppingBag,
  Settings,
  Volume2,
  VolumeX,
  Cloud,
  Sparkles,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import type { User } from 'firebase/auth';
import {
  DEFAULT_SETTINGS,
  VAULT_ID,
  addVaultTransaction,
  deleteVaultTransaction,
  getParentRoleForEmail,
  isFirebaseConfigured,
  signInWithGoogle,
  signOutUser,
  subscribeAuth,
  subscribeVault,
  updateVaultSettings,
  type ParentRole,
} from './firebase';
import { getLevelForBalance, type TreasureLevel } from './levels';
import {
  playCoinSound,
  playLevelUpFanfare,
  playPiggyPop,
  playSpendSound,
} from './sounds';
import type { TransactionType, VaultData, VaultSettings } from './types';
import { PiggyHero } from './components/PiggyHero';
import { TransactionModal } from './components/TransactionModal';
import { LevelUpModal } from './components/LevelUpModal';
import { TransactionList } from './components/TransactionList';
import { TreasureMapModal } from './components/TreasureMapModal';
import { SettingsModal } from './components/SettingsModal';
import { SignInScreen } from './components/SignInScreen';

export function App() {
  const [authReady, setAuthReady] = useState(!isFirebaseConfigured);
  const [user, setUser] = useState<User | null>(null);

  const [vault, setVault] = useState<VaultData>({
    settings: DEFAULT_SETTINGS,
    transactions: [],
  });
  const [loading, setLoading] = useState(true);
  const [muted, setMuted] = useState(false);

  // UI modal states
  const [txModalType, setTxModalType] = useState<TransactionType | null>(null);
  const [levelUpModal, setLevelUpModal] = useState<TreasureLevel | null>(null);
  const [showTreasureMap, setShowTreasureMap] = useState(false);
  const [showSettings, setShowSettings] = useState(false);

  // Animation triggers
  const [coinDropTrigger, setCoinDropTrigger] = useState(0);
  const [shakeTrigger, setShakeTrigger] = useState(0);

  const parentRole: ParentRole | null = isFirebaseConfigured
    ? getParentRoleForEmail(user?.email)
    : 'Mom';

  useEffect(() => {
    if (
      typeof window !== 'undefined' &&
      window.location.search.includes('vault=')
    ) {
      window.history.replaceState({}, '', '/');
    }
  }, []);

  useEffect(() => {
    if (!isFirebaseConfigured) return;
    const unsub = subscribeAuth((nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
    });
    return unsub;
  }, []);

  useEffect(() => {
    if (isFirebaseConfigured && (!authReady || !user || !parentRole)) {
      if (authReady) {
        setLoading(false);
      }
      return;
    }

    setLoading(true);
    const unsub = subscribeVault(
      VAULT_ID,
      (data) => {
        setVault(data);
        setLoading(false);
      },
      () => {
        setLoading(false);
      }
    );
    return unsub;
  }, [authReady, user, parentRole]);

  const { balance, totalEarned, totalSpent } = useMemo(() => {
    let earned = 0;
    let spent = 0;
    for (const tx of vault.transactions) {
      if (tx.type === 'earn') earned += tx.amount;
      else spent += tx.amount;
    }
    return {
      balance: Math.max(0, Math.round((earned - spent) * 100) / 100),
      totalEarned: Math.round(earned * 100) / 100,
      totalSpent: Math.round(spent * 100) / 100,
    };
  }, [vault.transactions]);

  const handleAddTransaction = async (input: {
    type: TransactionType;
    amount: number;
    title: string;
    emoji: string;
    by: string;
  }) => {
    const oldLevel = getLevelForBalance(balance).current;
    const nextBalance =
      input.type === 'earn'
        ? Math.round((balance + input.amount) * 100) / 100
        : Math.max(0, Math.round((balance - input.amount) * 100) / 100);
    const newLevel = getLevelForBalance(nextBalance).current;

    const localResult = await addVaultTransaction(VAULT_ID, {
      ...input,
      createdAt: Date.now(),
    });
    if (localResult) {
      setVault(localResult);
    }

    if (input.type === 'earn') {
      setCoinDropTrigger((n) => n + 1);
      if (newLevel.level > oldLevel.level) {
        // Celebrate reaching a new level!
        playLevelUpFanfare(muted);
        setLevelUpModal(newLevel);
        if (newLevel.level > (vault.settings.highestLevelReached || 1)) {
          const updated = await updateVaultSettings(VAULT_ID, {
            highestLevelReached: newLevel.level,
          });
          if (updated) setVault(updated);
        }
      } else {
        playCoinSound(muted);
        // Small cheerful sparkle burst even on regular deposits
        confetti({
          particleCount: 28,
          spread: 55,
          origin: { y: 0.55 },
          colors: ['#FBBF24', '#34D399', '#F472B6'],
        });
      }
    } else {
      setShakeTrigger((n) => n + 1);
      playSpendSound(muted);
    }
  };

  const handleDeleteTransaction = async (id: string) => {
    const localResult = await deleteVaultTransaction(VAULT_ID, id);
    if (localResult) {
      setVault(localResult);
    }
  };

  const handleSaveSettings = async (updates: Partial<VaultSettings>) => {
    const localResult = await updateVaultSettings(VAULT_ID, updates);
    if (localResult) {
      setVault(localResult);
    }
  };

  if (!authReady) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-3 text-amber-700">
        <div className="text-5xl animate-bounce">🐷</div>
        <p className="font-display text-lg font-bold">Opening Treasure Piggy...</p>
      </div>
    );
  }

  if (isFirebaseConfigured && (!user || !parentRole)) {
    return (
      <SignInScreen
        unauthorizedEmail={user?.email ?? null}
        onSignIn={signInWithGoogle}
        onSignOut={signOutUser}
      />
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-3 text-amber-700">
        <div className="text-5xl animate-bounce">🐷</div>
        <p className="font-display text-lg font-bold">Opening Treasure Piggy...</p>
      </div>
    );
  }

  const activeRole: ParentRole = parentRole ?? 'Mom';

  const { kidName, currency } = vault.settings;

  return (
    <div className="min-h-screen pb-14">
      <div className="mx-auto max-w-xl px-4 pt-5 sm:pt-8 space-y-5">
        {/* Top Navigation Bar */}
        <header className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-400 to-orange-400 text-2xl shadow-md shadow-amber-200">
              🐷
            </div>
            <div>
              <h1 className="font-display text-xl font-bold text-slate-900 leading-none">
                Treasure Piggy
              </h1>
              <div className="mt-0.5 flex items-center gap-1 text-[11px] font-bold text-slate-500">
                {isFirebaseConfigured ? (
                  <>
                    <Cloud className="w-3 h-3 text-emerald-500" />
                    <span className="text-emerald-600">Live Family Sync</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-3 h-3 text-amber-500" />
                    <span>Local Preview Mode</span>
                  </>
                )}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1 rounded-2xl bg-white/90 px-3 py-2 text-xs font-extrabold text-amber-900 shadow-sm border border-amber-200/80">
              <span>{activeRole === 'Mom' ? '👩' : '👨'}</span>
              <span>{activeRole}</span>
            </span>
            <button
              type="button"
              onClick={() => setMuted((m) => !m)}
              title={muted ? 'Unmute sounds' : 'Mute sounds'}
              className="flex h-10 w-10 items-center justify-center rounded-2xl bg-white/90 text-slate-600 shadow-sm border border-slate-200/80 hover:bg-white hover:text-amber-600 transition cursor-pointer"
            >
              {muted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
            </button>
            <button
              type="button"
              onClick={() => setShowSettings(true)}
              title="Family Settings"
              className="flex h-10 w-10 items-center justify-center rounded-2xl bg-white/90 text-slate-600 shadow-sm border border-slate-200/80 hover:bg-white hover:text-amber-600 transition cursor-pointer"
            >
              <Settings className="w-5 h-5" />
            </button>
          </div>
        </header>

        {/* Piggy Bank & Balance Hero */}
        <PiggyHero
          kidName={kidName}
          currency={currency}
          balance={balance}
          coinDropTrigger={coinDropTrigger}
          shakeTrigger={shakeTrigger}
          onPiggyTap={() => playPiggyPop(muted)}
          onOpenTreasureMap={() => setShowTreasureMap(true)}
        />

        {/* Primary Action Buttons: Earn & Spend */}
        <div className="grid grid-cols-2 gap-3.5">
          <button
            type="button"
            onClick={() => setTxModalType('earn')}
            className="group flex flex-col items-center justify-center gap-1.5 rounded-3xl bg-gradient-to-br from-emerald-400 to-teal-500 p-5 text-white shadow-lg shadow-emerald-200/80 hover:brightness-105 active:scale-97 transition cursor-pointer"
          >
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/25 group-hover:scale-110 transition-transform">
              <Plus className="w-7 h-7 stroke-[3]" />
            </div>
            <span className="font-display text-lg sm:text-xl font-bold">
              Earn Money
            </span>
            <span className="text-xs font-bold text-emerald-50">
              Chores, allowance &amp; gifts
            </span>
          </button>

          <button
            type="button"
            onClick={() => setTxModalType('spend')}
            className="group flex flex-col items-center justify-center gap-1.5 rounded-3xl bg-gradient-to-br from-rose-400 to-orange-500 p-5 text-white shadow-lg shadow-rose-200/80 hover:brightness-105 active:scale-97 transition cursor-pointer"
          >
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/25 group-hover:scale-110 transition-transform">
              <ShoppingBag className="w-6 h-6 stroke-[2.5]" />
            </div>
            <span className="font-display text-lg sm:text-xl font-bold">
              Spend Money
            </span>
            <span className="text-xs font-bold text-rose-50">
              Toys, treats &amp; fun buys
            </span>
          </button>
        </div>

        {/* Mini Summary Strip */}
        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-2xl bg-white/85 px-4 py-3 border border-emerald-100 shadow-xs flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500">Total Earned</span>
            <span className="font-display text-base font-bold text-emerald-600">
              +{currency}
              {totalEarned.toFixed(2)}
            </span>
          </div>
          <div className="rounded-2xl bg-white/85 px-4 py-3 border border-rose-100 shadow-xs flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500">Total Spent</span>
            <span className="font-display text-base font-bold text-rose-500">
              -{currency}
              {totalSpent.toFixed(2)}
            </span>
          </div>
        </div>

        {/* Transaction History */}
        <TransactionList
          transactions={vault.transactions}
          currency={currency}
          onDelete={handleDeleteTransaction}
        />
      </div>

      {/* Modals */}
      {txModalType && (
        <TransactionModal
          type={txModalType}
          currency={currency}
          currentBalance={balance}
          parentRole={activeRole}
          onClose={() => setTxModalType(null)}
          onSubmit={handleAddTransaction}
        />
      )}

      {levelUpModal && (
        <LevelUpModal
          level={levelUpModal}
          kidName={kidName}
          onClose={() => setLevelUpModal(null)}
        />
      )}

      {showTreasureMap && (
        <TreasureMapModal
          balance={balance}
          currency={currency}
          onClose={() => setShowTreasureMap(false)}
        />
      )}

      {showSettings && (
        <SettingsModal
          settings={vault.settings}
          isCloudSynced={isFirebaseConfigured}
          parentRole={activeRole}
          userEmail={user?.email}
          onSignOut={async () => {
            setShowSettings(false);
            await signOutUser();
          }}
          onSave={handleSaveSettings}
          onClose={() => setShowSettings(false)}
        />
      )}
    </div>
  );
}

export default App;
