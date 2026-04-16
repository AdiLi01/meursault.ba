# meursault.ba

**Književni blog** — jednostranična web aplikacija (SPA) za objavu i čitanje članaka, s korisničkim profilima, lajkovima, komentarima i admin panelom. Projekat u repozitoriju nosi radni naziv **pixel-perfect-spa**; npm paket i javni brend su **meursault.ba**.

---

## Sadržaj

1. [Šta je projekat i kako je zamisljen](#1-šta-je-projekat-i-kako-je-zamisljen)
2. [Tehnološki stack](#2-tehnološki-stack)
3. [Arhitektura frontenda](#3-arhitektura-frontenda)
4. [Struktura direktorija](#4-struktura-direktorija)
5. [Rutiranje i kontrola pristupa](#5-rutiranje-i-kontrola-pristupa)
6. [Supabase: baza, auth, RLS, storage](#6-supabase-baza-auth-rls-storage)
7. [Sloj servisa i React Query](#7-sloj-servisa-i-react-query)
8. [UI, dizajn i pristupačnost](#8-ui-dizajn-i-pristupačnost)
9. [Sadržaj članaka (Markdown / HTML)](#9-sadržaj-članaka-markdown--html)
10. [Konfiguracija okruženja i build](#10-konfiguracija-okruženja-i-build)
11. [Testiranje](#11-testiranje)
12. [Brzi start (razvoj)](#12-brzi-start-razvoj)
13. [Implementacija baze (tabele, zavisnosti, migracije) — `docs/sql-migrations.md`](docs/sql-migrations.md)

---

## 1. Šta je projekat i kako je zamisljen

### Svrha

- **Javna prezentacija**: naslovnica s hero sekcijom, istaknutim člankom, nedavnim člancima, statičkim sekcijama (kategorije, o nama, kontakt).
- **Za prijavljene korisnike**: lista članaka, pojedinačni članak, profil (ime, avatar), lajkovi i komentari.
- **Za administratore**: CRUD članaka u `/admin`, upload slika članaka u Supabase Storage.

### Koncept

- **Backend-as-a-Service**: nema vlastitog Node/API servera u repozitoriju; sve perzistira kroz **Supabase** (PostgreSQL + Auth + Storage + Row Level Security).
- **Čisti SPA**: `react-router-dom` za klijentsko rutiranje; nema SSR u ovom projektu.
- **Tipizacija kraj do kraja**: **TypeScript** za komponente, servise i tipove podataka.
- **Odvojeni blog profil**: korisnički podaci za blog žive u tabeli `blog_profiles` (povezana s `auth.users`), što omogućava jasnu granicu u odnosu na druge `profiles` tabele u širem ekosistemu.

### Uloge

| Uloga   | Opis |
|--------|------|
| `USER` | Zadana uloga nakon registracije; čitanje, komentari, lajkovi, profil. |
| `ADMIN`| Ručno se postavlja u bazi (`blog_profiles.role`); kreira/uređuje/briše članke i uploaduje slike u `blog-images`. |

---

## 2. Tehnološki stack

### Jezgro aplikacije

| Tehnologija | Uloga |
|-------------|--------|
| **React 18** | UI, hooks, komponente. |
| **Vite 5** | Dev server (HMR), bundler za produkciju, `import.meta.env` za varijable. |
| **TypeScript 5** | Statička analiza, tipovi za Supabase odgovore i domenske modele. |
| **React Router 6** | `BrowserRouter`, `Routes`, `Navigate`, zaštićene rute. |

### Stil i komponente

| Paket | Uloga |
|-------|--------|
| **Tailwind CSS 3** | Utility-first CSS; `tailwind.config.ts` proširuje temu (boje, fontovi, animacije). |
| **tailwindcss-animate** | Keyframe animacije (accordion, fade-in, …). |
| **@tailwindcss/typography** | `prose` klase za Markdown/HTML članke. |
| **shadcn/ui** (Radix UI) | Pristupačne, headless primitivne komponente; stil preko Tailwinda. |
| **class-variance-authority (CVA)** | Varijante komponenti (npr. `button` varijante). |
| **clsx** + **tailwind-merge** | Uslovne klase i spajanje bez konflikata (`cn()` u `src/lib/utils.ts`). |
| **lucide-react** | Ikonice. |
| **next-themes** | U projektu je prisutan (tipično za shadcn); dark mode varijable su u `index.css`. |
| **Sonner** | Toast notifikacije (`Toaster` u `App.tsx`). |
| **Vaul** | Drawer (shadcn komponenta, po potrebi). |

### Podaci i validacija

| Paket | Uloga |
|-------|--------|
| **@supabase/supabase-js** | Klijent za Auth, PostgREST, Storage. |
| **@tanstack/react-query v5** | Keš, `useQuery` / `useMutation`, invalidacija nakon auth promjena. |
| **react-hook-form**, **zod**, **@hookform/resolvers** | Spremni za forme sa validacijom (dio shadcn `Form` obrasca). |

### Sadržaj članaka

| Paket | Uloga |
|-------|--------|
| **react-markdown** | Render Markdown sadržaja. |
| **remark-gfm** | GitHub-flavored Markdown (tabele, task liste, strikethrough). |

### Ostalo (u `package.json`)

- **date-fns** — formatiranje datuma.
- **recharts**, **embla-carousel-react**, **cmdk** itd. — dio šireg shadcn/ui ekosistema; mogu se koristiti po potrebi.

### Razvojni alati

| Alat | Uloga |
|------|--------|
| **ESLint 9** + **typescript-eslint** + **eslint-plugin-react-hooks** | Lint. |
| **Vitest** + **@testing-library/react** + **jsdom** | Unit/testovi komponenti. |
| **@vitejs/plugin-react-swc** | Brži transpile (SWC umjesto Babela). |

---

## 3. Arhitektura frontenda

### Slojevi (mentalni model)

```
┌─────────────────────────────────────────────────────────┐
│  Stranice (pages/)          → kompozicija, rute         │
├─────────────────────────────────────────────────────────┤
│  Komponente (components/)   → UI, sekcije, layout       │
├─────────────────────────────────────────────────────────┤
│  React Query (queries/)     → keš, loading/error stanje │
├─────────────────────────────────────────────────────────┤
│  Servisi (services/)        → Supabase pozivi, mapiranje │
├─────────────────────────────────────────────────────────┤
│  lib/                       → supabase klijent, utils    │
└─────────────────────────────────────────────────────────┘
```

- **Stranice** ne zovu direktno `supabase` za složene operacije — koriste **hookove** koji delegiraju na **servise**.
- **Servisi** vraćaju domenske tipove (`Article`, `Session`, `ArticleComment`, …) s **camelCase** poljima, dok baza koristi **snake_case**.
- **Jedan Supabase klijent** (`src/lib/supabase.ts`) — kreira se pri učitavanju modula; ako nedostaju env varijable, baca se jasna greška (radi ranog otkrivanja problema u dev modu).

### Obrasci

- **Custom hooks za auth i podatke**: `useSession`, `useArticles`, `useUserProfile`, …
- **Route guards**: `ProtectedRoute` (samo ulogovani), `AdminRoute` (samo `ADMIN`).
- **Auth sinkronizacija**: `AuthStateListener` sluša `supabase.auth.onAuthStateChange` i invalidira React Query keš za sesiju.
- **Optimistički UX**: gdje ima smisla, mutacije kroz `useMutation`; toast poruke (`sonner`) za feedback.

---

## 4. Struktura direktorija

```
pixel-perfect-spa/
├── index.html                 # lang="bs", meta, OG/Twitter, entry script
├── vite.config.ts             # port 8080, alias @ → src
├── tailwind.config.ts
├── components.json            # shadcn konfiguracija
├── vitest.config.ts
├── package.json
├── .env / .env.example        # VITE_SUPABASE_* (ne commitovati tajne)
├── public/                    # statički asseti (favicon, …)
├── supabase/
│   ├── migrations/            # SQL migracije (redoslijed je bitan)
│   └── seed_blog_articles.sql # opcioni demo podaci
└── src/
    ├── main.tsx               # createRoot, import globalnog CSS
    ├── App.tsx                # QueryClient, router, Toasteri, rute
    ├── index.css              # CSS varijable, Tailwind, fontovi (Google Fonts)
    ├── vite-env.d.ts
    ├── components/
    │   ├── ui/                # shadcn generisane komponente (button, dialog, …)
    │   ├── auth/              # LoginModal, UserMenuDropdown
    │   ├── admin/             # ArticleImageField
    │   ├── article/           # ArticleBody, ArticleEngagement, …
    │   ├── user/              # UserAvatar, ProfileAvatarField
    │   ├── Header, Footer, …  # layout i landing sekcije
    │   ├── ProtectedRoute.tsx
    │   ├── AdminRoute.tsx
    │   └── AuthStateListener.tsx
    ├── pages/
    │   ├── Index.tsx          # naslovnica
    │   ├── ClanciPage.tsx     # lista članaka
    │   ├── ArticlePage.tsx    # jedan članak
    │   ├── ProfilPage.tsx
    │   ├── AdminPanelPage.tsx
    │   └── NotFound.tsx
    ├── queries/               # useAuth, useArticles, useUsers, useLikes, …
    ├── services/              # auth, users, articles, comments, likes, storage
    ├── lib/
    │   ├── supabase.ts
    │   ├── utils.ts           # cn()
    │   ├── slug.ts
    │   └── userDisplay.ts     # inicijali za avatare
    ├── hooks/                 # use-mobile, use-toast (shadcn)
    └── test/                  # setup + primjer testa
```

**Alias `@/`** mapira na `src/` (`vite.config.ts` + `tsconfig` paths), što skraćuje importe (`@/components/ui/button`).

---

## 5. Rutiranje i kontrola pristupa

| Ruta | Komponenta | Zaštita |
|------|------------|---------|
| `/` | `Index` | Javno |
| `/clanci` | `ClanciPage` | `ProtectedRoute` — mora biti prijavljen |
| `/clanci/:id` | `ArticlePage` | `ProtectedRoute` |
| `/profil` | `ProfilPage` | `ProtectedRoute` |
| `/admin` | `AdminPanelPage` | `AdminRoute` — sesija + `role === "ADMIN"` |
| `*` | `NotFound` | 404 |

- Neprijavljen korisnik koji pokuša zaštićenu rutu ide na `/?redirect=<encoded path>` da se nakon prijave može vratiti (logika redirecta može biti proširena u `LoginModal` / headeru).

---

## 6. Supabase: baza, auth, RLS, storage

### Okruženje

- `VITE_SUPABASE_URL` — URL projekta (npr. `https://xxxx.supabase.co`).
- `VITE_SUPABASE_ANON_KEY` — javni anon ključ (RLS štiti podatke; nije “tajna” u smislu backend tajnog ključa, ali se ne dijeli bez potrebe).

### Glavne tabele (`public`)

| Tabela | Kratak opis |
|--------|-------------|
| **blog_profiles** | `id` = `auth.users.id`, `email`, `full_name`, `role` (`USER` \| `ADMIN`), `avatar_url`, timestampi. |
| **blog_articles** | Naslov, `slug` (unique), izvod, `content`, `image_url`, `author_id`, denormalizovani `likes` / `comments`, timestampi. |
| **blog_article_likes** | Kompozitni PK `(article_id, user_id)` — jedan lajk po korisniku po članku. |
| **blog_article_comments** | Tekst, FK na članak i korisnika, ograničenje dužine u SQL-u. |

### Triggeri i funkcije

- **Novi korisnik u `auth.users`** → trigger `handle_new_blog_user` puni `blog_profiles` (email, opciono `full_name` iz metapodataka).
- **INSERT/DELETE na lajkovima** → trigger ažurira `blog_articles.likes`.
- **INSERT/DELETE na komentarima** → trigger ažurira `blog_articles.comments`.
- **RPC** (u migraciji za lajkove/komentare): npr. `delete_own_blog_account` — centralizovano brisanje korisničkih podataka uz poštovanje FK.

### Row Level Security (RLS)

- **blog_profiles**: javno čitanje; ažuriranje vlastitog reda.
- **blog_articles**: javno čitanje; insert/update samo za `ADMIN` (provjera preko `blog_profiles`).
- **Lajkovi / komentari**: politike za `authenticated` korisnike (vlastiti insert/delete gdje je primjenjivo).
- Detalji su u SQL migracijama — **izvor istine** za sigurnosno ponašanje.

### Storage

| Bucket | Svrha | Pristup |
|--------|-------|---------|
| **blog-images** | Slike članaka | Javno čitanje; upload/update/delete samo **ADMIN**, putanja tipa `articles/{userId}/…`. |
| **profile-avatars** | Profilne slike | Javno čitanje; autentifikovani korisnik upravlja samo objektima čiji prvi segment putanje = `auth.uid()`. |

Migracije kreiraju buckete, limite veličine (npr. 5 MB članci, 2 MB avatar), MIME tipove i politike na `storage.objects`.

### Redoslijed migracija

1. `20250323120000_blog_profiles_and_articles.sql` — tabele, RLS, trigger za nove korisnike.
2. `20250324120000_likes_comments_admin_delete.sql` — lajkovi, komentari, triggeri brojača, RLS, RPC.
3. `20250325120000_storage_blog_images.sql` — bucket `blog-images`.
4. `20250326120000_storage_profile_avatars.sql` — bucket `profile-avatars`.

Pregled šeme, zavisnosti tabela i faza migracija: [docs/sql-migrations.md](docs/sql-migrations.md).

Opciono: `seed_blog_articles.sql` za demo Markdown članke.

---

## 7. Sloj servisa i React Query

### Servisi (`src/services/`)

- **auth.service.ts** — `getSession`, `login`, `register`, `logout`; spaja `supabase.auth` s redom u `blog_profiles` da bi `Session` uključivao `role` i `avatarUrl`.
- **users.service.ts** — ažuriranje profila, brisanje računa (RPC).
- **articles.service.ts** — lista, pojedinačni članak, admin CRUD; join na `blog_profiles` za ime i avatar autora.
- **comments.service.ts** — lista, kreiranje, uređivanje komentara; profil za prikaz imena/avatara.
- **likes.service.ts** — stanje lajka i toggle.
- **storage.service.ts** — upload slika članaka i avatara; pomoćna funkcija za prepoznavanje javnog URL-a avatara u Storageu.

### React Query (`src/queries/`)

- Globalni **`QueryClient`** u `App.tsx`: npr. `staleTime` 30s za queryje, `retry: 1`.
- **`AUTH_QUERY_KEY`** — sesija; nakon login/register/logout i nakon `onAuthStateChange` keš se ažurira ili invalidira.

Ovo odvaja **UI** od **mrežnih detalja** i olakšava testiranje (mock servisa).

---

## 8. UI, dizajn i pristupačnost

### Dizajn sistem

- **Baza**: shadcn/ui “default” stil, **base color slate**, **CSS varijable** u `index.css` (`--background`, `--primary`, `--radius`, …).
- **Dark mode**: klase `.dark` na rootu (varijable definisane za tamnu temu); `darkMode: ["class"]` u Tailwindu.
- **Tipografija**:
  - **Poppins** (`font-display`) — naslovi, akcenti.
  - **Inter / Segoe UI** (`font-body`) — tekst članaka i UI.
  - Uvoz preko Google Fonts u `index.css`.
- **Boje**: primarna plava nijansa (`--primary: 217 82% 50%`), topla pozadina u svijetlom režimu (`--background: 40 33% 97%`), konzistentan `border` / `muted`.
- **Animacije**: custom keyframes u `tailwind.config.ts` (`fade-in`, `slide-in-left`, `pulse-glow`, …).

### Komponente po zonama

- **Landing**: `HeroSection`, `FeaturedArticle`, `RecentArticles`, `CategoriesSection`, `AboutSection`, `ContactSection` — kompozicija na `Index`.
- **Članak**: `ArticlePage` + `ArticleBody` (Markdown/GFM) + `ArticleEngagement` (lajk, komentari, `UserAvatar`).
- **Admin**: `AdminPanelPage` — tabele, dijalog za uređivanje, `ArticleImageField` (upload ili URL).
- **Profil**: `ProfileAvatarField` — upload u Storage ili ručni vanjski URL (polje za URL nije namijenjeno prikazu internog Storage URL-a nakon uploada).

### Radix / pristupačnost

shadcn komponente koriste **Radix** primitive (fokus, escape, aria), što poboljšava pristupačnost u odnosu na “goli” div pristup.

---

## 9. Sadržaj članaka (Markdown / HTML)

- Podrazumijevano se sadržaj tretira kao **Markdown** (`react-markdown` + `remark-gfm`).
- Ako sadržaj počinje sa `<` (HTML), smatra se **legacy HTML** i renderuje se preko `dangerouslySetInnerHTML` uz `prose` klase — korisno za stare importe; za novi sadržaj preporučuje se Markdown.

---

## 10. Konfiguracija okruženja i build

### Varijable

Kopirati `.env.example` → `.env` i postaviti:

- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`

Vite eksponuje samo varijable koje počinju s **`VITE_`**.

### Skripte (`package.json`)

| Skripta | Akcija |
|---------|--------|
| `npm run dev` | Vite dev server (**port 8080**, host `::`). |
| `npm run build` | Produkcijski build u `dist/`. |
| `npm run preview` | Lokalni pregled builda. |
| `npm run lint` | ESLint. |
| `npm test` / `npm run test:watch` | Vitest. |

### Deploy i osvježavanje stranice (SPA)

Aplikacija koristi `BrowserRouter`; pri osvježavanju na dubokoj ruti (npr. `/clanci/<id>`) server mora vratiti `index.html`, inače preglednik dobija 404. U projektu je to pokriveno ovako:

- **`vite preview`** — middleware u [`vite.config.ts`](vite.config.ts) (`connect-history-api-fallback`).
- **Netlify / Cloudflare Pages** — [`public/_redirects`](public/_redirects).
- **Vercel** — [`vercel.json`](vercel.json) u rootu.
- **Apache** — [`public/.htaccess`](public/.htaccess) (kopira se u `dist/`).

### TypeScript

- `tsconfig.json` / `tsconfig.app.json` — striktniji mod za aplikacijski kod.
- Path alias: `@/*` → `./src/*`.

---

## 11. Testiranje

- **Vitest** + **jsdom** + **@testing-library/react**.
- Konfiguracija dijeli React plugin i alias `@` s produkcijskim setupom (`vitest.config.ts`).
- `src/test/setup.ts` — globalni setup za test okruženje.
- Testovi: `src/**/*.{test,spec}.{ts,tsx}`.

---

## 12. Brzi start (razvoj)

```sh
npm install
cp .env.example .env
# Unesi VITE_SUPABASE_URL i VITE_SUPABASE_ANON_KEY
```

U Supabase SQL Editoru (ili CLI) pokreni migracije **u redoslijedu** iz `supabase/migrations/` (poglavlje [Redoslijed migracija](#redoslijed-migracija)).

```sh
npm run dev
```

Aplikacija: **http://localhost:8080**

**Admin panel:** `/admin` — korisnik mora imati `ADMIN` u `blog_profiles` (ručno u bazi ili kroz vaš operativni postupak).

---

## Dodatne napomene

- **Bez vlastitog API sloja** — sva poslovna pravila koja se mogu enforce-ati na bazi treba držati u **RLS**, triggerima i RPC funkcijama; klijent je “tanak”.
- **Ime repozitorija** (`pixel-perfect-spa`) odražava cilj preciznog UI-a; **produktni naziv** u UI i meta tagovima je **meursault.ba**.
- Za detalje plana implementacije (ako postoji paralelni dokument) pogledaj `docs/IMPLEMENTATION_PLAN.md`.

---

*README generisan / ažuriran za potpunu dokumentaciju arhitekture projekta meursault.ba.*
