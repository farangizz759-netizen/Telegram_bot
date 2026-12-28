import {
  LeaderboardEntry,
  LeaderboardPeriod,
  LibraryBook,
  NotificationItem,
  RankTier,
  SavedQuote,
  ShopItem,
} from '../types';

export const PRIZE_IMAGE_URL = '/src/assets/images/prize_hardcover_edition_1797048506819.jpg';

export const RANK_TIERS: RankTier[] = [
  { name: 'Beginner', minLeaves: 0, nextName: 'Apprentice', nextMinLeaves: 250 },
  { name: 'Apprentice', minLeaves: 250, nextName: 'Scholar', nextMinLeaves: 1000 },
  { name: 'Scholar', minLeaves: 1000, nextName: 'Archivist', nextMinLeaves: 5000 },
  { name: 'Archivist', minLeaves: 5000, nextName: 'Luminary', nextMinLeaves: 15000 },
  { name: 'Luminary', minLeaves: 15000, nextName: null, nextMinLeaves: null },
];

export function getRankInfo(leaves: number): {
  current: RankTier;
  progressPercent: number;
  leavesRemaining: number;
} {
  let current = RANK_TIERS[0];
  for (const tier of RANK_TIERS) {
    if (leaves >= tier.minLeaves) {
      current = tier;
    }
  }
  if (!current.nextMinLeaves) {
    return { current, progressPercent: 100, leavesRemaining: 0 };
  }
  const span = current.nextMinLeaves - current.minLeaves;
  const gained = Math.max(0, leaves - current.minLeaves);
  const progressPercent = Math.min(100, Math.round((gained / span) * 100));
  const leavesRemaining = Math.max(0, current.nextMinLeaves - leaves);
  return { current, progressPercent, leavesRemaining };
}

export const SHOP_ITEMS: ShopItem[] = [
  {
    id: 'shop-1',
    title: 'Small Habits, Quiet Shifts',
    author: 'Nadia Karimova',
    category: 'Bestsellers',
    priceLeaves: 17000,
    image: '/src/assets/images/book_midnight_habits_1797048505205.jpg',
    accentHex: '#0F766E',
    editionLabel: 'Hardcover',
    pages: 288,
    description:
      'A practical guide to turning ten minutes of nightly reading into an unbreakable lifelong ritual.',
  },
  {
    id: 'shop-2',
    title: 'The Astrolabe of Samarkand',
    author: 'Rustam Alimov',
    category: 'Classics',
    priceLeaves: 24500,
    image: '/src/assets/images/book_emerald_alchemist_1797048505499.jpg',
    accentHex: '#10B981',
    editionLabel: 'Clothbound Foil',
    pages: 342,
    description:
      'An illustrated fable following a young astronomer across caravan libraries in search of a lost star map.',
  },
  {
    id: 'shop-3',
    title: 'Meditations',
    author: 'Marcus Aurelius',
    category: 'Classics',
    priceLeaves: 21000,
    soldOut: true,
    image: '/src/assets/images/book_navy_meditations_1797048505898.jpg',
    accentHex: '#1E3A8A',
    editionLabel: 'Gilt Leather',
    pages: 256,
    description:
      'Timeless stoic reflections bound in midnight navy leather with deckled archival cream pages.',
  },
  {
    id: 'shop-4',
    title: 'Deep Attention',
    author: 'Tariq Mansur',
    category: 'Bestsellers',
    priceLeaves: 29000,
    image: '/src/assets/images/book_charcoal_focus_1797048506002.jpg',
    accentHex: '#334155',
    editionLabel: 'Ribbon Edition',
    pages: 310,
    description:
      'Reclaim slow, uninterrupted thought in an age of endless feeds using structured reading sprints.',
  },
  {
    id: 'shop-5',
    title: 'Letters from a Quiet Desk',
    author: 'Elena Varga',
    category: 'Classics',
    priceLeaves: 34000,
    soldOut: true,
    accentHex: '#B45309',
    editionLabel: 'Archival Print',
    pages: 396,
    description:
      'Collected essays on solitude, correspondence, and the craft of keeping a personal reading journal.',
  },
  {
    id: 'shop-6',
    title: 'Moonlight Library Box Set',
    author: 'Varaq Curated Press',
    category: 'Bestsellers',
    priceLeaves: 40000,
    image: '/src/assets/images/prize_hardcover_edition_1797048506819.jpg',
    accentHex: '#10B981',
    editionLabel: '3-Volume Set',
    pages: 820,
    description:
      'Three flagship collector hardcovers paired with a weighted brass bookmark and silk reading ribbon.',
  },
];

export const LIBRARY_BOOKS: LibraryBook[] = [
  {
    id: 'lib-1',
    title: 'The Astrolabe of Samarkand',
    author: 'Rustam Alimov',
    genre: 'Literary Fiction',
    readTime: '4h 15m',
    pages: 214,
    image: '/src/assets/images/book_emerald_alchemist_1797048505499.jpg',
    accentHex: '#10B981',
    isFreeSample: true,
    excerptTitle: 'Chapter 1 · The Courtyard Lantern',
    excerptBody: [
      'When the evening wind cooled the terracotta tiles of the observatory courtyard, Davron opened the cedar chest where his grandfather kept his brass instruments and unbound manuscripts.',
      'Between two sheets of pressed mulberry paper lay a single page of blue ink. It showed no constellations—only a quiet instruction: "Read one page by lamplight before speaking to anyone at dawn."',
      'He trimmed the wick, sat beside the stone fountain, and began to trace the margin notes left by readers who had held the parchment decades before him.',
    ],
  },
  {
    id: 'lib-2',
    title: 'Small Habits, Quiet Shifts',
    author: 'Nadia Karimova',
    genre: 'Productivity',
    readTime: '3h 40m',
    pages: 188,
    image: '/src/assets/images/book_midnight_habits_1797048505205.jpg',
    accentHex: '#0F766E',
    excerptTitle: 'Chapter 1 · The Ten-Minute Anchor',
    excerptBody: [
      'Most people abandon ambitious reading goals in February because they schedule hours they do not own. A reliable habit never asks for surplus energy.',
      'Start with a boundary small enough to survive your hardest Tuesday: six pages while your tea cools, or five minutes before your phone leaves the charger.',
    ],
  },
  {
    id: 'lib-3',
    title: 'Meditations',
    author: 'Marcus Aurelius',
    genre: 'Philosophy',
    readTime: '3h 10m',
    pages: 164,
    image: '/src/assets/images/book_navy_meditations_1797048505898.jpg',
    accentHex: '#1E3A8A',
    excerptTitle: 'Book II · Morning Counsel',
    excerptBody: [
      'Begin each morning by reminding yourself that clarity belongs to the mind that chooses what it attends to, rather than reacting to every passing noise.',
      'Concentrate every hour like a craftsperson upon the task before you, with dignity, steadiness, and genuine care.',
    ],
  },
  {
    id: 'lib-4',
    title: 'Deep Attention',
    author: 'Tariq Mansur',
    genre: 'Focus & Craft',
    readTime: '4h 05m',
    pages: 202,
    image: '/src/assets/images/book_charcoal_focus_1797048506002.jpg',
    accentHex: '#334155',
    excerptTitle: 'Chapter 1 · Designing Silence',
    excerptBody: [
      'Attention behaves like ink on cotton paper: scattered drops fade quickly, while steady strokes leave a clear line that lasts for years.',
    ],
  },
];

export const LEADERBOARD_DATA: Record<LeaderboardPeriod, LeaderboardEntry[]> = {
  week: [
    { id: 'lb-1', name: 'Madina Saidova', handle: '@madina_reads', initials: 'MS', avatarColor: '#10B981', leaves: 1480, readingTime: '11h 40m', streakDays: 14 },
    { id: 'lb-2', name: 'Javohirbek T.', handle: '@javohir_lit', initials: 'JT', avatarColor: '#F59E0B', leaves: 1295, readingTime: '9h 55m', streakDays: 11 },
    { id: 'lb-3', name: 'Dilnoza Azizova', handle: '@dilnoza_v', initials: 'DA', avatarColor: '#38BDF8', leaves: 1120, readingTime: '8h 30m', streakDays: 9 },
    { id: 'lb-4', name: 'Sardorbek Rakhimov', handle: '@sardor_r', initials: 'SR', avatarColor: '#8B5CF6', leaves: 940, readingTime: '7h 15m', streakDays: 7 },
    { id: 'lb-5', name: 'Laylo Karimova', handle: '@laylo_pages', initials: 'LK', avatarColor: '#EC4899', leaves: 810, readingTime: '6h 45m', streakDays: 6 },
    { id: 'lb-6', name: 'Otabek Mirzayev', handle: '@otabek_m', initials: 'OM', avatarColor: '#14B8A6', leaves: 685, readingTime: '5h 20m', streakDays: 5 },
    { id: 'lb-7', name: 'Zarina U.', handle: '@zarina_notes', initials: 'ZU', avatarColor: '#F97316', leaves: 540, readingTime: '4h 10m', streakDays: 4 },
    { id: 'lb-8', name: 'Bekzod Alisher', handle: '@bekzod_a', initials: 'BA', avatarColor: '#6366F1', leaves: 410, readingTime: '3h 25m', streakDays: 3 },
  ],
  month: [
    { id: 'lb-m1', name: 'Javohirbek T.', handle: '@javohir_lit', initials: 'JT', avatarColor: '#F59E0B', leaves: 5420, readingTime: '41h 10m', streakDays: 28 },
    { id: 'lb-m2', name: 'Madina Saidova', handle: '@madina_reads', initials: 'MS', avatarColor: '#10B981', leaves: 4980, readingTime: '38h 05m', streakDays: 26 },
    { id: 'lb-m3', name: 'Sardorbek Rakhimov', handle: '@sardor_r', initials: 'SR', avatarColor: '#8B5CF6', leaves: 4210, readingTime: '32h 40m', streakDays: 22 },
    { id: 'lb-m4', name: 'Dilnoza Azizova', handle: '@dilnoza_v', initials: 'DA', avatarColor: '#38BDF8', leaves: 3890, readingTime: '29h 15m', streakDays: 19 },
    { id: 'lb-m5', name: 'Laylo Karimova', handle: '@laylo_pages', initials: 'LK', avatarColor: '#EC4899', leaves: 3140, readingTime: '24h 50m', streakDays: 16 },
    { id: 'lb-m6', name: 'Otabek Mirzayev', handle: '@otabek_m', initials: 'OM', avatarColor: '#14B8A6', leaves: 2680, readingTime: '20h 15m', streakDays: 12 },
    { id: 'lb-m7', name: 'Zarina U.', handle: '@zarina_notes', initials: 'ZU', avatarColor: '#F97316', leaves: 2150, readingTime: '16h 40m', streakDays: 9 },
  ],
  all: [
    { id: 'lb-a1', name: 'Madina Saidova', handle: '@madina_reads', initials: 'MS', avatarColor: '#10B981', leaves: 24850, readingTime: '188h 20m', streakDays: 94 },
    { id: 'lb-a2', name: 'Javohirbek T.', handle: '@javohir_lit', initials: 'JT', avatarColor: '#F59E0B', leaves: 21400, readingTime: '162h 10m', streakDays: 78 },
    { id: 'lb-a3', name: 'Laylo Karimova', handle: '@laylo_pages', initials: 'LK', avatarColor: '#EC4899', leaves: 18920, readingTime: '141h 45m', streakDays: 64 },
    { id: 'lb-a4', name: 'Sardorbek Rakhimov', handle: '@sardor_r', initials: 'SR', avatarColor: '#8B5CF6', leaves: 15610, readingTime: '119h 30m', streakDays: 51 },
    { id: 'lb-a5', name: 'Dilnoza Azizova', handle: '@dilnoza_v', initials: 'DA', avatarColor: '#38BDF8', leaves: 12440, readingTime: '94h 15m', streakDays: 42 },
    { id: 'lb-a6', name: 'Otabek Mirzayev', handle: '@otabek_m', initials: 'OM', avatarColor: '#14B8A6', leaves: 9820, readingTime: '72h 50m', streakDays: 31 },
  ],
};

export const INITIAL_NOTIFICATIONS: NotificationItem[] = [
  {
    id: 'n-1',
    title: 'Weekly Giveaway Live',
    body: 'Invite 5 friends before Sunday to enter the Hardcover Book Prize draw.',
    timeAgo: '14m ago',
    unread: true,
  },
  {
    id: 'n-2',
    title: 'Daily Spin Ready',
    body: 'Your Lucky Wheel spin is unlocked. Win up to +100 💊 today.',
    timeAgo: '2h ago',
    unread: true,
  },
  {
    id: 'n-3',
    title: 'Saturday Delivery Cutoff',
    body: 'Reward store redemptions placed by Friday 18:00 ship this Saturday.',
    timeAgo: '1d ago',
    unread: false,
  },
];

export const INITIAL_QUOTES: SavedQuote[] = [
  {
    id: 'q-1',
    text: 'A quiet hour with a well-bound book repairs what a noisy week wears down.',
    book: 'Letters from a Quiet Desk',
    author: 'Elena Varga',
  },
  {
    id: 'q-2',
    text: 'Read one page by lamplight before speaking to anyone at dawn.',
    book: 'The Astrolabe of Samarkand',
    author: 'Rustam Alimov',
  },
];

export const QUIZ_QUESTIONS = [
  {
    question: 'Which ancient library in Alexandria was famed for collecting scrolls from arriving ships?',
    options: ['Royal Library of Alexandria', 'Library of Ashurbanipal', 'House of Wisdom', 'Bodleian Vault'],
    correctIndex: 0,
  },
  {
    question: 'In publishing, what does the word "folio" traditionally refer to?',
    options: [
      'A bookmark tassel',
      'A sheet folded once to create four pages',
      'A gold-edged dust jacket',
      'An author pseudonym',
    ],
    correctIndex: 1,
  },
  {
    question: 'What term describes the protective paper edge left intentionally untrimmed and textured?',
    options: ['Gilt edge', 'Deckle edge', 'Vellum trim', 'Spine rib'],
    correctIndex: 1,
  },
];

export const WORD_PUZZLES = [
  { scrambled: 'R A V A Q', answer: 'VARAQ', hint: 'A single sheet or leaf of a manuscript' },
  { scrambled: 'H P A C E T R', answer: 'CHAPTER', hint: 'Main numbered division of a book' },
  { scrambled: 'N E X D I', answer: 'INDEX', hint: 'Alphabetical guide at the back of a book' },
  { scrambled: 'S T I A M E R K', answer: 'BOOKMARK', hint: 'Wait — check letters: M A R K E T S?' },
].slice(0, 3);

export const ENGLISH_LESSONS = [
  {
    id: 'eng-1',
    title: 'Bibliophile & Voracious',
    duration: '2 min',
    reward: 15,
    summary: 'Learn two expressive words to describe passionate readers in English.',
    word: 'Bibliophile',
    definition: 'A person who collects or has a deep love of books.',
    example: 'Every Saturday morning, the neighborhood bibliophiles gather for a quiet swap.',
  },
  {
    id: 'eng-2',
    title: 'Page-Turner & Cliffhanger',
    duration: '3 min',
    reward: 15,
    summary: 'Natural idioms for talking about gripping novels and plot twists.',
    word: 'Page-turner',
    definition: 'An exciting book that is hard to stop reading.',
    example: 'Her debut mystery turned out to be an absolute page-turner.',
  },
];

export const SPIN_SEGMENTS = [
  { label: '+10 💊', leaves: 10, color: '#1E293B' },
  { label: '+50 💊', leaves: 50, color: '#059669' },
  { label: '+15 💊', leaves: 15, color: '#1E293B' },
  { label: '+100 💊', leaves: 100, color: '#D97706' },
  { label: '+25 💊', leaves: 25, color: '#1E293B' },
  { label: '+35 💊', leaves: 35, color: '#0D9488' },
];
