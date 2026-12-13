# 06 · Kriteria dan Alternatif
Status: disetujui
Rujukan: tech spec bagian 5.2 (batasan kolom), 8.2, 9.4, 12.4, 12.5, Lampiran A (Benefit, Cost), Lampiran B. DESIGN.md 6.1 sampai 6.4, 6.6, 6.11.

## 1. Tujuan
CRUD kriteria (3 sampai 10, benefit/cost) dan alternatif (dengan pencarian) pada session aktif.

## 2. Ruang lingkup
Masuk: `CriteriaPage`, `AlternativesPage`, dialog form masing-masing, `nextCode`.
Tidak masuk: mengubah urutan (`position`) lewat UI, impor alternatif (spec 08), nilai matriks (spec 07).

## 3. File yang dibuat atau diubah
`src/pages/CriteriaPage.jsx`, `src/pages/criteria/CriterionFormDialog.jsx`, `src/pages/AlternativesPage.jsx`, `src/pages/alternatives/AlternativeFormDialog.jsx`, `src/lib/utils.js` (`nextCode`).

## 4. Kontrak data dan fungsi
- `nextCode(prefix, codes)` → `"{prefix}{angka terbesar + 1}"`. Hanya kode berbentuk `prefix + digit` (tidak peka huruf besar/kecil) yang dihitung. Tidak ada yang cocok → `"{prefix}1"`. Contoh: `nextCode('C', ['C1','C2','X9'])` = `C3`.
- Data dari `useWorkflow()` (bundle). Mutasi `createCriterion`/`updateCriterion`/`deleteCriterion` dan versi alternatif.
- Position baru = `max(position) + 1` atau 1.
- Invalidate: `['bundle', id]` setiap mutasi. Tambah/hapus juga `['sessions']`.

## 5. Perilaku dan aturan

### 5.1 Kriteria (stage `session`)
- Indikator "{n} kriteria · minimal 3, maksimal 10".
- Tabel urut position: Kode (bobot 600), Nama, Satuan, Jenis (badge Benefit `brand-100`/`brand-800`, Cost `neutral`), Deskripsi (dipotong satu baris, tooltip teks lengkap), aksi Ubah dan Hapus.
- Dialog: Kode (terisi `nextCode('C', …)` saat tambah), Nama, Satuan, Jenis (Select Benefit/Cost dengan penjelasan), Deskripsi.
- Tombol "Tambah kriteria" nonaktif saat 10 kriteria, dengan keterangan di sampingnya.
- Hapus: `ConfirmDialog`, lalu toast Lampiran B.
- Mengubah jenis hanya memengaruhi TOPSIS (tech spec 9.4).

### 5.2 Alternatif (stage `session`)
- Indikator "{n} alternatif · minimal 2". `SearchInput` menyaring kode atau nama (trim, tidak peka huruf besar/kecil) di klien.
- Tabel urut position: Kode, Nama, Deskripsi (dipotong), aksi Ubah dan Hapus.
- Dialog: Kode (terisi `nextCode('A', …)`), Nama, Deskripsi.

### 5.3 Validasi (klien, sebelum kirim)
| Field | Aturan |
|-------|--------|
| Kode | wajib, pola `^[A-Za-z0-9_-]{1,10}$` |
| Nama | wajib, 1 sampai 150 karakter |
| Satuan | opsional, maks 50 |
| Jenis | wajib, `benefit` atau `cost` (default `benefit`) |
| Deskripsi | opsional, maks 1000 |

Kode/nama ganda ditolak database (`23505`). **(usulan)** Pesan dari `toUserMessage` tampil sebagai `Alert` di dalam dialog dan dialog tetap terbuka.

## 6. UI
`PageHeader` dengan aksi "Tambah kriteria"/"Tambah alternatif" (`default`, ikon `Plus`). `SectionCard` + `Table`. Kosong: `EmptyState` (ikon `ListChecks` / `Building2`) dengan tombol tambah. Hasil cari kosong: baris teks di tabel. Memuat dan terkunci ditangani `StageGate`. Dialog 520 px. Hapus dengan `ConfirmDialog`.

## 7. Teks UI
| Konteks | Teks |
|---------|------|
| Judul dialog | Tambah kriteria · Ubah kriteria · Tambah alternatif · Ubah alternatif |
| Label | Kode · Nama · Satuan (opsional) · Jenis · Deskripsi (opsional) |
| Penjelasan jenis | Benefit: Makin besar nilainya, makin diprioritaskan. · Cost: Makin kecil nilainya, makin diprioritaskan. |
| Keterangan batas | Batas 10 kriteria sudah tercapai. |
| Validasi | Kode wajib diisi. · Kode hanya boleh berisi huruf, angka, garis bawah, atau tanda hubung, maksimal 10 karakter. · Nama wajib diisi. · Nama maksimal 150 karakter. · Satuan maksimal 50 karakter. · Deskripsi maksimal 1000 karakter. |
| Hapus kriteria | Judul "Hapus kriteria {kode}?", isi "Nilai matriks dan perbandingan AHP yang melibatkan kriteria ini ikut terhapus.", tombol "Hapus" |
| Hapus alternatif | Judul "Hapus alternatif {kode}?", isi "Nilai matriks milik alternatif ini ikut terhapus.", tombol "Hapus" |
| Kosong | Belum ada kriteria / Belum ada alternatif · deskripsi "Tambahkan minimal 3 kriteria." / "Tambahkan minimal 2 alternatif." |
| Cari | Placeholder "Cari kode atau nama" · hasil kosong "Tidak ada alternatif yang cocok." |
| Toast | Kriteria ditambahkan. · Alternatif ditambahkan. · Perubahan tersimpan. · Alternatif dihapus. · Kriteria dihapus. Perbandingan AHP dihitung ulang dari kriteria yang tersisa. |

Semua teks selain toast hapus kriteria dan indikator bertanda **(usulan)**.

## 8. Acceptance criteria
- AC-06-1 · Diberikan session dengan C1, C2, Ketika dialog tambah kriteria dibuka, Maka kode terisi `C3`.
- AC-06-2 · Diberikan kriteria `C1` sudah ada, Ketika kriteria baru berkode `C1` disimpan, Maka dialog tetap terbuka dengan pesan "Kode atau nama sudah dipakai di session ini."
- AC-06-3 · Diberikan 10 kriteria, Ketika halaman tampil, Maka tombol "Tambah kriteria" nonaktif dengan keterangan batas.
- AC-06-4 · Diberikan kriteria berperbandingan AHP dan bernilai matriks, Ketika dihapus, Maka nilai dan perbandingan terkait hilang dan toast Lampiran B tampil.
- AC-06-5 · Diberikan data preset, Ketika mencari "Pekalongan", Maka tersisa 2 baris (Kab. Pekalongan, Kota Pekalongan).
- AC-06-6 · Diberikan kode `A 1` (berspasi), Ketika disimpan, Maka pesan validasi kode tampil tanpa request.
- AC-06-7 · Diberikan jenis C5 diubah dari Cost ke Benefit, Ketika disimpan, Maka badge berubah dan peringkat TOPSIS berubah sedangkan bobot AHP tetap.
- AC-06-8 · Diberikan data preset, Ketika halaman Kriteria tampil, Maka ada 5 baris dan C5 berbadge Cost.

## 9. Tes
- AC-06-5, 06-8: E2E `flow.spec.js`. Tambah 3 kriteria dan 2 alternatif lewat dialog: E2E `gating.spec.js`.
- AC-06-1 sampai 06-4, 06-6, 06-7: manual (Prompt 8).

## 10. Pertanyaan terbuka
1. Setuju error database ditampilkan di dalam dialog (dialog tidak tertutup)?
2. Setuju teks UI bertanda usulan?

## Riwayat perubahan
- 2026-12-14 · Draft awal (Prompt 2).
