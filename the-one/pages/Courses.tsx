
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Course, User } from '../types';
import LazyImage from '../components/LazyImage';
import { useT } from '../i18n/I18nContext';
import { isNativeApp } from '../utils/purchases';
import type { TranslationKey } from '../i18n/translations';

interface CoursesProps {
  courses: Course[];
  currentUser?: User | null;
}

// Sports available on the platform (mirrors the course builder's categories).
const SPORTS = ['CrossFit', 'Weightlifting', 'Body Building', 'Powerlifting', 'Strength & Conditioning', 'Muay Thai', 'General Fitness', 'Hyrox', 'Running'];

// Display-only Arabic names for sports. Keyed by the stored category name or the
// custom-discipline id, lower-cased with non-letters removed.
const SPORT_LABEL_KEYS: Record<string, TranslationKey> = {
  crossfit: 'app.courses.sport_crossfit',
  weightlifting: 'app.courses.sport_weightlifting',
  olympicweightlifting: 'app.courses.sport_olympic_weightlifting',
  bodybuilding: 'app.courses.sport_bodybuilding',
  powerlifting: 'app.courses.sport_powerlifting',
  strength: 'app.courses.sport_strength',
  strengthconditioning: 'app.courses.sport_strength',
  muaythai: 'app.courses.sport_muaythai',
  general: 'app.courses.sport_general',
  generalfitness: 'app.courses.sport_general',
  hyrox: 'app.courses.sport_hyrox',
  running: 'app.courses.sport_running',
};

/** Label to show for a stored sport/category value. English (and unknown values) show as stored. */
export const sportLabel = (t: (key: TranslationKey) => string, lang: string, sport: string): string => {
  if (lang !== 'ar' || !sport) return sport;
  const key = SPORT_LABEL_KEYS[sport.toLowerCase().replace(/[^a-z]/g, '')];
  return key ? t(key) : sport;
};

const Courses: React.FC<CoursesProps> = ({ courses, currentUser }) => {
  const navigate = useNavigate();
  const { t, lang } = useT();
  const [isQuizOpen, setIsQuizOpen] = useState(false);
  const [quizStep, setQuizStep] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});

  // Search + filters
  const [searchQ, setSearchQ] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [selectedSports, setSelectedSports] = useState<Set<string>>(new Set());
  const [selectedLevels, setSelectedLevels] = useState<Set<string>>(new Set());
  const toggleIn = (set: Set<string>, v: string) => {
    const next = new Set(set);
    next.has(v) ? next.delete(v) : next.add(v);
    return next;
  };

  const visibleCourses = courses.filter(c => {
    const q = searchQ.trim().toLowerCase();
    const matchesQ = !q || c.title.toLowerCase().includes(q) || (c.description || '').toLowerCase().includes(q) || (c.category || '').toLowerCase().includes(q);
    const matchesSport = selectedSports.size === 0 || selectedSports.has(c.category);
    const matchesLevel = selectedLevels.size === 0 || selectedLevels.has(String(c.level));
    return matchesQ && matchesSport && matchesLevel;
  });
  const activeFilterCount = selectedSports.size + selectedLevels.size;

  const ownedCourseIds = currentUser?.enrolledCourseIds || [];

  const quizQuestions = [
    {
      id: 'goal',
      question: t('courses.quiz_q_goal'),
      options: [
        { label: t('courses.quiz_goal_endurance'), value: 'Endurance', icon: 'speed' },
        { label: t('courses.quiz_goal_weightlifting'), value: 'Weightlifting', icon: 'fitness_center' },
        { label: t('courses.quiz_goal_gymnastics'), value: 'Gymnastics', icon: 'sports_gymnastics' },
        { label: t('courses.quiz_goal_general'), value: 'All', icon: 'reorder' }
      ]
    },
    {
      id: 'level',
      question: t('courses.quiz_q_level'),
      options: [
        { label: t('courses.quiz_level_beginner'), value: 'Beginner', icon: 'child_care' },
        { label: t('courses.quiz_level_intermediate'), value: 'Intermediate', icon: 'bolt' },
        { label: t('courses.quiz_level_elite'), value: 'Elite', icon: 'trophy' }
      ]
    }
  ];

  const handleAnswer = (value: string) => {
    const newAnswers = { ...answers, [quizQuestions[quizStep].id]: value };
    setAnswers(newAnswers);
    if (quizStep < quizQuestions.length - 1) {
      setQuizStep(quizStep + 1);
    } else {
      setQuizStep(quizQuestions.length); // Final step (results)
    }
  };

  const getRecommendation = () => {
    // Basic logic to find a match or return default
    const recommended = courses.find(c => 
      c.category === answers.goal || c.level.includes(answers.level as any)
    ) || courses[0];
    return recommended;
  };

  const resetQuiz = () => {
    setIsQuizOpen(false);
    setQuizStep(0);
    setAnswers({});
  };

  return (
    <div className="max-w-7xl mx-auto px-6 py-12 flex flex-col lg:flex-row gap-12 text-start">
      {/* Sidebar Filters — hidden on mobile until the Filters button is pressed */}
      <aside className={`w-full lg:w-72 shrink-0 ${showFilters ? 'block' : 'hidden'} lg:block`}>
        <div className="lg:sticky lg:top-28 space-y-8">
          <div className="bg-white p-6 md:p-8 rounded-[2.5rem] border border-neutral-100 shadow-sm">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-black text-xs font-black uppercase tracking-[0.2em] rtl:tracking-normal">{t('courses.refine_search')}</h3>
              <button
                onClick={() => setShowFilters(false)}
                aria-label={t('app.courses.close_filters')}
                className="lg:hidden w-8 h-8 rounded-xl bg-neutral-50 text-neutral-400 flex items-center justify-center hover:bg-black hover:text-white transition"
              >
                <span className="material-symbols-outlined text-[18px]">close</span>
              </button>
            </div>
            <div className="flex flex-col gap-7">
              <div>
                <p className="text-black text-[10px] font-black uppercase tracking-widest rtl:tracking-normal mb-3 opacity-40">{t('courses.skill_level')}</p>
                <div className="flex flex-col gap-3">
                  {(['Beginner', 'Intermediate', 'Elite'] as const).map((levelVal, i) => {
                    const label = [t('courses.level_beginner'), t('courses.level_intermediate'), t('courses.level_elite')][i];
                    const checked = selectedLevels.has(levelVal);
                    return (
                      <label key={levelVal} className="flex items-center gap-4 cursor-pointer group">
                        <div className="relative flex items-center justify-center">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => setSelectedLevels(prev => toggleIn(prev, levelVal))}
                            className="peer h-5 w-5 rounded-lg border-neutral-200 text-black focus:ring-black cursor-pointer appearance-none border checked:bg-black transition"
                          />
                          <span className="material-symbols-outlined absolute text-[14px] text-white opacity-0 peer-checked:opacity-100 transition-opacity">check</span>
                        </div>
                        <span className="text-neutral-400 group-hover:text-black text-sm font-bold uppercase tracking-tight transition-colors">{label}</span>
                      </label>
                    );
                  })}
                </div>
              </div>

              <div>
                <p className="text-black text-[10px] font-black uppercase tracking-widest rtl:tracking-normal mb-3 opacity-40">{t('courses.sport')}</p>
                <div className="flex flex-wrap gap-2">
                  {SPORTS.map(sport => {
                    const on = selectedSports.has(sport);
                    return (
                      <button
                        key={sport}
                        onClick={() => setSelectedSports(prev => toggleIn(prev, sport))}
                        className={`px-3 py-2 rounded-xl text-[10px] font-black uppercase tracking-wide rtl:tracking-normal border transition ${on ? 'bg-black text-white border-black shadow' : 'bg-neutral-50 text-neutral-500 border-neutral-100 hover:border-black'}`}
                      >
                        {sportLabel(t, lang, sport)}
                      </button>
                    );
                  })}
                </div>
              </div>

              {activeFilterCount > 0 && (
                <button
                  onClick={() => { setSelectedSports(new Set()); setSelectedLevels(new Set()); }}
                  className="text-[10px] font-black uppercase tracking-widest rtl:tracking-normal text-red-500 self-start"
                >
                  {t('courses.clear_filters')} ({activeFilterCount})
                </button>
              )}
            </div>
          </div>

          <div 
            onClick={() => setIsQuizOpen(true)}
            className="bg-black rounded-[2.5rem] p-8 text-white relative overflow-hidden shadow-xl group cursor-pointer active:scale-[0.98] transition"
          >
             <div className="relative z-10 space-y-4">
               <h4 className="text-xl font-black font-display uppercase tracking-tight">{t('courses.need_help_choosing')}</h4>
               <p className="text-white/60 text-xs font-medium leading-relaxed">{t('courses.quiz_desc')}</p>
               <button className="text-[10px] font-black uppercase tracking-widest rtl:tracking-normal text-accent flex items-center gap-2 group-hover:translate-x-1 rtl:group-hover:-translate-x-1 transition-transform">
                  {t('courses.start_quiz')} <span className="material-symbols-outlined text-[16px] rtl:-scale-x-100">arrow_forward</span>
               </button>
             </div>
             <span className="material-symbols-outlined text-[100px] absolute -bottom-6 -end-6 text-white/5 group-hover:rotate-12 transition-transform duration-700">quiz</span>
          </div>
        </div>
      </aside>

      <main className="flex-1 space-y-8 md:space-y-12">
        <div className="space-y-4">
          <div>
            <h2 className="text-3xl md:text-4xl font-black text-black font-display tracking-tight uppercase">{t('courses.training_tracks')}</h2>
            <p className="text-neutral-400 text-sm font-medium mt-2 uppercase tracking-widest rtl:tracking-normal">{t('courses.showing_count', { n: visibleCourses.length })}</p>
          </div>

          {/* Search + filter toggle */}
          <div className="flex gap-2">
            <div className="flex-1 flex items-center gap-2 bg-white border border-neutral-200 rounded-2xl px-4 focus-within:border-black transition-colors">
              <span className="material-symbols-outlined text-neutral-400 text-[20px]">search</span>
              <input
                type="search"
                value={searchQ}
                onChange={(e) => setSearchQ(e.target.value)}
                placeholder={t('courses.search_placeholder')}
                className="w-full bg-transparent outline-none py-3.5 text-sm font-medium"
              />
              {searchQ && (
                <button onClick={() => setSearchQ('')} className="text-neutral-300 hover:text-black"><span className="material-symbols-outlined text-[18px]">close</span></button>
              )}
            </div>
            <button
              onClick={() => setShowFilters(s => !s)}
              aria-label={t('app.courses.filters')}
              className={`lg:hidden shrink-0 flex items-center gap-1.5 px-4 rounded-2xl border text-[11px] font-black uppercase tracking-widest rtl:tracking-normal transition ${showFilters || activeFilterCount > 0 ? 'bg-black text-white border-black' : 'bg-white text-neutral-500 border-neutral-200'}`}
            >
              <span className="material-symbols-outlined text-[18px]">tune</span>
              {activeFilterCount > 0 && <span className="bg-accent text-white rounded-full w-5 h-5 flex items-center justify-center text-[10px]">{activeFilterCount}</span>}
            </button>
          </div>
        </div>

        {visibleCourses.length === 0 && (
          <div className="py-16 text-center bg-white rounded-3xl border border-neutral-100">
            <span className="material-symbols-outlined text-4xl text-neutral-200">search_off</span>
            <p className="text-neutral-300 font-black uppercase tracking-[0.2em] rtl:tracking-normal text-xs mt-2">{t('courses.no_results')}</p>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
          {visibleCourses.map(course => {
            const isOwned = ownedCourseIds.includes(course.id);
            return (
              <Link key={course.id} to={`/courses/${course.id}`} className="group bg-white rounded-[2.5rem] overflow-hidden border border-neutral-100 shadow-sm hover:shadow-2xl transition duration-500 flex flex-col">
                <div className="relative h-72 overflow-hidden shrink-0">
                  <LazyImage src={course.image} alt={course.title} className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-105" displayWidth={600} />
                  <div className="absolute top-6 start-6 flex gap-2">
                    <span className="bg-white/90 backdrop-blur-md text-black text-[10px] font-black px-4 py-2 rounded-full uppercase tracking-widest rtl:tracking-normal shadow-sm">{sportLabel(t, lang, course.category)}</span>
                    {isOwned && (
                      <span className="bg-green-500 text-white text-[10px] font-black px-4 py-2 rounded-full uppercase tracking-widest rtl:tracking-normal shadow-lg flex items-center gap-1">
                        <span className="material-symbols-outlined text-xs filled">verified</span> {t('courses.owned')}
                      </span>
                    )}
                  </div>
                </div>
                <div className="p-10 flex flex-col flex-grow">
                  <div className="flex justify-between items-start mb-6">
                    <h3 className="text-black text-2xl font-bold font-display uppercase tracking-tight leading-tight">{course.title}</h3>
                    <span className="font-black text-2xl whitespace-nowrap text-black font-display">{isOwned ? t('courses.active') : isNativeApp() ? null : <span dir="ltr">${course.price}</span>}</span>
                  </div>
                  <p className="text-neutral-500 text-sm leading-relaxed line-clamp-2 mb-10 font-medium flex-grow">{course.description}</p>
                  <div className="mt-auto flex items-center justify-between pt-6 border-t border-neutral-50">
                    <div className="flex items-center gap-2">
                      <span className="material-symbols-outlined text-neutral-300 text-[18px]">group</span>
                      <span className="text-[10px] font-black text-neutral-400 uppercase tracking-widest rtl:tracking-normal">{t('courses.enrollment_count', { n: course.enrollmentCount })}</span>
                    </div>
                    <button className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest rtl:tracking-normal text-black group-hover:text-accent transition-colors">
                      {isOwned ? t('courses.go_to_hub') : t('courses.enroll_track')} <span className="material-symbols-outlined text-[18px] rtl:-scale-x-100">arrow_forward</span>
                    </button>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>

        {/* Bespoke Architecture Section (Custom Course) */}
        <div className="pt-8">
          <Link to="/custom-course" className="group block bg-neutral-950 rounded-[3rem] p-12 md:p-16 text-white relative overflow-hidden shadow-2xl hover:shadow-[0_20px_100px_rgba(19,127,236,0.2)] transition duration-700">
            <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
              <div className="lg:col-span-8 space-y-8">
                <div className="space-y-4">
                  <span className="inline-block px-4 py-1.5 rounded-full border border-white/10 bg-white/5 text-[10px] font-black tracking-[0.2em] rtl:tracking-normal uppercase w-fit">{t('courses.bespoke_architecture')}</span>
                  <h3 className="text-4xl md:text-6xl font-black font-display uppercase tracking-tight leading-[0.95]">
                    {t('courses.cant_find_l1')} <br /><span className="text-accent">{t('courses.cant_find_l2')}</span>
                  </h3>
                  <p className="text-neutral-400 text-lg md:text-xl font-medium max-w-2xl leading-relaxed">
                    {t('courses.bespoke_desc')}
                  </p>
                </div>
                <div className="flex flex-wrap gap-8">
                  <div className="flex items-center gap-3">
                    <span className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center text-accent">
                      <span className="material-symbols-outlined text-xl">architecture</span>
                    </span>
                    <span className="text-[10px] font-black uppercase tracking-widest rtl:tracking-normal">{t('courses.custom_logic')}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center text-accent">
                      <span className="material-symbols-outlined text-xl">psychology_alt</span>
                    </span>
                    <span className="text-[10px] font-black uppercase tracking-widest rtl:tracking-normal">{t('courses.coach_review')}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center text-accent">
                      <span className="material-symbols-outlined text-xl">restaurant_menu</span>
                    </span>
                    <span className="text-[10px] font-black uppercase tracking-widest rtl:tracking-normal">{t('courses.macro_strategy')}</span>
                  </div>
                </div>
              </div>
              <div className="lg:col-span-4 flex justify-center lg:justify-end">
                <div className="bg-accent text-white h-20 px-10 rounded-2xl flex items-center justify-center gap-4 font-black uppercase tracking-widest rtl:tracking-normal text-sm shadow-2xl group-hover:-translate-y-2 transition-transform">
                  {t('courses.purchase_custom')}
                  <span className="material-symbols-outlined rtl:-scale-x-100">arrow_forward</span>
                </div>
              </div>
            </div>
            {/* Decorative background elements */}
            <span className="material-symbols-outlined text-[300px] absolute -bottom-20 -end-20 text-white/5 select-none -rotate-12 group-hover:rotate-0 transition-transform duration-1000">design_services</span>
            <div className="absolute top-0 end-0 w-96 h-96 bg-accent/10 rounded-full blur-[120px] -me-48 -mt-48"></div>
          </Link>
        </div>
      </main>

      {/* Quiz Modal Overlay */}
      {isQuizOpen && (
        <div className="fixed inset-0 z-[10000] flex items-center justify-center p-6 bg-black/95 backdrop-blur-xl animate-in fade-in duration-300">
           <div className="bg-white w-full max-w-4xl rounded-[4rem] shadow-[0_0_100px_rgba(0,0,0,0.5)] overflow-hidden relative flex flex-col max-h-[90vh]">
              <div className="p-12 border-b border-neutral-100 flex justify-between items-center bg-neutral-50/30 shrink-0">
                 <div className="text-start space-y-1">
                    <p className="text-[10px] font-black text-accent uppercase tracking-[0.3em] rtl:tracking-normal">{t('courses.athlete_assessment')}</p>
                    <h3 className="text-4xl font-black font-display uppercase text-black leading-none">
                      {quizStep < quizQuestions.length ? t('courses.inquiry_phase', { n: quizStep + 1 }) : t('courses.architecture_result')}
                    </h3>
                 </div>
                 <button 
                  onClick={resetQuiz} 
                  aria-label={t('common.close')}
                  className="w-14 h-14 bg-white border border-neutral-100 rounded-2xl flex items-center justify-center hover:bg-red-500 hover:text-white transition shadow-sm group"
                 >
                    <span className="material-symbols-outlined group-hover:rotate-90 transition-transform">close</span>
                 </button>
              </div>

              <div className="flex-1 overflow-y-auto p-12 no-scrollbar">
                {quizStep < quizQuestions.length ? (
                  /* Question View */
                  <div className="space-y-12 animate-in slide-in-from-right-8 rtl:slide-in-from-left-8 duration-500 text-start">
                    <div className="space-y-2">
                       <h2 className="text-3xl font-black font-display uppercase tracking-tight text-black">{quizQuestions[quizStep].question}</h2>
                       <p className="text-neutral-500 font-medium">{t('courses.select_stimulus')}</p>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                       {quizQuestions[quizStep].options.map((opt) => (
                         <button
                           key={opt.value}
                           onClick={() => handleAnswer(opt.value)}
                           className="group p-10 rounded-[2.5rem] border-2 border-neutral-100 bg-neutral-50/50 hover:bg-white hover:border-black hover:shadow-2xl transition text-start flex flex-col gap-6"
                         >
                            <div className="w-16 h-16 rounded-2xl bg-white flex items-center justify-center shadow-lg group-hover:bg-black group-hover:text-white transition">
                               <span className="material-symbols-outlined text-3xl">{opt.icon}</span>
                            </div>
                            <span className="text-lg font-black uppercase tracking-widest rtl:tracking-normal text-black">{opt.label}</span>
                         </button>
                       ))}
                    </div>
                  </div>
                ) : (
                  /* Recommendation View */
                  <div className="space-y-12 animate-in zoom-in-95 duration-500 text-center">
                    <div className="space-y-4">
                       <div className="mx-auto w-20 h-20 bg-accent rounded-3xl flex items-center justify-center text-white shadow-2xl animate-bounce">
                          <span className="material-symbols-outlined text-4xl">verified_user</span>
                       </div>
                       <h2 className="text-4xl font-black font-display uppercase tracking-tight text-black">{t('courses.perfect_match')}</h2>
                       <p className="text-neutral-500 font-medium max-w-xl mx-auto">{t('courses.match_desc')}</p>
                    </div>

                    <div className="max-w-md mx-auto bg-neutral-900 rounded-[3rem] overflow-hidden shadow-2xl border border-white/5 group text-start">
                       <div className="h-56 relative overflow-hidden">
                          <img src={getRecommendation().image} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" alt="" />
                          <div className="absolute top-6 start-6">
                             <span className="bg-accent text-white text-[10px] font-black px-4 py-2 rounded-full uppercase tracking-widest rtl:tracking-normal shadow-lg">{t('courses.recommended_track')}</span>
                          </div>
                       </div>
                       <div className="p-10 space-y-8">
                          <div className="space-y-2">
                             <h3 className="text-2xl font-black text-white uppercase tracking-tight font-display">{getRecommendation().title}</h3>
                             <p className="text-neutral-500 text-xs font-medium line-clamp-2">{getRecommendation().description}</p>
                          </div>
                          <Link 
                            to={`/courses/${getRecommendation().id}`} 
                            onClick={resetQuiz}
                            className="block w-full py-5 bg-white text-black text-center rounded-2xl font-black uppercase tracking-widest rtl:tracking-normal text-[10px] hover:bg-accent hover:text-white transition shadow-xl"
                          >
                            {t('courses.explore_program')}
                          </Link>
                       </div>
                    </div>

                    <button 
                      onClick={() => setQuizStep(0)}
                      className="text-[10px] font-black text-neutral-300 uppercase tracking-widest rtl:tracking-normal hover:text-black transition-colors"
                    >
                      {t('courses.start_over')}
                    </button>
                  </div>
                )}
              </div>

              {/* Progress Bar in Modal Footer */}
              <div className="p-8 border-t border-neutral-100 bg-neutral-50/50 shrink-0">
                 <div className="max-w-xs mx-auto space-y-3">
                    <div className="flex justify-between text-[8px] font-black uppercase tracking-widest rtl:tracking-normal text-neutral-400">
                       <span>{t('courses.inquiry_progress')}</span>
                       <span dir="ltr">{Math.round((quizStep / quizQuestions.length) * 100)}%</span>
                    </div>
                    <div className="h-1.5 w-full bg-neutral-200 rounded-full overflow-hidden">
                       <div 
                         className="h-full bg-black transition-[width] duration-700 ease-out" 
                         style={{ width: `${(quizStep / quizQuestions.length) * 100}%` }}
                       ></div>
                    </div>
                 </div>
              </div>
           </div>
        </div>
      )}
    </div>
  );
};

export default Courses;
