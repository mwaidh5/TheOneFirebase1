import React from 'react';
import { useT } from '../../i18n/I18nContext';
import { LegalBody, LegalContact, LegalLayout, LegalSection, LegalSectionView, useLegalVars } from './LegalLayout';

// Describes what the app actually collects — keep in step with the code
// (users/{uid} and its subcollections, chat, custom_requests, system_logs,
// analyzeFoodPhoto → Anthropic, food search → Open Food Facts).
const SECTIONS: LegalSection[] = [
  { title: 'store.privacy.s1_title', body: 'store.privacy.s1_body' },
  { title: 'store.privacy.s2_title', body: 'store.privacy.s2_body' },
  { title: 'store.privacy.s3_title', body: 'store.privacy.s3_body' },
  { title: 'store.privacy.s4_title', body: 'store.privacy.s4_body' },
  { title: 'store.privacy.s5_title', body: 'store.privacy.s5_body' },
  { title: 'store.privacy.s6_title', body: 'store.privacy.s6_body' },
  { title: 'store.privacy.s7_title', body: 'store.privacy.s7_body' },
  { title: 'store.privacy.s8_title', body: 'store.privacy.s8_body' },
  { title: 'store.privacy.s9_title', body: 'store.privacy.s9_body' },
  { title: 'store.privacy.s10_title', body: 'store.privacy.s10_body' },
  { title: 'store.privacy.s11_title', body: 'store.privacy.s11_body' },
  { title: 'store.privacy.s12_title', body: 'store.privacy.s12_body' },
  { title: 'store.privacy.s13_title', body: 'store.privacy.s13_body' },
  { title: 'store.privacy.s14_title', body: 'store.privacy.s14_body' },
];

const PrivacyPolicy: React.FC = () => {
  const { t } = useT();
  const vars = useLegalVars();
  return (
    <LegalLayout title={t('store.privacy.title')} intro={t('store.privacy.intro', vars)}>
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

export default PrivacyPolicy;
