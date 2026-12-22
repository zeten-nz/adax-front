# ADAX sayti

ADAX gaz-ballon uskunalari (GBO) brendining sayti va admin paneli.
**Next.js 16 + Payload CMS 3**, bitta loyihada: sayt, admin panel, API va ma'lumotlar bazasi.

## Ishga tushirish (lokal)

Node.js **22.23.5+ yoki 24.22.3+** kerak (Payload talabi).

```bash
npm install
npm run seed      # bir marta: admin, kategoriyalar, mahsulotlar, test ma'lumotlar
npm run dev       # http://localhost:3000
```

- Sayt: http://localhost:3000/uz (rus tilida: /ru)
- Admin panel: http://localhost:3000/admin. Login va parol `.env` faylidagi `SEED_ADMIN_EMAIL` / `SEED_ADMIN_PASSWORD`. Birinchi kirishdan keyin parolni almashtiring.

## .env sozlamalari

| O'zgaruvchi | Vazifasi |
|---|---|
| `DATABASE_URL` | SQLite fayli (`file:./site.db`) |
| `PAYLOAD_SECRET` | Maxfiy kalit (har serverda alohida, uzun tasodifiy satr) |
| `NEXT_PUBLIC_SERVER_URL` | Sayt manzili, masalan `https://adax.uz` |
| `TELEGRAM_BOT_TOKEN` | @BotFather bergan bot tokeni |
| `TELEGRAM_CHAT_ID` | Arizalar tushadigan guruh ID'si (masalan `-1001234567890`) |

### Telegram botni ulash
1. @BotFather'da yangi bot yarating va tokenni oling.
2. Botni arizalar guruhiga qo'shing.
3. Guruhga istalgan xabar yozing, keyin `https://api.telegram.org/bot<TOKEN>/getUpdates` sahifasidan `chat.id` ni oling.
4. Ikkalasini `.env` ga yozing va serverni qayta ishga tushiring.

## Sahifalar

| Manzil | Sahifa |
|---|---|
| `/uz` | Bosh sahifa |
| `/uz/mahsulotlar` | Katalog (kategoriya filtri bilan) |
| `/uz/mahsulotlar/<slug>` | Mahsulot sahifasi |
| `/uz/tanlash` | Mashina bo'yicha komplekt tanlash |
| `/uz/tekshirish?s=SERIYA` | Asl mahsulotni tekshirish (QR kod shu manzilga olib boradi) |
| `/uz/hamkorlik` | Diler bo'lish |
| `/uz/servis` | O'rnatish joylari |
| `/uz/biz-haqimizda` | Kompaniya, ishlab chiqarish, sertifikatlar |
| `/uz/kontaktlar` | Kontaktlar va forma |

## Admin panel bo'limlari

- **Katalog**: Mahsulotlar (narxni ko'rsatish yoki yashirish), Kategoriyalar, Mashinalar (moslik)
- **Kafolat**: Seriya raqamlari (asl/bloklangan, tekshirishlar soni)
- **Arizalar**: saytdagi barcha formalar (holati: yangi, ishlanmoqda, bajarildi)
- **Servis**: O'rnatish joylari
- **Tizim**: Sayt sozlamalari (telefon, manzil, hero, raqamlar, matnlar, kalkulyator narxlari), Adminlar

## Serverga joylash (VPS)

```bash
npm ci
npm run build
npm run start       # 3000-portda; nginx orqali adax.uz ga proksi qiling
```
Jarayonni doimiy ushlab turish uchun `pm2` dan foydalaning. Zaxira nusxa uchun `site.db` fayli va `media/` papkasini muntazam nusxalang.

## Seriya kodlarini yuklash

Kodlar fayli (masalan `ADAX-AR-10-5000-codes.xlsx`) maxfiy: uni repoga qo'shmang.

1. Excel'da faylni **CSV** qilib saqlang (birinchi ustun: kod).
2. Serverga yuboring va yuklang:

```bash
SERIALS_FILE=/root/kodlar.csv PRODUCT_SLUG=adax-r10-cng-reduktor npm run import:serials
```

Bazada bor kodlar qayta qo'shilmaydi. QR havola: `https://adax.uz/q/KOD`.
