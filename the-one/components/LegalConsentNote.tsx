import React from 'react';
import { Link } from 'react-router-dom';
import { useT } from '../i18n/I18nContext';

/** "By continuing you agree to the Terms of Use and Privacy Policy." with links. */
const LegalConsentNote: React.FC<{ className?: string }> = ({ className = '' }) => {
  const { t } = useT();
  return (
    <p className={`text-[11px] font-medium text-neutral-400 leading-relaxed text-center ${className}`}>
      {t('store.legal.agree_prefix')}
      <Link to="/terms" className="font-bold text-neutral-600 underline underline-offset-2 hover:text-black">{t('store.terms.title')}</Link>
      {t('store.legal.agree_and')}
      <Link to="/privacy" className="font-bold text-neutral-600 underline underline-offset-2 hover:text-black">{t('store.privacy.title')}</Link>
      {t('store.legal.agree_suffix')}
    </p>
  );
};

export default LegalConsentNote;
