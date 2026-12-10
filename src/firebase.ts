import { initializeApp, getApps } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signInWithRedirect,
  getRedirectResult,
  signOut,
  onAuthStateChanged,
  browserLocalPersistence,
  setPersistence,
  type Auth,
  type User,
} from 'firebase/auth';
import {
  getFirestore,
  doc,
  collection,
  onSnapshot,
  setDoc,
  addDoc,
  deleteDoc,
  query,
  orderBy,
  type Firestore,
} from 'firebase/firestore';
import type { Transaction, VaultData, VaultSettings } from './types';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

export const isFirebaseConfigured = Boolean(
  firebaseConfig.apiKey && firebaseConfig.projectId && firebaseConfig.appId
);

let db: Firestore | null = null;
let auth: Auth | null = null;

if (isFirebaseConfigured) {
  const app = getApps().length ? getApps()[0] : initializeApp(firebaseConfig);
  db = getFirestore(app);
  auth = getAuth(app);
  setPersistence(auth, browserLocalPersistence).catch(() => {});
  getRedirectResult(auth).catch(() => {});
}

export const VAULT_ID = (import.meta.env.VITE_VAULT_ID || 'family').trim();
const MOM_EMAIL = (import.meta.env.VITE_MOM_EMAIL || '').trim().toLowerCase();
const DAD_EMAIL = (import.meta.env.VITE_DAD_EMAIL || '').trim().toLowerCase();

export type ParentRole = 'Mom' | 'Dad';

export function getParentRoleForEmail(
  email: string | null | undefined
): ParentRole | null {
  const normalized = email?.trim().toLowerCase();
  if (!normalized) return null;
  if (MOM_EMAIL && normalized === MOM_EMAIL) return 'Mom';
  if (DAD_EMAIL && normalized === DAD_EMAIL) return 'Dad';
  return null;
}

export function subscribeAuth(onChange: (user: User | null) => void): () => void {
  if (!auth) {
    onChange(null);
    return () => {};
  }
  return onAuthStateChanged(auth, onChange);
}

export async function signInWithGoogle(): Promise<void> {
  if (!auth) {
    throw new Error('Firebase Auth is not configured.');
  }
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: 'select_account' });
  try {
    await signInWithPopup(auth, provider);
  } catch (err: unknown) {
    const code = (err as { code?: string })?.code;
    if (
      code === 'auth/popup-blocked' ||
      code === 'auth/operation-not-supported-in-this-environment'
    ) {
      await signInWithRedirect(auth, provider);
      return;
    }
    throw err;
  }
}

export async function signOutUser(): Promise<void> {
  if (auth) {
    await signOut(auth);
  }
}

export const DEFAULT_SETTINGS: VaultSettings = {
  kidName: 'Little Saver',
  currency: '$',
  highestLevelReached: 1,
};

function localKey(vaultId: string) {
  return `treasure_piggy_vault_${vaultId}`;
}

function readLocalVault(vaultId: string): VaultData {
  try {
    const raw = localStorage.getItem(localKey(vaultId));
    if (raw) {
      const parsed = JSON.parse(raw) as VaultData;
      return {
        settings: { ...DEFAULT_SETTINGS, ...parsed.settings },
        transactions: Array.isArray(parsed.transactions) ? parsed.transactions : [],
      };
    }
  } catch {
    // ignore corrupted local storage
  }
  return { settings: { ...DEFAULT_SETTINGS }, transactions: [] };
}

function writeLocalVault(vaultId: string, data: VaultData) {
  localStorage.setItem(localKey(vaultId), JSON.stringify(data));
}

export function subscribeVault(
  vaultId: string,
  onChange: (data: VaultData) => void,
  onError?: (err: unknown) => void
): () => void {
  if (!db) {
    // Local preview fallback (works immediately without Firebase keys)
    onChange(readLocalVault(vaultId));
    const handleStorage = (e: StorageEvent) => {
      if (e.key === localKey(vaultId)) {
        onChange(readLocalVault(vaultId));
      }
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }

  let latestSettings: VaultSettings = { ...DEFAULT_SETTINGS };
  let latestTransactions: Transaction[] = [];

  const emit = () => {
    onChange({
      settings: latestSettings,
      transactions: latestTransactions,
    });
  };

  const vaultDocRef = doc(db, 'vaults', vaultId);
  const unsubSettings = onSnapshot(
    vaultDocRef,
    (snap) => {
      if (snap.exists()) {
        latestSettings = { ...DEFAULT_SETTINGS, ...(snap.data() as Partial<VaultSettings>) };
      } else {
        latestSettings = { ...DEFAULT_SETTINGS };
      }
      emit();
    },
    (err) => {
      onError?.(err);
    }
  );

  const txQuery = query(
    collection(db, 'vaults', vaultId, 'transactions'),
    orderBy('createdAt', 'desc')
  );
  const unsubTx = onSnapshot(
    txQuery,
    (snap) => {
      latestTransactions = snap.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<Transaction, 'id'>),
      }));
      emit();
    },
    (err) => {
      onError?.(err);
    }
  );

  return () => {
    unsubSettings();
    unsubTx();
  };
}

export async function addVaultTransaction(
  vaultId: string,
  tx: Omit<Transaction, 'id'>
): Promise<VaultData | null> {
  if (!db) {
    const current = readLocalVault(vaultId);
    const newTx: Transaction = {
      ...tx,
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    };
    const updated: VaultData = {
      ...current,
      transactions: [newTx, ...current.transactions],
    };
    writeLocalVault(vaultId, updated);
    return updated;
  }

  await addDoc(collection(db, 'vaults', vaultId, 'transactions'), tx);
  return null;
}

export async function deleteVaultTransaction(
  vaultId: string,
  txId: string
): Promise<VaultData | null> {
  if (!db) {
    const current = readLocalVault(vaultId);
    const updated: VaultData = {
      ...current,
      transactions: current.transactions.filter((t) => t.id !== txId),
    };
    writeLocalVault(vaultId, updated);
    return updated;
  }

  await deleteDoc(doc(db, 'vaults', vaultId, 'transactions', txId));
  return null;
}

export async function updateVaultSettings(
  vaultId: string,
  updates: Partial<VaultSettings>
): Promise<VaultData | null> {
  if (!db) {
    const current = readLocalVault(vaultId);
    const updated: VaultData = {
      ...current,
      settings: { ...current.settings, ...updates },
    };
    writeLocalVault(vaultId, updated);
    return updated;
  }

  await setDoc(doc(db, 'vaults', vaultId), updates, { merge: true });
  return null;
}
