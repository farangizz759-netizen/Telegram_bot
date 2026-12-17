import { Bell, Globe, Moon, Shield, Smartphone, Sun } from 'lucide-react';
import { LanguageCode, TabId } from '../types';

interface TopHeaderProps {
  displayName: string;
  rankName: string;
  isDark: boolean;
  onToggleTheme: () => void;
  unreadCount: number;
  onOpenNotifications: () => void;
  onOpenProfile: () => void;
  activeTab: TabId;
  mobileFrameMode: boolean;
  onToggleMobileFrame: () => void;
  language: LanguageCode;
  onOpenLanguage: () => void;
  isAdmin?: boolean;
  onOpenAdmin?: () => void;
}

export function TopHeader({
  displayName,
  rankName,
  isDark,
  onToggleTheme,
  unreadCount,
  onOpenNotifications,
  onOpenProfile,
  activeTab,
  mobileFrameMode,
  onToggleMobileFrame,
  language,
  onOpenLanguage,
  isAdmin,
  onOpenAdmin,
}: TopHeaderProps) {
  const initials =
    displayName
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((p) => p[0]?.toUpperCase())
      .join('') || 'VR';

  const showLanguagePill = activeTab === 'home' || activeTab === 'profile';
  const langCodeLabel = language.toUpperCase();

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/80 dark:border-white/[0.08] bg-[#F5F7FA]/90 dark:bg-[#0B101B]/90 backdrop-blur-md">
      <div className="flex h-14 items-center justify-between gap-2 px-4">
        <button
          type="button"
          onClick={onOpenProfile}
          className="flex min-h-[44px] min-w-0 items-center gap-2.5 text-left rounded-xl pr-1 transition-opacity hover:opacity-85 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
          aria-label="Open profile"
        >
          <div className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-emerald-500 to-teal-700 text-xs font-bold text-white shadow-sm ring-1 ring-white/15">
            {initials}
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <span className="truncate font-display text-sm font-bold tracking-tight text-slate-900 dark:text-slate-50 max-w-[105px] sm:max-w-[190px]">
                {displayName}
              </span>
              <span className="inline-flex items-center rounded-md bg-amber-500/15 px-1.5 py-0.5 text-[11px] font-semibold text-amber-700 dark:text-amber-400 border border-amber-500/25 whitespace-nowrap shrink-0">
                {rankName}
              </span>
            </div>
          </div>
        </button>

        <div className="flex items-center gap-1 shrink-0">
          {isAdmin && onOpenAdmin && (
            <button
              type="button"
              onClick={onOpenAdmin}
              className="inline-flex min-h-[40px] items-center gap-1 rounded-xl border border-emerald-500/30 bg-emerald-500/15 px-2.5 text-xs font-semibold text-emerald-700 dark:text-emerald-400 hover:bg-emerald-500/25"
              title="Open Admin Panel"
            >
              <Shield className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Admin</span>
            </button>
          )}
          <button
            type="button"
            onClick={onToggleMobileFrame}
            className={`hidden lg:inline-flex min-h-[40px] items-center gap-1.5 rounded-xl px-2.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 ${
              mobileFrameMode
                ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border border-emerald-500/30'
                : 'text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-white/[0.06]'
            }`}
            title={
              mobileFrameMode
                ? 'Switch to full responsive layout'
                : 'Preview 390×844 Telegram Mini App viewport'
            }
          >
            <Smartphone className="h-4 w-4" />
            <span className="whitespace-nowrap">390×844</span>
          </button>

          {showLanguagePill && (
            <button
              type="button"
              onClick={onOpenLanguage}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-slate-200/90 dark:border-white/[0.1] bg-white dark:bg-[#131B2E] px-2.5 py-1.5 text-xs font-bold text-slate-800 dark:text-slate-100 hover:border-emerald-500/45 active:scale-[0.97] transition-all whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
              aria-label={`Change language (${langCodeLabel})`}
            >
              <Globe className="h-3.5 w-3.5 text-emerald-500" />
              <span className="font-mono text-[11px] tracking-tight">{langCodeLabel}</span>
            </button>
          )}

          <button
            type="button"
            onClick={onToggleTheme}
            className="flex h-11 w-10 items-center justify-center rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-white/[0.06] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
            aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
          >
            {isDark ? (
              <Sun className="h-[18px] w-[18px]" />
            ) : (
              <Moon className="h-[18px] w-[18px]" />
            )}
          </button>

          <button
            type="button"
            onClick={onOpenNotifications}
            className="relative flex h-11 w-10 items-center justify-center rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-white/[0.06] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
            aria-label={`Notifications${unreadCount > 0 ? `, ${unreadCount} unread` : ''}`}
          >
            <Bell className="h-[18px] w-[18px]" />
            {unreadCount > 0 && (
              <span
                className="absolute right-2 top-2.5 h-2 w-2 rounded-full bg-amber-500 ring-2 ring-[#F5F7FA] dark:ring-[#0B101B]"
                aria-hidden="true"
              />
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
