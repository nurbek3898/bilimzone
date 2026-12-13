# BilimZone

**Bilim sari eng yaxshi yo‘l!** — o‘zbek, rus va ingliz tillaridagi onlayn ta’lim platformasi.

Stack: Next.js (App Router) · TypeScript · Tailwind CSS · Supabase (PostgreSQL + Auth)

## Holat: 3-bosqich

Tayyor:
- Loyiha tuzilmasi, Tailwind dizayn tizimi (to‘q ko‘k / oq / yorqin ko‘k)
- UZ (asosiy) / RU / EN tarjimalari, navbar’dagi til almashtirgich, tanlangan til cookie’da saqlanadi
- Bosh sahifa va maxsus 404 sahifa
- Supabase SQL migratsiyalari: 10 ta jadval, Row Level Security, rol himoyasi, serverda test tekshiruvi, sertifikat berish
- **Autentifikatsiya:** ro‘yxatdan o‘tish, kirish, chiqish, parolni tiklash, email tasdiqlash
- **Rollar:** student / teacher / admin; ro‘yxatdan o‘tishda `admin` tanlab bo‘lmaydi
- **Himoyalangan sahifalar:** `/student`, `/teacher`, `/admin`, `/profile` (middleware + serverda rol tekshiruvi)
- Admin paneli: statistika va foydalanuvchi rollarini boshqarish
- Profil sahifasi (ism, o‘zingiz haqingizda, til)
- **Kurs katalogi** (`/courses`): qidirish, yo‘nalish va daraja bo‘yicha saralash
- **Kurs sahifasi** (`/courses/[id]`): tavsif, dastur, kursga yozilish
- **Ustoz:** kurs yaratish va tahrirlash, muqova rasmini yuklash (Supabase Storage), dars qo‘shish/o‘chirish, yozilgan o‘quvchilarni ko‘rish, tasdiqlashga yuborish, kursni o‘chirish
- **Admin:** kurslarni tasdiqlash/rad etish/o‘chirish, yo‘nalishlarni boshqarish

Hali yo‘q (keyingi bosqichlar): video dars sahifasi va progress, testlar, sertifikatlar, aloqa va haqida sahifalari.

> Bu kod hali to‘liq tekshirilmagan: `npm run build` va brauzerda sinab ko‘rish kerak. Xato chiqsa, matnini yuboring.

## 1. Talablar

- Node.js 20 yoki yangi (LTS) — https://nodejs.org
- Bepul Supabase hisobi — https://supabase.com

## 2. O‘rnatish

```bash
npm install
```

## 3. Supabase’ni ulash

1. https://supabase.com da yangi loyiha yarating.
2. **SQL Editor** ni oching va `supabase/migrations/` papkasidagi fayllarni **tartib bilan** ishga tushiring:
   1. `0001_schema.sql`
   2. `0002_rls_and_functions.sql`
   3. `0003_seed_categories.sql`
   4. `0004_storage.sql` (kurs muqova rasmlari uchun)
3. **Project Settings → API** sahifasidan **Project URL** va **anon public** kalitini nusxalang.
4. `.env.example` faylidan nusxa oling va nomini `.env.local` qiling:
   ```bash
   cp .env.example .env.local
   ```
   (Windows: faylni qo‘lda nusxalab, nomini `.env.local` ga o‘zgartiring.)
5. `.env.local` ichiga URL va anon kalitni yozing.

**Muhim:** `service_role` kalitini hech qachon frontend kodiga yoki `NEXT_PUBLIC_` bilan boshlanadigan o‘zgaruvchiga qo‘ymang.

### Supabase Authentication sozlamalari

Supabase panelida **Authentication → URL Configuration** sahifasida:
- **Site URL:** `http://localhost:3000`
- **Redirect URLs:** `http://localhost:3000/**` ni qo‘shing (deploydan keyin o‘z domeningizni ham)

Bu sozlamasiz email tasdiqlash va parolni tiklash havolalari ishlamaydi.

Eslatma: Supabase’ning o‘rnatilgan email xizmati soatiga kam xat yuboradi. Ko‘p sinasangiz, "juda ko‘p urinish" xatosi chiqadi. Faqat **mahalliy sinov** uchun **Authentication → Sign In / Providers → Email** da "Confirm email" ni vaqtincha o‘chirib qo‘yish mumkin. Ishga tushirishdan oldin uni albatta qayta yoqing.

## 4. Ishga tushirish

```bash
npm run dev
```

Brauzerda http://localhost:3000 ni oching.

Supabase ulanmagan bo‘lsa, sayt ochiladi va tepada ogohlantirish chiqadi. Kurslar va yo‘nalishlar bo‘sh holatda ko‘rinadi.

## 5. Tekshirish buyruqlari

```bash
npm run typecheck   # TypeScript
npm run lint        # ESLint
npm run build       # Production build
```

## 6. Birinchi administratorni yaratish

Administrator ro‘yxatdan o‘tish orqali **yaratilmaydi** (xavfsizlik uchun). Avval oddiy hisob yarating (auth bosqichi tayyor bo‘lgach), so‘ng Supabase **SQL Editor** da:

```sql
update public.profiles
set role = 'admin'
where id = (select id from auth.users where email = 'sizning@emailingiz.com');
```

## 7. Xavfsizlik qoidalari (ma’lumotlar bazasi darajasida)

- Ro‘yxatdan o‘tishda faqat `student` yoki `teacher` roli qabul qilinadi; `admin` hech qachon.
- Rolni faqat administrator o‘zgartira oladi (trigger bilan himoyalangan).
- Ustoz o‘z kursini o‘zi “published” qila olmaydi; faqat administrator tasdiqlaydi.
- Video havolalari faqat yozilgan o‘quvchiga, kurs egasiga va administratorga ko‘rinadi.
- To‘g‘ri javoblar alohida jadvalda; o‘quvchi ularni o‘qiy olmaydi. Test `submit_quiz_attempt` funksiyasi bilan serverda tekshiriladi.
- Sertifikat faqat barcha darslar tugagach `issue_certificate` orqali beriladi.

## 8. Deploy (Vercel)

1. Kodni GitHub’ga yuklang.
2. https://vercel.com da repozitoriyani import qiling.
3. **Environment Variables** ga `.env.example` dagi uchta o‘zgaruvchini kiriting (`NEXT_PUBLIC_SITE_URL` ga haqiqiy domen).
4. Deploy tugmasini bosing.
5. Supabase → **Authentication → URL Configuration** da Site URL va redirect URL’larga domeningizni qo‘shing (auth bosqichida kerak bo‘ladi).
