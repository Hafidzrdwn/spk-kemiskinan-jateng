# 02 · Step-by-Step Prompts untuk Claude Code
## Timbang (React + Vite + Supabase) · Kelompok 2 SPK

---

## Cara pakai

**Persiapan sekali di awal (manual)**
1. Struktur folder proyek `fp-spk/`:
   ```
   berkas/      Excel v3, laporan, paper, ketentuan FP (read-only)
   docs/        01_TECH_SPEC_PRD.md, 02_STEP_BY_STEP_PROMPTS.md, DESIGN.md, data/bps_jateng_2025.json
   CLAUDE.md    di root, dibaca otomatis oleh Claude Code
   (scaffold Vite React JavaScript di root)
   ```
2. Scaffold Vite dibuat dengan template **react** (JavaScript, bukan `react-ts`). Node.js 20 ke atas.
3. Buat project di Supabase (gratis). Simpan **Project URL** dan **anon/publishable key** (Project Settings > API). Dipakai mulai Prompt 3.
4. Jalankan `claude` di root proyek. `CLAUDE.md` otomatis menjadi aturan kerja, jadi tidak perlu menempel blok aturan.

**Selama pengerjaan**
- Tempel prompt **satu per satu, berurutan**. Jangan lanjut sebelum verifikasi lulus dan kamu sudah commit.
- Setiap prompt diakhiri ringkasan + satu baris commit message. **Commit, add, dan push dilakukan manual olehmu.**
- **Prompt 2** menghasilkan spec semua modul. Review dulu sebelum lanjut (lihat Gerbang Review).
- Untuk prompt yang besar, boleh minta Claude Code menyusun rencana dulu (plan mode) sebelum menulis kode.
- Jika menemukan bug atau ingin mengubah perilaku di tengah jalan, pakai **Prompt Revisi** di bagian akhir dokumen ini (spec diubah dulu, baru kode).

Format setiap prompt: **Rujukan → Tujuan → Tugas → File → Acceptance → Verifikasi → Commit**.

Perintah verifikasi standar (dipakai mulai Prompt 4):
```
npm run lint && npm run format:check && npm run build && npm test
```

---

## Prompt 0 · Orientasi (tanpa kode)

````text
Baca CLAUDE.md, docs/01_TECH_SPEC_PRD.md, dan docs/DESIGN.md secara utuh. Baca docs/02_STEP_BY_STEP_PROMPTS.md sekilas untuk memahami urutan kerja.

JANGAN menulis atau mengubah file apa pun.

Lakukan:
1. Ringkas pemahamanmu maksimal 15 poin: tujuan aplikasi, stack, alur halaman, aturan gating, apa yang di luar ruang lingkup, alur SDD, aturan tes, aturan commit.
2. Periksa kondisi repo: versi react, react-dom, vite di package.json, apakah template JavaScript (bukan TypeScript), isi folder docs/ dan berkas/ (hanya daftar nama file).
3. Tulis daftar pertanyaan jika ada yang ambigu, bertentangan, atau belum jelas. Jika tidak ada, tulis "Tidak ada pertanyaan".

Tunggu jawabanku sebelum Prompt 1.
````

---

## Prompt 1 · Bootstrap tooling

````text
Rujukan: docs/01_TECH_SPEC_PRD.md bagian 0 (D1, D12, D15), 2, 3, 4.

TUJUAN: Proyek siap dikembangkan: Tailwind v4 CSS-first, alias @, shadcn/ui (JSX), library inti, Prettier, Vitest, dan Playwright terpasang. Belum ada fitur.

TUGAS:
1. Bersihkan boilerplate scaffold: hapus src/App.css, src/assets/react.svg, public/vite.svg. App.jsx cukup menampilkan satu judul "Timbang" dengan kelas Tailwind.
2. Pasang Tailwind v4: tailwindcss dan @tailwindcss/vite. src/index.css sementara berisi @import "tailwindcss"; saja. DILARANG membuat tailwind.config.js dan postcss.config.js.
3. Tulis vite.config.js (spec 4.2, termasuk blok test untuk Vitest) dan jsconfig.json (spec 4.3).
4. Pasang dependensi runtime: react-router @supabase/supabase-js @tanstack/react-query katex papaparse @fontsource-variable/plus-jakarta-sans tw-animate-css clsx tailwind-merge class-variance-authority lucide-react.
   Dev: vitest @playwright/test dotenv prettier.
5. Inisialisasi shadcn/ui untuk JavaScript: components.json harus sama dengan spec 4.4 (tsx false, tailwind.config kosong, css src/index.css). Tambahkan komponen: button input label textarea select checkbox radio-group card table tabs dialog alert-dialog alert badge tooltip separator sidebar chart sonner skeleton progress. Pastikan src/lib/utils.js (fungsi cn) ada. Jika CLI meminta pilihan peer dependency React 19, pilih opsi yang direkomendasikan CLI. Periksa diff src/index.css, pertahankan Tailwind v4 CSS-first. Token desain diterapkan di Prompt 5, bukan sekarang.
6. Prettier: .prettierrc dan .prettierignore (spec 4.6). Tambahkan script package.json sesuai spec 4.6. Pastikan ESLint mengabaikan dist, docs, berkas, src/components/ui.
7. Playwright: jalankan npx playwright install chromium. Tulis playwright.config.js sesuai spec 14.6 (belum ada file tes).
8. Buat .env.example (spec 4.1), tambahkan entri .gitignore (spec 4.8), buat vercel.json (spec 4.7).
9. Salin dataset APA ADANYA: cp docs/data/bps_jateng_2025.json src/data/bps_jateng_2025.json. Jangan mengetik ulang atau mengubah isinya.

FILE: package.json, vite.config.js, jsconfig.json, components.json, src/index.css, src/App.jsx, src/main.jsx, src/lib/utils.js, src/components/ui/*, .prettierrc, .prettierignore, eslint.config.js, playwright.config.js, .env.example, .gitignore, vercel.json, src/data/bps_jateng_2025.json.

ACCEPTANCE:
- npm run build sukses. Halaman dev menampilkan "Timbang" ber-style Tailwind.
- Tidak ada tailwind.config.js maupun postcss.config.js.
- src/components/ui berisi komponen yang diminta dalam format .jsx.
- src/data/bps_jateng_2025.json identik dengan docs/data/bps_jateng_2025.json (cek dengan diff).

VERIFIKASI: npm run lint && npm run format:check && npm run build && diff docs/data/bps_jateng_2025.json src/data/bps_jateng_2025.json && ls tailwind.config.js postcss.config.js (harus "No such file")

COMMIT contoh: chore: set up Vite React tooling with Tailwind v4, shadcn, and test runners
````

---

## Prompt 2 · SDD: tulis spec semua modul (tanpa kode)

````text
Rujukan: seluruh docs/01_TECH_SPEC_PRD.md dan docs/DESIGN.md.

TUJUAN: Menulis spec per modul di docs/specs/ sebagai kontrak implementasi. Prompt berikutnya hanya boleh mengimplementasikan apa yang ada di spec.

ATURAN:
- Spec diturunkan dari tech spec dan DESIGN.md. JANGAN menambah fitur, halaman, field, atau library baru. Jika tech spec diam soal sesuatu yang perlu diputuskan, tulis di bagian "Pertanyaan terbuka", jangan putuskan sendiri.
- Bahasa Indonesia. Ringkas dan spesifik (target 60 sampai 150 baris per file). Tidak menyalin ulang tech spec panjang lebar, cukup rujuk nomor bagiannya lalu tulis detail yang menjadi kontrak.
- Acceptance criteria diberi nomor (AC-<nomor spec>-<urut>) dengan format: Diberikan ... Ketika ... Maka ...
- Teks UI di spec mengikuti aturan DESIGN.md bagian 9 (tanpa tanda pisah panjang dan titik koma penghubung).

TUGAS:
1. Buat file berikut, masing-masing memakai TEMPLATE di bawah:
   00-index.md                 daftar spec, prompt implementasinya, status
   01-data-layer.md            schema Supabase, src/api/*, hooks, pesan error (Prompt 3)
   02-calc-engine.md           ahp.js, topsis.js, judgement.js, format.js, workflow.js + tes unit (Prompt 4)
   03-design-layout.md         token, komponen bersama, shell, sidebar, topbar, rute (Prompt 5)
   04-gating.md                useWorkflow, StageGate, LockedPanel, menu terkunci (Prompt 6)
   05-sessions-preset.md       Manajemen Session dan preset BPS (Prompt 7)
   06-criteria-alternatives.md Kriteria dan Alternatif (Prompt 8)
   07-assessment-matrix.md     Matriks Penilaian, edit langsung di sel (Prompt 9)
   08-csv.md                   template, ekspor, impor, pratinjau + tes unit (Prompt 10)
   09-formula-detail-ahp.md    glosarium data, KaTeX, tooltip hover, modal klik, halaman AHP (Prompt 11)
   10-topsis.md                halaman TOPSIS Langkah 1 sampai 7 (Prompt 12)
   11-ranking.md               Hasil Ranking (Prompt 13)
   12-dashboard.md             Dashboard (Prompt 14)
   13-glossary-page.md         halaman Istilah, non-MVP (Prompt 15)
   14-e2e-qa.md                Playwright flow dan gating, QA, README (Prompt 16)
   15-deploy.md                deploy Vercel (Prompt 17)
2. 00-index.md berisi tabel: No, File, Modul, Prompt, Status (semua "draft").
3. Setelah selesai, tampilkan ringkasan: jumlah AC per spec dan seluruh "Pertanyaan terbuka" dalam satu daftar.

TEMPLATE setiap spec:
# NN · Nama Modul
Status: draft
Rujukan: tech spec bagian ..., DESIGN.md bagian ...
## 1. Tujuan
## 2. Ruang lingkup (masuk / tidak masuk)
## 3. File yang dibuat atau diubah
## 4. Kontrak data dan fungsi (nama, input, output, error)
## 5. Perilaku dan aturan
## 6. UI (struktur, komponen DESIGN.md yang dipakai, state: memuat, kosong, error, terkunci, sukses)
## 7. Teks UI
## 8. Acceptance criteria
## 9. Tes (tes unit atau langkah E2E mana yang menutup AC mana)
## 10. Pertanyaan terbuka
## Riwayat perubahan

JANGAN menulis kode aplikasi. Berhenti setelah spec selesai dan tunggu review dariku.

COMMIT contoh: docs: add module specs for spec-driven development
````

### Gerbang Review (manual, setelah Prompt 2)
1. Baca `docs/specs/*.md`, terutama bagian Acceptance criteria, Teks UI, dan Pertanyaan terbuka.
2. Kirim revisi ke Claude Code dengan Prompt 2b. Ulangi sampai puas.
3. Setelah puas, kirim Prompt 2c. Baru lanjut ke Prompt 3.

````text
Prompt 2b · Revisi spec
Revisi spec berikut sesuai catatanku. Ubah hanya bagian yang disebut, catat di "Riwayat perubahan", jawab "Pertanyaan terbuka" yang sudah kujawab, lalu tampilkan ringkasan perubahan. Jangan menulis kode.
Catatan:
- <nomor spec>: <catatan>
````

````text
Prompt 2c · Setujui spec
Ubah status semua spec di docs/specs/ dan di 00-index.md menjadi "disetujui". Jangan mengubah isi lainnya.
COMMIT contoh: docs: approve module specs
````

---

## Prompt 3 · Supabase dan lapisan data

````text
Rujukan: docs/specs/01-data-layer.md (wajib), tech spec bagian 0 (D2, D3, D6, D9), 5, 6.2, 8.

TUJUAN: Database Supabase siap dan seluruh akses data tersedia lewat src/api dan hooks.

TUGAS:
1. Tulis supabase/schema.sql PERSIS seperti tech spec 5.2.
2. src/lib/supabase.js (spec 8.1). Jika env kosong, lempar error yang jelas saat aplikasi dimulai.
3. src/api/errors.js, sessions.js, bundle.js, criteria.js, alternatives.js, assessments.js, comparisons.js, preset.js sesuai tech spec 8.2 dan 6.2. Satu fungsi satu aksi.
4. Hooks: useActiveSession (ActiveSessionProvider + hook, localStorage key timbang.activeSessionId), useSessions, useSessionBundle (spec 8.3). useWorkflow dibuat di Prompt 6.
5. src/main.jsx: QueryClientProvider, BrowserRouter, ActiveSessionProvider, dan Toaster (sonner).

FILE: supabase/schema.sql, src/lib/supabase.js, src/api/*, src/hooks/{useActiveSession.jsx,useSessions.js,useSessionBundle.js}, src/main.jsx.

LANGKAH MANUAL UNTUKKU (tulis ulang di ringkasan akhir):
- Isi .env dari .env.example dengan URL dan key Supabase.
- Buka Supabase Dashboard > SQL Editor, tempel isi supabase/schema.sql, jalankan.
- Cek Table Editor: 5 tabel ada dan RLS aktif.

ACCEPTANCE:
- Semua AC di spec 01 terpenuhi secara kode.
- Tidak ada pemanggilan supabase di luar src/api.

VERIFIKASI: npm run lint && npm run format:check && npm run build
Setelah lulus, ubah status spec 01 menjadi "selesai" di 00-index.md.

COMMIT contoh: feat: add Supabase schema and data access layer
````

---

## Prompt 4 · Mesin hitung dan tes unit

````text
Rujukan: docs/specs/02-calc-engine.md (wajib), tech spec bagian 7 dan 14.1 sampai 14.5.

TUJUAN: Fungsi murni AHP, TOPSIS, arti penilaian, format angka, dan status alur, terbukti cocok dengan benchmark Excel v3.

TUGAS:
1. src/lib/calc/ahp.js dan src/lib/calc/topsis.js mengikuti implementasi rujukan tech spec 7.2 dan 7.3 (nama ekspor dan bentuk keluaran sama persis). Boleh dirapikan menjadi fungsi kecil yang reusable.
2. src/lib/judgement.js (7.4), src/lib/format.js (7.5), src/lib/workflow.js (7.6).
3. Tes unit: tests/unit/ahp.test.js, topsis.test.js, format.test.js, workflow.test.js sesuai tech spec 14.5. Benchmark dibaca dari src/data/bps_jateng_2025.json. Pakai toleransi persis seperti di tech spec (1e-6 untuk AHP dan referensi kecil, 5e-5 untuk V BPS).
4. Jika ada tes yang gagal, perbaiki kode di src/lib, BUKAN tes atau angkanya.

FILE: src/lib/calc/{ahp,topsis}.js, src/lib/{judgement,format,workflow}.js, tests/unit/{ahp,topsis,format,workflow}.test.js.

ACCEPTANCE:
- CR = 0,015251 (konsisten). V Brebes 0,978657, V Kota Salatiga 0,074303. Referensi kecil: peringkat A1=3, A2=4, A3=2, A4=1.
- fmt(0.978657) = "0,9787", fmtRaw(709785) = "709.785", parseInputNumber("709.785") menghasilkan error.

VERIFIKASI: npm run lint && npm run format:check && npm run build && npm test
Setelah lulus, ubah status spec 02 menjadi "selesai".

COMMIT contoh: feat: add AHP and TOPSIS calculation engine with unit tests
````

---

## Prompt 5 · Design system, layout, dan rute

````text
Rujukan: docs/specs/03-design-layout.md (wajib), docs/DESIGN.md (seluruhnya), tech spec bagian 10, 12.1.

TUJUAN: Tampilan dasar aplikasi sesuai referensi: token desain, komponen bersama, shell, sidebar, topbar, dan semua rute dengan halaman placeholder.

TUGAS:
1. src/index.css: token warna, font, radius, bayangan, utilitas bg-hatch, dan pemetaan variabel shadcn (DESIGN.md bagian 2, 3, 4, 7.1).
2. Sesuaikan gaya komponen shadcn yang perlu (button: varian default, outline, ghost, destructive, icon-circle, sm. tabs segmented. tooltip. dialog. input/select) sesuai DESIGN.md bagian 6. Ubah hanya styling.
3. Komponen bersama di src/components/common: PageHeader, SectionCard, StatCard (termasuk varian hero), StatusPill, EmptyState, ConfirmDialog, SearchInput, StepHeader. Satu komponen, variasi lewat prop.
4. Layout di src/components/layout: AppLayout (canvas, shell, sidebar, main, footer), AppSidebar (3 grup menu, indikator aktif, mode collapsed dengan tooltip, off-canvas di bawah 1024px), Topbar (tombol collapse, breadcrumb, chip session aktif), SessionCard (kartu gelap di bawah sidebar).
5. App.jsx: semua rute tech spec 10 dengan halaman placeholder (PageHeader + EmptyState). Judul tab browser "<Judul> | Timbang" lewat hook kecil.

FILE: src/index.css, src/components/ui/* (styling saja), src/components/common/*, src/components/layout/*, src/App.jsx, src/pages/*Page.jsx (placeholder), src/hooks/useDocumentTitle.js.

ACCEPTANCE (cek manual di browser):
- Tampilan shell, sidebar, kartu, dan tombol sesuai DESIGN.md dan referensi.
- Sidebar bisa collapse. Saat collapsed hanya ikon dengan tooltip. Item aktif berwarna hijau dengan batang indikator.
- Tidak ada warna hex langsung di komponen (hanya di index.css).

VERIFIKASI: npm run lint && npm run format:check && npm run build && npm test
Setelah lulus, ubah status spec 03 menjadi "selesai".

COMMIT contoh: feat: add design tokens, shared components, and app layout
````

---

## Prompt 6 · Status alur dan gating

````text
Rujukan: docs/specs/04-gating.md (wajib), tech spec bagian 8.3 (useWorkflow), 9, Lampiran B.

TUJUAN: Semua halaman ber-stage terkunci atau terbuka sesuai aturan, dengan pesan dan tombol yang jelas.

TUGAS:
1. src/hooks/useWorkflow.js (tech spec 8.3) memakai fungsi murni dari src/lib.
2. src/components/gate/StageGate.jsx (skeleton saat memuat, LockedPanel jika ada blocker) dan LockedPanel.jsx (DESIGN.md 6.11, teks Lampiran B).
3. Bungkus halaman sesuai peta stage (tech spec 9.1). Sidebar menampilkan menu terkunci (redup + ikon gembok, tetap bisa diklik).

FILE: src/hooks/useWorkflow.js, src/components/gate/*, src/components/layout/AppSidebar.jsx, src/pages/*.

ACCEPTANCE:
- Tanpa session aktif: Kriteria sampai Hasil Ranking terkunci, LockedPanel menampilkan tombol ke Manajemen Session.
- Semua AC spec 04 terpenuhi.

VERIFIKASI: npm run lint && npm run format:check && npm run build && npm test
Setelah lulus, ubah status spec 04 menjadi "selesai".

COMMIT contoh: feat: add workflow status and stage gating
````

---

## Prompt 7 · Manajemen Session dan preset BPS

````text
Rujukan: docs/specs/05-sessions-preset.md (wajib), tech spec bagian 6, 12.3, Lampiran B. DESIGN.md bagian 6.

TUJUAN: Membuat, mengubah, menghapus, dan mengaktifkan session, serta memuat data BPS Jateng 2025 ke session kosong.

TUGAS:
1. SessionsPage sesuai tech spec 12.3: tabel, dialog buat/ubah, konfirmasi hapus, tombol aktifkan, tombol dan checkbox preset.
2. Mutasi lewat useMutation + invalidate query terkait + toast. Session baru otomatis aktif lalu diarahkan ke Dashboard.
3. Preset memakai loadPreset dengan dataset src/data/bps_jateng_2025.json.

FILE: src/pages/SessionsPage.jsx (dan komponen khusus halaman di src/pages/sessions/ bila perlu).

ACCEPTANCE (cek manual):
- Session baru dengan centang preset menghasilkan 5 kriteria, 35 alternatif, dan matriks penuh. Kartu Session Aktif di sidebar ikut berubah.
- Tombol preset hanya muncul pada session kosong. Menghapus session aktif mengosongkan session aktif.

VERIFIKASI: npm run lint && npm run format:check && npm run build && npm test
Setelah lulus, ubah status spec 05 menjadi "selesai".

COMMIT contoh: feat: add session management with BPS preset
````

---

## Prompt 8 · Kriteria dan Alternatif

````text
Rujukan: docs/specs/06-criteria-alternatives.md (wajib), tech spec bagian 9.4, 12.4, 12.5, Lampiran B.

TUJUAN: CRUD kriteria (3 sampai 10, benefit/cost) dan alternatif (dengan pencarian) pada session aktif.

TUGAS:
1. CriteriaPage dan AlternativesPage sesuai tech spec 12.4 dan 12.5. Kode otomatis C{n+1} dan A{n+1}.
2. Pakai ulang komponen bersama (SectionCard, ConfirmDialog, SearchInput, EmptyState). Dialog form masing-masing boleh terpisah karena field-nya berbeda.
3. Pesan error dari database dipetakan lewat src/api/errors.js. Toast setelah hapus kriteria memakai teks Lampiran B.

FILE: src/pages/CriteriaPage.jsx, src/pages/AlternativesPage.jsx, komponen khusus halaman di src/pages/criteria/ dan src/pages/alternatives/ bila perlu.

ACCEPTANCE (cek manual):
- Kode ganda ditolak dengan pesan yang jelas. Tombol tambah kriteria nonaktif pada 10 kriteria.
- Pencarian "Pekalongan" pada data preset menyisakan 2 baris.

VERIFIKASI: npm run lint && npm run format:check && npm run build && npm test
Setelah lulus, ubah status spec 06 menjadi "selesai".

COMMIT contoh: feat: add criteria and alternatives management
````

---

## Prompt 9 · Matriks Penilaian

````text
Rujukan: docs/specs/07-assessment-matrix.md (wajib), tech spec bagian 7.5 (parseInputNumber), 12.6, DESIGN.md 6.7.

TUJUAN: Grid alternatif × kriteria dengan edit langsung di sel dan indikator kelengkapan. Tombol CSV belum ditampilkan (Prompt 10).

TUGAS:
1. AssessmentsPage: progres "{terisi} / {total} sel terisi" + bar, grid dengan kolom pertama sticky, header kriteria (kode, nama, satuan, badge jenis).
2. Komponen sel (src/pages/assessments/MatrixCell.jsx): klik untuk edit, Enter atau blur simpan, Escape batal, kosong menghapus, input koma desimal lewat parseInputNumber, error di bawah sel, state menyimpan.
3. data-testid: matrix-progress dan cell-<kodeAlt>-<kodeKrit>.
4. Tanpa alternatif: EmptyState dengan tombol ke Alternatif.

FILE: src/pages/AssessmentsPage.jsx, src/pages/assessments/*.

ACCEPTANCE (cek manual):
- Data preset menampilkan "175 / 175 sel terisi". Mengubah satu sel langsung tersimpan dan tampil "6,93" untuk input "6,93".
- Input "709.785" menampilkan pesan error Lampiran B dan tidak tersimpan.

VERIFIKASI: npm run lint && npm run format:check && npm run build && npm test
Setelah lulus, ubah status spec 07 menjadi "selesai".

COMMIT contoh: feat: add assessment matrix with inline editing
````

---

## Prompt 10 · CSV (template, ekspor, impor dengan pratinjau)

````text
Rujukan: docs/specs/08-csv.md (wajib), tech spec bagian 11, 14.5 (csv.test.js).

TUJUAN: Pengisian matriks massal lewat CSV yang rapi dibuka di Excel berlocale Indonesia.

TUGAS:
1. src/lib/csv.js berisi fungsi murni: detectDelimiter, parseCsvNumber, parseCsv, buildCsv, slugify (memakai papaparse).
2. tests/unit/csv.test.js sesuai tech spec 14.5.
3. UI di AssessmentsPage: tombol Unduh template, Ekspor CSV, Impor CSV. Dialog impor (file + mode update_only/upsert dengan penjelasan), Dialog Pratinjau (ringkasan, daftar error, 50 baris pertama dengan status Baru/Diperbarui, Terapkan nonaktif bila ada error, Batal).
4. Terapkan: buat alternatif baru lalu upsertCells, invalidate, toast.

FILE: src/lib/csv.js, tests/unit/csv.test.js, src/pages/AssessmentsPage.jsx, src/pages/assessments/*.

ACCEPTANCE:
- Ekspor lalu impor ulang file yang sama tidak mengubah data.
- File ekspor terbuka rapi per kolom di Excel Indonesia (delimiter ;, koma desimal).
- Impor CSV 35×5 ke session kosong (mode upsert) menghasilkan 175 / 175 sel terisi.

VERIFIKASI: npm run lint && npm run format:check && npm run build && npm test
Setelah lulus, ubah status spec 08 menjadi "selesai".

COMMIT contoh: feat: add CSV template, export, and import with preview
````

---

## Prompt 11 · Detail rumus dan halaman Perhitungan AHP

````text
Rujukan: docs/specs/09-formula-detail-ahp.md (wajib), tech spec bagian 7.4, 7.7, 12.7, 13, 14.1, Lampiran A dan B. DESIGN.md 6.8, 6.9.

TUJUAN: Pola tabel bersih + hover untuk rumus ringkas + klik untuk modal lengkap, diterapkan pertama di halaman AHP dengan Langkah 1 sampai 5 seperti Excel v3.

TUGAS:
1. src/lib/glossary.js berisi seluruh data Lampiran A (dipakai tooltip singkatan sekarang dan halaman Istilah nanti).
2. src/components/calc: Latex, InspectProvider, InspectCell (tooltip hover + klik), InspectDialog, TermHeader.
3. src/lib/inspectors.js: buildInspection, texText, pemotongan suku, semua kind ahp.* (tech spec 13). Hasil SELALU dari hasil calc, tidak dihitung ulang.
4. AhpPage sesuai tech spec 12.7: kartu skala Saaty, Langkah 1 (grid input + panel Arti penilaian + tombol Hitung dan simpan + badge Belum disimpan), Langkah 2 sampai 5 dari data tersimpan, StepHeader di tiap langkah, data-testid ahp-cr.

FILE: src/lib/{glossary,inspectors}.js, src/components/calc/*, src/pages/AhpPage.jsx, src/pages/ahp/*.

ACCEPTANCE (data preset):
- CR tampil 0,0153 dengan status "Konsisten (CR ≤ 0,10)". Bobot C3 tampil 0,4162.
- Hover bobot C3 menampilkan rumus umum. Klik membuka modal dengan 5 suku ā dibagi 5 dan hasil presisi penuh.
- Panel arti penilaian menampilkan "C3 (P0) lebih penting daripada C1 (GK) (nilai 5)".
- Mengubah satu Select ke nilai siklik lalu menyimpan menampilkan status tidak konsisten dan Alert.

VERIFIKASI: npm run lint && npm run format:check && npm run build && npm test
Setelah lulus, ubah status spec 09 menjadi "selesai".

COMMIT contoh: feat: add formula inspector and AHP calculation page
````

---

## Prompt 12 · Halaman Perhitungan TOPSIS

````text
Rujukan: docs/specs/10-topsis.md (wajib), tech spec bagian 12.8, 13, 14.2. DESIGN.md 6.5, 6.6.

TUJUAN: Langkah 1 sampai 7 TOPSIS tampil bersih seperti Excel v3 dan setiap angka hasil bisa diinspeksi.

TUGAS:
1. Tambahkan kind topsis.* ke src/lib/inspectors.js (tech spec 13), termasuk nama pemilik nilai A+/A− dan rincian selisih kuadrat di modal D+/D−.
2. TopsisPage dengan Tabs segmented "Langkah 1" sampai "Langkah 7" (tech spec 12.8), StepHeader per langkah, TermHeader untuk singkatan, kolom pertama sticky.

FILE: src/lib/inspectors.js, src/pages/TopsisPage.jsx, src/pages/topsis/*.

ACCEPTANCE (data preset):
- Langkah 7: V Kab. Brebes 0,9787, peringkat 1. Modal V menampilkan hasil presisi penuh yang sama.
- Langkah 5: pemilik nilai A+ C1 adalah Kota Semarang, A+ C5 adalah Kab. Pemalang.
- Modal pembagi C1 memuat bentuk terpotong (3 suku, \cdots, suku terakhir).

VERIFIKASI: npm run lint && npm run format:check && npm run build && npm test
Setelah lulus, ubah status spec 10 menjadi "selesai".

COMMIT contoh: feat: add TOPSIS calculation page with step inspectors
````

---

## Prompt 13 · Hasil Ranking

````text
Rujukan: docs/specs/11-ranking.md (wajib), tech spec bagian 12.9, 14.2. DESIGN.md 6.6, 7.4.

TUJUAN: Tabel peringkat lengkap dengan pencarian, sorotan, dan dua grafik.

TUGAS:
1. RankingPage: input cari, tabel (Peringkat, Kode, Nama, D+, D−, V dengan InspectCell), sorotan 5 teratas dan 3 terbawah + legenda, data-testid rank-row-<peringkat>.
2. src/components/charts/RankBarChart.jsx (Recharts lewat ChartContainer shadcn) untuk 10 teratas dan 5 terbawah.

FILE: src/pages/RankingPage.jsx, src/components/charts/RankBarChart.jsx.

ACCEPTANCE (data preset):
- Baris 1 Kab. Brebes 0,9787, baris 35 Kota Salatiga 0,0743. Cari "Pekalongan" menyisakan 2 baris.
- Kedua grafik tampil tanpa label bertumpuk.

VERIFIKASI: npm run lint && npm run format:check && npm run build && npm test
Setelah lulus, ubah status spec 11 menjadi "selesai".

COMMIT contoh: feat: add ranking page with charts
````

---

## Prompt 14 · Dashboard

````text
Rujukan: docs/specs/12-dashboard.md (wajib), tech spec bagian 7.6 (getSteps), 12.2. DESIGN.md 6.2, 7.2, 7.3, 11.

TUJUAN: Dashboard ringkas meniru komposisi referensi.

TUGAS:
1. Empat StatCard (Peringkat 1 hero, Kriteria, Alternatif, Konsistensi AHP) dengan tombol ke halaman terkait.
2. src/components/charts/HalfGauge.jsx (progres 6 tahap + daftar langkah) dan PillBarChart.jsx (bobot AHP).
3. Daftar 5 teratas dan 3 terbawah dengan tombol "Lihat semua".
4. Keadaan tanpa session dan data belum siap sesuai tech spec 12.2.

FILE: src/pages/DashboardPage.jsx, src/pages/dashboard/*, src/components/charts/{HalfGauge,PillBarChart}.jsx.

ACCEPTANCE (data preset):
- Progres 6 dari 6 tahap selesai. Peringkat 1 Kab. Brebes (V = 0,9787). Bobot C3 paling tinggi (41,62%).
- 5 teratas: Brebes, Pemalang, Banyumas, Kebumen, Cilacap. 3 terbawah: Kota Pekalongan, Kota Magelang, Kota Salatiga.

VERIFIKASI: npm run lint && npm run format:check && npm run build && npm test
Setelah lulus, ubah status spec 12 menjadi "selesai".

COMMIT contoh: feat: add dashboard summary
````

---

## Prompt 15 · Halaman Istilah (non-MVP)

````text
Rujukan: docs/specs/13-glossary-page.md (wajib), tech spec bagian 12.10, Lampiran A.

TUJUAN: Halaman glosarium yang bisa dicari, memakai data yang sama dengan tooltip singkatan.

TUGAS:
1. GlossaryPage: input cari (istilah, nama, arti), grup (Umum, Indikator, AHP, TOPSIS), tiap item menampilkan istilah, nama lengkap, arti, rumus KaTeX bila ada, dan link ke halaman terkait.
2. Pakai ulang SectionCard, SearchInput, Latex, EmptyState (hasil cari kosong).

FILE: src/pages/GlossaryPage.jsx, src/pages/glossary/* bila perlu.

ACCEPTANCE: cari "D+" menampilkan istilah D+ dengan rumusnya. Semua istilah Lampiran A tampil.

VERIFIKASI: npm run lint && npm run format:check && npm run build && npm test
Setelah lulus, ubah status spec 13 menjadi "selesai".

COMMIT contoh: feat: add glossary page
````

---

## Prompt 16 · E2E Playwright, QA, dan README

````text
Rujukan: docs/specs/14-e2e-qa.md (wajib), tech spec bagian 14.6, 15.

TUJUAN: Alur demo dan aturan gating terbukti lewat browser yang berjalan sendiri langkah demi langkah, ditambah pemeriksaan akhir.

PRASYARAT: .env terisi dan schema sudah dijalankan di Supabase.

TUGAS:
1. e2e/helpers.js (snap, cleanupE2eSessions), e2e/flow.spec.js, e2e/gating.spec.js sesuai tech spec 14.6. Chromium headed, slowMo 400, screenshot tiap langkah ke e2e/screenshots/<nama-tes>/.
2. Jalankan npm run test:e2e. Jika gagal, perbaiki KODE APLIKASI, bukan tes. Jika tes bertentangan dengan spec, laporkan dan tanyakan.
3. QA menyeluruh lalu perbaiki temuan secukupnya tanpa menambah fitur:
   - tidak ada fitur out of scope, kode mati, console.log, TODO, atau komentar yang tidak perlu
   - cari tanda pisah panjang (—) dan titik koma penghubung di teks UI (src/**/*.jsx dan src/lib/*.js) lalu perbaiki
   - semua angka tampil berformat Indonesia, tidak ada warna hex di luar index.css
   - tidak ada tailwind.config.js dan postcss.config.js
4. README.md ringkas: deskripsi, prasyarat, setup (npm install, .env, menjalankan schema.sql, npm run dev), perintah tes, cara memuat preset, skrip demo (tech spec 15).

FILE: e2e/*, README.md, perbaikan kecil seperlunya.

ACCEPTANCE: Definition of Done tech spec 15 terpenuhi kecuali deploy. Screenshot setiap langkah tersimpan.

VERIFIKASI: npm run lint && npm run format:check && npm run build && npm test && npm run test:e2e
Setelah lulus, ubah status spec 14 menjadi "selesai".

COMMIT contoh: test: add Playwright end-to-end flows, QA fixes, and README
````

---

## Prompt 17 · Deploy Vercel

````text
Rujukan: docs/specs/15-deploy.md (wajib), tech spec bagian 0 (D14), 4.7, 15.

TUJUAN: Aplikasi siap dideploy ke Vercel sebagai SPA.

TUGAS:
1. Pastikan vercel.json sesuai tech spec 4.7 dan npm run build lalu npm run preview berjalan normal (cek refresh di /topsis tidak 404).
2. Tambahkan bagian "Deploy ke Vercel" di README: import repo GitHub di Vercel, preset framework Vite, build command npm run build, output dist, environment variables VITE_SUPABASE_URL dan VITE_SUPABASE_ANON_KEY, lalu deploy.
3. Jangan menjalankan perintah deploy atau login Vercel. Cukup siapkan dan tulis langkahnya.

FILE: vercel.json, README.md.

LANGKAH MANUAL UNTUKKU: push ke GitHub, import di Vercel, isi env, deploy, lalu buka URL dan jalankan skrip demo.

VERIFIKASI: npm run lint && npm run format:check && npm run build && npm test
Setelah lulus, ubah status spec 15 menjadi "selesai".

COMMIT contoh: chore: prepare Vercel deployment
````

---

## Prompt Revisi (dipakai kapan saja)

````text
Ada perubahan/bug berikut: <jelaskan>.
Ikuti alur SDD: (1) tentukan spec mana yang terdampak, (2) usulkan perubahan spec dan tunggu persetujuanku, (3) setelah disetujui ubah spec dan catat di "Riwayat perubahan", (4) baru ubah kode, (5) jalankan verifikasi standar, (6) tutup dengan ringkasan dan satu baris commit message.
Jika ini bug yang tidak mengubah perilaku di spec, langsung perbaiki kodenya tanpa mengubah spec.
````

---

## Lampiran · Urutan dan langkah manual

| # | Fokus | Spec | Langkah manual olehmu |
|---|-------|------|-----------------------|
| 0 | Orientasi | | Jawab pertanyaan agent |
| 1 | Bootstrap tooling | | Commit |
| 2 | Tulis spec (SDD) | semua | **Review spec**, Prompt 2b/2c, commit |
| 3 | Supabase dan lapisan data | 01 | Isi .env, jalankan schema.sql di SQL Editor, commit |
| 4 | Mesin hitung + tes unit | 02 | Commit |
| 5 | Design system dan layout | 03 | Cek tampilan di browser, commit |
| 6 | Gating | 04 | Cek menu terkunci, commit |
| 7 | Session dan preset | 05 | Coba buat session + preset, commit |
| 8 | Kriteria dan Alternatif | 06 | Commit |
| 9 | Matriks Penilaian | 07 | Commit |
| 10 | CSV | 08 | Coba ekspor, buka di Excel, impor ulang, commit |
| 11 | Detail rumus + AHP | 09 | Cek angka vs Excel v3, commit |
| 12 | TOPSIS | 10 | Cek angka vs Excel v3, commit |
| 13 | Hasil Ranking | 11 | Commit |
| 14 | Dashboard | 12 | Commit |
| 15 | Istilah | 13 | Commit |
| 16 | E2E, QA, README | 14 | Tonton Chromium berjalan, simpan screenshot untuk laporan, commit |
| 17 | Deploy Vercel | 15 | Push, import di Vercel, isi env, deploy |
