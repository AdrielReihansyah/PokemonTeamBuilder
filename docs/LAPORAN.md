# Laporan Tugas: Pokémon Team Builder

| | |
|---|---|
| Nama | |
| NIM | |
| Kelas | |
| Tanggal | |
| Repo / link | |

## 1. Ringkasan

Aplikasi Next.js 16 (App Router, JavaScript) dengan tiga bagian: Pokédex (Server Component, PokeAPI), CRUD tim (Route Handler + store in-memory), dan halaman Tim Saya (Client Component).

## 2. Bagian A: Server Component

### 2.1 Pokédex `/pokedex`
![Grid Pokédex](screenshots/01-pokedex-grid.png)

### 2.2 Hover kartu
![Hover kartu](screenshots/02-pokedex-hover.png)

### 2.3 Detail `/pokedex/25`
![Detail Pokémon](screenshots/03-pokedex-detail.png)

### 2.4 Loading skeleton
![Skeleton](screenshots/04-loading-skeleton.png)

### 2.5 Error + Coba Lagi (matikan internet lalu buka `/pokedex`)
![Error state](screenshots/05-error-state.png)

### 2.6 Not found `/pokedex/99999`
![404](screenshots/06-not-found.png)

## 3. Bagian B: Route Handler (Postman)

| # | Request | Status didapat | Screenshot |
|---|---|---|---|
| 1 | GET `/api/team` | | ![](screenshots/postman-01-get.png) |
| 2 | POST `/api/team` valid | | ![](screenshots/postman-02-post-201.png) |
| 3 | POST `/api/team` pokemonId 0 (wajib) | | ![](screenshots/postman-03-post-400.png) |
| 4 | POST `/api/team` role invalid | | ![](screenshots/postman-04-post-role-400.png) |
| 5 | PATCH `/api/team/{id}` valid | | ![](screenshots/postman-05-patch-200.png) |
| 6 | PATCH `/api/team/{id}` role invalid | | ![](screenshots/postman-06-patch-400.png) |
| 7 | PATCH `/api/team/tidak-ada` (wajib) | | ![](screenshots/postman-07-patch-404.png) |
| 8 | DELETE `/api/team/tidak-ada` | | ![](screenshots/postman-08-delete-404.png) |
| 9 | DELETE `/api/team/{id}` | | ![](screenshots/postman-09-delete-200.png) |

## 4. Bagian C: Client Component `/team`

### 4.1 Empty state
![Tim kosong](screenshots/07-team-empty.png)

### 4.2 Form terisi otomatis dari tombol Tambah ke Tim
![Prefill](screenshots/08-team-prefill.png)

### 4.3 Anggota tampil + toast sukses
![Anggota](screenshots/09-team-members.png)

### 4.4 Toast merah dari validasi API (400)
![Toast error](screenshots/10-team-error-toast.png)

### 4.5 Ubah role (PATCH) dan hapus (DELETE + konfirmasi)
![Ubah role](screenshots/11-team-role-change.png)
![Konfirmasi hapus](screenshots/12-team-delete-confirm.png)

## 5. Bagian D: UI/UX

### 5.1 Beranda desktop
![Hero](screenshots/13-home-desktop.png)

### 5.2 Responsif mobile
![Mobile](screenshots/14-mobile.png)

### 5.3 Console browser bersih
![Console](screenshots/15-console-clean.png)

## 6. Alur data

Tulis dengan kata-kata sendiri (lihat bagian Alur data di README).

## 7. Kendala dan solusi

| Kendala | Solusi |
|---|---|
| | |

## 8. Kesimpulan

