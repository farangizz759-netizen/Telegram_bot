import crypto from 'crypto';
import 'dotenv/config';
import express from 'express';
import { webhookCallback } from 'grammy';
import fs from 'fs';
import path from 'path';
import { createBot, registerBotCommands } from './bot.ts';
import {
  addAdminBook,
  addBattle,
  addBattleSection,
  completeBattleStage,
  createEnglishLesson,
  createSpinSegment,
  createWordPuzzle,
  deleteAdminBook,
  deleteBattle,
  deleteBattleSection,
  deleteEnglishLesson,
  deleteSpinSegment,
  deleteWordPuzzle,
  getAdminBooks,
  getAdminStats,
  getAllUsers,
  getBattleSections,
  getBattles,
  getEnglishLessons,
  getFeedbacks,
  getOrCreateUser,
  getSpinSegments,
  getTopUsers,
  getUser,
  getUserBattleProgress,
  getUserOrders,
  getWordPuzzles,
  isAdminUser,
  pickWeeklyWinner,
  redeemBookOrder,
  toggleAdminBookSoldOut,
  toggleBattleActive,
  toggleEnglishLesson,
  updateAdminBook,
  updateBattle,
  updateEnglishLesson,
  updateUser,
  type BattleQuestion,
  type BattleStage,
  type Lang,
} from './db.ts';

function verifyTelegramInitData(initData: string, botToken: string): Record<string, string> | null {
  try {
    const params = new URLSearchParams(initData);
    const hash = params.get('hash');
    if (!hash) return null;

    params.delete('hash');
    const dataCheckString = Array.from(params.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([k, v]) => `${k}=${v}`)
      .join('\n');

    const secretKey = crypto.createHmac('sha256', 'WebAppData').update(botToken).digest();
    const expectedHash = crypto.createHmac('sha256', secretKey).update(dataCheckString).digest('hex');

    if (expectedHash !== hash) return null;
    return Object.fromEntries(params.entries());
  } catch {
    return null;
  }
}

async function main(): Promise<void> {
  const botToken = process.env.BOT_TOKEN;
  if (!botToken) {
    throw new Error('BOT_TOKEN is missing in .env');
  }

  const uploadsDir = process.env.UPLOADS_DIR
    ? path.resolve(process.env.UPLOADS_DIR)
    : path.resolve(process.cwd(), 'server', 'uploads');
  if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
  }

  const app = express();
  app.use(express.json({ limit: '30mb' }));
  app.use('/uploads', express.static(uploadsDir));
  app.use((_req, res, next) => {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, x-telegram-init-data');
    res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PUT,DELETE,OPTIONS');
    next();
  });

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, bot: process.env.BOT_USERNAME || 'medical_esp_bot' });
  });

  app.post('/api/auth', (req, res) => {
    const initData = String(req.body?.initData || '');
    const verified = verifyTelegramInitData(initData, botToken);
    if (!verified || !verified.user) {
      res.status(401).json({ error: 'Invalid Telegram initData' });
      return;
    }

    const tgUser = JSON.parse(verified.user) as {
      id: number;
      first_name: string;
      last_name?: string;
      username?: string;
    };
    const fullName = [tgUser.first_name, tgUser.last_name].filter(Boolean).join(' ');
    const { user } = getOrCreateUser(tgUser.id, fullName, tgUser.username);
    res.json({
      user,
      orders: getUserOrders(user.telegramId),
      battleProgress: getUserBattleProgress(user.telegramId),
      isAdmin: isAdminUser(user.telegramId, user.username),
    });
  });

  function requireAdmin(req: express.Request, res: express.Response): boolean {
    const initData = String(req.headers['x-telegram-init-data'] || '');
    const verified = verifyTelegramInitData(initData, botToken!);
    if (!verified || !verified.user) {
      res.status(401).json({ error: 'Unauthorized' });
      return false;
    }
    const tgUser = JSON.parse(verified.user) as { id: number; username?: string };
    if (!isAdminUser(tgUser.id, tgUser.username)) {
      res.status(403).json({ error: 'Forbidden' });
      return false;
    }
    return true;
  }

  app.get('/api/catalog', (_req, res) => {
    res.json({ books: getAdminBooks() });
  });

  app.get('/api/battles', (_req, res) => {
    res.json({
      sections: getBattleSections(),
      battles: getBattles(true),
    });
  });

  app.get('/api/english', (_req, res) => {
    res.json({
      lessons: getEnglishLessons(false),
    });
  });

  app.get('/api/games', (_req, res) => {
    res.json({
      wordPuzzles: getWordPuzzles(false),
      spinSegments: getSpinSegments(),
    });
  });

  app.post('/api/shop/redeem', async (req, res) => {
    const initData = String(req.headers['x-telegram-init-data'] || req.body?.initData || '');
    const verified = verifyTelegramInitData(initData, botToken!);
    if (!verified || !verified.user) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }
    const tgUser = JSON.parse(verified.user) as { id: number };
    const bookId = String(req.body?.bookId || '');
    const result = redeemBookOrder(tgUser.id, bookId);
    if (!result.ok) {
      res.status(400).json({ error: result.error });
      return;
    }

    const adminIds = (process.env.ADMIN_IDS || '')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    for (const adminId of adminIds) {
      try {
        await bot.api.sendMessage(
          adminId,
          `🛒 <b>Yangi buyurtma!</b>\nKitob: <b>${result.book.title}</b>\nXaridor: <b>${result.user.firstName}</b> (${result.user.telegramId})\nNarxi: <b>${result.order.leavesSpent} 💊</b>\nQolgan soni: <b>${result.book.stock} ta</b>`,
          { parse_mode: 'HTML' },
        );
      } catch {
        // Ignore unreachable admin IDs
      }
    }

    res.json({
      order: result.order,
      user: result.user,
      book: result.book,
    });
  });

  app.post('/api/battles/:id/complete', async (req, res) => {
    const initData = String(req.headers['x-telegram-init-data'] || req.body?.initData || '');
    const verified = verifyTelegramInitData(initData, botToken!);
    if (!verified || !verified.user) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }
    const tgUser = JSON.parse(verified.user) as { id: number };
    const battle = getBattles(false).find((b) => b.id === req.params.id);
    if (!battle) {
      res.status(404).json({ error: 'Battle not found' });
      return;
    }

    const stageId = String(req.body?.stageId || battle.stages[0]?.id || '');
    const correctCount = Number(req.body?.correctCount ?? 0);
    const totalCount = Number(req.body?.totalCount ?? 1);
    const result = completeBattleStage(tgUser.id, battle.id, stageId, correctCount, totalCount);
    if (!result.ok) {
      res.status(400).json({ error: result.error });
      return;
    }

    if (result.passed && result.awardedLeaves > 0) {
      try {
        await bot.api.sendMessage(
          tgUser.id,
          `⚔️ <b>${battle.title}</b> — bosqich muvaffaqiyatli yakunlandi (${result.scorePercent}%)!\nSizga <b>+${result.awardedLeaves} 💊 MedCoin</b> berildi va keyingi bosqich ochildi!`,
          { parse_mode: 'HTML' },
        );
      } catch {
        // Ignore if bot chat unavailable
      }
    }

    res.json(result);
  });

  app.get('/api/admin/overview', (req, res) => {
    if (!requireAdmin(req, res)) return;
    res.json({
      stats: getAdminStats(),
      users: getAllUsers(),
      feedbacks: getFeedbacks(30),
      books: getAdminBooks(),
      sections: getBattleSections(),
      battles: getBattles(false),
      englishLessons: getEnglishLessons(true),
      wordPuzzles: getWordPuzzles(true),
      spinSegments: getSpinSegments(),
    });
  });

  app.post('/api/admin/games/puzzles', (req, res) => {
    if (!requireAdmin(req, res)) return;
    const word = String(req.body?.word || '').trim();
    if (!word) {
      res.status(400).json({ error: 'Word is required' });
      return;
    }
    const hint = String(req.body?.hint || '').trim();
    const rewardLeaves = Math.max(0, Number(req.body?.rewardLeaves ?? 20));
    const puzzle = createWordPuzzle({ word, hint, rewardLeaves });
    res.json({ puzzle });
  });

  app.delete('/api/admin/games/puzzles/:id', (req, res) => {
    if (!requireAdmin(req, res)) return;
    const ok = deleteWordPuzzle(req.params.id);
    if (!ok) {
      res.status(404).json({ error: 'Puzzle not found' });
      return;
    }
    res.json({ ok: true });
  });

  app.post('/api/admin/games/spin', (req, res) => {
    if (!requireAdmin(req, res)) return;
    const leaves = Math.max(1, Number(req.body?.leaves ?? 10));
    const color = String(req.body?.color || '#10B981').trim();
    const segment = createSpinSegment({ leaves, color });
    res.json({ segment });
  });

  app.delete('/api/admin/games/spin/:id', (req, res) => {
    if (!requireAdmin(req, res)) return;
    const ok = deleteSpinSegment(req.params.id);
    if (!ok) {
      res.status(404).json({ error: 'Segment not found' });
      return;
    }
    res.json({ ok: true });
  });

  app.post('/api/admin/english', (req, res) => {
    if (!requireAdmin(req, res)) return;
    const title = String(req.body?.title || '').trim();
    if (!title) {
      res.status(400).json({ error: 'Lesson title is required' });
      return;
    }
    const level = String(req.body?.level || 'A2').trim();
    const duration = String(req.body?.duration || '5 min').trim();
    const summary = String(req.body?.summary || '').trim();
    const vocabulary = Array.isArray(req.body?.vocabulary)
      ? req.body.vocabulary.map((v: unknown) => String(v).trim()).filter(Boolean)
      : String(req.body?.vocabulary || '')
          .split(',')
          .map((v) => v.trim())
          .filter(Boolean);
    const rewardLeaves = Math.max(0, Number(req.body?.rewardLeaves ?? 20));
    const questions = Array.isArray(req.body?.questions) ? req.body.questions : [];
    const lesson = createEnglishLesson({ title, level, duration, summary, vocabulary, rewardLeaves, questions });
    res.json({ lesson });
  });

  app.put('/api/admin/english/:id', (req, res) => {
    if (!requireAdmin(req, res)) return;
    const patch: Record<string, unknown> = {};
    if (req.body?.title !== undefined) patch.title = String(req.body.title).trim();
    if (req.body?.level !== undefined) patch.level = String(req.body.level).trim();
    if (req.body?.duration !== undefined) patch.duration = String(req.body.duration).trim();
    if (req.body?.summary !== undefined) patch.summary = String(req.body.summary).trim();
    if (req.body?.rewardLeaves !== undefined) {
      patch.rewardLeaves = Math.max(0, Number(req.body.rewardLeaves));
    }
    if (Array.isArray(req.body?.questions)) {
      patch.questions = req.body.questions;
    }
    if (req.body?.vocabulary !== undefined) {
      patch.vocabulary = Array.isArray(req.body.vocabulary)
        ? req.body.vocabulary.map((v: unknown) => String(v).trim()).filter(Boolean)
        : String(req.body.vocabulary)
            .split(',')
            .map((v) => v.trim())
            .filter(Boolean);
    }
    const lesson = updateEnglishLesson(req.params.id, patch);
    if (!lesson) {
      res.status(404).json({ error: 'Lesson not found' });
      return;
    }
    res.json({ lesson });
  });

  app.post('/api/admin/english/:id/toggle', (req, res) => {
    if (!requireAdmin(req, res)) return;
    const lesson = toggleEnglishLesson(req.params.id);
    if (!lesson) {
      res.status(404).json({ error: 'Lesson not found' });
      return;
    }
    res.json({ lesson });
  });

  app.delete('/api/admin/english/:id', (req, res) => {
    if (!requireAdmin(req, res)) return;
    const ok = deleteEnglishLesson(req.params.id);
    if (!ok) {
      res.status(404).json({ error: 'Lesson not found' });
      return;
    }
    res.json({ ok: true });
  });

  app.post('/api/admin/sections', (req, res) => {
    if (!requireAdmin(req, res)) return;
    const name = String(req.body?.name || '').trim();
    if (!name) {
      res.status(400).json({ error: 'Section name is required' });
      return;
    }
    const section = addBattleSection(name);
    res.json({ section });
  });

  app.delete('/api/admin/sections/:id', (req, res) => {
    if (!requireAdmin(req, res)) return;
    const ok = deleteBattleSection(req.params.id);
    if (!ok) {
      res.status(404).json({ error: 'Section not found' });
      return;
    }
    res.json({ ok: true });
  });

  app.post('/api/admin/battles', (req, res) => {
    if (!requireAdmin(req, res)) return;
    const title = String(req.body?.title || '').trim();
    const sectionId = String(req.body?.sectionId || '').trim();
    const passPercent = Number(req.body?.passPercent ?? 60);
    const timeLimitMinutes = Number(req.body?.timeLimitMinutes ?? 0);
    const shuffleQuestions = Boolean(req.body?.shuffleQuestions);
    const rewardLeaves = Number(req.body?.rewardLeaves || 25);
    const stages = Array.isArray(req.body?.stages) ? (req.body.stages as BattleStage[]) : [];
    const questions = Array.isArray(req.body?.questions)
      ? (req.body.questions as BattleQuestion[])
      : [];
    if (!title || (stages.length === 0 && questions.length === 0)) {
      res.status(400).json({ error: 'Title and at least 1 stage/question are required' });
      return;
    }
    const battle = addBattle({
      title,
      sectionId,
      passPercent,
      timeLimitMinutes,
      shuffleQuestions,
      rewardLeaves,
      stages,
      questions,
    });
    res.json({ battle });
  });

  app.post('/api/admin/battles/:id/toggle', (req, res) => {
    if (!requireAdmin(req, res)) return;
    const updated = toggleBattleActive(req.params.id);
    if (!updated) {
      res.status(404).json({ error: 'Battle not found' });
      return;
    }
    res.json({ battle: updated });
  });

  app.put('/api/admin/battles/:id', (req, res) => {
    if (!requireAdmin(req, res)) return;
    const updated = updateBattle(req.params.id, req.body ?? {});
    if (!updated) {
      res.status(404).json({ error: 'Battle not found' });
      return;
    }
    res.json({ battle: updated });
  });

  app.delete('/api/admin/battles/:id', (req, res) => {
    if (!requireAdmin(req, res)) return;
    const ok = deleteBattle(req.params.id);
    if (!ok) {
      res.status(404).json({ error: 'Battle not found' });
      return;
    }
    res.json({ ok: true });
  });

  app.post('/api/admin/upload', (req, res) => {
    if (!requireAdmin(req, res)) return;
    const filename = String(req.body?.filename || 'file').replace(/[^a-zA-Z0-9._-]/g, '_');
    const dataBase64 = String(req.body?.dataBase64 || '');
    if (!dataBase64) {
      res.status(400).json({ error: 'File data is required' });
      return;
    }
    const cleanBase64 = dataBase64.includes(',') ? dataBase64.split(',')[1] : dataBase64;
    const storedName = `${Date.now()}-${filename}`;
    fs.writeFileSync(path.join(uploadsDir, storedName), Buffer.from(cleanBase64, 'base64'));
    res.json({ url: `/uploads/${storedName}` });
  });

  app.post('/api/admin/books', (req, res) => {
    if (!requireAdmin(req, res)) return;
    const title = String(req.body?.title || '').trim();
    const author = String(req.body?.author || '').trim();
    const category = req.body?.category === 'Classics' ? 'Classics' : 'Bestsellers';
    const priceLeaves = Number(req.body?.priceLeaves || 0);
    const discountPercent = Number(req.body?.discountPercent || 0);
    const stock = Number(req.body?.stock ?? 10);
    const coverUrl = String(req.body?.coverUrl || '').trim();
    const pdfUrl = String(req.body?.pdfUrl || '').trim();
    const description = String(req.body?.description || '').trim();
    if (!title || !Number.isFinite(priceLeaves) || priceLeaves <= 0) {
      res.status(400).json({ error: 'Title and positive price are required' });
      return;
    }
    const book = addAdminBook({
      title,
      author,
      category,
      priceLeaves,
      discountPercent,
      stock,
      coverUrl,
      pdfUrl,
      description,
    });
    res.json({ book });
  });

  app.put('/api/admin/books/:id', (req, res) => {
    if (!requireAdmin(req, res)) return;
    const updated = updateAdminBook(req.params.id, req.body ?? {});
    if (!updated) {
      res.status(404).json({ error: 'Book not found' });
      return;
    }
    res.json({ book: updated });
  });

  app.post('/api/admin/books/:id/toggle', (req, res) => {
    if (!requireAdmin(req, res)) return;
    const updated = toggleAdminBookSoldOut(req.params.id);
    if (!updated) {
      res.status(404).json({ error: 'Book not found' });
      return;
    }
    res.json({ book: updated });
  });

  app.delete('/api/admin/books/:id', (req, res) => {
    if (!requireAdmin(req, res)) return;
    const ok = deleteAdminBook(req.params.id);
    if (!ok) {
      res.status(404).json({ error: 'Book not found' });
      return;
    }
    res.json({ ok: true });
  });

  app.post('/api/admin/user/:telegramId/leaves', (req, res) => {
    if (!requireAdmin(req, res)) return;
    const telegramId = Number(req.params.telegramId);
    const target = getUser(telegramId);
    if (!target) {
      res.status(404).json({ error: 'User not found' });
      return;
    }
    const delta = typeof req.body?.delta === 'number' ? Math.trunc(req.body.delta) : null;
    const exact = typeof req.body?.leaves === 'number' ? Math.max(0, Math.trunc(req.body.leaves)) : null;
    const nextLeaves = exact !== null ? exact : delta !== null ? Math.max(0, target.leaves + delta) : target.leaves;
    const updated = updateUser(telegramId, { leaves: nextLeaves });
    res.json({ user: updated });
  });

  app.post('/api/admin/draw-winner', (req, res) => {
    if (!requireAdmin(req, res)) return;
    res.json(pickWeeklyWinner());
  });

  app.post('/api/admin/broadcast', async (req, res) => {
    if (!requireAdmin(req, res)) return;
    const text = String(req.body?.text || '').trim();
    if (!text) {
      res.status(400).json({ error: 'Message text is required' });
      return;
    }
    const users = getAllUsers();
    let sent = 0;
    let failed = 0;
    for (const u of users) {
      try {
        await bot.api.sendMessage(u.telegramId, text);
        sent += 1;
      } catch {
        failed += 1;
      }
    }
    res.json({ ok: true, sent, failed });
  });

  app.get('/api/me/:telegramId', (req, res) => {
    const user = getUser(Number(req.params.telegramId));
    if (!user) {
      res.status(404).json({ error: 'User not found' });
      return;
    }
    res.json({ user });
  });

  app.post('/api/me/:telegramId/sync', (req, res) => {
    const telegramId = Number(req.params.telegramId);
    const existing = getUser(telegramId);
    if (!existing) {
      res.status(404).json({ error: 'User not found' });
      return;
    }

    const patch: Record<string, unknown> = {};
    const { language, leaves, streakDays, readingMinutesToday, firstName } = req.body ?? {};

    if (language === 'uz' || language === 'ru' || language === 'en') {
      patch.language = language;
    }
    if (typeof leaves === 'number' && Number.isFinite(leaves) && leaves >= 0) {
      patch.leaves = Math.floor(leaves);
    }
    if (typeof streakDays === 'number' && Number.isFinite(streakDays) && streakDays >= 0) {
      patch.streakDays = Math.floor(streakDays);
    }
    if (
      typeof readingMinutesToday === 'number' &&
      Number.isFinite(readingMinutesToday) &&
      readingMinutesToday >= 0
    ) {
      patch.readingMinutesToday = Math.floor(readingMinutesToday);
    }
    if (typeof firstName === 'string' && firstName.trim()) {
      patch.firstName = firstName.trim().slice(0, 64);
    }

    const updated = updateUser(telegramId, patch);
    res.json({ user: updated });
  });

  app.post('/api/me/:telegramId/lang', (req, res) => {
    const lang = req.body?.language as Lang;
    if (lang !== 'uz' && lang !== 'ru' && lang !== 'en') {
      res.status(400).json({ error: 'Invalid language' });
      return;
    }
    const updated = updateUser(Number(req.params.telegramId), { language: lang });
    if (!updated) {
      res.status(404).json({ error: 'User not found' });
      return;
    }
    res.json({ user: updated });
  });

  app.get('/api/leaderboard', (_req, res) => {
    res.json({ top: getTopUsers(100) });
  });

  const distDir = path.resolve(process.cwd(), 'dist');
  if (fs.existsSync(distDir)) {
    app.use(
      express.static(distDir, {
        setHeaders: (res, filePath) => {
          if (filePath.endsWith('index.html')) {
            res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
            res.setHeader('Pragma', 'no-cache');
            res.setHeader('Expires', '0');
          }
        },
      }),
    );
    app.get('*', (_req, res) => {
      res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
      res.setHeader('Pragma', 'no-cache');
      res.setHeader('Expires', '0');
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  const bot = createBot(botToken);
  await registerBotCommands(bot);
  const publicAppUrl = (process.env.MINI_APP_URL || '').replace(/\/$/, '');
  const useWebhook = process.env.NODE_ENV === 'production' && publicAppUrl.startsWith('https://');
  const webhookSecret = crypto.createHash('sha256').update(`telegram-webhook:${botToken}`).digest('hex');

  if (useWebhook) {
    const webhookPath = '/api/telegram/webhook';
    app.post(webhookPath, webhookCallback(bot, 'express', { secretToken: webhookSecret }));
  }

  const apiPort = Number(process.env.PORT || process.env.API_PORT || 3001);
  app.listen(apiPort, () => {
    console.log(`Express API listening on http://localhost:${apiPort}`);
  });

  if (useWebhook) {
    await bot.api.setWebhook(`${publicAppUrl}/api/telegram/webhook`, {
      secret_token: webhookSecret,
    });
    console.log(`Telegram webhook enabled for @${process.env.BOT_USERNAME || 'medical_esp_bot'}`);
    return;
  }

  await bot.start({
    onStart: (botInfo) => {
      console.log(`Telegram bot started as @${botInfo.username} (id: ${botInfo.id})`);
    },
  });
}

main().catch((err) => {
  console.error('Fatal error:', err);
  process.exit(1);
});
