// Buy box used inside the iOS / Android app: store price, buy button, and the
// states around a store purchase. The browser keeps the web checkout instead.
import React, { useCallback, useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import type { User } from '../types';
import { useT } from '../i18n/I18nContext';
import type { TranslationKey } from '../i18n/translations';
import {
  BuyOutcome,
  ProductLookup,
  PurchaseErrorReason,
  buyWithStore,
  enrollFree,
  fetchStoreProduct,
  purchaseMode,
  restoreStorePurchases,
  storePlatform,
} from '../utils/purchases';

const ERROR_KEYS: Record<PurchaseErrorReason, TranslationKey> = {
  'offline': 'iap.err_offline',
  'not-available': 'iap.err_not_available',
  'billing-unavailable': 'iap.err_billing',
  'other-account': 'iap.err_other_account',
  'verify-failed': 'iap.err_verify',
  'sign-in': 'iap.err_sign_in',
  'unknown': 'iap.err_unknown',
};

type Tone = 'ok' | 'info' | 'error';
interface Note { tone: Tone; key: TranslationKey; vars?: Record<string, string | number> }

const NOTE_CLASS: Record<Tone, string> = {
  ok: 'bg-green-50 text-green-700 border-green-100',
  info: 'bg-neutral-50 text-neutral-600 border-neutral-100',
  error: 'bg-red-50 text-red-600 border-red-100',
};

const NoteBox: React.FC<{ note: Note }> = ({ note }) => {
  const { t } = useT();
  return (
    <p role="status" className={`text-xs font-bold leading-relaxed rounded-2xl border px-4 py-3 text-start ${NOTE_CLASS[note.tone]}`}>
      {t(note.key, note.vars)}
    </p>
  );
};

/** "Restore purchases" (required by the App Store for non-consumables). */
export const RestorePurchasesButton: React.FC<{ currentUser: User | null | undefined; className?: string }> = ({ currentUser, className }) => {
  const { t } = useT();
  const [busy, setBusy] = useState(false);
  const [notes, setNotes] = useState<Note[]>([]);
  if (purchaseMode() !== 'store' || !currentUser) return null;

  const restore = async () => {
    setBusy(true);
    setNotes([]);
    const r = await restoreStorePurchases(currentUser.id);
    const out: Note[] = [];
    if (r.error) out.push({ tone: 'error', key: ERROR_KEYS[r.error] });
    else {
      if (r.restored > 0) out.push({ tone: 'ok', key: 'iap.restore_done', vars: { n: r.restored } });
      if (r.otherAccount > 0) out.push({ tone: 'error', key: 'iap.restore_other_account', vars: { n: r.otherAccount } });
      if (r.failed > 0) out.push({ tone: 'error', key: 'iap.restore_failed' });
      if (out.length === 0) out.push({ tone: 'info', key: 'iap.restore_none' });
    }
    setNotes(out);
    setBusy(false);
  };

  return (
    <div className={`space-y-2 ${className ?? ''}`}>
      <button
        type="button"
        onClick={restore}
        disabled={busy}
        className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest rtl:tracking-normal text-neutral-500 hover:text-black transition disabled:opacity-50"
      >
        <span className={`material-symbols-outlined text-base ${busy ? 'animate-spin' : ''}`}>{busy ? 'progress_activity' : 'restore'}</span>
        {busy ? t('iap.restoring') : t('iap.restore')}
      </button>
      {notes.map((n, i) => <NoteBox key={i} note={n} />)}
    </div>
  );
};

interface StoreBuyPanelProps {
  /** Course id, or `custom-<disciplineId>` for a custom program. */
  courseId: string;
  /** Store product id, or null when the course has none (not sold in the app). */
  productId: string | null;
  /** Free course: enrolled by the server, no store purchase. */
  isFree?: boolean;
  currentUser: User | null | undefined;
  onSuccess: (result: { enrolledId: string; isCustom: boolean }) => void;
}

type Phase = 'idle' | 'buying' | 'verifying' | 'done';

export const StoreBuyPanel: React.FC<StoreBuyPanelProps> = ({ courseId, productId, isFree = false, currentUser, onSuccess }) => {
  const { t } = useT();
  const navigate = useNavigate();
  const location = useLocation();
  const mode = purchaseMode();
  const [lookup, setLookup] = useState<ProductLookup | 'loading'>('loading');
  const [phase, setPhase] = useState<Phase>('idle');
  const [note, setNote] = useState<Note | null>(null);

  const load = useCallback(async () => {
    if (mode !== 'store' || !productId || isFree) return;
    setLookup('loading');
    setLookup(await fetchStoreProduct(productId));
  }, [mode, productId, isFree]);

  useEffect(() => { void load(); }, [load]);

  if (mode === 'web') return null;

  if (mode === 'needs-update') {
    return (
      <div className="rounded-[2rem] border border-amber-200 bg-amber-50 p-6 space-y-2 text-start">
        <p className="flex items-center gap-2 text-sm font-black uppercase tracking-tight text-amber-800">
          <span className="material-symbols-outlined text-lg">system_update</span>
          {t('iap.update_title')}
        </p>
        <p className="text-xs font-medium text-amber-700 leading-relaxed">{t('iap.update_body')}</p>
      </div>
    );
  }

  const notAvailable = !isFree && (!productId || (lookup !== 'loading' && lookup.kind === 'missing'));
  if (notAvailable) {
    return (
      <div className="rounded-[2rem] border border-neutral-100 bg-neutral-50 p-6 space-y-2 text-start">
        <p className="flex items-center gap-2 text-sm font-black uppercase tracking-tight text-neutral-500">
          <span className="material-symbols-outlined text-lg">storefront</span>
          {t('iap.not_available')}
        </p>
        <p className="text-xs font-medium text-neutral-400 leading-relaxed">{t('iap.not_available_sub')}</p>
      </div>
    );
  }

  const product = !isFree && lookup !== 'loading' && lookup.kind === 'found' ? lookup.product : null;
  const lookupFailed = !isFree && lookup !== 'loading' && (lookup.kind === 'offline' || lookup.kind === 'error');
  const busy = phase === 'buying' || phase === 'verifying';

  const handleOutcome = (outcome: BuyOutcome) => {
    if (outcome.kind === 'success') {
      setPhase('done');
      setNote({ tone: 'ok', key: outcome.isCustom ? 'iap.success_custom' : 'iap.success' });
      onSuccess({ enrolledId: outcome.enrolledId, isCustom: outcome.isCustom });
      return;
    }
    setPhase('idle');
    if (outcome.kind === 'cancelled') setNote({ tone: 'info', key: 'iap.cancelled' });
    else if (outcome.kind === 'pending') setNote({ tone: 'info', key: 'iap.pending' });
    else setNote({ tone: 'error', key: ERROR_KEYS[outcome.reason] });
  };

  const buy = async () => {
    if (!currentUser) {
      navigate(`/login?redirect=${encodeURIComponent(location.pathname + location.search)}`);
      return;
    }
    setNote(null);
    if (isFree) {
      setPhase('verifying');
      handleOutcome(await enrollFree(courseId));
      return;
    }
    if (!product) return;
    setPhase('buying');
    handleOutcome(await buyWithStore(courseId, product.id, currentUser.id, () => setPhase('verifying')));
  };

  const platform = storePlatform();
  const buttonLabel = !currentUser
    ? t('iap.sign_in_to_buy')
    : phase === 'buying'
      ? t('iap.purchasing')
      : phase === 'verifying'
        ? t('iap.verifying')
        : isFree
          ? t('iap.enroll_free')
          : product
            ? t('iap.buy', { price: product.priceString })
            : t('iap.loading_price');

  return (
    <div className="space-y-5">
      <div className="space-y-1 text-start">
        <p className="text-[10px] font-black text-neutral-400 uppercase tracking-widest rtl:tracking-normal ms-1">{t('iap.price')}</p>
        {isFree ? (
          <p className="text-5xl font-black text-black font-display tracking-tighter">{t('iap.free')}</p>
        ) : product ? (
          <p dir="ltr" className="text-5xl font-black text-black font-display tracking-tighter text-start rtl:text-end">{product.priceString}</p>
        ) : lookupFailed ? null : (
          <div className="h-12 w-40 rounded-xl bg-neutral-100 animate-pulse" aria-label={t('iap.loading_price')} />
        )}
        {!isFree && product && (
          <p className="text-[11px] font-bold text-neutral-400 ms-1">
            {t('iap.one_time')} · {platform === 'android' ? t('iap.paid_by_google') : t('iap.paid_by_apple')}
          </p>
        )}
      </div>

      {lookupFailed ? (
        <div className="space-y-3">
          <NoteBox note={{ tone: 'error', key: lookup !== 'loading' && lookup.kind === 'offline' ? 'iap.store_offline' : 'iap.store_error' }} />
          <button
            type="button"
            onClick={() => void load()}
            className="w-full py-4 bg-neutral-900 text-white rounded-[2rem] font-black uppercase tracking-[0.2em] rtl:tracking-normal text-xs hover:bg-black transition"
          >
            {t('iap.retry')}
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={buy}
          disabled={busy || phase === 'done' || (!isFree && !product && !!currentUser)}
          className="w-full py-6 bg-black text-white rounded-[2rem] font-black uppercase tracking-[0.2em] rtl:tracking-normal text-xs hover:bg-neutral-800 transition shadow-2xl flex items-center justify-center gap-3 disabled:opacity-60"
        >
          {busy && <span className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin" />}
          <span dir="auto">{buttonLabel}</span>
        </button>
      )}

      {note && <NoteBox note={note} />}

      {!isFree && <RestorePurchasesButton currentUser={currentUser} className="pt-1" />}
    </div>
  );
};

export default StoreBuyPanel;
