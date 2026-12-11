import React from 'react';
import {
  GoogleAuthProvider,
  OAuthProvider,
  signInWithCredential,
  signInWithPopup,
  updateProfile,
  type User as FirebaseUser,
  type UserCredential,
} from 'firebase/auth';
import { Capacitor } from '@capacitor/core';
import { FirebaseAuthentication } from '@capacitor-firebase/authentication';
import { auth } from '../firebase';
import { useT } from '../i18n/I18nContext';
import type { TranslationKey } from '../i18n/translations';

interface SocialSignInProps {
  disabled?: boolean;
  /** Called with true while a provider sheet / popup is in progress. */
  onBusy: (busy: boolean) => void;
  /** Called with '' to clear, or a translated message. */
  onError: (message: string) => void;
  /**
   * Called once Firebase Auth (JS SDK) is signed in. `nameHint` carries the
   * name Apple shares only on the first sign-in.
   */
  onSignedIn: (user: FirebaseUser, nameHint?: string) => Promise<void>;
}

const codeOf = (err: unknown): string => (err as { code?: string })?.code ?? '';
const messageOf = (err: unknown): string => (err as { message?: string })?.message ?? '';

// Apple hands the user's name only once (first authorisation). The JS SDK
// does not copy it to displayName, but it is on the raw token response.
const appleNameFromPopup = (result: UserCredential): string | undefined => {
  const raw = (result as unknown as { _tokenResponse?: { fullName?: string; firstName?: string; lastName?: string } })._tokenResponse;
  if (!raw) return undefined;
  const name = raw.fullName || [raw.firstName, raw.lastName].filter(Boolean).join(' ');
  return name.trim() || undefined;
};

/** The Apple logo, drawn in the button's text colour (Apple's button guidelines). */
/** Set to true once Sign in with Apple for the web is configured in Firebase Auth (Services ID, key). */
const APPLE_ON_WEB = false;

const AppleLogo: React.FC = () => (
  <svg viewBox="0 0 814 1000" aria-hidden="true" className="w-[18px] h-[18px] -mt-0.5" fill="currentColor">
    <path d="M788.1 340.9c-5.8 4.5-108.2 62.2-108.2 190.5 0 148.4 130.3 200.9 134.2 202.2-.6 3.2-20.7 71.9-68.7 141.9-42.8 61.6-87.5 123.1-155.5 123.1s-85.5-39.5-164-39.5c-76.5 0-103.7 40.8-165.9 40.8s-105.6-57-155.5-127C46.7 790.7 0 663 0 541.8c0-194.4 126.4-297.5 250.8-297.5 66.1 0 121.2 43.4 162.7 43.4 39.5 0 101.1-46 176.3-46 28.5 0 130.9 2.6 198.3 99.2zm-234-181.5c31.1-36.9 53.1-88.1 53.1-139.3 0-7.1-.6-14.3-1.9-20.1-50.6 1.9-110.8 33.7-147.1 75.8-28.5 32.4-55.1 83.6-55.1 135.5 0 7.8 1.3 15.6 1.9 18.1 3.2.6 8.4 1.3 13.6 1.3 45.4 0 102.5-30.4 135.5-71.3z" />
  </svg>
);

/**
 * "Continue with Apple" + "Continue with Google". Sign in with Apple is
 * offered wherever Google is (App Store guideline 4.8).
 *  - iOS app: the native Apple sheet (plugin, skipNativeAuth) → credential →
 *    Firebase JS SDK, exactly like Google.
 *  - Web: Firebase popup.
 *  - Android app: hidden — the WebView can't run the popup flow, and the
 *    plugin's Android Apple flow signs in natively only.
 */
const SocialSignIn: React.FC<SocialSignInProps> = ({ disabled, onBusy, onError, onSignedIn }) => {
  const { t, lang } = useT();
  const platform = Capacitor.getPlatform();
  const isNative = Capacitor.isNativePlatform();
  // iOS app: native Apple sheet (needs only the Apple provider enabled in Firebase).
  // Website: the popup also needs an Apple Services ID + key configured in
  // Firebase Auth — flip APPLE_ON_WEB once that is done. Android: hidden (the
  // webview can't run the popup, and Play doesn't require it).
  const showApple = platform === 'ios' || (platform === 'web' && APPLE_ON_WEB);

  const handleGoogle = async () => {
    onError('');
    onBusy(true);
    if (isNative) {
      // Native app: the plugin returns the Google credential; the Firebase JS
      // SDK stays the single source of truth.
      try {
        const result = await FirebaseAuthentication.signInWithGoogle();
        const idToken = result.credential?.idToken;
        if (!idToken) throw new Error('No Google credential returned');
        const userCred = await signInWithCredential(auth, GoogleAuthProvider.credential(idToken));
        await onSignedIn(userCred.user);
      } catch (err) {
        console.error('Native Google sign-in error:', err);
        const msg = messageOf(err);
        onError(msg ? t('app.auth.google_error_detail', { msg }) : t('auth.google_failed'));
        onBusy(false);
      }
      return;
    }
    try {
      const result = await signInWithPopup(auth, new GoogleAuthProvider());
      await onSignedIn(result.user);
    } catch (err) {
      console.error('Google login error:', err);
      const code = codeOf(err);
      const key: TranslationKey =
        code === 'auth/unauthorized-domain' ? 'auth.google_unauthorized'
        : code === 'auth/popup-closed-by-user' ? 'auth.google_cancelled'
        : code === 'auth/network-request-failed' ? 'app.auth.err_network'
        : code === 'auth/account-exists-with-different-credential' ? 'store.auth.exists_other_method'
        : 'auth.google_failed';
      onError(t(key));
      onBusy(false);
    }
  };

  const handleApple = async () => {
    onError('');
    onBusy(true);
    try {
      if (platform === 'ios') {
        // The plugin creates the nonce, hashes it into the Apple request and
        // returns the raw value, which Firebase needs to verify the ID token.
        const result = await FirebaseAuthentication.signInWithApple({ skipNativeAuth: true });
        const idToken = result.credential?.idToken;
        const rawNonce = result.credential?.nonce;
        if (!idToken || !rawNonce) throw new Error('No Apple credential returned');
        const credential = new OAuthProvider('apple.com').credential({ idToken, rawNonce });
        const userCred = await signInWithCredential(auth, credential);
        const nameHint = result.user?.displayName?.trim() || undefined;
        if (nameHint && !userCred.user.displayName) {
          try { await updateProfile(userCred.user, { displayName: nameHint }); } catch { /* name is still saved in Firestore */ }
        }
        await onSignedIn(userCred.user, nameHint);
      } else {
        const provider = new OAuthProvider('apple.com');
        provider.addScope('email');
        provider.addScope('name');
        provider.setCustomParameters({ locale: lang === 'ar' ? 'ar' : 'en' });
        const result = await signInWithPopup(auth, provider);
        await onSignedIn(result.user, appleNameFromPopup(result));
      }
    } catch (err) {
      console.error('Apple sign-in error:', err);
      const code = codeOf(err);
      const msg = messageOf(err);
      // Native sheet dismissed: ASAuthorizationError.canceled (1001).
      const cancelled = code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request'
        || /1001|cancel/i.test(msg);
      const key: TranslationKey =
        cancelled ? 'store.auth.apple_cancelled'
        : code === 'auth/network-request-failed' ? 'app.auth.err_network'
        : code === 'auth/account-exists-with-different-credential' ? 'store.auth.exists_other_method'
        : 'store.auth.apple_failed';
      onError(t(key));
      onBusy(false);
    }
  };

  return (
    <div className="space-y-3">
      {showApple && (
        <button
          type="button"
          onClick={handleApple}
          disabled={disabled}
          className="w-full py-4 bg-black text-white rounded-2xl font-semibold text-[15px] hover:bg-neutral-800 transition flex items-center justify-center gap-2.5 disabled:opacity-50"
        >
          <AppleLogo />
          {t('store.auth.continue_apple')}
        </button>
      )}
      <button
        type="button"
        onClick={handleGoogle}
        disabled={disabled}
        className="w-full py-4 bg-white border border-neutral-200 text-black rounded-2xl font-semibold text-[15px] hover:bg-neutral-50 transition flex items-center justify-center gap-2.5 disabled:opacity-50"
      >
        <img src="/google.svg" alt="" className="w-5 h-5" />
        {t('store.auth.continue_google')}
      </button>
    </div>
  );
};

export default SocialSignIn;
