# Ordubad Əmlak

**Canlı demo:** https://sadiqsadiqli.github.io/ordubad-emlak/

![Əsas səhifə](docs/ekran.png)

Xəritədə axtarışı olan əmlak elanları portalı. Next.js (App Router), Tailwind CSS, Supabase (PostgreSQL + PostGIS), Leaflet, Cloudflare R2.

## Kompüterdə açmaq

[Node.js](https://nodejs.org) 20.9 və ya daha yeni versiya lazımdır. Qovluqda terminal açın:

```bash
npm install
npm run dev
```

Sayt http://localhost:3000 ünvanında açılır. Açarlar yazılmayıbsa, demo rejimi işləyir: nümunə elanlar görünür, qeydiyyat və elan göndərmə bağlıdır, axtarış sistemlərinə indeks qadağandır.

## Canlıya çıxarmaq

### 1. Supabase
1. Yeni layihə yaradın, **SQL Editor**-də `supabase/migrations/0001_init.sql` faylını bütöv icra edin.
2. **Authentication → URL Configuration**: Site URL-ə saytın ünvanını, Redirect URLs-ə `https://SIZIN-DOMEN.az/auth/callback**` və `http://localhost:3000/auth/callback**` yazın.
3. Real istifadəçilər üçün **Authentication → SMTP** bölməsində öz e-poçt xidmətinizi qoşun: Supabase-in daxili göndərişi yalnız sınaq üçündür.
4. Saytda qeydiyyatdan keçin, sonra özünüzü admin edin:
   ```sql
   update public.profiles set role = 'admin' where id = (select id from auth.users where email = 'SIZIN@EPOCT');
   ```
   Yeni elanlar `/admin` səhifəsində yoxlanıb yayımlanır.

### 2. Cloudflare R2
1. `ordubad-emlak` adlı bucket yaradın.
2. **Settings → CORS Policy** bölməsinə `r2-cors.json` faylının məzmununu yapışdırın, domeni öz ünvanınızla əvəz edin.
3. **Custom Domains** bölməsində bucket-ə alt-domen qoşun (məsələn `media.SIZIN-DOMEN.az`). `r2.dev` ünvanı yalnız sınaq üçündür.
4. Yalnız bu bucket üçün **Object Read & Write** icazəli API token yaradın.

### 3. Açarlar və hosting
1. `.env.example` faylını `.env.local` adı ilə kopyalayıb doldurun. Eyni dəyərləri hostinqin Environment Variables bölməsinə yazın.
2. Layihəni GitHub-a yükləyin və Vercel-də import edin.

`R2_SECRET_ACCESS_KEY` heç vaxt GitHub-a düşməməlidir. `.env.local` artıq `.gitignore`-dadır.

## GitHub Pages demosu

`npm run build:pages` nümunə elanlarla işləyən statik versiyanı `.pages/out` qovluğunda qurur. Pages-də server olmadığı üçün axtarış brauzerdə gedir, giriş və elan göndərmə bağlıdır. Həmin versiyanın fərqli faylları `pages-demo/` qovluğundadır, canlı demo `gh-pages` budağından açılır.

## Pulsuz tariflərin sərhədləri

- **Vercel Hobby** yalnız şəxsi, qeyri-kommersiya layihələri üçündür. Şirkətin saytı üçün qurma və sınaq mərhələsində istifadə edin, canlıya çıxanda Pro tarifə və ya kommersiya istifadəsinə icazə verən başqa hostingə keçin.
- **Supabase Free**: 500 MB baza; bir həftə az aktivlik olanda layihə dayandırılır.
- **R2**: 10 GB pulsuzdur. Şəkillər sıxıldığı üçün bir şəkil adətən bir neçə yüz KB yer tutur.
- **OpenStreetMap** xəritə plitələri kiçik trafik üçündür. Trafik artanda `components/map-view.tsx` faylında `L.tileLayer` ünvanını ödənişli provayderə dəyişin.

## Qovluq strukturu

```
app/
  page.tsx                     Əsas səhifə, canlı xəritə ilə axtarış (ISR, 5 dəq)
  elanlar/page.tsx             Siyahı + xəritə + filtrlər (SSR)
  elan/[slug]/page.tsx         Elan səhifəsi: generateMetadata, JSON-LD (ISR, 5 dəq)
  emlak/[city]/page.tsx        Şəhər səhifələri, SEO üçün (ISR)
  elan-yerlesdir/              Yeni elan forması
  kabinet/                     İstifadəçinin elanları, redaktə, şifrə
  admin/                       Yoxlama növbəsi
  giris/, auth/callback/       Giriş, qeydiyyat, e-poçt təsdiqi
  secilmisler/                 Seçilmiş elanlar (brauzerdə saxlanır)
  api/elanlar/                 Xəritə hərəkət edəndə axtarış
  api/upload/presign/route.ts  R2 üçün presigned URL
  actions.ts                   Elanı saxlamaq, status, silmək (server actions)
  sitemap.ts, robots.ts
components/                    Xəritə, kart, forma, qalereya və s.
lib/
  data.ts                      Bütün oxuma sorğuları
  filters.ts                   URL ↔ filtr
  r2.ts                        Presign və silmə
  compress.ts                  Brauzerdə WebP sıxma
  constants.ts                 Şəhərlər, əmlak növləri, üstünlüklər
  demo.ts                      Nümunə elanlar (fotolar: Unsplash)
  supabase/                    Brauzer və server klientləri
supabase/migrations/           SQL sxemi, RLS, search_properties RPC
proxy.ts                       Şəxsi səhifələrin qorunması
```

Şəhər əlavə etmək üçün `lib/constants.ts` faylındakı `CITIES` siyahısına sətir yazmaq kifayətdir.
