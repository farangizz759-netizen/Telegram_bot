import { Bot, InlineKeyboard, type Context } from 'grammy';
import {
  addFeedback,
  findUserByIdentifier,
  getAdminStats,
  getAllUsers,
  getFeedbacks,
  getOrCreateUser,
  getRankInfo,
  getTopUsers,
  getUser,
  getUserPosition,
  isAdminUser,
  pickWeeklyWinner,
  updateUser,
  type Lang,
  type UserRecord,
} from './db.ts';
import { RANK_LABELS, TEXTS, WEEKLY_BOOKS } from './locales.ts';

function escapeHtml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;');
}

function getMiniAppUrl(): string {
  return (process.env.MINI_APP_URL || 'http://localhost:3000').replace(/\/$/, '');
}

function isHttpsUrl(url: string): boolean {
  return url.startsWith('https://');
}

function buildMainMenu(lang: Lang, isAdmin = false): InlineKeyboard {
  const t = TEXTS[lang];
  const appUrl = getMiniAppUrl();
  const kb = new InlineKeyboard();

  if (isHttpsUrl(appUrl) && !isAdmin) {
    kb.webApp(t.btnShop, `${appUrl}/?tab=shop`);
  } else {
    kb.text(t.btnShop, 'open_shop');
  }
  kb.text(t.btnProfile, 'menu_profile').row();

  kb.text(t.btnReferral, 'menu_referral')
    .text(t.btnTop10, 'menu_top10')
    .row();

  if (isHttpsUrl(appUrl) && !isAdmin) {
    kb.webApp(t.btnLibrary, `${appUrl}/?tab=library`);
  } else {
    kb.text(t.btnLibrary, 'open_library');
  }
  kb.text(t.btnContest, 'menu_contest').row();

  kb.text(t.btnGuide, 'menu_guide')
    .text(t.btnLang, 'menu_lang');

  if (isAdmin) {
    kb.row().text('🛡 Admin Panel / Kirish', 'admin_entry');
  }

  return kb;
}

function buildBackKeyboard(lang: Lang): InlineKeyboard {
  return new InlineKeyboard().text(TEXTS[lang].btnBack, 'menu_home');
}

async function editOrReply(
  ctx: Context,
  text: string,
  replyMarkup: InlineKeyboard,
): Promise<void> {
  if (ctx.callbackQuery?.message) {
    try {
      await ctx.editMessageText(text, {
        parse_mode: 'HTML',
        reply_markup: replyMarkup,
      });
      return;
    } catch {
      // Fallback to sending a new message if edit fails
    }
  }
  await ctx.reply(text, {
    parse_mode: 'HTML',
    reply_markup: replyMarkup,
  });
}

function ensureCtxUser(ctx: Context): UserRecord | null {
  if (!ctx.from) return null;
  return getOrCreateUser(ctx.from.id, ctx.from.first_name, ctx.from.username).user;
}

async function showProfile(ctx: Context, user: UserRecord): Promise<void> {
  const lang = user.language;
  const t = TEXTS[lang];
  const rankInfo = getRankInfo(user.leaves);

  const text = t.profileText({
    name: escapeHtml(user.firstName),
    username: user.username,
    leaves: user.leaves,
    rank: RANK_LABELS[lang][rankInfo.current],
    nextRank: rankInfo.next ? RANK_LABELS[lang][rankInfo.next] : null,
    remaining: rankInfo.remaining,
    referrals: user.referralsCount,
  });

  const kb = new InlineKeyboard()
    .text(t.btnReadingTime, 'profile_reading_time')
    .row()
    .text(t.btnBack, 'menu_home');

  await editOrReply(ctx, text, kb);
}

async function showReferral(ctx: Context, user: UserRecord): Promise<void> {
  const t = TEXTS[user.language];
  const botUsername = ctx.me.username || process.env.BOT_USERNAME || 'medical_esp_bot';
  const link = `https://t.me/${botUsername}?start=${user.telegramId}`;
  const shareUrl = `https://t.me/share/url?url=${encodeURIComponent(link)}`;

  const kb = new InlineKeyboard()
    .url(t.btnShare, shareUrl)
    .row()
    .text(t.btnBack, 'menu_home');

  await editOrReply(ctx, t.referralText(link, user.referralsCount), kb);
}

async function showTop10(ctx: Context, user: UserRecord): Promise<void> {
  const t = TEXTS[user.language];
  const top = getTopUsers(10);
  const { position, total } = getUserPosition(user.telegramId);

  const lines = top.map((u, idx) => {
    const medal = idx === 0 ? '🥇' : idx === 1 ? '🥈' : idx === 2 ? '🥉' : `${idx + 1}.`;
    return `${medal} <b>${escapeHtml(u.firstName)}</b> — <b>${u.leaves} 💊</b>`;
  });

  const text = t.top10Header + lines.join('\n') + t.top10YourRank(position, total);
  await editOrReply(ctx, text, buildBackKeyboard(user.language));
}

async function showContest(ctx: Context, user: UserRecord): Promise<void> {
  const t = TEXTS[user.language];
  const kb = new InlineKeyboard()
    .text(t.btnBookList, 'contest_books')
    .text(t.btnSuggestBook, 'contest_suggest')
    .row()
    .text(t.btnBack, 'menu_home');

  await editOrReply(ctx, t.contestText(user.referralsCount), kb);
}

async function showGuide(ctx: Context, user: UserRecord): Promise<void> {
  const t = TEXTS[user.language];
  const kb = new InlineKeyboard()
    .text(t.btnFeedback, 'guide_feedback')
    .row()
    .text(t.btnBack, 'menu_home');

  await editOrReply(ctx, t.guideText, kb);
}

async function showLangPicker(ctx: Context, user: UserRecord): Promise<void> {
  const kb = new InlineKeyboard()
    .text("🇺🇿 O'zbekcha", 'set_lang:uz')
    .text('🇷🇺 Русский', 'set_lang:ru')
    .text('🇬🇧 English', 'set_lang:en')
    .row()
    .text(TEXTS[user.language].btnBack, 'menu_home');

  await editOrReply(ctx, TEXTS[user.language].chooseLang, kb);
}

async function showWebAppLauncher(ctx: Context, user: UserRecord, tab: 'shop' | 'library'): Promise<void> {
  const t = TEXTS[user.language];
  const appUrl = getMiniAppUrl();
  const targetUrl = `${appUrl}/?tab=${tab}`;
  const label = tab === 'shop' ? t.btnShop : t.btnLibrary;
  const adminFlag = isAdminUser(user.telegramId, user.username);

  if (!isHttpsUrl(appUrl)) {
    await ctx.reply(t.localWebAppNote(targetUrl));
    return;
  }

  if (adminFlag) {
    const kb = new InlineKeyboard()
      .webApp('🛠 Admin sifatida kirish', `${appUrl}/?tab=admin`)
      .webApp(`👤 Foydalanuvchi (${label})`, targetUrl)
      .row()
      .text(t.btnBack, 'menu_home');
    await ctx.reply(
      `🛡 <b>Kirish rejimini tanlang</b>\n\nMini App’ga qaysi sifatda kirmoqchisiz?`,
      { parse_mode: 'HTML', reply_markup: kb },
    );
    return;
  }

  const kb = new InlineKeyboard()
    .webApp(label, targetUrl)
    .row()
    .text(t.btnBack, 'menu_home');
  await ctx.reply(`${label}:`, { reply_markup: kb });
}

async function showAdminMenu(ctx: Context): Promise<void> {
  const stats = getAdminStats();
  const appUrl = getMiniAppUrl();
  const text =
    `🛠 <b>Admin Panel (@medical_esp_bot)</b>\n\n` +
    `👥 Foydalanuvchilar: <b>${stats.totalUsers}</b>\n` +
    `💊 Jami MedCoin: <b>${stats.totalLeaves} 💊</b>\n` +
    `🔗 Jami referallar: <b>${stats.totalReferrals}</b>\n` +
    `💬 Fikrlar / takliflar: <b>${stats.totalFeedbacks}</b>`;

  const kb = new InlineKeyboard()
    .text('📢 Broadcast (Xabar yuborish)', 'admin_broadcast')
    .row()
    .text("💊 MedCoin qo'shish / ayirish", 'admin_add_coins')
    .row()
    .text('💬 Fikrlar va takliflar', 'admin_feedbacks')
    .text("🎲 G'olibni aniqlash", 'admin_draw_winner');

  if (isHttpsUrl(appUrl)) {
    kb.row().webApp('📊 Web Admin Panel', `${appUrl}/?tab=admin`);
  }

  await editOrReply(ctx, text, kb);
}

export async function registerBotCommands(bot: Bot): Promise<void> {
  await bot.api.setMyCommands([
    { command: 'start', description: 'Botni ishga tushirish / Asosiy menyu' },
    { command: 'myid', description: 'Telegram ID raqamimni ko\u2018rish' },
    { command: 'shop', description: "Do'konni ochish (Mini App)" },
    { command: 'library', description: 'Kutubxonani ochish (Mini App)' },
    { command: 'profile', description: 'Mening profilim va balansim' },
    { command: 'referral', description: 'Referal havola (+50 💊)' },
    { command: 'top10', description: 'TOP 10 kitobxonlar reytingi' },
    { command: 'contest', description: 'Haftalik kitob tanlovi' },
    { command: 'guide', description: "Qo'llanma va yordam" },
    { command: 'lang', description: "Tilni o'zgartirish (UZ / RU / EN)" },
  ]);

  const appUrl = getMiniAppUrl();
  if (isHttpsUrl(appUrl)) {
    await bot.api.setChatMenuButton({
      menu_button: {
        type: 'web_app',
        text: 'medical_esp',
        web_app: { url: appUrl },
      },
    });
  }
}

export function createBot(token: string): Bot {
  const bot = new Bot(token);
  const broadcastDrafts = new Map<number, string>();

  bot.command('start', async (ctx) => {
    const from = ctx.from;
    if (!from) return;

    const payload = ctx.match?.trim();
    const referredBy = payload && /^\d+$/.test(payload) ? Number(payload) : undefined;

    const { user, isNew } = getOrCreateUser(
      from.id,
      from.first_name,
      from.username,
      referredBy,
    );

    if (isNew && user.referredBy) {
      const referrer = getUser(user.referredBy);
      if (referrer) {
        try {
          await bot.api.sendMessage(
            referrer.telegramId,
            TEXTS[referrer.language].referralJoinedNotify(escapeHtml(from.first_name)),
            { parse_mode: 'HTML' },
          );
        } catch {
          // Ignore if referrer blocked the bot
        }
      }
    }

    const t = TEXTS[user.language];
    const adminFlag = isAdminUser(user.telegramId, user.username);
    await ctx.reply(t.welcome(escapeHtml(user.firstName)), {
      parse_mode: 'HTML',
      reply_markup: buildMainMenu(user.language, adminFlag),
    });
  });

  bot.command('menu', async (ctx) => {
    const user = ensureCtxUser(ctx);
    if (!user) return;
    const adminFlag = isAdminUser(user.telegramId, user.username);
    await ctx.reply(TEXTS[user.language].welcome(escapeHtml(user.firstName)), {
      parse_mode: 'HTML',
      reply_markup: buildMainMenu(user.language, adminFlag),
    });
  });

  bot.command('shop', async (ctx) => {
    const user = ensureCtxUser(ctx);
    if (user) await showWebAppLauncher(ctx, user, 'shop');
  });

  bot.command('library', async (ctx) => {
    const user = ensureCtxUser(ctx);
    if (user) await showWebAppLauncher(ctx, user, 'library');
  });

  bot.command('profile', async (ctx) => {
    const user = ensureCtxUser(ctx);
    if (user) await showProfile(ctx, user);
  });

  bot.command('myid', async (ctx) => {
    if (!ctx.from) return;
    const user = ensureCtxUser(ctx);
    if (!user) return;
    await ctx.reply(
      `🆔 Telegram ID: <code>${user.telegramId}</code>${user.username ? `\n👤 Username: @${escapeHtml(user.username)}` : ''}`,
      { parse_mode: 'HTML' },
    );
  });

  bot.command('referral', async (ctx) => {
    const user = ensureCtxUser(ctx);
    if (user) await showReferral(ctx, user);
  });

  bot.command('top10', async (ctx) => {
    const user = ensureCtxUser(ctx);
    if (user) await showTop10(ctx, user);
  });

  bot.command('contest', async (ctx) => {
    const user = ensureCtxUser(ctx);
    if (user) await showContest(ctx, user);
  });

  bot.command('guide', async (ctx) => {
    const user = ensureCtxUser(ctx);
    if (user) await showGuide(ctx, user);
  });

  bot.command('lang', async (ctx) => {
    const user = ensureCtxUser(ctx);
    if (user) await showLangPicker(ctx, user);
  });

  bot.command('admin', async (ctx) => {
    const user = ensureCtxUser(ctx);
    if (!user || !isAdminUser(user.telegramId, user.username)) {
      await ctx.reply("⛔️ Sizda admin huquqi yo'q.");
      return;
    }
    await showAdminMenu(ctx);
  });

  bot.callbackQuery('admin_entry', async (ctx) => {
    await ctx.answerCallbackQuery();
    const user = ensureCtxUser(ctx);
    if (!user || !isAdminUser(user.telegramId, user.username)) return;
    const appUrl = getMiniAppUrl();
    const kb = new InlineKeyboard();
    if (isHttpsUrl(appUrl)) {
      kb.webApp('👤 Foydalanuvchi sifatida ochish', `${appUrl}/`)
        .row()
        .webApp('🛠 Admin sifatida ochish', `${appUrl}/?tab=admin`)
        .row();
    }
    kb.text('📊 Bot ichida boshqarish (/admin)', 'admin_menu')
      .row()
      .text(TEXTS[user.language].btnBack, 'menu_home');

    await editOrReply(
      ctx,
      '🛡 <b>Admin kirish rejimi</b>\n\nMini App’ga qaysi sifatda kirishni tanlang:',
      kb,
    );
  });

  bot.callbackQuery('admin_menu', async (ctx) => {
    await ctx.answerCallbackQuery();
    const user = ensureCtxUser(ctx);
    if (!user || !isAdminUser(user.telegramId, user.username)) return;
    broadcastDrafts.delete(user.telegramId);
    updateUser(user.telegramId, { awaitingInput: null });
    await showAdminMenu(ctx);
  });

  bot.callbackQuery('admin_broadcast', async (ctx) => {
    await ctx.answerCallbackQuery();
    const user = ensureCtxUser(ctx);
    if (!user || !isAdminUser(user.telegramId, user.username)) return;
    broadcastDrafts.delete(user.telegramId);
    updateUser(user.telegramId, { awaitingInput: 'admin_broadcast' });
    const kb = new InlineKeyboard().text('❌ Bekor qilish', 'admin_menu');
    await editOrReply(
      ctx,
      '📢 Barcha foydalanuvchilarga yuboriladigan xabar matnini yuboring.\n\nYuborishdan oldin xabarni ko‘rib, tasdiqlaysiz.',
      kb,
    );
  });

  bot.callbackQuery('admin_broadcast_send', async (ctx) => {
    await ctx.answerCallbackQuery();
    const user = ensureCtxUser(ctx);
    if (!user || !isAdminUser(user.telegramId, user.username)) return;
    const draft = broadcastDrafts.get(user.telegramId);
    if (!draft || user.awaitingInput !== 'admin_broadcast_confirm') {
      await editOrReply(ctx, '⏳ Xabar loyihasi topilmadi. Admin menyudan qayta boshlang.', new InlineKeyboard().text('⬅️ Admin menyu', 'admin_menu'));
      return;
    }

    broadcastDrafts.delete(user.telegramId);
    updateUser(user.telegramId, { awaitingInput: null });
    const recipients = getAllUsers();
    let sent = 0;
    let failed = 0;
    for (const [index, target] of recipients.entries()) {
      try {
        await bot.api.sendMessage(target.telegramId, draft);
        sent++;
      } catch {
        failed++;
      }
      // Keep bulk delivery below Telegram's usual broadcast rate limit.
      if (index < recipients.length - 1) {
        await new Promise((resolve) => setTimeout(resolve, 50));
      }
    }

    await editOrReply(
      ctx,
      `✅ Ommaviy xabar yakunlandi.\nJami: <b>${recipients.length}</b>\nYuborildi: <b>${sent}</b>\nYetib bormadi: <b>${failed}</b>`,
      new InlineKeyboard().text('⬅️ Admin menyu', 'admin_menu'),
    );
  });

  bot.callbackQuery('admin_broadcast_cancel', async (ctx) => {
    await ctx.answerCallbackQuery('Xabar yuborilmadi');
    const user = ensureCtxUser(ctx);
    if (!user || !isAdminUser(user.telegramId, user.username)) return;
    broadcastDrafts.delete(user.telegramId);
    updateUser(user.telegramId, { awaitingInput: null });
    await showAdminMenu(ctx);
  });

  bot.callbackQuery('admin_add_coins', async (ctx) => {
    await ctx.answerCallbackQuery();
    const user = ensureCtxUser(ctx);
    if (!user || !isAdminUser(user.telegramId, user.username)) return;
    updateUser(user.telegramId, { awaitingInput: 'admin_add_coins' });
    const kb = new InlineKeyboard().text('❌ Bekor qilish', 'admin_menu');
    await editOrReply(
      ctx,
      "💊 Foydalanuvchi ID yoki @username va miqdorni yozing.\nMisol: <code>@Xusanov_0809 +500</code> yoki <code>506524619 -100</code>",
      kb,
    );
  });

  bot.callbackQuery('admin_feedbacks', async (ctx) => {
    await ctx.answerCallbackQuery();
    const user = ensureCtxUser(ctx);
    if (!user || !isAdminUser(user.telegramId, user.username)) return;
    const list = getFeedbacks(10);
    const text =
      list.length === 0
        ? '💬 Hozircha fikrlar va takliflar yo‘q.'
        : '💬 <b>Oxirgi 10 ta murojaat:</b>\n\n' +
          list
            .map((f, i) => {
              const icon = f.type === 'book_suggestion' ? '📚' : '💬';
              return `${i + 1}. ${icon} [${f.telegramId}]: ${escapeHtml(f.text)}`;
            })
            .join('\n');
    const kb = new InlineKeyboard().text('⬅️ Admin menyu', 'admin_menu');
    await editOrReply(ctx, text, kb);
  });

  bot.callbackQuery('admin_draw_winner', async (ctx) => {
    await ctx.answerCallbackQuery();
    const user = ensureCtxUser(ctx);
    if (!user || !isAdminUser(user.telegramId, user.username)) return;
    const { winner, eligibleCount } = pickWeeklyWinner();
    const text = !winner
      ? '👥 Hali foydalanuvchilar yo‘q.'
      : `🎲 <b>Haftalik tanlov g'olibi aniqlandi!</b>\n\n` +
        `• Ism: <b>${escapeHtml(winner.firstName)}</b>` +
        (winner.username ? ` (@${winner.username})` : '') +
        `\n• ID: <code>${winner.telegramId}</code>\n` +
        `• Balans: <b>${winner.leaves} 💊</b>\n` +
        `• Referallar: <b>${winner.referralsCount}</b>\n` +
        (eligibleCount > 0
          ? `<i>(5+ referal shartini bajargan ${eligibleCount} kishi orasidan tanlandi)</i>`
          : `<i>(Hali 5+ referalli ishtirokchi yo'qligi uchun barcha orasidan tanlandi)</i>`);
    const kb = new InlineKeyboard().text('⬅️ Admin menyu', 'admin_menu');
    await editOrReply(ctx, text, kb);
  });

  bot.callbackQuery('menu_home', async (ctx) => {
    await ctx.answerCallbackQuery();
    const user = ensureCtxUser(ctx);
    if (!user) return;
    updateUser(user.telegramId, { awaitingInput: null });
    await editOrReply(
      ctx,
      TEXTS[user.language].welcome(escapeHtml(user.firstName)),
      buildMainMenu(user.language, isAdminUser(user.telegramId, user.username)),
    );
  });

  bot.callbackQuery('open_shop', async (ctx) => {
    await ctx.answerCallbackQuery();
    const user = ensureCtxUser(ctx);
    if (user) await showWebAppLauncher(ctx, user, 'shop');
  });

  bot.callbackQuery('open_library', async (ctx) => {
    await ctx.answerCallbackQuery();
    const user = ensureCtxUser(ctx);
    if (user) await showWebAppLauncher(ctx, user, 'library');
  });

  bot.callbackQuery('menu_profile', async (ctx) => {
    await ctx.answerCallbackQuery();
    const user = ensureCtxUser(ctx);
    if (user) await showProfile(ctx, user);
  });

  bot.callbackQuery('profile_reading_time', async (ctx) => {
    await ctx.answerCallbackQuery();
    const user = ensureCtxUser(ctx);
    if (!user) return;
    const t = TEXTS[user.language];
    const kb = new InlineKeyboard().text(t.btnBack, 'menu_profile');
    await editOrReply(ctx, t.readingTimeText(user.leaves), kb);
  });

  bot.callbackQuery('menu_referral', async (ctx) => {
    await ctx.answerCallbackQuery();
    const user = ensureCtxUser(ctx);
    if (user) await showReferral(ctx, user);
  });

  bot.callbackQuery('menu_top10', async (ctx) => {
    await ctx.answerCallbackQuery();
    const user = ensureCtxUser(ctx);
    if (user) await showTop10(ctx, user);
  });

  bot.callbackQuery('menu_contest', async (ctx) => {
    await ctx.answerCallbackQuery();
    const user = ensureCtxUser(ctx);
    if (user) await showContest(ctx, user);
  });

  bot.callbackQuery('contest_books', async (ctx) => {
    await ctx.answerCallbackQuery();
    const user = ensureCtxUser(ctx);
    if (!user) return;
    const t = TEXTS[user.language];
    const list = WEEKLY_BOOKS.map((b, i) => `${i + 1}. ${escapeHtml(b)}`).join('\n');
    const kb = new InlineKeyboard()
      .text(t.btnSuggestBook, 'contest_suggest')
      .row()
      .text(t.btnBack, 'menu_contest');

    await editOrReply(ctx, t.bookListHeader + list, kb);
  });

  bot.callbackQuery('contest_suggest', async (ctx) => {
    await ctx.answerCallbackQuery();
    const user = ensureCtxUser(ctx);
    if (!user) return;
    updateUser(user.telegramId, { awaitingInput: 'book_suggestion' });
    const t = TEXTS[user.language];
    const kb = new InlineKeyboard().text(t.btnCancel, 'cancel_input');
    await editOrReply(ctx, t.askBookPrompt, kb);
  });

  bot.callbackQuery('menu_guide', async (ctx) => {
    await ctx.answerCallbackQuery();
    const user = ensureCtxUser(ctx);
    if (user) await showGuide(ctx, user);
  });

  bot.callbackQuery('guide_feedback', async (ctx) => {
    await ctx.answerCallbackQuery();
    const user = ensureCtxUser(ctx);
    if (!user) return;
    updateUser(user.telegramId, { awaitingInput: 'feedback' });
    const t = TEXTS[user.language];
    const kb = new InlineKeyboard().text(t.btnCancel, 'cancel_input');
    await editOrReply(ctx, t.askFeedbackPrompt, kb);
  });

  bot.callbackQuery('cancel_input', async (ctx) => {
    await ctx.answerCallbackQuery();
    const user = ensureCtxUser(ctx);
    if (!user) return;
    updateUser(user.telegramId, { awaitingInput: null });
    await editOrReply(
      ctx,
      TEXTS[user.language].inputCancelled,
      buildMainMenu(user.language, isAdminUser(user.telegramId, user.username)),
    );
  });

  bot.callbackQuery('menu_lang', async (ctx) => {
    await ctx.answerCallbackQuery();
    const user = ensureCtxUser(ctx);
    if (user) await showLangPicker(ctx, user);
  });

  bot.callbackQuery(/^set_lang:(uz|ru|en)$/, async (ctx) => {
    await ctx.answerCallbackQuery();
    if (!ctx.from) return;
    const nextLang = ctx.match[1] as Lang;
    getOrCreateUser(ctx.from.id, ctx.from.first_name, ctx.from.username);
    updateUser(ctx.from.id, { language: nextLang });
    const t = TEXTS[nextLang];
    await editOrReply(
      ctx,
      t.langUpdated,
      buildMainMenu(nextLang, isAdminUser(ctx.from.id, ctx.from.username)),
    );
  });

  bot.on('message:text', async (ctx) => {
    const user = ensureCtxUser(ctx);
    if (!user || !user.awaitingInput) return;

    const inputType = user.awaitingInput;

    if (inputType === 'admin_broadcast' && isAdminUser(user.telegramId, user.username)) {
      const draft = ctx.message.text.trim();
      if (!draft) {
        await ctx.reply('⚠️ Xabar bo‘sh. Matn yuboring yoki bekor qiling.');
        return;
      }
      broadcastDrafts.set(user.telegramId, draft);
      updateUser(user.telegramId, { awaitingInput: 'admin_broadcast_confirm' });
      const preview = draft.length > 2500 ? `${draft.slice(0, 2500)}…\n\n(Oldindan ko‘rish qisqartirildi)` : draft;
      await ctx.reply(`🔎 <b>Xabar oldindan ko‘rishi:</b>\n\n${escapeHtml(preview)}\n\n👥 Qabul qiluvchilar: <b>${getAllUsers().length}</b> ta\n\nYuborishni tasdiqlaysizmi?`, {
        parse_mode: 'HTML',
        reply_markup: new InlineKeyboard()
          .text('✅ Ha, yuborish', 'admin_broadcast_send')
          .row()
          .text('❌ Bekor qilish', 'admin_broadcast_cancel'),
      });
      return;
    }

    if (inputType === 'admin_add_coins' && isAdminUser(user.telegramId, user.username)) {
      const parts = ctx.message.text.trim().split(/\s+/);
      const target = parts[0] ? findUserByIdentifier(parts[0]) : undefined;
      const delta = parts[1] ? Number(parts[1]) : NaN;
      if (!target || !Number.isFinite(delta)) {
        await ctx.reply(
          "⚠️ Format noto'g'ri yoki foydalanuvchi topilmadi. Misol: <code>@Xusanov_0809 +500</code>",
          { parse_mode: 'HTML' },
        );
        return;
      }
      const nextLeaves = Math.max(0, target.leaves + Math.trunc(delta));
      updateUser(target.telegramId, { leaves: nextLeaves });
      updateUser(user.telegramId, { awaitingInput: null });
      try {
        await bot.api.sendMessage(
          target.telegramId,
          `💊 Admin balansingizni yangiladi: <b>${delta >= 0 ? `+${Math.trunc(delta)}` : Math.trunc(delta)} 💊</b>\nJoriy balans: <b>${nextLeaves} 💊</b>`,
          { parse_mode: 'HTML' },
        );
      } catch {
        // Ignore if user blocked the bot
      }
      await ctx.reply(
        `✅ <b>${escapeHtml(target.firstName)}</b> yangi balansi: <b>${nextLeaves} 💊</b>`,
        {
          parse_mode: 'HTML',
          reply_markup: new InlineKeyboard().text('⬅️ Admin menyu', 'admin_menu'),
        },
      );
      return;
    }

    if (inputType !== 'feedback' && inputType !== 'book_suggestion') return;

    addFeedback(user.telegramId, inputType, ctx.message.text);
    updateUser(user.telegramId, { awaitingInput: null });

    const adminIds = (process.env.ADMIN_IDS || '')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    for (const adminId of adminIds) {
      try {
        const tag = inputType === 'book_suggestion' ? '📚 Book suggestion' : '💬 Feedback';
        const sender = `${escapeHtml(user.firstName)} (${user.telegramId}${user.username ? `, @${user.username}` : ''})`;
        await bot.api.sendMessage(
          adminId,
          `<b>${tag}</b>\nFrom: ${sender}\n\n${escapeHtml(ctx.message.text)}`,
          { parse_mode: 'HTML' },
        );
      } catch {
        // Ignore unreachable admin IDs
      }
    }

    await ctx.reply(TEXTS[user.language].inputSaved, {
      reply_markup: buildMainMenu(
        user.language,
        isAdminUser(user.telegramId, user.username),
      ),
    });
  });

  bot.catch((err) => {
    console.error('Bot error:', err);
  });

  return bot;
}
