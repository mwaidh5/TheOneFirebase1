import React from 'react';
import { Course, User } from '../types';
import { useT } from '../i18n/I18nContext';
import PurchasesList from '../components/PurchasesList';

interface BillingHistoryProps {
  currentUser: User;
  courses: Course[];
}

const BillingHistory: React.FC<BillingHistoryProps> = ({ currentUser, courses }) => {
  const { t } = useT();
  return (
    <div className="max-w-2xl mx-auto px-4 py-6 md:px-6 md:py-12 text-start">
      <h1 className="text-3xl md:text-4xl font-black font-display uppercase tracking-tight text-black mb-2">{t('store.billing.title')}</h1>
      <p className="text-sm font-medium text-neutral-400 mb-6 md:mb-10">{t('store.billing.subtitle')}</p>
      <PurchasesList userId={currentUser.id} courses={courses} />
    </div>
  );
};

export default BillingHistory;
