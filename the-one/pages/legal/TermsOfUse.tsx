import React from 'react';
import { useT } from '../../i18n/I18nContext';
import { LegalBody, LegalContact, LegalLayout, LegalSection, LegalSectionView, useLegalVars } from './LegalLayout';

const SECTIONS: LegalSection[] = [
  { title: 'store.terms.s1_title', body: 'store.terms.s1_body' },
  { title: 'store.terms.s2_title', body: 'store.terms.s2_body' },
  { title: 'store.terms.s3_title', body: 'store.terms.s3_body' },
  { title: 'store.terms.s4_title', body: 'store.terms.s4_body' },
  { title: 'store.terms.s5_title', body: 'store.terms.s5_body' },
  { title: 'store.terms.s6_title', body: 'store.terms.s6_body' },
  { title: 'store.terms.s7_title', body: 'store.terms.s7_body' },
  { title: 'store.terms.s8_title', body: 'store.terms.s8_body' },
  { title: 'store.terms.s9_title', body: 'store.terms.s9_body' },
  { title: 'store.terms.s10_title', body: 'store.terms.s10_body' },
  { title: 'store.terms.s11_title', body: 'store.terms.s11_body' },
  { title: 'store.terms.s12_title', body: 'store.terms.s12_body' },
];

const TermsOfUse: React.FC = () => {
  const { t } = useT();
  const vars = useLegalVars();
  return (
    <LegalLayout title={t('store.terms.title')} intro={t('store.terms.intro', vars)}>
      {SECTIONS.map((s, i) => (
        <LegalSectionView key={s.title} n={i + 1} title={t(s.title, vars)}>
          <LegalBody text={t(s.body, vars)} />
        </LegalSectionView>
      ))}
      <LegalSectionView n={SECTIONS.length + 1} title={t('store.legal.contact_title')}>
        <LegalContact />
      </LegalSectionView>
    </LegalLayout>
  );
};

export default TermsOfUse;
