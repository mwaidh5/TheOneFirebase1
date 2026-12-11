import React from 'react';
import { Link } from 'react-router-dom';
import { useT } from '../../i18n/I18nContext';
import type { TranslationKey } from '../../i18n/translations';
import { LEGAL, SUPPORT_CHAT_PATH } from '../../utils/legal';

export interface LegalSection {
  title: TranslationKey;
  body: TranslationKey;
}

/** Values every legal text may use: {operator}, {country}. */
export const useLegalVars = (): Record<string, string> => {
  const { lang } = useT();
  return {
    operator: LEGAL.operator,
    country: lang === 'ar' ? LEGAL.countryAr : LEGAL.country,
  };
};

/**
 * Renders a translated body: blank lines split paragraphs, lines starting
 * with "• " become a bulleted list.
 */
export const LegalBody: React.FC<{ text: string }> = ({ text }) => (
  <>
    {text.split(/\n\s*\n/).map((block, i) => {
      const lines = block.split('\n').map((l) => l.trim()).filter(Boolean);
      if (lines.length > 0 && lines.every((l) => l.startsWith('• '))) {
        return (
          <ul key={i} className="list-disc ps-6 space-y-1.5">
            {lines.map((l, j) => <li key={j}>{l.slice(2)}</li>)}
          </ul>
        );
      }
      return <p key={i}>{lines.join(' ')}</p>;
    })}
  </>
);

/** How to reach the operator: the contact email if set, otherwise the in-app support chat. */
export const LegalContact: React.FC = () => {
  const { t } = useT();
  if (LEGAL.contactEmail) {
    return (
      <p>
        {t('store.legal.contact_email')}{' '}
        <a href={`mailto:${LEGAL.contactEmail}`} dir="ltr" className="font-bold text-black underline underline-offset-2">{LEGAL.contactEmail}</a>
      </p>
    );
  }
  return (
    <p>
      {t('store.legal.contact_chat')}{' '}
      <Link to={SUPPORT_CHAT_PATH} className="font-bold text-black underline underline-offset-2">{t('store.legal.contact_chat_link')}</Link>
      {t('store.legal.contact_chat_after')}
    </p>
  );
};

interface LegalLayoutProps {
  title: string;
  intro?: string;
  children: React.ReactNode;
}

/** Readable long-form page: narrow column, comfortable line height, both directions. */
export const LegalLayout: React.FC<LegalLayoutProps> = ({ title, intro, children }) => {
  const { t, lang } = useT();
  const updated = new Date(`${LEGAL.updated}T12:00:00Z`).toLocaleDateString(
    lang === 'ar' ? 'ar-u-nu-latn' : 'en-GB',
    { day: 'numeric', month: 'long', year: 'numeric' },
  );
  return (
    <div className="w-full bg-white">
      <article className="max-w-3xl mx-auto px-5 md:px-6 py-10 md:py-16 text-start">
        <header className="space-y-3 pb-8 mb-8 border-b border-neutral-100">
          <h1 className="text-3xl md:text-5xl font-black font-display tracking-tight text-black">{title}</h1>
          <p className="text-xs font-bold text-neutral-400">{t('store.legal.updated', { date: updated })}</p>
          {intro && <p className="text-base text-neutral-600 leading-relaxed">{intro}</p>}
        </header>
        <div className="space-y-10 text-[15px] leading-7 text-neutral-700">{children}</div>
        <nav className="mt-14 pt-6 border-t border-neutral-100 flex flex-wrap gap-x-6 gap-y-2 text-sm font-bold text-neutral-500">
          <Link to="/privacy" className="hover:text-black">{t('store.privacy.title')}</Link>
          <Link to="/terms" className="hover:text-black">{t('store.terms.title')}</Link>
          <Link to="/delete-account" className="hover:text-black">{t('store.delete.title')}</Link>
        </nav>
      </article>
    </div>
  );
};

/** One numbered section: heading + body (and optional extra content). */
export const LegalSectionView: React.FC<{ n: number; title: string; children: React.ReactNode }> = ({ n, title, children }) => (
  <section className="space-y-3">
    <h2 className="text-lg md:text-xl font-black text-black">
      <span className="text-neutral-300 me-2" dir="ltr">{n}.</span>{title}
    </h2>
    <div className="space-y-3">{children}</div>
  </section>
);
