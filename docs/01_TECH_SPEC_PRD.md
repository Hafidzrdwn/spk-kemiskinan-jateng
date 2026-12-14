# 01 · PRD dan Technical Specification
## Timbang: Aplikasi SPK Web AHP (Pembobotan Kriteria) + TOPSIS (Pemeringkatan Alternatif)

Final Project Mata Kuliah SPK, **Kelompok 2 SPK**: Hafidz, Naufal, Arnoldy, Andaru, Alexandro.

Dokumen ini adalah **acuan tunggal** proyek. Urutan prioritas jika ada pertentangan:
`01_TECH_SPEC_PRD.md` > `DESIGN.md` > `docs/specs/*.md` > `02_STEP_BY_STEP_PROMPTS.md`.
Aturan kerja agent ada di `CLAUDE.md` (root repo).

---

## Daftar Isi
0. Keputusan Arsitektur
1. Konteks, Tujuan, Ruang Lingkup
2. Tech Stack dan Dependensi
3. Struktur Proyek
4. Konfigurasi Dasar
5. Database Supabase
6. Dataset dan Preset BPS Jateng 2025
7. Mesin Hitung (calc) dan Format Angka
8. Lapisan Data (api, hooks, cache)
9. Status Alur dan Gating
10. Rute dan Halaman
11. Spesifikasi CSV
12. UI per Halaman
13. Pola Detail Rumus (hover + klik)
14. Benchmark dan Tes
15. Definition of Done dan Skrip Demo
- Lampiran A: Isi Glosarium (Istilah)
- Lampiran B: Teks UI Baku

---

## 0. Keputusan Arsitektur

| # | Keputusan | Alasan |
|---|-----------|--------|
| D1 | **React 19 + Vite, JavaScript (JSX)**, tanpa TypeScript | Sesuai permintaan, minim friksi. Kontrak data didokumentasikan di spec ini. |
| D2 | **SPA tanpa backend sendiri.** Data disimpan di **Supabase (Postgres)** lewat `@supabase/supabase-js` langsung dari browser | Tidak perlu server. Data kecil (maks ±200 alternatif × 10 kriteria). |
| D3 | **Tanpa login.** RLS aktif dengan policy yang mengizinkan role `anon` melakukan CRUD di 5 tabel aplikasi | Demo akademik. Konsekuensi yang diterima: siapa pun yang tahu URL aplikasi bisa mengubah data. Jangan menyimpan data sensitif. |
| D4 | **Hasil AHP/TOPSIS tidak disimpan di database.** Selalu dihitung ulang di browser dari data sumber | Angka basi (stale) mustahil secara desain. Tidak perlu logika invalidasi hasil. |
| D5 | **Semua matematika hanya di `src/lib/calc/`** (fungsi murni, tanpa React, tanpa Supabase), float64, **tanpa pembulatan**. Pembulatan hanya di fungsi format tampilan | Satu sumber kebenaran angka. Mudah diuji dengan Vitest. |
| D6 | **Session aktif disimpan per browser** di `localStorage` (key `timbang.activeSessionId`) | Tiap anggota kelompok bisa membuka session berbeda tanpa saling menimpa. |
| D7 | Nilai skala Saaty disimpan sebagai **label teks** (`"1/4"`, `"3"`) | Presisi terjaga (1/3 tidak dipotong), mudah dibaca langsung di database. |
| D8 | Urutan kriteria/alternatif dikontrol kolom **`position`** | Urutan matriks stabil dan eksplisit. |
| D9 | Pengambilan data memakai **TanStack Query**: satu query daftar session dan satu query **bundle** per session aktif (kriteria, alternatif, nilai, perbandingan AHP). Setiap mutasi meng-invalidate query terkait | Data kecil, cukup dimuat sekaligus. Tidak ada cache buatan sendiri. |
| D10 | **Gating di klien** lewat komponen `StageGate`. Status dihitung dari bundle | Tidak ada backend. Aturan tetap satu sumber (`src/lib/workflow.js`). |
| D11 | **Format angka Indonesia**: koma desimal, titik ribuan (`0,9787`, `709.785`). Input angka memakai koma desimal tanpa pemisah ribuan | Sama dengan tampilan Excel v3 milik kelompok, cocok untuk screenshot laporan. |
| D12 | **Tes hanya dua jenis**: Vitest (unit, modul murni) dan Playwright E2E (Chromium headed, langkah diperlambat, screenshot tiap langkah) | Sesuai permintaan. Tes dasar saja, tanpa berlebihan. |
| D13 | **Ruang lingkup web berhenti di Hasil Ranking.** Analisis sensitivitas, SAW, analisis kesesuaian, dan kontribusi kriteria hanya ada di Excel dan laporan | Arahan dosen: analisis cukup di laporan. |
| D14 | Deploy ke **Vercel** sebagai SPA (rewrite semua path ke `index.html`) | Demo bisa diakses online. |
| D15 | UI memakai **shadcn/ui (Radix)** yang di-restyle sesuai `DESIGN.md`. Light mode saja | Komponen aksesibel siap pakai tanpa membangun dari nol. |
| D16 | Semua teks UI berbahasa Indonesia yang natural. **Dilarang** tanda pisah panjang (em dash) dan titik koma sebagai penghubung kalimat | Permintaan kelompok, agar tidak terkesan buatan AI. |
| D17 | Alur kerja **Spec-Driven Development**: sebelum kode fitur, agent menulis `docs/specs/*.md` per modul, kelompok me-review, lalu implementasi wajib memenuhi spec | Konsisten dan bisa ditelusuri. |

---

## 1. Konteks, Tujuan, Ruang Lingkup

**Tujuan**: aplikasi SPK yang menghitung bobot kriteria (AHP) dan peringkat alternatif (TOPSIS) secara otomatis dari input, menampilkan setiap langkah perhitungan dengan urutan yang **sama dengan Excel perhitungan v3**, dan setiap angka hasil bisa ditelusuri lewat detail rumus (tooltip saat hover, modal saat diklik) memakai KaTeX.

**Studi kasus demo**: Prioritas Penanganan Kemiskinan 35 Kabupaten/Kota Jawa Tengah 2025 (data BPS 2025, 5 kriteria, 35 alternatif). Aplikasi tetap **generik**: 3 sampai 10 kriteria, alternatif minimal 2, per session.

**Pemetaan ke Excel v3** (agar web dan Excel bisa dibandingkan langsung):

| Excel v3 | Web |
|----------|-----|
| Sheet Kriteria | Halaman Kriteria |
| Sheet Data | Halaman Alternatif + Matriks Penilaian |
| Sheet AHP, Langkah 1 sampai 5 | Halaman Perhitungan AHP, Langkah 1 sampai 5 |
| Sheet TOPSIS, Langkah 1 sampai 7 | Halaman Perhitungan TOPSIS, Langkah 1 sampai 7 |
| Sheet Ranking | Halaman Hasil Ranking |
| Sheet Istilah | Halaman Istilah + tooltip singkatan di header tabel |
| Sheet Sensitivitas, SAW | **Tidak ada di web** (laporan saja) |

**In scope**: layout sidebar, Manajemen Session (CRUD, aktivasi, preset BPS), Kriteria (CRUD), Alternatif (CRUD), Matriks Penilaian (edit langsung di sel + CSV), Perhitungan AHP, Perhitungan TOPSIS, Hasil Ranking, Dashboard, gating, detail rumus, tooltip singkatan, Istilah (fitur terakhir, bukan MVP).

**Out of scope (JANGAN dibangun)**: login, register, akun, role; analisis sensitivitas dan simulator; SAW; analisis kesesuaian dan kontribusi kriteria; ekspor PDF/Excel hasil; peta/GIS; dark mode; multi-bahasa; notifikasi realtime.

### Fitur dan Acceptance

| ID | Fitur | Acceptance singkat |
|----|-------|--------------------|
| F01 | Layout | Sidebar collapsible + tooltip saat collapsed, kartu Session Aktif, topbar judul halaman, footer |
| F02 | Session | CRUD, aktivasi per browser, preset BPS hanya untuk session kosong, data tiap session terisolasi |
| F03 | Kriteria | CRUD, 3 sampai 10 kriteria, kode unik per session, jenis benefit/cost |
| F04 | Alternatif | CRUD, kode dan nama unik per session, pencarian |
| F05 | Matriks Penilaian | Edit langsung di sel, indikator `x / y sel terisi`, template/ekspor/impor CSV dengan pratinjau |
| F06 | Perhitungan AHP | Input segitiga atas, Langkah 1 sampai 5 seperti Excel v3, arti penilaian otomatis, status konsistensi, cocok benchmark |
| F07 | Perhitungan TOPSIS | Langkah 1 sampai 7 seperti Excel v3, cocok benchmark |
| F08 | Hasil Ranking | Tabel + cari + sorot 5 teratas dan 3 terbawah + 2 grafik |
| F09 | Dashboard | Progres 6 tahap, ringkasan angka, bobot AHP, 5 teratas, 3 terbawah |
| F10 | Gating | Semua aturan Bagian 9 berlaku di UI |
| F11 | Detail rumus | Hover sel hasil: tooltip rumus umum. Klik: modal rumus, substitusi angka, hasil presisi penuh |
| F12 | Tooltip singkatan | Hover header tabel (X, R, Y, A+, A−, D+, D−, V, w, CR, dll.) menampilkan arti singkat |
| F13 | Istilah (non-MVP) | Halaman glosarium dengan pencarian, dikerjakan paling akhir |

---

## 2. Tech Stack dan Dependensi

| Lapisan | Pilihan |
|---------|---------|
| Build | Vite (scaffold `react` JavaScript yang sudah dibuat manual di root) |
| UI | React 19 (JSX) |
| Routing | `react-router` v7, mode deklaratif (`BrowserRouter`, `Routes`, `Route`) |
| Styling | Tailwind CSS v4 lewat `@tailwindcss/vite`. **Tanpa** `tailwind.config.js` dan **tanpa** `postcss.config.js` |
| Komponen | shadcn/ui (`tsx: false`), Radix, `lucide-react` |
| Data | `@supabase/supabase-js` v2, `@tanstack/react-query` v5 |
| Rumus | `katex` |
| Grafik | `recharts` (dipasang lewat `npx shadcn@latest add chart`) |
| CSV | `papaparse` |
| Notifikasi | `sonner` (lewat `npx shadcn@latest add sonner`) |
| Font | `@fontsource-variable/plus-jakarta-sans` |
| Tes unit | `vitest` |
| Tes E2E | `@playwright/test` (Chromium), `dotenv` |
| Kualitas | ESLint (bawaan scaffold Vite), Prettier |
| Deploy | Vercel |

Paket npm tambahan di luar shadcn: `react-router @supabase/supabase-js @tanstack/react-query katex papaparse @fontsource-variable/plus-jakarta-sans tw-animate-css clsx tailwind-merge class-variance-authority lucide-react` dan dev: `vitest @playwright/test dotenv prettier`.

Sebelum menulis kode yang memakai API library, agent wajib mengecek dokumentasi resmi terbaru (lihat `CLAUDE.md`).

---

## 3. Struktur Proyek

Rapi tetapi tidak over-modular. Satu file per tanggung jawab, tanpa lapisan abstraksi tambahan (tanpa repository, service class, store global, atau context selain yang disebut di sini).

```
/berkas                      bahan referensi, READ-ONLY (Excel v3, paper, ketentuan FP, laporan)
/docs
  01_TECH_SPEC_PRD.md  02_STEP_BY_STEP_PROMPTS.md  DESIGN.md
  data/bps_jateng_2025.json  dataset preset (sumber kebenaran data)
  specs/                     spec per modul (dibuat di Prompt 2)
CLAUDE.md                    aturan kerja agent
supabase/schema.sql          dijalankan manual di SQL Editor Supabase
src/
  main.jsx                   QueryClientProvider, BrowserRouter, ActiveSessionProvider, Toaster
  App.jsx                    definisi rute
  index.css                  Tailwind v4 + token DESIGN.md
  data/bps_jateng_2025.json  salinan persis dari docs/data
  lib/
    supabase.js  utils.js (cn, nextCode, nextPosition)  validation.js  format.js  csv.js  download.js
    workflow.js  inspectors.js  glossary.js  judgement.js
    calc/ahp.js  calc/topsis.js
  api/
    errors.js  sessions.js  bundle.js  criteria.js  alternatives.js  assessments.js  comparisons.js  preset.js
  hooks/
    useActiveSession.jsx  useSessions.js  useSessionBundle.js  useWorkflow.js  useDocumentTitle.js
    useRefreshSession.js  useDialogTarget.js  useRowSelection.js  useDraftRows.js  usePagination.js
  components/
    ui/                      hasil shadcn (jangan diedit selain styling yang diminta DESIGN.md)
    layout/   AppLayout.jsx  AppSidebar.jsx  Topbar.jsx  SessionCard.jsx
    common/   PageHeader.jsx  EmptyState.jsx  StatCard.jsx  StatusPill.jsx  ConfirmDialog.jsx  SearchInput.jsx  SectionCard.jsx  StepHeader.jsx
              FormField.jsx  FormDialogBody.jsx  TruncatedText.jsx  TypeBadge.jsx  IconAction.jsx  InlineEditCell.jsx
              SelectionBar.jsx  DraftRows.jsx  LoadingButton.jsx  CsvImportDialog.jsx  TablePagination.jsx
    gate/     StageGate.jsx  LockedPanel.jsx
    calc/     Latex.jsx  InspectProvider.jsx  InspectCell.jsx  InspectDialog.jsx  TermHeader.jsx
    charts/   PillBarChart.jsx  HalfGauge.jsx  RankBarChart.jsx
  pages/
    DashboardPage.jsx  SessionsPage.jsx  CriteriaPage.jsx  AlternativesPage.jsx
    AssessmentsPage.jsx  AhpPage.jsx  TopsisPage.jsx  RankingPage.jsx  GlossaryPage.jsx  NotFoundPage.jsx
    (komponen yang hanya dipakai satu halaman boleh berada di folder pages/<nama>/)
tests/unit/                  ahp.test.js  topsis.test.js  format.test.js  csv.test.js  workflow.test.js  utils.test.js
e2e/                         flow.spec.js  gating.spec.js  helpers.js  report.spec.js  screenshots/ (dihasilkan, di-gitignore)
playwright.config.js  vite.config.js  jsconfig.json  components.json  vercel.json  .env.example  .prettierrc
```

Folder bawaan scaffold yang tidak dipakai (`src/App.css`, `src/assets/react.svg`, `public/vite.svg`) dihapus.

---

## 4. Konfigurasi Dasar

### 4.1 `.env` dan `.env.example`
```
VITE_SUPABASE_URL=https://<project-ref>.supabase.co
VITE_SUPABASE_ANON_KEY=<anon atau publishable key>
```
`.env` wajib di-gitignore. Nilai diambil dari Supabase Dashboard > Project Settings > API.

### 4.2 `vite.config.js`
```js
import { fileURLToPath, URL } from 'node:url'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  test: {
    include: ['tests/unit/**/*.test.js'],
    environment: 'node',
  },
})
```

### 4.3 `jsconfig.json`
```json
{
  "compilerOptions": {
    "baseUrl": ".",
    "paths": { "@/*": ["./src/*"] },
    "jsx": "react-jsx"
  },
  "include": ["src/**/*"]
}
```

### 4.4 `components.json`
```json
{
  "$schema": "https://ui.shadcn.com/schema.json",
  "style": "new-york",
  "rsc": false,
  "tsx": false,
  "tailwind": { "config": "", "css": "src/index.css", "baseColor": "neutral", "cssVariables": true, "prefix": "" },
  "aliases": { "components": "@/components", "utils": "@/lib/utils", "ui": "@/components/ui", "lib": "@/lib", "hooks": "@/hooks" },
  "iconLibrary": "lucide"
}
```
Komponen shadcn yang dipasang: `button input label textarea select checkbox radio-group card table tabs dialog alert-dialog alert badge tooltip separator sidebar chart sonner skeleton progress`.

### 4.5 `src/index.css`
Isi token warna, font, radius, dan utilitas mengikuti `DESIGN.md` Bagian 2 dan 7. Kerangka:
```css
@import "tailwindcss";
@import "tw-animate-css";
@import "@fontsource-variable/plus-jakarta-sans";

:root { /* variabel semantik shadcn diisi nilai dari DESIGN.md */ }
@theme inline { /* pemetaan --color-*, --font-sans, --radius-* */ }
@layer base { /* body: bg canvas, font-sans, antialiased, tabular-nums untuk .num */ }
@utility bg-hatch { /* pola arsir dari DESIGN.md */ }
```

### 4.6 Script `package.json`
```json
{
  "dev": "vite",
  "build": "vite build",
  "preview": "vite preview",
  "lint": "eslint .",
  "format": "prettier --write .",
  "format:check": "prettier --check .",
  "test": "vitest run",
  "test:e2e": "playwright test",
  "test:report": "playwright test --config playwright.report.config.js"
}
```
`.prettierrc`: `{ "semi": false, "singleQuote": true, "printWidth": 100 }`. Abaikan `dist`, `docs`, `berkas`, `src/components/ui` di `.prettierignore`.

### 4.7 `vercel.json`
```json
{ "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }] }
```

### 4.8 `.gitignore` tambahan
`.env`, `e2e/screenshots/`, `test-results/`, `playwright-report/`, `playwright/.cache/`.

---

## 5. Database Supabase

### 5.1 ERD
```
spk_sessions 1──* criteria 1──* assessments *──1 alternatives *──1 spk_sessions
spk_sessions 1──* ahp_comparisons *──2 criteria (row_criterion_id, col_criterion_id)
```
Semua tabel anak punya `session_id` ke `spk_sessions.id` **ON DELETE CASCADE**. Menghapus kriteria menghapus nilai dan perbandingan AHP yang melibatkannya. Menghapus alternatif menghapus nilainya.

### 5.2 `supabase/schema.sql` (dijalankan manual di SQL Editor)
```sql
drop table if exists public.ahp_comparisons, public.assessments, public.alternatives, public.criteria, public.spk_sessions cascade;

create table public.spk_sessions (
  id bigint generated always as identity primary key,
  name text not null check (char_length(name) between 1 and 120),
  description text check (description is null or char_length(description) <= 1000),
  created_at timestamptz not null default now()
);

create table public.criteria (
  id bigint generated always as identity primary key,
  session_id bigint not null references public.spk_sessions (id) on delete cascade,
  code text not null check (code ~ '^[A-Za-z0-9_-]{1,10}$'),
  name text not null check (char_length(name) between 1 and 150),
  unit text check (unit is null or char_length(unit) <= 50),
  type text not null check (type in ('benefit', 'cost')),
  description text check (description is null or char_length(description) <= 1000),
  position smallint not null,
  created_at timestamptz not null default now(),
  unique (session_id, code)
);

create table public.alternatives (
  id bigint generated always as identity primary key,
  session_id bigint not null references public.spk_sessions (id) on delete cascade,
  code text not null check (code ~ '^[A-Za-z0-9_-]{1,10}$'),
  name text not null check (char_length(name) between 1 and 150),
  description text check (description is null or char_length(description) <= 1000),
  position smallint not null,
  created_at timestamptz not null default now(),
  unique (session_id, code),
  unique (session_id, name)
);

create table public.assessments (
  id bigint generated always as identity primary key,
  session_id bigint not null references public.spk_sessions (id) on delete cascade,
  alternative_id bigint not null references public.alternatives (id) on delete cascade,
  criterion_id bigint not null references public.criteria (id) on delete cascade,
  value double precision not null check (value >= 0),
  created_at timestamptz not null default now(),
  unique (alternative_id, criterion_id)
);

create table public.ahp_comparisons (
  id bigint generated always as identity primary key,
  session_id bigint not null references public.spk_sessions (id) on delete cascade,
  row_criterion_id bigint not null references public.criteria (id) on delete cascade,
  col_criterion_id bigint not null references public.criteria (id) on delete cascade,
  value text not null check (value in ('1/9','1/8','1/7','1/6','1/5','1/4','1/3','1/2','1','2','3','4','5','6','7','8','9')),
  created_at timestamptz not null default now(),
  unique (row_criterion_id, col_criterion_id),
  check (row_criterion_id <> col_criterion_id)
);

alter table public.spk_sessions enable row level security;
alter table public.criteria enable row level security;
alter table public.alternatives enable row level security;
alter table public.assessments enable row level security;
alter table public.ahp_comparisons enable row level security;

create policy "akses publik demo" on public.spk_sessions for all to anon, authenticated using (true) with check (true);
create policy "akses publik demo" on public.criteria for all to anon, authenticated using (true) with check (true);
create policy "akses publik demo" on public.alternatives for all to anon, authenticated using (true) with check (true);
create policy "akses publik demo" on public.assessments for all to anon, authenticated using (true) with check (true);
create policy "akses publik demo" on public.ahp_comparisons for all to anon, authenticated using (true) with check (true);

grant select, insert, update, delete on all tables in schema public to anon, authenticated;
grant usage, select on all sequences in schema public to anon, authenticated;
```
Catatan: menjalankan ulang file ini **menghapus seluruh data** (baris pertama). Data demo bisa dimuat lagi lewat preset.

Makna `ahp_comparisons.value` pada baris (i, j): "kriteria i **{value}** kali lebih penting dari kriteria j". `1/4` berarti j empat kali lebih penting dari i. Hanya segitiga atas yang disimpan (posisi `row` < posisi `col`).

---

## 6. Dataset dan Preset BPS Jateng 2025

### 6.1 File dataset
`docs/data/bps_jateng_2025.json` adalah **sumber kebenaran** data demo (35 alternatif × 5 kriteria + 10 perbandingan AHP), disalin dari Excel v3 dan sudah diverifikasi terhadap benchmark Bagian 14. Agent menyalin file ini **apa adanya** ke `src/data/bps_jateng_2025.json` (`cp`, bukan mengetik ulang). Agent **dilarang** membaca ulang Excel atau mengubah angka.

Struktur:
```json
{
  "meta": { "title": "...", "source": "..." },
  "criteria": [{ "code": "C1", "name": "Garis Kemiskinan", "unit": "Rp/kapita/bulan", "type": "benefit", "description": "..." }],
  "alternatives": [{ "code": "A1", "name": "Kab. Cilacap", "values": { "C1": 469174, "C2": 164.22, "C3": 9.41, "C4": 7.4, "C5": 73.45 } }],
  "pairwise": [{ "row": "C1", "col": "C2", "value": "1/4" }]
}
```
Kriteria: C1 Garis Kemiskinan (benefit), C2 Jumlah Penduduk Miskin (benefit), C3 Persentase Penduduk Miskin (benefit), C4 Tingkat Pengangguran Terbuka (benefit), C5 Indeks Pembangunan Manusia (cost).

### 6.2 `src/api/preset.js` · `loadPreset(sessionId, dataset)`
1. Validasi dataset (`validateDataset`, fungsi murni): `criteria` 3 sampai 10 item. Setiap alternatif punya nilai numerik ≥ 0 untuk **semua** kode kriteria. `pairwise` berisi tepat n(n−1)/2 pasangan unik dengan `value` anggota `SAATY_VALUES`. Gagal: lempar `Error('Dataset preset belum lengkap: <alasan>')`.
2. Pastikan session masih kosong (tidak punya kriteria dan alternatif). Jika tidak: `Error('Preset hanya bisa dimuat ke session yang masih kosong.')`.
3. Insert massal berurutan: kriteria (position = indeks+1, `select('id, code')`), alternatif (idem), assessments (175 baris, petakan kode ke id), ahp_comparisons (petakan kode ke id).
4. Jika langkah 3 gagal di tengah jalan: hapus semua kriteria dan alternatif milik session itu (cascade membersihkan sisanya), lalu lempar error dengan pesan yang ramah.

Setelah berhasil: invalidate `['bundle', sessionId]` dan `['sessions']`, tampilkan toast sukses.

---

## 7. Mesin Hitung (calc) dan Format Angka

Semua fungsi di bagian ini **murni**: tanpa React, tanpa Supabase, tanpa efek samping, tanpa pembulatan.

### 7.1 Notasi dan Rumus

AHP. Matriks berpasangan $A=[a_{ij}]_{n\times n}$, $a_{ii}=1$, $a_{ji}=1/a_{ij}$:

$$s_j=\sum_{i=1}^{n}a_{ij},\quad \bar a_{ij}=\frac{a_{ij}}{s_j},\quad w_i=\frac1n\sum_{j=1}^{n}\bar a_{ij}$$
$$(A\cdot w)_i=\sum_{j=1}^{n}a_{ij}w_j,\quad \lambda_{\max}=\frac1n\sum_{i=1}^{n}\frac{(A\cdot w)_i}{w_i}$$
$$\text{CI}=\frac{\lambda_{\max}-n}{n-1},\quad \text{CR}=\frac{\text{CI}}{\text{RI}},\quad \text{konsisten jika CR}\le 0{,}10$$

TOPSIS. $X=[x_{ij}]_{m\times n}$, bobot $w_j$ dari AHP:

$$d_j=\sqrt{\sum_{i=1}^{m}x_{ij}^2},\quad r_{ij}=\frac{x_{ij}}{d_j},\quad y_{ij}=w_j\,r_{ij}$$
$$A_j^{+}=\begin{cases}\max_i y_{ij}&\text{benefit}\\\min_i y_{ij}&\text{cost}\end{cases}\quad A_j^{-}=\begin{cases}\min_i y_{ij}&\text{benefit}\\\max_i y_{ij}&\text{cost}\end{cases}$$
$$D_i^{+}=\sqrt{\sum_{j}(y_{ij}-A_j^{+})^2},\quad D_i^{-}=\sqrt{\sum_{j}(y_{ij}-A_j^{-})^2},\quad V_i=\frac{D_i^{-}}{D_i^{+}+D_i^{-}}$$

### 7.2 `src/lib/calc/ahp.js` (implementasi rujukan)
```js
export const SAATY_VALUES = ['1/9', '1/8', '1/7', '1/6', '1/5', '1/4', '1/3', '1/2', '1', '2', '3', '4', '5', '6', '7', '8', '9']
export const RANDOM_INDEX = { 1: 0, 2: 0, 3: 0.58, 4: 0.9, 5: 1.12, 6: 1.24, 7: 1.32, 8: 1.41, 9: 1.45, 10: 1.49 }
export const CR_THRESHOLD = 0.1

export function parseSaaty(label) {
  const [numerator, denominator] = label.split('/')
  return denominator ? Number(numerator) / Number(denominator) : Number(numerator)
}

export function inverseLabel(label) {
  if (label === '1') return '1'
  return label.startsWith('1/') ? label.slice(2) : `1/${label}`
}

export function buildMatrix(criterionIds, pairs) {
  const n = criterionIds.length
  const matrix = Array.from({ length: n }, () => Array(n).fill(1))
  for (let i = 0; i < n; i++) {
    for (let j = i + 1; j < n; j++) {
      const label = pairs[`${criterionIds[i]}:${criterionIds[j]}`]
      if (!label) return null
      matrix[i][j] = parseSaaty(label)
      matrix[j][i] = 1 / matrix[i][j]
    }
  }
  return matrix
}

export function calculateAhp(matrix) {
  const n = matrix.length
  if (n < 3 || n > 10) throw new RangeError('Jumlah kriteria harus 3 sampai 10.')
  const columnSums = matrix[0].map((_, j) => matrix.reduce((sum, row) => sum + row[j], 0))
  const normalized = matrix.map((row) => row.map((value, j) => value / columnSums[j]))
  const rowSums = normalized.map((row) => row.reduce((sum, value) => sum + value, 0))
  const weights = rowSums.map((sum) => sum / n)
  const weightedSum = matrix.map((row) => row.reduce((sum, value, j) => sum + value * weights[j], 0))
  const ratios = weightedSum.map((value, i) => value / weights[i])
  const lambdaMax = ratios.reduce((sum, value) => sum + value, 0) / n
  const ci = Math.max(0, (lambdaMax - n) / (n - 1))
  const ri = RANDOM_INDEX[n]
  const cr = ci / ri
  return { n, matrix, columnSums, normalized, rowSums, weights, weightedSum, ratios, lambdaMax, ci, ri, cr, consistent: cr <= CR_THRESHOLD }
}
```
`Math.max(0, …)` mencegah `-0,0000` saat matriks konsisten sempurna. Urutan bobot mengikuti urutan `criterionIds` (position).

### 7.3 `src/lib/calc/topsis.js` (implementasi rujukan)
```js
const sum = (values) => values.reduce((total, value) => total + value, 0)
const column = (matrix, j) => matrix.map((row) => row[j])
const argBy = (values, pick) => values.indexOf(pick(...values))

export function calculateTopsis(x, weights, types) {
  const n = weights.length
  const sumSquares = weights.map((_, j) => sum(column(x, j).map((value) => value ** 2)))
  const divisors = sumSquares.map(Math.sqrt)
  const normalized = x.map((row) => row.map((value, j) => (divisors[j] > 0 ? value / divisors[j] : 0)))
  const weighted = normalized.map((row) => row.map((value, j) => weights[j] * value))

  const isBenefit = (j) => types[j] === 'benefit'
  const idealPositive = [], idealNegative = [], idealPositiveIndex = [], idealNegativeIndex = []
  for (let j = 0; j < n; j++) {
    const values = column(weighted, j)
    const best = isBenefit(j) ? Math.max : Math.min
    const worst = isBenefit(j) ? Math.min : Math.max
    idealPositive[j] = best(...values)
    idealNegative[j] = worst(...values)
    idealPositiveIndex[j] = argBy(values, best)
    idealNegativeIndex[j] = argBy(values, worst)
  }

  const distance = (row, ideal) => Math.sqrt(sum(row.map((value, j) => (value - ideal[j]) ** 2)))
  const dPlus = weighted.map((row) => distance(row, idealPositive))
  const dMinus = weighted.map((row) => distance(row, idealNegative))
  const preference = dPlus.map((plus, i) => (plus + dMinus[i] > 0 ? dMinus[i] / (plus + dMinus[i]) : 0))

  const order = preference.map((_, i) => i).sort((a, b) => preference[b] - preference[a] || a - b)
  const ranks = []
  order.forEach((index, position) => (ranks[index] = position + 1))

  return { sumSquares, divisors, normalized, weighted, idealPositive, idealNegative, idealPositiveIndex, idealNegativeIndex, dPlus, dMinus, preference, ranks, order }
}
```
Nilai seri V dipecah oleh indeks lebih kecil (urutan `position`). Pemilik nilai A+/A− yang seri diambil indeks pertama.

Agent boleh merapikan gaya kode (mis. memecah ke fungsi kecil yang reusable) selama keluaran dan nama properti tetap sama.

### 7.4 `src/lib/judgement.js`
`describeJudgement(label, rowText, colText)` menghasilkan kalimat arti penilaian AHP. Jika label < 1, kriteria kolom yang lebih penting dan besarnya memakai kebalikan label. Aturan kalimat:

| Nilai (k) | Kalimat |
|-----------|---------|
| 1 | `{X} dan {Y} sama penting` |
| 3, 5, 7, 9 | `{lebih penting} {frasa} daripada {kurang penting} (nilai k)` |
| 2, 4, 6, 8 | `{lebih penting} dinilai di antara {frasa bawah} dan {frasa atas} daripada {kurang penting} (nilai k)` |

Frasa (pakai persis): 3 `sedikit lebih penting`, 5 `lebih penting`, 7 `sangat lebih penting`, 9 `mutlak lebih penting`. Untuk nilai genap, frasa bawah dan atas diambil dari nilai ganjil di sekitarnya (2 memakai `sama penting` dan `sedikit lebih penting`).

Contoh dengan data BPS:
- `"3"` pada (C3, C4) → `C3 (P0) sedikit lebih penting daripada C4 (TPT) (nilai 3)`
- `"1/5"` pada (C1, C3) → `C3 (P0) lebih penting daripada C1 (GK) (nilai 5)`
- `"1/2"` pada (C2, C3) → `C3 (P0) dinilai di antara sama penting dan sedikit lebih penting daripada C2 (JPM) (nilai 2)`
- `"1"` → `C1 (GK) dan C2 (JPM) sama penting`

Tanpa tanda pisah panjang dan tanpa titik koma.

### 7.5 `src/lib/format.js`
| Fungsi | Perilaku | Contoh |
|--------|----------|--------|
| `fmt(x, d = 4)` | `Intl.NumberFormat('id-ID')` dibulatkan ke maksimal `d` desimal, nol di belakang koma dibuang. Nilai yang dibulatkan menjadi nol tampil tanpa tanda minus | `fmt(0.978657)` → `0,9787`. `fmt(15.05)` → `15,05`. `fmt(15)` → `15`. `fmt(-0.00001)` → `0` |
| `fmtRaw(x)` | id-ID, maksimum 6 desimal, pemisah ribuan titik | `709785` → `709.785`. `6.93` → `6,93` |
| `fmtPercent(x, d = 2)` | x pecahan, tampil persen (aturan `fmt`, maksimal `d` desimal) | `0.416212` → `41,62%` |
| `fmtFull(x)` | presisi penuh untuk modal: `String(x)` dengan titik diganti koma | `0.9786572…` → `0,9786572…` |
| `texNum(x, d = 4)` | untuk string LaTeX: hasil `fmt` dengan koma diganti `{,}`, nilai negatif dibungkus kurung | `0,9787` → `0{,}9787` |
| `texRaw(x)` | untuk string LaTeX: hasil `fmtRaw` dengan koma diganti `{,}` (nilai asli X di modal TOPSIS) | `709785` → `709.785` |
| `texSci(x, d = 4)` | untuk string LaTeX: notasi ilmiah `d` angka penting (selisih kuadrat D+/D− yang sangat kecil). Nol → `0` | `0.000008164` → `8{,}164\times10^{-6}` |
| `parseInputNumber(text)` | untuk input sel. Trim. Kosong → `{ value: null }`. Hanya digit dan maksimal satu koma. Titik ditolak. Negatif ditolak | `'6,93'` → `{ value: 6.93 }`. `'709.785'` → `{ error: 'Gunakan koma untuk desimal dan tanpa pemisah ribuan.' }` |

### 7.6 `src/lib/workflow.js`
- `getStatus(bundle, ahp)` → `{ criteriaCount, criteriaOk (3..10), alternativesCount, matrixFilled, matrixTotal, matrixComplete, ahpComplete, ahpCr, ahpConsistent }`. `matrixFilled` hanya menghitung sel milik kriteria dan alternatif yang ada.
- `getBlockers(status, stage)` dengan `stage` ∈ `session | matrix | topsis`. `status` null berarti belum ada session aktif. Isi blocker: `{ message, to, label }`. Pesan memakai teks Lampiran B.
- `getSteps(status)` → 6 langkah `{ key, label, to, done, current }`: Session, Kriteria, Alternatif, Matriks Penilaian, AHP Konsisten, TOPSIS dan Ranking. Tepat satu `current` (langkah pertama yang belum selesai) kecuali semua selesai.

### 7.7 `src/lib/inspectors.js`
`buildInspection(kind, params, results)` → `{ title, description, general, steps, result: { full, shown } }`. `general` dan tiap elemen `steps` berupa string LaTeX. Detail di Bagian 13.

---

## 8. Lapisan Data (api, hooks, cache)

### 8.1 `src/lib/supabase.js`
```js
import { createClient } from '@supabase/supabase-js'

export const supabase = createClient(import.meta.env.VITE_SUPABASE_URL, import.meta.env.VITE_SUPABASE_ANON_KEY)
```

### 8.2 Fungsi `src/api/*` (satu fungsi satu aksi, melempar `Error` dengan pesan Indonesia)
| File | Fungsi |
|------|--------|
| `errors.js` | `toUserMessage(error)`: `23505` → "Kode atau nama sudah dipakai di session ini.", `23514` → "Data tidak memenuhi aturan isian.", kegagalan jaringan → "Gagal terhubung ke database. Periksa koneksi internet lalu coba lagi.", lainnya → "Terjadi kesalahan. Coba lagi." |
| `sessions.js` | `listSessions()` memakai `select('id, name, description, created_at, criteria(count), alternatives(count)')` urut `created_at` menurun. `createSession(input)`, `updateSession(id, input)`, `deleteSession(id)` |
| `bundle.js` | `fetchBundle(sessionId)` → `{ criteria, alternatives, assessments, comparisons }` dari 4 query paralel, kriteria dan alternatif urut `position` lalu `id` |
| `criteria.js` | `createCriteriaMany(sessionId, inputs, startPosition)` (satu insert untuk satu atau banyak baris), `updateCriterion(id, patch)` (hanya kolom yang dikirim), `upsertCriteria(sessionId, rows)` (impor CSV, `onConflict: 'session_id,code'`), `deleteCriteriaMany(ids)` (`.in('id', ids)`) |
| `alternatives.js` | `createAlternativesMany(sessionId, inputs, startPosition)`, `updateAlternative(id, patch)`, `upsertAlternatives(sessionId, rows)`, `deleteAlternativesMany(ids)` |
| `assessments.js` | `saveCell({ sessionId, alternativeId, criterionId, value })` (value null → hapus baris, selain itu upsert `onConflict: 'alternative_id,criterion_id'`), `upsertCells(rows)` |
| `comparisons.js` | `saveComparisons(sessionId, items)`: upsert `onConflict: 'row_criterion_id,col_criterion_id'` untuk seluruh pasangan |
| `preset.js` | `validateDataset(dataset)`, `loadPreset(sessionId, dataset)` (Bagian 6.2) |

`position` untuk data baru = `max(position) + 1` dari bundle, atau 1 jika kosong.

### 8.3 Hooks
| Hook | Isi |
|------|-----|
| `useActiveSession` (`ActiveSessionProvider` + hook) | `{ activeSessionId, setActiveSessionId, clearActiveSession }`, sinkron dengan `localStorage` key `timbang.activeSessionId`. Jika daftar session sudah dimuat dan id tidak ditemukan, otomatis dikosongkan |
| `useSessions` | `useQuery({ queryKey: ['sessions'], queryFn: listSessions })` |
| `useSessionBundle` | `useQuery({ queryKey: ['bundle', id], queryFn: () => fetchBundle(id), enabled: Boolean(id) })` |
| `useWorkflow` | Menggabungkan session aktif, bundle, `calculateAhp`, `calculateTopsis`, `getStatus`, `getBlockers`, `getSteps` dengan `useMemo`. Mengembalikan `{ isLoading, session, bundle, ahp, decisionMatrix, topsis, status, blockers, steps }` (`decisionMatrix` = X urut position, dipakai inspektor TOPSIS). `topsis` null bila AHP belum konsisten atau matriks belum lengkap |

Mutasi memakai `useMutation` di halaman yang membutuhkan, lalu `invalidateQueries` untuk `['bundle', id]` dan, bila jumlah kriteria/alternatif berubah atau session diubah, `['sessions']`. Toast sukses/gagal memakai `sonner`.

---

## 9. Status Alur dan Gating

### 9.1 Peta menu ke stage
| Menu | Stage |
|------|-------|
| Dashboard, Manajemen Session, Istilah | selalu terbuka |
| Kriteria, Alternatif | `session` |
| Matriks Penilaian, Perhitungan AHP | `matrix` |
| Perhitungan TOPSIS, Hasil Ranking | `topsis` |

### 9.2 Aturan
| Kondisi | Efek |
|---------|------|
| Tidak ada session aktif | Semua menu ber-stage terkunci |
| Kriteria < 3 atau > 10 | Matriks Penilaian dan AHP terkunci (dan otomatis TOPSIS, Ranking) |
| Alternatif < 2 | TOPSIS dan Ranking terkunci |
| Matriks belum 100% terisi | TOPSIS dan Ranking terkunci |
| Perbandingan AHP belum lengkap | TOPSIS dan Ranking terkunci |
| CR > 0,10 | TOPSIS dan Ranking terkunci. Halaman AHP tetap bisa direvisi |

### 9.3 Perilaku UI
- `StageGate stage="..."` membungkus isi halaman. Saat bundle dimuat: skeleton. Jika ada blocker: `LockedPanel` (ikon gembok, judul "Menu ini masih terkunci", daftar blocker masing-masing dengan tombol ke halaman tujuan).
- Sidebar: menu yang terkunci tampil redup dengan ikon gembok kecil, tetap bisa diklik.
- Perubahan data langsung memengaruhi gating karena semua dihitung ulang dari bundle terbaru (D4).

### 9.4 Dampak perubahan (otomatis karena D4)
| Aksi | Dampak |
|------|--------|
| Tambah kriteria | Pasangan AHP baru belum ada dan sel baru kosong, TOPSIS terkunci sampai dilengkapi |
| Hapus kriteria | Nilai dan perbandingan terkait ikut terhapus. Toast: "Kriteria dihapus. Perbandingan AHP dihitung ulang dari kriteria yang tersisa." |
| Ubah benefit/cost | A+/A−, jarak, V, dan peringkat berubah. Bobot AHP tetap |
| Ubah nilai matriks atau impor CSV | Semua hasil TOPSIS berubah. Sel dikosongkan membuat TOPSIS terkunci |
| Simpan ulang perbandingan AHP | Bobot, CR, dan TOPSIS berubah. CR > 0,10 mengunci TOPSIS |

---

## 10. Rute dan Halaman

| Path | Halaman | Gate |
|------|---------|------|
| `/` | redirect ke `/dashboard` | |
| `/dashboard` | DashboardPage | |
| `/sessions` | SessionsPage | |
| `/criteria` | CriteriaPage | session |
| `/alternatives` | AlternativesPage | session |
| `/assessments` | AssessmentsPage | matrix |
| `/ahp` | AhpPage | matrix |
| `/topsis` | TopsisPage | topsis |
| `/ranking` | RankingPage | topsis |
| `/istilah` | GlossaryPage | |
| `*` | NotFoundPage | |

Judul tab browser: `<Judul Halaman> | Timbang`.

---

## 11. Spesifikasi CSV

**Header**: `kode_alternatif;nama_alternatif;<kode kriteria 1>;…;<kode kriteria n>` (urut `position`).

| Fitur | Perilaku |
|-------|----------|
| Template | Header + satu baris per alternatif yang sudah ada (kode, nama, sel nilai kosong). Nama file `template_matriks_<slug-session>.csv` |
| Ekspor | Sama dengan template, sel berisi nilai saat ini. Nama `matriks_<slug-session>.csv` |
| Format tulis | Delimiter `;`, desimal koma, tanpa pemisah ribuan, diawali BOM UTF-8 (langsung rapi dibuka di Excel berlocale Indonesia) |
| Format baca | BOM dibuang. Delimiter dideteksi dari baris header: jumlah `;` lebih banyak dari `,` → `;`, selain itu `,` |
| Angka (delimiter `;`) | Trim. Bentuk `709.785` atau `1.234,5` (titik ribuan valid) diterima. Koma sebagai desimal |
| Angka (delimiter `,`) | Titik sebagai desimal, tanpa pemisah ribuan |
| Validasi angka | Harus ≥ 0. Gagal → `Baris {line}, kolom {kode}: "{nilai}" bukan angka yang valid` |
| Mode `update_only` | Hanya alternatif yang sudah ada. Tidak ditemukan → error baris |
| Mode `upsert` | Alternatif yang belum ada dibuat otomatis |

**Aturan pencocokan baris**
1. `kode_alternatif` terisi dan ada di session → alternatif itu (kolom nama diabaikan).
2. `kode_alternatif` terisi dan belum ada → (upsert) alternatif baru dengan kode itu. `nama_alternatif` wajib. Nama sudah dipakai alternatif lain → error.
3. `kode_alternatif` kosong → cocokkan `nama_alternatif` (tidak peka huruf besar/kecil). Tidak ketemu → (upsert) buat baru dengan kode otomatis `A{angka kode terbesar + 1}`.
4. Sel nilai kosong = **tidak diubah**.
5. Baris kosong dilewati. Alternatif yang sama muncul dua kali → error. Maksimal 1000 baris data.
6. Error header: kolom `kode_alternatif` tidak ada, kolom kriteria hilang, kolom tidak dikenal.

**Alur**: pilih file → `parseCsv` (fungsi murni di `src/lib/csv.js`, memakai papaparse) menghasilkan `{ rows, errors, summary }` → Dialog Pratinjau → **Terapkan** hanya bisa ditekan jika tidak ada error → buat alternatif baru dengan `createAlternativesMany` (position berurutan) → `upsertCells` → invalidate → toast. Jika langkah upsert gagal setelah alternatif baru dibuat, tampilkan error dan biarkan alternatif tersebut (pengguna bisa mengimpor ulang).

Fungsi murni di `csv.js`: `detectDelimiter(headerLine)`, `parseCsvNumber(text, delimiter)`, `parseCsv(text, context)`, `buildCsv(rows, criteria, { withValues })`, `slugify(name)`. Pengunduhan file (Blob) dilakukan di komponen halaman.

**CSV Kriteria dan Alternatif** (keputusan pengguna 2026-12-14, dikerjakan di Prompt 10 bersama CSV matriks, detail di spec 08)
- Halaman Kriteria dan Alternatif masing-masing punya Impor CSV (dengan pratinjau) dan Unduh template. Format tulis dan baca sama dengan CSV matriks.
- Header Kriteria: `kode;nama;satuan;jenis;deskripsi`. Header Alternatif: `kode;nama;deskripsi`.
- Kode sudah ada di session → data diperbarui. Kode belum ada → dibuat baru. Kode kosong → kode otomatis `nextCode`. Pratinjau menandai Baru/Diperbarui dan validasi mengikuti spec 06 (kriteria total maksimal 10).

---

## 12. UI per Halaman

Tampilan mengikuti `DESIGN.md`. Bagian ini mengatur **isi**. Semua teks UI berbahasa Indonesia natural (lihat Lampiran B dan `DESIGN.md` Bagian 9).

### 12.1 Layout
- Shell mengikuti referensi: kanvas abu, bingkai putih membulat, sidebar kiri, area konten berlatar panel.
- **Sidebar**: logo + "Timbang" + subjudul kecil "SPK AHP dan TOPSIS". Grup menu:
  - **Menu**: Dashboard (`LayoutDashboard`), Manajemen Session (`Layers`), Kriteria (`ListChecks`), Alternatif (`Building2`), Matriks Penilaian (`Table2`)
  - **Perhitungan**: Perhitungan AHP (`Scale`), Perhitungan TOPSIS (`Calculator`), Hasil Ranking (`Trophy`)
  - **Lainnya**: Istilah (`BookOpen`)
- Item aktif: teks dan ikon hijau + indikator batang di tepi kiri. Saat collapsed hanya ikon, tooltip nama menu.
- **Kartu Session Aktif** di bagian bawah sidebar (kartu gelap seperti kartu "Download our Mobile App" di referensi): label "Session aktif", nama session, tombol "Ganti session". Tanpa session: "Belum ada session aktif" + tombol "Pilih session". Collapsed: ikon `Layers` dengan tooltip.
- **Topbar**: tombol collapse sidebar, judul halaman, chip nama session aktif di kanan yang membuka dropdown untuk mengganti session tanpa pindah halaman (spec 03).
- **Footer** konten: `© 2026 Kelompok 2 SPK · Timbang, aplikasi SPK AHP dan TOPSIS`.

### 12.2 Dashboard
- PageHeader: "Dashboard", deskripsi "Ringkasan alur perhitungan dan hasil pada session aktif."
- Baris 4 `StatCard`:
  1. **Peringkat 1** (kartu hero hijau): nama alternatif + `V = 0,9787`. Belum siap: "Belum ada hasil".
  2. **Kriteria**: jumlah + keterangan "Minimal 3, maksimal 10".
  3. **Alternatif**: jumlah + "Minimal 2".
  4. **Konsistensi AHP**: nilai CR + `StatusPill` (Konsisten/Tidak konsisten/Belum dihitung).
  Setiap kartu punya tombol ikon panah ke halaman terkait.
- **Progres alur**: `HalfGauge` (x dari 6 tahap selesai, sisa berpola arsir) + daftar 6 langkah (selesai: centang hijau, current: ditandai, pending: abu arsir). Tiap langkah adalah link.
- **Bobot kriteria (AHP)**: `PillBarChart` vertikal, satu pil per kriteria, label persen di atas. Kriteria berbobot terbesar berwarna paling gelap.
- **5 teratas** dan **3 terbawah**: daftar ringkas (peringkat, kode, nama, V) dengan tombol "Lihat semua" ke Hasil Ranking.
- Tanpa session aktif: `EmptyState` "Belum ada session aktif" + tombol "Buka Manajemen Session". Data belum siap: pesan singkat berisi langkah berikutnya dari `steps`.

### 12.3 Manajemen Session
- Tabel: nama, deskripsi, jumlah kriteria, jumlah alternatif, tanggal dibuat, badge "Aktif".
- Aksi baris: tombol ikon **Ubah** (Dialog) dan **Hapus** (ConfirmDialog yang menyebut nama session dan menjelaskan seluruh datanya ikut terhapus) selalu terlihat. Tombol titik tiga "Aksi lain" membuka menu berisi **Aktifkan** (hanya session yang tidak aktif) dan **Muat preset BPS Jateng 2025** (hanya session kosong). Tanpa isi menu, tombol titik tiga disembunyikan tetapi tempatnya tetap.
- Tombol "Buat session" (Dialog: nama, deskripsi, checkbox "Langsung isi dengan data BPS Jateng 2025"). Pengguna tetap di Manajemen Session. Jika belum ada session aktif, session baru langsung aktif. Jika sudah ada, session aktif tidak berubah dan toast "Session dibuat." memiliki tombol **Aktifkan**.
- Menghapus session yang sedang aktif mengosongkan session aktif.

### 12.4 Kriteria
- Indikator "{n} kriteria · minimal 3, maksimal 10".
- Tabel: checkbox, kode, nama, satuan, jenis (Select Benefit/Cost), deskripsi (dipotong, tooltip untuk teks lengkap), ikon hapus.
- **Edit inline** (`InlineEditCell`): klik sel kode, nama, satuan, atau deskripsi → input. Enter atau blur menyimpan, Escape membatalkan. Error validasi atau database tampil di bawah sel. Jenis berupa Select yang langsung tersimpan saat diganti.
- **Baris input** (`DraftRows`): tombol "Tambah kriteria" di header memunculkan baris input di bawah tabel (sebelumnya tidak ada baris input). Kode terisi otomatis `C{angka terbesar + 1}` lewat `nextCode(prefix, codes)` di `src/lib/utils.js` (dipakai juga oleh Alternatif dan impor CSV). Tiap baris punya ikon tambah baris dan hapus baris. "Simpan {n} kriteria" memvalidasi semua baris lalu menyimpannya dalam satu request. Total kriteria + baris input maksimal 10.
- **Impor CSV** kriteria: lihat Bagian 11 dan spec 08 (Prompt 10).
- **Hapus**: ikon per baris atau checkbox + "Hapus terpilih". ConfirmDialog memperingatkan nilai matriks dan perbandingan AHP terkait ikut terhapus.

### 12.5 Alternatif
- Indikator "{n} alternatif · minimal 2". Input cari (kode/nama). Tabel: checkbox, kode, nama, deskripsi, ikon hapus.
- Edit inline, baris input "Tambah alternatif" (kode otomatis `A{angka terbesar + 1}`, tanpa batas jumlah), impor CSV (spec 08), dan hapus satu atau banyak, sama dengan Kriteria. Hapus memperingatkan nilai matriks ikut terhapus.

### 12.6 Matriks Penilaian
- Progres "{terisi} / {total} sel terisi" + bar.
- Grid alternatif × kriteria. Kolom pertama sticky (kode + nama). Header kriteria: kode, nama, satuan, badge jenis.
- Klik sel → input. Enter atau blur menyimpan, Escape membatalkan, kosong menghapus nilai. Input memakai `parseInputNumber` (koma desimal). Error tampil di bawah sel tanpa menyimpan. Sel kosong berlatar peringatan lembut. Nilai tampil dengan `fmtRaw` rata kanan.
- Tombol: Unduh template, Ekspor CSV, Impor CSV (Dialog: file + RadioGroup mode beserta penjelasannya → Dialog Pratinjau: ringkasan, daftar error, tabel 50 baris pertama dengan status Baru/Diperbarui, tombol Terapkan dan Batal).

### 12.7 Perhitungan AHP (urutan sama dengan sheet AHP Excel v3)
- Kartu referensi **Skala Saaty** (1 sampai 9 + kebalikan 1/x, penjelasan baris dibanding kolom).
- **Langkah 1 · Matriks perbandingan berpasangan (A)**: grid n×n. Diagonal terkunci `1`. Segitiga atas berupa Select 17 label (nilai awal: tersimpan, atau `1`). Segitiga bawah otomatis label kebalikan, hanya baca, ikut berubah saat Select diubah. Di sampingnya panel **Arti penilaian** (kalimat `describeJudgement` untuk tiap pasangan, mengikuti isi form). Tombol **Hitung dan simpan**. Badge "Belum disimpan" saat form berbeda dari data tersimpan.
- Hasil di bawah (dari data **tersimpan**, tampil jika perbandingan lengkap):
  - **Langkah 2 · Jumlah setiap kolom**: baris Σ kolom.
  - **Langkah 3 · Normalisasi matriks**: matriks ā + baris cek jumlah = 1.
  - **Langkah 4 · Bobot prioritas (w)**: tabel Kriteria, Nama, Jumlah baris, n, Bobot w, Bobot %, Urutan, dengan baris footer **Total** (Σw = 1 dan 100%, dari `weightSum`). Di bawah tabel tampil **Urutan bobot** berbentuk `C3 > C2 > C4 > C5 > C1` beserta persennya (tanda `=` bila bobot tampil sama).
  - **Langkah 5 · Uji konsistensi**: tabel (A·w)ᵢ, wᵢ, rasio dengan footer **Rata-rata rasio** = λ maks, lalu kartu λ maks, CI, RI, CR dan `StatusPill` besar: "Konsisten (CR ≤ 0,10)" atau "Tidak konsisten (CR > 0,10). Revisi penilaian di Langkah 1." disertai Alert penjelasan.
- Setiap langkah memakai `StepHeader` (nomor, judul, rumus ringkas KaTeX, satu kalimat arti) seperti baris Rumus dan Arti di Excel v3.

### 12.8 Perhitungan TOPSIS (urutan sama dengan sheet TOPSIS Excel v3)
Navigasi berupa Tabs bergaya segmented pill: Langkah 1 sampai 7. Tiap tab memakai `StepHeader`.
1. **Matriks keputusan (X)**: baris Jenis dan baris Bobot w di atas, lalu 35 baris nilai (`fmtRaw`).
2. **Pembagi normalisasi**: baris Σx² dan √Σx² per kriteria.
3. **Matriks ternormalisasi (R)** + baris cek Σr² = 1.
4. **Matriks ternormalisasi terbobot (Y)**, baris bobot di atas, badge jenis di header.
5. **Solusi ideal A+ dan A−**: baris Jenis, A+, A−, Pemilik nilai A+, Pemilik nilai A−.
6. **Jarak D+ dan D−**: tabel Kode, Nama, D+, D−. Rincian selisih kuadrat per kriteria ada di modal (klik D+ atau D−).
7. **Nilai preferensi V dan peringkat**: tabel Kode, Nama, D+, D−, D+ + D−, V, Peringkat.
Tabel lebar dibungkus `overflow-x-auto`, kolom pertama sticky, angka maksimal 4 desimal.

### 12.9 Hasil Ranking
- Input cari (kode/nama). Tabel: Peringkat, Kode, Nama, D+, D−, V (V bisa diinspeksi).
- Baris peringkat ≤ 5 berlatar hijau lembut, peringkat ≥ m−2 berlatar merah lembut (5 teratas menang jika tumpang tindih) + legenda.
- Dua `RankBarChart` horizontal: **10 teratas** dan **5 terbawah** (jika data kurang, tampilkan yang ada), sumbu kategori kode + nama, label nilai V.

### 12.10 Istilah (non-MVP, dikerjakan terakhir)
- Input cari + daftar istilah per grup (Umum, Indikator dan sumber data, AHP, TOPSIS). Tiap item: istilah, nama lengkap, arti, rumus (KaTeX jika ada), dipakai di halaman mana (link).
- Data dari `src/lib/glossary.js` (isi Lampiran A), yang juga dipakai tooltip singkatan.

---

## 13. Pola Detail Rumus (hover + klik)

- Tabel menampilkan angka yang dibulatkan ke **maksimal 4 desimal** seperti Excel v3, nol di belakang koma dibuang (`15,0500` tampil `15,05`, `15,0000` tampil `15`). Perhitungan internal tetap presisi penuh.
- `InspectCell` membungkus angka hasil (`button` dengan gaya DESIGN.md: latar hijau sangat muda saat hover, cursor pointer, focus ring).
  - **Hover** (Tooltip, jeda ±300 ms): rumus umum (KaTeX) + teks kecil "Klik untuk melihat substitusi angka".
  - **Klik**: `InspectDialog` berisi (1) judul dan arti angka, (2) **Rumus umum**, (3) **Substitusi angka** baris demi baris, (4) **Hasil**: presisi penuh (`fmtFull`) dan nilai tampil, (5) catatan "Angka substitusi dibulatkan 4 desimal agar mudah dibaca. Hasil dihitung dari presisi penuh."
- `InspectProvider` menyimpan hasil hitung halaman (`ahp`, `topsis`, kriteria, alternatif) dan state dialog. `Latex.jsx` memakai `katex.renderToString(latex, { displayMode, throwOnError: false })` dengan `useMemo`.
- Angka di LaTeX memakai `texNum` (koma desimal ditulis `{,}` agar KaTeX tidak menambah spasi). Nama kriteria/alternatif di-escape lewat `texText` (escape `\ { } _ ^ # % & $ ~`, dibungkus `\text{…}`).
- **Pemotongan suku**: jika suku > 6 (mis. m = 35), tampilkan 3 suku pertama, `\cdots`, suku terakhir. Jumlah kriteria (≤ 10) selalu tampil penuh.
- Inspektor hanya menyusun teks dari hasil `calc`. **Dilarang** menghitung ulang hasil di komponen.

| kind | Sel | Rumus umum | Substitusi |
|------|-----|------------|------------|
| `ahp.column_sum` | Σ kolom | `s_j=\sum_{i=1}^{n}a_{ij}` | `s_{j}=a_{1j}+\cdots+a_{nj}=s_j` |
| `ahp.normalized` | āᵢⱼ | `\bar a_{ij}=\dfrac{a_{ij}}{s_j}` | `\bar a_{ij}=\dfrac{a_{ij}}{s_j}=…` |
| `ahp.weight` | wᵢ | `w_i=\dfrac{1}{n}\sum_{j=1}^{n}\bar a_{ij}` | `w_{i}=\dfrac{\bar a_{i1}+\cdots+\bar a_{in}}{n}=…` |
| `ahp.weighted_sum` | (A·w)ᵢ | `(A\cdot w)_i=\sum_{j}a_{ij}\,w_j` | `(a_{i1})(w_1)+\cdots+(a_{in})(w_n)=…` |
| `ahp.ratio` | rasio | `\dfrac{(A\cdot w)_i}{w_i}` | `\dfrac{(A\cdot w)_i}{w_i}=…` |
| `ahp.lambda_max` | λ maks | `\lambda_{\max}=\dfrac{1}{n}\sum_{i}\dfrac{(A\cdot w)_i}{w_i}` | `\dfrac{r_1+\cdots+r_n}{n}=…` |
| `ahp.ci` | CI | `CI=\dfrac{\lambda_{\max}-n}{n-1}` | `\dfrac{λ-n}{n-1}=…` |
| `ahp.ri` | RI | `RI=\text{nilai tabel Saaty untuk } n` | `RI_{n}=…` + tabel RI n = 3 sampai 10 di deskripsi |
| `ahp.cr` | CR | `CR=\dfrac{CI}{RI}` | `\dfrac{CI}{RI}=…` + keterangan konsisten/tidak |
| `topsis.sum_squares` | Σx² | `\sum_{i=1}^{m}x_{ij}^{2}` | `x_{1j}^2+x_{2j}^2+x_{3j}^2+\cdots+x_{mj}^2=…` |
| `topsis.divisor` | √Σx² | `d_j=\sqrt{\sum_{i}x_{ij}^{2}}` | `\sqrt{Σ}=…` |
| `topsis.r` | rᵢⱼ | `r_{ij}=\dfrac{x_{ij}}{d_j}` | `\dfrac{x_{ij}}{d_j}=…` |
| `topsis.y` | yᵢⱼ | `y_{ij}=w_j\cdot r_{ij}` | `w_j\times r_{ij}=…` |
| `topsis.a_plus` | A+ⱼ | kasus max/min menurut jenis | `\max\{y_{1j},y_{2j},y_{3j},\cdots,y_{mj}\}=…` + nama pemilik nilai |
| `topsis.a_minus` | A−ⱼ | kebalikan A+ | idem |
| `topsis.d_plus` | D+ᵢ | `D_i^{+}=\sqrt{\sum_{j}(y_{ij}-A_j^{+})^{2}}` | `\sqrt{(y_{i1}-A_1^{+})^2+\cdots+(y_{in}-A_n^{+})^2}=…` |
| `topsis.d_minus` | D−ᵢ | `D_i^{-}=\sqrt{\sum_{j}(y_{ij}-A_j^{-})^{2}}` | idem dengan A− |
| `topsis.v` | Vᵢ | `V_i=\dfrac{D_i^{-}}{D_i^{+}+D_i^{-}}` | `\dfrac{D^{-}}{D^{+}+D^{-}}=…` |

Semua simbol di atas ditulis dengan nilai aktual memakai `texNum`.

**Tooltip singkatan** (`TermHeader`): header tabel yang memuat singkatan (X, R, Y, A+, A−, D+, D−, V, w, Σ kolom, ā, (A·w), λ maks, CI, RI, CR, Σx², √Σx²) diberi garis bawah putus-putus, hover menampilkan nama lengkap + arti singkat dari `glossary.js` (field `short`).

---

## 14. Benchmark dan Tes

### 14.1 Benchmark AHP (BPS Jateng 2025)
Input segitiga atas: C1–C2 `1/4`, C1–C3 `1/5`, C1–C4 `1/3`, C1–C5 `1/2`, C2–C3 `1/2`, C2–C4 `2`, C2–C5 `3`, C3–C4 `3`, C3–C5 `4`, C4–C5 `2`.

| Besaran | Nilai (toleransi tes 1e-6) |
|---------|---------------------------|
| Σ kolom | 15,000000 · 4,083333 · 2,283333 · 6,833333 · 10,500000 |
| Bobot w | C1 0,062376 · C2 0,261788 · C3 0,416212 · C4 0,161050 · C5 0,098573 (Σ = 1) |
| (A·w) | 0,314036 · 1,337219 · 2,129113 · 0,814957 · 0,495167 |
| Rasio | 5,034529 · 5,108022 · 5,115447 · 5,060258 · 5,023360 |
| λ maks | **5,068323** |
| CI | **0,017081** |
| RI (n = 5) | **1,12** |
| CR | **0,015251**, konsisten. Tampil di UI: **0,0153** |

Matriks ternormalisasi ā (6 desimal):
```
C1: 0.066667 0.061224 0.087591 0.048780 0.047619
C2: 0.266667 0.244898 0.218978 0.292683 0.285714
C3: 0.333333 0.489796 0.437956 0.439024 0.380952
C4: 0.200000 0.122449 0.145985 0.146341 0.190476
C5: 0.133333 0.081633 0.109489 0.073171 0.095238
```

### 14.2 Benchmark TOPSIS (35 kab/kota, dataset Bagian 6)
| Peringkat | Alternatif | V (toleransi 5e-5) | Tampil di UI |
|-----------|-----------|---|---|
| 1 | A29 Kab. Brebes | 0,978657 | 0,9787 |
| 2 | A27 Kab. Pemalang | 0,738157 | 0,7382 |
| 3 | A2 Kab. Banyumas | 0,731528 | 0,7315 |
| 4 | A5 Kab. Kebumen | 0,693394 | 0,6934 |
| 5 | A1 Kab. Cilacap | 0,613162 | 0,6132 |
| 33 | A34 Kota Pekalongan | 0,175057 | 0,1751 |
| 34 | A30 Kota Magelang | 0,137663 | 0,1377 |
| 35 | A32 Kota Salatiga | 0,074303 | 0,0743 |

Tambahan: D+ Brebes 0,002857 dan D− Brebes 0,131025. Ada 35 peringkat unik 1 sampai 35. Semua V di rentang [0, 1].

### 14.3 Referensi kecil TOPSIS (hitung manual, sudah diverifikasi)
X (4 alternatif × 3 kriteria), bobot `[0.5, 0.3, 0.2]`, jenis `[benefit, benefit, cost]`:
```
A1: 250 16 12
A2: 200 16  8
A3: 300 32 16
A4: 275 32  8
```
| Besaran | Nilai (toleransi 1e-6) |
|---------|-------|
| Σx² | 268125 · 2560 · 528 |
| Pembagi | 517,807879 · 50,596443 · 22,978251 |
| R | A1 [0,482805; 0,316228; 0,522233] · A2 [0,386244; 0,316228; 0,348155] · A3 [0,579365; 0,632456; 0,696311] · A4 [0,531085; 0,632456; 0,348155] |
| Y | A1 [0,241402; 0,094868; 0,104447] · A2 [0,193122; 0,094868; 0,069631] · A3 [0,289683; 0,189737; 0,139262] · A4 [0,265543; 0,189737; 0,069631] |
| A+ | [0,289683; 0,189737; 0,069631] |
| A− | [0,193122; 0,094868; 0,139262] |
| D+ | 0,111996 · 0,135366 · 0,069631 · 0,024140 |
| D− | 0,059524 · 0,069631 · 0,135366 · 0,138178 |
| V | 0,347039 · 0,339668 · 0,660332 · 0,851279 |
| Peringkat | **A1 = 3, A2 = 4, A3 = 2, A4 = 1** (order = [3, 2, 0, 1]) |

Catatan: spec versi sebelumnya salah menulis peringkat kasus ini. Nilai di atas sudah dihitung ulang dan benar.

### 14.4 Kasus AHP tambahan
| Kasus | Input | Ekspektasi |
|-------|-------|------------|
| Identitas n = 3 | semua pasangan `1` | w = 0,333333 ×3, λ maks = 3, CI = 0, CR = 0, konsisten |
| Siklik n = 3 | (1,2) = `9`, (1,3) = `1/9`, (2,3) = `9` | w = 0,333333 ×3, λ maks = 10,111111, CI = 3,555556, CR = 6,130268, **tidak konsisten** |
| Ukuran tidak valid | matriks 2×2 atau 11×11 | `RangeError` |
| `buildMatrix` | satu pasangan hilang | `null` |

### 14.5 Tes unit (Vitest, dasar saja)
| File | Cakupan |
|------|---------|
| `ahp.test.js` | `parseSaaty`, `inverseLabel`, `buildMatrix`, benchmark 14.1 (dari `src/data/bps_jateng_2025.json`), kasus 14.4 |
| `topsis.test.js` | referensi kecil 14.3, benchmark 14.2, pemecahan seri V oleh indeks |
| `format.test.js` | contoh-contoh tabel 7.5 |
| `csv.test.js` | `detectDelimiter`, `parseCsvNumber` (`709.785` → 709785, `6,93` → 6,93, nilai invalid), header error, `buildCsv` memakai `;`, koma desimal, BOM |
| `workflow.test.js` | blocker tanpa session, kriteria < 3, matriks belum penuh, CR > 0,10, semua siap → blocker topsis kosong, tepat satu `current` di `getSteps` |

### 14.6 Tes E2E (Playwright)
- `playwright.config.js`: `testDir: 'e2e'`, `workers: 1`, `fullyParallel: false`, `retries: 0`, `timeout: 300000`, `use: { baseURL: 'http://localhost:5173', headless: false, viewport: null, launchOptions: { slowMo: 1000, args: ['--start-maximized'] }, trace: 'retain-on-failure' }`, project `chromium` (`browserName: 'chromium'`), `webServer: { command: 'npm run dev', url: 'http://localhost:5173', reuseExistingServer: true }`. Muat `.env` dengan `import 'dotenv/config'`. Jendela dibuka maksimal dan halaman mengikuti ukuran layar agar tidak terpotong di layar laptop.
- `e2e/helpers.js`: `snap(page, testName, label)` menyimpan screenshot full page ke `e2e/screenshots/<testName>/<NN>-<label>.png` (NN bertambah otomatis), lalu berhenti 2 detik agar langkah itu sempat terlihat. `cleanupE2eSessions()` menghapus semua session dengan nama berawalan `E2E ` lewat supabase-js (dipanggil `beforeAll` dan `afterAll`).
- Pakai locator berbasis role/label/teks. `data-testid` hanya untuk: `ahp-cr`, `matrix-progress`, `cell-<kodeAlt>-<kodeKrit>`, `rank-row-<peringkat>`.
- **`flow.spec.js`** (alur demo): Dashboard kosong → buat session `E2E Demo <timestamp>` dengan centang preset (tetap di Manajemen Session, session langsung aktif karena sebelumnya kosong) → buka Dashboard lewat sidebar, Peringkat 1 Kab. Brebes → Kriteria 5 baris, C5 Cost → Alternatif 10 baris di halaman 1 dari 35 (pagination), cari "Pekalongan" tersisa 2 → Matriks "175 / 175 sel terisi" → AHP: CR `0,0153`, status Konsisten, klik bobot C3 membuka modal berisi `0,4162` → TOPSIS Langkah 7: V Brebes `0,9787`, hover menampilkan tooltip rumus, klik membuka modal → Ranking: baris 1 Kab. Brebes, baris 35 Kota Salatiga `0,0743`. Screenshot di setiap langkah.
- **`gating.spec.js`**: buat session `E2E Gating <timestamp>` kosong → Matriks dan TOPSIS terkunci → tambah 3 kriteria dan 2 alternatif lewat baris input (tombol Tambah kriteria/alternatif) → isi 6 sel lewat edit langsung → simpan AHP semua `1` → TOPSIS terbuka → ubah AHP menjadi siklik (`9`, `1/9`, `9`) → TOPSIS terkunci dengan pesan CR → kembalikan semua `1` → terbuka lagi. Screenshot di setiap langkah.
- Jika tes gagal: perbaiki **kode aplikasi**, bukan tes. Tes hanya boleh diubah jika bertentangan dengan spec, dan itu harus ditanyakan dulu.

---

## 15. Definition of Done dan Skrip Demo

**Definition of Done**
- `supabase/schema.sql` sudah dijalankan, `.env` terisi, `npm run dev` berjalan.
- `npm run lint`, `npm run format:check`, `npm run build`, `npm test` lulus. `npm run test:e2e` lulus dengan screenshot lengkap.
- Tidak ada `tailwind.config.js` dan `postcss.config.js`.
- Benchmark 14.1 dan 14.2 identik dengan Excel v3, termasuk tampilan pembulatan 4 desimal berkoma (nol di belakang koma dibuang).
- Semua aturan Bagian 9 berlaku. Tidak ada fitur out of scope.
- Setiap sel hasil utama AHP/TOPSIS memiliki tooltip (hover) dan modal (klik) dengan LaTeX yang benar.
- Tidak ada teks UI yang memakai tanda pisah panjang atau titik koma penghubung.
- Deploy Vercel bisa diakses dan memakai env yang benar.

**Skrip demo EAS (±8 menit)**
1. Manajemen Session → buat `Demo Final` + centang data BPS Jateng 2025, lalu aktifkan (otomatis jika belum ada session aktif).
2. Dashboard: progres 6 tahap selesai, Peringkat 1 Kab. Brebes, bobot kriteria.
3. Kriteria dan Alternatif: 5 kriteria (4 benefit, 1 cost), 35 alternatif.
4. Matriks Penilaian: `175 / 175 sel terisi`, tunjukkan ekspor CSV.
5. Perhitungan AHP: Langkah 1 sampai 5, arti penilaian, hover lalu klik bobot C3 dan CR (0,0153, konsisten).
6. Perhitungan TOPSIS: Langkah 1 sampai 7, klik rᵢⱼ, yᵢⱼ, D+, dan V Brebes.
7. Hasil Ranking: 5 teratas, 3 terbawah, grafik.
8. Gating: ubah satu pasangan AHP jadi tidak konsisten → TOPSIS terkunci, kembalikan → terbuka.
9. (Opsional) Istilah: cari "D+".

---

## Lampiran A: Isi Glosarium (Istilah)

Dipakai `src/lib/glossary.js`. Field: `term`, `name`, `short` (tooltip, maks ±12 kata), `long` (halaman Istilah), `formula` (LaTeX, opsional), `group`, `page` (path halaman terkait). Teks boleh dirapikan sedikit tetapi maknanya tetap, tanpa tanda pisah panjang dan tanpa titik koma.

| group | term | name | short | long | formula |
|-------|------|------|-------|------|---------|
| Umum | SPK | Sistem Pendukung Keputusan | Sistem yang membantu mengurutkan pilihan | Sistem berbasis komputer yang membantu pengambil keputusan memilih atau mengurutkan pilihan. Keputusan akhir tetap di tangan manusia. | |
| Umum | MADM | Multi-Attribute Decision Making | Metode memilih alternatif dari banyak kriteria | Kelompok metode untuk memilih atau mengurutkan alternatif berdasarkan beberapa kriteria sekaligus. AHP dan TOPSIS termasuk di dalamnya. | |
| Umum | AHP | Analytical Hierarchy Process | Metode penentu bobot kriteria | Metode untuk menentukan bobot kriteria dari penilaian perbandingan berpasangan, lengkap dengan uji konsistensi (Saaty, 1980). | |
| Umum | TOPSIS | Technique for Order Preference by Similarity to Ideal Solution | Metode pemeringkatan berdasarkan jarak ke solusi ideal | Alternatif terbaik adalah yang paling dekat ke solusi ideal positif dan paling jauh dari solusi ideal negatif (Hwang dan Yoon, 1981). | |
| Umum | Session | Ruang kerja | Wadah satu studi kasus | Ruang kerja terpisah yang berisi kriteria, alternatif, matriks penilaian, dan perbandingan AHP. Session aktif disimpan per browser. | |
| Umum | Alternatif | Pilihan yang diurutkan | Pilihan yang dinilai dan diurutkan | Pada studi kasus ini, 35 kabupaten/kota di Jawa Tengah. | |
| Umum | Kriteria | Aspek penilaian | Aspek yang dipakai untuk menilai alternatif | Pada studi kasus ini ada lima kriteria, C1 sampai C5. | |
| Umum | Benefit | Kriteria keuntungan | Makin besar nilainya, makin diprioritaskan | Makin besar nilainya, makin diprioritaskan. Pada kasus ini artinya makin perlu ditangani. | |
| Umum | Cost | Kriteria biaya | Makin kecil nilainya, makin diprioritaskan | Makin kecil nilainya, makin diprioritaskan. | |
| Indikator | GK | Garis Kemiskinan (C1) | Batas pengeluaran minimum per kapita per bulan | Batas pengeluaran minimum per kapita per bulan. Penduduk di bawah batas ini tergolong miskin. Satuan Rp/kapita/bulan. | |
| Indikator | JPM | Jumlah Penduduk Miskin (C2) | Banyaknya penduduk di bawah garis kemiskinan | Banyaknya penduduk di bawah garis kemiskinan, dalam ribu jiwa. | |
| Indikator | P0 | Persentase Penduduk Miskin (C3) | Proporsi penduduk miskin di suatu wilayah | Proporsi penduduk miskin terhadap seluruh penduduk wilayah, disebut juga Headcount Index. | |
| Indikator | TPT | Tingkat Pengangguran Terbuka (C4) | Persentase penganggur dalam angkatan kerja | Persentase penganggur terhadap jumlah angkatan kerja. | |
| Indikator | IPM | Indeks Pembangunan Manusia (C5) | Indeks kesehatan, pendidikan, dan standar hidup | Indeks gabungan umur harapan hidup, pendidikan, dan standar hidup layak. Skala 0 sampai 100. | |
| Indikator | BPS | Badan Pusat Statistik | Sumber resmi seluruh data | Lembaga resmi penyedia data statistik. Seluruh data alternatif berasal dari BPS Provinsi Jawa Tengah. | |
| Indikator | Susenas | Survei Sosial Ekonomi Nasional | Survei sumber data GK, JPM, dan P0 | Survei BPS yang menghasilkan data GK, JPM, dan P0 (periode Maret). | |
| Indikator | Sakernas | Survei Angkatan Kerja Nasional | Survei sumber data TPT | Survei BPS yang menghasilkan data TPT (periode Agustus). | |
| AHP | A, aᵢⱼ | Matriks perbandingan berpasangan | Tingkat kepentingan kriteria baris dibanding kolom | aᵢⱼ menunjukkan seberapa penting kriteria baris i dibanding kriteria kolom j. Diagonal bernilai 1 dan aⱼᵢ = 1/aᵢⱼ. | `a_{ji}=\frac{1}{a_{ij}}` |
| AHP | Skala Saaty | Skala 1 sampai 9 | Skala penilaian kepentingan dua kriteria | 1 sama penting, 3 sedikit lebih penting, 5 lebih penting, 7 sangat lebih penting, 9 mutlak lebih penting. Angka 2, 4, 6, 8 adalah nilai tengah. | |
| AHP | Σ kolom | Jumlah kolom | Penjumlahan setiap kolom matriks A | Hasil penjumlahan setiap kolom matriks A, dipakai sebagai pembagi saat normalisasi. | `s_j=\sum_i a_{ij}` |
| AHP | ā | Matriks normalisasi | Nilai aᵢⱼ dibagi jumlah kolomnya | Setiap nilai aᵢⱼ dibagi jumlah kolomnya sehingga tiap kolom berjumlah 1. | `\bar a_{ij}=\frac{a_{ij}}{s_j}` |
| AHP | w | Bobot prioritas | Tingkat kepentingan akhir tiap kriteria | Rata-rata baris matriks normalisasi. Total semua bobot sama dengan 1. Bobot ini dipakai di TOPSIS. | `w_i=\frac{1}{n}\sum_j \bar a_{ij}` |
| AHP | n | Jumlah kriteria | Banyaknya kriteria yang dibandingkan | Banyaknya kriteria yang dibandingkan dalam matriks AHP. | |
| AHP | (A·w) | Jumlah terbobot | Baris matriks A dikali vektor bobot | Setiap baris matriks A dikalikan dengan vektor bobot lalu dijumlahkan. | `(A\cdot w)_i=\sum_j a_{ij}w_j` |
| AHP | λ maks | Lambda maksimum | Nilai eigen maksimum untuk uji konsistensi | Rata-rata dari (A·w)ᵢ dibagi wᵢ. Jika penilaian konsisten sempurna, nilainya sama dengan n. | `\lambda_{\max}=\frac{1}{n}\sum_i\frac{(A\cdot w)_i}{w_i}` |
| AHP | CI | Consistency Index | Besarnya penyimpangan dari konsistensi sempurna | Indeks konsistensi, mengukur seberapa jauh penilaian menyimpang dari konsisten sempurna. | `CI=\frac{\lambda_{\max}-n}{n-1}` |
| AHP | RI | Random Index | Nilai pembanding dari tabel Saaty | Nilai CI rata-rata dari matriks acak berukuran n. Untuk n = 5 nilainya 1,12. | |
| AHP | CR | Consistency Ratio | Penilaian layak dipakai jika CR ≤ 0,10 | Rasio konsistensi. Jika CR ≤ 0,10, penilaian dianggap konsisten dan bobot boleh dipakai. | `CR=\frac{CI}{RI}` |
| TOPSIS | X | Matriks keputusan | Nilai asli alternatif pada tiap kriteria | Data asli tiap alternatif pada tiap kriteria, diambil dari Matriks Penilaian. | |
| TOPSIS | Σx² | Jumlah kuadrat | Kuadrat semua nilai satu kriteria dijumlahkan | Semua nilai pada satu kriteria dikuadratkan lalu dijumlahkan. | `\sum_i x_{ij}^2` |
| TOPSIS | √Σx² | Pembagi normalisasi | Akar dari jumlah kuadrat | Akar dari jumlah kuadrat satu kriteria, dipakai sebagai pembagi di Langkah 3. | `d_j=\sqrt{\sum_i x_{ij}^2}` |
| TOPSIS | R | Matriks ternormalisasi | Nilai tanpa satuan agar kriteria sebanding | Nilai yang sudah tanpa satuan sehingga rupiah, persen, dan indeks bisa dibandingkan. | `r_{ij}=\frac{x_{ij}}{d_j}` |
| TOPSIS | Y | Matriks ternormalisasi terbobot | Nilai R yang sudah dikali bobot AHP | Nilai ternormalisasi yang dikalikan bobot AHP, sehingga kriteria penting berpengaruh lebih besar. | `y_{ij}=w_j\,r_{ij}` |
| TOPSIS | A+ | Solusi ideal positif | Gambaran wilayah yang paling perlu ditangani | Nilai terbaik tiap kriteria: maksimum untuk benefit, minimum untuk cost. | |
| TOPSIS | A− | Solusi ideal negatif | Gambaran wilayah yang paling tidak perlu ditangani | Kebalikan A+: minimum untuk benefit, maksimum untuk cost. | |
| TOPSIS | D+ | Jarak ke solusi ideal positif | Makin kecil, makin dekat ke kondisi paling perlu ditangani | Jarak alternatif ke A+. Makin kecil, makin tinggi prioritasnya. | `D_i^{+}=\sqrt{\sum_j (y_{ij}-A_j^{+})^2}` |
| TOPSIS | D− | Jarak ke solusi ideal negatif | Makin besar, makin jauh dari kondisi paling aman | Jarak alternatif ke A−. Makin besar, makin tinggi prioritasnya. | `D_i^{-}=\sqrt{\sum_j (y_{ij}-A_j^{-})^2}` |
| TOPSIS | V | Nilai preferensi | Skor akhir 0 sampai 1, makin besar makin prioritas | Skor akhir TOPSIS, sering ditulis Cᵢ. Makin mendekati 1, makin perlu diprioritaskan. | `V_i=\frac{D_i^{-}}{D_i^{+}+D_i^{-}}` |
| TOPSIS | Peringkat | Urutan prioritas | Urutan dari V terbesar | Urutan alternatif dari V terbesar. Peringkat 1 adalah prioritas tertinggi. | |

---

## Lampiran B: Teks UI Baku

Gunakan teks berikut apa adanya. Teks lain mengikuti gaya yang sama (`DESIGN.md` Bagian 9).

| Konteks | Teks |
|---------|------|
| Blocker tanpa session | "Pilih atau buat session terlebih dahulu." Tombol: "Buka Manajemen Session" |
| Blocker kriteria | "Kriteria harus 3 sampai 10. Saat ini ada {n} kriteria." Tombol: "Kelola kriteria" |
| Blocker alternatif | "Alternatif minimal 2. Saat ini ada {n} alternatif." Tombol: "Kelola alternatif" |
| Blocker matriks | "Matriks penilaian belum lengkap ({terisi} / {total} sel terisi)." Tombol: "Lengkapi matriks" |
| Blocker AHP belum lengkap | "Perbandingan AHP belum disimpan lengkap." Tombol: "Buka Perhitungan AHP" |
| Blocker AHP tidak konsisten | "Penilaian AHP belum konsisten (CR = {cr}, batasnya 0,10). Revisi perbandingan berpasangan." Tombol: "Revisi AHP" |
| Judul panel terkunci | "Menu ini masih terkunci" + "Selesaikan langkah berikut agar menu ini terbuka." |
| Toast simpan AHP | "Perbandingan AHP tersimpan." |
| Toast preset | "Data BPS Jateng 2025 berhasil dimuat." |
| Toast hapus kriteria | "Kriteria dihapus. Perbandingan AHP dihitung ulang dari kriteria yang tersisa." |
| Error input sel | "Gunakan koma untuk desimal dan tanpa pemisah ribuan." |
| Error angka negatif | "Nilai tidak boleh negatif." |
| Status AHP | "Konsisten (CR ≤ 0,10)" · "Tidak konsisten (CR > 0,10)" · "Belum dihitung" |
| Catatan modal rumus | "Angka substitusi dibulatkan 4 desimal agar mudah dibaca. Hasil dihitung dari presisi penuh." |
| Tooltip hover sel | "Klik untuk melihat substitusi angka" |
| Footer | "© 2026 Kelompok 2 SPK · Timbang, aplikasi SPK AHP dan TOPSIS" |
