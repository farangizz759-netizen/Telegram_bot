import { useState } from 'react';
import {
  Award,
  BookOpen,
  Check,
  CheckCircle2,
  Copy,
  Disc,
  Flame,
  Gift,
  HeartHandshake,
  PlayCircle,
  Plus,
  Swords,
  Users,
  X,
} from 'lucide-react';
import {
  ENGLISH_LESSONS,
  PRIZE_IMAGE_URL,
  QUIZ_QUESTIONS,
  SPIN_SEGMENTS,
  WORD_PUZZLES,
  getRankInfo,
} from '../data/mockData';
import {
  ActiveSheet,
  LibraryBook,
  NotificationItem,
  OrderItem,
  SavedQuote,
} from '../types';

export interface BattleSectionItem {
  id: string;
  name: string;
}

export interface BattleStageItem {
  id: string;
  title: string;
  rewardLeaves: number;
  questions: { question: string; options: string[]; correctIndex: number }[];
}

export interface ServerBattle {
  id: string;
  title: string;
  sectionId?: string;
  passPercent?: number;
  timeLimitMinutes?: number;
  shuffleQuestions?: boolean;
  rewardLeaves: number;
  stages?: BattleStageItem[];
  questions: { question: string; options: string[]; correctIndex: number }[];
}

interface InteractiveSheetsProps {
  activeSheet: ActiveSheet;
  onClose: () => void;
  displayName: string;
  username: string;
  leaves: number;
  streakDays: number;
  onAddLeaves: (amount: number, reason: string) => void;
  battleSections?: BattleSectionItem[];
  serverBattles?: ServerBattle[];
  englishLessons?: {
    id: string;
    title: string;
    level: string;
    duration: string;
    summary: string;
    vocabulary: string[];
    rewardLeaves?: number;
    questions?: { question: string; options: string[]; correctIndex: number }[];
  }[];
  wordPuzzles?: {
    id?: string;
    word: string;
    scrambled: string;
    hint: string;
    rewardLeaves?: number;
  }[];
  spinSegments?: {
    id?: string;
    label: string;
    leaves: number;
    color: string;
  }[];
  battleProgress?: Record<string, string[]>;
  onCompleteBattle?: (
    battleId: string,
    stageId: string,
    correctCount: number,
    totalCount: number,
  ) => Promise<{
    passed: boolean;
    scorePercent: number;
    passPercent: number;
    awardedLeaves: number;
    alreadyCompleted: boolean;
  } | null>;
  dailyGoalMinutes: number;
  minutesReadToday: number;
  onUpdateGoal: (minutes: number) => void;
  onLogReadingMinutes: (minutes: number) => void;
  onDonate: (dollars: number) => void;
  friendsInvited: number;
  onInviteFriends: () => void;
  countdownLabel: string;
  notifications: NotificationItem[];
  onMarkAllRead: () => void;
  quotes: SavedQuote[];
  onAddQuote: (quote: Omit<SavedQuote, 'id'>) => void;
  orders: OrderItem[];
  activeBook: LibraryBook | null;
  reminderEnabled: boolean;
  reminderTime: string;
  onUpdateReminder: (enabled: boolean, time: string) => void;
  spinUsed: boolean;
  onMarkSpinUsed: () => void;
}

export function InteractiveSheets({
  activeSheet,
  onClose,
  displayName,
  username,
  leaves,
  streakDays,
  onAddLeaves,
  battleSections = [],
  serverBattles = [],
  englishLessons = [],
  wordPuzzles = [],
  spinSegments = [],
  battleProgress = {},
  onCompleteBattle,
  dailyGoalMinutes,
  minutesReadToday,
  onUpdateGoal,
  onLogReadingMinutes,
  onDonate,
  friendsInvited,
  onInviteFriends,
  countdownLabel,
  notifications,
  onMarkAllRead,
  quotes,
  onAddQuote,
  orders,
  activeBook,
  reminderEnabled,
  reminderTime,
  onUpdateReminder,
  spinUsed,
  onMarkSpinUsed,
}: InteractiveSheetsProps) {
  // English quiz state
  const [expandedEngId, setExpandedEngId] = useState<string | null>(null);
  const [activeEngId, setActiveEngId] = useState<string | null>(null);
  const [engQIdx, setEngQIdx] = useState(0);
  const [engSelected, setEngSelected] = useState<number | null>(null);
  const [engCorrect, setEngCorrect] = useState(0);
  const [engFinished, setEngFinished] = useState(false);

  // Battle state
  const [selectedSectionId, setSelectedSectionId] = useState<string>('all');
  const [selectedBattleId, setSelectedBattleId] = useState<string | null>(null);
  const [activeStageId, setActiveStageId] = useState<string | null>(null);
  const [quizIndex, setQuizIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [battleScore, setBattleScore] = useState(0);
  const [stageResult, setStageResult] = useState<{
    passed: boolean;
    scorePercent: number;
    passPercent: number;
    awardedLeaves: number;
    alreadyCompleted: boolean;
  } | null>(null);

  // English lessons state
  const [completedLessons, setCompletedLessons] = useState<string[]>([]);

  // Word scramble state
  const [puzzleIdx, setPuzzleIdx] = useState(0);
  const [guess, setGuess] = useState('');
  const [puzzleSolved, setPuzzleSolved] = useState(false);
  const [puzzleError, setPuzzleError] = useState(false);

  // Spin wheel state
  const [wheelRotation, setWheelRotation] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const [spinPrize, setSpinPrize] = useState<string | null>(null);

  // Quote form state
  const [quoteText, setQuoteText] = useState('');
  const [quoteBook, setQuoteBook] = useState('');
  const [quoteAuthor, setQuoteAuthor] = useState('');

  // Reader state
  const [readerLargeFont, setReaderLargeFont] = useState(false);
  const [copiedInvite, setCopiedInvite] = useState(false);

  if (!activeSheet || activeSheet === 'language' || activeSheet === 'admin') return null;

  const rank = getRankInfo(leaves);
  const filteredBattles =
    selectedSectionId === 'all'
      ? serverBattles
      : serverBattles.filter((b) => b.sectionId === selectedSectionId);
  const activeBattle =
    filteredBattles.find((b) => b.id === selectedBattleId) || filteredBattles[0] || null;
  const activeStages: BattleStageItem[] =
    activeBattle?.stages && activeBattle.stages.length > 0
      ? activeBattle.stages
      : activeBattle
        ? [
            {
              id: `${activeBattle.id}-st-1`,
              title: '1-bosqich',
              rewardLeaves: activeBattle.rewardLeaves,
              questions: activeBattle.questions,
            },
          ]
        : [];
  const activeStage = activeStages.find((s) => s.id === activeStageId) || null;
  const battleQuestions =
    activeStage && activeStage.questions.length > 0
      ? activeStage.questions
      : QUIZ_QUESTIONS;
  const safeQuizIdx = Math.min(quizIndex, battleQuestions.length - 1);
  const currentQuiz = battleQuestions[safeQuizIdx] || battleQuestions[0];
  const activePuzzles = wordPuzzles.length > 0 ? wordPuzzles : WORD_PUZZLES;
  const activeSpinSegments = spinSegments.length > 0 ? spinSegments : SPIN_SEGMENTS;
  const currentPuzzle = activePuzzles[puzzleIdx % activePuzzles.length];

  const handleAnswerQuiz = (optionIdx: number) => {
    if (selectedOption !== null) return;
    setSelectedOption(optionIdx);
    if (optionIdx === currentQuiz.correctIndex) {
      setBattleScore((s) => s + 1);
    }
  };

  const handleNextQuiz = async () => {
    setSelectedOption(null);
    if (safeQuizIdx < battleQuestions.length - 1) {
      setQuizIndex((i) => i + 1);
    } else if (activeBattle && activeStage && onCompleteBattle) {
      const res = await onCompleteBattle(
        activeBattle.id,
        activeStage.id,
        battleScore,
        battleQuestions.length,
      );
      if (res) {
        setStageResult(res);
      } else {
        setActiveStageId(null);
      }
      setQuizIndex(0);
    } else {
      setQuizIndex(0);
      setBattleScore(0);
      setActiveStageId(null);
      onClose();
    }
  };

  const handleCheckPuzzle = (e: React.FormEvent) => {
    e.preventDefault();
    if (guess.trim().toUpperCase() === currentPuzzle.answer) {
      setPuzzleSolved(true);
      setPuzzleError(false);
      onAddLeaves(20, `Solved "${currentPuzzle.answer}"`);
    } else {
      setPuzzleError(true);
    }
  };

  const handleSpin = () => {
    if (spinning || spinUsed) return;
    setSpinning(true);
    setSpinPrize(null);
    const segCount = activeSpinSegments.length;
    const winningIdx = Math.floor(Math.random() * segCount);
    const segmentAngle = 360 / segCount;
    const targetOffset = 360 - (winningIdx * segmentAngle + segmentAngle / 2);
    const newRotation = wheelRotation + 360 * 5 + targetOffset;
    setWheelRotation(newRotation);

    setTimeout(() => {
      const won = activeSpinSegments[winningIdx];
      setSpinning(false);
      setSpinPrize(won.label);
      onMarkSpinUsed();
      onAddLeaves(won.leaves, `Lucky Wheel (${won.label})`);
    }, 3100);
  };

  const sheetTitles: Record<Exclude<ActiveSheet, null | 'language' | 'admin'>, string> = {
    goal: 'Reading Goal',
    battle: 'Quiz Battle',
    english: 'English Book Club',
    game: 'Word Scramble',
    spin: 'Lucky Wheel',
    donate: 'Donate a Book',
    giveaway: 'Weekly Giveaway',
    notifications: 'Notifications',
    certificate: 'Season Certificate',
    orders: 'My Orders',
    quotes: 'Saved Quotes',
    stats: 'Reading Statistics',
    friends: 'Friend Network',
    reminders: 'Daily Reminders',
    reader: activeBook ? activeBook.title : 'Moonlight Reader',
  };

  const conicStops = activeSpinSegments.map((seg, i) => {
    const start = (i * 100) / activeSpinSegments.length;
    const end = ((i + 1) * 100) / activeSpinSegments.length;
    return `${seg.color} ${start}% ${end}%`;
  }).join(', ');

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/65 backdrop-blur-sm sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={sheetTitles[activeSheet]}
      onClick={onClose}
    >
      <div
        className="max-h-[86vh] w-full max-w-[390px] sm:max-w-md overflow-y-auto rounded-t-3xl sm:rounded-3xl border border-slate-200 dark:border-white/[0.1] bg-white dark:bg-[#131B2E] p-5 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mx-auto mb-3 h-1.5 w-10 rounded-full bg-slate-300 dark:bg-slate-700 sm:hidden" />

        <div className="flex items-center justify-between gap-3 border-b border-slate-100 dark:border-white/[0.06] pb-3">
          <h2 className="font-display text-base font-bold text-slate-900 dark:text-white truncate">
            {sheetTitles[activeSheet]}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100 dark:hover:bg-white/[0.06]"
            aria-label="Close modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-4">
          {/* 1. READING GOAL */}
          {activeSheet === 'goal' && (
            <div className="space-y-4">
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Set your daily reading rhythm. Reaching your goal each day strengthens your streak.
              </p>
              <div className="grid grid-cols-5 gap-2">
                {[10, 20, 30, 45, 60].map((mins) => (
                  <button
                    key={mins}
                    type="button"
                    onClick={() => onUpdateGoal(mins)}
                    className={`min-h-[46px] rounded-xl border font-mono text-xs font-bold tabular-nums transition-all ${
                      dailyGoalMinutes === mins
                        ? 'border-emerald-500 bg-emerald-500 text-slate-950'
                        : 'border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#0B101B]/60 text-slate-700 dark:text-slate-200'
                    }`}
                  >
                    {mins}m
                  </button>
                ))}
              </div>

              <div className="rounded-2xl border border-slate-200/80 dark:border-white/[0.08] bg-slate-50 dark:bg-[#0B101B]/60 p-4">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-600 dark:text-slate-300">Logged today</span>
                  <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">
                    {minutesReadToday} / {dailyGoalMinutes} min
                  </span>
                </div>
                <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-white/[0.08]">
                  <div
                    className="h-full rounded-full bg-emerald-500 transition-all duration-300"
                    style={{
                      width: `${Math.min(100, Math.round((minutesReadToday / dailyGoalMinutes) * 100))}%`,
                    }}
                  />
                </div>
                <button
                  type="button"
                  onClick={() => onLogReadingMinutes(10)}
                  className="mt-3 w-full min-h-[44px] rounded-xl bg-emerald-500 px-4 py-2.5 text-xs font-bold text-slate-950 hover:bg-emerald-400 transition-colors"
                >
                  Log +10 min Reading (+10 💊)
                </button>
              </div>
            </div>
          )}

          {/* 2. QUIZ BATTLE */}
          {activeSheet === 'battle' && (
            <div className="space-y-4">
              {!activeStageId && !stageResult && (
                <>
                  {/* Bo'limlar filtri */}
                  {battleSections.length > 0 && (
                    <div className="flex gap-1.5 overflow-x-auto pb-1">
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedSectionId('all');
                          setSelectedBattleId(null);
                        }}
                        className={`shrink-0 rounded-xl px-3 py-1.5 text-xs font-semibold ${
                          selectedSectionId === 'all'
                            ? 'bg-emerald-500 text-slate-950'
                            : 'bg-slate-100 dark:bg-white/5 text-slate-600 dark:text-slate-300'
                        }`}
                      >
                        Hammasi
                      </button>
                      {battleSections.map((sec) => (
                        <button
                          key={sec.id}
                          type="button"
                          onClick={() => {
                            setSelectedSectionId(sec.id);
                            setSelectedBattleId(null);
                          }}
                          className={`shrink-0 rounded-xl px-3 py-1.5 text-xs font-semibold ${
                            selectedSectionId === sec.id
                              ? 'bg-emerald-500 text-slate-950'
                              : 'bg-slate-100 dark:bg-white/5 text-slate-600 dark:text-slate-300'
                          }`}
                        >
                          {sec.name}
                        </button>
                      ))}
                    </div>
                  )}

                  {/* Test tanlash */}
                  {filteredBattles.length > 1 && (
                    <div className="flex gap-1.5 overflow-x-auto pb-1">
                      {filteredBattles.map((bt) => (
                        <button
                          key={bt.id}
                          type="button"
                          onClick={() => setSelectedBattleId(bt.id)}
                          className={`shrink-0 rounded-xl border px-3 py-1.5 text-xs font-semibold ${
                            activeBattle?.id === bt.id
                              ? 'border-emerald-500 bg-emerald-500/15 text-emerald-500'
                              : 'border-slate-200 dark:border-white/10 text-slate-500'
                          }`}
                        >
                          {bt.title}
                        </button>
                      ))}
                    </div>
                  )}

                  {/* Umumiy test nomi + Bo'lim + Bosqichlar */}
                  {activeBattle && (
                    <div className="space-y-3">
                      <div className="rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#0B101B]/60 p-3.5">
                        <div className="text-[11px] font-semibold text-emerald-500">
                          {battleSections.find((s) => s.id === activeBattle.sectionId)?.name ||
                            'Umumiy bo‘lim'}
                        </div>
                        <h3 className="mt-0.5 font-display text-sm font-bold text-slate-900 dark:text-white">
                          {activeBattle.title}
                        </h3>
                        <p className="mt-1 text-[11px] text-slate-500">
                          {activeStages.length} bosqich · O‘tish bali: {activeBattle.passPercent || 60}%
                          {activeBattle.timeLimitMinutes
                            ? ` · ${activeBattle.timeLimitMinutes} daq`
                            : ''}
                        </p>
                      </div>

                      <div className="space-y-2">
                        {activeStages.map((st, idx) => {
                          const completedIds = battleProgress[activeBattle.id] || [];
                          const isDone = completedIds.includes(st.id);
                          const prevDone =
                            idx === 0 || completedIds.includes(activeStages[idx - 1].id);
                          const unlocked = prevDone;

                          return (
                            <div
                              key={st.id}
                              className={`flex items-center justify-between gap-3 rounded-2xl border p-3.5 ${
                                unlocked
                                  ? 'border-slate-200 dark:border-white/10 bg-white dark:bg-[#0B101B]/60'
                                  : 'border-slate-200/50 dark:border-white/5 bg-slate-100/60 dark:bg-white/[0.02] opacity-60'
                              }`}
                            >
                              <div className="min-w-0">
                                <div className="truncate text-xs font-bold text-slate-900 dark:text-white">
                                  {isDone ? '✅ ' : unlocked ? '▶️ ' : '🔒 '}
                                  {st.title}
                                </div>
                                <div className="text-[11px] text-slate-500 mt-0.5">
                                  {st.questions.length} savol · Mukofot:{' '}
                                  <span className="text-emerald-500 font-semibold">
                                    +{st.rewardLeaves} 💊
                                  </span>
                                </div>
                              </div>
                              <button
                                type="button"
                                disabled={!unlocked || st.questions.length === 0}
                                onClick={() => {
                                  setActiveStageId(st.id);
                                  setQuizIndex(0);
                                  setSelectedOption(null);
                                  setBattleScore(0);
                                  setStageResult(null);
                                }}
                                className="shrink-0 rounded-xl bg-emerald-500 px-3 py-2 text-xs font-bold text-slate-950 hover:bg-emerald-400 disabled:opacity-40"
                              >
                                {isDone ? 'Qayta' : unlocked ? 'Boshlash' : 'Qulflangan'}
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </>
              )}

              {stageResult && (
                <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-5 text-center space-y-3">
                  <div className="text-2xl">{stageResult.passed ? '🎉' : '😔'}</div>
                  <h3 className="font-display text-base font-bold">
                    {stageResult.passed ? 'Bosqichdan o‘tdingiz!' : 'O‘tish baliga yetmadi'}
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-300">
                    Natija: <b>{stageResult.scorePercent}%</b> (Talab: {stageResult.passPercent}%)
                    {stageResult.awardedLeaves > 0 && (
                      <>
                        <br />
                        Mukofot: <b className="text-emerald-500">+{stageResult.awardedLeaves} 💊</b>
                      </>
                    )}
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setStageResult(null);
                      setActiveStageId(null);
                    }}
                    className="w-full rounded-xl bg-emerald-500 py-2.5 text-xs font-bold text-slate-950"
                  >
                    Bosqichlarga qaytish
                  </button>
                </div>
              )}

              {activeStageId && !stageResult && (
                <>
                  <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                    <span className="inline-flex items-center gap-1.5 font-semibold text-emerald-600 dark:text-emerald-400">
                      <Swords className="h-4 w-4" />
                      {activeStage?.title} · {safeQuizIdx + 1}/{battleQuestions.length}
                    </span>
                    <span className="font-mono tabular-nums">To‘g‘ri: {battleScore}</span>
                  </div>

                  <p className="font-display text-sm font-bold leading-relaxed text-slate-900 dark:text-white">
                    {currentQuiz.question}
                  </p>

                  <div className="space-y-2">
                    {currentQuiz.options.map((opt, idx) => {
                      const isPicked = selectedOption === idx;
                      const isCorrect = idx === currentQuiz.correctIndex;
                      const showFeedback = selectedOption !== null;

                      let style =
                        'border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#0B101B]/60 text-slate-800 dark:text-slate-100';
                      if (showFeedback && isCorrect) {
                        style =
                          'border-emerald-500 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300';
                      } else if (showFeedback && isPicked && !isCorrect) {
                        style =
                          'border-rose-500/70 bg-rose-500/15 text-rose-700 dark:text-rose-300';
                      }

                      return (
                        <button
                          key={opt}
                          type="button"
                          disabled={selectedOption !== null}
                          onClick={() => handleAnswerQuiz(idx)}
                          className={`flex min-h-[46px] w-full items-center justify-between rounded-xl border px-3.5 py-2.5 text-left text-xs font-medium transition-colors ${style}`}
                        >
                          <span>{opt}</span>
                          {showFeedback && isCorrect && (
                            <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />
                          )}
                        </button>
                      );
                    })}
                  </div>

                  {selectedOption !== null && (
                    <button
                      type="button"
                      onClick={handleNextQuiz}
                      className="w-full min-h-[46px] rounded-xl bg-emerald-500 px-4 py-2.5 text-xs font-bold text-slate-950 hover:bg-emerald-400"
                    >
                      {safeQuizIdx < battleQuestions.length - 1 ? 'Keyingi savol' : 'Yakunlash'}
                    </button>
                  )}
                </>
              )}
            </div>
          )}

          {/* 3. ENGLISH MINI-LESSONS & QUIZ */}
          {activeSheet === 'english' && (() => {
            const list = englishLessons.length > 0 ? englishLessons : ENGLISH_LESSONS;
            const activeLesson = activeEngId ? list.find((l) => l.id === activeEngId) : null;
            const questions = activeLesson && 'questions' in activeLesson && Array.isArray(activeLesson.questions)
              ? activeLesson.questions
              : [];

            if (activeLesson && questions.length > 0) {
              const q = questions[Math.min(engQIdx, questions.length - 1)];
              const reward = ('rewardLeaves' in activeLesson && activeLesson.rewardLeaves) ? activeLesson.rewardLeaves : 20;

              if (engFinished) {
                const passed = engCorrect >= Math.ceil(questions.length * 0.6);
                return (
                  <div className="space-y-4 text-center py-4">
                    <p className="text-3xl">{passed ? '🎉' : '📚'}</p>
                    <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                      {passed ? 'Tabriklaymiz! Testdan o‘tdingiz!' : 'Yana bir bor urinib ko‘ring'}
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Natija: {engCorrect} / {questions.length} to‘g‘ri javob
                    </p>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setActiveEngId(null);
                          setEngFinished(false);
                        }}
                        className="flex-1 rounded-xl border border-slate-200 dark:border-white/10 py-2.5 text-xs font-bold text-slate-700 dark:text-slate-200"
                      >
                        Darslarga qaytish
                      </button>
                      {!passed && (
                        <button
                          type="button"
                          onClick={() => {
                            setEngQIdx(0);
                            setEngSelected(null);
                            setEngCorrect(0);
                            setEngFinished(false);
                          }}
                          className="flex-1 rounded-xl bg-emerald-500 py-2.5 text-xs font-bold text-slate-950"
                        >
                          Qayta urinish
                        </button>
                      )}
                    </div>
                  </div>
                );
              }

              return (
                <div className="space-y-3">
                  <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                    <button
                      type="button"
                      onClick={() => setActiveEngId(null)}
                      className="font-semibold text-emerald-500 hover:underline"
                    >
                      ← Orqaga
                    </button>
                    <span>
                      Savol {engQIdx + 1} / {questions.length}
                    </span>
                  </div>
                  <div className="rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/[0.03] p-4">
                    <p className="text-sm font-bold text-slate-900 dark:text-white">{q.question}</p>
                  </div>
                  <div className="space-y-2">
                    {q.options.map((opt, idx) => {
                      const isPicked = engSelected === idx;
                      const isRight = idx === q.correctIndex;
                      let cls =
                        'border-slate-200 dark:border-white/10 bg-white dark:bg-[#0B101B] text-slate-800 dark:text-slate-200';
                      if (engSelected !== null) {
                        if (isRight) cls = 'border-emerald-500 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300';
                        else if (isPicked) cls = 'border-rose-500 bg-rose-500/15 text-rose-700 dark:text-rose-300';
                      }
                      return (
                        <button
                          key={idx}
                          type="button"
                          disabled={engSelected !== null}
                          onClick={() => {
                            setEngSelected(idx);
                            if (idx === q.correctIndex) setEngCorrect((c) => c + 1);
                          }}
                          className={`w-full rounded-xl border px-3.5 py-2.5 text-left text-xs font-semibold transition-colors ${cls}`}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                  {engSelected !== null && (
                    <button
                      type="button"
                      onClick={() => {
                        if (engQIdx < questions.length - 1) {
                          setEngQIdx((i) => i + 1);
                          setEngSelected(null);
                        } else {
                          const finalCorrect = engCorrect;
                          const passed = finalCorrect >= Math.ceil(questions.length * 0.6);
                          if (passed && !completedLessons.includes(activeLesson.id)) {
                            setCompletedLessons((prev) => [...prev, activeLesson.id]);
                            onAddLeaves(reward, `English: ${activeLesson.title}`);
                          }
                          setEngFinished(true);
                        }
                      }}
                      className="w-full min-h-[46px] rounded-xl bg-emerald-500 px-4 py-2.5 text-xs font-bold text-slate-950 hover:bg-emerald-400"
                    >
                      {engQIdx < questions.length - 1 ? 'Keyingi savol' : 'Yakunlash'}
                    </button>
                  )}
                </div>
              );
            }

            return (
              <div className="space-y-3">
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Ingliz tili darslari va testlar — testdan o‘tib +{20} 💊 oling.
                </p>
                {list.map((lesson) => {
                  const done = completedLessons.includes(lesson.id);
                  const hasQuiz = 'questions' in lesson && Array.isArray(lesson.questions) && lesson.questions.length > 0;
                  return (
                    <div
                      key={lesson.id}
                      onClick={() =>
                        setExpandedEngId((prev) => (prev === lesson.id ? null : lesson.id))
                      }
                      className="cursor-pointer rounded-2xl border border-slate-200/80 dark:border-white/[0.08] bg-slate-50 dark:bg-[#0B101B]/60 p-4"
                    >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="font-display text-sm font-bold text-slate-900 dark:text-white">
                          {lesson.title}
                        </p>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400">
                          {lesson.duration} · +{lesson.reward} 💊
                        </p>
                      </div>
                      <PlayCircle className="h-5 w-5 text-sky-500 shrink-0" />
                    </div>
                    <p className="mt-2 text-xs text-slate-700 dark:text-slate-200">
                      <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                        {lesson.word}:
                      </span>{' '}
                      {lesson.definition}
                    </p>
                    <p className="mt-1 text-[11px] italic text-slate-500 dark:text-slate-400">
                      “{lesson.example}”
                    </p>
                    <div className="mt-3 flex gap-2">
                      {hasQuiz && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setActiveEngId(lesson.id);
                            setEngQIdx(0);
                            setEngSelected(null);
                            setEngCorrect(0);
                            setEngFinished(false);
                          }}
                          className="flex-1 min-h-[42px] rounded-xl bg-emerald-500 px-3 py-2 text-xs font-bold text-slate-950 hover:bg-emerald-400"
                        >
                          {done
                            ? 'Testni qayta ishlash'
                            : `Testni boshlash (+${('rewardLeaves' in lesson && lesson.rewardLeaves) ? lesson.rewardLeaves : 20} 💊)`}
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setExpandedEngId((prev) => (prev === lesson.id ? null : lesson.id));
                        }}
                        className="px-3 min-h-[42px] rounded-xl border border-emerald-500/40 bg-emerald-500/10 text-xs font-bold text-emerald-600 dark:text-emerald-400"
                      >
                        {expandedEngId === lesson.id ? 'Yopish' : 'Qo‘llanma'}
                      </button>
                    </div>
                    {expandedEngId === lesson.id && (
                      <div className="mt-3 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0B101B] p-3.5 text-[13px] leading-relaxed text-slate-700 dark:text-slate-200 space-y-2.5">
                        <p className="whitespace-pre-wrap">{lesson.summary}</p>
                        {Array.isArray(lesson.vocabulary) && lesson.vocabulary.length > 0 && (
                          <div className="flex flex-wrap gap-1.5 pt-1">
                            {lesson.vocabulary.map((word) => (
                              <span
                                key={word}
                                className="rounded-md bg-emerald-500/15 px-2 py-0.5 text-[11px] font-semibold text-emerald-700 dark:text-emerald-300"
                              >
                                {word}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          );
          })()}

          {/* 4. WORD SCRAMBLE GAME */}
          {activeSheet === 'game' && (
            <div className="space-y-4">
              <div className="rounded-2xl border border-amber-500/30 bg-amber-500/10 p-4 text-center">
                <p className="text-[11px] font-semibold text-amber-700 dark:text-amber-300">
                  Unscramble the literary word
                </p>
                <p className="mt-2 font-mono text-2xl font-bold tracking-[0.25em] text-slate-900 dark:text-white">
                  {currentPuzzle.scrambled}
                </p>
                <p className="mt-2 text-xs text-slate-600 dark:text-slate-300">
                  Hint: {currentPuzzle.hint}
                </p>
              </div>

              <form onSubmit={handleCheckPuzzle} className="space-y-3">
                <input
                  type="text"
                  value={guess}
                  onChange={(e) => {
                    setGuess(e.target.value);
                    setPuzzleError(false);
                  }}
                  disabled={puzzleSolved}
                  placeholder="Type your answer..."
                  className="min-h-[46px] w-full rounded-xl border border-slate-200 dark:border-white/[0.12] bg-slate-50 dark:bg-[#0B101B] px-3.5 text-sm font-semibold uppercase tracking-wider text-slate-900 dark:text-white focus:border-emerald-500 focus:outline-none"
                />
                {puzzleError && (
                  <p className="text-xs font-medium text-rose-500">
                    Not quite — check the hint and letter count!
                  </p>
                )}
                {puzzleSolved ? (
                  <button
                    type="button"
                    onClick={() => {
                      setPuzzleIdx((i) => (i + 1) % activePuzzles.length);
                      setGuess('');
                      setPuzzleSolved(false);
                    }}
                    className="w-full min-h-[46px] rounded-xl bg-emerald-500 px-4 py-2.5 text-xs font-bold text-slate-950"
                  >
                    Solved (+20 💊) · Next Word
                  </button>
                ) : (
                  <button
                    type="submit"
                    className="w-full min-h-[46px] rounded-xl bg-emerald-500 px-4 py-2.5 text-xs font-bold text-slate-950 hover:bg-emerald-400"
                  >
                    Check Word (+20 💊)
                  </button>
                )}
              </form>
            </div>
          )}

          {/* 5. LUCKY SPIN WHEEL */}
          {activeSheet === 'spin' && (
            <div className="flex flex-col items-center space-y-4">
              <div className="relative flex items-center justify-center">
                {/* Pointer */}
                <div
                  className="absolute -top-2 z-10 h-5 w-4 bg-amber-400 shadow-md"
                  style={{ clipPath: 'polygon(50% 100%, 0 0, 100% 0)' }}
                  aria-hidden="true"
                />

                <div
                  className="relative h-56 w-56 rounded-full border-4 border-amber-400/70 shadow-xl"
                  style={{
                    background: `conic-gradient(${conicStops})`,
                    transform: `rotate(${wheelRotation}deg)`,
                    transition: 'transform 3s cubic-bezier(0.16, 1, 0.3, 1)',
                  }}
                >
                  {activeSpinSegments.map((seg, idx) => {
                    const angle = idx * (360 / activeSpinSegments.length) + (180 / activeSpinSegments.length);
                    return (
                      <div
                        key={seg.label + idx}
                        className="absolute inset-0 flex items-start justify-center pt-4"
                        style={{ transform: `rotate(${angle}deg)` }}
                      >
                        <span className="font-mono text-[11px] font-bold text-white drop-shadow">
                          {seg.label}
                        </span>
                      </div>
                    );
                  })}
                  <div className="absolute left-1/2 top-1/2 flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-amber-400 bg-[#0B101B] text-emerald-400 shadow">
                    <Disc className="h-5 w-5" />
                  </div>
                </div>
              </div>

              {spinPrize && (
                <p className="font-display text-sm font-bold text-emerald-600 dark:text-emerald-400">
                  You won {spinPrize}!
                </p>
              )}

              <button
                type="button"
                disabled={spinning || spinUsed}
                onClick={handleSpin}
                className="w-full min-h-[48px] rounded-xl bg-emerald-500 px-4 py-3 text-xs font-bold text-slate-950 hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-45 transition-all"
              >
                {spinning
                  ? 'Spinning...'
                  : spinUsed
                  ? 'Today’s Free Spin Claimed'
                  : 'Spin Lucky Wheel'}
              </button>
            </div>
          )}

          {/* 6. DONATE */}
          {activeSheet === 'donate' && (
            <div className="space-y-4">
              <div className="flex items-start gap-3 rounded-2xl border border-emerald-500/25 bg-emerald-500/10 p-3.5">
                <HeartHandshake className="h-5 w-5 text-emerald-500 shrink-0 mt-0.5" />
                <p className="text-xs leading-relaxed text-slate-700 dark:text-slate-200">
                  Every $10 funds a new hardcover book for a community reading corner. Choose a contribution below to add to today’s batch.
                </p>
              </div>
              <div className="grid grid-cols-3 gap-2.5">
                {[5, 10, 25].map((amt) => (
                  <button
                    key={amt}
                    type="button"
                    onClick={() => {
                      onDonate(amt);
                      onClose();
                    }}
                    className="flex min-h-[56px] flex-col items-center justify-center rounded-2xl border border-slate-200 dark:border-white/[0.1] bg-slate-50 dark:bg-[#0B101B]/60 p-3 hover:border-emerald-500 transition-colors"
                  >
                    <span className="font-mono text-base font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">
                      ${amt}
                    </span>
                    <span className="text-[10px] text-slate-500 dark:text-slate-400">
                      +{amt * 2} 💊 bonus
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* 7. GIVEAWAY DETAILS */}
          {activeSheet === 'giveaway' && (
            <div className="space-y-4">
              <div className="overflow-hidden rounded-2xl border border-slate-200 dark:border-white/[0.08]">
                <img
                  src={PRIZE_IMAGE_URL}
                  alt="Hardcover Book Prize"
                  referrerPolicy="no-referrer"
                  className="h-44 w-full object-cover"
                />
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="inline-flex items-center gap-1.5 font-semibold text-amber-600 dark:text-amber-400">
                  <Gift className="h-4 w-4" />
                  Ends in {countdownLabel}
                </span>
                <span className="font-mono font-bold text-slate-700 dark:text-slate-200 tabular-nums">
                  {friendsInvited}/5 friends
                </span>
              </div>
              <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                Invite 5 readers to medical_esp via your personal Telegram link before Sunday midnight to unlock a verified entry for this week’s collector hardcover edition.
              </p>
              <button
                type="button"
                onClick={onInviteFriends}
                className="w-full min-h-[46px] rounded-xl bg-emerald-500 px-4 py-3 text-xs font-bold text-slate-950 hover:bg-emerald-400"
              >
                Invite Friends (+25 💊 each)
              </button>
            </div>
          )}

          {/* 8. NOTIFICATIONS */}
          {activeSheet === 'notifications' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs text-slate-500 dark:text-slate-400">
                  Recent activity
                </span>
                <button
                  type="button"
                  onClick={onMarkAllRead}
                  className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 hover:underline"
                >
                  Mark all read
                </button>
              </div>
              <div className="space-y-2">
                {notifications.map((n) => (
                  <div
                    key={n.id}
                    className={`rounded-2xl border p-3.5 ${
                      n.unread
                        ? 'border-emerald-500/35 bg-emerald-500/8'
                        : 'border-slate-200/70 dark:border-white/[0.06] bg-slate-50 dark:bg-[#0B101B]/60'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p className="font-display text-xs font-bold text-slate-900 dark:text-white">
                        {n.title}
                      </p>
                      <span className="text-[10px] text-slate-400 tabular-nums">
                        {n.timeAgo}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
                      {n.body}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 9. SEASON CERTIFICATE */}
          {activeSheet === 'certificate' && (
            <div className="space-y-4">
              <div className="rounded-2xl border border-amber-500/40 bg-gradient-to-br from-slate-900 via-[#131B2E] to-emerald-950 p-5 text-white shadow-lg">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-mono uppercase tracking-widest text-amber-400">
                    medical_esp · Season IV
                  </span>
                  <Award className="h-5 w-5 text-amber-400" />
                </div>
                <p className="mt-4 text-xs text-slate-300">Awarded to</p>
                <p className="font-display text-xl font-bold text-white">{displayName}</p>
                <p className="mt-1 text-xs text-emerald-300">
                  {rank.current.name} Reader · {leaves.toLocaleString()} 💊 earned
                </p>
                <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-3 text-[11px] text-slate-400">
                  <span>@{username}</span>
                  <span>Streak: {streakDays}d</span>
                </div>
              </div>
            </div>
          )}

          {/* 10. MY ORDERS */}
          {activeSheet === 'orders' && (
            <div className="space-y-3">
              {orders.length === 0 ? (
                <p className="rounded-2xl border border-dashed border-slate-300 dark:border-white/[0.12] p-6 text-center text-xs text-slate-500 dark:text-slate-400">
                  No physical rewards redeemed yet. Visit the Shop tab to browse Saturday deliveries.
                </p>
              ) : (
                orders.map((order) => (
                  <div
                    key={order.id}
                    className="rounded-2xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#0B101B]/60 p-3.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p className="font-display text-xs font-bold text-slate-900 dark:text-white">
                        {order.title}
                      </p>
                      <span className="font-mono text-xs font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">
                        {order.leavesSpent.toLocaleString()} 💊
                      </span>
                    </div>
                    <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                      {order.status} · {order.date}
                    </p>
                  </div>
                ))
              )}
            </div>
          )}

          {/* 11. SAVED QUOTES */}
          {activeSheet === 'quotes' && (
            <div className="space-y-4">
              <div className="space-y-2.5">
                {quotes.map((q) => (
                  <blockquote
                    key={q.id}
                    className="rounded-2xl border border-slate-200/80 dark:border-white/[0.08] bg-slate-50 dark:bg-[#0B101B]/60 p-3.5"
                  >
                    <p className="text-xs italic leading-relaxed text-slate-800 dark:text-slate-100">
                      “{q.text}”
                    </p>
                    <footer className="mt-2 text-[11px] text-slate-500 dark:text-slate-400">
                      {q.book} · {q.author}
                    </footer>
                  </blockquote>
                ))}
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!quoteText.trim()) return;
                  onAddQuote({
                    text: quoteText.trim(),
                    book: quoteBook.trim() || 'Personal Journal',
                    author: quoteAuthor.trim() || displayName,
                  });
                  setQuoteText('');
                  setQuoteBook('');
                  setQuoteAuthor('');
                }}
                className="space-y-2 border-t border-slate-100 dark:border-white/[0.06] pt-3"
              >
                <p className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                  Save a new quote
                </p>
                <input
                  type="text"
                  value={quoteText}
                  onChange={(e) => setQuoteText(e.target.value)}
                  placeholder="Quote text..."
                  className="min-h-[42px] w-full rounded-xl border border-slate-200 dark:border-white/[0.1] bg-slate-50 dark:bg-[#0B101B] px-3 text-xs text-slate-900 dark:text-white focus:border-emerald-500 focus:outline-none"
                />
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    value={quoteBook}
                    onChange={(e) => setQuoteBook(e.target.value)}
                    placeholder="Book title"
                    className="min-h-[40px] rounded-xl border border-slate-200 dark:border-white/[0.1] bg-slate-50 dark:bg-[#0B101B] px-3 text-xs text-slate-900 dark:text-white focus:border-emerald-500 focus:outline-none"
                  />
                  <input
                    type="text"
                    value={quoteAuthor}
                    onChange={(e) => setQuoteAuthor(e.target.value)}
                    placeholder="Author"
                    className="min-h-[40px] rounded-xl border border-slate-200 dark:border-white/[0.1] bg-slate-50 dark:bg-[#0B101B] px-3 text-xs text-slate-900 dark:text-white focus:border-emerald-500 focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  className="flex w-full min-h-[42px] items-center justify-center gap-1.5 rounded-xl bg-emerald-500 px-3 py-2 text-xs font-bold text-slate-950"
                >
                  <Plus className="h-4 w-4" />
                  Save Quote
                </button>
              </form>
            </div>
          )}

          {/* 12. STATISTICS */}
          {activeSheet === 'stats' && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-2.5">
                <div className="rounded-2xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#0B101B]/60 p-3.5">
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">Today</p>
                  <p className="mt-1 font-mono text-xl font-bold text-slate-900 dark:text-white tabular-nums">
                    {minutesReadToday} min
                  </p>
                </div>
                <div className="rounded-2xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#0B101B]/60 p-3.5">
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">Current Streak</p>
                  <p className="mt-1 inline-flex items-center gap-1.5 font-mono text-xl font-bold text-amber-500 tabular-nums">
                    <Flame className="h-4 w-4" />
                    {streakDays}d
                  </p>
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#0B101B]/60 p-4">
                <p className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                  This week (minutes)
                </p>
                <div className="mt-4 grid h-28 grid-cols-7 items-end gap-2">
                  {[
                    { day: 'S', mins: 12 },
                    { day: 'M', mins: 18 },
                    { day: 'T', mins: 8 },
                    { day: 'W', mins: 24 },
                    { day: 'T', mins: 15 },
                    { day: 'F', mins: 20 },
                    { day: 'S', mins: Math.max(5, minutesReadToday) },
                  ].map((bar, i) => (
                    <div key={i} className="flex flex-col items-center gap-1.5">
                      <div className="flex h-20 w-full items-end rounded-lg bg-slate-200/70 dark:bg-white/[0.05] p-0.5">
                        <div
                          className={`w-full rounded-md ${
                            i === 6 ? 'bg-amber-500' : 'bg-emerald-500'
                          }`}
                          style={{ height: `${Math.min(100, (bar.mins / 35) * 100)}%` }}
                        />
                      </div>
                      <span className="text-[10px] font-medium text-slate-500 dark:text-slate-400">
                        {bar.day}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* 13. FRIEND NETWORK */}
          {activeSheet === 'friends' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between rounded-2xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#0B101B]/60 p-3.5">
                <div className="flex items-center gap-2.5">
                  <Users className="h-5 w-5 text-emerald-500" />
                  <div>
                    <p className="font-display text-sm font-bold text-slate-900 dark:text-white tabular-nums">
                      {friendsInvited} Friends Joined
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      Earn +25 💊 per active reader invited
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <input
                  readOnly
                  value={`t.me/medical_esp_bot?start=${username}`}
                  aria-label="Referral link"
                  className="min-h-[44px] flex-1 rounded-xl border border-slate-200 dark:border-white/[0.1] bg-slate-50 dark:bg-[#0B101B] px-3 font-mono text-xs text-slate-600 dark:text-slate-300"
                />
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard?.writeText(`https://t.me/medical_esp_bot?start=${username}`);
                    setCopiedInvite(true);
                    onInviteFriends();
                    setTimeout(() => setCopiedInvite(false), 2000);
                  }}
                  className="flex min-h-[44px] items-center gap-1.5 rounded-xl bg-emerald-500 px-3.5 text-xs font-bold text-slate-950"
                >
                  {copiedInvite ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                  <span>{copiedInvite ? 'Copied' : 'Invite'}</span>
                </button>
              </div>
            </div>
          )}

          {/* 14. REMINDERS */}
          {activeSheet === 'reminders' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between rounded-2xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#0B101B]/60 p-4">
                <div>
                  <p className="font-display text-sm font-bold text-slate-900 dark:text-white">
                    Evening Reading Ping
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Telegram bot reminder before streak resets
                  </p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={reminderEnabled}
                  onClick={() => onUpdateReminder(!reminderEnabled, reminderTime)}
                  className={`relative h-7 w-12 rounded-full transition-colors ${
                    reminderEnabled ? 'bg-emerald-500' : 'bg-slate-300 dark:bg-slate-700'
                  }`}
                >
                  <span
                    className={`block h-5 w-5 rounded-full bg-white shadow transition-transform ${
                      reminderEnabled ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>

              <label className="block">
                <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                  Preferred Time
                </span>
                <input
                  type="time"
                  value={reminderTime}
                  onChange={(e) => onUpdateReminder(reminderEnabled, e.target.value)}
                  className="mt-1.5 min-h-[44px] w-full rounded-xl border border-slate-200 dark:border-white/[0.1] bg-slate-50 dark:bg-[#0B101B] px-3.5 font-mono text-sm text-slate-900 dark:text-white"
                />
              </label>
            </div>
          )}

          {/* 15. MOONLIGHT E-READER */}
          {activeSheet === 'reader' && activeBook && (
            <div className="space-y-4">
              <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                <span>{activeBook.excerptTitle}</span>
                <button
                  type="button"
                  onClick={() => setReaderLargeFont((v) => !v)}
                  className="rounded-lg border border-slate-200 dark:border-white/[0.1] px-2.5 py-1 font-semibold text-slate-700 dark:text-slate-200"
                >
                  {readerLargeFont ? 'A-' : 'A+'}
                </button>
              </div>

              <div className="space-y-3 rounded-2xl border border-slate-200/80 dark:border-white/[0.08] bg-slate-50 dark:bg-[#0B101B]/80 p-4">
                {activeBook.excerptBody.map((para, idx) => (
                  <p
                    key={idx}
                    className={`leading-relaxed text-slate-800 dark:text-slate-200 ${
                      readerLargeFont ? 'text-base' : 'text-sm'
                    }`}
                  >
                    {para}
                  </p>
                ))}
              </div>

              <button
                type="button"
                onClick={() => {
                  onLogReadingMinutes(10);
                  onClose();
                }}
                className="flex w-full min-h-[46px] items-center justify-center gap-2 rounded-xl bg-emerald-500 px-4 py-3 text-xs font-bold text-slate-950 hover:bg-emerald-400"
              >
                <BookOpen className="h-4 w-4" />
                <span>Finish Sample Chapter (+10 💊)</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
