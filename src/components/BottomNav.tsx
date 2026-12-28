import { BookOpen, Home, ShoppingBag, Trophy, User } from 'lucide-react';
import { TRANSLATIONS } from '../data/i18n';
import { LanguageCode, TabId } from '../types';

interface BottomNavProps {
  activeTab: TabId;
  onSelectTab: (tab: TabId) => void;
  mobileFrameMode: boolean;
  language: LanguageCode;
}

export function BottomNav({
  activeTab,
  onSelectTab,
  mobileFrameMode,
  language,
}: BottomNavProps) {
  const t = TRANSLATIONS[language].nav;

  const navItems: { id: TabId; label: string; icon: typeof Home }[] = [
    { id: 'home', label: t.home, icon: Home },
    { id: 'shop', label: t.shop, icon: ShoppingBag },
    { id: 'library', label: t.library, icon: BookOpen },
    { id: 'leaderboard', label: t.leaderboard, icon: Trophy },
    { id: 'profile', label: t.profile, icon: User },
  ];

  return (
    <nav
      aria-label="Primary navigation"
      className={`pointer-events-none z-40 px-3 pb-3 pt-1 ${
        mobileFrameMode
          ? 'sticky bottom-0 left-0 right-0'
          : 'fixed bottom-0 left-0 right-0 lg:sticky lg:bottom-4 lg:mx-auto lg:max-w-lg'
      }`}
    >
      <div className="pointer-events-auto mx-auto grid max-w-[390px] lg:max-w-lg grid-cols-5 items-center rounded-full border border-slate-200/90 dark:border-white/[0.1] bg-white/90 dark:bg-[#131B2E]/90 p-1.5 shadow-xl shadow-slate-900/10 dark:shadow-black/45 backdrop-blur-xl">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTab(item.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`group flex min-h-[46px] flex-col items-center justify-center rounded-full px-1 py-1 transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 ${
                isActive
                  ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
              }`}
            >
              <Icon
                className={`h-[19px] w-[19px] transition-transform duration-150 ${
                  isActive ? 'scale-105 stroke-[2.3]' : 'stroke-[1.85]'
                }`}
              />
              <span className="mt-0.5 max-w-full truncate text-[10px] font-semibold tracking-tight whitespace-nowrap">
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
