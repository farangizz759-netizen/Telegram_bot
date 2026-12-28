import {
  Award,
  BookOpen,
  FileText,
  Image as ImageIcon,
  Megaphone,
  Minus,
  Pencil,
  Plus,
  RefreshCw,
  Send,
  Shield,
  Swords,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import { useEffect, useState } from 'react';

interface AdminUser {
  telegramId: number;
  firstName: string;
  username?: string;
  leaves: number;
  referralsCount: number;
}

interface AdminFeedback {
  id: string;
  telegramId: number;
  type: 'feedback' | 'book_suggestion';
  text: string;
}

interface AdminBook {
  id: string;
  title: string;
  author: string;
  category: 'Classics' | 'Bestsellers';
  priceLeaves: number;
  discountPercent?: number;
  stock?: number;
  coverUrl?: string;
  pdfUrl?: string;
  description?: string;
  soldOut: boolean;
}

interface AdminSection {
  id: string;
  name: string;
}

interface AdminBattleStage {
  id: string;
  title: string;
  rewardLeaves: number;
  questions: { question: string; options: string[]; correctIndex: number }[];
}

interface AdminBattle {
  id: string;
  title: string;
  sectionId: string;
  passPercent: number;
  timeLimitMinutes: number;
  shuffleQuestions: boolean;
  rewardLeaves: number;
  active: boolean;
  stages: AdminBattleStage[];
  questions: { question: string; options: string[]; correctIndex: number }[];
}

interface AdminEnglishLesson {
  id: string;
  title: string;
  level: string;
  duration: string;
  summary: string;
  vocabulary: string[];
  rewardLeaves: number;
  questions?: { question: string; options: string[]; correctIndex: number }[];
  active: boolean;
}

interface AdminWordPuzzle {
  id: string;
  word: string;
  scrambled: string;
  hint: string;
  rewardLeaves: number;
  active: boolean;
}

interface AdminSpinSegment {
  id: string;
  label: string;
  leaves: number;
  color: string;
}

interface AdminStats {
  totalUsers: number;
  totalLeaves: number;
  totalReferrals: number;
  totalFeedbacks: number;
}

interface AdminSheetProps {
  open: boolean;
  onClose: () => void;
  initData: string;
  currentTelegramId: number | null;
  onOwnLeavesUpdated: (nextLeaves: number) => void;
  onBooksChanged: () => void;
  onBattlesChanged: () => void;
  onEnglishChanged?: () => void;
  onGamesChanged?: () => void;
  onToast: (msg: string) => void;
}

type AdminTab = 'books' | 'battles' | 'english' | 'games' | 'users' | 'broadcast';

function readFileAsBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('File read error'));
    reader.readAsDataURL(file);
  });
}

export function AdminSheet({
  open,
  onClose,
  initData,
  currentTelegramId,
  onOwnLeavesUpdated,
  onBooksChanged,
  onBattlesChanged,
  onEnglishChanged,
  onGamesChanged,
  onToast,
}: AdminSheetProps) {
  const [tab, setTab] = useState<AdminTab>('books');
  const [loading, setLoading] = useState(false);
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [feedbacks, setFeedbacks] = useState<AdminFeedback[]>([]);
  const [books, setBooks] = useState<AdminBook[]>([]);
  const [sections, setSections] = useState<AdminSection[]>([]);
  const [battles, setBattles] = useState<AdminBattle[]>([]);
  const [englishLessons, setEnglishLessons] = useState<AdminEnglishLesson[]>([]);
  const [wordPuzzles, setWordPuzzles] = useState<AdminWordPuzzle[]>([]);
  const [spinSegments, setSpinSegments] = useState<AdminSpinSegment[]>([]);

  // Games form
  const [puzzleWord, setPuzzleWord] = useState('');
  const [puzzleHint, setPuzzleHint] = useState('');
  const [puzzleReward, setPuzzleReward] = useState('20');
  const [spinLeaves, setSpinLeaves] = useState('50');
  const [spinColor, setSpinColor] = useState('#10B981');

  // English lesson form
  const [editingEngId, setEditingEngId] = useState<string | null>(null);
  const [engTitle, setEngTitle] = useState('');
  const [engLevel, setEngLevel] = useState('A2');
  const [engDuration, setEngDuration] = useState('5 min');
  const [engSummary, setEngSummary] = useState('');
  const [engVocab, setEngVocab] = useState('');
  const [engReward, setEngReward] = useState('20');
  const [engQuestions, setEngQuestions] = useState<
    { question: string; options: string[]; correctIndex: number }[]
  >([]);
  const [savingEng, setSavingEng] = useState(false);

  // Book form (Add / Edit)
  const [editingBookId, setEditingBookId] = useState<string | null>(null);
  const [bookTitle, setBookTitle] = useState('');
  const [bookAuthor, setBookAuthor] = useState('');
  const [bookPrice, setBookPrice] = useState('15000');
  const [bookDiscount, setBookDiscount] = useState('0');
  const [bookStock, setBookStock] = useState('10');
  const [bookCategory, setBookCategory] = useState<'Bestsellers' | 'Classics'>('Bestsellers');
  const [bookCoverUrl, setBookCoverUrl] = useState('');
  const [bookPdfUrl, setBookPdfUrl] = useState('');
  const [bookDescription, setBookDescription] = useState('');
  const [uploadingCover, setUploadingCover] = useState(false);
  const [uploadingPdf, setUploadingPdf] = useState(false);
  const [savingBook, setSavingBook] = useState(false);

  // Battle form (sections + settings + multi-stage + edit)
  const [newSectionName, setNewSectionName] = useState('');
  const [editingBattleId, setEditingBattleId] = useState<string | null>(null);
  const [battleTitle, setBattleTitle] = useState('');
  const [battleSectionId, setBattleSectionId] = useState('sec-med');
  const [battlePassPercent, setBattlePassPercent] = useState('60');
  const [battleTimeLimit, setBattleTimeLimit] = useState('5');
  const [battleShuffle, setBattleShuffle] = useState(false);
  const [stages, setStages] = useState<AdminBattleStage[]>([
    { id: 'st-init-1', title: '1-bosqich', rewardLeaves: 25, questions: [] },
  ]);
  const [activeStageIdx, setActiveStageIdx] = useState(0);
  const [battleQuestion, setBattleQuestion] = useState('');
  const [battleOptA, setBattleOptA] = useState('');
  const [battleOptB, setBattleOptB] = useState('');
  const [battleOptC, setBattleOptC] = useState('');
  const [battleOptD, setBattleOptD] = useState('');
  const [battleCorrectIdx, setBattleCorrectIdx] = useState('0');
  const [savingBattle, setSavingBattle] = useState(false);

  // Users & broadcast
  const [search, setSearch] = useState('');
  const [winnerText, setWinnerText] = useState<string | null>(null);
  const [broadcastText, setBroadcastText] = useState('');
  const [sendingBroadcast, setSendingBroadcast] = useState(false);

  const resetBookForm = () => {
    setEditingBookId(null);
    setBookTitle('');
    setBookAuthor('');
    setBookPrice('15000');
    setBookDiscount('0');
    setBookStock('10');
    setBookCategory('Bestsellers');
    setBookCoverUrl('');
    setBookPdfUrl('');
    setBookDescription('');
  };

  const startEditBook = (b: AdminBook) => {
    setEditingBookId(b.id);
    setBookTitle(b.title);
    setBookAuthor(b.author || '');
    setBookPrice(String(b.priceLeaves));
    setBookDiscount(String(b.discountPercent || 0));
    setBookStock(String(typeof b.stock === 'number' ? b.stock : b.soldOut ? 0 : 10));
    setBookCategory(b.category);
    setBookCoverUrl(b.coverUrl || '');
    setBookPdfUrl(b.pdfUrl || '');
    setBookDescription(b.description || '');
  };

  const fetchOverview = async () => {
    if (!initData) return;
    setLoading(true);
    try {
      const res = await fetch('/api/admin/overview', {
        headers: { 'x-telegram-init-data': initData },
      });
      if (!res.ok) {
        onToast("Admin ruxsati yo'q");
        return;
      }
      const data = await res.json();
      setStats(data.stats);
      setUsers(data.users || []);
      setFeedbacks(data.feedbacks || []);
      setBooks(data.books || []);
      setSections(data.sections || []);
      setBattles(data.battles || []);
      setEnglishLessons(data.englishLessons || []);
      setWordPuzzles(data.wordPuzzles || []);
      setSpinSegments(data.spinSegments || []);
    } catch {
      onToast("Ma'lumotlarni yuklab bo'lmadi");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (open) {
      fetchOverview();
    }
  }, [open]);

  if (!open) return null;

  const uploadFile = async (file: File, kind: 'cover' | 'pdf') => {
    if (kind === 'cover') setUploadingCover(true);
    else setUploadingPdf(true);
    try {
      const dataBase64 = await readFileAsBase64(file);
      const res = await fetch('/api/admin/upload', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-telegram-init-data': initData,
        },
        body: JSON.stringify({
          filename: file.name,
          mimeType: file.type,
          dataBase64,
        }),
      });
      if (!res.ok) {
        onToast('Fayl yuklashda xatolik');
        return;
      }
      const data = await res.json();
      if (kind === 'cover') {
        setBookCoverUrl(data.url);
        onToast('✅ Muqova rasmi yuklandi');
      } else {
        setBookPdfUrl(data.url);
        onToast('✅ PDF fayl yuklandi');
      }
    } catch {
      onToast('Fayl yuklashda xatolik');
    } finally {
      if (kind === 'cover') setUploadingCover(false);
      else setUploadingPdf(false);
    }
  };

  const handleSaveBook = async () => {
    const title = bookTitle.trim();
    const price = Number(bookPrice);
    const discountPercent = Math.min(95, Math.max(0, Number(bookDiscount) || 0));
    if (!title || !Number.isFinite(price) || price <= 0) {
      onToast('Kitob nomi va narxini kiriting');
      return;
    }

    setSavingBook(true);
    try {
      const payload = {
        title,
        author: bookAuthor.trim() || 'medical_esp',
        category: bookCategory,
        priceLeaves: price,
        discountPercent,
        stock: Math.max(0, Math.floor(Number(bookStock) || 0)),
        coverUrl: bookCoverUrl.trim(),
        pdfUrl: bookPdfUrl.trim(),
        description: bookDescription.trim(),
      };

      const isEdit = Boolean(editingBookId);
      const res = await fetch(
        isEdit ? `/api/admin/books/${editingBookId}` : '/api/admin/books',
        {
          method: isEdit ? 'PUT' : 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-telegram-init-data': initData,
          },
          body: JSON.stringify(payload),
        },
      );

      if (!res.ok) {
        onToast('Kitob saqlashda xato');
        return;
      }
      const data = await res.json();
      if (isEdit) {
        setBooks((prev) => prev.map((b) => (b.id === editingBookId ? data.book : b)));
        onToast(`✅ "${data.book.title}" yangilandi!`);
      } else {
        setBooks((prev) => [data.book, ...prev]);
        onToast(`✅ "${data.book.title}" Do'konga qo'shildi!`);
      }
      resetBookForm();
      onBooksChanged();
    } catch {
      onToast('Tarmoq xatosi');
    } finally {
      setSavingBook(false);
    }
  };

  const handleToggleBook = async (id: string) => {
    const res = await fetch(`/api/admin/books/${id}/toggle`, {
      method: 'POST',
      headers: { 'x-telegram-init-data': initData },
    });
    if (!res.ok) return;
    const data = await res.json();
    setBooks((prev) => prev.map((b) => (b.id === id ? data.book : b)));
    onBooksChanged();
  };

  const handleDeleteBook = async (id: string) => {
    const res = await fetch(`/api/admin/books/${id}`, {
      method: 'DELETE',
      headers: { 'x-telegram-init-data': initData },
    });
    if (!res.ok) return;
    if (editingBookId === id) resetBookForm();
    setBooks((prev) => prev.filter((b) => b.id !== id));
    onBooksChanged();
    onToast("Kitob o'chirildi");
  };

  const adjustCoins = async (telegramId: number, delta: number) => {
    try {
      const res = await fetch(`/api/admin/user/${telegramId}/leaves`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-telegram-init-data': initData,
        },
        body: JSON.stringify({ delta }),
      });
      if (!res.ok) return;
      const data = await res.json();
      const updatedLeaves = data.user.leaves as number;
      setUsers((prev) => {
        const next = prev.map((u) =>
          u.telegramId === telegramId ? { ...u, leaves: updatedLeaves } : u,
        );
        setStats((s) =>
          s ? { ...s, totalLeaves: next.reduce((sum, u) => sum + u.leaves, 0) } : s,
        );
        return next;
      });
      if (currentTelegramId === telegramId) {
        onOwnLeavesUpdated(updatedLeaves);
      }
      onToast(`${delta >= 0 ? `+${delta}` : delta} 💊 yangilandi`);
    } catch {
      onToast('Xatolik yuz berdi');
    }
  };

  const drawWinner = async () => {
    const res = await fetch('/api/admin/draw-winner', {
      method: 'POST',
      headers: { 'x-telegram-init-data': initData },
    });
    if (!res.ok) return;
    const data = await res.json();
    if (!data.winner) {
      setWinnerText("Hali foydalanuvchilar yo'q.");
      return;
    }
    const w = data.winner as AdminUser;
    setWinnerText(
      `🎉 ${w.firstName}${w.username ? ` (@${w.username})` : ''} · ${w.leaves} 💊 · ${w.referralsCount} referal`,
    );
  };

  const sendBroadcast = async () => {
    const text = broadcastText.trim();
    if (!text) return;
    setSendingBroadcast(true);
    try {
      const res = await fetch('/api/admin/broadcast', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-telegram-init-data': initData,
        },
        body: JSON.stringify({ text }),
      });
      if (!res.ok) {
        onToast('Yuborishda xatolik');
        return;
      }
      const data = await res.json();
      setBroadcastText('');
      onToast(`✅ ${data.sent} kishiga yuborildi`);
    } finally {
      setSendingBroadcast(false);
    }
  };

  const resetBattleForm = () => {
    setEditingBattleId(null);
    setBattleTitle('');
    setBattleSectionId(sections[0]?.id || 'sec-med');
    setBattlePassPercent('60');
    setBattleTimeLimit('5');
    setBattleShuffle(false);
    setStages([{ id: `st-${Date.now()}`, title: '1-bosqich', rewardLeaves: 25, questions: [] }]);
    setActiveStageIdx(0);
    setBattleQuestion('');
    setBattleOptA('');
    setBattleOptB('');
    setBattleOptC('');
    setBattleOptD('');
    setBattleCorrectIdx('0');
  };

  const startEditBattle = (bt: AdminBattle) => {
    setEditingBattleId(bt.id);
    setBattleTitle(bt.title);
    setBattleSectionId(bt.sectionId || sections[0]?.id || 'sec-med');
    setBattlePassPercent(String(bt.passPercent ?? 60));
    setBattleTimeLimit(String(bt.timeLimitMinutes ?? 0));
    setBattleShuffle(Boolean(bt.shuffleQuestions));
    setStages(
      bt.stages && bt.stages.length > 0
        ? bt.stages
        : [{ id: `st-${Date.now()}`, title: '1-bosqich', rewardLeaves: bt.rewardLeaves || 25, questions: bt.questions || [] }],
    );
    setActiveStageIdx(0);
    setBattleQuestion('');
    setBattleOptA('');
    setBattleOptB('');
    setBattleOptC('');
    setBattleOptD('');
    setBattleCorrectIdx('0');
  };

  const handleAddSection = async () => {
    const name = newSectionName.trim();
    if (!name) return;
    const res = await fetch('/api/admin/sections', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-telegram-init-data': initData },
      body: JSON.stringify({ name }),
    });
    if (!res.ok) return;
    const data = await res.json();
    setSections((prev) => [...prev, data.section]);
    setBattleSectionId(data.section.id);
    setNewSectionName('');
    onBattlesChanged();
    onToast(`✅ Bo'lim qo'shildi: ${data.section.name}`);
  };

  const handleDeleteSection = async (id: string) => {
    const res = await fetch(`/api/admin/sections/${id}`, {
      method: 'DELETE',
      headers: { 'x-telegram-init-data': initData },
    });
    if (!res.ok) return;
    setSections((prev) => prev.filter((s) => s.id !== id));
    onBattlesChanged();
  };

  const addDraftQuestion = () => {
    const q = battleQuestion.trim();
    const rawOpts = [battleOptA.trim(), battleOptB.trim(), battleOptC.trim(), battleOptD.trim()];
    const chosenIdx = Number(battleCorrectIdx) || 0;
    const opts = rawOpts.filter(Boolean);
    if (!q || opts.length < 2) {
      onToast("Savol va kamida 2 ta variantni to'ldiring");
      return;
    }
    const chosenText = rawOpts[chosenIdx];
    const mappedCorrectIdx = chosenText ? Math.max(0, opts.indexOf(chosenText)) : 0;
    setStages((prev) =>
      prev.map((st, idx) =>
        idx === activeStageIdx
          ? {
              ...st,
              questions: [
                ...st.questions,
                { question: q, options: opts, correctIndex: mappedCorrectIdx },
              ],
            }
          : st,
      ),
    );
    setBattleQuestion('');
    setBattleOptA('');
    setBattleOptB('');
    setBattleOptC('');
    setBattleOptD('');
    setBattleCorrectIdx('0');
    onToast("✅ Savol bosqichga qo'shildi");
  };

  const handleSaveBattle = async () => {
    const title = battleTitle.trim();
    const q = battleQuestion.trim();
    const rawOpts = [battleOptA.trim(), battleOptB.trim(), battleOptC.trim(), battleOptD.trim()];
    const opts = rawOpts.filter(Boolean);
    const chosenIdx = Number(battleCorrectIdx) || 0;
    const chosenText = rawOpts[chosenIdx];
    const mappedCorrectIdx = chosenText ? Math.max(0, opts.indexOf(chosenText)) : 0;
    const preparedStages = stages.map((st, idx) => {
      if (idx === activeStageIdx && q && opts.length >= 2) {
        return {
          ...st,
          questions: [
            ...st.questions,
            { question: q, options: opts, correctIndex: mappedCorrectIdx },
          ],
        };
      }
      return st;
    });
    const nonEmptyStages = preparedStages.filter((s) => s.questions.length > 0);
    if (!title || nonEmptyStages.length === 0) {
      onToast("Test nomi va kamida 1 ta bosqichda savol kiriting");
      return;
    }
    setSavingBattle(true);
    try {
      const isEdit = Boolean(editingBattleId);
      const res = await fetch(
        isEdit ? `/api/admin/battles/${editingBattleId}` : '/api/admin/battles',
        {
          method: isEdit ? 'PUT' : 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-telegram-init-data': initData,
          },
          body: JSON.stringify({
            title,
            sectionId: battleSectionId,
            passPercent: Number(battlePassPercent) || 60,
            timeLimitMinutes: Number(battleTimeLimit) || 0,
            shuffleQuestions: battleShuffle,
            stages: nonEmptyStages,
          }),
        },
      );
      if (!res.ok) {
        onToast('Test saqlashda xato');
        return;
      }
      const data = await res.json();
      if (isEdit) {
        setBattles((prev) => prev.map((b) => (b.id === editingBattleId ? data.battle : b)));
        onToast(`✅ "${data.battle.title}" yangilandi!`);
      } else {
        setBattles((prev) => [data.battle, ...prev]);
        onToast(`⚔️ "${data.battle.title}" qo'shildi!`);
      }
      resetBattleForm();
      onBattlesChanged();
    } finally {
      setSavingBattle(false);
    }
  };

  const handleToggleBattle = async (id: string) => {
    const res = await fetch(`/api/admin/battles/${id}/toggle`, {
      method: 'POST',
      headers: { 'x-telegram-init-data': initData },
    });
    if (!res.ok) return;
    const data = await res.json();
    setBattles((prev) => prev.map((b) => (b.id === id ? data.battle : b)));
    onBattlesChanged();
  };

  const handleDeleteBattle = async (id: string) => {
    const res = await fetch(`/api/admin/battles/${id}`, {
      method: 'DELETE',
      headers: { 'x-telegram-init-data': initData },
    });
    if (!res.ok) return;
    if (editingBattleId === id) resetBattleForm();
    setBattles((prev) => prev.filter((b) => b.id !== id));
    onBattlesChanged();
    onToast("Test o'chirildi");
  };

  const previewFinalPrice = Math.round(
    (Number(bookPrice) || 0) * (1 - Math.min(95, Math.max(0, Number(bookDiscount) || 0)) / 100),
  );

  const filteredUsers = users.filter((u) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    const resetEngForm = () => {
    setEditingEngId(null);
    setEngTitle('');
    setEngLevel('A2');
    setEngDuration('5 min');
    setEngSummary('');
    setEngVocab('');
    setEngReward('20');
    setEngQuestions([]);
  };

  const startEditEng = (l: AdminEnglishLesson) => {
    setEditingEngId(l.id);
    setEngTitle(l.title);
    setEngLevel(l.level);
    setEngDuration(l.duration);
    setEngSummary(l.summary);
    setEngVocab((l.vocabulary || []).join(', '));
    setEngReward(String(l.rewardLeaves ?? 20));
    setEngQuestions(Array.isArray(l.questions) ? l.questions : []);
  };

  const handleSaveEng = async () => {
    const title = engTitle.trim();
    if (!title) {
      onToast("Dars nomini kiriting");
      return;
    }
    setSavingEng(true);
    try {
      const url = editingEngId ? `/api/admin/english/${editingEngId}` : '/api/admin/english';
      const method = editingEngId ? 'PUT' : 'POST';
      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'x-telegram-init-data': initData,
        },
        body: JSON.stringify({
          title,
          level: engLevel.trim() || 'A2',
          duration: engDuration.trim() || '5 min',
          summary: engSummary.trim(),
          vocabulary: engVocab.split(',').map((v) => v.trim()).filter(Boolean),
          rewardLeaves: Math.max(0, Number(engReward) || 20),
          questions: engQuestions.filter((q) => q.question.trim() && q.options.some((o) => o.trim())),
        }),
      });
      if (!res.ok) {
        onToast('Saqlashda xatolik');
        return;
      }
      resetEngForm();
      await loadOverview();
      onEnglishChanged?.();
      onToast(editingEngId ? '✅ Dars yangilandi!' : '✅ Yangi English darsi qo‘shildi!');
    } finally {
      setSavingEng(false);
    }
  };

  const handleToggleEng = async (id: string) => {
    const res = await fetch(`/api/admin/english/${id}/toggle`, {
      method: 'POST',
      headers: { 'x-telegram-init-data': initData },
    });
    if (res.ok) {
      await loadOverview();
      onEnglishChanged?.();
    }
  };

  const handleDeleteEng = async (id: string) => {
    const res = await fetch(`/api/admin/english/${id}`, {
      method: 'DELETE',
      headers: { 'x-telegram-init-data': initData },
    });
    if (res.ok) {
      await loadOverview();
      onEnglishChanged?.();
      onToast("Dars o'chirildi");
    }
  };

  const handleAddPuzzle = async () => {
    const word = puzzleWord.trim();
    if (!word) {
      onToast("So'zni kiriting");
      return;
    }
    const res = await fetch('/api/admin/games/puzzles', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-telegram-init-data': initData },
      body: JSON.stringify({
        word,
        hint: puzzleHint.trim(),
        rewardLeaves: Math.max(0, Number(puzzleReward) || 20),
      }),
    });
    if (res.ok) {
      setPuzzleWord('');
      setPuzzleHint('');
      setPuzzleReward('20');
      await loadOverview();
      onGamesChanged?.();
      onToast("✅ Yangi so'z o'yini qo'shildi!");
    }
  };

  const handleDeletePuzzle = async (id: string) => {
    const res = await fetch(`/api/admin/games/puzzles/${id}`, {
      method: 'DELETE',
      headers: { 'x-telegram-init-data': initData },
    });
    if (res.ok) {
      await loadOverview();
      onGamesChanged?.();
      onToast("O'chirildi");
    }
  };

  const handleAddSpinSegment = async () => {
    const leaves = Math.max(1, Number(spinLeaves) || 10);
    const res = await fetch('/api/admin/games/spin', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-telegram-init-data': initData },
      body: JSON.stringify({ leaves, color: spinColor }),
    });
    if (res.ok) {
      await loadOverview();
      onGamesChanged?.();
      onToast('✅ Baraban sektori qo‘shildi!');
    }
  };

  const handleDeleteSpinSegment = async (id: string) => {
    const res = await fetch(`/api/admin/games/spin/${id}`, {
      method: 'DELETE',
      headers: { 'x-telegram-init-data': initData },
    });
    if (res.ok) {
      await loadOverview();
      onGamesChanged?.();
      onToast("Sektor o'chirildi");
    }
  };

  return (
      u.firstName.toLowerCase().includes(q) ||
      (u.username && u.username.toLowerCase().includes(q)) ||
      String(u.telegramId).includes(q)
    );
  });

  const resetEngForm = () => {
    setEditingEngId(null);
    setEngTitle('');
    setEngLevel('A2');
    setEngDuration('5 min');
    setEngSummary('');
    setEngVocab('');
    setEngReward('20');
    setEngQuestions([]);
  };

  const startEditEng = (l: AdminEnglishLesson) => {
    setEditingEngId(l.id);
    setEngTitle(l.title);
    setEngLevel(l.level);
    setEngDuration(l.duration);
    setEngSummary(l.summary);
    setEngVocab((l.vocabulary || []).join(', '));
    setEngReward(String(l.rewardLeaves ?? 20));
    setEngQuestions(Array.isArray(l.questions) ? l.questions : []);
  };

  const handleSaveEng = async () => {
    const title = engTitle.trim();
    if (!title) {
      onToast("Dars nomini kiriting");
      return;
    }
    setSavingEng(true);
    try {
      const url = editingEngId ? `/api/admin/english/${editingEngId}` : '/api/admin/english';
      const method = editingEngId ? 'PUT' : 'POST';
      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'x-telegram-init-data': initData,
        },
        body: JSON.stringify({
          title,
          level: engLevel.trim() || 'A2',
          duration: engDuration.trim() || '5 min',
          summary: engSummary.trim(),
          vocabulary: engVocab.split(',').map((v) => v.trim()).filter(Boolean),
          rewardLeaves: Math.max(0, Number(engReward) || 20),
          questions: engQuestions.filter((q) => q.question.trim() && q.options.some((o) => o.trim())),
        }),
      });
      if (!res.ok) {
        onToast('Saqlashda xatolik');
        return;
      }
      resetEngForm();
      await loadOverview();
      onEnglishChanged?.();
      onToast(editingEngId ? '✅ Dars yangilandi!' : '✅ Yangi English darsi qo‘shildi!');
    } finally {
      setSavingEng(false);
    }
  };

  const handleToggleEng = async (id: string) => {
    const res = await fetch(`/api/admin/english/${id}/toggle`, {
      method: 'POST',
      headers: { 'x-telegram-init-data': initData },
    });
    if (res.ok) {
      await loadOverview();
      onEnglishChanged?.();
    }
  };

  const handleDeleteEng = async (id: string) => {
    const res = await fetch(`/api/admin/english/${id}`, {
      method: 'DELETE',
      headers: { 'x-telegram-init-data': initData },
    });
    if (res.ok) {
      await loadOverview();
      onEnglishChanged?.();
      onToast("Dars o'chirildi");
    }
  };

  const handleAddPuzzle = async () => {
    const word = puzzleWord.trim();
    if (!word) {
      onToast("So'zni kiriting");
      return;
    }
    const res = await fetch('/api/admin/games/puzzles', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-telegram-init-data': initData },
      body: JSON.stringify({
        word,
        hint: puzzleHint.trim(),
        rewardLeaves: Math.max(0, Number(puzzleReward) || 20),
      }),
    });
    if (res.ok) {
      setPuzzleWord('');
      setPuzzleHint('');
      setPuzzleReward('20');
      await loadOverview();
      onGamesChanged?.();
      onToast("✅ Yangi so'z o'yini qo'shildi!");
    }
  };

  const handleDeletePuzzle = async (id: string) => {
    const res = await fetch(`/api/admin/games/puzzles/${id}`, {
      method: 'DELETE',
      headers: { 'x-telegram-init-data': initData },
    });
    if (res.ok) {
      await loadOverview();
      onGamesChanged?.();
      onToast("O'chirildi");
    }
  };

  const handleAddSpinSegment = async () => {
    const leaves = Math.max(1, Number(spinLeaves) || 10);
    const res = await fetch('/api/admin/games/spin', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-telegram-init-data': initData },
      body: JSON.stringify({ leaves, color: spinColor }),
    });
    if (res.ok) {
      await loadOverview();
      onGamesChanged?.();
      onToast('✅ Baraban sektori qo‘shildi!');
    }
  };

  const handleDeleteSpinSegment = async (id: string) => {
    const res = await fetch(`/api/admin/games/spin/${id}`, {
      method: 'DELETE',
      headers: { 'x-telegram-init-data': initData },
    });
    if (res.ok) {
      await loadOverview();
      onGamesChanged?.();
      onToast("Sektor o'chirildi");
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-sm p-0 sm:p-4">
      <div className="w-full max-w-lg max-h-[92vh] flex flex-col rounded-t-3xl sm:rounded-3xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#131B2E] text-slate-900 dark:text-slate-100 shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-200 dark:border-white/10 px-5 py-3.5">
          <div className="flex items-center gap-2">
            <Shield className="h-5 w-5 text-emerald-500" />
            <h2 className="font-display text-base font-bold">Admin Panel</h2>
          </div>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={fetchOverview}
              className="rounded-xl p-2 text-slate-500 hover:bg-slate-100 dark:hover:bg-white/10"
              aria-label="Yangilash"
            >
              <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            </button>
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl p-2 text-slate-500 hover:bg-slate-100 dark:hover:bg-white/10"
              aria-label="Yopish"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* 6 Simple Tabs */}
        <div className="grid grid-cols-6 gap-1 border-b border-slate-200 dark:border-white/10 px-2 py-2.5">
          <button
            type="button"
            onClick={() => setTab('books')}
            className={`flex items-center justify-center gap-1 rounded-xl py-2 text-[11px] font-semibold transition-colors ${
              tab === 'books'
                ? 'bg-emerald-500 text-slate-950'
                : 'bg-slate-100 dark:bg-white/5 text-slate-600 dark:text-slate-300'
            }`}
          >
            <BookOpen className="h-3.5 w-3.5" /> Kitob
          </button>
          <button
            type="button"
            onClick={() => setTab('battles')}
            className={`flex items-center justify-center gap-1 rounded-xl py-2 text-[11px] font-semibold transition-colors ${
              tab === 'battles'
                ? 'bg-emerald-500 text-slate-950'
                : 'bg-slate-100 dark:bg-white/5 text-slate-600 dark:text-slate-300'
            }`}
          >
            <Swords className="h-3.5 w-3.5" /> Jang
          </button>
          <button
            type="button"
            onClick={() => setTab('english')}
            className={`flex items-center justify-center gap-1 rounded-xl py-2 text-[11px] font-semibold transition-colors ${
              tab === 'english'
                ? 'bg-emerald-500 text-slate-950'
                : 'bg-slate-100 dark:bg-white/5 text-slate-600 dark:text-slate-300'
            }`}
          >
            <Award className="h-3.5 w-3.5" /> English
          </button>
          <button
            type="button"
            onClick={() => setTab('games')}
            className={`flex items-center justify-center gap-1 rounded-xl py-2 text-[11px] font-semibold transition-colors ${
              tab === 'games'
                ? 'bg-emerald-500 text-slate-950'
                : 'bg-slate-100 dark:bg-white/5 text-slate-600 dark:text-slate-300'
            }`}
          >
            <Shield className="h-3.5 w-3.5" /> O'yin
          </button>
          <button
            type="button"
            onClick={() => setTab('users')}
            className={`flex items-center justify-center gap-1 rounded-xl py-2 text-[11px] font-semibold transition-colors ${
              tab === 'users'
                ? 'bg-emerald-500 text-slate-950'
                : 'bg-slate-100 dark:bg-white/5 text-slate-600 dark:text-slate-300'
            }`}
          >
            <Users className="h-3.5 w-3.5" /> User
          </button>
          <button
            type="button"
            onClick={() => setTab('broadcast')}
            className={`flex items-center justify-center gap-1 rounded-xl py-2 text-[11px] font-semibold transition-colors ${
              tab === 'broadcast'
                ? 'bg-emerald-500 text-slate-950'
                : 'bg-slate-100 dark:bg-white/5 text-slate-600 dark:text-slate-300'
            }`}
          >
            <Megaphone className="h-3.5 w-3.5" /> Xabar
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {tab === 'books' && (
            <>
              <div className="rounded-2xl border border-emerald-500/25 bg-emerald-500/5 p-3.5 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400">
                    {editingBookId ? '✏️ Kitobni tahrirlash' : "➕ Yangi kitob qo'shish"}
                  </span>
                  {editingBookId && (
                    <button
                      type="button"
                      onClick={resetBookForm}
                      className="text-xs text-slate-500 hover:text-slate-300 underline"
                    >
                      Bekor qilish
                    </button>
                  )}
                </div>

                <input
                  type="text"
                  value={bookTitle}
                  onChange={(e) => setBookTitle(e.target.value)}
                  placeholder="Kitob nomi (masalan: Iymon)"
                  className="w-full rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0B101B] px-3 py-2 text-sm outline-none focus:border-emerald-500"
                />

                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    value={bookAuthor}
                    onChange={(e) => setBookAuthor(e.target.value)}
                    placeholder="Muallif"
                    className="rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0B101B] px-3 py-2 text-sm outline-none focus:border-emerald-500"
                  />
                  <select
                    value={bookCategory}
                    onChange={(e) =>
                      setBookCategory(e.target.value as 'Bestsellers' | 'Classics')
                    }
                    className="rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0B101B] px-3 py-2 text-xs font-semibold outline-none"
                  >
                    <option value="Bestsellers">Bestseller</option>
                    <option value="Classics">Asar (Classic)</option>
                  </select>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label className="block text-[10px] text-slate-500 mb-1">Narxi (💊)</label>
                    <input
                      type="number"
                      value={bookPrice}
                      onChange={(e) => setBookPrice(e.target.value)}
                      placeholder="15000"
                      className="w-full rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0B101B] px-2.5 py-2 text-sm outline-none focus:border-emerald-500"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] text-slate-500 mb-1">
                      Chegirma ({previewFinalPrice.toLocaleString()})
                    </label>
                    <input
                      type="number"
                      min={0}
                      max={95}
                      value={bookDiscount}
                      onChange={(e) => setBookDiscount(e.target.value)}
                      placeholder="0"
                      className="w-full rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0B101B] px-2.5 py-2 text-sm outline-none focus:border-emerald-500"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] text-slate-500 mb-1">Soni (dona)</label>
                    <input
                      type="number"
                      min={0}
                      value={bookStock}
                      onChange={(e) => setBookStock(e.target.value)}
                      placeholder="10"
                      className="w-full rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0B101B] px-2.5 py-2 text-sm outline-none focus:border-emerald-500"
                    />
                  </div>
                </div>

                {/* Cover & PDF uploaders */}
                <div className="grid grid-cols-2 gap-2">
                  <label className="flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-dashed border-slate-300 dark:border-white/20 bg-white dark:bg-[#0B101B] px-2.5 py-2 text-xs font-medium hover:border-emerald-500">
                    <ImageIcon className="h-3.5 w-3.5 text-emerald-500 shrink-0" />
                    <span className="truncate">
                      {uploadingCover
                        ? 'Yuklanmoqda...'
                        : bookCoverUrl
                          ? '✅ Muqova bor'
                          : 'Muqova (Rasm)'}
                    </span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) uploadFile(f, 'cover');
                      }}
                    />
                  </label>

                  <label className="flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-dashed border-slate-300 dark:border-white/20 bg-white dark:bg-[#0B101B] px-2.5 py-2 text-xs font-medium hover:border-emerald-500">
                    <FileText className="h-3.5 w-3.5 text-amber-500 shrink-0" />
                    <span className="truncate">
                      {uploadingPdf
                        ? 'Yuklanmoqda...'
                        : bookPdfUrl
                          ? '✅ PDF bor'
                          : 'PDF yuklash'}
                    </span>
                    <input
                      type="file"
                      accept="application/pdf,.pdf"
                      className="hidden"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) uploadFile(f, 'pdf');
                      }}
                    />
                  </label>
                </div>

                <textarea
                  rows={2}
                  value={bookDescription}
                  onChange={(e) => setBookDescription(e.target.value)}
                  placeholder="Kitob haqida qisqacha tavsif (ixtiyoriy)"
                  className="w-full rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0B101B] px-3 py-2 text-xs outline-none focus:border-emerald-500"
                />

                <button
                  type="button"
                  disabled={savingBook || uploadingCover || uploadingPdf || !bookTitle.trim()}
                  onClick={handleSaveBook}
                  className="w-full rounded-xl bg-emerald-500 py-2.5 text-xs font-bold text-slate-950 hover:bg-emerald-400 disabled:opacity-50"
                >
                  {savingBook
                    ? 'Saqlanmoqda...'
                    : editingBookId
                      ? "💾 O'zgarishlarni saqlash"
                      : "➕ Do'konga qo'shish"}
                </button>
              </div>

              <div className="space-y-2">
                <div className="text-xs font-semibold text-slate-500">
                  Qo'shilgan kitoblar ({books.length})
                </div>
                {books.length === 0 && (
                  <p className="text-xs text-slate-500 py-2">
                    Hozircha admin tomonidan kitob qo'shilmagan. Yuqoridan qo'shing!
                  </p>
                )}
                {books.map((b) => {
                  const disc = b.discountPercent || 0;
                  const finalPrice = Math.round(b.priceLeaves * (1 - disc / 100));
                  const resetEngForm = () => {
    setEditingEngId(null);
    setEngTitle('');
    setEngLevel('A2');
    setEngDuration('5 min');
    setEngSummary('');
    setEngVocab('');
    setEngReward('20');
    setEngQuestions([]);
  };

  const startEditEng = (l: AdminEnglishLesson) => {
    setEditingEngId(l.id);
    setEngTitle(l.title);
    setEngLevel(l.level);
    setEngDuration(l.duration);
    setEngSummary(l.summary);
    setEngVocab((l.vocabulary || []).join(', '));
    setEngReward(String(l.rewardLeaves ?? 20));
    setEngQuestions(Array.isArray(l.questions) ? l.questions : []);
  };

  const handleSaveEng = async () => {
    const title = engTitle.trim();
    if (!title) {
      onToast("Dars nomini kiriting");
      return;
    }
    setSavingEng(true);
    try {
      const url = editingEngId ? `/api/admin/english/${editingEngId}` : '/api/admin/english';
      const method = editingEngId ? 'PUT' : 'POST';
      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'x-telegram-init-data': initData,
        },
        body: JSON.stringify({
          title,
          level: engLevel.trim() || 'A2',
          duration: engDuration.trim() || '5 min',
          summary: engSummary.trim(),
          vocabulary: engVocab.split(',').map((v) => v.trim()).filter(Boolean),
          rewardLeaves: Math.max(0, Number(engReward) || 20),
          questions: engQuestions.filter((q) => q.question.trim() && q.options.some((o) => o.trim())),
        }),
      });
      if (!res.ok) {
        onToast('Saqlashda xatolik');
        return;
      }
      resetEngForm();
      await loadOverview();
      onEnglishChanged?.();
      onToast(editingEngId ? '✅ Dars yangilandi!' : '✅ Yangi English darsi qo‘shildi!');
    } finally {
      setSavingEng(false);
    }
  };

  const handleToggleEng = async (id: string) => {
    const res = await fetch(`/api/admin/english/${id}/toggle`, {
      method: 'POST',
      headers: { 'x-telegram-init-data': initData },
    });
    if (res.ok) {
      await loadOverview();
      onEnglishChanged?.();
    }
  };

  const handleDeleteEng = async (id: string) => {
    const res = await fetch(`/api/admin/english/${id}`, {
      method: 'DELETE',
      headers: { 'x-telegram-init-data': initData },
    });
    if (res.ok) {
      await loadOverview();
      onEnglishChanged?.();
      onToast("Dars o'chirildi");
    }
  };

  const handleAddPuzzle = async () => {
    const word = puzzleWord.trim();
    if (!word) {
      onToast("So'zni kiriting");
      return;
    }
    const res = await fetch('/api/admin/games/puzzles', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-telegram-init-data': initData },
      body: JSON.stringify({
        word,
        hint: puzzleHint.trim(),
        rewardLeaves: Math.max(0, Number(puzzleReward) || 20),
      }),
    });
    if (res.ok) {
      setPuzzleWord('');
      setPuzzleHint('');
      setPuzzleReward('20');
      await loadOverview();
      onGamesChanged?.();
      onToast("✅ Yangi so'z o'yini qo'shildi!");
    }
  };

  const handleDeletePuzzle = async (id: string) => {
    const res = await fetch(`/api/admin/games/puzzles/${id}`, {
      method: 'DELETE',
      headers: { 'x-telegram-init-data': initData },
    });
    if (res.ok) {
      await loadOverview();
      onGamesChanged?.();
      onToast("O'chirildi");
    }
  };

  const handleAddSpinSegment = async () => {
    const leaves = Math.max(1, Number(spinLeaves) || 10);
    const res = await fetch('/api/admin/games/spin', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-telegram-init-data': initData },
      body: JSON.stringify({ leaves, color: spinColor }),
    });
    if (res.ok) {
      await loadOverview();
      onGamesChanged?.();
      onToast('✅ Baraban sektori qo‘shildi!');
    }
  };

  const handleDeleteSpinSegment = async (id: string) => {
    const res = await fetch(`/api/admin/games/spin/${id}`, {
      method: 'DELETE',
      headers: { 'x-telegram-init-data': initData },
    });
    if (res.ok) {
      await loadOverview();
      onGamesChanged?.();
      onToast("Sektor o'chirildi");
    }
  };

  return (
                    <div
                      key={b.id}
                      className="flex items-center justify-between gap-2 rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/[0.03] px-3 py-2.5"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        {b.coverUrl && (
                          <img
                            src={b.coverUrl}
                            alt={b.title}
                            className="h-10 w-8 rounded-lg object-cover shrink-0 border border-white/10"
                          />
                        )}
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <span className="truncate text-sm font-semibold">{b.title}</span>
                            {disc > 0 && (
                              <span className="rounded-md bg-amber-500/20 px-1.5 py-0.5 text-[10px] font-bold text-amber-500">
                                -{disc}%
                              </span>
                            )}
                            {b.pdfUrl && (
                              <span className="rounded-md bg-sky-500/15 px-1.5 py-0.5 text-[10px] font-semibold text-sky-400">
                                PDF
                              </span>
                            )}
                          </div>
                          <div className="text-xs text-slate-500 dark:text-slate-400">
                            {b.author} ·{' '}
                            <span className="text-emerald-500 font-semibold">
                              {finalPrice.toLocaleString()} 💊
                            </span>{' '}
                            · <span>{b.stock ?? 0} ta</span>
                            {disc > 0 && (
                              <span className="ml-1 line-through text-[11px] opacity-60">
                                {b.priceLeaves.toLocaleString()}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => startEditBook(b)}
                          className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-200 dark:hover:bg-white/10"
                          title="Tahrirlash"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleToggleBook(b.id)}
                          className={`rounded-lg px-2 py-1 text-[11px] font-semibold ${
                            b.soldOut
                              ? 'bg-rose-500/15 text-rose-500'
                              : 'bg-emerald-500/15 text-emerald-500'
                          }`}
                        >
                          {b.soldOut ? 'Tugagan' : 'Mavjud'}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteBook(b.id)}
                          className="rounded-lg p-1.5 text-rose-500 hover:bg-rose-500/10"
                          title="O'chirish"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          )}

          {tab === 'battles' && (() => {
            const currentStage = stages[activeStageIdx] || stages[0];
            const resetEngForm = () => {
    setEditingEngId(null);
    setEngTitle('');
    setEngLevel('A2');
    setEngDuration('5 min');
    setEngSummary('');
    setEngVocab('');
    setEngReward('20');
    setEngQuestions([]);
  };

  const startEditEng = (l: AdminEnglishLesson) => {
    setEditingEngId(l.id);
    setEngTitle(l.title);
    setEngLevel(l.level);
    setEngDuration(l.duration);
    setEngSummary(l.summary);
    setEngVocab((l.vocabulary || []).join(', '));
    setEngReward(String(l.rewardLeaves ?? 20));
    setEngQuestions(Array.isArray(l.questions) ? l.questions : []);
  };

  const handleSaveEng = async () => {
    const title = engTitle.trim();
    if (!title) {
      onToast("Dars nomini kiriting");
      return;
    }
    setSavingEng(true);
    try {
      const url = editingEngId ? `/api/admin/english/${editingEngId}` : '/api/admin/english';
      const method = editingEngId ? 'PUT' : 'POST';
      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'x-telegram-init-data': initData,
        },
        body: JSON.stringify({
          title,
          level: engLevel.trim() || 'A2',
          duration: engDuration.trim() || '5 min',
          summary: engSummary.trim(),
          vocabulary: engVocab.split(',').map((v) => v.trim()).filter(Boolean),
          rewardLeaves: Math.max(0, Number(engReward) || 20),
          questions: engQuestions.filter((q) => q.question.trim() && q.options.some((o) => o.trim())),
        }),
      });
      if (!res.ok) {
        onToast('Saqlashda xatolik');
        return;
      }
      resetEngForm();
      await loadOverview();
      onEnglishChanged?.();
      onToast(editingEngId ? '✅ Dars yangilandi!' : '✅ Yangi English darsi qo‘shildi!');
    } finally {
      setSavingEng(false);
    }
  };

  const handleToggleEng = async (id: string) => {
    const res = await fetch(`/api/admin/english/${id}/toggle`, {
      method: 'POST',
      headers: { 'x-telegram-init-data': initData },
    });
    if (res.ok) {
      await loadOverview();
      onEnglishChanged?.();
    }
  };

  const handleDeleteEng = async (id: string) => {
    const res = await fetch(`/api/admin/english/${id}`, {
      method: 'DELETE',
      headers: { 'x-telegram-init-data': initData },
    });
    if (res.ok) {
      await loadOverview();
      onEnglishChanged?.();
      onToast("Dars o'chirildi");
    }
  };

  const handleAddPuzzle = async () => {
    const word = puzzleWord.trim();
    if (!word) {
      onToast("So'zni kiriting");
      return;
    }
    const res = await fetch('/api/admin/games/puzzles', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-telegram-init-data': initData },
      body: JSON.stringify({
        word,
        hint: puzzleHint.trim(),
        rewardLeaves: Math.max(0, Number(puzzleReward) || 20),
      }),
    });
    if (res.ok) {
      setPuzzleWord('');
      setPuzzleHint('');
      setPuzzleReward('20');
      await loadOverview();
      onGamesChanged?.();
      onToast("✅ Yangi so'z o'yini qo'shildi!");
    }
  };

  const handleDeletePuzzle = async (id: string) => {
    const res = await fetch(`/api/admin/games/puzzles/${id}`, {
      method: 'DELETE',
      headers: { 'x-telegram-init-data': initData },
    });
    if (res.ok) {
      await loadOverview();
      onGamesChanged?.();
      onToast("O'chirildi");
    }
  };

  const handleAddSpinSegment = async () => {
    const leaves = Math.max(1, Number(spinLeaves) || 10);
    const res = await fetch('/api/admin/games/spin', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-telegram-init-data': initData },
      body: JSON.stringify({ leaves, color: spinColor }),
    });
    if (res.ok) {
      await loadOverview();
      onGamesChanged?.();
      onToast('✅ Baraban sektori qo‘shildi!');
    }
  };

  const handleDeleteSpinSegment = async (id: string) => {
    const res = await fetch(`/api/admin/games/spin/${id}`, {
      method: 'DELETE',
      headers: { 'x-telegram-init-data': initData },
    });
    if (res.ok) {
      await loadOverview();
      onGamesChanged?.();
      onToast("Sektor o'chirildi");
    }
  };

  return (
            <>
              {/* Bo'limlar boshqaruvi */}
              <div className="rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/[0.03] p-3 space-y-2">
                <div className="text-xs font-bold text-slate-700 dark:text-slate-200">
                  📂 Test bo'limlari
                </div>
                <div className="flex gap-1.5 flex-wrap">
                  {sections.map((sec) => (
                    <span
                      key={sec.id}
                      className="inline-flex items-center gap-1 rounded-lg bg-white dark:bg-[#0B101B] border border-slate-200 dark:border-white/10 px-2.5 py-1 text-[11px] font-medium"
                    >
                      {sec.name}
                      {sections.length > 1 && (
                        <button
                          type="button"
                          onClick={() => handleDeleteSection(sec.id)}
                          className="text-rose-500 hover:text-rose-400 ml-0.5"
                        >
                          ×
                        </button>
                      )}
                    </span>
                  ))}
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newSectionName}
                    onChange={(e) => setNewSectionName(e.target.value)}
                    placeholder="Yangi bo'lim (masalan: 🧬 Anatomiya)"
                    className="flex-1 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0B101B] px-3 py-1.5 text-xs outline-none focus:border-emerald-500"
                  />
                  <button
                    type="button"
                    onClick={handleAddSection}
                    className="rounded-xl bg-emerald-500 px-3 py-1.5 text-xs font-bold text-slate-950 hover:bg-emerald-400"
                  >
                    + Bo'lim
                  </button>
                </div>
              </div>

              {/* Test + Sozlamalar + Bosqichlar tuzish */}
              <div className="rounded-2xl border border-emerald-500/25 bg-emerald-500/5 p-3.5 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400">
                    {editingBattleId ? '✏️ Testni tahrirlash' : "⚔️ Yangi Bosqichli Test tuzish"}
                  </span>
                  {editingBattleId && (
                    <button
                      type="button"
                      onClick={resetBattleForm}
                      className="text-xs text-slate-500 hover:text-slate-300 underline"
                    >
                      Bekor qilish
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    value={battleTitle}
                    onChange={(e) => setBattleTitle(e.target.value)}
                    placeholder="Umumiy test nomi"
                    className="rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0B101B] px-3 py-2 text-xs outline-none focus:border-emerald-500"
                  />
                  <select
                    value={battleSectionId}
                    onChange={(e) => setBattleSectionId(e.target.value)}
                    className="rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0B101B] px-2.5 py-2 text-xs font-semibold outline-none"
                  >
                    {sections.map((sec) => (
                      <option key={sec.id} value={sec.id}>
                        {sec.name}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Test Sozlamalari */}
                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label className="block text-[10px] text-slate-500 mb-1">O'tish bali (%)</label>
                    <input
                      type="number"
                      min={10}
                      max={100}
                      value={battlePassPercent}
                      onChange={(e) => setBattlePassPercent(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0B101B] px-2.5 py-1.5 text-xs outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] text-slate-500 mb-1">Vaqt (daq, 0=∞)</label>
                    <input
                      type="number"
                      min={0}
                      value={battleTimeLimit}
                      onChange={(e) => setBattleTimeLimit(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0B101B] px-2.5 py-1.5 text-xs outline-none"
                    />
                  </div>
                  <div className="flex items-end pb-1">
                    <label className="flex items-center gap-1.5 text-[11px] font-medium cursor-pointer">
                      <input
                        type="checkbox"
                        checked={battleShuffle}
                        onChange={(e) => setBattleShuffle(e.target.checked)}
                        className="rounded accent-emerald-500"
                      />
                      Aralashtirish
                    </label>
                  </div>
                </div>

                {/* Bosqichlar tanlash */}
                <div className="space-y-2 pt-1 border-t border-emerald-500/20">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    {stages.map((st, idx) => (
                      <button
                        key={st.id}
                        type="button"
                        onClick={() => setActiveStageIdx(idx)}
                        className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold ${
                          activeStageIdx === idx
                            ? 'bg-emerald-500 text-slate-950'
                            : 'bg-white dark:bg-[#0B101B] text-slate-500 border border-slate-200 dark:border-white/10'
                        }`}
                      >
                        {idx + 1}-bosqich ({st.questions.length})
                      </button>
                    ))}
                    <button
                      type="button"
                      onClick={() => {
                        const nextNum = stages.length + 1;
                        setStages((prev) => [
                          ...prev,
                          {
                            id: `st-${Date.now()}`,
                            title: `${nextNum}-bosqich`,
                            rewardLeaves: nextNum * 25,
                            questions: [],
                          },
                        ]);
                        setActiveStageIdx(stages.length);
                      }}
                      className="rounded-lg border border-dashed border-emerald-500/50 px-2.5 py-1 text-[11px] font-semibold text-emerald-500"
                    >
                      + Bosqich
                    </button>
                  </div>

                  {currentStage && (
                    <div className="grid grid-cols-3 gap-2">
                      <input
                        type="text"
                        value={currentStage.title}
                        onChange={(e) =>
                          setStages((prev) =>
                            prev.map((s, i) =>
                              i === activeStageIdx ? { ...s, title: e.target.value } : s,
                            ),
                          )
                        }
                        placeholder="Bosqich nomi"
                        className="col-span-2 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0B101B] px-2.5 py-1.5 text-xs outline-none"
                      />
                      <input
                        type="number"
                        value={currentStage.rewardLeaves}
                        onChange={(e) =>
                          setStages((prev) =>
                            prev.map((s, i) =>
                              i === activeStageIdx
                                ? { ...s, rewardLeaves: Math.max(5, Number(e.target.value) || 25) }
                                : s,
                            ),
                          )
                        }
                        placeholder="Mukofot 💊"
                        className="rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0B101B] px-2.5 py-1.5 text-xs outline-none"
                      />
                    </div>
                  )}

                  {currentStage && currentStage.questions.length > 0 && (
                    <div className="space-y-1 rounded-xl border border-slate-200 dark:border-white/10 bg-white/60 dark:bg-[#0B101B]/60 p-2">
                      {currentStage.questions.map((dq, qIdx) => (
                        <div
                          key={`${qIdx}-${dq.question.slice(0, 10)}`}
                          className="flex items-center justify-between gap-2 text-[11px]"
                        >
                          <span className="truncate">
                            {qIdx + 1}. {dq.question}{' '}
                            <span className="text-emerald-500">
                              ({['A', 'B', 'C', 'D'][dq.correctIndex]})
                            </span>
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              setStages((prev) =>
                                prev.map((s, i) =>
                                  i === activeStageIdx
                                    ? { ...s, questions: s.questions.filter((_, qi) => qi !== qIdx) }
                                    : s,
                                ),
                              )
                            }
                            className="text-rose-500 shrink-0 p-0.5"
                          >
                            <Trash2 className="h-3 w-3" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}

                  <input
                    type="text"
                    value={battleQuestion}
                    onChange={(e) => setBattleQuestion(e.target.value)}
                    placeholder="Savol matni..."
                    className="w-full rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0B101B] px-3 py-2 text-xs outline-none focus:border-emerald-500"
                  />
                  <div className="grid grid-cols-2 gap-1.5">
                    <input
                      type="text"
                      value={battleOptA}
                      onChange={(e) => setBattleOptA(e.target.value)}
                      placeholder="A varianti"
                      className="rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0B101B] px-2.5 py-1.5 text-xs outline-none"
                    />
                    <input
                      type="text"
                      value={battleOptB}
                      onChange={(e) => setBattleOptB(e.target.value)}
                      placeholder="B varianti"
                      className="rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0B101B] px-2.5 py-1.5 text-xs outline-none"
                    />
                    <input
                      type="text"
                      value={battleOptC}
                      onChange={(e) => setBattleOptC(e.target.value)}
                      placeholder="C varianti"
                      className="rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0B101B] px-2.5 py-1.5 text-xs outline-none"
                    />
                    <input
                      type="text"
                      value={battleOptD}
                      onChange={(e) => setBattleOptD(e.target.value)}
                      placeholder="D varianti"
                      className="rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0B101B] px-2.5 py-1.5 text-xs outline-none"
                    />
                  </div>
                  <div className="flex items-center gap-2">
                    <select
                      value={battleCorrectIdx}
                      onChange={(e) => setBattleCorrectIdx(e.target.value)}
                      className="rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0B101B] px-2.5 py-1.5 text-xs font-semibold outline-none"
                    >
                      <option value="0">To'g'ri: A</option>
                      <option value="1">To'g'ri: B</option>
                      <option value="2">To'g'ri: C</option>
                      <option value="3">To'g'ri: D</option>
                    </select>
                    <button
                      type="button"
                      onClick={addDraftQuestion}
                      className="flex-1 rounded-xl border border-emerald-500/40 bg-emerald-500/10 py-1.5 text-xs font-semibold text-emerald-500 hover:bg-emerald-500/20"
                    >
                      ➕ Savol qo'shish
                    </button>
                  </div>
                </div>

                <button
                  type="button"
                  disabled={savingBattle}
                  onClick={handleSaveBattle}
                  className="w-full rounded-xl bg-emerald-500 py-2.5 text-xs font-bold text-slate-950 hover:bg-emerald-400 disabled:opacity-50"
                >
                  {savingBattle
                    ? 'Saqlanmoqda...'
                    : editingBattleId
                      ? '💾 Testni yangilash'
                      : '💾 Testni saqlash'}
                </button>
              </div>

              <div className="space-y-2">
                <div className="text-xs font-semibold text-slate-500">
                  Mavjud testlar ({battles.length})
                </div>
                {battles.map((bt) => {
                  const secName = sections.find((s) => s.id === bt.sectionId)?.name || 'Umumiy';
                  const stageCount = bt.stages?.length || 1;
                  const resetEngForm = () => {
    setEditingEngId(null);
    setEngTitle('');
    setEngLevel('A2');
    setEngDuration('5 min');
    setEngSummary('');
    setEngVocab('');
    setEngReward('20');
    setEngQuestions([]);
  };

  const startEditEng = (l: AdminEnglishLesson) => {
    setEditingEngId(l.id);
    setEngTitle(l.title);
    setEngLevel(l.level);
    setEngDuration(l.duration);
    setEngSummary(l.summary);
    setEngVocab((l.vocabulary || []).join(', '));
    setEngReward(String(l.rewardLeaves ?? 20));
    setEngQuestions(Array.isArray(l.questions) ? l.questions : []);
  };

  const handleSaveEng = async () => {
    const title = engTitle.trim();
    if (!title) {
      onToast("Dars nomini kiriting");
      return;
    }
    setSavingEng(true);
    try {
      const url = editingEngId ? `/api/admin/english/${editingEngId}` : '/api/admin/english';
      const method = editingEngId ? 'PUT' : 'POST';
      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'x-telegram-init-data': initData,
        },
        body: JSON.stringify({
          title,
          level: engLevel.trim() || 'A2',
          duration: engDuration.trim() || '5 min',
          summary: engSummary.trim(),
          vocabulary: engVocab.split(',').map((v) => v.trim()).filter(Boolean),
          rewardLeaves: Math.max(0, Number(engReward) || 20),
          questions: engQuestions.filter((q) => q.question.trim() && q.options.some((o) => o.trim())),
        }),
      });
      if (!res.ok) {
        onToast('Saqlashda xatolik');
        return;
      }
      resetEngForm();
      await loadOverview();
      onEnglishChanged?.();
      onToast(editingEngId ? '✅ Dars yangilandi!' : '✅ Yangi English darsi qo‘shildi!');
    } finally {
      setSavingEng(false);
    }
  };

  const handleToggleEng = async (id: string) => {
    const res = await fetch(`/api/admin/english/${id}/toggle`, {
      method: 'POST',
      headers: { 'x-telegram-init-data': initData },
    });
    if (res.ok) {
      await loadOverview();
      onEnglishChanged?.();
    }
  };

  const handleDeleteEng = async (id: string) => {
    const res = await fetch(`/api/admin/english/${id}`, {
      method: 'DELETE',
      headers: { 'x-telegram-init-data': initData },
    });
    if (res.ok) {
      await loadOverview();
      onEnglishChanged?.();
      onToast("Dars o'chirildi");
    }
  };

  const handleAddPuzzle = async () => {
    const word = puzzleWord.trim();
    if (!word) {
      onToast("So'zni kiriting");
      return;
    }
    const res = await fetch('/api/admin/games/puzzles', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-telegram-init-data': initData },
      body: JSON.stringify({
        word,
        hint: puzzleHint.trim(),
        rewardLeaves: Math.max(0, Number(puzzleReward) || 20),
      }),
    });
    if (res.ok) {
      setPuzzleWord('');
      setPuzzleHint('');
      setPuzzleReward('20');
      await loadOverview();
      onGamesChanged?.();
      onToast("✅ Yangi so'z o'yini qo'shildi!");
    }
  };

  const handleDeletePuzzle = async (id: string) => {
    const res = await fetch(`/api/admin/games/puzzles/${id}`, {
      method: 'DELETE',
      headers: { 'x-telegram-init-data': initData },
    });
    if (res.ok) {
      await loadOverview();
      onGamesChanged?.();
      onToast("O'chirildi");
    }
  };

  const handleAddSpinSegment = async () => {
    const leaves = Math.max(1, Number(spinLeaves) || 10);
    const res = await fetch('/api/admin/games/spin', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-telegram-init-data': initData },
      body: JSON.stringify({ leaves, color: spinColor }),
    });
    if (res.ok) {
      await loadOverview();
      onGamesChanged?.();
      onToast('✅ Baraban sektori qo‘shildi!');
    }
  };

  const handleDeleteSpinSegment = async (id: string) => {
    const res = await fetch(`/api/admin/games/spin/${id}`, {
      method: 'DELETE',
      headers: { 'x-telegram-init-data': initData },
    });
    if (res.ok) {
      await loadOverview();
      onGamesChanged?.();
      onToast("Sektor o'chirildi");
    }
  };

  return (
                    <div
                      key={bt.id}
                      className="flex items-center justify-between gap-2 rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/[0.03] px-3 py-2.5"
                    >
                      <div className="min-w-0">
                        <div className="truncate text-sm font-semibold">{bt.title}</div>
                        <div className="text-[11px] text-slate-500">
                          {secName} · {stageCount} bosqich · O'tish: {bt.passPercent || 60}%
                        </div>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => startEditBattle(bt)}
                          className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-200 dark:hover:bg-white/10"
                          title="Tahrirlash"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleToggleBattle(bt.id)}
                          className={`rounded-lg px-2 py-1 text-[11px] font-semibold ${
                            bt.active
                              ? 'bg-emerald-500/15 text-emerald-500'
                              : 'bg-slate-500/15 text-slate-400'
                          }`}
                        >
                          {bt.active ? 'Faol' : 'Nofaol'}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteBattle(bt.id)}
                          className="rounded-lg p-1.5 text-rose-500 hover:bg-rose-500/10"
                          title="O'chirish"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
            );
          })()}

          {tab === 'english' && (
            <>
              <div className="rounded-2xl border border-emerald-500/25 bg-emerald-500/5 p-3.5 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400">
                    {editingEngId ? '✏️ English darsini tahrirlash' : '➕ Yangi English darsi'}
                  </span>
                  {editingEngId && (
                    <button
                      type="button"
                      onClick={resetEngForm}
                      className="text-[11px] font-semibold text-slate-500 hover:text-slate-800 dark:hover:text-white"
                    >
                      Bekor qilish
                    </button>
                  )}
                </div>
                <input
                  type="text"
                  value={engTitle}
                  onChange={(e) => setEngTitle(e.target.value)}
                  placeholder="Dars nomi (masalan: Everyday Reading Habits)"
                  className="w-full rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0B101B] px-3 py-2 text-xs text-slate-900 dark:text-white"
                />
                <div className="grid grid-cols-3 gap-2">
                  <input
                    type="text"
                    value={engLevel}
                    onChange={(e) => setEngLevel(e.target.value)}
                    placeholder="Daraja (A2, B1...)"
                    className="rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0B101B] px-3 py-2 text-xs text-slate-900 dark:text-white"
                  />
                  <input
                    type="text"
                    value={engDuration}
                    onChange={(e) => setEngDuration(e.target.value)}
                    placeholder="Davomiyligi (5 min)"
                    className="rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0B101B] px-3 py-2 text-xs text-slate-900 dark:text-white"
                  />
                  <input
                    type="number"
                    value={engReward}
                    onChange={(e) => setEngReward(e.target.value)}
                    placeholder="Mukofot (💊)"
                    className="rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0B101B] px-3 py-2 text-xs text-slate-900 dark:text-white"
                  />
                </div>
                <textarea
                  value={engSummary}
                  onChange={(e) => setEngSummary(e.target.value)}
                  placeholder="Dars haqida qo'llanma va matnlar..."
                  rows={4}
                  className="w-full min-h-[96px] resize-y rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0B101B] px-3 py-2 text-xs leading-relaxed text-slate-900 dark:text-white"
                />
                <input
                  type="text"
                  value={engVocab}
                  onChange={(e) => setEngVocab(e.target.value)}
                  placeholder="So'zlar (vergul bilan: chapter, bookmark, habit)"
                  className="w-full rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0B101B] px-3 py-2 text-xs text-slate-900 dark:text-white"
                />

                {/* English Quiz Questions Builder */}
                <div className="space-y-2 rounded-xl border border-slate-200 dark:border-white/10 bg-white/60 dark:bg-[#0B101B]/60 p-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold text-slate-700 dark:text-slate-200">
                      📝 Test savollari ({engQuestions.length})
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setEngQuestions((prev) => [
                          ...prev,
                          { question: '', options: ['', '', '', ''], correctIndex: 0 },
                        ])
                      }
                      className="rounded-lg bg-emerald-500/15 px-2 py-1 text-[10px] font-bold text-emerald-600 dark:text-emerald-400"
                    >
                      + Savol qo'shish
                    </button>
                  </div>
                  {engQuestions.map((q, qIdx) => (
                    <div
                      key={qIdx}
                      className="space-y-1.5 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0B101B] p-2"
                    >
                      <div className="flex items-center gap-1.5">
                        <input
                          type="text"
                          value={q.question}
                          onChange={(e) => {
                            const val = e.target.value;
                            setEngQuestions((prev) =>
                              prev.map((item, idx) => (idx === qIdx ? { ...item, question: val } : item)),
                            );
                          }}
                          placeholder={`${qIdx + 1}-savol matni...`}
                          className="flex-1 rounded-lg border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/5 px-2.5 py-1.5 text-xs text-slate-900 dark:text-white"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setEngQuestions((prev) => prev.filter((_, idx) => idx !== qIdx))
                          }
                          className="rounded-lg p-1 text-rose-500 hover:bg-rose-500/10"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <div className="grid grid-cols-2 gap-1.5">
                        {q.options.map((opt, oIdx) => (
                          <div key={oIdx} className="flex items-center gap-1">
                            <input
                              type="radio"
                              name={`eng-q-${qIdx}`}
                              checked={q.correctIndex === oIdx}
                              onChange={() =>
                                setEngQuestions((prev) =>
                                  prev.map((item, idx) =>
                                    idx === qIdx ? { ...item, correctIndex: oIdx } : item,
                                  ),
                                )
                              }
                            />
                            <input
                              type="text"
                              value={opt}
                              onChange={(e) => {
                                const val = e.target.value;
                                setEngQuestions((prev) =>
                                  prev.map((item, idx) =>
                                    idx === qIdx
                                      ? {
                                          ...item,
                                          options: item.options.map((o, i) => (i === oIdx ? val : o)),
                                        }
                                      : item,
                                  ),
                                );
                              }}
                              placeholder={`Variant ${oIdx + 1}`}
                              className="w-full rounded-lg border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/5 px-2 py-1 text-[11px] text-slate-900 dark:text-white"
                            />
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
                <button
                  type="button"
                  disabled={savingEng}
                  onClick={handleSaveEng}
                  className="w-full rounded-xl bg-emerald-500 py-2.5 text-xs font-bold text-slate-950 hover:bg-emerald-400 disabled:opacity-50"
                >
                  {savingEng ? 'Saqlanmoqda...' : editingEngId ? 'Saqlash' : 'Dars qo‘shish'}
                </button>
              </div>

              <div className="space-y-2">
                {englishLessons.map((lesson) => (
                  <div
                    key={lesson.id}
                    className="flex items-start justify-between gap-2 rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/[0.03] p-3"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="rounded-md bg-emerald-500/15 px-1.5 py-0.5 text-[10px] font-bold text-emerald-600 dark:text-emerald-400">
                          {lesson.level}
                        </span>
                        <p className="truncate text-xs font-bold text-slate-900 dark:text-white">
                          {lesson.title}
                        </p>
                      </div>
                      <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400 line-clamp-2">
                        {lesson.summary}
                      </p>
                      <p className="mt-1 text-[10px] font-semibold text-amber-600 dark:text-amber-400">
                        {lesson.duration} · +{lesson.rewardLeaves} 💊 · {lesson.active ? 'Faol' : 'O‘chirilgan'}
                      </p>
                    </div>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => handleToggleEng(lesson.id)}
                        className="rounded-lg bg-slate-200 dark:bg-white/10 px-2 py-1 text-[10px] font-semibold text-slate-700 dark:text-slate-200"
                      >
                        {lesson.active ? 'O‘chirish' : 'Yoqish'}
                      </button>
                      <button
                        type="button"
                        onClick={() => startEditEng(lesson)}
                        className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-200 dark:hover:bg-white/10"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteEng(lesson.id)}
                        className="rounded-lg p-1.5 text-rose-500 hover:bg-rose-500/10"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}

          {tab === 'games' && (
            <div className="space-y-4">
              {/* Word Scramble */}
              <div className="rounded-2xl border border-amber-500/25 bg-amber-500/5 p-3.5 space-y-2.5">
                <span className="text-xs font-bold text-amber-600 dark:text-amber-400">
                  🧩 So'z o'yini (Word Scramble)
                </span>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    value={puzzleWord}
                    onChange={(e) => setPuzzleWord(e.target.value)}
                    placeholder="So'z (masalan: LIBRARY)"
                    className="rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0B101B] px-3 py-2 text-xs text-slate-900 dark:text-white"
                  />
                  <input
                    type="number"
                    value={puzzleReward}
                    onChange={(e) => setPuzzleReward(e.target.value)}
                    placeholder="Mukofot (💊)"
                    className="rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0B101B] px-3 py-2 text-xs text-slate-900 dark:text-white"
                  />
                </div>
                <input
                  type="text"
                  value={puzzleHint}
                  onChange={(e) => setPuzzleHint(e.target.value)}
                  placeholder="Yordam (masalan: A quiet sanctuary full of books)"
                  className="w-full rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0B101B] px-3 py-2 text-xs text-slate-900 dark:text-white"
                />
                <button
                  type="button"
                  onClick={handleAddPuzzle}
                  className="w-full rounded-xl bg-amber-500 py-2 text-xs font-bold text-slate-950 hover:bg-amber-400"
                >
                  So'z qo'shish
                </button>
                <div className="space-y-1.5 pt-1">
                  {wordPuzzles.map((p) => (
                    <div
                      key={p.id}
                      className="flex items-center justify-between rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0B101B] px-3 py-2"
                    >
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-slate-900 dark:text-white">
                          {p.word} <span className="text-amber-500">+{p.rewardLeaves} 💊</span>
                        </p>
                        <p className="truncate text-[11px] text-slate-500">{p.hint}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleDeletePuzzle(p.id)}
                        className="rounded-lg p-1.5 text-rose-500 hover:bg-rose-500/10"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Lucky Spin */}
              <div className="rounded-2xl border border-emerald-500/25 bg-emerald-500/5 p-3.5 space-y-2.5">
                <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400">
                  🎡 Omadli baraban (Lucky Spin)
                </span>
                <div className="grid grid-cols-3 gap-2">
                  <input
                    type="number"
                    value={spinLeaves}
                    onChange={(e) => setSpinLeaves(e.target.value)}
                    placeholder="Mukofot (💊)"
                    className="rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0B101B] px-3 py-2 text-xs text-slate-900 dark:text-white"
                  />
                  <input
                    type="color"
                    value={spinColor}
                    onChange={(e) => setSpinColor(e.target.value)}
                    className="h-9 w-full rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0B101B] px-1 py-1"
                  />
                  <button
                    type="button"
                    onClick={handleAddSpinSegment}
                    className="rounded-xl bg-emerald-500 py-2 text-xs font-bold text-slate-950 hover:bg-emerald-400"
                  >
                    Qo'shish
                  </button>
                </div>
                <div className="grid grid-cols-2 gap-1.5 pt-1">
                  {spinSegments.map((s) => (
                    <div
                      key={s.id}
                      className="flex items-center justify-between rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0B101B] px-2.5 py-1.5"
                    >
                      <div className="flex items-center gap-2">
                        <span
                          className="h-3 w-3 rounded-full"
                          style={{ backgroundColor: s.color }}
                        />
                        <span className="text-xs font-bold text-slate-900 dark:text-white">
                          {s.label}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleDeleteSpinSegment(s.id)}
                        className="rounded-lg p-1 text-rose-500 hover:bg-rose-500/10"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {tab === 'users' && (
            <>
              {stats && (
                <div className="grid grid-cols-2 gap-2.5">
                  <div className="rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/[0.03] p-3">
                    <div className="text-xs text-slate-500">Foydalanuvchilar</div>
                    <div className="mt-0.5 text-lg font-bold">{stats.totalUsers}</div>
                  </div>
                  <div className="rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/[0.03] p-3">
                    <div className="text-xs text-slate-500">Jami MedCoin</div>
                    <div className="mt-0.5 text-lg font-bold text-emerald-500">
                      {stats.totalLeaves.toLocaleString()} 💊
                    </div>
                  </div>
                </div>
              )}

              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Ism, @username yoki ID bo'yicha qidirish..."
                className="w-full rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/[0.04] px-3 py-2 text-sm outline-none focus:border-emerald-500"
              />

              <div className="space-y-2">
                {filteredUsers.map((u) => (
                  <div
                    key={u.telegramId}
                    className="flex items-center justify-between gap-2 rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/[0.03] px-3 py-2.5"
                  >
                    <div className="min-w-0">
                      <div className="truncate text-sm font-semibold">
                        {u.firstName}{' '}
                        {u.username && (
                          <span className="text-xs font-normal text-slate-500">@{u.username}</span>
                        )}
                      </div>
                      <div className="text-xs text-slate-500">
                        <span className="text-emerald-500 font-semibold">{u.leaves} 💊</span> ·{' '}
                        {u.referralsCount} referal
                      </div>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => adjustCoins(u.telegramId, -100)}
                        className="rounded-lg border border-slate-200 dark:border-white/10 p-1.5 text-rose-500 hover:bg-rose-500/10"
                        title="-100 💊"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => adjustCoins(u.telegramId, 100)}
                        className="rounded-lg border border-slate-200 dark:border-white/10 p-1.5 text-emerald-500 hover:bg-emerald-500/10"
                        title="+100 💊"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}

          {tab === 'broadcast' && (
            <>
              <div className="rounded-2xl border border-emerald-500/25 bg-emerald-500/5 p-3.5 space-y-2">
                <div className="text-xs font-bold text-emerald-600 dark:text-emerald-400">
                  📢 Barchaga xabar yuborish
                </div>
                <textarea
                  rows={3}
                  value={broadcastText}
                  onChange={(e) => setBroadcastText(e.target.value)}
                  placeholder="E'lon matnini yozing..."
                  className="w-full rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0B101B] p-3 text-sm outline-none focus:border-emerald-500"
                />
                <button
                  type="button"
                  disabled={sendingBroadcast || !broadcastText.trim()}
                  onClick={sendBroadcast}
                  className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-500 py-2.5 text-xs font-bold text-slate-950 hover:bg-emerald-400 disabled:opacity-50"
                >
                  <Send className="h-3.5 w-3.5" />
                  {sendingBroadcast ? 'Yuborilmoqda...' : 'Hammaga yuborish'}
                </button>
              </div>

              <div className="rounded-2xl border border-amber-500/30 bg-amber-500/10 p-3 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-amber-600 dark:text-amber-400">
                    <Award className="h-4 w-4" /> Haftalik tanlov
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-300 truncate mt-0.5">
                    {winnerText || "5+ referal qilganlar orasidan g'olib tanlash"}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={drawWinner}
                  className="shrink-0 rounded-xl bg-amber-500 px-3 py-2 text-xs font-semibold text-slate-950 hover:bg-amber-400"
                >
                  Aniqlash
                </button>
              </div>

              {feedbacks.length > 0 && (
                <div className="space-y-2">
                  <div className="text-xs font-semibold text-slate-500">
                    Oxirgi murojaatlar ({feedbacks.length})
                  </div>
                  {feedbacks.slice(0, 8).map((f) => (
                    <div
                      key={f.id}
                      className="rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/[0.02] p-2.5 text-xs"
                    >
                      <span className="font-semibold text-emerald-500">
                        {f.type === 'book_suggestion' ? '📚 Kitob' : '💬 Fikr'}
                      </span>{' '}
                      <span className="text-slate-500">({f.telegramId}):</span> {f.text}
                    </div>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
