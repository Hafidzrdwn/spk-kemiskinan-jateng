# Timbang

Timbang adalah aplikasi web Sistem Pendukung Keputusan (SPK) yang memakai AHP untuk menentukan bobot kriteria dan TOPSIS untuk memeringkat alternatif. Setiap angka hasil bisa diarahkan kursor untuk melihat rumus umumnya, lalu diklik untuk melihat substitusi angkanya.

Studi kasus demo: prioritas penanganan kemiskinan 35 kabupaten/kota di Jawa Tengah tahun 2025 dengan data BPS.

Final Project mata kuliah Sistem Pendukung Keputusan, Kelompok 2.

## Teknologi

React 19, Vite, Tailwind CSS v4, shadcn/ui, TanStack Query, Supabase, KaTeX, Recharts. Tes memakai Vitest dan Playwright.

## Prasyarat

- Node.js 22.12 atau lebih baru
- Akun dan project Supabase

## Setup

1. Pasang dependensi.
   ```
   npm install
   ```
2. Salin `.env.example` menjadi `.env`, lalu isi `VITE_SUPABASE_URL` dan `VITE_SUPABASE_ANON_KEY` dari Supabase Dashboard > Project Settings > API.
3. Buka SQL Editor di Supabase, tempel isi `supabase/schema.sql`, lalu jalankan.
4. Jalankan server lokal.
   ```
   npm run dev
   ```
   Aplikasi terbuka di http://localhost:5173.

## Memuat data preset

1. Buka **Manajemen Session**, klik **Buat session**.
2. Isi nama session, centang **Langsung isi dengan data BPS Jateng 2025**, lalu klik **Simpan**.
3. Session baru otomatis aktif jika sebelumnya belum ada session aktif. Jika sudah ada, klik **Aktifkan** di tabel session atau pilih session lewat menu di kanan atas.

Preset berisi 5 kriteria, 35 alternatif, 175 nilai matriks, dan perbandingan AHP yang konsisten (CR 0,0153).

## Perintah

| Perintah                          | Fungsi                                                  |
| --------------------------------- | ------------------------------------------------------- |
| `npm run dev`                     | Server lokal                                            |
| `npm run build`                   | Build produksi                                          |
| `npm run lint`                    | Pemeriksaan ESLint                                      |
| `npm run format:check`            | Pemeriksaan Prettier (`npm run format` untuk merapikan) |
| `npm test`                        | Tes unit Vitest                                         |
| `npx playwright install chromium` | Memasang browser untuk tes E2E (sekali saja)            |
| `npm run test:e2e`                | Tes E2E Playwright                                      |
| `npm run test:report`             | Screenshot laporan ke aplikasi Vercel                   |

Tes E2E membutuhkan `.env` yang terisi dan schema yang sudah dijalankan. Browser Chromium terbuka dan berjalan perlahan agar setiap langkah terlihat. Screenshot setiap langkah tersimpan di `e2e/screenshots/<nama-tes>/`. Session uji berawalan `E2E ` dihapus otomatis sebelum dan sesudah tes.

## Deploy ke Vercel

Aplikasi dideploy sebagai SPA. `vercel.json` mengarahkan semua path ke `index.html`, jadi membuka atau me-refresh halaman seperti `/topsis` tidak menghasilkan 404.

1. Pastikan build lokal berhasil dengan `npm run build`, lalu cek hasilnya dengan `npm run preview` dan buka langsung http://localhost:4173/topsis.
2. Push repo ke GitHub. File `.env` tidak ikut ter-push karena sudah ada di `.gitignore`.
3. Di Vercel, klik **Add New > Project**, lalu import repo GitHub tersebut.
4. Atur project:
   - Framework Preset: **Vite**
   - Build Command: `npm run build`
   - Output Directory: `dist`
   - Node.js Version (di Settings > Build and Deployment): 22.x
5. Buka **Environment Variables**, tambahkan `VITE_SUPABASE_URL` dan `VITE_SUPABASE_ANON_KEY` dengan nilai yang sama seperti `.env` lokal.
6. Klik **Deploy**. Setelah selesai, buka URL yang diberikan Vercel lalu jalankan skrip demo di bawah. Hasilnya harus sama dengan lokal (Peringkat 1 Kab. Brebes, CR 0,0153).

Variabel `VITE_*` dibaca saat build, bukan saat aplikasi berjalan. Jika nilainya diubah di Vercel, jalankan **Redeploy** agar perubahan terpakai.

## Skrip demo (sekitar 8 menit)

1. **Manajemen Session**: buat `Demo Final` dengan centang data BPS Jateng 2025, lalu aktifkan (otomatis jika belum ada session aktif).
2. **Dashboard**: progres 6 tahap selesai, Peringkat 1 Kab. Brebes, bobot kriteria.
3. **Kriteria dan Alternatif**: 5 kriteria (4 benefit, 1 cost) dan 35 alternatif.
4. **Matriks Penilaian**: `175 / 175 sel terisi`, tunjukkan ekspor CSV.
5. **Perhitungan AHP**: Langkah 1 sampai 5, arti penilaian, arahkan kursor lalu klik bobot C3 dan CR (0,0153, konsisten).
6. **Perhitungan TOPSIS**: Langkah 1 sampai 7, klik rᵢⱼ, yᵢⱼ, D+, dan V Kab. Brebes.
7. **Hasil Ranking**: 5 teratas, 3 terbawah, dan grafik.
8. **Gating**: ubah satu pasangan AHP menjadi tidak konsisten sehingga TOPSIS terkunci, lalu kembalikan sehingga terbuka lagi.
9. **Istilah** (opsional): cari "D+".

## Struktur singkat

```
src/lib/calc/    perhitungan AHP dan TOPSIS (fungsi murni)
src/api/         akses Supabase
src/hooks/       hooks data dan status alur
src/pages/       halaman aplikasi
supabase/        schema database
tests/unit/      tes Vitest
e2e/             tes Playwright
docs/            tech spec, design system, dan spec per modul
```
