import { LanguageCode } from '../types';

export interface LanguageOption {
  code: LanguageCode;
  shortCode: 'UZ' | 'RU' | 'EN';
  flag: string;
  nativeName: string;
  subtitle: string;
}

export const LANGUAGE_OPTIONS: LanguageOption[] = [
  {
    code: 'uz',
    shortCode: 'UZ',
    flag: '🇺🇿',
    nativeName: "O'zbekcha",
    subtitle: 'Uzbek',
  },
  {
    code: 'ru',
    shortCode: 'RU',
    flag: '🇷🇺',
    nativeName: 'Русский',
    subtitle: 'Russian',
  },
  {
    code: 'en',
    shortCode: 'EN',
    flag: '🇬🇧',
    nativeName: 'English',
    subtitle: 'English',
  },
];

export interface UIStrings {
  nav: {
    home: string;
    shop: string;
    library: string;
    leaderboard: string;
    profile: string;
  };
  ranks: Record<string, string>;
  home: {
    yourLeaves: string;
    dayStreak: string;
    left: string;
    dailyGoal: string;
    setReadingGoal: string;
    battle: string;
    english: string;
    game: string;
    spinWheel: string;
    win: string;
    weeklyGiveaway: string;
    hardcoverPrize: string;
    referralProgress: string;
    friends: string;
    inviteFriends: string;
    details: string;
    communityDrive: string;
    donors: string;
    donateTitle: string;
    donateNow: string;
    dailyStreakTitle: string;
    day7Bonus: string;
    libraryTile: string;
    statsTile: string;
    leaderboardTile: string;
    at500: string;
    unlocked: string;
    goalWord: string;
  };
  shop: {
    deliveryTitle: string;
    deliverySubtitle: string;
    all: string;
    classics: string;
    bestsellers: string;
    editions: string;
    soldOut: string;
  };
  library: {
    unlocksAt500: string;
    unlockedTitle: string;
    quickWays: string;
    referrals: string;
    battle: string;
    spinWheel: string;
    catalog: string;
    sampleOpen: string;
  };
  leaderboard: {
    week: string;
    month: string;
    allTime: string;
    you: string;
  };
  profile: {
    leaves: string;
    streak: string;
    rank: string;
    certificate: string;
    orders: string;
    quotes: string;
    goals: string;
    statistics: string;
    friends: string;
    reminders: string;
    languageLabel: string;
  };
}

export const TRANSLATIONS: Record<LanguageCode, UIStrings> = {
  en: {
    nav: {
      home: 'Home',
      shop: 'Shop',
      library: 'Library',
      leaderboard: 'Leaderboard',
      profile: 'Profile',
    },
    ranks: {
      Beginner: '🩺 Student',
      Apprentice: '💉 Assistant',
      Scholar: '🔬 Surgeon',
      Archivist: '🏥 Chief Doctor',
      Luminary: '👑 Ibn Sino',
    },
    home: {
      yourLeaves: 'Your MedCoins',
      dayStreak: 'day streak',
      left: 'left',
      dailyGoal: 'Daily goal',
      setReadingGoal: 'Set Reading Goal',
      battle: 'Battle',
      english: 'English',
      game: 'Game',
      spinWheel: 'Spin Wheel',
      win: 'Win 💊',
      weeklyGiveaway: 'Weekly Giveaway',
      hardcoverPrize: 'Hardcover Book Prize',
      referralProgress: 'Referral progress',
      friends: 'friends',
      inviteFriends: 'Invite Friends',
      details: 'Details',
      communityDrive: 'Community Drive',
      donors: 'donors',
      donateTitle: 'Every donation — a book for someone',
      donateNow: 'Donate Now',
      dailyStreakTitle: 'Daily Streak',
      day7Bonus: 'Day 7 bonus · +100 💊',
      libraryTile: 'Library',
      statsTile: 'Reading Stats',
      leaderboardTile: 'Leaderboard',
      at500: 'At 500 💊',
      unlocked: 'Unlocked',
      goalWord: 'Goal',
    },
    shop: {
      deliveryTitle: 'Delivered every Saturday',
      deliverySubtitle: 'Free courier dispatch on all redeemed editions',
      all: 'All',
      classics: 'Classics',
      bestsellers: 'Bestsellers',
      editions: 'editions',
      soldOut: 'Sold Out',
    },
    library: {
      unlocksAt500: 'Unlocks at 500 💊',
      unlockedTitle: 'Digital Library Unlocked',
      quickWays: 'Quick ways to earn MedCoin',
      referrals: 'Referrals',
      battle: 'Battle',
      spinWheel: 'Spin Wheel',
      catalog: 'Moonlight Catalog',
      sampleOpen: 'Chapter 1 sample open',
    },
    leaderboard: {
      week: 'Week',
      month: 'Month',
      allTime: 'All Time',
      you: 'You',
    },
    profile: {
      leaves: 'MedCoin',
      streak: 'Streak',
      rank: 'Rank',
      certificate: 'Season Certificate',
      orders: 'My Orders',
      quotes: 'Saved Quotes',
      goals: 'My Goals',
      statistics: 'Statistics',
      friends: 'Friend Network',
      reminders: 'Reminders',
      languageLabel: 'Language',
    },
  },
  uz: {
    nav: {
      home: 'Bosh sahifa',
      shop: "Do'kon",
      library: 'Kutubxona',
      leaderboard: 'Reyting',
      profile: 'Profil',
    },
    ranks: {
      Beginner: '🩺 Talaba',
      Apprentice: '💉 Yordamchi',
      Scholar: '🔬 Jarroh',
      Archivist: '🏥 Bosh shifokor',
      Luminary: '👑 Ibn Sino',
    },
    home: {
      yourLeaves: 'MedCoinlaringiz',
      dayStreak: 'kunlik seriya',
      left: 'qoldi',
      dailyGoal: 'Kunlik maqsad',
      setReadingGoal: 'Maqsad belgilash',
      battle: 'Bellashuv',
      english: 'Ingliz tili',
      game: "O'yin",
      spinWheel: 'Omad gʻildiragi',
      win: 'Yuting 💊',
      weeklyGiveaway: 'Haftalik sovrin',
      hardcoverPrize: 'Muqovali kitob sovrini',
      referralProgress: "Do'stlar taklifi",
      friends: "do'st",
      inviteFriends: "Do'stlarni taklif qilish",
      details: 'Batafsil',
      communityDrive: 'Xayriya aksiyasi',
      donors: 'homiy',
      donateTitle: 'Har bir xayriya — kimdir uchun kitob',
      donateNow: 'Xayriya qilish',
      dailyStreakTitle: 'Kunlik seriya',
      day7Bonus: '7-kun bonusi · +100 💊',
      libraryTile: 'Kutubxona',
      statsTile: 'Statistika',
      leaderboardTile: 'Reyting',
      at500: '500 💊 da',
      unlocked: 'Ochiq',
      goalWord: 'Maqsad',
    },
    shop: {
      deliveryTitle: 'Har shanba yetkazib beriladi',
      deliverySubtitle: 'Barcha nashrlar bepul kuryer orqali yuboriladi',
      all: 'Barchasi',
      classics: 'Klassika',
      bestsellers: 'Bestsellerlar',
      editions: 'nashr',
      soldOut: 'Tugagan',
    },
    library: {
      unlocksAt500: '500 💊 da ochiladi',
      unlockedTitle: 'Elektron kutubxona ochildi',
      quickWays: "MedCoin yig'ishning tezkor usullari",
      referrals: 'Takliflar',
      battle: 'Bellashuv',
      spinWheel: "G'ildirak",
      catalog: 'Tungi katalog',
      sampleOpen: '1-bob namunasi ochiq',
    },
    leaderboard: {
      week: 'Hafta',
      month: 'Oy',
      allTime: 'Barcha vaqt',
      you: 'Siz',
    },
    profile: {
      leaves: 'MedCoin',
      streak: 'Seriya',
      rank: 'Daraja',
      certificate: 'Mavsum sertifikati',
      orders: 'Buyurtmalarim',
      quotes: 'Saqlangan iqtiboslar',
      goals: 'Maqsadlarim',
      statistics: 'Statistika',
      friends: "Do'stlar tarmog'i",
      reminders: 'Eslatmalar',
      languageLabel: 'Til',
    },
  },
  ru: {
    nav: {
      home: 'Главная',
      shop: 'Магазин',
      library: 'Библиотека',
      leaderboard: 'Рейтинг',
      profile: 'Профиль',
    },
    ranks: {
      Beginner: '🩺 Студент',
      Apprentice: '💉 Ассистент',
      Scholar: '🔬 Хирург',
      Archivist: '🏥 Главврач',
      Luminary: '👑 Ибн Сино',
    },
    home: {
      yourLeaves: 'Ваши MedCoin',
      dayStreak: 'дн. подряд',
      left: 'осталось',
      dailyGoal: 'Цель дня',
      setReadingGoal: 'Цель чтения',
      battle: 'Баттл',
      english: 'Английский',
      game: 'Игра',
      spinWheel: 'Колесо',
      win: 'Приз 💊',
      weeklyGiveaway: 'Розыгрыш недели',
      hardcoverPrize: 'Книга в твёрдом переплёте',
      referralProgress: 'Приглашения',
      friends: 'друзей',
      inviteFriends: 'Пригласить друзей',
      details: 'Подробнее',
      communityDrive: 'Сбор книг',
      donors: 'участн.',
      donateTitle: 'Каждый вклад — книга для кого-то',
      donateNow: 'Поддержать',
      dailyStreakTitle: 'Ежедневная серия',
      day7Bonus: 'Бонус 7-го дня · +100 💊',
      libraryTile: 'Библиотека',
      statsTile: 'Статистика',
      leaderboardTile: 'Рейтинг',
      at500: 'С 500 💊',
      unlocked: 'Открыто',
      goalWord: 'Цель',
    },
    shop: {
      deliveryTitle: 'Доставка каждую субботу',
      deliverySubtitle: 'Бесплатная курьерская отправка заказов',
      all: 'Все',
      classics: 'Классика',
      bestsellers: 'Бестселлеры',
      editions: 'изданий',
      soldOut: 'Распродано',
    },
    library: {
      unlocksAt500: 'Откроется на 500 💊',
      unlockedTitle: 'Библиотека открыта',
      quickWays: 'Как быстро заработать MedCoin',
      referrals: 'Друзья',
      battle: 'Баттл',
      spinWheel: 'Колесо',
      catalog: 'Каталог книг',
      sampleOpen: 'Доступна 1-я глава',
    },
    leaderboard: {
      week: 'Неделя',
      month: 'Месяц',
      allTime: 'За всё время',
      you: 'Вы',
    },
    profile: {
      leaves: 'MedCoin',
      streak: 'Серия',
      rank: 'Ранг',
      certificate: 'Сертификат сезона',
      orders: 'Мои заказы',
      quotes: 'Сохранённые цитаты',
      goals: 'Мои цели',
      statistics: 'Статистика',
      friends: 'Сеть друзей',
      reminders: 'Напоминания',
      languageLabel: 'Язык',
    },
  },
};
