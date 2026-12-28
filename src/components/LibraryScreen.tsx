import { BookOpen, Disc, Lock, Swords, Unlock, Users } from 'lucide-react';
import { TRANSLATIONS } from '../data/i18n';
import { LIBRARY_BOOKS } from '../data/mockData';
import { ActiveSheet, LanguageCode, LibraryBook, ShopItem } from '../types';
import { BookImage } from './BookImage';

interface LibraryScreenProps {
  leaves: number;
  serverBooks?: ShopItem[];
  useServerCatalog?: boolean;
  onOpenSheet: (sheet: ActiveSheet) => void;
  onOpenBook: (book: LibraryBook) => void;
  onInviteFriends: () => void;
  mobileFrameMode: boolean;
  language: LanguageCode;
}

export function LibraryScreen({
  leaves,
  serverBooks = [],
  useServerCatalog = false,
  onOpenSheet,
  onOpenBook,
  onInviteFriends,
  mobileFrameMode,
  language,
}: LibraryScreenProps) {
  const t = TRANSLATIONS[language].library;
  const unlockTarget = 500;
  const isUnlocked = leaves >= unlockTarget;
  const progressPct = Math.min(100, Math.round((leaves / unlockTarget) * 100));
  const remaining = Math.max(0, unlockTarget - leaves);

  const displayBooks: LibraryBook[] = useServerCatalog
    ? serverBooks.map((item) => ({
        id: item.id,
        title: item.title,
        author: item.author,
        genre: item.category,
        coverUrl: item.coverUrl,
        pdfUrl: item.pdfUrl,
        accentHex: item.accentHex,
        isFreeSample: false,
        pages: item.description ? [item.description] : ['Book content available.'],
      }))
    : LIBRARY_BOOKS;

  return (
    <div className="space-y-4">
      {/* Sleek Locked-State Banner (or Unlocked Header) */}
      <section
        aria-label="Digital Library Access"
        className="relative overflow-hidden rounded-[20px] border border-slate-200/80 dark:border-white/[0.08] bg-white dark:bg-[#131B2E] p-4"
      >
        <div
          className="pointer-events-none absolute -right-8 -top-8 h-32 w-32 rounded-full bg-emerald-500/10 blur-2xl"
          aria-hidden="true"
        />

        <div className="relative flex items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <span
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl ${
                isUnlocked
                  ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                  : 'bg-amber-500/15 text-amber-600 dark:text-amber-400'
              }`}
            >
              {isUnlocked ? <Unlock className="h-5 w-5" /> : <Lock className="h-5 w-5" />}
            </span>
            <div>
              <h1 className="font-display text-base font-bold text-slate-900 dark:text-white">
                {isUnlocked ? t.unlockedTitle : t.unlocksAt500}
              </h1>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                {`${leaves} / 500 💊 · ${remaining} 💊`}
              </p>
            </div>
          </div>

          <span className="font-mono text-xs font-bold text-emerald-600 dark:text-emerald-400 tabular-nums shrink-0">
            {progressPct}%
          </span>
        </div>

        <div className="relative mt-3.5 h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-white/[0.08]">
          <div
            className="h-full rounded-full bg-gradient-to-r from-amber-500 via-emerald-500 to-teal-400 transition-all duration-300"
            style={{ width: `${Math.max(5, progressPct)}%` }}
          />
        </div>

        {!isUnlocked && (
          <div className="relative mt-4">
            <p className="mb-2 text-[11px] font-medium text-slate-500 dark:text-slate-400">
              {t.quickWays}
            </p>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={onInviteFriends}
                className="flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-white/[0.04] px-2.5 py-2 text-xs font-semibold text-slate-800 dark:text-slate-100 hover:border-emerald-500/40 transition-colors"
              >
                <Users className="h-3.5 w-3.5 text-emerald-500 shrink-0" />
                <span className="truncate">{t.referrals}</span>
              </button>
              <button
                type="button"
                onClick={() => onOpenSheet('battle')}
                className="flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-white/[0.04] px-2.5 py-2 text-xs font-semibold text-slate-800 dark:text-slate-100 hover:border-emerald-500/40 transition-colors"
              >
                <Swords className="h-3.5 w-3.5 text-amber-500 shrink-0" />
                <span className="truncate">{t.battle}</span>
              </button>
              <button
                type="button"
                onClick={() => onOpenSheet('spin')}
                className="flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-white/[0.04] px-2.5 py-2 text-xs font-semibold text-slate-800 dark:text-slate-100 hover:border-emerald-500/40 transition-colors"
              >
                <Disc className="h-3.5 w-3.5 text-teal-500 shrink-0" />
                <span className="truncate">{t.spinWheel}</span>
              </button>
            </div>
          </div>
        )}
      </section>

      {/* Digital Book Catalog */}
      <div className="flex items-center justify-between">
        <h2 className="font-display text-sm font-bold text-slate-900 dark:text-white">
          {t.catalog}
        </h2>
        <span className="text-xs text-slate-500 dark:text-slate-400">
          {t.sampleOpen}
        </span>
      </div>

      <div
        className={`grid grid-cols-2 gap-3 ${
          mobileFrameMode ? '' : 'md:grid-cols-3 lg:grid-cols-4 lg:gap-4'
        }`}
      >
        {displayBooks.map((book) => {
          const canRead = isUnlocked || Boolean(book.isFreeSample);
          const displayBooks: LibraryBook[] = useServerCatalog
    ? serverBooks.map((item) => ({
        id: item.id,
        title: item.title,
        author: item.author,
        genre: item.category,
        coverUrl: item.coverUrl,
        pdfUrl: item.pdfUrl,
        accentHex: item.accentHex,
        isFreeSample: false,
        pages: item.description ? [item.description] : ['Book content available.'],
      }))
    : LIBRARY_BOOKS;

  return (
            <button
              key={book.id}
              type="button"
              onClick={() => {
                if (canRead) {
                  onOpenBook(book);
                } else {
                  onOpenSheet('battle');
                }
              }}
              className="group flex flex-col overflow-hidden rounded-[20px] border border-slate-200/80 dark:border-white/[0.08] bg-white dark:bg-[#131B2E] text-left transition-transform duration-150 hover:border-emerald-500/40 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
            >
              <div className="relative aspect-[3/4] w-full overflow-hidden">
                <BookImage
                  src={book.image}
                  title={book.title}
                  author={book.author}
                  accentHex={book.accentHex}
                  className={`h-full w-full ${!canRead ? 'opacity-55' : ''}`}
                />
                <div className="absolute inset-x-2.5 bottom-2.5 flex items-center justify-between">
                  {canRead ? (
                    <span className="inline-flex items-center gap-1 rounded-lg bg-emerald-500 px-2 py-1 text-[10px] font-bold text-slate-950 shadow-sm">
                      <BookOpen className="h-3 w-3" />
                      {isUnlocked ? 'Read' : 'Sample'}
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 rounded-lg bg-slate-950/85 px-2 py-1 text-[10px] font-semibold text-slate-200 backdrop-blur-sm">
                      <Lock className="h-3 w-3 text-amber-400" />
                      500 💊
                    </span>
                  )}
                </div>
              </div>

              <div className="p-3">
                <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                  {book.genre} · {book.readTime}
                </p>
                <h3 className="mt-1 font-display text-sm font-bold leading-snug text-slate-900 dark:text-white line-clamp-2">
                  {book.title}
                </h3>
                <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400 truncate">
                  {book.author}
                </p>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
