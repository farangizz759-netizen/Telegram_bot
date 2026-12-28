# Admin Paneldan Foydalanish Yo'riqnomasi (`@medical_esp_bot`)

Ushbu qo'llanma `@medical_esp_bot` va **Varaq — Moonlight Library (`MedCoin 💊`)** Mini App uchun yaratilgan gibrid Admin Paneldan foydalanish tartibini tushuntiradi.

---

## 1. Admin huquqini sozlash

Adminlar loyiha ildizidagi `.env` faylida belgilanadi:

```env
ADMIN_IDS=""
ADMIN_USERNAMES="Xusanov_0809"
```

- **`ADMIN_USERNAMES`** — Telegram username'lar ro'yxati (`@` belgisiz, vergul bilan ajratilgan, masalan: `Xusanov_0809,admin2`).
- **`ADMIN_IDS`** — Telegram raqamli ID lar ro'yxati (vergul bilan ajratilgan).
- Admin huquqi ham Telegram botda (`/admin`), ham Mini App ichidagi Web Admin Panelda tekshiriladi (`tg.initData` HMAC-SHA256 orqali).

---

## 2. Telegram Bot Admin Menyusi (`/admin`)

Botga kirib `/admin` buyrug'ini yuboring. Asosiy ekranda jonli statistika ko'rinadi:
- 👥 **Foydalanuvchilar** — ro'yxatdan o'tgan jami foydalanuvchilar soni
- 💊 **Jami MedCoin** — barcha foydalanuvchilar balansidagi umumiy `MedCoin`
- 🔗 **Jami referallar** — taklif qilingan do'stlar soni
- 💬 **Fikrlar / takliflar** — foydalanuvchilar yuborgan murojaatlar soni

### Tugmalar vazifasi:

| Tugma | Vazifasi | Qanday ishlatiladi |
| :--- | :--- | :--- |
| **📢 Broadcast (Xabar yuborish)** | Barcha foydalanuvchilarga ommaviy xabar yuborish | Tugmani bosing → matn yuboring → oldindan ko‘rishni tekshiring → `Ha, yuborish` bilan tasdiqlang yoki bekor qiling. Yakunda yetkazilgan va yetib bormagan xabarlar soni chiqadi. |
| **💊 MedCoin qo'shish / ayirish** | Foydalanuvchi balansini o'zgartirish | Tugmani bosing → `ID` yoki `@username` va miqdorni yozing. <br>Misollar: `@Xusanov_0809 +500` yoki `506524619 -100`. <br>Foydalanuvchiga ham yangi balans haqida xabar boradi. |
| **💬 Fikrlar va takliflar** | Oxirgi 10 ta murojaatni ko'rish | Foydalanuvchilar `Qo'llanma` → `Savol/taklif` va `Kitob taklif qilish` orqali yuborgan xabarlarni ko'rsatadi. |
| **🎲 G'olibni aniqlash** | Haftalik tanlov g'olibini tanlash | `5+` referal shartini bajargan foydalanuvchilar orasidan tasodifiy 1 ta g'olibni tanlaydi (agar 5+ referalli user bo'lmasa, barcha userlar orasidan tanlaydi). |
| **📊 Web Admin Panel** | Mini App ichidagi Admin oynasini ochish | To'g'ridan-to'g'ri Mini App'ning `?tab=admin` bo'limini ochadi. |

### Qulay buyruq

- **`/myid`** — Telegram ID raqamingizni ko‘rsatadi. Bu raqamni `.env` dagi `ADMIN_IDS` ga qo‘shib, admin huquqini aniq ID orqali sozlashingiz mumkin.

---

## 3. Web Admin Panel (Mini App ichida)

Admin sifatida Mini App'ni ochganingizda yuqori o'ng burchakda **`🛡 Admin`** tugmasi paydo bo'ladi (oddiy foydalanuvchilarga bu tugma ko'rinmaydi).

### Web Admin imkoniyatlari:
1. **Statistika kartalari:** Users, Total MedCoin (`💊`), Referrals, Feedbacks.
2. **Weekly Giveaway (`Draw`):** 1 ta tugma bosish orqali haftalik tanlov g'olibini aniqlash.
3. **Foydalanuvchilar qidiruvi va boshqaruvi:**
   - Ism, `@username` yoki Telegram ID bo'yicha qidirish.
   - Har bir foydalanuvchi yonidagi **`-100`** va **`+100`** tugmalari orqali `💊 MedCoin` balansini tezkor o'zgartirish.
4. **Murojaatlar ro'yxati:** Oxirgi yuborilgan fikr-mulohaza va kitob takliflarini ko'rish.

---

## 4. Texnik ma'lumot (API va Ma'lumotlar bazasi)

- **Ma'lumotlar bazasi:** `server/data/db.json` (foydalanuvchilar, balanslar, referallar va murojaatlar shu faylda saqlanadi).
- **Admin API endpointlari (`server/index.ts`):**
  - `GET /api/admin/overview` — statistika, foydalanuvchilar va murojaatlar ro'yxati.
  - `POST /api/admin/user/:telegramId/leaves` — balansni o'zgartirish (`{ delta }` yoki `{ leaves }`).
  - `POST /api/admin/draw-winner` — haftalik g'olibni aniqlash.
  - *(Barcha admin so'rovlari `x-telegram-init-data` sarlavhasi orqali tekshiriladi.)*

---

## 5. Loyihani kompyuterda qayta ishga tushirish

Agar kompyuter o'chib yonsa, loyiha papkasida quyidagi 3 ta buyruqni alohida terminallarda ishga tushiring:

1. **Mini App (Frontend):**
   ```powershell
   npm.cmd run dev
   ```
2. **Telegram Bot + Express API:**
   ```powershell
   npm.cmd run bot
   ```
3. **HTTPS Tunnel (Telegram ichida ochilishi uchun):**
   ```powershell
   cloudflared tunnel --url http://localhost:3000
   ```
   *(Tunnel bergan yangi `https://...trycloudflare.com` manzilini `.env` dagi `MINI_APP_URL` ga yozib, botni qayta ishga tushiring.)*
