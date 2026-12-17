import { useState } from 'react';
import {
  Award,
  BarChart3,
  BellRing,
  BookmarkCheck,
  Check,
  ChevronRight,
  Globe,
  Pencil,
  ShoppingBag,
  Target,
  Users,
  X,
} from 'lucide-react';
import { LANGUAGE_OPTIONS, TRANSLATIONS } from '../data/i18n';
import { getRankInfo } from '../data/mockData';
import { ActiveSheet, LanguageCode } from '../types';

interface ProfileScreenProps {
  displayName: string;
  username: string;
  onUpdateName: (newName: string) => void;
  leaves: number;
  streakDays: number;
  ordersCount: number;
  quotesCount: number;
  friendsInvited: number;
  dailyGoalMinutes: number;
  language: LanguageCode;
  onOpenSheet: (sheet: ActiveSheet) => void;
}

export function ProfileScreen({
  displayName,
  username,
  onUpdateName,
  leaves,
  streakDays,
  ordersCount,
  quotesCount,
  friendsInvited,
  dailyGoalMinutes,
  language,
  onOpenSheet,
}: ProfileScreenProps) {
  const [editingName, setEditingName] = useState(false);
  const [draftName, setDraftName] = useState(displayName);
  const rank = getRankInfo(leaves);
  const t = TRANSLATIONS[language];
  const localizedRank = t.ranks[rank.current.name] ?? rank.current.name;
  const currentLangOption =
    LANGUAGE_OPTIONS.find((opt) => opt.code === language) ?? LANGUAGE_OPTIONS[2];

  const initials =
    displayName
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((p) => p[0]?.toUpperCase())
      .join('') || 'VR';

  const handleSaveName = () => {
    const trimmed = draftName.trim();
    if (trimmed.length >= 2) {
      onUpdateName(trimmed);
    } else {
      setDraftName(displayName);
    }
    setEditingName(false);
  };

  const menuItems: {
    sheet: ActiveSheet;
    label: string;
    detail: string;
    icon: typeof Award;
    iconColor: string;
  }[] = [
    {
      sheet: 'certificate',
      label: t.profile.certificate,
      detail: localizedRank,
      icon: Award,
      iconColor: 'text-amber-500 bg-amber-500/12',
    },
    {
      sheet: 'orders',
      label: t.profile.orders,
      detail: `${ordersCount}`,
      icon: ShoppingBag,
      iconColor: 'text-emerald-500 bg-emerald-500/12',
    },
    {
      sheet: 'quotes',
      label: t.profile.quotes,
      detail: `${quotesCount}`,
      icon: BookmarkCheck,
      iconColor: 'text-sky-500 bg-sky-500/12',
    },
    {
      sheet: 'goal',
      label: t.profile.goals,
      detail: `${dailyGoalMinutes} min/d`,
      icon: Target,
      iconColor: 'text-teal-500 bg-teal-500/12',
    },
    {
      sheet: 'stats',
      label: t.profile.statistics,
      detail: `${streakDays}d`,
      icon: BarChart3,
      iconColor: 'text-indigo-500 bg-indigo-500/12',
    },
    {
      sheet: 'friends',
      label: t.profile.friends,
      detail: `${friendsInvited}/5`,
      icon: Users,
      iconColor: 'text-emerald-500 bg-emerald-500/12',
    },
    {
      sheet: 'reminders',
      label: t.profile.reminders,
      detail: '21:00',
      icon: BellRing,
      iconColor: 'text-amber-500 bg-amber-500/12',
    },
    {
      sheet: 'language',
      label: t.profile.languageLabel,
      detail: currentLangOption.nativeName,
      icon: Globe,
      iconColor: 'text-emerald-500 bg-emerald-500/12',
    },
  ];

  return (
    <div className="space-y-4">
      {/* Profile Header */}
      <section className="rounded-[20px] border border-slate-200/80 dark:border-white/[0.08] bg-white dark:bg-[#131B2E] p-5">
        <div className="flex items-center gap-4">
          <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-emerald-500 to-teal-700 font-display text-xl font-bold text-white shadow-md ring-2 ring-emerald-500/25">
            {initials}
          </div>

          <div className="min-w-0 flex-1">
            {editingName ? (
              <div className="flex items-center gap-1.5">
                <input
                  type="text"
                  value={draftName}
                  onChange={(e) => setDraftName(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleSaveName();
                    if (e.key === 'Escape') {
                      setDraftName(displayName);
                      setEditingName(false);
                    }
                  }}
                  maxLength={28}
                  autoFocus
                  aria-label="Edit display name"
                  className="min-h-[40px] w-full rounded-xl border border-emerald-500 bg-slate-50 dark:bg-[#0B101B] px-3 text-sm font-semibold text-slate-900 dark:text-white focus:outline-none"
                />
                <button
                  type="button"
                  onClick={handleSaveName}
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-500 text-slate-950"
                  aria-label="Save name"
                >
                  <Check className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setDraftName(displayName);
                    setEditingName(false);
                  }}
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 dark:border-white/[0.1] text-slate-500"
                  aria-label="Cancel editing"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <h1 className="truncate font-display text-lg font-bold text-slate-900 dark:text-white">
                  {displayName}
                </h1>
                <button
                  type="button"
                  onClick={() => {
                    setDraftName(displayName);
                    setEditingName(true);
                  }}
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-slate-400 hover:bg-slate-100 dark:hover:bg-white/[0.06] hover:text-emerald-500 transition-colors"
                  aria-label="Edit display name"
                >
                  <Pencil className="h-3.5 w-3.5" />
                </button>
              </div>
            )}
            <p className="text-xs text-slate-500 dark:text-slate-400">@{username}</p>
          </div>
        </div>

        {/* 3-Stat Summary Row */}
        <div className="mt-5 grid grid-cols-3 divide-x divide-slate-200/80 dark:divide-white/[0.08] rounded-2xl border border-slate-200/70 dark:border-white/[0.06] bg-slate-50/70 dark:bg-[#0B101B]/60 py-3 text-center">
          <div className="px-2">
            <p className="font-mono text-base font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">
              {leaves.toLocaleString()} 💊
            </p>
            <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
              {t.profile.leaves}
            </p>
          </div>
          <div className="px-2">
            <p className="font-mono text-base font-bold text-amber-600 dark:text-amber-400 tabular-nums">
              {streakDays}d
            </p>
            <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
              {t.profile.streak}
            </p>
          </div>
          <div className="px-2">
            <p className="font-display text-base font-bold text-slate-900 dark:text-white truncate">
              {localizedRank}
            </p>
            <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
              {t.profile.rank}
            </p>
          </div>
        </div>
      </section>

      {/* Grouped List Menu Items */}
      <section
        aria-label="Account and reading tools"
        className="overflow-hidden rounded-[20px] border border-slate-200/80 dark:border-white/[0.08] bg-white dark:bg-[#131B2E]"
      >
        <div className="divide-y divide-slate-100 dark:divide-white/[0.06]">
          {menuItems.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.sheet}
                type="button"
                onClick={() => onOpenSheet(item.sheet)}
                className="flex min-h-[58px] w-full items-center justify-between gap-3 px-4 py-3 text-left hover:bg-slate-50 dark:hover:bg-white/[0.03] active:bg-slate-100 dark:active:bg-white/[0.05] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-emerald-500"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${item.iconColor}`}
                  >
                    <Icon className="h-4 w-4" />
                  </span>
                  <span className="truncate font-display text-sm font-semibold text-slate-900 dark:text-white">
                    {item.label}
                  </span>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <span className="text-xs font-medium text-slate-500 dark:text-slate-400 tabular-nums">
                    {item.detail}
                  </span>
                  <ChevronRight className="h-4 w-4 text-slate-400" />
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
