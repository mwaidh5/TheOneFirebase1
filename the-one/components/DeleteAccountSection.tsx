import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getApp } from 'firebase/app';
import { getFunctions, httpsCallable } from 'firebase/functions';
import { signOut } from 'firebase/auth';
import { auth } from '../firebase';
import { User, UserRole } from '../types';
import { useT } from '../i18n/I18nContext';
import type { TranslationKey } from '../i18n/translations';

interface DeleteAccountSectionProps {
  currentUser: User;
  /** Clears the app's signed-in state (App.handleLogout). */
  onDeleted: () => void;
}

// Items listed in the confirmation, so people know exactly what goes.
const DELETED_ITEMS: TranslationKey[] = [
  'store.delete.item_profile',
  'store.delete.item_training',
  'store.delete.item_nutrition',
  'store.delete.item_messages',
  'store.delete.item_programs',
  'store.delete.item_login',
];

const isImpersonating = (): boolean =>
  sessionStorage.getItem('is_impersonating') === 'true' || !!localStorage.getItem('theone_original_admin');

/** Danger zone: permanently delete the signed-in account (server function deleteMyAccount). */
const DeleteAccountSection: React.FC<DeleteAccountSectionProps> = ({ currentUser, onDeleted }) => {
  const { t } = useT();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [typed, setTyped] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const confirmWord = t('store.delete.confirm_word');
  const matches = (() => {
    const v = typed.trim();
    return v === confirmWord || v.toUpperCase() === 'DELETE';
  })();
  const isStaff = currentUser.role !== UserRole.CLIENT;
  const blocked = isImpersonating();

  const close = () => {
    if (busy) return;
    setOpen(false);
    setTyped('');
    setError('');
  };

  const handleDelete = async () => {
    if (!matches || busy) return;
    setError('');
    // Never let an impersonating admin (or a stale session) delete the wrong account.
    if (blocked || !auth.currentUser || auth.currentUser.uid !== currentUser.id) {
      setError(t('store.delete.err_signin'));
      return;
    }
    setBusy(true);
    try {
      const call = httpsCallable<{ confirm: boolean }, { ok: boolean }>(
        getFunctions(getApp(), 'me-central1'), 'deleteMyAccount', { timeout: 300000 },
      );
      await call({ confirm: true });
      try { await signOut(auth); } catch { /* the Auth user is already gone */ }
      localStorage.removeItem(`user_devices_${currentUser.id}`);
      localStorage.removeItem(`mfa_enabled_${currentUser.id}`);
      sessionStorage.removeItem(`current_device_id_${currentUser.id}`);
      onDeleted();
      navigate('/', { replace: true });
      window.alert(t('store.delete.done'));
    } catch (err) {
      console.error('Account deletion failed:', err);
      const code = (err as { code?: string })?.code ?? '';
      setError(t(
        code.endsWith('unauthenticated') ? 'store.delete.err_signin'
        : code.endsWith('failed-precondition') ? 'store.delete.err_staff'
        : code.endsWith('unavailable') || code.endsWith('deadline-exceeded') ? 'app.auth.err_network'
        : 'store.delete.err_generic',
      ));
      setBusy(false);
    }
  };

  return (
    <div className="bg-white rounded-[2rem] border border-red-100 p-8 md:p-10 shadow-sm space-y-6">
      <div className="flex items-start gap-4">
        <span className="w-12 h-12 rounded-2xl bg-red-50 text-red-600 flex items-center justify-center shrink-0">
          <span className="material-symbols-outlined">person_remove</span>
        </span>
        <div className="space-y-1">
          <h2 className="text-xl font-black font-display uppercase text-black">{t('store.delete.title')}</h2>
          <p className="text-sm text-neutral-500 font-medium leading-relaxed">{t('store.delete.intro')}</p>
        </div>
      </div>

      {isStaff ? (
        <p className="text-sm font-medium text-neutral-500 bg-neutral-50 rounded-2xl p-4">{t('store.delete.err_staff')}</p>
      ) : (
        <button
          type="button"
          onClick={() => setOpen(true)}
          disabled={blocked}
          className="px-8 py-4 bg-red-600 text-white rounded-2xl font-black uppercase tracking-widest rtl:tracking-normal text-[11px] hover:bg-red-700 transition shadow-lg shadow-red-600/20 disabled:opacity-50"
        >
          {t('store.delete.button')}
        </button>
      )}

      {open && (
        <div className="fixed inset-0 z-[10000] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200" role="dialog" aria-modal="true" aria-labelledby="delete-account-title">
          <div className="bg-white w-full max-w-lg rounded-[2rem] shadow-2xl overflow-hidden text-start max-h-[90vh] flex flex-col">
            <div className="p-6 md:p-8 border-b border-neutral-100 flex items-start gap-4">
              <span className="w-11 h-11 rounded-xl bg-red-100 text-red-600 flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined">warning</span>
              </span>
              <div>
                <h3 id="delete-account-title" className="text-lg font-black font-display uppercase text-black">{t('store.delete.modal_title')}</h3>
                <p className="text-xs font-medium text-neutral-500 mt-1">{t('store.delete.modal_sub')}</p>
              </div>
            </div>

            <div className="p-6 md:p-8 space-y-5 overflow-y-auto">
              <ul className="space-y-2">
                {DELETED_ITEMS.map((key) => (
                  <li key={key} className="flex items-start gap-2 text-sm text-neutral-700">
                    <span className="material-symbols-outlined text-red-500 text-[18px] mt-0.5">close</span>
                    <span>{t(key)}</span>
                  </li>
                ))}
              </ul>
              <p className="text-xs text-neutral-500 leading-relaxed">{t('store.delete.subscriptions_note')}</p>
              <p className="text-xs text-neutral-500 leading-relaxed">{t('store.delete.records_note')}</p>

              <div className="space-y-2">
                <label htmlFor="delete-confirm" className="text-[11px] font-black text-neutral-500">
                  {t('store.delete.type_prompt', { word: confirmWord })}
                </label>
                <input
                  id="delete-confirm"
                  type="text"
                  value={typed}
                  onChange={(e) => setTyped(e.target.value)}
                  autoComplete="off"
                  autoCapitalize="characters"
                  className="w-full p-4 bg-neutral-50 rounded-2xl border border-neutral-200 outline-none focus:border-red-500 font-bold"
                  disabled={busy}
                />
              </div>

              {error && <p className="text-xs font-bold text-red-600">{error}</p>}
            </div>

            <div className="p-5 border-t border-neutral-100 bg-neutral-50 flex flex-col-reverse sm:flex-row gap-3 sm:justify-end">
              <button
                type="button"
                onClick={close}
                disabled={busy}
                className="px-6 py-3 rounded-xl text-[11px] font-black uppercase tracking-widest rtl:tracking-normal text-neutral-600 hover:text-black disabled:opacity-50"
              >
                {t('store.delete.cancel')}
              </button>
              <button
                type="button"
                onClick={handleDelete}
                disabled={!matches || busy}
                className="px-6 py-3 rounded-xl bg-red-600 text-white text-[11px] font-black uppercase tracking-widest rtl:tracking-normal hover:bg-red-700 transition disabled:opacity-40 flex items-center justify-center gap-2"
              >
                {busy && <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />}
                {busy ? t('store.delete.deleting') : t('store.delete.confirm_button')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DeleteAccountSection;
