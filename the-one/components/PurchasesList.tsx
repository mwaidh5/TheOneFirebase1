import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { collection, doc, onSnapshot, query, where } from 'firebase/firestore';
import { db } from '../firebase';
import { Course } from '../types';
import { useT } from '../i18n/I18nContext';

interface PurchasesListProps {
  userId: string;
  courses: Course[];
}

interface Row {
  id: string;
  title: string;
  image?: string;
  to: string;
}

/**
 * The programs this account owns — the real list (users/{uid}.enrolledCourseIds
 * plus the athlete's custom-program requests), never sample invoices. Payment
 * receipts live with Apple / Google, so none are shown here.
 */
const PurchasesList: React.FC<PurchasesListProps> = ({ userId, courses }) => {
  const { t } = useT();
  const [ownedIds, setOwnedIds] = useState<string[] | null>(null);
  const [customSports, setCustomSports] = useState<Record<string, string>>({});

  useEffect(() => {
    const unsub = onSnapshot(
      doc(db, 'users', userId),
      (snap) => {
        const ids = snap.exists() ? (snap.data().enrolledCourseIds as unknown) : [];
        setOwnedIds(Array.isArray(ids) ? ids.filter((v): v is string => typeof v === 'string') : []);
      },
      () => setOwnedIds([]),
    );
    return () => unsub();
  }, [userId]);

  useEffect(() => {
    const q = query(collection(db, 'custom_requests'), where('athleteId', '==', userId));
    const unsub = onSnapshot(
      q,
      (snap) => {
        const map: Record<string, string> = {};
        snap.docs.forEach((d) => { map[d.id] = String(d.data().sport ?? ''); });
        setCustomSports(map);
      },
      () => setCustomSports({}),
    );
    return () => unsub();
  }, [userId]);

  if (ownedIds === null) {
    return (
      <div className="py-12 flex justify-center">
        <div className="w-6 h-6 border-2 border-neutral-200 border-t-black rounded-full animate-spin" />
      </div>
    );
  }

  const rows: Row[] = [];
  const uniqueIds = ownedIds.filter((id, i) => ownedIds.indexOf(id) === i);
  for (const id of uniqueIds) {
    const course = courses.find((c) => c.id === id);
    if (course) {
      rows.push({ id, title: course.title, image: course.image, to: `/courses/${id}` });
    } else if (id in customSports) {
      rows.push({ id, title: t('store.billing.custom_program', { sport: customSports[id] }), to: `/athlete/diagnostic/${id}` });
    }
    // Ids that match neither (e.g. a program that was later removed) are skipped.
  }

  return (
    <div className="space-y-4">
      {rows.length === 0 ? (
        <div className="py-14 text-center bg-white rounded-2xl border border-neutral-100 space-y-3">
          <span className="material-symbols-outlined text-4xl text-neutral-200">receipt_long</span>
          <p className="text-sm font-black uppercase tracking-tight rtl:tracking-normal text-black">{t('store.billing.empty_title')}</p>
          <p className="text-xs font-medium text-neutral-400 max-w-xs mx-auto">{t('store.billing.empty_body')}</p>
          <Link to="/courses" className="inline-block mt-2 px-5 py-2.5 bg-black text-white rounded-xl text-[10px] font-black uppercase tracking-widest rtl:tracking-normal">
            {t('store.billing.browse')}
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {rows.map((r) => (
            <Link key={r.id} to={r.to} className="bg-white rounded-2xl border border-neutral-100 shadow-sm p-4 flex items-center gap-4 hover:border-black transition">
              {r.image ? (
                <img src={r.image} alt="" className="w-12 h-12 rounded-xl object-cover shrink-0" />
              ) : (
                <span className="w-12 h-12 rounded-xl bg-neutral-50 flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-neutral-400">fitness_center</span>
                </span>
              )}
              <div className="min-w-0 flex-1">
                <p className="text-sm font-black uppercase tracking-tight rtl:tracking-normal text-black truncate">{r.title}</p>
                <p className="text-[10px] font-bold text-green-600 uppercase tracking-widest rtl:tracking-normal mt-1">{t('store.billing.owned')}</p>
              </div>
              <span className="material-symbols-outlined text-neutral-300 rtl:rotate-180">chevron_right</span>
            </Link>
          ))}
        </div>
      )}
      <p className="text-[11px] font-medium text-neutral-400 leading-relaxed">{t('store.billing.receipts_note')}</p>
    </div>
  );
};

export default PurchasesList;
