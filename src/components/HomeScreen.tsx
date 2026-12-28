import {
  BarChart3,
  BookMarked,
  Disc,
  Flame,
  Gamepad2,
  Gift,
  HeartHandshake,
  PlayCircle,
  Swords,
  Target,
  Trophy,
  Users,
} from 'lucide-react';
import { TRANSLATIONS } from '../data/i18n';
import { PRIZE_IMAGE_URL, getRankInfo } from '../data/mockData';
import { ActiveSheet, LanguageCode, TabId } from '../types';

interface HomeScreenProps {
  leaves: number;
  streakDays: number;
  checkedInToday: boolean;
  onDailyCheckIn: () => void;
  dailyGoalMinutes: number;
  minutesReadToday: number;
  donationAmount: number;
  donorCount: number;
  friendsInvited: number;
  countdownLabel: string;
  onOpenSheet: (sheet: ActiveSheet) => void;
  onNavigateTab: (tab: TabId) => void;
  onInviteFriends: () => void;
  mobileFrameMode: boolean;
  language: LanguageCode;
  userRank?: number;
  topLeaderName?: string;
}

const WEEK_DAYS = [
  { key: 'sun', label: 'Sun', bonus: null },
  { key: 'mon', label: 'Mon', bonus: null },
  { key: 'tue', label: 'Tue', bonus: null },
  { key: 'wed', label: 'Wed', bonus: null },
  { key: 'thu', label: 'Thu', bonus: null },
  { key: 'fri', label: 'Fri', bonus: null },
  { key: 'today', label: 'Today', bonus: '+100 💊' },
];

export function HomeScreen({
  leaves,
  streakDays,
  checkedInToday,
  onDailyCheckIn,
  dailyGoalMinutes,
  minutesReadToday,
  donationAmount,
  donorCount,
  friendsInvited,
  countdownLabel,
  onOpenSheet,
  onNavigateTab,
  onInviteFriends,
  mobileFrameMode,
  language,
  userRank = 1,
  topLeaderName,
}: HomeScreenProps) {
  const t = TRANSLATIONS[language];
  const rank = getRankInfo(leaves);
  const currentRankLabel = t.ranks[rank.current.name] ?? rank.current.name;
  const nextRankLabel = rank.current.nextName
    ? t.ranks[rank.current.nextName] ?? rank.current.nextName
    : null;
  const donationGoal = 250;
  const donationPct = Math.min(100, Math.round((donationAmount / donationGoal) * 100));
  const libraryUnlockPct = Math.min(100, Math.round((leaves / 500) * 100));

  const gridColsDesktop = mobileFrameMode ? '' : 'lg:grid-cols-12 lg:gap-4';

  return (
    <div className={`space-y-4 ${mobileFrameMode ? '' : 'lg:space-y-5'}`}>
      {/* Top Row: Hero Balance + Quick Actions (stacked on mobile, 12-col split on desktop) */}
      <div className={`grid grid-cols-1 gap-4 ${gridColsDesktop}`}>
        {/* Hero Card: Your Leaves */}
        <section
          aria-label="Your Leaves balance"
          className={`relative overflow-hidden rounded-[20px] border border-slate-200/90 dark:border-white/[0.08] bg-white/85 dark:bg-[#131B2E]/85 p-5 shadow-sm backdrop-blur-xl ${
            mobileFrameMode ? '' : 'lg:col-span-7'
          }`}
        >
          <div
            className="pointer-events-none absolute -right-10 -top-12 h-40 w-40 rounded-full bg-emerald-500/12 blur-2xl"
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute -bottom-12 left-8 h-32 w-32 rounded-full bg-amber-500/10 blur-2xl"
            aria-hidden="true"
          />

          <div className="relative flex items-start justify-between gap-3">
            <div>
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                {t.home.yourLeaves}
              </p>
              <div className="mt-1 flex items-baseline gap-2">
                <span className="font-display text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white tabular-nums">
                  {leaves.toLocaleString()}
                </span>
                <span className="text-2xl leading-none" aria-label="Leaves">
                  💊
                </span>
              </div>
            </div>

            <div className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/25 bg-amber-500/10 px-3 py-1.5 text-xs font-semibold text-amber-700 dark:text-amber-400 tabular-nums shrink-0">
              <Flame className="h-3.5 w-3.5 text-amber-500" />
              <span>
                {streakDays} {t.home.dayStreak}
              </span>
            </div>
          </div>

          {/* Rank Progress Bar */}
          <div className="relative mt-5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-slate-700 dark:text-slate-200">
                {currentRankLabel}
                {nextRankLabel ? ` → ${nextRankLabel}` : ''}
              </span>
              <span className="font-mono text-[11px] font-medium text-slate-500 dark:text-slate-400 tabular-nums">
                {nextRankLabel ? `${rank.leavesRemaining} ${t.home.left}` : ''}
              </span>
            </div>
            <div
              className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-white/[0.08]"
              role="progressbar"
              aria-valuenow={rank.progressPercent}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label="Rank progress"
            >
              <div
                className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-400 transition-all duration-300"
                style={{ width: `${Math.max(6, rank.progressPercent)}%` }}
              />
            </div>
          </div>

          <div className="relative mt-4 flex items-center justify-between gap-3 pt-1">
            <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
              {t.home.dailyGoal} · {minutesReadToday}/{dailyGoalMinutes} min
            </span>
            <button
              type="button"
              onClick={() => onOpenSheet('goal')}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-slate-200 dark:border-white/[0.1] bg-slate-50 dark:bg-white/[0.05] px-3.5 py-2 text-xs font-semibold text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-white/[0.1] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
            >
              <Target className="h-3.5 w-3.5 text-emerald-500" />
              <span>{t.home.setReadingGoal}</span>
            </button>
          </div>
        </section>

        {/* 4-Column Quick Action Grid */}
        <section
          aria-label="Quick actions"
          className={`flex flex-col justify-center ${
            mobileFrameMode ? '' : 'lg:col-span-5'
          }`}
        >
          <div className="grid grid-cols-4 gap-2.5">
            {[
              {
                id: 'battle' as const,
                label: t.home.battle,
                sub: '+25 💊',
                icon: Swords,
                accent: 'text-emerald-600 dark:text-emerald-400 bg-emerald-500/12',
              },
              {
                id: 'english' as const,
                label: t.home.english,
                sub: '+15 💊',
                icon: PlayCircle,
                accent: 'text-sky-600 dark:text-sky-400 bg-sky-500/12',
              },
              {
                id: 'game' as const,
                label: t.home.game,
                sub: '+20 💊',
                icon: Gamepad2,
                accent: 'text-amber-600 dark:text-amber-400 bg-amber-500/12',
              },
              {
                id: 'spin' as const,
                label: t.home.spinWheel,
                sub: t.home.win,
                icon: Disc,
                accent: 'text-teal-600 dark:text-teal-400 bg-teal-500/12',
              },
            ].map((action) => {
              const Icon = action.icon;
              return (
                <button
                  key={action.id}
                  type="button"
                  onClick={() => onOpenSheet(action.id)}
                  className="group flex min-h-[84px] flex-col items-center justify-center rounded-[20px] border border-slate-200/80 dark:border-white/[0.08] bg-white dark:bg-[#131B2E] px-1.5 py-3 text-center transition-transform duration-150 active:scale-[0.97] hover:border-emerald-500/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
                >
                  <span
                    className={`flex h-10 w-10 items-center justify-center rounded-2xl transition-transform duration-150 group-hover:scale-105 ${action.accent}`}
                  >
                    <Icon className="h-5 w-5" />
                  </span>
                  <span className="mt-2 text-[11px] font-semibold leading-tight text-slate-800 dark:text-slate-100 whitespace-nowrap">
                    {action.label}
                  </span>
                  <span className="mt-0.5 text-[10px] text-slate-500 dark:text-slate-400 tabular-nums whitespace-nowrap">
                    {action.sub}
                  </span>
                </button>
              );
            })}
          </div>
        </section>
      </div>

      {/* Middle Bento Row: Weekly Giveaway + Donate + Daily Streak */}
      <div className={`grid grid-cols-1 gap-4 ${gridColsDesktop}`}>
        {/* Weekly Giveaway Card */}
        <section
          aria-label="Weekly Giveaway"
          className={`rounded-[20px] border border-slate-200/80 dark:border-white/[0.08] bg-white dark:bg-[#131B2E] p-4 ${
            mobileFrameMode ? '' : 'lg:col-span-6'
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Gift className="h-4 w-4 text-amber-500 shrink-0" />
              <h2 className="font-display text-sm font-bold text-slate-900 dark:text-white">
                {t.home.weeklyGiveaway}
              </h2>
            </div>
            <span className="rounded-full bg-amber-500/12 px-2.5 py-1 font-mono text-[11px] font-semibold text-amber-700 dark:text-amber-400 tabular-nums whitespace-nowrap">
              {countdownLabel}
            </span>
          </div>

          <div className="mt-3.5 flex items-center gap-3.5">
            <div className="h-20 w-24 shrink-0 overflow-hidden rounded-2xl border border-slate-200/80 dark:border-white/[0.08] bg-slate-900">
              <img
                src={PRIZE_IMAGE_URL}
                alt="Hardcover Book Prize collector edition"
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover"
              />
            </div>

            <div className="min-w-0 flex-1">
              <p className="font-display text-base font-bold leading-snug text-slate-900 dark:text-white">
                {t.home.hardcoverPrize}
              </p>
              <div className="mt-1.5 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                <span className="inline-flex items-center gap-1">
                  <Users className="h-3.5 w-3.5 text-emerald-500" />
                  {t.home.referralProgress}
                </span>
                <span className="font-mono font-semibold text-slate-700 dark:text-slate-200 tabular-nums">
                  {friendsInvited}/5 {t.home.friends}
                </span>
              </div>
              <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-white/[0.08]">
                <div
                  className="h-full rounded-full bg-amber-500 transition-all duration-300"
                  style={{ width: `${Math.min(100, (friendsInvited / 5) * 100)}%` }}
                />
              </div>
            </div>
          </div>

          <div className="mt-4 flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={onInviteFriends}
              className="flex-1 min-h-[44px] rounded-xl bg-emerald-500 px-4 py-2.5 text-xs font-bold text-slate-950 hover:bg-emerald-400 active:scale-[0.98] transition-all whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
            >
              {t.home.inviteFriends}
            </button>
            <button
              type="button"
              onClick={() => onOpenSheet('giveaway')}
              className="min-h-[44px] px-3 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 rounded-xl"
            >
              {t.home.details}
            </button>
          </div>
        </section>

        {/* Donate Card */}
        <section
          aria-label="Book Donation Campaign"
          className={`flex flex-col justify-between rounded-[20px] border border-slate-200/80 dark:border-white/[0.08] bg-white dark:bg-[#131B2E] p-4 ${
            mobileFrameMode ? '' : 'lg:col-span-6'
          }`}
        >
          <div>
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <HeartHandshake className="h-4 w-4 text-emerald-500 shrink-0" />
                <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                  {t.home.communityDrive}
                </span>
              </div>
              <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                ${donationAmount} · {donorCount} {t.home.donors}
              </span>
            </div>

            <h2 className="mt-2 font-display text-base font-bold leading-snug text-slate-900 dark:text-white text-balance">
              {t.home.donateTitle}
            </h2>

            <div className="mt-3">
              <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-white/[0.08]">
                <div
                  className="h-full rounded-full bg-emerald-500 transition-all duration-300"
                  style={{ width: `${donationPct}%` }}
                />
              </div>
              <div className="mt-1.5 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                <span>{donationPct}% · $250</span>
                <span>25 books</span>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onOpenSheet('donate')}
            className="mt-4 w-full min-h-[44px] rounded-xl border border-emerald-500/35 bg-emerald-500/12 px-4 py-2.5 text-xs font-bold text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/20 active:scale-[0.98] transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
          >
            {t.home.donateNow}
          </button>
        </section>
      </div>

      {/* Daily Streak 7-Day Tracker */}
      <section
        aria-label="Daily Streak"
        className="rounded-[20px] border border-slate-200/80 dark:border-white/[0.08] bg-white dark:bg-[#131B2E] p-4"
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Flame className="h-4 w-4 text-amber-500" />
            <h2 className="font-display text-sm font-bold text-slate-900 dark:text-white">
              {t.home.dailyStreakTitle}
            </h2>
          </div>
          <span className="text-xs font-medium text-amber-600 dark:text-amber-400 tabular-nums">
            {t.home.day7Bonus}
          </span>
        </div>

        <div className="mt-3.5 grid grid-cols-7 gap-1.5">
          {WEEK_DAYS.map((day, idx) => {
            const isToday = day.key === 'today';
            const isDay7 = idx === 6;
            const completed = isToday && checkedInToday;

            return (
              <button
                key={day.key}
                type="button"
                disabled={!isToday || checkedInToday}
                onClick={() => {
                  if (isToday && !checkedInToday) onDailyCheckIn();
                }}
                className={`flex min-h-[64px] flex-col items-center justify-center rounded-2xl border px-1 py-2 text-center transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 ${
                  completed
                    ? 'border-emerald-500/50 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                    : isToday
                    ? 'border-amber-500/60 bg-amber-500/12 text-amber-700 dark:text-amber-300 hover:bg-amber-500/20 active:scale-[0.97]'
                    : 'border-slate-200/70 dark:border-white/[0.06] bg-slate-50/70 dark:bg-white/[0.02] text-slate-400 dark:text-slate-500'
                }`}
                aria-label={
                  isToday
                    ? checkedInToday
                      ? 'Today checked in'
                      : 'Tap to claim today daily streak'
                    : `${day.label} streak day`
                }
              >
                <span className="text-[10px] font-semibold whitespace-nowrap">
                  {day.label}
                </span>
                <span
                  className={`mt-1.5 flex h-6 w-6 items-center justify-center rounded-full text-xs ${
                    completed
                      ? 'bg-emerald-500 text-slate-950 font-bold'
                      : isToday
                      ? 'border border-dashed border-amber-500/80 text-amber-500'
                      : 'bg-slate-200/80 dark:bg-white/[0.06] text-slate-400'
                  }`}
                >
                  {completed ? '💊' : isDay7 ? '★' : '·'}
                </span>
                {isDay7 && (
                  <span className="mt-1 text-[9px] font-bold text-amber-600 dark:text-amber-400 tabular-nums whitespace-nowrap">
                    {checkedInToday ? 'Claimed' : '+100 💊'}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </section>

      {/* Bottom Summary Tiles: Library, Reading Stats, Leaderboard */}
      <section aria-label="Quick summaries" className="grid grid-cols-3 gap-2.5">
        <button
          type="button"
          onClick={() => onNavigateTab('library')}
          className="flex min-h-[92px] flex-col justify-between rounded-[20px] border border-slate-200/80 dark:border-white/[0.08] bg-white dark:bg-[#131B2E] p-3 text-left hover:border-emerald-500/40 active:scale-[0.98] transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
        >
          <div className="flex items-center justify-between">
            <BookMarked className="h-4 w-4 text-emerald-500" />
            <span className="text-[10px] font-mono text-slate-400 tabular-nums">
              {libraryUnlockPct}%
            </span>
          </div>
          <div>
            <p className="font-display text-xs font-bold text-slate-900 dark:text-white truncate">
              {t.home.libraryTile}
            </p>
            <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400 truncate">
              {leaves >= 500 ? t.home.unlocked : t.home.at500}
            </p>
          </div>
        </button>

        <button
          type="button"
          onClick={() => onOpenSheet('stats')}
          className="flex min-h-[92px] flex-col justify-between rounded-[20px] border border-slate-200/80 dark:border-white/[0.08] bg-white dark:bg-[#131B2E] p-3 text-left hover:border-emerald-500/40 active:scale-[0.98] transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
        >
          <div className="flex items-center justify-between">
            <BarChart3 className="h-4 w-4 text-sky-500" />
            <span className="text-[10px] font-mono text-slate-400 tabular-nums">
              {minutesReadToday}m
            </span>
          </div>
          <div>
            <p className="font-display text-xs font-bold text-slate-900 dark:text-white truncate">
              {t.home.statsTile}
            </p>
            <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400 truncate tabular-nums">
              {t.home.goalWord} {dailyGoalMinutes}m
            </p>
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigateTab('leaderboard')}
          className="flex min-h-[92px] flex-col justify-between rounded-[20px] border border-slate-200/80 dark:border-white/[0.08] bg-white dark:bg-[#131B2E] p-3 text-left hover:border-emerald-500/40 active:scale-[0.98] transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
        >
          <div className="flex items-center justify-between">
            <Trophy className="h-4 w-4 text-amber-500" />
            <span className="text-[10px] font-mono text-amber-500 tabular-nums">
              #{userRank}
            </span>
          </div>
          <div>
            <p className="font-display text-xs font-bold text-slate-900 dark:text-white truncate">
              {t.home.leaderboardTile}
            </p>
            <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400 truncate">
              Top · {topLeaderName || '—'}
            </p>
          </div>
        </button>
      </section>
    </div>
  );
}
