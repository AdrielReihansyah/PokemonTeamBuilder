# Pokémon Team Builder

Aplikasi web full-stack untuk menjelajahi Pokédex, memahami peran tiap Pokémon dari *base stats*, serta menyusun hingga beberapa tim berisi maksimal 6 Pokémon lengkap dengan autentikasi akun dan penyimpanan **PostgreSQL**.

- **Live Demo (Vercel):** https://pokemon-team-builder-azure.vercel.app
- **Repository:** https://github.com/AdrielReihansyah/PokemonTeamBuilder
- **Laporan Tugas:** [PW_T04_E_243040091.pdf](PW_T04_E_243040091.pdf)

---

## Fitur Utama

- **Beranda Interaktif 3D:** Hero dengan latar animasi Pokémon *motion-blur*, kartu pratinjau tim 3D interaktif yang mengikuti arah kursor, eksplorasi 5 peran tim, dan *splash loading screen* saat halaman dibuka/di-refresh.
- **Pokédex 75 Pokémon (15 per Peran):** Mengambil data dari PokeAPI v2 dan mengelompokkan otomatis menjadi 15 Pokémon untuk masing-masing peran (`Attacker`, `Defender`, `Speedster`, `Support`, `Tank`), lengkap dengan filter kategori, pencarian nama/ID, dan kartu 3D *tilt*.
- **Detail Pokémon 3D (`/pokedex/[id]`):** Panggung 3D interaktif dengan mode **Artwork** & **Animasi 3D** (*Showdown sprite*), tombol **Shiny**, informasi tinggi/berat, 6 bar *base stats*, *abilities*, serta pop-up **Tambah ke Tim** langsung dengan notifikasi 2 detik.
- **Autentikasi & Pengaturan Profil (`/auth` & Navbar):** Registrasi dan login aman (`scryptSync` + salt acak 16-byte + cookie sesi `HttpOnly` bertanda tangan HMAC-SHA256), Kartu Trainer pratinjau *real-time*, serta pop-up **Pengaturan Profil** untuk mengganti nama, upload foto profil / pilih avatar Pokémon, dan melihat daftar tim.
- **Manajemen Multi-Tim (`/team`):** Pembuatan tim dengan pop-up konfirmasi, 6-slot *party bar*, **Rekomendasi Build** otomatis, pop-up tambah anggota (**Rekomendasi** & **Bebas Pilih**), serta tampilan **Card Tim Lengkap (6/6)** saat tim penuh.

---

## Tech Stack

| Lapisan | Teknologi |
|---|---|
| **Framework** | Next.js 16.5.0 (App Router, JavaScript) |
| **UI & Styling** | React 19, Tailwind CSS v4, `lucide-react` |
| **Database** | PostgreSQL 18 / Neon Serverless Postgres (`pg`) |
| **Data Eksternal** | PokeAPI v2 (`https://pokeapi.co/api/v2`) |
| **Deployment** | Vercel Production |

---

## Arsitektur & Alur Data

| Lapisan | Lokasi | Tugas |
|---|---|---|
| **Server Components** | `app/pokedex/page.jsx`, `app/pokedex/[id]/page.jsx` | Mengambil data PokeAPI di server, mengklasifikasikan peran, menangani `notFound()` (404) & `error.jsx`, serta membungkus data *async* dalam `<Suspense>`. |
| **Route Handlers** | `app/api/auth/*`, `app/api/teams/*`, `app/api/team/*` | Memverifikasi cookie sesi `HttpOnly`, memvalidasi payload JSON (`400`/`401`/`404`/`409`), dan menjalankan query/transaksi PostgreSQL. |
| **Client Components** | `app/team/page.jsx`, `app/auth/page.jsx`, `components/*` | Mengelola interaksi UI, *state* dari API, pop-up modal via `createPortal(..., document.body)`, dan notifikasi *toast*. |

---

## Skema Database PostgreSQL

Didefinisikan di [db/schema.sql](db/schema.sql) dan otomatis disiapkan oleh `ensureSchema()` di [lib/db.js](lib/db.js):

- **`users`**: `id (UUID PK)`, `name`, `email (UNIQUE)`, `password_hash`, `avatar_url`, `created_at`
- **`teams`**: `id (UUID PK)`, `user_id (FK -> users.id ON DELETE CASCADE)`, `name`, `description`, `created_at`
- **`team_members`**: `id (UUID PK)`, `team_id (FK -> teams.id ON DELETE CASCADE)`, `pokemon_id (CHECK > 0)`, `name`, `nickname`, `role (CHECK 5 peran)`, `notes`, `created_at`

Penambahan anggota ke tim dijalankan dalam transaksi `BEGIN -> SELECT ... FOR UPDATE -> COMMIT` sehingga batas maksimal **6 Pokémon per tim** tetap terjaga.

---

## Daftar Endpoint API

### Autentikasi (`/api/auth`)
- `POST /api/auth/register` — Daftar akun baru (`201` / `400` / `409`)
- `POST /api/auth/login` — Masuk dan menerbitkan cookie sesi (`200` / `400` / `401`)
- `POST /api/auth/logout` — Menghapus cookie sesi (`200`)
- `GET /api/auth/me` — Mengambil profil user aktif (`200`)
- `PATCH /api/auth/profile` — Memperbarui nama dan foto profil (`200` / `400` / `401`)

### Manajemen Multi-Tim (`/api/teams`, wajib login)
- `GET /api/teams` — Mengambil semua tim milik user (`200` / `401`)
- `POST /api/teams` — Membuat tim baru (`201` / `400` / `401`)
- `DELETE /api/teams/[teamId]` — Menghapus tim (`200` / `401` / `404`)
- `POST /api/teams/[teamId]/members` — Menambah Pokémon ke tim, maks. 6 (`201` / `400` / `401` / `404`)
- `PATCH /api/teams/[teamId]/members/[memberId]` — Mengubah peran, nickname, atau catatan (`200` / `400` / `401` / `404`)
- `DELETE /api/teams/[teamId]/members/[memberId]` — Menghapus Pokémon dari tim (`200` / `401` / `404`)

*(Endpoint legacy single-team `/api/team` dan `/api/team/[id]` tetap tersedia untuk kompatibilitas pengujian.)*

---

## Menjalankan Secara Lokal

1. **Clone & install dependensi:**
   ```bash
   git clone https://github.com/AdrielReihansyah/PokemonTeamBuilder.git
   cd PokemonTeamBuilder
   npm install
   ```

2. **Siapkan environment variable:**
   Salin `.env.example` menjadi `.env.local`, lalu isi `DATABASE_URL` (PostgreSQL lokal atau Neon) dan `AUTH_SECRET`:
   ```env
   DATABASE_URL="postgresql://postgres:PASSWORD_ANDA@localhost:5432/pokemon_team_builder"
   AUTH_SECRET="string-acak-minimal-32-karakter"
   ```

3. **Jalankan server development:**
   ```bash
   npm run dev
   ```
   Buka http://localhost:3000 di browser.

4. **Perintah verifikasi:**
   ```bash
   npm run lint   # Pemeriksaan ESLint
   npm test       # Unit test validasi, store, dan rekomendasi (node:test)
   npm run build  # Build produksi Next.js
   ```

---

## Struktur Direktori

```text
├── app/
│   ├── api/                 # Route Handlers (auth, teams, team)
│   ├── auth/                # Halaman Masuk & Daftar Akun
│   ├── pokedex/             # Halaman Pokédex & Detail Pokémon [id]
│   ├── team/                # Halaman Tim Saya
│   ├── globals.css          # Tema Tailwind v4, utilitas glass-panel & animasi
│   ├── layout.jsx           # RootLayout, AuthProvider, SplashLoader, Header, Footer
│   └── page.jsx             # Halaman Beranda
├── components/
│   ├── home/                # InteractiveDeckPreview, RoleShowcase
│   ├── pokedex/             # Pokemon3DStage
│   ├── team/                # CreateTeamForm, TeamDetailPanel, AddMemberToTeamModal, MemberCard, ConfirmModal, Toast
│   └── ...                  # SiteHeader, SiteFooter, ProfileModal, PokedexCatalog, PokemonCard, AddToTeamButton
├── db/schema.sql            # Skema SQL PostgreSQL
├── lib/                     # db.js, auth.js, userStore.js, teamStore.js, teamValidation.js, pokeapi.js, roles.js, typeColors.js, buildRecommendations.js
├── PW_T04_E_243040091.pdf   # Laporan Tugas Pertemuan 1 (PDF)
└── README.md
```

---

**Dibuat oleh:** Adriel Reihansyah Setiawan · NPM `243040091` · Kelas `E` — Universitas Pasundan
