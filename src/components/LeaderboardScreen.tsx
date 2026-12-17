import { useState } from 'react';
import { Clock, Crown, Flame } from 'lucide-react';
import { TRANSLATIONS } from '../data/i18n';
import { LanguageCode, LeaderboardEntry, LeaderboardPeriod } from '../types';

interface LeaderboardScreenProps {
  displayName: string;
  username: string;
  leaves: number;
  streakDays: number;
  minutesReadToday: number;
  mobileFrameMode: boolean;
  language: LanguageCode;
  entries?: LeaderboardEntry[];
  userRank?: number;
}

export function LeaderboardScreen({
  displayName,
  username,
  leaves,
  streakDays,
  minutesReadToday,
  mobileFrameMode,
  language,
  entries = [],
  userRank = 1,
}: LeaderboardScreenProps) {
  const t = TRANSLATIONS[language].leaderboard;
  const periodTabs: { id: LeaderboardPeriod; label: string }[] = [
    { id: 'week', label: t.week },
    { id: 'month', label: t.month },
    { id: 'all', label: t.allTime },
  ];
  const [period, setPeriod] = useState<LeaderboardPeriod>('all');
  const topThree = entries.slice(0, 3);
  const rest = entries.slice(3);

  // Arrange podium visually as [2nd, 1st, 3rd]
  const podiumOrder = [
    { entry: topThree[1], rank: 2, height: 'h-20', border: 'border-slate-300 dark:border-slate-400/50', badgeBg: 'bg-slate-400 text-slate-950', ring: 'ring-slate-400/60' },
    { entry: topThree[0], rank: 1, height: 'h-26', border: 'border-amber-400/60', badgeBg: 'bg-amber-500 text-slate-950', ring: 'ring-amber-400' },
    { entry: topThree[2], rank: 3, height: 'h-16', border: 'border-amber-700/50', badgeBg: 'bg-amber-700 text-white', ring: 'ring-amber-700/70' },
  ];

  const userInitials =
    displayName
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((p) => p[0]?.toUpperCase())
      .join('') || 'VR';

  return (
    <div className="space-y-4 pb-16">
      {/* Segmented Control */}
      <div
        role="tablist"
        aria-label="Leaderboard timeframe"
        className="grid grid-cols-3 gap-1 rounded-2xl border border-slate-200/80 dark:border-white/[0.08] bg-white dark:bg-[#131B2E] p-1"
      >
        {periodTabs.map((tab) => {
          const active = period === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setPeriod(tab.id)}
              className={`min-h-[40px] rounded-xl px-3 py-2 text-xs font-semibold transition-all whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 ${
                active
                  ? 'bg-emerald-500 text-slate-950 shadow-sm'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Top 3 Podium */}
      <section
        aria-label="Top 3 readers"
        className="rounded-[20px] border border-slate-200/80 dark:border-white/[0.08] bg-white dark:bg-[#131B2E] px-3 pt-5 pb-4"
      >
        <div className="grid grid-cols-3 items-end gap-2">
          {podiumOrder.map(({ entry, rank, height, border, badgeBg, ring }) => {
            if (!entry) return null;
            return (
              <div key={entry.id} className="flex flex-col items-center text-center">
                <div className="relative">
                  {rank === 1 && (
                    <Crown
                      className="mx-auto mb-1 h-4 w-4 text-amber-500"
                      aria-hidden="true"
                    />
                  )}
                  <div
                    className={`flex h-12 w-12 items-center justify-center rounded-full text-xs font-bold text-white ring-2 ${ring}`}
                    style={{ backgroundColor: entry.avatarColor }}
                  >
                    {entry.initials}
                  </div>
                  <span
                    className={`absolute -bottom-1.5 left-1/2 -translate-x-1/2 rounded-full px-1.5 py-0.5 font-mono text-[10px] font-bold tabular-nums ${badgeBg}`}
                  >
                    #{rank}
                  </span>
                </div>

                <p className="mt-3 w-full truncate font-display text-xs font-bold text-slate-900 dark:text-white">
                  {entry.name}
                </p>
                <p className="mt-0.5 font-mono text-[11px] font-semibold text-emerald-600 dark:text-emerald-400 tabular-nums">
                  {entry.leaves.toLocaleString()} 💊
                </p>

                <div
                  className={`mt-2.5 flex w-full flex-col items-center justify-center rounded-t-2xl border-t border-x ${border} bg-slate-50/80 dark:bg-white/[0.03] px-1 ${height}`}
                >
                  <span className="text-[10px] text-slate-500 dark:text-slate-400 tabular-nums">
                    {entry.readingTime}
                  </span>
                  <span className="mt-0.5 inline-flex items-center gap-0.5 text-[10px] text-amber-600 dark:text-amber-400 tabular-nums">
                    <Flame className="h-3 w-3" />
                    {entry.streakDays}d
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Scrollable Rank List */}
      <section
        aria-label="Reader rankings"
        className="overflow-hidden rounded-[20px] border border-slate-200/80 dark:border-white/[0.08] bg-white dark:bg-[#131B2E]"
      >
        <div className="divide-y divide-slate-100 dark:divide-white/[0.06]">
          {rest.map((entry, idx) => {
            const rankNum = idx + 4;
            return (
              <div
                key={entry.id}
                className="flex min-h-[64px] items-center justify-between gap-3 px-4 py-3"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="w-6 shrink-0 font-mono text-xs font-bold text-slate-400 dark:text-slate-500 tabular-nums">
                    #{rankNum}
                  </span>
                  <div
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white"
                    style={{ backgroundColor: entry.avatarColor }}
                  >
                    {entry.initials}
                  </div>
                  <div className="min-w-0">
                    <p className="truncate font-display text-sm font-semibold text-slate-900 dark:text-white">
                      {entry.name}
                    </p>
                    <div className="mt-0.5 flex items-center gap-2 text-[11px] text-slate-500 dark:text-slate-400">
                      <span className="inline-flex items-center gap-1 tabular-nums">
                        <Clock className="h-3 w-3" />
                        {entry.readingTime}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">{entry.streakDays}d streak</span>
                    </div>
                  </div>
                </div>

                <span className="font-mono text-xs font-bold text-emerald-600 dark:text-emerald-400 tabular-nums whitespace-nowrap shrink-0">
                  {entry.leaves.toLocaleString()} 💊
                </span>
              </div>
            );
          })}
        </div>
      </section>

      {/* Sticky Current-User Rank Bar */}
      <div
        className={`z-30 ${
          mobileFrameMode
            ? 'sticky bottom-[76px]'
            : 'sticky bottom-20 lg:bottom-24'
        }`}
      >
        <div className="flex items-center justify-between gap-3 rounded-2xl border border-emerald-500/40 bg-emerald-950/95 dark:bg-[#102622]/95 px-4 py-3 text-white shadow-lg backdrop-blur-md">
          <div className="flex items-center gap-3 min-w-0">
            <span className="font-mono text-xs font-bold text-amber-400 tabular-nums shrink-0">
              #{userRank}
            </span>
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-emerald-500 text-xs font-bold text-slate-950">
              {userInitials}
            </div>
            <div className="min-w-0">
              <p className="truncate font-display text-sm font-bold text-white">
                {displayName} <span className="font-normal text-emerald-300/80">({t.you})</span>
              </p>
              <p className="text-[11px] text-emerald-200/75 truncate tabular-nums">
                @{username} · {minutesReadToday}m today · {streakDays}d streak
              </p>
            </div>
          </div>

          <span className="font-mono text-xs font-bold text-emerald-300 tabular-nums whitespace-nowrap shrink-0">
            {leaves.toLocaleString()} 💊
          </span>
        </div>
      </div>
    </div>
  );
}
