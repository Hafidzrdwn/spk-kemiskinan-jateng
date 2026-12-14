# DESIGN.md · Design System Timbang

Design system ini diturunkan dari referensi UI dashboard bergaya "Donezo" (kanvas abu muda, bingkai putih membulat, kartu putih lega, hijau hutan sebagai warna utama, tombol pill, pola arsir untuk bagian yang belum terisi). Tujuannya: tampilan konsisten dan semua komponen bisa dipakai ulang di seluruh halaman.

Aturan teknis: token didefinisikan **sekali** di `src/index.css` (Tailwind v4 `@theme inline` + variabel semantik shadcn). Komponen memakai token, **bukan** nilai warna mentah. Light mode saja.

---

## 1. Prinsip

1. **Tenang dan lega.** Banyak ruang kosong, border tipis, tanpa bayangan tebal. Informasi padat tetapi tidak sesak.
2. **Satu warna utama.** Hijau hutan untuk aksi utama, status positif, dan penekanan data. Warna lain hanya untuk status.
3. **Angka adalah bintang.** Angka hasil memakai `tabular-nums`, rata kanan di tabel, ukuran besar di kartu ringkasan.
4. **Rumus muncul saat dibutuhkan.** Tabel tetap bersih. Detail rumus muncul lewat hover (tooltip) dan klik (modal).
5. **Bentuk membulat.** Kartu dan panel membulat besar, tombol dan chip berbentuk pill.

---

## 2. Warna

### 2.1 Netral dan permukaan
| Token | Hex | Pemakaian |
|-------|-----|-----------|
| `canvas` | `#E3E5E4` | Latar halaman di luar bingkai aplikasi |
| `shell` | `#FFFFFF` | Bingkai aplikasi |
| `panel` | `#F6F7F6` | Latar sidebar dan area konten |
| `card` | `#FFFFFF` | Kartu, tabel, dialog, topbar |
| `border` | `#ECEEEC` | Border kartu dan pemisah baris |
| `border-strong` | `#DDE1DE` | Border input, tombol ikon |
| `ink` | `#141A16` | Judul dan angka utama |
| `text` | `#3D4540` | Teks isi |
| `muted` | `#868C88` | Teks pendukung, label tabel |
| `subtle` | `#B3B9B5` | Placeholder, ikon nonaktif |

### 2.2 Hijau utama (`brand`)
| Token | Hex | Pemakaian |
|-------|-----|-----------|
| `brand-50` | `#EFF7F2` | Hover baris, latar InspectCell saat hover |
| `brand-100` | `#DDF0E4` | Latar sorot 5 teratas, badge Benefit |
| `brand-200` | `#BCE1CC` | Border lembut, outline sel saat hover |
| `brand-300` | `#8FCDAC` | Garis arsir, bar grafik lemah |
| `brand-400` | `#5FBB92` | Bar grafik terang, pil progres |
| `brand-500` | `#34A06F` | Focus ring, border input aktif |
| `brand-600` | `#227D52` | Indikator menu aktif, ikon status sukses |
| `brand-700` | `#1B6342` | Teks/ikon aktif, link |
| `brand-800` | `#155034` | **Tombol utama**, nomor langkah |
| `brand-900` | `#11462C` | Bar grafik terkuat, awal gradien hero |
| `brand-950` | `#0A2B1B` | Teks di atas latar hijau muda (kontras tinggi) |

- **Gradien hero** (kartu Peringkat 1): `linear-gradient(135deg, #11462C 0%, #1B6342 55%, #227D52 100%)`, teks putih.
- **Permukaan gelap** (kartu Session Aktif di sidebar): `#0C1F15` + glow `radial-gradient(circle at 80% 0%, rgba(34,125,82,.45), transparent 60%)`, teks putih.

### 2.3 Status
| Status | Teks | Latar | Border | Contoh pemakaian |
|--------|------|-------|--------|------------------|
| `success` | `#1B6342` | `#E3F2E8` | `#C5E4D1` | Konsisten, tahap selesai, toast sukses |
| `warning` | `#95600F` | `#FDF1D8` | `#F5DCA8` | Sel kosong, "Belum disimpan", belum dihitung |
| `danger` | `#B23A44` | `#FCE7E8` | `#F3C6CA` | Tidak konsisten, error, sorot 3 terbawah, hapus |
| `neutral` | `#5B635E` | `#F1F3F2` | `#E3E7E4` | Badge Cost, info netral |

### 2.4 Pemetaan ke variabel shadcn (`:root`)
`--background: panel` · `--foreground: ink` · `--card: card` · `--card-foreground: ink` · `--popover: card` · `--primary: brand-800` · `--primary-foreground: #FFFFFF` · `--secondary: panel` · `--secondary-foreground: ink` · `--muted: panel` · `--muted-foreground: muted` · `--accent: brand-50` · `--accent-foreground: brand-800` · `--destructive: danger teks` · `--border: border` · `--input: border-strong` · `--ring: brand-500` · `--chart-1..5: brand-900, brand-700, brand-500, brand-400, brand-300` · `--sidebar: panel` · `--sidebar-primary: brand-800` · `--sidebar-accent: #FFFFFF` · `--sidebar-border: border` · `--sidebar-ring: brand-500`.

---

## 3. Tipografi

Font: **Plus Jakarta Sans Variable** (`@fontsource-variable/plus-jakarta-sans`), fallback `ui-sans-serif, system-ui, sans-serif`. Semua angka hasil memakai `tabular-nums`.

| Peran | Ukuran / tinggi baris | Bobot | Catatan |
|-------|----------------------|-------|---------|
| Display (angka kartu ringkasan) | 40 / 44 | 600 | tracking `-0.02em` |
| H1 (judul halaman) | 28 / 34 | 600 | tracking `-0.01em` |
| H2 (judul bagian besar, judul dialog) | 18 / 26 | 600 | |
| Judul kartu | 15 / 22 | 600 | |
| Isi | 14 / 22 | 400 | |
| Kecil | 13 / 20 | 400–500 | sel tabel, tab |
| Caption | 12 / 16 | 500 | label header tabel, keterangan |
| Label grup | 11 / 14 | 600 | huruf kapital, tracking `0.08em`, warna `muted` (mis. "MENU") |

---

## 4. Ruang, Radius, Border, Bayangan

- **Spasi**: kelipatan 4 px. Padding kartu 20 px. Jarak antar kartu 16 px. Padding area konten 24 px. Jarak judul halaman ke konten 24 px.
- **Radius**: bingkai aplikasi 28 px · panel (sidebar, area konten) 22 px · kartu dan dialog 20 px · tabel dalam kartu 14 px · input dan select 12 px · chip kecil 8 px · tombol, tab, status pill `9999px`.
- **Border**: 1 px `border` untuk kartu. Input dan tombol ikon 1 px `border-strong`. Tombol outline 1,5 px `brand-800`.
- **Bayangan**: kartu tanpa bayangan. Bingkai aplikasi `0 1px 2px rgba(20,26,22,.04)`. Dialog dan popover `0 12px 32px rgba(20,26,22,.12)`.

---

## 5. Layout Shell

```
┌ canvas (padding 16) ─────────────────────────────────────────────────┐
│ ┌ shell (putih, radius 28, padding 12, gap 12) ────────────────────┐ │
│ │ ┌ sidebar (panel, radius 22, lebar 248 / 76) ┐ ┌ main (panel) ──┐ │ │
│ │ │ logo + nama                                 │ │ topbar (kartu)│ │ │
│ │ │ MENU / PERHITUNGAN / LAINNYA                │ │ konten        │ │ │
│ │ │ ...                                         │ │ footer        │ │ │
│ │ │ kartu Session Aktif (gelap)                 │ └───────────────┘ │ │
│ │ └─────────────────────────────────────────────┘                   │ │
│ └───────────────────────────────────────────────────────────────────┘ │
└───────────────────────────────────────────────────────────────────────┘
```
- Shell setinggi viewport (`min-h-[calc(100dvh-32px)]`). Sidebar sticky. Area konten scroll sendiri.
- **Sidebar** 248 px (expanded), 76 px (collapsed). Di bawah 1024 px sidebar menjadi off-canvas (Sheet shadcn).
- **Topbar**: kartu putih radius 20, tinggi 64, padding horizontal 16. Kiri: tombol collapse + breadcrumb kecil (`Perhitungan / Perhitungan TOPSIS`). Kanan: chip session aktif (ikon `Layers` + nama + `ChevronDown` 14 px, radius pill, border `border-strong`, hover bg `brand-50`) yang membuka dropdown (6.12) lebar 300: label "Ganti session" (caption `muted`), item session dua baris (nama 14 bobot 500, "{n} kriteria · {m} alternatif" caption `muted`, ikon `Check` `brand-700` di kanan untuk yang aktif), maks tinggi 320 dengan scroll, pemisah, item "Kelola session" (ikon `Settings2`).
- **Konten**: lebar fluid, padding 24. Grid 12 kolom untuk dashboard (gap 16).

---

## 6. Komponen

Setiap komponen di bawah ini satu file di `src/components/common`, `layout`, `gate`, `calc`, atau `charts` (lihat tech spec Bagian 3). Variasi lewat prop, bukan file baru.

### 6.1 Button (restyle shadcn `button`)
| Varian | Gaya |
|--------|------|
| `default` (utama) | bg `brand-800`, teks putih, radius pill, tinggi 40, padding 20, hover `brand-900`. Ikon kiri 16 px. Contoh: "Buat session", "Hitung dan simpan" |
| `outline` | bg putih, border 1,5 px `brand-800`, teks `brand-800`, hover bg `brand-50`. Contoh: "Impor CSV" |
| `ghost` | transparan, teks `text`, hover bg `brand-50` + teks `brand-800` (cukup kontras di atas kartu putih) |
| `destructive` | bg `danger teks`, teks putih. Hanya di konfirmasi hapus |
| `icon-circle` | lingkaran 36 px, border `border-strong`, ikon `ArrowUpRight` 16 px. Di kartu hero: bg putih, ikon `brand-900` |
| `sm` | tinggi 32, padding 14, teks 13 (aksi kecil di kartu, mis. "+ Tambah") |
| Memuat (`LoadingButton`) | Setiap tombol yang memicu proses ke API atau proses lain yang butuh waktu: spinner `Loader2` 16 px berputar menggantikan ikon kiri (atau muncul di kiri label jika tanpa ikon), tombol nonaktif, label tetap. Berlaku juga untuk tombol konfirmasi hapus dan `IconAction`. "Coba lagi" tidak perlu spinner karena area datanya langsung kembali ke skeleton. Select yang menyimpan langsung: nonaktif + spinner di trigger. Proses panjang tanpa tombol yang terlihat (mis. memuat preset) memakai toast memuat yang lalu diganti toast hasil |
| `IconAction` | tombol ikon 32 px, radius pill, ikon 16 px `muted`, tooltip teks berisi nama aksi. Hover: bg `brand-50` + ikon `brand-800`. Varian bahaya (Hapus): hover bg `danger latar` + ikon `danger teks`. Dipakai untuk aksi baris tabel (Ubah, Hapus, Aksi lain) |

### 6.2 Kartu
- **SectionCard**: bg `card`, radius 20, border, padding 20. Baris judul: judul kartu kiri + aksi kecil kanan (tombol `outline sm`).
- **StatCard**: tinggi min 136. Atas: judul kartu + `icon-circle` ke halaman terkait. Tengah: angka Display. Bawah: caption `muted` dengan chip kecil (radius 8, border, ikon 12 px). Varian `hero`: gradien hero, semua teks putih, chip `bg-white/15`.
- **SessionCard** (sidebar): permukaan gelap, radius 18, padding 16. Label "Session aktif" (caption, putih 60%), nama session (judul kartu, putih, maks 2 baris), tombol penuh lebar radius pill bg `brand-600` hover `brand-500` "Ganti session".

### 6.3 StatusPill dan Badge
- **StatusPill**: radius pill, tinggi 24, padding 10, teks 12 bobot 500, titik bulat 6 px di kiri. Warna dari tabel status. Ukuran `lg` (tinggi 32, teks 13) untuk status konsistensi AHP.
- **Badge jenis kriteria**: Benefit = bg `brand-100` teks `brand-800`. Cost = bg `neutral` latar, teks `neutral`.
- **Badge "Aktif"** (session): bg `brand-800`, teks putih.

### 6.4 Form
- **Input/Select/Textarea**: tinggi 40, radius 12, border `border-strong`, bg putih, placeholder `subtle`. Fokus: border `brand-500` + ring 3 px `brand-500/25`. Error: border `danger`, pesan 12 px `danger` di bawah field.
- **Checkbox/Radio**: aksen `brand-800`.
- **Dialog**: radius 24, padding 24, lebar 520 (form) atau 720 (modal rumus, pratinjau CSV). Judul H2, deskripsi 14 `muted`. Tombol di kanan bawah: batal `ghost`, aksi `default`.
- **ConfirmDialog**: varian AlertDialog, judul jelas ("Hapus session ini?"), isi menyebut dampaknya, tombol `destructive`.

### 6.5 Tabs (segmented pill)
Container bg `panel`, radius pill, padding 4. Trigger tinggi 32, padding 14, teks 13 bobot 500 `muted`. Aktif: bg putih, teks `ink`, bayangan `0 1px 2px rgba(20,26,22,.08)`. Untuk TOPSIS, trigger berisi nomor langkah dalam lingkaran 18 px + label pendek ("Langkah 1 · X").

### 6.6 Tabel
- Dibungkus SectionCard. Tabel lebar memakai `overflow-x-auto`, kolom pertama sticky (bg putih, border kanan).
- Header: tinggi 40, bg `#FAFBFA`, teks caption `muted` bobot 500, huruf biasa (bukan kapital). Header bersingkatan memakai `TermHeader`.
- Baris: tinggi 44, padding sel 12, border bawah `border`, hover bg `brand-50/60`.
- Angka: rata kanan, `tabular-nums`. Teks: rata kiri. Kode alternatif/kriteria: bobot 600.
- Baris sorotan: 5 teratas bg `brand-100/60`, 3 terbawah bg `danger latar` dengan opasitas 60%. Legenda kecil di atas tabel.

### 6.7 Sel matriks penilaian
- Diam: nilai `fmtRaw` rata kanan, radius 8. Hover: outline 1 px `brand-200`, cursor text.
- Edit: input tinggi 36, border `brand-500`, ring fokus. Enter/blur simpan, Escape batal.
- Kosong: bg `warning latar` 60%, teks "Kosong" `muted` 12 px.
- Error: border `danger`, pesan 11 px di bawah sel. Saat menyimpan: opasitas 60% + spinner kecil.

### 6.8 Detail rumus
- **InspectCell**: tombol inline, radius 6, padding `2px 6px`, margin negatif agar angka tetap sejajar. Garis bawah titik-titik `brand-300` (selalu terlihat, menandakan bisa diklik). Hover: bg `brand-50`, teks `brand-800`. Fokus: ring `brand-500`.
- **Tooltip rumus** (hover): popover putih radius 14, padding 12, border, bayangan popover. Isi: rumus umum KaTeX (ukuran normal) + caption `muted` "Klik untuk melihat substitusi angka". Jeda muncul 300 ms.
- **Tooltip teks** (TermHeader, ikon menu saat collapsed): bg `brand-950`, teks putih 12 px, radius 10, padding `6px 10px`, lebar maks 280.
- **InspectDialog**: lebar 720. Bagian berlabel (label grup): "Arti", "Rumus umum", "Substitusi angka", "Hasil". Blok rumus: bg `panel`, radius 14, padding 16, `overflow-x-auto`. Hasil: dua baris (Presisi penuh, Nilai tampil) dengan angka `ink` bobot 600. Catatan pembulatan di bawah (caption `muted`).
- **TermHeader**: teks header dengan garis bawah putus-putus `subtle`, cursor `help`.

### 6.9 StepHeader (langkah AHP/TOPSIS)
Baris: lingkaran 28 px bg `brand-800` berisi nomor (putih, 13 bobot 600) · judul kartu · chip rumus KaTeX kecil (bg `panel`, radius pill, padding `4px 12px`). Di bawahnya satu kalimat arti (14, `muted`). Meniru baris "Rumus" dan "Arti" di Excel v3.

### 6.10 Navigasi sidebar
- Header: logo Timbang 36 px (`public/favicon.svg`, timbangan putih di kotak gradien hero) + "Timbang" (18, bobot 700, `ink`) + caption "SPK AHP dan TOPSIS".
- Label grup: gaya Label grup (Bagian 3).
- Item: tinggi 40, radius 12, padding 12, gap 12, ikon 18 px, teks 14 `muted`. Hover: teks `ink`, bg putih 60%. **Aktif**: teks dan ikon `brand-700` bobot 600 + batang indikator 3 × 24 px `brand-600` radius kanan, menempel di tepi kiri sidebar. Hanya ada satu batang yang meluncur ke menu aktif (500 ms, easing pegas ringan).
- Terkunci: opasitas 55% + ikon `Lock` 12 px di kanan. Tetap bisa diklik.

### 6.11 Halaman dan status kosong
- **PageHeader**: H1 + deskripsi 14 `muted` di kiri, aksi di kanan (tombol `default` lalu `outline`, seperti "Add Project" dan "Import Data" di referensi).
- **EmptyState**: di tengah kartu, ikon 24 px dalam lingkaran 56 px bg `brand-50` ikon `brand-700`, judul 16 bobot 600, deskripsi 14 `muted` maks 2 baris, tombol aksi.
- **LockedPanel**: kartu maks 640 px, ikon `Lock` dalam lingkaran bg `warning latar`, judul H2, deskripsi, daftar blocker (tiap baris: pesan di kiri, tombol `outline sm` di kanan, pemisah border).
- **Skeleton**: bg `panel` dengan animasi pulse lembut, radius mengikuti komponen aslinya.
- **Toast (sonner)**: putih, radius 16, border, bayangan popover, ikon status sesuai warna status.
- **Progress bar**: tinggi 8, radius pill, track `panel`, isi `brand-600`. Teks progres di kiri atas ("150 / 175 sel terisi").

### 6.12 Menu, edit inline, dan pilihan baris
- **Dropdown menu** (shadcn `dropdown-menu`): kartu putih radius 14, border, bayangan popover, padding 4. Item tinggi 36, radius 8, padding 10, teks 14 `text`, ikon kiri 16 px `muted`. Hover/fokus: bg `brand-50`, teks `brand-800`. Pemicu: `IconAction` dengan ikon `MoreHorizontal`.
- **InlineEditCell** (sel teks tabel): diam seperti teks biasa dengan radius 8, hover outline 1 px `brand-200` dan cursor text. Edit, kosong, error, dan menyimpan mengikuti 6.7. Sel kosong opsional tampil "Tidak ada" `subtle` (bukan latar peringatan).
- **DraftRows** (baris input baru): baru muncul setelah tombol "Tambah ..." di header diklik. Baris di bawah data tersimpan, bg `panel` 50%, input tinggi 36 di setiap kolom, di kolom aksi `IconAction` "Tambah baris" (`Plus`) dan "Hapus baris" (`X`, varian bahaya). Error tampil di bawah input (11 px `danger`). Baris penutup berisi error database (jika ada), tombol `ghost sm` "Batal" dan `LoadingButton sm` "Simpan {n} ..." rata kanan.
- **Pilihan baris**: kolom checkbox selebar 44 px. Baris terpilih bg `brand-50`. `SelectionBar` muncul di atas tabel saat ada baris terpilih: bg `brand-50`, radius 14, padding `8px 12px`, teks "{n} dipilih" bobot 600 `brand-800`, tombol `ghost sm` "Batal pilih" dan tombol `sm` berwarna `danger` "Hapus terpilih".

---

## 7. Pola Visual Khusus

### 7.1 Arsir (hatch)
Menandai porsi yang **belum selesai/kosong**. Dipakai pada sisa `HalfGauge`, lingkaran langkah yang belum dikerjakan, dan track bar.
```css
@utility bg-hatch {
  background-color: #ffffff;
  background-image: repeating-linear-gradient(135deg, var(--color-brand-300) 0 1.5px, transparent 1.5px 7px);
}
```
Elemen berarsir diberi border 1 px `brand-200`. Di SVG (Recharts) gunakan `<pattern>` dengan warna dan jarak yang sama.

### 7.2 HalfGauge (progres alur)
Busur setengah lingkaran, tebal 28 px, ujung membulat. Segmen: selesai (gradien `brand-900` ke `brand-600`), sedang dikerjakan (`brand-400`), sisa (arsir). Tengah: angka Display (`4/6`) + caption "tahap selesai". Legenda di bawah: titik `brand-800` "Selesai", titik `brand-400` "Sedang dikerjakan", kotak arsir "Belum".

### 7.3 PillBarChart (bobot AHP)
Bar vertikal berbentuk pil (lebar 40, radius penuh), tinggi maks 160 px, jarak antar bar 16. Warna menurut urutan bobot: 1 `brand-900`, 2 `brand-700`, 3 `brand-500`, 4 `brand-400`, selebihnya `brand-300`. Setiap bar memiliki track berarsir setinggi maksimum di belakangnya. Label persen di atas bar (caption), kode kriteria di bawah. Bar terbesar diberi gelembung label (chip putih kecil dengan border), meniru label "74%" di referensi.

### 7.4 RankBarChart (Hasil Ranking)
Bar horizontal radius penuh, tinggi 20, label kategori `kode · nama` di kiri (13), nilai V di kanan bar (`fmt`). 10 teratas: gradien `brand-800` ke `brand-500`. 5 terbawah: `brand-300`. Grid tipis `border`, tanpa garis sumbu tebal.

---

## 8. Ikon dan Gerak

- Ikon: `lucide-react`, ukuran 18 px (menu, kartu), 16 px (tombol), 12 px (chip), `strokeWidth` 1.75.
- Transisi hover/fokus 150 ms `ease-out`. Pindah halaman: bagian halaman masuk bergantian (fade, naik 14 px, blur hilang, 480 ms, jeda 70 ms per bagian) dan posisi gulir kembali ke atas. Dialog memakai animasi bawaan `tw-animate-css` (fade + zoom kecil). Hormati `prefers-reduced-motion`.
- Tanpa animasi dekoratif yang berulang.

---

## 9. Bahasa dan Teks UI

Semua teks di website berbahasa Indonesia yang natural, seperti ditulis orang, bukan mesin.

**Wajib**
- Kalimat pendek dan langsung. Huruf kapital hanya di awal kalimat/label ("Buat session", bukan "Buat Session").
- Tombol berupa kata kerja: "Simpan", "Hitung dan simpan", "Muat preset", "Unduh template".
- Angka memakai format Indonesia: `0,9787`, `709.785`, `41,62%`.
- Istilah asing yang memang lazim boleh dipakai apa adanya: session, dashboard, CSV, preset, benefit, cost, tooltip.

**Dilarang**
- Tanda pisah panjang (—) dan tanda pisah sedang (–) sebagai penghubung kalimat. Pakai titik, koma, atau titik tengah (·) untuk pemisah label.
- Titik koma (;) untuk menyambung kalimat.
- Emoji, tanda seru berlebihan, sapaan berbunga ("Yuk!", "Selamat datang di dunia keputusan...").
- Frasa khas mesin seperti "Mari kita", "Tentu saja", "Dengan mudah dan cepat", "Solusi terbaik untuk Anda".

| Hindari | Gunakan |
|---------|---------|
| "Data berhasil disimpan! 🎉" | "Perubahan tersimpan." |
| "Matriks belum lengkap — silakan lengkapi; lalu lanjutkan." | "Matriks belum lengkap. Lengkapi dulu sebelum lanjut." |
| "Klik Di Sini Untuk Melihat Detail" | "Klik untuk melihat detail" |
| "Oops! Terjadi kesalahan." | "Terjadi kesalahan. Coba lagi." |

Teks baku untuk pesan sistem ada di tech spec Lampiran B.

---

## 10. Aksesibilitas

- Kontras teks minimal 4,5:1 (teks `muted` di atas putih lolos untuk ukuran ≥ 12 px bobot 500).
- Semua elemen interaktif bisa dijangkau keyboard, fokus terlihat (ring `brand-500`).
- InspectCell berupa `button` dengan `aria-label` (mis. "Detail rumus V Kab. Brebes").
- Status tidak hanya dibedakan warna: selalu ada teks atau ikon (centang, gembok, titik).
- Tooltip tidak menyimpan informasi yang hanya ada di sana: modal klik memuat isi lengkap.

---

## 11. Pemetaan Referensi ke Timbang

| Elemen referensi | Di Timbang |
|------------------|------------|
| Kartu "Total Projects" (hijau gradien) | StatCard hero **Peringkat 1** |
| Kartu "Ended/Running/Pending" | StatCard Kriteria, Alternatif, Konsistensi AHP |
| "Project Analytics" (bar pil + arsir) | PillBarChart **Bobot kriteria (AHP)** |
| "Project Progress" (gauge setengah lingkaran) | HalfGauge **Progres alur 6 tahap** |
| Daftar "Project" dengan ikon | Daftar **5 teratas** dan **3 terbawah** |
| "Team Collaboration" dengan status pill | Status pill (Konsisten, Belum lengkap, Terkunci) |
| Kartu gelap "Download our Mobile App" | **SessionCard** di bawah sidebar |
| Tombol "+ Add Project" / "Import Data" | Tombol `default` dan `outline` di PageHeader |
| Search bar + profil di topbar | Breadcrumb + chip session aktif |
| Indikator menu aktif hijau | Item sidebar aktif |

Elemen referensi yang **tidak** dipakai: avatar dan profil pengguna (tanpa login), ikon notifikasi dan pesan, kartu Time Tracker, kartu Reminders.

---

## 12. Do dan Don't

**Do**: pakai token. Satu komponen untuk satu pola (StatCard dipakai ulang untuk 4 kartu). Ruang kosong yang cukup. Angka rata kanan.
**Don't**: warna hex langsung di komponen. Bayangan tebal. Gradien selain gradien hero. Lebih dari dua tombol utama dalam satu area. Membuat varian komponen baru jika prop pada komponen yang ada sudah cukup.
