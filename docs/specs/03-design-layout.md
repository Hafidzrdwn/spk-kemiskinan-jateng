# 03 · Design System, Layout, dan Rute
Status: selesai
Rujukan: tech spec bagian 3, 4.5, 10, 12.1, Lampiran B. DESIGN.md seluruhnya (terutama 2 sampai 6, 7.1, 8, 9, 10).

## 1. Tujuan
Token desain, komponen bersama, shell aplikasi (sidebar, topbar, footer), dan semua rute dengan halaman placeholder, sesuai referensi DESIGN.md.

## 2. Ruang lingkup
Masuk: `src/index.css`, restyle komponen shadcn (styling saja), 8 komponen `common`, 4 komponen `layout`, `App.jsx`, halaman placeholder, `useDocumentTitle`.
Tidak masuk: gating dan menu terkunci (spec 04), isi halaman (spec 05 sampai 13), grafik (spec 11, 12), dark mode.

## 3. File yang dibuat atau diubah
- `src/index.css`, `src/components/ui/*` (styling), `src/hooks/use-mobile.js` (breakpoint)
- `src/components/common/{PageHeader,SectionCard,StatCard,StatusPill,EmptyState,ConfirmDialog,SearchInput,StepHeader}.jsx`
- `src/components/layout/{AppLayout,AppSidebar,Topbar,SessionCard}.jsx`
- `src/lib/navigation.js` **(usulan)**
- `src/App.jsx`, `src/pages/*Page.jsx` (placeholder), `src/hooks/useDocumentTitle.js`

## 4. Kontrak data dan fungsi

### 4.1 Token (`src/index.css`)
Satu-satunya tempat nilai warna mentah. Didefinisikan di `@theme inline` sehingga tersedia sebagai utilitas Tailwind:
- Netral: `canvas, shell, panel, card, border, border-strong, ink, text, muted, subtle` (DESIGN 2.1). **(usulan)** token `text` diberi nama `--color-body` agar tidak bentrok dengan utilitas ukuran `text-*`.
- Brand: `brand-50` sampai `brand-950` (DESIGN 2.2).
- Status: `success`, `warning`, `danger`, `neutral`, masing-masing `-fg`, `-bg`, `-border` (DESIGN 2.3).
- Variabel shadcn di `:root` dipetakan sesuai DESIGN 2.4. Hanya light mode, tanpa blok `.dark`.
- Font `--font-sans`: Plus Jakarta Sans Variable lalu fallback DESIGN 3.
- Radius DESIGN 4 (`shell` 28, `panel` 22, `card` 20, `table` 14, `input` 12, `chip` 8). Bayangan `shell` dan `popover`.
- Utilitas: `bg-hatch` (DESIGN 7.1), `bg-hero` (gradien hero), `bg-session` (permukaan gelap + glow). Kelas `.num` = `tabular-nums`.

### 4.2 Komponen bersama (variasi lewat prop)
| Komponen | Prop |
|----------|------|
| `PageHeader` | `title`, `description`, `actions` |
| `SectionCard` | `title`, `action`, `children`, `className` |
| `StatCard` | `title`, `value`, `caption`, `chip`, `to`, `variant: 'default' \| 'hero'` |
| `StatusPill` | `status: 'success' \| 'warning' \| 'danger' \| 'neutral'`, `size: 'md' \| 'lg'`, `children` |
| `EmptyState` | `icon`, `title`, `description`, `action` |
| `ConfirmDialog` | `open`, `onOpenChange`, `title`, `description`, `confirmLabel`, `onConfirm`, `pending` |
| `SearchInput` | `value`, `onChange`, `placeholder` |
| `StepHeader` | `number`, `title`, `formula` (LaTeX), `meaning` |
| `useDocumentTitle(title)` | mengubah `document.title` menjadi `"<title> \| Timbang"` |

`StepHeader` memakai `Latex` dari spec 09. Sebelum spec 09 dikerjakan, `formula` ditampilkan sebagai teks biasa.

### 4.3 Navigasi **(usulan)** `src/lib/navigation.js`
Satu array grup `{ label, items: [{ title, path, icon, stage }] }` dipakai sidebar, breadcrumb topbar, dan menu terkunci (spec 04):
- Menu: Dashboard `/dashboard` (`LayoutDashboard`), Manajemen Session `/sessions` (`Layers`), Kriteria `/criteria` (`ListChecks`, session), Alternatif `/alternatives` (`Building2`, session), Matriks Penilaian `/assessments` (`Table2`, matrix)
- Perhitungan: Perhitungan AHP `/ahp` (`Scale`, matrix), Perhitungan TOPSIS `/topsis` (`Calculator`, topsis), Hasil Ranking `/ranking` (`Trophy`, topsis)
- Lainnya: Istilah `/istilah` (`BookOpen`)

### 4.4 Rute (`App.jsx`)
Satu rute layout `AppLayout` (memakai `<Outlet />`) berisi rute tech spec 10. `/` → `<Navigate to="/dashboard" replace />`. `*` → `NotFoundPage`.

## 5. Perilaku dan aturan
- Shell: canvas padding 16, shell putih radius 28 padding 12 gap 12, tinggi `min-h-[calc(100dvh-32px)]`, sidebar sticky, area konten scroll sendiri (DESIGN 5).
- Sidebar memakai shadcn `Sidebar` `collapsible="icon"`, lebar 248 px dan 76 px. Saat collapsed hanya ikon dengan tooltip nama menu. Di bawah 1024 px menjadi off-canvas (Sheet): `use-mobile.js` diubah ke query `(max-width: 1023px)`.
- Item aktif: teks dan ikon `brand-700` bobot 600 + batang 3 × 24 px `brand-600` di tepi kiri.
- Topbar: tombol collapse (`SidebarTrigger`), breadcrumb `Grup / Judul halaman` dari `navigation.js`, chip session aktif di kanan yang sekaligus pemicu dropdown "Ganti session" (tambahan 2026-12-14): daftar semua session (nama + "{n} kriteria · {m} alternatif", centang pada yang aktif, scroll jika panjang) dan item "Kelola session" ke `/sessions`. Memilih session memanggil `setActiveSessionId`, toast "Session {nama} sekarang aktif.", dan pengguna tetap di halaman yang sama (data halaman memuat ulang dengan skeleton). Tanpa session aktif chip bertuliskan "Pilih session". Chip disembunyikan hanya jika belum ada session sama sekali.
- `SessionCard` (sidebar bawah): label "Session aktif", nama session (maks 2 baris), tombol "Ganti session" ke `/sessions`. Tanpa session: "Belum ada session aktif" + tombol "Pilih session". Collapsed: ikon `Layers` dengan tooltip nama session.
- `TooltipProvider` membungkus `AppLayout`. `Toaster` memakai `theme="light"` tetap, `next-themes` dilepas dari `sonner.jsx` dan dependensi **(usulan)**.
- Komponen tidak berisi warna hex. Ikon `lucide-react` `strokeWidth` 1.75. Transisi 150 ms, hormati `prefers-reduced-motion`.
- Huruf minus pada label seperti A− dan D− memakai karakter `−` (U+2212), bukan tanda pisah.

## 6. UI
- Placeholder tiap halaman: `PageHeader` (judul + deskripsi Bagian 7) + `EmptyState` "Halaman ini sedang disiapkan." Placeholder diganti spec masing-masing.
- `NotFoundPage` **(usulan)**: `EmptyState` judul "Halaman tidak ditemukan", deskripsi "Alamat yang dibuka tidak tersedia.", tombol "Kembali ke Dashboard".
- Footer konten: teks footer Lampiran B, caption `muted`.

## 7. Teks UI
| Halaman | Judul | Deskripsi |
|---------|-------|-----------|
| Dashboard | Dashboard | Ringkasan alur perhitungan dan hasil pada session aktif. |
| Session | Manajemen Session | Kelola ruang kerja dan pilih session yang aktif di browser ini. **(usulan)** |
| Kriteria | Kriteria | Atur kriteria penilaian beserta jenisnya. **(usulan)** |
| Alternatif | Alternatif | Atur daftar alternatif yang akan diperingkat. **(usulan)** |
| Matriks | Matriks Penilaian | Isi nilai setiap alternatif pada tiap kriteria. **(usulan)** |
| AHP | Perhitungan AHP | Bandingkan kriteria secara berpasangan untuk mendapatkan bobot dan menguji konsistensinya. **(usulan)** |
| TOPSIS | Perhitungan TOPSIS | Langkah TOPSIS dari matriks keputusan sampai nilai preferensi. **(usulan)** |
| Ranking | Hasil Ranking | Urutan prioritas alternatif berdasarkan nilai preferensi V. **(usulan)** |
| Istilah | Istilah | Daftar istilah dan singkatan yang dipakai di aplikasi. **(usulan)** |

Sidebar: "Timbang", "SPK AHP dan TOPSIS", label grup "MENU", "PERHITUNGAN", "LAINNYA". Footer: "© 2026 Kelompok 2 SPK · Timbang, aplikasi SPK AHP dan TOPSIS".

## 8. Acceptance criteria
- AC-03-1 · Diberikan aplikasi dibuka di 1440 px, Ketika halaman mana pun tampil, Maka shell, sidebar, topbar, dan footer sesuai DESIGN 5 dan 6.
- AC-03-2 · Diberikan sidebar expanded, Ketika tombol collapse ditekan, Maka sidebar menjadi 76 px berisi ikon saja dan hover ikon menampilkan tooltip nama menu.
- AC-03-3 · Diberikan lebar layar di bawah 1024 px, Ketika halaman dibuka, Maka sidebar tersembunyi dan bisa dibuka sebagai panel off-canvas.
- AC-03-4 · Diberikan rute `/topsis`, Ketika dibuka, Maka item "Perhitungan TOPSIS" aktif (hijau + batang), breadcrumb "Perhitungan / Perhitungan TOPSIS", dan judul tab "Perhitungan TOPSIS | Timbang".
- AC-03-5 · Diberikan `/`, Ketika dibuka, Maka diarahkan ke `/dashboard`. Alamat tak dikenal menampilkan `NotFoundPage`.
- AC-03-6 · Diberikan session aktif, Ketika halaman tampil, Maka `SessionCard` dan chip topbar menampilkan nama session. Tanpa session tampil "Belum ada session aktif" dan tombol "Pilih session".
- AC-03-7 · Diberikan seluruh `src/**/*.jsx` selain `src/components/ui`, Ketika dicari pola warna hex, Maka tidak ada hasil.
- AC-03-8 · Diberikan tombol varian `default`, `outline`, `ghost`, `destructive`, `icon-circle`, `sm`, Ketika dirender, Maka gaya sesuai DESIGN 6.1.
- AC-03-9 · Diberikan dua session dan pengguna di halaman Kriteria, Ketika session lain dipilih dari dropdown chip topbar, Maka session aktif berganti, halaman tetap Kriteria, dan tabel menampilkan data session baru.

## 9. Tes
Semua AC dicek manual di browser (Prompt 5). AC-03-7 dicek dengan grep. AC-03-4 dan AC-03-5 ikut terlewati di E2E `flow.spec.js`. AC-03-9 dicek di browser bersama Prompt 10.

## 10. Pertanyaan terbuka
1. Setuju menambah `src/lib/navigation.js` (tidak ada di struktur tech spec 3) agar menu tidak ditulis dua kali?
2. Setuju token warna teks isi bernama `body` (utilitas `text-body`) karena `text` bentrok dengan utilitas ukuran Tailwind?
3. Setuju chip session di topbar disembunyikan saat tidak ada session aktif?
4. Setuju `Toaster` dikunci ke light dan `next-themes` dihapus?
5. Setuju deskripsi halaman dan teks `NotFoundPage` bertanda usulan?

## Riwayat perubahan
- 2026-12-14 · Draft awal (Prompt 2).
- 2026-12-14 · Atas permintaan pengguna: chip session di topbar menjadi dropdown untuk mengganti session dari halaman mana pun. Chip tampil "Pilih session" saat belum ada session aktif. AC-03-9 ditambah.
- 2026-12-14 · Perapian UI setelah review screenshot E2E: komponen shadcn di `src/components/ui` kini memakai `cn` dari `@/lib/utils` (alias di components.json). Paket `cn` sebelumnya membuang ukuran teks kustom seperti `text-label` dan `text-caption`. Semua dialog dibatasi setinggi layar dan bisa digulir. Scrollbar dibuat tipis dengan warna token, area konten dan sidebar memakai `scrollbar-gutter: stable` agar lebar tidak bergeser.
- 2026-12-15 · Atas permintaan pengguna: logo Timbang (`public/favicon.svg`) dipakai sebagai favicon dan logo sidebar. Batang indikator menu aktif kini satu elemen yang meluncur ke menu aktif. Konten halaman masuk dengan animasi bergantian saat pindah rute dan posisi gulir kembali ke atas. Semua animasi dimatikan saat `prefers-reduced-motion`. DESIGN.md 6.10 dan 8 diperbarui.
