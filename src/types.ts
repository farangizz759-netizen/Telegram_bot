export type TabId = 'home' | 'shop' | 'library' | 'leaderboard' | 'profile';

export type LanguageCode = 'uz' | 'ru' | 'en';

export type LeaderboardPeriod = 'week' | 'month' | 'all';

export type ShopCategory = 'All' | 'Classics' | 'Bestsellers';

export type ActiveSheet =
  | null
  | 'goal'
  | 'battle'
  | 'english'
  | 'game'
  | 'spin'
  | 'donate'
  | 'giveaway'
  | 'notifications'
  | 'certificate'
  | 'orders'
  | 'quotes'
  | 'stats'
  | 'friends'
  | 'reminders'
  | 'reader'
  | 'language'
  | 'admin';

export interface RankTier {
  name: string;
  minLeaves: number;
  nextName: string | null;
  nextMinLeaves: number | null;
}

export interface ShopItem {
  id: string;
  title: string;
  author: string;
  category: 'Classics' | 'Bestsellers';
  priceLeaves: number;
  originalPriceLeaves?: number;
  discountPercent?: number;
  stock?: number;
  pdfUrl?: string;
  soldOut?: boolean;
  image?: string;
  accentHex: string;
  editionLabel: string;
  pages: number;
  description: string;
}

export interface LibraryBook {
  id: string;
  title: string;
  author: string;
  genre: string;
  readTime: string;
  pages: number;
  image?: string;
  accentHex: string;
  isFreeSample?: boolean;
  excerptTitle: string;
  excerptBody: string[];
}

export interface LeaderboardEntry {
  id: string;
  name: string;
  handle: string;
  initials: string;
  avatarColor: string;
  leaves: number;
  readingTime: string;
  streakDays: number;
}

export interface NotificationItem {
  id: string;
  title: string;
  body: string;
  timeAgo: string;
  unread: boolean;
}

export interface SavedQuote {
  id: string;
  text: string;
  book: string;
  author: string;
}

export interface OrderItem {
  id: string;
  title: string;
  leavesSpent: number;
  status: 'Scheduled for Saturday' | 'Delivered';
  date: string;
}
