import { Component, type ErrorInfo, type ReactNode, Suspense, lazy, useEffect, useState } from 'react';

class AdminErrorBoundary extends Component<
  { children: ReactNode },
  { hasError: boolean; errorMsg: string }
> {
  constructor(props: { children: ReactNode }) {
    super(props);
    this.state = { hasError: false, errorMsg: '' };
  }
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, errorMsg: error?.message || 'Admin panel error' };
  }
  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('AdminSheet crash:', error, info);
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="fixed inset-x-0 bottom-0 z-50 rounded-t-3xl bg-slate-900 p-6 text-white shadow-2xl">
          <p className="text-sm font-bold text-rose-400">Admin panel xatoligi:</p>
          <p className="mt-1 text-xs text-slate-300">{this.state.errorMsg}</p>
        </div>
      );
    }
    return this.props.children;
  }
}
import { BottomNav } from './components/BottomNav';
import { HomeScreen } from './components/HomeScreen';
import type {
  BattleSectionItem,
  ServerBattle,
} from './components/InteractiveSheets';
import { TopHeader } from './components/TopHeader';

const AdminSheet = lazy(() =>
  import('./components/AdminSheet').then((m) => ({ default: m.AdminSheet })),
);
const InteractiveSheets = lazy(() =>
  import('./components/InteractiveSheets').then((m) => ({ default: m.InteractiveSheets })),
);
const LanguageSheet = lazy(() =>
  import('./components/LanguageSheet').then((m) => ({ default: m.LanguageSheet })),
);
const LeaderboardScreen = lazy(() =>
  import('./components/LeaderboardScreen').then((m) => ({ default: m.LeaderboardScreen })),
);
const LibraryScreen = lazy(() =>
  import('./components/LibraryScreen').then((m) => ({ default: m.LibraryScreen })),
);
const ProfileScreen = lazy(() =>
  import('./components/ProfileScreen').then((m) => ({ default: m.ProfileScreen })),
);
const ShopScreen = lazy(() =>
  import('./components/ShopScreen').then((m) => ({ default: m.ShopScreen })),
);
import { LANGUAGE_OPTIONS, TRANSLATIONS } from './data/i18n';
import {
  INITIAL_NOTIFICATIONS,
  INITIAL_QUOTES,
  getRankInfo,
} from './data/mockData';
import {
  ActiveSheet,
  LanguageCode,
  LeaderboardEntry,
  LibraryBook,
  NotificationItem,
  OrderItem,
  SavedQuote,
  ShopItem,
  TabId,
} from './types';

interface PersistedState {
  isDark: boolean;
  language: LanguageCode;
  displayName: string;
  leaves: number;
  streakDays: number;
  checkedInToday: boolean;
  dailyGoalMinutes: number;
  minutesReadToday: number;
  donationAmount: number;
  donorCount: number;
  friendsInvited: number;
  quotes: SavedQuote[];
  orders: OrderItem[];
  reminderEnabled: boolean;
  reminderTime: string;
  spinUsed: boolean;
}

const DEFAULT_STATE: PersistedState = {
  isDark: true,
  language: 'en',
  displayName: 'Alisher Navoi',
  leaves: 50,
  streakDays: 0,
  checkedInToday: false,
  dailyGoalMinutes: 20,
  minutesReadToday: 0,
  donationAmount: 150,
  donorCount: 185,
  friendsInvited: 0,
  quotes: INITIAL_QUOTES,
  orders: [],
  reminderEnabled: true,
  reminderTime: '21:00',
  spinUsed: false,
};

function loadInitialState(): PersistedState {
  try {
    const raw = localStorage.getItem('varaq_app_state_v1');
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    return { ...DEFAULT_STATE, ...parsed };
  } catch {
    return DEFAULT_STATE;
  }
}

function getInitialTab(): TabId {
  try {
    const tab = new URLSearchParams(window.location.search).get('tab');
    if (tab === 'home' || tab === 'shop' || tab === 'library' || tab === 'leaderboard' || tab === 'profile') {
      return tab;
    }
  } catch {
    // Ignore URL parsing errors
  }
  return 'home';
}

interface TelegramWebApp {
  initData?: string;
  initDataUnsafe?: {
    user?: {
      id: number;
      first_name: string;
      last_name?: string;
      username?: string;
      language_code?: string;
    };
  };
  ready?: () => void;
  expand?: () => void;
}

export default function App() {
  const [state, setState] = useState<PersistedState>(loadInitialState);
  const [telegramId, setTelegramId] = useState<number | null>(null);
  const [tgUsername, setTgUsername] = useState<string>('');
  const [authHydrated, setAuthHydrated] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [tgInitData, setTgInitData] = useState('');
  const [customShopItems, setCustomShopItems] = useState<ShopItem[]>([]);
  const [catalogLoaded, setCatalogLoaded] = useState(false);
  const [battleSections, setBattleSections] = useState<BattleSectionItem[]>([]);
  const [serverBattles, setServerBattles] = useState<ServerBattle[]>([]);
  const [serverEnglishLessons, setServerEnglishLessons] = useState<any[]>([]);
  const [serverWordPuzzles, setServerWordPuzzles] = useState<any[]>([]);
  const [serverSpinSegments, setServerSpinSegments] = useState<any[]>([]);
  const [bootProgress, setBootProgress] = useState(0);
  const [bootDone, setBootDone] = useState(false);

  useEffect(() => {
    let current = 0;
    const timer = setInterval(() => {
      current = Math.min(100, current + (current < 70 ? 12 : current < 92 ? 6 : 4));
      setBootProgress(current);
      if (current >= 100) {
        clearInterval(timer);
        setTimeout(() => setBootDone(true), 220);
      }
    }, 35);
    return () => clearInterval(timer);
  }, []);
  const [battleProgress, setBattleProgress] = useState<Record<string, string[]>>({});
  const [realLeaderboard, setRealLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [activeTab, setActiveTab] = useState<TabId>(getInitialTab);
  const [activeSheet, setActiveSheet] = useState<ActiveSheet>(null);
  const [activeBook, setActiveBook] = useState<LibraryBook | null>(null);
  const [notifications, setNotifications] = useState<NotificationItem[]>(
    INITIAL_NOTIFICATIONS
  );
  const [mobileFrameMode, setMobileFrameMode] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Live giveaway countdown starting at 4d 9h (381,600 seconds)
  const [secondsLeft, setSecondsLeft] = useState(4 * 86400 + 9 * 3600);

  const loadCatalog = () => {
    fetch('/api/catalog')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!Array.isArray(data?.books)) return;
        const mapped: ShopItem[] = data.books.map(
          (b: {
            id: string;
            title: string;
            author: string;
            category: 'Classics' | 'Bestsellers';
            priceLeaves: number;
            discountPercent?: number;
            stock?: number;
            coverUrl?: string;
            pdfUrl?: string;
            soldOut?: boolean;
            description?: string;
          }) => {
            const disc = b.discountPercent || 0;
            const finalPrice = Math.round(b.priceLeaves * (1 - disc / 100));
            return {
              id: b.id,
              title: b.title,
              author: b.author || 'medical_esp',
              category: b.category === 'Classics' ? 'Classics' : 'Bestsellers',
              priceLeaves: finalPrice,
              originalPriceLeaves: disc > 0 ? b.priceLeaves : undefined,
              discountPercent: disc > 0 ? disc : undefined,
              stock: typeof b.stock === 'number' ? b.stock : b.soldOut ? 0 : 10,
              image: b.coverUrl || undefined,
              pdfUrl: b.pdfUrl || undefined,
              soldOut: Boolean(b.soldOut) || b.stock === 0,
              accentHex: '#10B981',
              editionLabel: b.pdfUrl ? 'PDF + Kitob' : 'New',
              pages: 200,
              description: b.description || `${b.title} — ${b.author}`,
            };
          },
        );
        setCustomShopItems(mapped);
        setCatalogLoaded(true);
      })
      .catch(() => undefined);

    fetch('/api/battles')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (Array.isArray(data?.sections)) {
          setBattleSections(data.sections);
        }
        if (Array.isArray(data?.battles)) {
          setServerBattles(data.battles);
        }
      })
      .catch(() => undefined);

    fetch('/api/english')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (Array.isArray(data?.lessons)) {
          setServerEnglishLessons(data.lessons);
        }
      })
      .catch(() => undefined);

    fetch('/api/games')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (Array.isArray(data?.wordPuzzles)) {
          setServerWordPuzzles(data.wordPuzzles);
        }
        if (Array.isArray(data?.spinSegments)) {
          setServerSpinSegments(data.spinSegments);
        }
      })
      .catch(() => undefined);

    fetch('/api/leaderboard')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!Array.isArray(data?.top)) return;
        const colors = ['#10B981', '#0EA5E9', '#8B5CF6', '#F59E0B', '#EC4899'];
        const mapped: LeaderboardEntry[] = data.top.map(
          (
            u: {
              telegramId: number;
              firstName: string;
              username?: string;
              leaves: number;
              streakDays?: number;
              readingMinutesToday?: number;
              totalReadingMinutes?: number;
            },
            idx: number,
          ) => {
            const initials =
              (u.firstName || 'U')
                .split(' ')
                .filter(Boolean)
                .slice(0, 2)
                .map((p) => p[0]?.toUpperCase())
                .join('') || 'U';
            return {
              id: String(u.telegramId),
              name: u.firstName || 'Reader',
              handle: u.username ? `@${u.username}` : `id_${u.telegramId}`,
              initials,
              avatarColor: colors[idx % colors.length],
              leaves: u.leaves || 0,
              readingTime: `${u.totalReadingMinutes || u.readingMinutesToday || 0}m`,
              streakDays: u.streakDays || 0,
            };
          },
        );
        setRealLeaderboard(mapped);
      })
      .catch(() => undefined);
  };

  useEffect(() => {
    loadCatalog();
    const timer = window.setInterval(() => {
      setSecondsLeft((s) => (s > 0 ? s - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    const tg = (window as Window & { Telegram?: { WebApp?: TelegramWebApp } }).Telegram?.WebApp;
    if (!tg) return;
    tg.ready?.();
    tg.expand?.();

    const unsafeUser = tg.initDataUnsafe?.user;
    if (unsafeUser) {
      const fullName = [unsafeUser.first_name, unsafeUser.last_name].filter(Boolean).join(' ');
      if (fullName) {
        setState((prev) => ({ ...prev, displayName: fullName }));
      }
      if (unsafeUser.username) {
        setTgUsername(unsafeUser.username);
      }
      setTelegramId(unsafeUser.id);
    }

    if (!tg.initData) {
      setAuthHydrated(true);
      return;
    }
    setTgInitData(tg.initData);
    fetch('/api/auth', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ initData: tg.initData }),
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!data?.user) return;
        const u = data.user as {
          telegramId: number;
          firstName: string;
          username?: string;
          language: LanguageCode;
          leaves: number;
          streakDays: number;
          referralsCount: number;
          readingMinutesToday: number;
        };
        setTelegramId(u.telegramId);
        if (u.username) {
          setTgUsername(u.username);
        }
        if (data.isAdmin) {
          setIsAdmin(true);
          if (new URLSearchParams(window.location.search).get('tab') === 'admin') {
            setActiveSheet('admin');
          }
        }
        if (data.battleProgress && typeof data.battleProgress === 'object') {
          setBattleProgress(data.battleProgress);
        }
        setState((prev) => ({
          ...prev,
          displayName: u.firstName || prev.displayName,
          language: u.language || prev.language,
          leaves: typeof u.leaves === 'number' ? u.leaves : prev.leaves,
          streakDays: typeof u.streakDays === 'number' ? u.streakDays : prev.streakDays,
          friendsInvited: typeof u.referralsCount === 'number' ? u.referralsCount : prev.friendsInvited,
          minutesReadToday:
            typeof u.readingMinutesToday === 'number' ? u.readingMinutesToday : prev.minutesReadToday,
        }));
      })
      .catch(() => {
        // Keep local state if backend is unreachable
      })
      .finally(() => {
        setAuthHydrated(true);
      });
  }, []);

  useEffect(() => {
    if (!telegramId || !authHydrated) return;
    const timer = window.setTimeout(() => {
      fetch(`/api/me/${telegramId}/sync`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          firstName: state.displayName,
          language: state.language,
          leaves: state.leaves,
          streakDays: state.streakDays,
          readingMinutesToday: state.minutesReadToday,
        }),
      }).catch(() => {
        // Ignore background sync errors
      });
    }, 400);
    return () => window.clearTimeout(timer);
  }, [
    telegramId,
    authHydrated,
    state.displayName,
    state.language,
    state.leaves,
    state.streakDays,
    state.minutesReadToday,
  ]);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', state.isDark);
    try {
      localStorage.setItem('varaq_app_state_v1', JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 2600);
  };

  const days = Math.floor(secondsLeft / 86400);
  const hours = Math.floor((secondsLeft % 86400) / 3600);
  const countdownLabel = `${days}d ${hours}h left`;

  const rankInfo = getRankInfo(state.leaves);
  const localizedRankName =
    TRANSLATIONS[state.language].ranks[rankInfo.current.name] ??
    rankInfo.current.name;
  const unreadCount = notifications.filter((n) => n.unread).length;
  const username = tgUsername || (telegramId ? `id_${telegramId}` : 'reader');

  const handleAddLeaves = (amount: number, reason: string) => {
    setState((prev) => ({ ...prev, leaves: prev.leaves + amount }));
    showToast(`+${amount} 💊 · ${reason}`);
  };

  const handleDailyCheckIn = () => {
    if (state.checkedInToday) return;
    setState((prev) => ({
      ...prev,
      checkedInToday: true,
      streakDays: prev.streakDays + 1,
      leaves: prev.leaves + 15,
    }));
    showToast('+15 💊 · Daily streak started');
  };

  const handleDonate = (dollars: number) => {
    const bonusLeaves = dollars * 2;
    setState((prev) => ({
      ...prev,
      donationAmount: prev.donationAmount + dollars,
      donorCount: prev.donorCount + 1,
      leaves: prev.leaves + bonusLeaves,
    }));
    showToast(`Thank you! $${dollars} donated (+${bonusLeaves} 💊)`);
  };

  const handleInviteFriends = () => {
    const inviteUrl = `https://t.me/medical_esp_bot?start=${telegramId || username}`;
    navigator.clipboard?.writeText(inviteUrl).catch(() => undefined);
    setState((prev) => ({
      ...prev,
      friendsInvited: Math.min(5, prev.friendsInvited + 1),
      leaves: prev.leaves + 25,
    }));
    showToast('Invite link copied · +25 💊 referral bonus');
  };

  const handleRedeemItem = async (item: ShopItem) => {
    if (state.leaves < item.priceLeaves || item.soldOut) return;
    if (tgInitData) {
      try {
        const res = await fetch('/api/shop/redeem', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-telegram-init-data': tgInitData,
          },
          body: JSON.stringify({ bookId: item.id }),
        });
        if (res.ok) {
          const data = await res.json();
          const order: OrderItem = {
            id: data.order.id,
            title: data.order.bookTitle,
            leavesSpent: data.order.leavesSpent,
            status: 'Scheduled for Saturday',
            date: 'Upcoming Saturday',
          };
          setState((prev) => ({
            ...prev,
            leaves: data.user.leaves,
            orders: [order, ...prev.orders],
          }));
          loadCatalog();
          showToast(`Redeemed "${item.title}" for Saturday delivery`);
          return;
        }
      } catch {
        // Fallback to local state if offline
      }
    }
    const order: OrderItem = {
      id: `ord-${Date.now()}`,
      title: item.title,
      leavesSpent: item.priceLeaves,
      status: 'Scheduled for Saturday',
      date: 'Upcoming Saturday',
    };
    setState((prev) => ({
      ...prev,
      leaves: prev.leaves - item.priceLeaves,
      orders: [order, ...prev.orders],
    }));
    showToast(`Redeemed "${item.title}" for Saturday delivery`);
  };

  const handleLogReadingMinutes = (mins: number) => {
    setState((prev) => ({
      ...prev,
      minutesReadToday: prev.minutesReadToday + mins,
      leaves: prev.leaves + mins,
    }));
    showToast(`+${mins} min logged (+${mins} 💊)`);
  };

  return (
    <div
      className={`min-h-screen bg-[#F5F7FA] dark:bg-[#0B101B] text-slate-900 dark:text-slate-100 transition-colors duration-200 ${
        mobileFrameMode ? 'lg:flex lg:items-center lg:justify-center lg:py-6' : ''
      }`}
    >
      <div
        className={
          mobileFrameMode
            ? 'mx-auto flex h-[844px] w-full max-w-[390px] flex-col overflow-hidden rounded-[36px] border border-slate-300 dark:border-white/[0.12] bg-[#F5F7FA] dark:bg-[#0B101B] shadow-2xl'
            : 'mx-auto flex min-h-screen w-full max-w-5xl flex-col'
        }
      >
        <TopHeader
          displayName={state.displayName}
          rankName={localizedRankName}
          isDark={state.isDark}
          onToggleTheme={() =>
            setState((prev) => ({ ...prev, isDark: !prev.isDark }))
          }
          unreadCount={unreadCount}
          onOpenNotifications={() => setActiveSheet('notifications')}
          onOpenProfile={() => setActiveTab('profile')}
          activeTab={activeTab}
          mobileFrameMode={mobileFrameMode}
          onToggleMobileFrame={() => setMobileFrameMode((v) => !v)}
          language={state.language}
          onOpenLanguage={() => setActiveSheet('language')}
          isAdmin={isAdmin}
          onOpenAdmin={() => setActiveSheet('admin')}
        />

        {/* Subtle Feedback Toast */}
        {toastMessage && (
          <div
            role="status"
            aria-live="polite"
            className="pointer-events-none fixed left-1/2 top-16 z-[60] -translate-x-1/2"
          >
            <div className="rounded-full border border-emerald-500/40 bg-slate-950/90 px-4 py-2 text-xs font-semibold text-emerald-300 shadow-lg backdrop-blur-md whitespace-nowrap">
              {toastMessage}
            </div>
          </div>
        )}

        <main
          className={`flex-1 px-4 pt-4 ${
            mobileFrameMode
              ? 'overflow-y-auto no-scrollbar pb-6'
              : 'pb-24 lg:px-6 lg:pb-8'
          }`}
        >
          <Suspense
            fallback={
              <div className="flex h-40 items-center justify-center">
                <div className="h-6 w-6 animate-spin rounded-full border-2 border-emerald-500 border-t-transparent" />
              </div>
            }
          >
          {activeTab === 'home' && (
            <HomeScreen
              leaves={state.leaves}
              streakDays={state.streakDays}
              checkedInToday={state.checkedInToday}
              onDailyCheckIn={handleDailyCheckIn}
              dailyGoalMinutes={state.dailyGoalMinutes}
              minutesReadToday={state.minutesReadToday}
              donationAmount={state.donationAmount}
              donorCount={state.donorCount}
              friendsInvited={state.friendsInvited}
              countdownLabel={countdownLabel}
              onOpenSheet={(sheet) => setActiveSheet(sheet)}
              onNavigateTab={(tab) => setActiveTab(tab)}
              onInviteFriends={handleInviteFriends}
              mobileFrameMode={mobileFrameMode}
              language={state.language}
              userRank={
                telegramId
                  ? Math.max(
                      1,
                      realLeaderboard.findIndex((e) => e.id === String(telegramId)) + 1,
                    )
                  : 1
              }
              topLeaderName={realLeaderboard[0]?.name || state.displayName}
            />
          )}

          {activeTab === 'shop' && (
            <ShopScreen
              leaves={state.leaves}
              onRedeemItem={handleRedeemItem}
              mobileFrameMode={mobileFrameMode}
              language={state.language}
              extraItems={customShopItems}
              useServerCatalog={catalogLoaded}
            />
          )}

          {activeTab === 'library' && (
            <LibraryScreen
              leaves={state.leaves}
              serverBooks={customShopItems}
              useServerCatalog={catalogLoaded}
              onOpenSheet={(sheet) => setActiveSheet(sheet)}
              onOpenBook={(book) => {
                setActiveBook(book);
                setActiveSheet('reader');
              }}
              onInviteFriends={handleInviteFriends}
              mobileFrameMode={mobileFrameMode}
              language={state.language}
            />
          )}

          {activeTab === 'leaderboard' && (
            <LeaderboardScreen
              displayName={state.displayName}
              username={username}
              leaves={state.leaves}
              streakDays={state.streakDays}
              minutesReadToday={state.minutesReadToday}
              mobileFrameMode={mobileFrameMode}
              language={state.language}
              entries={realLeaderboard}
              userRank={
                telegramId
                  ? Math.max(
                      1,
                      realLeaderboard.findIndex((e) => e.id === String(telegramId)) + 1,
                    )
                  : 1
              }
            />
          )}

          {activeTab === 'profile' && (
            <ProfileScreen
              displayName={state.displayName}
              username={username}
              onUpdateName={(name) => {
                setState((prev) => ({ ...prev, displayName: name }));
                showToast('Profile name updated');
              }}
              leaves={state.leaves}
              streakDays={state.streakDays}
              ordersCount={state.orders.length}
              quotesCount={state.quotes.length}
              friendsInvited={state.friendsInvited}
              dailyGoalMinutes={state.dailyGoalMinutes}
              language={state.language}
              onOpenSheet={(sheet) => setActiveSheet(sheet)}
            />
          )}
          </Suspense>
        </main>

        <BottomNav
          activeTab={activeTab}
          onSelectTab={(tab) => setActiveTab(tab)}
          mobileFrameMode={mobileFrameMode}
          language={state.language}
        />
      </div>

      <LanguageSheet
        open={activeSheet === 'language'}
        currentLanguage={state.language}
        onApply={(lang) => {
          setState((prev) => ({ ...prev, language: lang }));
          const chosen = LANGUAGE_OPTIONS.find((opt) => opt.code === lang);
          if (chosen) {
            showToast(`${chosen.flag} ${chosen.nativeName}`);
          }
        }}
        onClose={() => setActiveSheet(null)}
      />

      <Suspense fallback={null}>
        <InteractiveSheets
        activeSheet={activeSheet}
        englishLessons={serverEnglishLessons}
        wordPuzzles={serverWordPuzzles}
        spinSegments={serverSpinSegments}
        onClose={() => setActiveSheet(null)}
        displayName={state.displayName}
        username={username}
        leaves={state.leaves}
        streakDays={state.streakDays}
        onAddLeaves={handleAddLeaves}
        battleSections={battleSections}
        serverBattles={serverBattles}
        battleProgress={battleProgress}
        onCompleteBattle={async (battleId, stageId, correctCount, totalCount) => {
          if (!tgInitData) {
            const pct = Math.round((correctCount / Math.max(1, totalCount)) * 100);
            const passed = pct >= 60;
            if (passed) {
              setBattleProgress((prev) => ({
                ...prev,
                [battleId]: [...(prev[battleId] || []), stageId],
              }));
            }
            return {
              passed,
              scorePercent: pct,
              passPercent: 60,
              awardedLeaves: 0,
              alreadyCompleted: false,
            };
          }
          try {
            const res = await fetch(`/api/battles/${battleId}/complete`, {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                'x-telegram-init-data': tgInitData,
              },
              body: JSON.stringify({ stageId, correctCount, totalCount }),
            });
            if (!res.ok) return null;
            const data = await res.json();
            if (data.user && typeof data.user.leaves === 'number') {
              setState((prev) => ({ ...prev, leaves: data.user.leaves }));
            }
            if (Array.isArray(data.completedStages)) {
              setBattleProgress((prev) => ({
                ...prev,
                [battleId]: data.completedStages,
              }));
            }
            return {
              passed: Boolean(data.passed),
              scorePercent: Number(data.scorePercent || 0),
              passPercent: Number(data.passPercent || 60),
              awardedLeaves: Number(data.awardedLeaves || 0),
              alreadyCompleted: Boolean(data.alreadyCompleted),
            };
          } catch {
            return null;
          }
        }}
        dailyGoalMinutes={state.dailyGoalMinutes}
        minutesReadToday={state.minutesReadToday}
        onUpdateGoal={(mins) => {
          setState((prev) => ({ ...prev, dailyGoalMinutes: mins }));
          showToast(`Daily goal set to ${mins} min`);
        }}
        onLogReadingMinutes={handleLogReadingMinutes}
        onDonate={handleDonate}
        friendsInvited={state.friendsInvited}
        onInviteFriends={handleInviteFriends}
        countdownLabel={countdownLabel}
        notifications={notifications}
        onMarkAllRead={() =>
          setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })))
        }
        quotes={state.quotes}
        onAddQuote={(q) => {
          setState((prev) => ({
            ...prev,
            quotes: [{ id: `q-${Date.now()}`, ...q }, ...prev.quotes],
          }));
          showToast('Quote saved to your journal');
        }}
        orders={state.orders}
        activeBook={activeBook}
        reminderEnabled={state.reminderEnabled}
        reminderTime={state.reminderTime}
        onUpdateReminder={(enabled, time) =>
          setState((prev) => ({
            ...prev,
            reminderEnabled: enabled,
            reminderTime: time,
          }))
        }
        spinUsed={state.spinUsed}
        onMarkSpinUsed={() => setState((prev) => ({ ...prev, spinUsed: true }))}
      />

      <AdminErrorBoundary>
        <AdminSheet
        open={activeSheet === 'admin'}
        onClose={() => setActiveSheet(null)}
        initData={tgInitData}
        currentTelegramId={telegramId}
        onOwnLeavesUpdated={(nextLeaves) =>
          setState((prev) => ({ ...prev, leaves: nextLeaves }))
        }
        onBooksChanged={loadCatalog}
        onBattlesChanged={loadCatalog}
        onEnglishChanged={loadCatalog}
        onGamesChanged={loadCatalog}
        onToast={showToast}
      />
      </AdminErrorBoundary>
      </Suspense>

      {!bootDone && (
        <div
          className={`fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#0B101B] text-white transition-opacity duration-300 ${
            bootProgress >= 100 ? 'opacity-0 pointer-events-none' : 'opacity-100'
          }`}
        >
          <div className="relative flex h-20 w-20 items-center justify-center rounded-3xl border border-emerald-500/30 bg-emerald-500/10 shadow-[0_0_40px_rgba(16,185,129,0.25)]">
            <span className="text-3xl animate-bounce">📚</span>
          </div>
          <p className="mt-5 font-display text-lg font-bold tracking-wide text-white">
            Book Club
          </p>
          <div className="mt-4 h-2 w-52 overflow-hidden rounded-full bg-white/10">
            <div
              className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-teal-300 transition-all duration-75"
              style={{ width: `${bootProgress}%` }}
            />
          </div>
          <p className="mt-2 font-mono text-xs font-bold text-emerald-400">
            {bootProgress}%
          </p>
        </div>
      )}
    </div>
  );
}
