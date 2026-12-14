# 14 · E2E Playwright, QA, dan README
Status: selesai
Rujukan: tech spec bagian 0 (D12), 14.6, 15, Lampiran B. DESIGN.md 9. CLAUDE.md bagian Tes.

## 1. Tujuan
Alur demo dan aturan gating terbukti lewat browser yang berjalan sendiri langkah demi langkah, ditambah pemeriksaan akhir dan README.

## 2. Ruang lingkup
Masuk: `e2e/helpers.js`, `e2e/flow.spec.js`, `e2e/gating.spec.js`, QA menyeluruh, `README.md`.
Tidak masuk: tes visual/snapshot pembanding, tes lintas browser selain Chromium, CI.

## 3. File yang dibuat atau diubah
`e2e/helpers.js`, `e2e/flow.spec.js`, `e2e/gating.spec.js`, `README.md`, perbaikan kecil hasil QA.

## 4. Kontrak data dan fungsi
- `playwright.config.js` sudah ada (Prompt 1). Jendela Chromium dibuka maksimal dengan `viewport: null`, slowMo 1000 ms, timeout per tes 300 detik.
- `snap(page, testName, label)` → simpan screenshot full page ke `e2e/screenshots/<testName>/<NN>-<label>.png`, `NN` dua digit bertambah otomatis per `testName`. Setelah menyimpan, berhenti 2 detik agar langkah terlihat.
- `cleanupE2eSessions()` → hapus semua session bernama berawalan `E2E ` lewat supabase-js memakai `process.env.VITE_SUPABASE_URL` dan `VITE_SUPABASE_ANON_KEY` (dimuat `dotenv`). Dipanggil `beforeAll` dan `afterAll`.
- Locator berbasis role, label, atau teks. `data-testid` hanya: `ahp-cr`, `matrix-progress`, `cell-<kodeAlt>-<kodeKrit>`, `rank-row-<peringkat>`.

## 5. Perilaku dan aturan

### 5.1 `flow.spec.js` (screenshot setiap langkah)
1. Hapus session aktif di `localStorage`, buka Dashboard → `EmptyState` tanpa session.
2. Manajemen Session → buat `E2E Demo <timestamp>` dengan centang preset (tetap di Manajemen Session, session langsung aktif karena sebelumnya kosong).
3. Buka Dashboard lewat sidebar: Peringkat 1 "Kab. Brebes".
4. Kriteria: 5 baris, C5 berbadge Cost.
5. Alternatif: 10 baris di halaman 1 dari total 35 (pagination), cari "Pekalongan" tersisa 2.
6. Matriks: `matrix-progress` "175 / 175 sel terisi".
7. AHP: `ahp-cr` "0,0153", status Konsisten, klik bobot C3 → modal berisi "0,4162".
8. TOPSIS Langkah 7: V Brebes "0,9787", hover menampilkan tooltip rumus, klik membuka modal.
9. Ranking: `rank-row-1` Kab. Brebes, `rank-row-35` Kota Salatiga "0,0743".

### 5.2 `gating.spec.js` (screenshot setiap langkah)
1. Buat session kosong `E2E Gating <timestamp>`.
2. Matriks Penilaian dan Perhitungan TOPSIS terkunci.
3. Tambah 3 kriteria dan 2 alternatif lewat baris input (tombol Tambah kriteria/alternatif).
4. Isi 6 sel lewat edit langsung.
5. Simpan AHP semua `1` → TOPSIS terbuka.
6. Ubah AHP menjadi siklik (`9`, `1/9`, `9`) → TOPSIS terkunci dengan pesan CR.
7. Kembalikan semua `1` → TOPSIS terbuka lagi.

### 5.3 QA menyeluruh
- Tidak ada fitur out of scope, kode mati, `console.log`, TODO, atau komentar yang tidak perlu.
- Tidak ada `—` dan titik koma penghubung di teks UI (`src/**/*.jsx`, `src/lib/*.js`).
- Semua angka berformat Indonesia. Tidak ada warna hex di luar `src/index.css`.
- Tidak ada `tailwind.config.js` dan `postcss.config.js`.
- Tes gagal → perbaiki kode aplikasi. Tes bertentangan dengan spec → laporkan dan tanyakan.

### 5.4 README.md
Deskripsi singkat, prasyarat (Node ≥ 22.12, akun Supabase), setup (`npm install`, salin `.env.example` ke `.env`, jalankan `supabase/schema.sql` di SQL Editor, `npm run dev`), perintah tes (`npm test`, `npx playwright install chromium`, `npm run test:e2e`), cara memuat preset, skrip demo (tech spec 15). Bahasa Indonesia, tanpa `—` dan titik koma penghubung.

## 6. UI
Tidak ada UI baru.

## 7. Teks UI
Tes memakai teks persis dari spec 03 sampai 13 dan Lampiran B.

## 8. Acceptance criteria
- AC-14-1 · Diberikan `.env` terisi dan schema sudah dijalankan, Ketika `npm run test:e2e`, Maka `flow.spec.js` dan `gating.spec.js` lulus di Chromium headed dengan slowMo 1000.
- AC-14-2 · Diberikan tes selesai, Ketika folder `e2e/screenshots/` dibuka, Maka ada screenshot setiap langkah per tes dengan nomor urut.
- AC-14-3 · Diberikan tes selesai (lulus atau gagal), Ketika database dicek, Maka tidak tersisa session berawalan `E2E `.
- AC-14-4 · Diberikan seluruh repo, Ketika `npm run lint && npm run format:check && npm run build && npm test` dijalankan, Maka semuanya lulus.
- AC-14-5 · Diberikan checklist 5.3, Ketika QA selesai, Maka tidak ada temuan tersisa.
- AC-14-6 · Diberikan README, Ketika diikuti dari repo bersih, Maka aplikasi bisa dijalankan dan preset bisa dimuat.

## 9. Tes
AC-14-1 sampai 14-3: `npm run test:e2e`. AC-14-4: perintah verifikasi standar. AC-14-5, 14-6: manual dan grep.

## 10. Pertanyaan terbuka
Tidak ada. Pertanyaan draft dijawab dengan usulannya (lihat Riwayat).

## Riwayat perubahan
- 2026-12-14 · Draft awal (Prompt 2).
- 2026-12-14 · Prompt 16: Dashboard kosong dicapai dengan menghapus `timbang.activeSessionId` dari `localStorage`. Langkah 2 dan 3 `flow.spec.js` serta langkah 3 `gating.spec.js` diselaraskan dengan tech spec 14.6 (tetap di Manajemen Session lalu buka Dashboard lewat sidebar, tambah data lewat baris input, bukan dialog). `helpers.js` juga berisi `createSession` dan `e2eName` agar kedua tes tidak menduplikasi langkah membuat session. QA: atribut `data-testid` di luar empat id yang diizinkan dihapus dari Dashboard dan Istilah. ESLint memakai globals Node untuk `e2e/` dan `playwright.config.js`.
- 2026-12-14 · Revisi setelah uji pertama (permintaan pengguna): tampilan terpotong karena viewport 1440×900 lebih besar dari layar laptop, jadi diganti `viewport: null` dengan `--start-maximized`. Uji terlalu cepat untuk diikuti, jadi slowMo dinaikkan dari 400 ke 1000 ms, `snap` berhenti 2 detik setelah tiap screenshot, dan timeout per tes dinaikkan ke 300 detik.
- 2026-12-15 · Langkah 5 `flow.spec.js` disesuaikan dengan pagination Alternatif (spec 06 AC-06-14): memeriksa 10 baris dan teks "Menampilkan 1 sampai 10 dari 35".
- 2026-12-15 · `gating.spec.js` mengharapkan CR `0` (bukan `0,0000`) untuk matriks AHP semua 1, mengikuti aturan format baru di spec 02.
- 2026-12-15 · Tambah `e2e/report.spec.js` (permintaan pengguna) untuk screenshot laporan akhir. Dijalankan terpisah lewat `npm run test:report` (`playwright.report.config.js`) ke aplikasi Vercel, headless, viewport 1440×900 dengan skala 2. Membuat session `simulasi_uas` dari tiga CSV di `berkas/data`, mengisi 10 skala AHP, menguji CR tidak konsisten (C1 dibanding C2 = 9) lalu mengembalikannya, dan menyimpan session tersebut. `playwright.config.js` mengabaikan berkas ini agar `npm run test:e2e` tidak berubah.
