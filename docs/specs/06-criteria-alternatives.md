# 06 · Kriteria dan Alternatif
Status: selesai
Rujukan: tech spec bagian 5.2 (batasan kolom), 8.2, 9.4, 12.4, 12.5, Lampiran A (Benefit, Cost), Lampiran B. DESIGN.md 6.1 sampai 6.4, 6.6, 6.7, 6.11, 6.12.

## 1. Tujuan
Mengelola kriteria (3 sampai 10, benefit/cost) dan alternatif (dengan pencarian) pada session aktif dengan cepat: edit langsung di tabel, tambah satu atau banyak sekaligus, hapus satu atau banyak.

## 2. Ruang lingkup
Masuk: `CriteriaPage`, `AlternativesPage`, edit inline, baris tambah inline, tambah banyak (tempel daftar), hapus banyak dengan checkbox, `nextCode`, parser tempel daftar.
Tidak masuk: mengubah urutan (`position`) lewat UI, impor CSV alternatif beserta nilai (spec 08), nilai matriks (spec 07), undo.

## 3. File yang dibuat atau diubah
- Halaman: `src/pages/CriteriaPage.jsx`, `src/pages/criteria/CriteriaTable.jsx`, `src/pages/AlternativesPage.jsx`, `src/pages/alternatives/AlternativesTable.jsx`. Dialog form tambah/ubah lama dihapus.
- Bersama: `src/components/common/{InlineEditCell,InlineAddRow,BulkAddDialog,SelectionBar,IconAction}.jsx`, `src/hooks/useRowSelection.js`.
- Logika murni: `src/lib/utils.js` (`nextCode`, `nextPosition`), `src/lib/validation.js`, `src/lib/bulkText.js` + `tests/unit/bulkText.test.js`.
- API: `src/api/criteria.js`, `src/api/alternatives.js` (fungsi `*Many`, `update*` menerima patch).

## 4. Kontrak data dan fungsi
- `nextCode(prefix, codes)` → `"{prefix}{angka terbesar + 1}"`. Hanya kode berbentuk `prefix + digit` (tidak peka huruf besar/kecil) yang dihitung. Tidak ada yang cocok → `"{prefix}1"`. Contoh: `nextCode('C', ['C1','C2','X9'])` = `C3`.
- `nextPosition(items)` → `max(position) + 1` atau 1.
- API:
  - `createCriterion(sessionId, input, position)` dan `createCriteriaMany(sessionId, inputs, startPosition)` (satu insert, position berurutan).
  - `updateCriterion(id, patch)` hanya mengirim kolom di `patch` (kode/nama di-trim, satuan/deskripsi kosong → null).
  - `deleteCriteriaMany(ids)` memakai `.in('id', ids)`.
  - Fungsi yang sama untuk alternatif.
- `bulkText.js`:
  - `parseBulkCriteria(text, existing)` dan `parseBulkAlternatives(text, existing)` → `rows: [{ line, values, error }]`. `existing` = daftar item di session.
  - Aturan: baris kosong dilewati. Pemisah kolom tab jika baris mengandung tab, selain itu titik koma. Satu kolom → nama, kode otomatis `nextCode` (memperhitungkan kode yang sudah ada dan baris sebelumnya). Dua kolom atau lebih → kode (kosong → otomatis), nama, lalu (kriteria) satuan, jenis atau (alternatif) deskripsi. Jenis kosong → `benefit`, tidak peka huruf besar/kecil.
  - Error per baris (pesan pertama yang berlaku): kolom terlalu banyak, aturan kode/nama/satuan/deskripsi (`validation.js`), jenis bukan benefit/cost, kode sudah dipakai (di session atau baris sebelumnya), nama alternatif sudah dipakai, kriteria melebihi 10.
- `useRowSelection(visibleIds)` → `{ selectedIds, isSelected, toggle, toggleAll, clear, allSelected, someSelected }`. Id yang tidak ada lagi di data otomatis diabaikan.
- Invalidate: `['bundle', id]` setiap mutasi. Tambah/hapus juga `['sessions']`.

## 5. Perilaku dan aturan

### 5.1 Kriteria (stage `session`)
- Indikator "{n} kriteria · minimal 3, maksimal 10".
- `PageHeader` aksi: tombol `outline` "Tambah banyak" (ikon `ListPlus`, nonaktif pada 10 kriteria).
- Tabel urut position: checkbox, Kode (bobot 600), Nama, Satuan, Jenis, Deskripsi (dipotong satu baris, tooltip teks lengkap), ikon Hapus.
- Edit inline (`InlineEditCell`) untuk Kode, Nama, Satuan, Deskripsi. Klik (atau Enter/Spasi saat fokus) → input. Enter atau blur menyimpan, Escape membatalkan tanpa request. Teks sama dengan tersimpan → tutup tanpa request. Validasi `validation.js` dan error database (`toUserMessage`) tampil di bawah sel, input tetap terbuka. Simpan sukses tanpa toast.
- Jenis: Select kecil di sel, menyimpan langsung saat diganti. Mengubah jenis hanya memengaruhi TOPSIS (tech spec 9.4).
- Baris tambah inline (baris terakhir): Kode (terisi `nextCode('C', …)`), Nama, Satuan, Jenis (default Benefit), Deskripsi, tombol "Tambah". Enter di input mana pun atau tombol "Tambah" menyimpan. Sukses → baris dikosongkan, kode berikutnya terisi, fokus kembali ke Nama, tanpa toast. Error tampil di bawah input. Pada 10 kriteria baris diganti teks "Batas 10 kriteria sudah tercapai."
- Tambah banyak: `BulkAddDialog` dengan `parseBulkCriteria`. Tombol "Simpan {n} kriteria" aktif hanya jika ada baris dan tidak ada error. Sukses → dialog tertutup, toast "{n} kriteria ditambahkan."
- Hapus: ikon per baris atau checkbox + `SelectionBar` "Hapus terpilih". Keduanya lewat `ConfirmDialog`, lalu toast Lampiran B. Pilihan dikosongkan setelah hapus.

### 5.2 Alternatif (stage `session`)
- Indikator "{n} alternatif · minimal 2". `SearchInput` menyaring kode atau nama (trim, tidak peka huruf besar/kecil) di klien.
- Tabel urut position: checkbox, Kode, Nama, Deskripsi, ikon Hapus. Edit inline, baris tambah inline (kode `nextCode('A', …)`), tambah banyak (`parseBulkAlternatives`), dan hapus satu/banyak sama dengan Kriteria.
- "Pilih semua" hanya memilih baris yang sedang tampil (hasil cari). Hasil cari kosong: baris teks di tabel, baris tambah tetap tampil.

### 5.3 Validasi (klien, sebelum kirim)
| Field | Aturan |
|-------|--------|
| Kode | wajib, pola `^[A-Za-z0-9_-]{1,10}$` |
| Nama | wajib, 1 sampai 150 karakter |
| Satuan | opsional, maks 50 |
| Jenis | wajib, `benefit` atau `cost` (default `benefit`) |
| Deskripsi | opsional, maks 1000 |

Kode/nama ganda ditolak database (`23505`) dan pesannya tampil di bawah sel atau input yang bersangkutan.

## 6. UI
`PageHeader` + `SectionCard` + `Table`. Kosong: tabel tetap tampil dengan baris tambah inline dan teks petunjuk (tidak memakai `EmptyState` agar bisa langsung diisi). Memuat dan terkunci ditangani `StageGate`. Komponen dan gaya: DESIGN 6.1 (`IconAction`), 6.7, 6.12. Hapus dengan `ConfirmDialog`. `BulkAddDialog` lebar 720.

## 7. Teks UI
| Konteks | Teks |
|---------|------|
| Header aksi | Tambah banyak |
| Placeholder baris tambah | Kode · Nama · Satuan · Deskripsi, tombol "Tambah" |
| Penjelasan jenis (tooltip di Select) | Benefit: Makin besar nilainya, makin diprioritaskan. · Cost: Makin kecil nilainya, makin diprioritaskan. |
| Keterangan batas | Batas 10 kriteria sudah tercapai. |
| Tabel kosong | Belum ada kriteria. Isi baris di bawah atau pakai Tambah banyak. · Belum ada alternatif. Isi baris di bawah atau pakai Tambah banyak. |
| Validasi | Kode wajib diisi. · Kode hanya boleh berisi huruf, angka, garis bawah, atau tanda hubung, maksimal 10 karakter. · Nama wajib diisi. · Nama maksimal 150 karakter. · Satuan maksimal 50 karakter. · Deskripsi maksimal 1000 karakter. |
| Tambah banyak | Judul "Tambah banyak kriteria" / "Tambah banyak alternatif". Deskripsi "Tempel daftar, satu baris untuk satu kriteria." / "... satu alternatif." Format: "Nama saja, atau Kode;Nama;Satuan;Jenis. Pemisah boleh titik koma atau tab." / "Nama saja, atau Kode;Nama;Deskripsi. ...". Status "Siap". Tombol "Batal" · "Simpan {n} kriteria" / "Simpan {n} alternatif" |
| Error tempel | Kolom terlalu banyak. · Jenis harus benefit atau cost. · Kode {kode} sudah dipakai. · Nama {nama} sudah dipakai. · Melebihi batas 10 kriteria. |
| Pilihan | {n} dipilih · Batal pilih · Hapus terpilih |
| Hapus kriteria | Judul "Hapus kriteria {kode}?" atau "Hapus {n} kriteria?", isi "Nilai matriks dan perbandingan AHP yang melibatkan kriteria ini ikut terhapus.", tombol "Hapus" |
| Hapus alternatif | Judul "Hapus alternatif {kode}?" atau "Hapus {n} alternatif?", isi "Nilai matriks milik alternatif ini ikut terhapus.", tombol "Hapus" |
| Cari | Placeholder "Cari kode atau nama" · hasil kosong "Tidak ada alternatif yang cocok." |
| Toast | {n} kriteria ditambahkan. · {n} alternatif ditambahkan. · Alternatif dihapus. · {n} alternatif dihapus. · Kriteria dihapus. Perbandingan AHP dihitung ulang dari kriteria yang tersisa. |
| Label aria | Pilih {kode} · Pilih semua · {Kolom} {kode} (sel inline) · Hapus {kode} |

## 8. Acceptance criteria
- AC-06-1 · Diberikan session dengan C1, C2, Ketika halaman Kriteria tampil, Maka kode di baris tambah terisi `C3`.
- AC-06-2 · Diberikan kriteria `C1` sudah ada, Ketika sel kode `C2` diubah menjadi `C1` lalu Enter, Maka pesan "Kode atau nama sudah dipakai di session ini." tampil di bawah sel dan input tetap terbuka.
- AC-06-3 · Diberikan 10 kriteria, Ketika halaman tampil, Maka baris tambah diganti "Batas 10 kriteria sudah tercapai." dan "Tambah banyak" nonaktif.
- AC-06-4 · Diberikan kriteria berperbandingan AHP dan bernilai matriks, Ketika dihapus, Maka nilai dan perbandingan terkait hilang dan toast Lampiran B tampil.
- AC-06-5 · Diberikan data preset, Ketika mencari "Pekalongan", Maka tersisa 2 baris (Kab. Pekalongan, Kota Pekalongan).
- AC-06-6 · Diberikan kode `A 1` (berspasi) di baris tambah, Ketika disimpan, Maka pesan validasi kode tampil tanpa request.
- AC-06-7 · Diberikan jenis C5 diubah dari Cost ke Benefit lewat Select, Maka badge/Select berubah dan peringkat TOPSIS berubah sedangkan bobot AHP tetap.
- AC-06-8 · Diberikan data preset, Ketika halaman Kriteria tampil, Maka ada 5 baris dan C5 berjenis Cost.
- AC-06-9 · Diberikan baris tambah diisi nama lalu Enter, Maka baris baru muncul di tabel, baris tambah kosong dengan kode berikutnya, dan fokus di Nama.
- AC-06-10 · Diberikan teks tempel 3 baris nama alternatif, Ketika disimpan, Maka 3 alternatif baru dengan kode berurutan tersimpan dalam satu request dan toast "3 alternatif ditambahkan." tampil.
- AC-06-11 · Diberikan teks tempel dengan kode ganda atau jenis tidak dikenal, Ketika pratinjau tampil, Maka baris tersebut berstatus error dan tombol simpan nonaktif.
- AC-06-12 · Diberikan 3 alternatif dicentang, Ketika "Hapus terpilih" dikonfirmasi, Maka ketiganya terhapus dalam satu request dan toast "3 alternatif dihapus." tampil.
- AC-06-13 · Diberikan pencarian aktif, Ketika "Pilih semua" dicentang, Maka hanya baris hasil cari yang terpilih.

## 9. Tes
- Unit `bulkText.test.js`: pemisah tab/titik koma, kode otomatis, kode ganda, jenis tidak dikenal, batas 10 kriteria. Unit `utils.test.js`: `nextCode`, `nextPosition`, validasi.
- AC-06-5, 06-8: E2E `flow.spec.js`. Tambah 3 kriteria dan 2 alternatif lewat baris tambah inline: E2E `gating.spec.js`.
- AC lainnya: manual.

## 10. Pertanyaan terbuka
Tidak ada.

## Riwayat perubahan
- 2026-12-14 · Draft awal (Prompt 2).
- 2026-12-14 · Revisi UX atas permintaan pengguna (disetujui): dialog tambah/ubah diganti edit inline per sel dan baris tambah inline, ditambah tambah banyak (tempel daftar) dan hapus banyak dengan checkbox. AC ditulis ulang (06-1 sampai 06-13). Tech spec 3, 8.2, 12.4, 12.5, 14.6 dan DESIGN 6.1, 6.12 ikut diubah.
- 2026-12-14 · Atas permintaan pengguna: tombol Tambah, Simpan, dan Hapus menampilkan spinner saat memproses (`LoadingButton`), Select jenis nonaktif dengan spinner selama menyimpan.
