import React, { useState } from 'react';
import { AlertCircle, LogOut } from 'lucide-react';

interface SignInScreenProps {
  unauthorizedEmail?: string | null;
  onSignIn: () => Promise<void>;
  onSignOut: () => Promise<void>;
}

export const SignInScreen: React.FC<SignInScreenProps> = ({
  unauthorizedEmail,
  onSignIn,
  onSignOut,
}) => {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const handleGoogleSignIn = async () => {
    setError('');
    setBusy(true);
    try {
      if (unauthorizedEmail) {
        await onSignOut();
      }
      await onSignIn();
    } catch (err: unknown) {
      const code = (err as { code?: string })?.code;
      const message = (err as { message?: string })?.message;
      if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
        // User dismissed the popup cleanly
      } else if (
        code === 'auth/operation-not-allowed' ||
        code === 'auth/configuration-not-found'
      ) {
        setError(
          'Google Sign-In is not enabled yet in Firebase Console. Go to Firebase Console → Authentication → Sign-in method → enable Google and click Save.'
        );
      } else if (code === 'auth/unauthorized-domain') {
        setError(
          `This domain (${window.location.hostname}) is not authorized in Firebase Console → Authentication → Settings → Authorized domains.`
        );
      } else {
        setError(
          `Could not sign in (${code || message || 'unknown error'}). Please try again.`
        );
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="w-full max-w-md rounded-3xl bg-white p-7 sm:p-8 shadow-xl shadow-amber-200/50 border-2 border-amber-100 text-center animate-pop-in">
        <img
          src="/piggy-icon-180-v5.png"
          alt="Treasure Piggy"
          className="mx-auto mb-5 h-24 w-24 rounded-3xl shadow-md border-2 border-amber-100 object-cover"
        />

        {unauthorizedEmail ? (
          <>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
              Family Members Only
            </h1>
            <div className="mt-4 flex items-start gap-2 rounded-2xl bg-rose-50 border border-rose-200 px-3.5 py-3 text-left text-xs sm:text-sm font-bold text-rose-700">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-500" />
              <span>
                Signed in as <span className="underline">{unauthorizedEmail}</span>, which
                doesn&apos;t have access to this family piggy bank.
              </span>
            </div>
          </>
        ) : (
          <>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
              Treasure Piggy
            </h1>
            <p className="mt-2 text-sm font-semibold text-slate-500 leading-relaxed">
              Sign in with Mom or Dad&apos;s Google account to view and update the family
              piggy bank.
            </p>
          </>
        )}

        {error && (
          <div className="mt-4 flex items-start gap-2 rounded-2xl bg-rose-50 border border-rose-200 px-3.5 py-3 text-left text-xs sm:text-sm font-bold text-rose-700">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-500" />
            <span>{error}</span>
          </div>
        )}

        <div className="mt-6 space-y-3">
          <button
            type="button"
            onClick={handleGoogleSignIn}
            disabled={busy}
            className="w-full flex items-center justify-center gap-3 rounded-2xl border-2 border-slate-200 bg-white hover:bg-slate-50 py-3.5 px-4 font-display text-base font-bold text-slate-800 shadow-sm active:scale-98 disabled:opacity-60 transition cursor-pointer"
          >
            <svg viewBox="0 0 24 24" className="w-5 h-5 shrink-0" aria-hidden="true">
              <path
                fill="#4285F4"
                d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
              />
              <path
                fill="#34A853"
                d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
              />
              <path
                fill="#FBBC05"
                d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
              />
              <path
                fill="#EA4335"
                d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
              />
            </svg>
            <span>
              {busy
                ? 'Signing in...'
                : unauthorizedEmail
                  ? 'Sign in with a Different Google Account'
                  : 'Sign in with Google'}
            </span>
          </button>

          {unauthorizedEmail && (
            <button
              type="button"
              onClick={onSignOut}
              disabled={busy}
              className="inline-flex items-center justify-center gap-1.5 text-xs font-bold text-slate-400 hover:text-slate-600 py-1 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              Sign Out
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
