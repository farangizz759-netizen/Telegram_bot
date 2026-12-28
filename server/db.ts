import fs from 'fs';
import path from 'path';

export type Lang = 'uz' | 'ru' | 'en';

export type RankKey = 'beginner' | 'apprentice' | 'reader' | 'thinker' | 'author';

export interface UserRecord {
  telegramId: number;
  firstName: string;
  username?: string;
  language: Lang;
  leaves: number;
  referralsCount: number;
  referredBy?: number;
  streakDays: number;
  readingMinutesToday: number;
  totalReadingMinutes: number;
  onboardingDone: boolean;
  awaitingInput:
    | null
    | 'feedback'
    | 'book_suggestion'
    | 'admin_broadcast'
    | 'admin_broadcast_confirm'
    | 'admin_add_coins';
  createdAt: string;
  updatedAt: string;
}

export interface FeedbackRecord {
  id: string;
  telegramId: number;
  type: 'feedback' | 'book_suggestion';
  text: string;
  createdAt: string;
}

export interface BookRecord {
  id: string;
  title: string;
  author: string;
  category: 'Classics' | 'Bestsellers';
  priceLeaves: number;
  discountPercent: number;
  stock: number;
  coverUrl?: string;
  pdfUrl?: string;
  soldOut: boolean;
  description: string;
  createdAt: string;
}

export interface OrderRecord {
  id: string;
  telegramId: number;
  userName: string;
  bookId: string;
  bookTitle: string;
  leavesSpent: number;
  status: 'Scheduled for Saturday' | 'Delivered';
  createdAt: string;
}

export interface BattleSection {
  id: string;
  name: string;
  createdAt: string;
}

export interface BattleQuestion {
  question: string;
  options: string[];
  correctIndex: number;
}

export interface BattleStage {
  id: string;
  title: string;
  rewardLeaves: number;
  questions: BattleQuestion[];
}

export interface BattleRecord {
  id: string;
  title: string;
  sectionId: string;
  passPercent: number;
  timeLimitMinutes: number;
  shuffleQuestions: boolean;
  rewardLeaves: number;
  active: boolean;
  stages: BattleStage[];
  questions: BattleQuestion[];
  createdAt: string;
}

export interface EnglishLessonRecord {
  id: string;
  title: string;
  level: string;
  duration: string;
  summary: string;
  vocabulary: string[];
  rewardLeaves: number;
  questions?: BattleQuestion[];
  active: boolean;
  createdAt: string;
}

export interface WordPuzzleRecord {
  id: string;
  word: string;
  scrambled: string;
  hint: string;
  rewardLeaves: number;
  active: boolean;
}

export interface SpinSegmentRecord {
  id: string;
  label: string;
  leaves: number;
  color: string;
}

interface DbSchema {
  users: Record<string, UserRecord>;
  feedbacks: FeedbackRecord[];
  books: BookRecord[];
  orders: OrderRecord[];
  sections: BattleSection[];
  battles: BattleRecord[];
  englishLessons: EnglishLessonRecord[];
  wordPuzzles: WordPuzzleRecord[];
  spinSegments: SpinSegmentRecord[];
  userBattleProgress: Record<string, Record<string, string[]>>;
}

const DATA_DIR = process.env.DATA_DIR
  ? path.resolve(process.env.DATA_DIR)
  : path.resolve(process.cwd(), 'server', 'data');
const DB_PATH = path.join(DATA_DIR, 'db.json');

const RANK_THRESHOLDS: { key: RankKey; minLeaves: number }[] = [
  { key: 'beginner', minLeaves: 0 },
  { key: 'apprentice', minLeaves: 250 },
  { key: 'reader', minLeaves: 1000 },
  { key: 'thinker', minLeaves: 5000 },
  { key: 'author', minLeaves: 15000 },
];

const SEED_BOOKS: BookRecord[] = [
  {
    id: 'shop-1',
    title: 'Small Habits, Quiet Shifts',
    author: 'Nadia Karimova',
    category: 'Bestsellers',
    priceLeaves: 17000,
    discountPercent: 0,
    stock: 10,
    coverUrl: '/src/assets/images/book_midnight_habits_1797048505205.jpg',
    soldOut: false,
    description:
      'A practical guide to turning ten minutes of nightly reading into an unbreakable lifelong ritual.',
    createdAt: '2026-12-01T00:00:00.000Z',
  },
  {
    id: 'shop-2',
    title: 'The Astrolabe of Samarkand',
    author: 'Rustam Alimov',
    category: 'Classics',
    priceLeaves: 24500,
    discountPercent: 0,
    stock: 5,
    coverUrl: '/src/assets/images/book_emerald_alchemist_1797048505499.jpg',
    soldOut: false,
    description:
      'An illustrated fable following a young astronomer across caravan libraries in search of a lost star map.',
    createdAt: '2026-12-01T00:00:00.000Z',
  },
  {
    id: 'shop-3',
    title: 'Meditations',
    author: 'Marcus Aurelius',
    category: 'Classics',
    priceLeaves: 21000,
    discountPercent: 0,
    stock: 0,
    coverUrl: '/src/assets/images/book_navy_meditations_1797048505898.jpg',
    soldOut: true,
    description: 'Classic stoic reflections on discipline, clarity, and inner resilience.',
    createdAt: '2026-12-01T00:00:00.000Z',
  },
  {
    id: 'shop-4',
    title: 'Letters from a Stoic',
    author: 'Seneca',
    category: 'Classics',
    priceLeaves: 19500,
    discountPercent: 10,
    stock: 8,
    coverUrl: '/src/assets/images/book_charcoal_letters_1797048506332.jpg',
    soldOut: false,
    description: 'Timeless letters on wisdom, focus, and making the most of every day.',
    createdAt: '2026-12-01T00:00:00.000Z',
  },
];

const SEED_SECTIONS: BattleSection[] = [
  { id: 'sec-med', name: '🩺 Tibbiyot', createdAt: '2026-12-01T00:00:00.000Z' },
  { id: 'sec-lit', name: '📚 Mutolaa', createdAt: '2026-12-01T00:00:00.000Z' },
];

const SEED_BATTLES: BattleRecord[] = [
  {
    id: 'battle-1',
    title: 'Tibbiyot & Mutolaa Viktorinasi',
    sectionId: 'sec-med',
    passPercent: 60,
    timeLimitMinutes: 5,
    shuffleQuestions: false,
    rewardLeaves: 25,
    active: true,
    stages: [
      {
        id: 'st-1',
        title: '1-bosqich: Asosiy bilimlar',
        rewardLeaves: 25,
        questions: [
          {
            question: 'Inson organizmidagi eng katta ichki a’zo qaysi?',
            options: ['Yurak', 'Jigar', 'Buyrak', 'O‘pka'],
            correctIndex: 1,
          },
          {
            question: '“Tib qonunlari” asarining muallifi kim?',
            options: ['Al-Xorazmiy', 'Abu Ali ibn Sino', 'Beruniy', 'Mirzo Ulug‘bek'],
            correctIndex: 1,
          },
        ],
      },
      {
        id: 'st-2',
        title: '2-bosqich: Chuqurlashtirilgan',
        rewardLeaves: 50,
        questions: [
          {
            question: 'Voyaga yetgan inson tanasida nechta suyak mavjud?',
            options: ['186 ta', '206 ta', '226 ta', '256 ta'],
            correctIndex: 1,
          },
        ],
      },
    ],
    questions: [
      {
        question: 'Inson organizmidagi eng katta ichki a’zo qaysi?',
        options: ['Yurak', 'Jigar', 'Buyrak', 'O‘pka'],
        correctIndex: 1,
      },
    ],
    createdAt: '2026-12-01T00:00:00.000Z',
  },
];

function normalizeBattle(b: BattleRecord): BattleRecord {
  const stages: BattleStage[] =
    Array.isArray(b.stages) && b.stages.length > 0
      ? b.stages
      : [
          {
            id: `${b.id}-st-1`,
            title: '1-bosqich',
            rewardLeaves: b.rewardLeaves || 25,
            questions: b.questions || [],
          },
        ];
  return {
    ...b,
    sectionId: b.sectionId || 'sec-med',
    passPercent: typeof b.passPercent === 'number' ? b.passPercent : 60,
    timeLimitMinutes: typeof b.timeLimitMinutes === 'number' ? b.timeLimitMinutes : 0,
    shuffleQuestions: Boolean(b.shuffleQuestions),
    stages,
  };
}

const SEED_ENGLISH_LESSONS: EnglishLessonRecord[] = [
  {
    id: 'eng-1',
    title: 'Everyday Reading Habits',
    level: 'A2',
    duration: '5 min',
    summary: 'Learn key phrases for describing your daily reading routine and favorite genres.',
    vocabulary: ['chapter', 'bookmark', 'habit', 'inspiration', 'review'],
    rewardLeaves: 20,
    questions: [
      {
        question: 'Which word means a small card used to mark your place in a book?',
        options: ['Chapter', 'Bookmark', 'Review', 'Habit'],
        correctIndex: 1,
      },
      {
        question: 'What do you call a main division of a book?',
        options: ['Chapter', 'Inspiration', 'Author', 'Cover'],
        correctIndex: 0,
      },
    ],
    active: true,
    createdAt: '2026-12-01T00:00:00.000Z',
  },
  {
    id: 'eng-2',
    title: 'Discussing Characters & Plot',
    level: 'B1',
    duration: '7 min',
    summary: 'Useful expressions to share opinions about characters, twists, and endings.',
    vocabulary: ['protagonist', 'plot twist', 'moral', 'narrative', 'perspective'],
    rewardLeaves: 25,
    questions: [
      {
        question: 'Who is the main character in a story?',
        options: ['Narrator', 'Protagonist', 'Reviewer', 'Publisher'],
        correctIndex: 1,
      },
      {
        question: 'What is an unexpected change in the direction of a story?',
        options: ['Moral', 'Perspective', 'Plot twist', 'Chapter'],
        correctIndex: 2,
      },
    ],
    active: true,
    createdAt: '2026-12-01T00:00:00.000Z',
  },
  {
    id: 'eng-3',
    title: 'Philosophical & Stoic Terms',
    level: 'B2',
    duration: '8 min',
    summary: 'Explore classic reflections and build vocabulary for deeper discussions.',
    vocabulary: ['resilience', 'clarity', 'virtue', 'discipline', 'contemplate'],
    rewardLeaves: 30,
    questions: [
      {
        question: 'Which word means the ability to recover quickly from difficulties?',
        options: ['Resilience', 'Clarity', 'Habit', 'Summary'],
        correctIndex: 0,
      },
    ],
    active: true,
    createdAt: '2026-12-01T00:00:00.000Z',
  },
];

const SEED_WORD_PUZZLES: WordPuzzleRecord[] = [
  { id: 'wp-1', word: 'ALCHEMIST', scrambled: 'L C A H E M S I T', hint: 'A famous novel by Paulo Coelho', rewardLeaves: 20, active: true },
  { id: 'wp-2', word: 'BOOKMARK', scrambled: 'O B K O M R A K', hint: 'Keeps your place inside a novel', rewardLeaves: 20, active: true },
  { id: 'wp-3', word: 'CHAPTER', scrambled: 'H C A P E T R', hint: 'A main division of a book', rewardLeaves: 20, active: true },
  { id: 'wp-4', word: 'WISDOM', scrambled: 'I W S D O M', hint: 'What deep reading builds over time', rewardLeaves: 20, active: true },
  { id: 'wp-5', word: 'LIBRARY', scrambled: 'I L B R A R Y', hint: 'A quiet sanctuary full of books', rewardLeaves: 20, active: true },
];

const SEED_SPIN_SEGMENTS: SpinSegmentRecord[] = [
  { id: 'sp-1', label: '+25 💊', leaves: 25, color: '#10B981' },
  { id: 'sp-2', label: '+50 💊', leaves: 50, color: '#0F766E' },
  { id: 'sp-3', label: '+100 💊', leaves: 100, color: '#F59E0B' },
  { id: 'sp-4', label: '+15 💊', leaves: 15, color: '#1E293B' },
  { id: 'sp-5', label: '+200 💊', leaves: 200, color: '#8B5CF6' },
  { id: 'sp-6', label: '+10 💊', leaves: 10, color: '#334155' },
];

function ensureDb(): DbSchema {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(DB_PATH)) {
    const initial: DbSchema = {
      users: {},
      feedbacks: [],
      books: [...SEED_BOOKS],
      orders: [],
      sections: [...SEED_SECTIONS],
      battles: [...SEED_BATTLES],
      englishLessons: [...SEED_ENGLISH_LESSONS],
      wordPuzzles: [...SEED_WORD_PUZZLES],
      spinSegments: [...SEED_SPIN_SEGMENTS],
      userBattleProgress: {},
    };
    fs.writeFileSync(DB_PATH, JSON.stringify(initial, null, 2), 'utf-8');
    return initial;
  }
  try {
    const raw = fs.readFileSync(DB_PATH, 'utf-8');
    const parsed = JSON.parse(raw) as Partial<DbSchema>;
    const books = (parsed.books && parsed.books.length > 0 ? parsed.books : [...SEED_BOOKS]).map(
      (b) => ({
        ...b,
        stock: typeof b.stock === 'number' ? b.stock : b.soldOut ? 0 : 10,
      }),
    );
    const sections =
      parsed.sections && parsed.sections.length > 0 ? parsed.sections : [...SEED_SECTIONS];
    const battles = (
      parsed.battles && parsed.battles.length > 0 ? parsed.battles : [...SEED_BATTLES]
    ).map(normalizeBattle);
    const englishLessons =
      parsed.englishLessons && parsed.englishLessons.length > 0
        ? parsed.englishLessons
        : [...SEED_ENGLISH_LESSONS];
    const wordPuzzles =
      parsed.wordPuzzles && parsed.wordPuzzles.length > 0
        ? parsed.wordPuzzles
        : [...SEED_WORD_PUZZLES];
    const spinSegments =
      parsed.spinSegments && parsed.spinSegments.length > 0
        ? parsed.spinSegments
        : [...SEED_SPIN_SEGMENTS];
    return {
      users: parsed.users ?? {},
      feedbacks: parsed.feedbacks ?? [],
      books,
      orders: parsed.orders ?? [],
      sections,
      battles,
      englishLessons,
      wordPuzzles,
      spinSegments,
      userBattleProgress: parsed.userBattleProgress ?? {},
    };
  } catch {
    return {
      users: {},
      feedbacks: [],
      books: [...SEED_BOOKS],
      orders: [],
      sections: [...SEED_SECTIONS],
      battles: [...SEED_BATTLES],
      userBattleProgress: {},
    };
  }
}

function saveDb(data: DbSchema): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2), 'utf-8');
}

export function getOrCreateUser(
  telegramId: number,
  firstName: string,
  username?: string,
  referredBy?: number,
): { user: UserRecord; isNew: boolean } {
  const db = ensureDb();
  const key = String(telegramId);
  const existing = db.users[key];
  const now = new Date().toISOString();

  if (existing) {
    existing.firstName = firstName || existing.firstName;
    if (username !== undefined) existing.username = username;
    existing.updatedAt = now;
    saveDb(db);
    return { user: existing, isNew: false };
  }

  const validReferrer =
    referredBy && referredBy !== telegramId && db.users[String(referredBy)]
      ? referredBy
      : undefined;

  const newUser: UserRecord = {
    telegramId,
    firstName: firstName || 'Reader',
    username,
    language: 'uz',
    leaves: 50,
    referralsCount: 0,
    referredBy: validReferrer,
    streakDays: 0,
    readingMinutesToday: 0,
    totalReadingMinutes: 0,
    onboardingDone: false,
    awaitingInput: null,
    createdAt: now,
    updatedAt: now,
  };

  db.users[key] = newUser;

  if (validReferrer) {
    const refUser = db.users[String(validReferrer)];
    refUser.referralsCount += 1;
    refUser.leaves += 50;
    refUser.updatedAt = now;
  }

  saveDb(db);
  return { user: newUser, isNew: true };
}

export function getUser(telegramId: number): UserRecord | undefined {
  const db = ensureDb();
  return db.users[String(telegramId)];
}

export function updateUser(
  telegramId: number,
  patch: Partial<UserRecord>,
): UserRecord | undefined {
  const db = ensureDb();
  const user = db.users[String(telegramId)];
  if (!user) return undefined;
  Object.assign(user, patch, { updatedAt: new Date().toISOString() });
  saveDb(db);
  return user;
}

export function getRankInfo(leaves: number): {
  current: RankKey;
  next: RankKey | null;
  remaining: number;
} {
  let currentIdx = 0;
  for (let i = 0; i < RANK_THRESHOLDS.length; i++) {
    if (leaves >= RANK_THRESHOLDS[i].minLeaves) {
      currentIdx = i;
    }
  }
  const nextItem = RANK_THRESHOLDS[currentIdx + 1] ?? null;
  return {
    current: RANK_THRESHOLDS[currentIdx].key,
    next: nextItem ? nextItem.key : null,
    remaining: nextItem ? Math.max(0, nextItem.minLeaves - leaves) : 0,
  };
}

export function getTopUsers(limit = 10): UserRecord[] {
  const db = ensureDb();
  return Object.values(db.users)
    .sort((a, b) => b.leaves - a.leaves)
    .slice(0, limit);
}

export function getUserPosition(telegramId: number): {
  position: number;
  total: number;
} {
  const db = ensureDb();
  const sorted = Object.values(db.users).sort((a, b) => b.leaves - a.leaves);
  const idx = sorted.findIndex((u) => u.telegramId === telegramId);
  return {
    position: idx >= 0 ? idx + 1 : sorted.length,
    total: sorted.length,
  };
}

export function addFeedback(
  telegramId: number,
  type: 'feedback' | 'book_suggestion',
  text: string,
): FeedbackRecord {
  const db = ensureDb();
  const record: FeedbackRecord = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    telegramId,
    type,
    text,
    createdAt: new Date().toISOString(),
  };
  db.feedbacks.push(record);
  saveDb(db);
  return record;
}

export function isAdminUser(telegramId?: number, username?: string): boolean {
  const adminIds = (process.env.ADMIN_IDS || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  if (telegramId !== undefined && adminIds.includes(String(telegramId))) {
    return true;
  }

  const adminUsernames = (process.env.ADMIN_USERNAMES || '')
    .split(',')
    .map((s) => s.trim().replace(/^@/, '').toLowerCase())
    .filter(Boolean);
  if (username && adminUsernames.includes(username.replace(/^@/, '').toLowerCase())) {
    return true;
  }

  return false;
}

export function getAllUsers(): UserRecord[] {
  const db = ensureDb();
  return Object.values(db.users).sort((a, b) => b.leaves - a.leaves);
}

export function getFeedbacks(limit = 20): FeedbackRecord[] {
  const db = ensureDb();
  return [...db.feedbacks].reverse().slice(0, limit);
}

export function getAdminStats(): {
  totalUsers: number;
  totalLeaves: number;
  totalReferrals: number;
  totalFeedbacks: number;
} {
  const db = ensureDb();
  const users = Object.values(db.users);
  return {
    totalUsers: users.length,
    totalLeaves: users.reduce((sum, u) => sum + u.leaves, 0),
    totalReferrals: users.reduce((sum, u) => sum + u.referralsCount, 0),
    totalFeedbacks: db.feedbacks.length,
  };
}

export function findUserByIdentifier(identifier: string): UserRecord | undefined {
  const db = ensureDb();
  const clean = identifier.trim().replace(/^@/, '').toLowerCase();
  if (/^\d+$/.test(clean)) {
    return db.users[clean];
  }
  return Object.values(db.users).find(
    (u) => u.username && u.username.toLowerCase() === clean,
  );
}

export function pickWeeklyWinner(): { winner: UserRecord | null; eligibleCount: number } {
  const users = getAllUsers();
  const eligible = users.filter((u) => u.referralsCount >= 5);
  const pool = eligible.length > 0 ? eligible : users;
  if (pool.length === 0) return { winner: null, eligibleCount: 0 };
  const winner = pool[Math.floor(Math.random() * pool.length)];
  return { winner, eligibleCount: eligible.length };
}

export function getAdminBooks(): BookRecord[] {
  const db = ensureDb();
  return [...db.books].reverse();
}

export function addAdminBook(input: {
  title: string;
  author: string;
  category: 'Classics' | 'Bestsellers';
  priceLeaves: number;
  discountPercent?: number;
  stock?: number;
  coverUrl?: string;
  pdfUrl?: string;
  description?: string;
}): BookRecord {
  const db = ensureDb();
  const discount = Math.min(95, Math.max(0, Math.floor(input.discountPercent || 0)));
  const stock = Math.max(0, Math.floor(input.stock ?? 10));
  const book: BookRecord = {
    id: `custom-${Date.now()}`,
    title: input.title.trim(),
    author: input.author.trim() || 'medical_esp',
    category: input.category,
    priceLeaves: Math.max(100, Math.floor(input.priceLeaves)),
    discountPercent: discount,
    stock,
    coverUrl: input.coverUrl?.trim() || undefined,
    pdfUrl: input.pdfUrl?.trim() || undefined,
    soldOut: stock === 0,
    description: input.description?.trim() || `${input.title.trim()} — ${input.author.trim() || 'medical_esp'}`,
    createdAt: new Date().toISOString(),
  };
  db.books.push(book);
  saveDb(db);
  return book;
}

export function updateAdminBook(
  id: string,
  patch: Partial<{
    title: string;
    author: string;
    category: 'Classics' | 'Bestsellers';
    priceLeaves: number;
    discountPercent: number;
    stock: number;
    coverUrl: string;
    pdfUrl: string;
    description: string;
    soldOut: boolean;
  }>,
): BookRecord | undefined {
  const db = ensureDb();
  const book = db.books.find((b) => b.id === id);
  if (!book) return undefined;

  if (typeof patch.title === 'string' && patch.title.trim()) {
    book.title = patch.title.trim();
  }
  if (typeof patch.author === 'string') {
    book.author = patch.author.trim() || 'medical_esp';
  }
  if (patch.category === 'Classics' || patch.category === 'Bestsellers') {
    book.category = patch.category;
  }
  if (typeof patch.priceLeaves === 'number' && Number.isFinite(patch.priceLeaves) && patch.priceLeaves > 0) {
    book.priceLeaves = Math.max(100, Math.floor(patch.priceLeaves));
  }
  if (typeof patch.discountPercent === 'number' && Number.isFinite(patch.discountPercent)) {
    book.discountPercent = Math.min(95, Math.max(0, Math.floor(patch.discountPercent)));
  }
  if (typeof patch.stock === 'number' && Number.isFinite(patch.stock)) {
    book.stock = Math.max(0, Math.floor(patch.stock));
    book.soldOut = book.stock === 0;
  }
  if (typeof patch.coverUrl === 'string') {
    book.coverUrl = patch.coverUrl.trim() || undefined;
  }
  if (typeof patch.pdfUrl === 'string') {
    book.pdfUrl = patch.pdfUrl.trim() || undefined;
  }
  if (typeof patch.description === 'string') {
    book.description = patch.description.trim() || book.description;
  }
  if (typeof patch.soldOut === 'boolean') {
    book.soldOut = patch.soldOut;
    if (!patch.soldOut && book.stock === 0) {
      book.stock = 1;
    }
  }

  saveDb(db);
  return book;
}

export function toggleAdminBookSoldOut(id: string): BookRecord | undefined {
  const db = ensureDb();
  const book = db.books.find((b) => b.id === id);
  if (!book) return undefined;
  book.soldOut = !book.soldOut;
  saveDb(db);
  return book;
}

export function deleteAdminBook(id: string): boolean {
  const db = ensureDb();
  const before = db.books.length;
  db.books = db.books.filter((b) => b.id !== id);
  if (db.books.length === before) return false;
  saveDb(db);
  return true;
}

export function redeemBookOrder(
  telegramId: number,
  bookId: string,
): { ok: true; order: OrderRecord; user: UserRecord; book: BookRecord } | { ok: false; error: string } {
  const db = ensureDb();
  const user = db.users[String(telegramId)];
  const book = db.books.find((b) => b.id === bookId);
  if (!user || !book) return { ok: false, error: 'Not found' };
  if (book.soldOut || book.stock <= 0) return { ok: false, error: 'Sold out' };

  const finalPrice = Math.round(book.priceLeaves * (1 - (book.discountPercent || 0) / 100));
  if (user.leaves < finalPrice) return { ok: false, error: 'Insufficient MedCoin' };

  user.leaves -= finalPrice;
  user.updatedAt = new Date().toISOString();
  book.stock = Math.max(0, book.stock - 1);
  if (book.stock === 0) book.soldOut = true;

  const order: OrderRecord = {
    id: `ord-${Date.now()}`,
    telegramId: user.telegramId,
    userName: user.firstName,
    bookId: book.id,
    bookTitle: book.title,
    leavesSpent: finalPrice,
    status: 'Scheduled for Saturday',
    createdAt: new Date().toISOString(),
  };
  db.orders.unshift(order);
  saveDb(db);
  return { ok: true, order, user, book };
}

export function getUserOrders(telegramId: number): OrderRecord[] {
  const db = ensureDb();
  return db.orders.filter((o) => o.telegramId === telegramId);
}

export function getBattleSections(): BattleSection[] {
  const db = ensureDb();
  return db.sections;
}

export function addBattleSection(name: string): BattleSection {
  const db = ensureDb();
  const sec: BattleSection = {
    id: `sec-${Date.now()}`,
    name: name.trim(),
    createdAt: new Date().toISOString(),
  };
  db.sections.push(sec);
  saveDb(db);
  return sec;
}

export function deleteBattleSection(id: string): boolean {
  const db = ensureDb();
  const before = db.sections.length;
  db.sections = db.sections.filter((s) => s.id !== id);
  if (db.sections.length === before) return false;
  saveDb(db);
  return true;
}

export function getBattles(onlyActive = false): BattleRecord[] {
  const db = ensureDb();
  const list = onlyActive ? db.battles.filter((b) => b.active) : db.battles;
  return [...list].reverse();
}

export function addBattle(input: {
  title: string;
  sectionId?: string;
  passPercent?: number;
  timeLimitMinutes?: number;
  shuffleQuestions?: boolean;
  rewardLeaves?: number;
  stages?: BattleStage[];
  questions?: BattleQuestion[];
}): BattleRecord {
  const db = ensureDb();
  const stages: BattleStage[] =
    input.stages && input.stages.length > 0
      ? input.stages
      : [
          {
            id: `st-${Date.now()}`,
            title: '1-bosqich',
            rewardLeaves: Math.max(5, Math.floor(input.rewardLeaves || 25)),
            questions: input.questions || [],
          },
        ];

  const battle: BattleRecord = {
    id: `battle-${Date.now()}`,
    title: input.title.trim(),
    sectionId: input.sectionId || db.sections[0]?.id || 'sec-med',
    passPercent: Math.min(100, Math.max(10, Math.floor(input.passPercent ?? 60))),
    timeLimitMinutes: Math.max(0, Math.floor(input.timeLimitMinutes ?? 0)),
    shuffleQuestions: Boolean(input.shuffleQuestions),
    rewardLeaves: stages[0]?.rewardLeaves || 25,
    active: true,
    stages,
    questions: stages.flatMap((s) => s.questions),
    createdAt: new Date().toISOString(),
  };
  db.battles.push(battle);
  saveDb(db);
  return battle;
}

export function deleteBattle(id: string): boolean {
  const db = ensureDb();
  const before = db.battles.length;
  db.battles = db.battles.filter((b) => b.id !== id);
  if (db.battles.length === before) return false;
  saveDb(db);
  return true;
}

export function toggleBattleActive(id: string): BattleRecord | undefined {
  const db = ensureDb();
  const b = db.battles.find((item) => item.id === id);
  if (!b) return undefined;
  b.active = !b.active;
  saveDb(db);
  return b;
}

export function updateBattle(
  id: string,
  patch: Partial<{
    title: string;
    sectionId: string;
    passPercent: number;
    timeLimitMinutes: number;
    shuffleQuestions: boolean;
    rewardLeaves: number;
    stages: BattleStage[];
    questions: BattleQuestion[];
  }>,
): BattleRecord | undefined {
  const db = ensureDb();
  const b = db.battles.find((item) => item.id === id);
  if (!b) return undefined;
  if (typeof patch.title === 'string' && patch.title.trim()) {
    b.title = patch.title.trim();
  }
  if (typeof patch.sectionId === 'string' && patch.sectionId.trim()) {
    b.sectionId = patch.sectionId.trim();
  }
  if (typeof patch.passPercent === 'number' && Number.isFinite(patch.passPercent)) {
    b.passPercent = Math.min(100, Math.max(10, Math.floor(patch.passPercent)));
  }
  if (typeof patch.timeLimitMinutes === 'number' && Number.isFinite(patch.timeLimitMinutes)) {
    b.timeLimitMinutes = Math.max(0, Math.floor(patch.timeLimitMinutes));
  }
  if (typeof patch.shuffleQuestions === 'boolean') {
    b.shuffleQuestions = patch.shuffleQuestions;
  }
  if (Array.isArray(patch.stages) && patch.stages.length > 0) {
    b.stages = patch.stages;
    b.questions = patch.stages.flatMap((s) => s.questions);
    b.rewardLeaves = patch.stages[0]?.rewardLeaves || b.rewardLeaves;
  } else if (Array.isArray(patch.questions) && patch.questions.length > 0) {
    b.questions = patch.questions;
  }
  saveDb(db);
  return b;
}

export function getUserBattleProgress(telegramId: number): Record<string, string[]> {
  const db = ensureDb();
  return db.userBattleProgress[String(telegramId)] ?? {};
}

export function completeBattleStage(
  telegramId: number,
  battleId: string,
  stageId: string,
  correctCount: number,
  totalCount: number,
):
  | {
      ok: true;
      passed: boolean;
      scorePercent: number;
      passPercent: number;
      awardedLeaves: number;
      alreadyCompleted: boolean;
      user: UserRecord;
      completedStages: string[];
    }
  | { ok: false; error: string } {
  const db = ensureDb();
  const user = db.users[String(telegramId)];
  const battle = db.battles.find((b) => b.id === battleId);
  if (!user || !battle) return { ok: false, error: 'Not found' };
  const stage = battle.stages.find((s) => s.id === stageId);
  if (!stage) return { ok: false, error: 'Stage not found' };

  const safeTotal = Math.max(1, totalCount || stage.questions.length || 1);
  const scorePercent = Math.round((correctCount / safeTotal) * 100);
  const passed = scorePercent >= (battle.passPercent || 60);

  const uKey = String(telegramId);
  if (!db.userBattleProgress[uKey]) db.userBattleProgress[uKey] = {};
  if (!db.userBattleProgress[uKey][battleId]) db.userBattleProgress[uKey][battleId] = [];

  const completed = db.userBattleProgress[uKey][battleId];
  const alreadyCompleted = completed.includes(stageId);
  let awardedLeaves = 0;

  if (passed && !alreadyCompleted) {
    completed.push(stageId);
    awardedLeaves = stage.rewardLeaves || 25;
    user.leaves += awardedLeaves;
    user.updatedAt = new Date().toISOString();
  }

  saveDb(db);
  return {
    ok: true,
    passed,
    scorePercent,
    passPercent: battle.passPercent || 60,
    awardedLeaves,
    alreadyCompleted,
    user,
    completedStages: completed,
  };
}

export function getEnglishLessons(includeInactive = false): EnglishLessonRecord[] {
  const db = ensureDb();
  return includeInactive ? db.englishLessons : db.englishLessons.filter((l) => l.active);
}

export function createEnglishLesson(input: {
  title: string;
  level: string;
  duration: string;
  summary: string;
  vocabulary: string[];
  rewardLeaves: number;
  questions?: BattleQuestion[];
}): EnglishLessonRecord {
  const db = ensureDb();
  const lesson: EnglishLessonRecord = {
    id: `eng-${Date.now()}`,
    title: input.title,
    level: input.level || 'A2',
    duration: input.duration || '5 min',
    summary: input.summary || '',
    vocabulary: Array.isArray(input.vocabulary) ? input.vocabulary : [],
    rewardLeaves: Number.isFinite(input.rewardLeaves) ? input.rewardLeaves : 20,
    questions: Array.isArray(input.questions) ? input.questions : [],
    active: true,
    createdAt: new Date().toISOString(),
  };
  db.englishLessons.push(lesson);
  saveDb(db);
  return lesson;
}

export function updateEnglishLesson(
  id: string,
  input: Partial<{
    title: string;
    level: string;
    duration: string;
    summary: string;
    vocabulary: string[];
    rewardLeaves: number;
    questions: BattleQuestion[];
    active: boolean;
  }>,
): EnglishLessonRecord | null {
  const db = ensureDb();
  const idx = db.englishLessons.findIndex((l) => l.id === id);
  if (idx === -1) return null;
  db.englishLessons[idx] = { ...db.englishLessons[idx], ...input };
  saveDb(db);
  return db.englishLessons[idx];
}

export function toggleEnglishLesson(id: string): EnglishLessonRecord | null {
  const db = ensureDb();
  const lesson = db.englishLessons.find((l) => l.id === id);
  if (!lesson) return null;
  lesson.active = !lesson.active;
  saveDb(db);
  return lesson;
}

export function deleteEnglishLesson(id: string): boolean {
  const db = ensureDb();
  const prevLen = db.englishLessons.length;
  db.englishLessons = db.englishLessons.filter((l) => l.id !== id);
  if (db.englishLessons.length === prevLen) return false;
  saveDb(db);
  return true;
}

export function getWordPuzzles(includeInactive = false): WordPuzzleRecord[] {
  const db = ensureDb();
  return includeInactive ? db.wordPuzzles : db.wordPuzzles.filter((p) => p.active);
}

export function createWordPuzzle(input: {
  word: string;
  hint: string;
  rewardLeaves: number;
}): WordPuzzleRecord {
  const db = ensureDb();
  const cleanWord = input.word.trim().toUpperCase().replace(/[^A-Z]/g, '');
  const letters = cleanWord.split('');
  for (let i = letters.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [letters[i], letters[j]] = [letters[j], letters[i]];
  }
  const puzzle: WordPuzzleRecord = {
    id: `wp-${Date.now()}`,
    word: cleanWord,
    scrambled: letters.join(' '),
    hint: input.hint.trim(),
    rewardLeaves: Number.isFinite(input.rewardLeaves) ? input.rewardLeaves : 20,
    active: true,
  };
  db.wordPuzzles.push(puzzle);
  saveDb(db);
  return puzzle;
}

export function deleteWordPuzzle(id: string): boolean {
  const db = ensureDb();
  const prevLen = db.wordPuzzles.length;
  db.wordPuzzles = db.wordPuzzles.filter((p) => p.id !== id);
  if (db.wordPuzzles.length === prevLen) return false;
  saveDb(db);
  return true;
}

export function getSpinSegments(): SpinSegmentRecord[] {
  const db = ensureDb();
  return db.spinSegments;
}

export function createSpinSegment(input: {
  leaves: number;
  color?: string;
}): SpinSegmentRecord {
  const db = ensureDb();
  const leaves = Math.max(1, Number(input.leaves) || 10);
  const seg: SpinSegmentRecord = {
    id: `sp-${Date.now()}`,
    label: `+${leaves} 💊`,
    leaves,
    color: input.color || '#10B981',
  };
  db.spinSegments.push(seg);
  saveDb(db);
  return seg;
}

export function deleteSpinSegment(id: string): boolean {
  const db = ensureDb();
  const prevLen = db.spinSegments.length;
  db.spinSegments = db.spinSegments.filter((s) => s.id !== id);
  if (db.spinSegments.length === prevLen) return false;
  saveDb(db);
  return true;
}
