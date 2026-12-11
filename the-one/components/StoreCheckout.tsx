// Checkout inside the iOS / Android app: the purchase goes through the App
// Store / Google Play (StoreBuyPanel). The web checkout is never shown here.
import React, { useEffect, useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '../firebase';
import type { Course, CustomDiscipline, User } from '../types';
import { useT } from '../i18n/I18nContext';
import { sportLabel } from '../pages/Courses';
import StoreBuyPanel from './StoreBuyPanel';
import { courseProductId, customProductId, isCustomCheckoutId } from '../utils/purchases';
import { useEnrollmentSync } from '../hooks/useEnrollmentSync';

interface StoreCheckoutProps {
  currentUser: User | null;
  onEnroll: (user: User) => void;
  courses?: Course[];
}

const StoreCheckout: React.FC<StoreCheckoutProps> = ({ currentUser, onEnroll, courses = [] }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const { t, lang } = useT();
  const courseId = new URLSearchParams(location.search).get('courseId') || '';
  const isCustom = isCustomCheckoutId(courseId);
  const course = isCustom ? undefined : courses.find(c => c.id === courseId);
  const [discipline, setDiscipline] = useState<Partial<CustomDiscipline> | null | 'loading'>(isCustom ? 'loading' : null);
  const [redirecting, setRedirecting] = useState(false);
  useEnrollmentSync(currentUser, onEnroll);

  useEffect(() => {
    if (!isCustom) return;
    const sportId = courseId.slice('custom-'.length);
    let alive = true;
    getDoc(doc(db, 'custom_disciplines', sportId))
      .then(snap => { if (alive) setDiscipline(snap.exists() ? { id: sportId, ...(snap.data() as Partial<CustomDiscipline>) } : { id: sportId }); })
      .catch(() => { if (alive) setDiscipline({ id: sportId }); });
    return () => { alive = false; };
  }, [courseId, isCustom]);

  if (!courseId) {
    return (
      <div className="min-h-[50vh] flex flex-col items-center justify-center space-y-4">
        <p className="text-xl font-bold">{t('checkout.no_course')}</p>
        <button onClick={() => navigate('/courses')} className="px-6 py-3 bg-black text-white rounded-xl uppercase font-bold text-xs">{t('checkout.browse_courses')}</button>
      </div>
    );
  }

  // Already owned (e.g. an old link): go to the course instead of buying again.
  if (course && currentUser?.enrolledCourseIds?.includes(course.id) && !redirecting) {
    return <Navigate to={`/courses/${course.id}`} replace />;
  }

  const loading = isCustom ? discipline === 'loading' : courses.length === 0;
  const sport = discipline && discipline !== 'loading' ? discipline : null;
  const title = isCustom
    ? (sport?.id && sportLabel(t, lang, sport.id) !== sport.id ? sportLabel(t, lang, sport.id) : sport?.name) || t('iap.custom_program')
    : course?.title || t('checkout.unknown_course');
  const productId = isCustom ? (sport ? customProductId(sport) : null) : courseProductId(course);

  const onSuccess = ({ enrolledId, isCustom: custom }: { enrolledId: string; isCustom: boolean }) => {
    setRedirecting(true);
    setTimeout(() => {
      if (custom) navigate(`/athlete/diagnostic/${enrolledId}`);
      else navigate('/profile/courses');
    }, 1800);
  };

  return (
    <div className="max-w-xl mx-auto px-6 py-12 text-start animate-in fade-in duration-500 min-h-[70vh] flex flex-col justify-center space-y-8">
      <h1 className="text-4xl font-black font-display uppercase tracking-tight text-black leading-none">{t('iap.checkout_title')}</h1>

      <div className="bg-white rounded-[2.5rem] p-8 border border-neutral-100 shadow-2xl space-y-8">
        <div className="flex items-center gap-5">
          <div className="w-20 h-20 rounded-2xl overflow-hidden shrink-0 bg-neutral-900 flex items-center justify-center shadow-lg">
            {course?.image ? (
              <img src={course.image} className="w-full h-full object-cover" alt="" />
            ) : (
              <span className="material-symbols-outlined text-3xl text-white">{sport?.icon || 'fitness_center'}</span>
            )}
          </div>
          <div className="min-w-0">
            {isCustom && <p className="text-[10px] font-black text-accent uppercase tracking-widest rtl:tracking-normal">{t('iap.custom_program')}</p>}
            <p className="font-black text-black uppercase text-lg tracking-tight leading-tight">{title}</p>
          </div>
        </div>

        {loading ? (
          <div className="flex justify-center py-6">
            <div className="w-8 h-8 border-2 border-black border-t-transparent rounded-full animate-spin" />
          </div>
        ) : (
          <StoreBuyPanel
            courseId={courseId}
            productId={productId}
            isFree={!isCustom && !!course && !(Number(course.price) > 0)}
            currentUser={currentUser}
            onSuccess={onSuccess}
          />
        )}
      </div>
    </div>
  );
};

export default StoreCheckout;
