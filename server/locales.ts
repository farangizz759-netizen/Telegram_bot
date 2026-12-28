import type { Lang, RankKey } from './db.ts';

export const RANK_LABELS: Record<Lang, Record<RankKey, string>> = {
  uz: {
    beginner: '🩺 Talaba',
    apprentice: '💉 Yordamchi',
    reader: '🔬 Jarroh',
    thinker: '🏥 Bosh shifokor',
    author: '👑 Ibn Sino',
  },
  ru: {
    beginner: '🩺 Студент',
    apprentice: '💉 Ассистент',
    reader: '🔬 Хирург',
    thinker: '🏥 Главврач',
    author: '👑 Ибн Сино',
  },
  en: {
    beginner: '🩺 Student',
    apprentice: '💉 Assistant',
    reader: '🔬 Surgeon',
    thinker: '🏥 Chief Doctor',
    author: '👑 Ibn Sino',
  },
};

export const WEEKLY_BOOKS = [
  'Iymon',
  'Saodat asri qissalari',
  'Ikki eshik orasi',
  'Ot kishnagan oqshom',
  'Yulduzli tunlar',
  'Mehrobdan chayon',
  'Insoniyat yulduzlari',
  'O‘sish nuqtasi',
  'Sokin daryo mavjlari',
  'Yolg‘onlar shahri',
];

export const TEXTS: Record<
  Lang,
  {
    welcome: (name: string) => string;
    btnShop: string;
    btnProfile: string;
    btnReferral: string;
    btnTop10: string;
    btnLibrary: string;
    btnContest: string;
    btnGuide: string;
    btnLang: string;
    btnBack: string;
    btnReadingTime: string;
    btnShare: string;
    btnBookList: string;
    btnSuggestBook: string;
    btnFeedback: string;
    btnCancel: string;
    localWebAppNote: (url: string) => string;
    profileText: (p: {
      name: string;
      username?: string;
      leaves: number;
      rank: string;
      nextRank: string | null;
      remaining: number;
      referrals: number;
    }) => string;
    readingTimeText: (leaves: number) => string;
    referralText: (link: string, referrals: number) => string;
    top10Header: string;
    top10YourRank: (pos: number, total: number) => string;
    contestText: (referrals: number) => string;
    bookListHeader: string;
    guideText: string;
    askFeedbackPrompt: string;
    askBookPrompt: string;
    inputSaved: string;
    inputCancelled: string;
    chooseLang: string;
    langUpdated: string;
    referralJoinedNotify: (name: string) => string;
  }
> = {
  uz: {
    welcome: (name) =>
      `Assalomu alaykum, <b>${name}</b>!\n\n<b>medical_esp</b> botiga xush kelibsiz! 💊\nVazifalarni bajaring, kitob o'qing, MedCoin yig'ing va ularni haqiqiy kitoblarga almashtiring.`,
    btnShop: "🛍 Do'kon",
    btnProfile: '👤 Profilim',
    btnReferral: '🔗 Referal havola',
    btnTop10: '🏆 TOP 10',
    btnLibrary: '📚 Kutubxona',
    btnContest: '🎁 Haftalik tanlov',
    btnGuide: "📖 Qo'llanma",
    btnLang: "🌐 Til (O'zbekcha)",
    btnBack: '⬅️ Orqaga',
    btnReadingTime: '⏱ Mutolaa vaqti',
    btnShare: "📤 Do'stlarga ulashish",
    btnBookList: "📋 Kitoblar ro'yxati",
    btnSuggestBook: '✍️ Kitob taklif qilish',
    btnFeedback: '💬 Savol yoki taklif yuborish',
    btnCancel: '❌ Bekor qilish',
    localWebAppNote: (url) =>
      `ℹ️ Mini App hozir lokal manzilda ishlamoqda: ${url}\nTelegram ichida Web App tugmasi ishlashi uchun HTTPS manzil (masalan, ngrok yoki server) kerak bo'ladi.`,
    profileText: ({ name, username, leaves, rank, nextRank, remaining, referrals }) =>
      `👤 <b>Profilim</b>\n\n` +
      `• Ism: <b>${name}</b>${username ? ` (@${username})` : ''}\n` +
      `• Balans: <b>${leaves} 💊</b>\n` +
      `• Daraja: <b>${rank}</b>` +
      (nextRank ? ` (keyingi: <b>${nextRank}</b>, yana <b>${remaining} 💊</b>)` : ' (Maksimal daraja!)') +
      `\n• Taklif etilganlar: <b>${referrals} ta</b>\n` +
      `• Haftalik tanlov holati: <b>${Math.min(referrals, 5)}/5</b> referal`,
    readingTimeText: (leaves) =>
      `⏱ <b>Mutolaa vaqti</b>\n\n` +
      `• Kutubxona bo'limi <b>500 💊</b> da ochiladi (sizda: <b>${leaves} 💊</b>).\n` +
      `• MedCoin topish yo'llari:\n` +
      `  — Har bir referal uchun: <b>+50 💊</b>\n` +
      `  — Har 5 daqiqa mutolaa: <b>+20 💊</b> (kuniga 5 martagacha)\n` +
      `  — Omad barabani va Jang maydoni`,
    referralText: (link, referrals) =>
      `🔗 <b>Shaxsiy referal havolangiz</b>\n\n` +
      `<code>${link}</code>\n\n` +
      `• Har bir taklif qilingan do'st uchun: <b>+50 💊</b>\n` +
      `• Haftalik tanlovda qatnashish uchun kamida <b>5 ta</b> referal kerak (sizda: <b>${referrals} ta</b>).`,
    top10Header: '🏆 <b>TOP 10 — Eng faol kitobxonlar</b>\n\n',
    top10YourRank: (pos, total) => `\n📍 Sizning o'rningiz: <b>#${pos}</b> / ${total}`,
    contestText: (referrals) =>
      `🎁 <b>Haftalik tanlov</b>\n\n` +
      `• Joriy sovrin: <b>"Iymon" kitobi</b>\n` +
      `• O'yin vaqti: Har chorshanba, soat <b>18:00</b>\n` +
      `• Sharti: Kamida <b>5 ta</b> do'st taklif qilish\n` +
      `• Sizning natijangiz: <b>${referrals}/5</b>`,
    bookListHeader: "📋 <b>Tanlov kitoblari ro'yxati:</b>\n\n",
    guideText:
      `📖 <b>Loyiha qo'llanmasi</b>\n\n` +
      `1. Do'stlaringizni taklif qilib <b>+50 💊</b> oling.\n` +
      `2. <b>500 💊</b> yig'ib Kutubxonani oching.\n` +
      `3. Kitob o'qib, testlarda qatnashib MedCoin yig'ing.\n` +
      `4. Do'kondan haqiqiy kitoblarga almashtiring!`,
    askFeedbackPrompt:
      '💬 Savol yoki taklifingizni bitta xabarda yozib yuboring (bekor qilish uchun pastdagi tugmani bosing):',
    askBookPrompt:
      '✍️ Qaysi kitobni tanlovga qo‘shishni taklif qilasiz? Nomini yozib yuboring:',
    inputSaved: '✅ Xabaringiz qabul qilindi va adminga yuborildi. Rahmat!',
    inputCancelled: 'Bekor qilindi.',
    chooseLang: '🌐 Tilni tanlang / Выберите язык / Choose language:',
    langUpdated: "✅ Til O'zbekchaga o'zgartirildi.",
    referralJoinedNotify: (name) =>
      `🎉 Tabriklaymiz! Sizning havolangiz orqali <b>${name}</b> qo'shildi. Sizga <b>+50 💊</b> berildi!`,
  },
  ru: {
    welcome: (name) =>
      `Здравствуйте, <b>${name}</b>!\n\nДобро пожаловать в <b>medical_esp</b>! 💊\nВыполняйте задания, читайте книги, собирайте MedCoin (💊) и обменивайте их на реальные книги.`,
    btnShop: '🛍 Магазин',
    btnProfile: '👤 Профиль',
    btnReferral: '🔗 Реферальная ссылка',
    btnTop10: '🏆 ТОП 10',
    btnLibrary: '📚 Библиотека',
    btnContest: '🎁 Еженедельный конкурс',
    btnGuide: '📖 Руководство',
    btnLang: '🌐 Язык (Русский)',
    btnBack: '⬅️ Назад',
    btnReadingTime: '⏱ Время чтения',
    btnShare: '📤 Поделиться с друзьями',
    btnBookList: '📋 Список книг',
    btnSuggestBook: '✍️ Предложить книгу',
    btnFeedback: '💬 Задать вопрос / отзыв',
    btnCancel: '❌ Отмена',
    localWebAppNote: (url) =>
      `ℹ️ Mini App сейчас запущен локально: ${url}\nДля открытия Web App внутри Telegram нужен HTTPS-адрес.`,
    profileText: ({ name, username, leaves, rank, nextRank, remaining, referrals }) =>
      `👤 <b>Мой профиль</b>\n\n` +
      `• Имя: <b>${name}</b>${username ? ` (@${username})` : ''}\n` +
      `• Баланс: <b>${leaves} 💊</b>\n` +
      `• Уровень: <b>${rank}</b>` +
      (nextRank ? ` (следующий: <b>${nextRank}</b>, осталось <b>${remaining} 💊</b>)` : ' (Максимальный!)') +
      `\n• Приглашено друзей: <b>${referrals}</b>\n` +
      `• Еженедельный конкурс: <b>${Math.min(referrals, 5)}/5</b>`,
    readingTimeText: (leaves) =>
      `⏱ <b>Время чтения</b>\n\n` +
      `• Библиотека открывается при <b>500 💊</b> (у вас: <b>${leaves} 💊</b>).\n` +
      `• Как заработать MedCoin:\n` +
      `  — За каждого друга: <b>+50 💊</b>\n` +
      `  — Каждые 5 минут чтения: <b>+20 💊</b> (до 5 раз в день)\n` +
      `  — Колесо удачи и Арена викторин`,
    referralText: (link, referrals) =>
      `🔗 <b>Ваша реферальная ссылка</b>\n\n` +
      `<code>${link}</code>\n\n` +
      `• За каждого приглашённого друга: <b>+50 💊</b>\n` +
      `• Для участия в еженедельном розыгрыше нужно минимум <b>5</b> друзей (у вас: <b>${referrals}</b>).`,
    top10Header: '🏆 <b>ТОП 10 — Лучшие читатели</b>\n\n',
    top10YourRank: (pos, total) => `\n📍 Ваше место: <b>#${pos}</b> из ${total}`,
    contestText: (referrals) =>
      `🎁 <b>Еженедельный конкурс</b>\n\n` +
      `• Приз недели: <b>Книга "Iymon"</b>\n` +
      `• Розыгрыш: Каждую среду в <b>18:00</b>\n` +
      `• Условие: Пригласить минимум <b>5</b> друзей\n` +
      `• Ваш прогресс: <b>${referrals}/5</b>`,
    bookListHeader: '📋 <b>Список книг конкурса:</b>\n\n',
    guideText:
      `📖 <b>Руководство</b>\n\n` +
      `1. Приглашайте друзей и получайте <b>+50 💊</b>.\n` +
      `2. Соберите <b>500 💊</b>, чтобы открыть Библиотеку.\n` +
      `3. Читайте и участвуйте в викторинах.\n` +
      `4. Обменивайте MedCoin на реальные книги в Магазине!`,
    askFeedbackPrompt: '💬 Напишите ваш вопрос или предложение одним сообщением:',
    askBookPrompt: '✍️ Напишите название книги, которую хотите предложить для конкурса:',
    inputSaved: '✅ Ваше сообщение отправлено администратору. Спасибо!',
    inputCancelled: 'Отменено.',
    chooseLang: '🌐 Tilni tanlang / Выберите язык / Choose language:',
    langUpdated: '✅ Язык изменён на Русский.',
    referralJoinedNotify: (name) =>
      `🎉 Поздравляем! По вашей ссылке присоединился <b>${name}</b>. Вы получили <b>+50 💊</b>!`,
  },
  en: {
    welcome: (name) =>
      `Hello, <b>${name}</b>!\n\nWelcome to <b>medical_esp</b>! 💊\nComplete tasks, read books, collect MedCoin (💊), and exchange them for real hardcover books.`,
    btnShop: '🛍 Shop',
    btnProfile: '👤 My Profile',
    btnReferral: '🔗 Referral Link',
    btnTop10: '🏆 TOP 10',
    btnLibrary: '📚 Library',
    btnContest: '🎁 Weekly Giveaway',
    btnGuide: '📖 Guide',
    btnLang: '🌐 Language (English)',
    btnBack: '⬅️ Back',
    btnReadingTime: '⏱ Reading Time',
    btnShare: '📤 Share with Friends',
    btnBookList: '📋 Book List',
    btnSuggestBook: '✍️ Suggest a Book',
    btnFeedback: '💬 Ask Question / Feedback',
    btnCancel: '❌ Cancel',
    localWebAppNote: (url) =>
      `ℹ️ The Mini App is currently running locally at: ${url}\nTelegram requires an HTTPS URL for inline Web App buttons.`,
    profileText: ({ name, username, leaves, rank, nextRank, remaining, referrals }) =>
      `👤 <b>My Profile</b>\n\n` +
      `• Name: <b>${name}</b>${username ? ` (@${username})` : ''}\n` +
      `• Balance: <b>${leaves} 💊</b>\n` +
      `• Rank: <b>${rank}</b>` +
      (nextRank ? ` (next: <b>${nextRank}</b>, <b>${remaining} 💊</b> left)` : ' (Max rank!)') +
      `\n• Referrals: <b>${referrals}</b>\n` +
      `• Weekly giveaway: <b>${Math.min(referrals, 5)}/5</b> friends`,
    readingTimeText: (leaves) =>
      `⏱ <b>Reading Time</b>\n\n` +
      `• Library unlocks at <b>500 💊</b> (you have: <b>${leaves} 💊</b>).\n` +
      `• Ways to earn MedCoin:\n` +
      `  — Each referral: <b>+50 💊</b>\n` +
      `  — Every 5 min of reading: <b>+20 💊</b> (up to 5x/day)\n` +
      `  — Lucky Spin Wheel & Quiz Battles`,
    referralText: (link, referrals) =>
      `🔗 <b>Your Personal Referral Link</b>\n\n` +
      `<code>${link}</code>\n\n` +
      `• Each invited friend earns you: <b>+50 💊</b>\n` +
      `• Weekly giveaway requires at least <b>5</b> referrals (you have: <b>${referrals}</b>).`,
    top10Header: '🏆 <b>TOP 10 — Top Readers</b>\n\n',
    top10YourRank: (pos, total) => `\n📍 Your rank: <b>#${pos}</b> of ${total}`,
    contestText: (referrals) =>
      `🎁 <b>Weekly Giveaway</b>\n\n` +
      `• Current prize: <b>"Iymon" Book</b>\n` +
      `• Draw time: Every Wednesday at <b>18:00</b>\n` +
      `• Requirement: At least <b>5</b> referrals\n` +
      `• Your progress: <b>${referrals}/5</b>`,
    bookListHeader: '📋 <b>Eligible Books List:</b>\n\n',
    guideText:
      `📖 <b>User Guide</b>\n\n` +
      `1. Invite friends to earn <b>+50 💊</b> each.\n` +
      `2. Reach <b>500 💊</b> to unlock the Library.\n` +
      `3. Read books and join Quiz Battles.\n` +
      `4. Redeem your MedCoin for real books in the Shop!`,
    askFeedbackPrompt: '💬 Please send your question or feedback in a single message:',
    askBookPrompt: '✍️ Write the title of the book you would like to suggest:',
    inputSaved: '✅ Your message has been saved and forwarded to the admin. Thank you!',
    inputCancelled: 'Cancelled.',
    chooseLang: '🌐 Tilni tanlang / Выберите язык / Choose language:',
    langUpdated: '✅ Language changed to English.',
    referralJoinedNotify: (name) =>
      `🎉 Congrats! <b>${name}</b> joined via your link. You earned <b>+50 💊</b>!`,
  },
};
