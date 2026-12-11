import React from 'react';
import { Link } from 'react-router-dom';
import { User } from '../../types';
import { useT } from '../../i18n/I18nContext';
import { LegalBody, LegalContact, LegalLayout, LegalSectionView, useLegalVars } from './LegalLayout';

interface DeleteAccountInfoProps {
  currentUser: User | null;
}

/**
 * Public "how to delete your account" page (Google Play asks for a URL).
 * Deletion itself happens in Settings → Account, in the app or on the website.
 */
const DeleteAccountInfo: React.FC<DeleteAccountInfoProps> = ({ currentUser }) => {
  const { t } = useT();
  const vars = { ...useLegalVars(), site: window.location.host || 'theonefirebase1-42441499-db7a8.web.app' };
  return (
    <LegalLayout title={t('store.delete.page_title')} intro={t('store.delete.page_intro', vars)}>
      <div>
        <Link
          to={currentUser ? '/profile/settings?tab=account' : '/login'}
          className="inline-flex items-center gap-2 px-6 py-3.5 bg-black text-white rounded-2xl text-xs font-black uppercase tracking-widest rtl:tracking-normal"
        >
          <span className="material-symbols-outlined text-[18px]">{currentUser ? 'person_remove' : 'login'}</span>
          {currentUser ? t('store.delete.page_go') : t('store.delete.page_signin')}
        </Link>
      </div>
      <LegalSectionView n={1} title={t('store.delete.steps_title')}>
        <LegalBody text={t('store.delete.steps_body', vars)} />
      </LegalSectionView>
      <LegalSectionView n={2} title={t('store.delete.what_title')}>
        <LegalBody text={t('store.delete.what_body', vars)} />
      </LegalSectionView>
      <LegalSectionView n={3} title={t('store.delete.kept_title')}>
        <LegalBody text={t('store.delete.kept_body', vars)} />
      </LegalSectionView>
      <LegalSectionView n={4} title={t('store.delete.help_title')}>
        <LegalBody text={t('store.delete.help_body', vars)} />
        <LegalContact />
      </LegalSectionView>
    </LegalLayout>
  );
};

export default DeleteAccountInfo;
