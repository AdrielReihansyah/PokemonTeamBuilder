# Pokémon Team Builder

Pokédex dari PokeAPI + perencana tim dengan CRUD lewat Route Handler sendiri.
Next.js 16 (App Router, JavaScript), Tailwind CSS v4, ikon `lucide-react`.

## Menjalankan

```bash
npx create-next-app@latest pokemon-team-builder --js --tailwind --app --eslint --no-src-dir --import-alias "@/*" --use-npm
cd pokemon-team-builder
npm install lucide-react
npm run dev      # http://localhost:3000
npm test         # unit test validasi + store (node:test)
npm run build    # build produksi
```

## Struktur

```
app/
  page.jsx                hero + CTA
  layout.jsx              header sticky + kontainer
  loading.jsx  error.jsx  not-found.jsx
  pokedex/page.jsx        Server Component: 24 Pokémon
  pokedex/[id]/page.jsx   Server Component: detail + notFound()
  pokedex/loading.jsx     skeleton shimmer
  pokedex/error.jsx       kartu error + Coba Lagi
  team/page.jsx           Client Component: CRUD tim
  api/team/route.js       GET, POST
  api/team/[id]/route.js  PATCH, DELETE
components/               PokemonCard, TypeBadge, RoleBadge, StatBar, ErrorState, team/*
lib/
  pokeapi.js              fetch PokeAPI + helper id/artwork/format
  typeColors.js           peta warna 18 tipe
  roles.js                daftar role valid + warna badge
  teamValidation.js       validator body POST/PATCH
  teamStore.js            store in-memory (reset saat server restart)
  teamApi.js              client fetch untuk /api/team
  apiResponse.js          helper JSON error + parsing body
```

## Alur data

| Lapisan | Jalan di | Sumber data | Tugas |
|---|---|---|---|
| **Server Component** (`/pokedex`, `/pokedex/[id]`) | server, per request | PokeAPI (`cache: 'no-store'`) | `await fetch` → render HTML. Gagal → `error.js`. 404 → `notFound()` |
| **Route Handler** (`/api/team`) | server | `lib/teamStore.js` | validasi body → ubah array → balas JSON + status |
| **Client Component** (`/team`) | browser | `/api/team` lewat `lib/teamApi.js` | `useEffect` GET → state; mutasi menunggu server lalu pakai respons server sebagai state baru |

- Pokédex tidak pernah lewat API kita: server langsung bicara ke PokeAPI, browser cuma terima HTML.
- Tim tidak pernah menyentuh PokeAPI: browser bicara ke Route Handler, Route Handler bicara ke store.
- Jembatan keduanya hanya URL: `Tambah ke Tim` → `/team?addId=25&addName=pikachu` → form terisi otomatis.
- `teamStore` disimpan di `globalThis` karena di mode dev tiap route handler bisa dibundel terpisah; array biasa akan membuat `/api/team` dan `/api/team/[id]` melihat data berbeda.

## Uji Postman

Base URL: `http://localhost:3000`. Header: `Content-Type: application/json`.

| # | Method | URL | Body | Expected |
|---|---|---|---|---|
| 1 | GET | `/api/team` | – | **200** `[]` atau array tim |
| 2 | POST | `/api/team` | `{"pokemonId":25,"name":"pikachu","nickname":"Volt","role":"speedster","notes":"Lead"}` | **201** objek baru dengan `id`, `createdAt` |
| 3 | POST | `/api/team` | `{"pokemonId":0,"name":"","role":"healer"}` | **400** `{"error":"pokemonId wajib diisi dan harus bilangan bulat lebih dari 0"}` (**kasus error wajib 1**) |
| 4 | POST | `/api/team` | `{"pokemonId":6,"name":"charizard","role":"healer"}` | **400** `{"error":"role harus salah satu dari: attacker, defender, speedster, support, tank"}` |
| 5 | POST | `/api/team` | `not-json` | **400** `{"error":"Body harus JSON yang valid"}` |
| 6 | PATCH | `/api/team/{id dari #2}` | `{"role":"tank","notes":"Switch late"}` | **200** objek terbaru |
| 7 | PATCH | `/api/team/{id dari #2}` | `{"role":"boss"}` | **400** pesan role tidak valid |
| 8 | PATCH | `/api/team/tidak-ada` | `{"role":"tank"}` | **404** `{"error":"Anggota tim dengan id \"tidak-ada\" tidak ditemukan"}` (**kasus error wajib 2**) |
| 9 | DELETE | `/api/team/tidak-ada` | – | **404** pesan tidak ditemukan |
| 10 | DELETE | `/api/team/{id dari #2}` | – | **200** `{"message":"Anggota tim berhasil dihapus","id":"..."}` |

> PATCH memeriksa keberadaan id dulu, baru isi body: anggota yang tidak ada selalu 404, apa pun body-nya.

## Catatan

- Data tim hilang saat server restart (store in-memory, sesuai tugas).
- `/pokedex/99999` merender halaman 404, tetapi status HTTP tetap 200 karena halaman di-stream (Cache Components + `loading.js`): header sudah terkirim sebelum `notFound()` dipanggil.
