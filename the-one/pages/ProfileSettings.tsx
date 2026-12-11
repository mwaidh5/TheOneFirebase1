
import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { getAuth, updateProfile } from 'firebase/auth';
import { doc, getDoc, updateDoc } from 'firebase/firestore';
import { db } from '../firebase';
import { Course, User } from '../types';
import { useT } from '../i18n/I18nContext';
import PurchasesList from '../components/PurchasesList';
import DeleteAccountSection from '../components/DeleteAccountSection';

interface ProfileSettingsProps {
  currentUser: User;
  courses: Course[];
  onLogout: () => void;
}

type SettingsTab = 'profile' | 'account' | 'billing' | 'preferences';

const ProfileSettings: React.FC<ProfileSettingsProps> = ({ currentUser: initialUser, courses, onLogout }) => {
  const { t, lang, setLang } = useT();
  // ?tab=account opens the Account tab directly (the "Delete account" link in the menu).
  const location = useLocation();
  const [activeTab, setActiveTab] = useState<SettingsTab>(() => {
    const tab = new URLSearchParams(location.search).get('tab');
    return tab === 'account' || tab === 'billing' || tab === 'preferences' ? tab : 'profile';
  });
  const navigate = useNavigate();

  const auth = getAuth();
  const [currentUser, setCurrentUser] = useState<User>(initialUser);
  const [formData, setFormData] = useState({
    firstName: initialUser.firstName || '',
    lastName: initialUser.lastName || '',
    email: initialUser.email || '',
    weight: '',
    height: '',
    age: '',
    fitnessLevel: '',
    bodyFat: '',
    trainingGoal: ''
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  
  // Check if this session is an admin impersonating a user
  const isImpersonating = sessionStorage.getItem('is_impersonating') === 'true';

  useEffect(() => {
    const fetchUserData = async () => {
        try {
            if (currentUser && currentUser.id) {
                const userRef = doc(db, 'users', currentUser.id);
                const userSnap = await getDoc(userRef);
                if (userSnap.exists()) {
                    const userData = userSnap.data() as User;
                    setCurrentUser({...currentUser, ...userData});
                    setFormData({
                        firstName: userData.firstName || initialUser.firstName || '',
                        lastName: userData.lastName || initialUser.lastName || '',
                        email: userData.email || initialUser.email || '',
                        weight: (userData as any).weight || '',
                        height: (userData as any).height || '',
                        age: (userData as any).age || '',
                        fitnessLevel: (userData as any).fitnessLevel || '',
                        bodyFat: (userData as any).bodyFat || '',
                        trainingGoal: (userData as any).trainingGoal || ''
                    });
                }
            }
        } catch (error) {
            console.error("Failed to fetch extended user data (this is expected if impersonating):", error);
        } finally {
            setLoading(false);
        }
    };
    fetchUserData();
  }, [currentUser.id, initialUser]);

  const handleProfileUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    if (!currentUser.id) return;

    try {
        const userRef = doc(db, 'users', currentUser.id);
        
        // Update Firestore
        await updateDoc(userRef, {
            firstName: formData.firstName,
            lastName: formData.lastName,
            email: formData.email,
            weight: formData.weight,
            height: formData.height,
            age: formData.age,
            fitnessLevel: formData.fitnessLevel,
            bodyFat: formData.bodyFat,
            trainingGoal: formData.trainingGoal
        });

        // Update Auth Profile (Display Name)
        if (auth.currentUser && !isImpersonating) {
            await updateProfile(auth.currentUser, {
                displayName: `${formData.firstName} ${formData.lastName}`.trim()
            });
        }

        if (auth.currentUser && formData.email !== auth.currentUser.email && !isImpersonating) {
             alert(t('app.settings.email_reauth'));
        }

        alert(t('app.settings.profile_updated'));
    } catch (error: any) {
        console.error("Error updating profile:", error);
        alert(t('app.settings.update_failed', { msg: error.message }));
    }
    setSaving(false);
  };

  const endImpersonation = () => {
      sessionStorage.removeItem('is_impersonating');
      // To properly end impersonation in this demo setup without server-side tracking,
      // the safest route is to force a logout so the admin can log back into their own account.
      auth.signOut().then(() => {
          navigate('/login');
      });
  };

  if (loading) {
      return <div className="p-20 text-center">{t('settings.loading_profile')}</div>;
  }

  return (
    <div className="max-w-5xl mx-auto px-6 py-12 text-start animate-in fade-in duration-500">
      <div className="space-y-2 mb-12">
        <h1 className="text-4xl font-black font-display uppercase tracking-tight text-black leading-none">{t('settings.heading')}</h1>
        <p className="text-neutral-400 font-medium">{t('settings.subheading')}</p>
        {isImpersonating && (
            <div className="mt-4 p-4 bg-orange-50 border border-orange-200 rounded-xl flex items-center justify-between">
                <div className="flex items-center gap-3 text-orange-700">
                    <span className="material-symbols-outlined">visibility</span>
                    <span className="text-xs font-bold uppercase tracking-widest rtl:tracking-normal">{t('settings.impersonating_active')}</span>
                </div>
                <button onClick={endImpersonation} className="px-4 py-2 bg-orange-600 text-white rounded-lg text-[9px] font-black uppercase tracking-widest rtl:tracking-normal hover:bg-orange-700 transition-colors shadow-md">
                    {t('settings.end_session')}
                </button>
            </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
        {/* Sidebar Nav */}
        <div className="lg:col-span-3 space-y-2">
           {[
             { id: 'profile', label: t('settings.tab_personal'), icon: 'person' },
             { id: 'account', label: t('store.settings.tab_account'), icon: 'shield_person' },
             { id: 'billing', label: t('settings.tab_billing'), icon: 'payments' },
             { id: 'preferences', label: t('settings.tab_preferences'), icon: 'translate' }
           ].map(tab => (
             <button 
               key={tab.id}
               onClick={() => setActiveTab(tab.id as SettingsTab)}
               className={`w-full flex items-center gap-4 px-6 py-4 rounded-2xl font-black uppercase text-[10px] tracking-widest rtl:tracking-normal transition ${activeTab === tab.id ? 'bg-black text-white shadow-xl' : 'text-neutral-400 hover:bg-neutral-50 hover:text-black'}`}
             >
               <span className={`material-symbols-outlined text-[20px] ${activeTab === tab.id ? 'filled' : ''}`}>{tab.icon}</span>
               {tab.label}
             </button>
           ))}
        </div>

        {/* Content Area */}
        <div className="lg:col-span-9">
          {activeTab === 'profile' && (
            <div className="bg-white rounded-[3rem] border border-neutral-100 p-10 shadow-sm space-y-10 animate-in slide-in-from-right-4 rtl:slide-in-from-left-4 duration-500">
               <div className="flex justify-between items-center border-b border-neutral-50 pb-8">
                  <h2 className="text-2xl font-black font-display uppercase text-black">{t('settings.identity_details')}</h2>
                  <span className="material-symbols-outlined text-neutral-200">badge</span>
               </div>
               <form onSubmit={handleProfileUpdate} className="space-y-8">
                   <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                      <div className="space-y-2">
                        <label className="text-[10px] font-black text-neutral-400 uppercase tracking-widest rtl:tracking-normal ms-1">{t('auth.first_name')}</label>
                        <input 
                            type="text" 
                            value={formData.firstName}
                            onChange={(e) => setFormData({...formData, firstName: e.target.value})}
                            className="w-full p-5 bg-neutral-50 rounded-2xl border border-neutral-100 outline-none focus:border-black font-bold" 
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-[10px] font-black text-neutral-400 uppercase tracking-widest rtl:tracking-normal ms-1">{t('auth.last_name')}</label>
                        <input 
                            type="text" 
                            value={formData.lastName}
                            onChange={(e) => setFormData({...formData, lastName: e.target.value})}
                            className="w-full p-5 bg-neutral-50 rounded-2xl border border-neutral-100 outline-none focus:border-black font-bold" 
                        />
                      </div>
                      <div className="md:col-span-2 space-y-2">
                        <label className="text-[10px] font-black text-neutral-400 uppercase tracking-widest rtl:tracking-normal ms-1">{t('auth.email')}</label>
                        <input 
                            type="email" dir="ltr" 
                            value={formData.email}
                            onChange={(e) => setFormData({...formData, email: e.target.value})}
                            className="w-full p-5 bg-neutral-50 rounded-2xl border border-neutral-100 outline-none focus:border-black font-bold" 
                        />
                      </div>
                   </div>

                   {/* Biometrics / vitals moved to the dedicated Vitals page (My Vitals) for proper tracking & history. */}

                   <button 
                    type="submit" 
                    disabled={saving || isImpersonating}
                    className="px-10 py-5 bg-black text-white rounded-2xl font-black uppercase tracking-widest rtl:tracking-normal text-[10px] hover:bg-neutral-800 transition shadow-lg disabled:opacity-50"
                   >
                     {isImpersonating ? t('settings.disabled_impersonation') : (saving ? t('common.saving') : t('settings.commit_changes'))}
                   </button>
               </form>
            </div>
          )}

          {activeTab === 'account' && (
            <div className="space-y-8 animate-in slide-in-from-right-4 rtl:slide-in-from-left-4 duration-500">
               <div className="bg-white rounded-[3rem] border border-neutral-100 p-10 shadow-sm space-y-6">
                  <h2 className="text-2xl font-black font-display uppercase text-black">{t('store.settings.legal_heading')}</h2>
                  <div className="divide-y divide-neutral-50">
                    {[
                      { to: '/privacy', icon: 'policy', label: t('store.privacy.title') },
                      { to: '/terms', icon: 'gavel', label: t('store.terms.title') },
                    ].map(row => (
                      <Link key={row.to} to={row.to} className="flex items-center gap-4 py-4 hover:text-black text-neutral-700 transition">
                        <span className="material-symbols-outlined text-neutral-400">{row.icon}</span>
                        <span className="flex-1 text-sm font-bold">{row.label}</span>
                        <span className="material-symbols-outlined text-neutral-300 rtl:rotate-180">chevron_right</span>
                      </Link>
                    ))}
                  </div>
               </div>
               {!isImpersonating && <DeleteAccountSection currentUser={currentUser} onDeleted={onLogout} />}
            </div>
          )}

          {activeTab === 'billing' && (
            <div className="bg-white rounded-[3rem] border border-neutral-100 p-10 shadow-sm space-y-8 animate-in slide-in-from-right-4 rtl:slide-in-from-left-4 duration-500">
               <h2 className="text-2xl font-black font-display uppercase text-black">{t('store.billing.title')}</h2>
               <PurchasesList userId={currentUser.id} courses={courses} />
            </div>
          )}

          {activeTab === 'preferences' && (
            <div className="bg-white rounded-[3rem] border border-neutral-100 p-10 shadow-sm space-y-10 animate-in slide-in-from-right-4 rtl:slide-in-from-left-4 duration-500">
               <div className="flex justify-between items-center border-b border-neutral-50 pb-8">
                  <h2 className="text-2xl font-black font-display uppercase text-black">{t('settings.preferences_heading')}</h2>
                  <span className="material-symbols-outlined text-neutral-200">tune</span>
               </div>

               <div className="space-y-4">
                  <div className="space-y-1">
                     <h3 className="text-lg font-black font-display uppercase text-black">{t('settings.language')}</h3>
                     <p className="text-sm text-neutral-400 font-medium">{t('settings.language_desc')}</p>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                     {([
                       { code: 'en', label: 'English', sub: 'EN' },
                       { code: 'ar', label: 'العربية', sub: 'ع' },
                     ] as const).map(opt => (
                       <button
                         key={opt.code}
                         onClick={() => setLang(opt.code)}
                         className={`flex items-center justify-between p-6 rounded-2xl border transition ${lang === opt.code ? 'bg-black text-white border-black shadow-xl' : 'bg-neutral-50 text-black border-neutral-100 hover:border-black'}`}
                       >
                         <span className={`font-black uppercase text-sm ${opt.code === 'ar' ? '' : 'tracking-widest rtl:tracking-normal'}`}>{opt.label}</span>
                         <span className={`material-symbols-outlined ${lang === opt.code ? 'filled' : 'text-neutral-300'}`}>
                           {lang === opt.code ? 'check_circle' : 'radio_button_unchecked'}
                         </span>
                       </button>
                     ))}
                  </div>
               </div>
            </div>
          )}
        </div>
      </div>

    </div>
  );
};

export default ProfileSettings;
