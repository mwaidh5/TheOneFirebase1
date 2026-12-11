import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { User, UserRole } from '../types';
import { useT } from '../i18n/I18nContext';
import type { TranslationKey } from '../i18n/translations';

// Stored role enum values → display keys (the stored value never changes).
const ROLE_KEYS: Record<string, TranslationKey> = {
  [UserRole.CLIENT]: 'app.more.role_client',
  [UserRole.COACH]: 'app.more.role_coach',
  [UserRole.ADMIN]: 'app.more.role_admin',
  [UserRole.SUPPORT]: 'app.more.role_support',
};

interface MorePageProps {
  currentUser: User | null;
  onLogout: () => void;
}

interface Row { to: string; icon: string; label: string; accent?: boolean; }

const MorePage: React.FC<MorePageProps> = ({ currentUser, onLogout }) => {
  const navigate = useNavigate();
  const { t, lang, setLang } = useT();
  // Accordion: sections stay collapsed until tapped — keeps the page compact.
  const [open, setOpen] = useState<Record<string, boolean>>({});
  const toggle = (key: string) => setOpen(prev => ({ ...prev, [key]: !prev[key] }));

  if (!currentUser) {
    return (
      <div className="max-w-xl mx-auto px-6 py-16 text-center space-y-6">
        <div className="mx-auto w-16 h-16 rounded-3xl bg-black text-white flex items-center justify-center">
          <span className="material-symbols-outlined text-3xl">person</span>
        </div>
        <h1 className="text-2xl font-black font-display uppercase">{t('nav.account')}</h1>
        <p className="text-neutral-400 text-sm font-medium">{t('auth.login_sub')}</p>
        <div className="flex gap-3 justify-center">
          <Link to="/login" className="px-6 py-3 bg-black text-white rounded-2xl text-[11px] font-black uppercase tracking-widest rtl:tracking-normal">{t('nav.login')}</Link>
          <Link to="/signup" className="px-6 py-3 bg-neutral-100 text-black rounded-2xl text-[11px] font-black uppercase tracking-widest rtl:tracking-normal">{t('nav.signup')}</Link>
        </div>
        <div className="flex gap-4 justify-center pt-4 text-xs font-bold text-neutral-400">
          <Link to="/privacy" className="hover:text-black underline underline-offset-2">{t('store.privacy.title')}</Link>
          <Link to="/terms" className="hover:text-black underline underline-offset-2">{t('store.terms.title')}</Link>
          <Link to="/delete-account" className="hover:text-black underline underline-offset-2">{t('store.delete.title')}</Link>
        </div>
      </div>
    );
  }

  const rolePanel: Row | null =
    currentUser.role === UserRole.ADMIN ? { to: '/admin', icon: 'dashboard', label: t('nav.admin'), accent: true } :
    currentUser.role === UserRole.COACH ? { to: '/coach', icon: 'fitness_center', label: t('nav.coach'), accent: true } :
    currentUser.role === UserRole.SUPPORT ? { to: '/support', icon: 'support_agent', label: t('nav.support'), accent: true } :
    null;

  const account: Row[] = [
    { to: '/profile', icon: 'person', label: t('nav.profile') },
    { to: '/profile/courses', icon: 'school', label: t('nav.my_courses') },
    { to: '/profile/messages', icon: 'chat_bubble', label: t('nav.messages') },
    { to: '/profile/nutrition', icon: 'restaurant', label: t('nav.nutrition') },
    { to: '/profile/vitals', icon: 'monitor_heart', label: t('nav.vitals') },
  ];

  const settings: Row[] = [
    { to: '/profile/settings', icon: 'manage_accounts', label: t('settings.tab_personal') },
    { to: '/profile/billing', icon: 'receipt_long', label: t('store.billing.title') },
    { to: '/profile/settings?tab=account', icon: 'person_remove', label: t('store.delete.title') },
  ];

  const legal: Row[] = [
    { to: '/privacy', icon: 'policy', label: t('store.privacy.title') },
    { to: '/terms', icon: 'gavel', label: t('store.terms.title') },
  ];

  // Collapsible group: header row toggles its contents.
  const Section: React.FC<{ id: string; icon: string; title: string; rows: Row[]; extra?: React.ReactNode }> = ({ id, icon, title, rows, extra }) => (
    <div className="bg-white rounded-2xl border border-neutral-100 overflow-hidden">
      <button onClick={() => toggle(id)} className="w-full flex items-center gap-3 px-4 py-3.5 hover:bg-neutral-50 transition-colors">
        <span className="material-symbols-outlined text-[20px] text-neutral-500">{icon}</span>
        <span className="flex-1 text-start text-xs font-black uppercase tracking-widest rtl:tracking-normal text-black">{title}</span>
        <span className={`material-symbols-outlined text-neutral-300 text-[20px] transition-transform ${open[id] ? 'rotate-180' : ''}`}>expand_more</span>
      </button>
      {open[id] && (
        <div className="divide-y divide-neutral-50 border-t border-neutral-50 animate-in fade-in duration-200">
          {rows.map((r) => (
            <Link key={r.to} to={r.to} className="press flex items-center gap-3 ps-6 pe-4 py-3 hover:bg-neutral-50 transition-colors">
              <span className={`material-symbols-outlined text-[19px] ${r.accent ? 'text-accent filled' : 'text-neutral-400'}`}>{r.icon}</span>
              <span className={`flex-1 text-[13px] font-bold ${r.accent ? 'text-accent uppercase tracking-wide rtl:tracking-normal' : 'text-black'}`}>{r.label}</span>
              <span className="material-symbols-outlined text-neutral-300 text-[18px] rtl:rotate-180">chevron_right</span>
            </Link>
          ))}
          {extra}
        </div>
      )}
    </div>
  );

  return (
    <div className="w-full max-w-xl mx-auto px-4 py-6 space-y-3 animate-in fade-in duration-300">
      {/* Profile header */}
      <Link to="/profile" className="press flex items-center gap-3 p-4 bg-white rounded-2xl border border-neutral-100 hover:border-black transition">
        <img src={currentUser.avatar} alt="" className="w-12 h-12 rounded-2xl object-cover border border-neutral-200" />
        <div className="flex-1 min-w-0">
          <p className="text-base font-black uppercase text-black leading-tight truncate">{currentUser.firstName} {currentUser.lastName}</p>
          <p className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest rtl:tracking-normal mt-0.5">{ROLE_KEYS[currentUser.role] ? t(ROLE_KEYS[currentUser.role]) : currentUser.role}</p>
        </div>
        <span className="material-symbols-outlined text-neutral-300 text-[20px] rtl:rotate-180">chevron_right</span>
      </Link>

      {/* Role dashboard stays one tap away (not buried in a group) */}
      {rolePanel && (
        <Link to={rolePanel.to} className="press flex items-center gap-3 px-4 py-3.5 bg-accent text-white rounded-2xl shadow-lg shadow-accent/20">
          <span className="material-symbols-outlined text-[20px] filled">{rolePanel.icon}</span>
          <span className="flex-1 text-xs font-black uppercase tracking-widest rtl:tracking-normal">{rolePanel.label}</span>
          <span className="material-symbols-outlined text-[20px] rtl:rotate-180">chevron_right</span>
        </Link>
      )}

      <Section id="account" icon="person" title={t('nav.account')} rows={account} />
      <Section
        id="settings"
        icon="settings"
        title={t('nav.settings')}
        rows={settings}
        extra={
          <div className="ps-6 pe-4 py-3 flex items-center gap-3">
            <span className="material-symbols-outlined text-[19px] text-neutral-400">translate</span>
            <span className="flex-1 text-[13px] font-bold text-black">{t('settings.language')}</span>
            <div className="flex gap-1 bg-neutral-50 rounded-xl p-1">
              {(['en', 'ar'] as const).map((code) => (
                <button
                  key={code}
                  onClick={() => setLang(code)}
                  aria-label={code === 'en' ? t('app.more.lang_en') : t('app.more.lang_ar')}
                  className={`px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-widest rtl:tracking-normal transition ${lang === code ? 'bg-black text-white' : 'text-neutral-400'}`}
                >
                  {code === 'en' ? 'EN' : 'ع'}
                </button>
              ))}
            </div>
          </div>
        }
      />

      <Section id="legal" icon="policy" title={t('store.legal.section')} rows={legal} />

      {/* Logout */}
      <button
        onClick={() => { onLogout(); navigate('/login'); }}
        className="w-full flex items-center justify-center gap-2 py-4 rounded-2xl bg-red-50 text-red-600 font-black uppercase tracking-widest rtl:tracking-normal text-xs hover:bg-red-500 hover:text-white transition"
      >
        <span className="material-symbols-outlined text-[20px] rtl:-scale-x-100">logout</span>
        {t('nav.logout')}
      </button>
    </div>
  );
};

export default MorePage;
