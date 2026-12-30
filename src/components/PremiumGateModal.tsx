import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Crown,
  KeyRound,
  Loader2,
  ShieldAlert,
  ShieldCheck,
  X,
} from 'lucide-react';
import { getTranslator } from '../i18n/translations';
import { probeAdminBackend } from '../utils/adminBackend';
import type { Lang } from '../types';

interface Props {
  open: boolean;
  lang: Lang;
  isFirebaseAdmin?: boolean;
  firebaseUserEmail?: string | null;
  onConnectFirebaseAdmin?: () => Promise<void>;
  onEnterFirebaseAdmin?: () => void;
  onClose: () => void;
  onUnlocked: (gateToken: string) => void;
}

/**
 * Disguised Premium Subscription gate:
 * - On full-stack server hosts: two-step Token Tax Code + Subscription Verify Code via `/api/admin/*`.
 * - On static-only hosts (e.g., GitHub Pages where `/api/admin/*` is absent): uses verified Firebase
 *   Admin Google authentication (enforced server-side by Firestore security rules).
 */
export const PremiumGateModal: React.FC<Props> = ({
  open,
  lang,
  isFirebaseAdmin = false,
  firebaseUserEmail = null,
  onConnectFirebaseAdmin,
  onEnterFirebaseAdmin,
  onClose,
  onUnlocked,
}) => {
  const t = getTranslator(lang);
  const [backendMode, setBackendMode] = useState<'checking' | 'server' | 'firebase'>('checking');
  const [step, setStep] = useState<1 | 2>(1);
  const [taxCode, setTaxCode] = useState('');
  const [taxToken, setTaxToken] = useState('');
  const [subCode, setSubCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    setStep(1);
    setTaxCode('');
    setTaxToken('');
    setSubCode('');
    setError(null);
    setBackendMode('checking');
    void probeAdminBackend().then((result) => {
      if (!cancelled) {
        setBackendMode(result === 'available' ? 'server' : 'firebase');
      }
    });
    return () => {
      cancelled = true;
    };
  }, [open]);

  if (!open) return null;

  const handleFirebaseSignIn = async () => {
    if (!onConnectFirebaseAdmin) return;
    setError(null);
    setBusy(true);
    try {
      await onConnectFirebaseAdmin();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : lang === 'bn'
            ? 'Google অ্যাডমিন অ্যাকাউন্ট দিয়ে লগইন করা যায়নি।'
            : 'Could not sign in with Google admin account.'
      );
    } finally {
      setBusy(false);
    }
  };

  const handleVerifyTaxCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const trimmed = taxCode.trim();
    if (!trimmed) {
      setError(t('premiumTaxError'));
      return;
    }

    setBusy(true);
    try {
      const res = await fetch('/api/admin/verify-tax-code', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ taxCode: trimmed }),
      });
      const contentType = res.headers.get('content-type') || '';
      const isJson = contentType.includes('application/json');
      if (res.status === 404 || res.status === 405 || (res.ok && !isJson)) {
        setBackendMode('firebase');
        setError(null);
        return;
      }
      const data = isJson ? await res.json().catch(() => ({})) : {};
      if (!res.ok || !data?.taxToken) {
        if (res.status === 429) {
          setError(data?.error || t('premiumTaxError'));
        } else if (res.status === 401) {
          setError(t('premiumTaxError'));
        } else {
          setError(
            data?.error ||
              (lang === 'bn'
                ? 'সার্ভারে সমস্যা হয়েছে। কিছুক্ষণ পর আবার চেষ্টা করুন।'
                : 'Unable to verify right now. Please try again.')
          );
        }
        return;
      }
      setTaxToken(String(data.taxToken));
      setTaxCode('');
      setStep(2);
    } catch {
      setError(
        lang === 'bn'
          ? 'সার্ভারের সাথে সংযোগ করা যায়নি। আবার চেষ্টা করুন।'
          : 'Unable to verify right now. Please try again.'
      );
    } finally {
      setBusy(false);
    }
  };

  const handleVerifySubscriptionCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const trimmed = subCode.trim();
    if (!trimmed) {
      setError(t('premiumCodeError'));
      return;
    }

    setBusy(true);
    try {
      const res = await fetch('/api/admin/verify-gate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ taxToken, code: trimmed }),
      });
      const contentType = res.headers.get('content-type') || '';
      const isJson = contentType.includes('application/json');
      if (res.status === 404 || res.status === 405 || (res.ok && !isJson)) {
        setBackendMode('firebase');
        setError(null);
        return;
      }
      const data = isJson ? await res.json().catch(() => ({})) : {};
      if (!res.ok || !data?.gateToken) {
        if (res.status === 403 && data?.code === 'TAX_REQUIRED') {
          setStep(1);
          setTaxToken('');
          setSubCode('');
          setError(t('premiumTaxError'));
          return;
        }
        if (res.status === 429) {
          setError(data?.error || t('premiumCodeError'));
        } else if (res.status === 401) {
          setError(t('premiumCodeError'));
        } else {
          setError(
            data?.error ||
              (lang === 'bn'
                ? 'সার্ভারে সমস্যা হয়েছে। কিছুক্ষণ পর আবার চেষ্টা করুন।'
                : 'Unable to verify right now. Please try again.')
          );
        }
        return;
      }
      onUnlocked(String(data.gateToken));
    } catch {
      setError(
        lang === 'bn'
          ? 'সার্ভারের সাথে সংযোগ করা যায়নি। আবার চেষ্টা করুন।'
          : 'Unable to verify right now. Please try again.'
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[90] flex items-end sm:items-center justify-center bg-[#042318]/65 backdrop-blur-xs p-0 sm:p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="premium-gate-title"
    >
      <div
        className="animate-fp-enter w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl bg-white p-6 sm:p-7 shadow-2xl border border-amber-100"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mx-auto mb-3 h-1.5 w-10 rounded-full bg-slate-200 sm:hidden" />

        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500 text-white shadow-md shadow-amber-500/25">
              <Crown className="h-6 w-6" />
            </div>
            <div>
              <h2
                id="premium-gate-title"
                className="font-display text-xl font-extrabold text-[#0E2419] leading-tight"
              >
                {backendMode === 'firebase'
                  ? lang === 'bn'
                    ? 'অ্যাডমিন প্যানেল অ্যাক্সেস'
                    : 'Admin Panel Access'
                  : t('premiumSubTitle')}
              </h2>
              <p className="text-xs font-medium text-amber-700">
                {backendMode === 'firebase'
                  ? lang === 'bn'
                    ? 'ভেরিফায়েড Firebase অ্যাডমিন সাইন-ইন'
                    : 'Verified Firebase Admin Sign-In'
                  : step === 1
                    ? t('premiumStep1Badge')
                    : t('premiumStep2Badge')}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-500 hover:bg-slate-200 hover:text-slate-700 transition-colors cursor-pointer"
          >
            <X className="h-4.5 w-4.5" />
          </button>
        </div>

        {backendMode === 'checking' ? (
          <div className="py-10 flex items-center justify-center">
            <Loader2 className="h-6 w-6 animate-spin text-amber-500" />
          </div>
        ) : backendMode === 'firebase' ? (
          <div className="mt-5 space-y-4">
            {isFirebaseAdmin ? (
              <>
                <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-4 flex items-start gap-3">
                  <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0 mt-0.5" />
                  <div className="min-w-0">
                    <p className="text-sm font-extrabold text-emerald-900">
                      {lang === 'bn'
                        ? 'অ্যাডমিন অ্যাকাউন্ট ভেরিফায়েড!'
                        : 'Admin account verified'}
                    </p>
                    {firebaseUserEmail && (
                      <p className="text-xs font-mono text-emerald-700 truncate mt-0.5">
                        {firebaseUserEmail}
                      </p>
                    )}
                    <p className="text-xs text-emerald-800/85 mt-1 leading-relaxed">
                      {lang === 'bn'
                        ? 'সরাসরি অ্যাপ থেকেই সেটিংস, পেমেন্ট নাম্বার, টাস্ক, ডিপোজিট ও উইথড্র সবকিছু পরিবর্তন করতে পারবেন।'
                        : 'You can manage settings, payment numbers, tasks, deposits, and withdrawals directly from the app.'}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2.5 pt-1">
                  <button
                    type="button"
                    onClick={onClose}
                    className="flex-1 min-h-[46px] rounded-2xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-slate-600 hover:bg-slate-50 transition cursor-pointer"
                  >
                    {t('premiumCancel')}
                  </button>
                  <button
                    type="button"
                    onClick={() => onEnterFirebaseAdmin?.()}
                    className="flex-[1.7] min-h-[46px] inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 px-5 py-2.5 text-sm font-extrabold text-white shadow-md shadow-emerald-600/25 hover:from-emerald-700 hover:to-teal-700 active:scale-[0.99] transition cursor-pointer"
                  >
                    <ShieldCheck className="h-4.5 w-4.5" />
                    <span>{lang === 'bn' ? 'অ্যাডমিন প্যানেলে ঢুকুন' : 'Open Admin Panel'}</span>
                  </button>
                </div>
              </>
            ) : (
              <>
                <div className="rounded-2xl bg-amber-50 border border-amber-200 p-4 space-y-1.5">
                  <p className="text-xs sm:text-sm font-bold text-amber-950">
                    {firebaseUserEmail
                      ? lang === 'bn'
                        ? 'এই Google অ্যাকাউন্টটি অ্যাডমিন হিসেবে অনুমোদিত নয়।'
                        : 'This Google account does not have Admin permission.'
                      : lang === 'bn'
                        ? 'অ্যাডমিন প্যানেলে ঢুকতে আপনার অনুমোদিত Google অ্যাডমিন অ্যাকাউন্ট দিয়ে সাইন-ইন করুন।'
                        : 'Sign in with your authorized Admin Google account to open the Admin Panel.'}
                  </p>
                  {firebaseUserEmail && (
                    <p className="text-xs font-mono text-amber-800 truncate">
                      {firebaseUserEmail}
                    </p>
                  )}
                </div>

                {error && (
                  <div className="flex items-start gap-2 rounded-xl bg-red-50 border border-red-200 px-3.5 py-2.5 text-xs font-semibold text-red-700">
                    <ShieldAlert className="h-4 w-4 shrink-0 mt-0.5" />
                    <span>{error}</span>
                  </div>
                )}

                <div className="flex items-center gap-2.5 pt-1">
                  <button
                    type="button"
                    onClick={onClose}
                    disabled={busy}
                    className="flex-1 min-h-[46px] rounded-2xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-slate-600 hover:bg-slate-50 transition cursor-pointer disabled:opacity-60"
                  >
                    {t('premiumCancel')}
                  </button>
                  <button
                    type="button"
                    onClick={handleFirebaseSignIn}
                    disabled={busy || !onConnectFirebaseAdmin}
                    className="flex-[1.7] min-h-[46px] inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-amber-500 to-orange-500 px-5 py-2.5 text-sm font-extrabold text-white shadow-md shadow-amber-500/25 hover:from-amber-600 hover:to-orange-600 active:scale-[0.99] transition cursor-pointer disabled:opacity-60"
                  >
                    {busy ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <ShieldCheck className="h-4.5 w-4.5" />
                    )}
                    <span>
                      {lang === 'bn'
                        ? 'অ্যাডমিন Google সাইন-ইন'
                        : 'Sign in with Admin Google'}
                    </span>
                  </button>
                </div>
              </>
            )}
          </div>
        ) : (
          <>
            {/* Minimal 2-step indicator */}
            <div className="mt-4 flex items-center gap-2">
              <div
                className={`h-1.5 flex-1 rounded-full transition-colors ${
                  step >= 1 ? 'bg-amber-500' : 'bg-slate-200'
                }`}
              />
              <div
                className={`h-1.5 flex-1 rounded-full transition-colors ${
                  step >= 2 ? 'bg-emerald-500' : 'bg-slate-200'
                }`}
              />
            </div>

            {step === 1 ? (
              <form onSubmit={handleVerifyTaxCode} className="mt-4 space-y-3.5">
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  {t('premiumTaxPrompt')}
                </p>
                <div className="relative">
                  <ShieldCheck className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4.5 w-4.5 text-amber-500" />
                  <input
                    type="password"
                    autoFocus
                    autoComplete="off"
                    value={taxCode}
                    onChange={(e) => {
                      setTaxCode(e.target.value);
                      if (error) setError(null);
                    }}
                    placeholder={t('premiumTaxPlaceholder')}
                    maxLength={40}
                    className="w-full rounded-2xl border border-amber-200 bg-amber-50/40 pl-10 pr-4 py-3 text-sm font-bold text-[#0E2419] placeholder:text-slate-400 focus:border-amber-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-200"
                  />
                </div>

                {error && (
                  <div className="flex items-start gap-2 rounded-xl bg-red-50 border border-red-200 px-3.5 py-2.5 text-xs font-semibold text-red-700">
                    <ShieldAlert className="h-4 w-4 shrink-0 mt-0.5" />
                    <span>{error}</span>
                  </div>
                )}

                <div className="flex items-center gap-2.5 pt-1">
                  <button
                    type="button"
                    onClick={onClose}
                    disabled={busy}
                    className="flex-1 min-h-[46px] rounded-2xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-slate-600 hover:bg-slate-50 transition cursor-pointer disabled:opacity-60"
                  >
                    {t('premiumCancel')}
                  </button>
                  <button
                    type="submit"
                    disabled={busy || !taxCode.trim()}
                    className="flex-[1.6] min-h-[46px] inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-amber-500 to-orange-500 px-5 py-2.5 text-sm font-extrabold text-white shadow-md shadow-amber-500/25 hover:from-amber-600 hover:to-orange-600 active:scale-[0.99] transition cursor-pointer disabled:opacity-60"
                  >
                    {busy && <Loader2 className="h-4 w-4 animate-spin" />}
                    <span>{t('premiumTaxBtn')}</span>
                  </button>
                </div>
              </form>
            ) : (
              <form onSubmit={handleVerifySubscriptionCode} className="mt-4 space-y-3.5">
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  {t('premiumCodePrompt')}
                </p>
                <div className="relative">
                  <KeyRound className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4.5 w-4.5 text-emerald-600" />
                  <input
                    type="password"
                    autoFocus
                    autoComplete="off"
                    value={subCode}
                    onChange={(e) => {
                      setSubCode(e.target.value);
                      if (error) setError(null);
                    }}
                    placeholder={t('premiumCodePlaceholder')}
                    maxLength={40}
                    className="w-full rounded-2xl border border-emerald-200 bg-emerald-50/40 pl-10 pr-4 py-3 text-sm font-bold text-[#0E2419] placeholder:text-slate-400 focus:border-emerald-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-200"
                  />
                </div>

                {error && (
                  <div className="flex items-start gap-2 rounded-xl bg-red-50 border border-red-200 px-3.5 py-2.5 text-xs font-semibold text-red-700">
                    <ShieldAlert className="h-4 w-4 shrink-0 mt-0.5" />
                    <span>{error}</span>
                  </div>
                )}

                <div className="flex items-center gap-2.5 pt-1">
                  <button
                    type="button"
                    onClick={onClose}
                    disabled={busy}
                    className="flex-1 min-h-[46px] rounded-2xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-slate-600 hover:bg-slate-50 transition cursor-pointer disabled:opacity-60"
                  >
                    {t('premiumCancel')}
                  </button>
                  <button
                    type="submit"
                    disabled={busy || !subCode.trim()}
                    className="flex-[1.6] min-h-[46px] inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 px-5 py-2.5 text-sm font-extrabold text-white shadow-md shadow-emerald-600/25 hover:from-emerald-700 hover:to-teal-700 active:scale-[0.99] transition cursor-pointer disabled:opacity-60"
                  >
                    {busy && <Loader2 className="h-4 w-4 animate-spin" />}
                    <span>{t('premiumCodeBtn')}</span>
                  </button>
                </div>
              </form>
            )}
          </>
        )}
      </div>
    </div>
  );
};
