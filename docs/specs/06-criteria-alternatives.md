# 06 · Kriteria dan Alternatif
Status: selesai
Rujukan: tech spec bagian 5.2 (batasan kolom), 8.2, 9.4, 12.4, 12.5, Lampiran A (Benefit, Cost), Lampiran B. DESIGN.md 6.1 sampai 6.4, 6.6, 6.7, 6.11, 6.12.

## 1. Tujuan
Mengelola kriteria (3 sampai 10, benefit/cost) dan alternatif (dengan pencarian) pada session aktif dengan cepat: edit langsung di tabel, tambah satu atau banyak baris sekaligus, hapus satu atau banyak.

## 2. Ruang lingkup
Masuk: `CriteriaPage`, `AlternativesPage`, edit inline, baris input baru (draft) yang bisa ditambah dan dihapus lalu disimpan sekaligus, hapus banyak dengan checkbox, `nextCode`.
Tidak masuk: mengubah urutan (`position`) lewat UI, impor CSV kriteria dan alternatif (spec 08, Prompt 10), nilai matriks (spec 07), undo.

## 3. File yang dibuat atau diubah
- Halaman: `src/pages/CriteriaPage.jsx`, `src/pages/criteria/CriteriaTable.jsx`, `src/pages/AlternativesPage.jsx`, `src/pages/alternatives/AlternativesTable.jsx`.
- Bersama: `src/components/common/{InlineEditCell,DraftRows,SelectionBar,IconAction,LoadingButton}.jsx`, `src/hooks/useRowSelection.js`, `src/hooks/useDraftRows.js`.
- Logika murni: `src/lib/utils.js` (`nextCode`, `nextPosition`, `cleanRow`), `src/lib/validation.js` (`fieldError`, `fieldErrors`, `draftErrors`).
- API: `src/api/criteria.js`, `src/api/alternatives.js`.

## 4. Kontrak data dan fungsi
- `nextCode(prefix, codes)` → `"{prefix}{angka terbesar + 1}"`. Hanya kode berbentuk `prefix + digit` (tidak peka huruf besar/kecil) yang dihitung. Tidak ada yang cocok → `"{prefix}1"`. Contoh: `nextCode('C', ['C1','C2','X9'])` = `C3`.
- `nextPosition(items)` → `max(position) + 1` atau 1.
- API:
  - `createCriteriaMany(sessionId, inputs, startPosition)`: satu insert untuk semua baris, position berurutan.
  - `updateCriterion(id, patch)`: hanya mengirim kolom di `patch`. Kode dan nama di-trim, satuan dan deskripsi kosong menjadi null.
  - `deleteCriteriaMany(ids)`: memakai `.in('id', ids)`.
  - Fungsi yang sama tersedia untuk alternatif.
- `draftErrors(drafts, existing, { checkName })` → array objek error per baris (`{ code, name, unit, description }`). Aturan `fieldErrors`, lalu kode sudah dipakai di session atau di baris draft sebelumnya ("Kode {kode} sudah dipakai."), dan untuk alternatif nama sudah dipakai ("Nama {nama} sudah dipakai.").
- `useDraftRows(createBlank)` → `{ rows, add(afterKey?), remove(key), update(key, field, value), clear }`. `rows = [{ key, values }]`. `createBlank(rows)` menghasilkan nilai awal baris baru dengan kode `nextCode` yang memperhitungkan kode tersimpan dan kode di baris draft.
- `useRowSelection(visibleIds)` → `{ selectedIds, isSelected, toggle, toggleAll, clear, allSelected, someSelected }`. Id yang tidak tampil diabaikan.
- Invalidate: `['bundle', id]` setiap mutasi. Tambah/hapus juga `['sessions']`.

## 5. Perilaku dan aturan

### 5.1 Kriteria (stage `session`)
- Indikator "{n} kriteria · minimal 3, maksimal 10".
- `PageHeader` aksi: tombol `default` "Tambah kriteria" (ikon `Plus`). Klik menambah satu baris input di bawah tabel (fokus ke Nama). Nonaktif jika kriteria tersimpan + baris input sudah 10, disertai teks "Batas 10 kriteria sudah tercapai."
- Tabel urut position: checkbox, Kode (bobot 600), Nama, Satuan, Jenis, Deskripsi (dipotong satu baris, tooltip teks lengkap), ikon Hapus.
- Tabel kosong tanpa baris input: satu baris teks "Belum ada kriteria. Klik Tambah kriteria untuk mulai." Tidak ada baris input sebelum tombol tambah diklik.
- Edit inline (`InlineEditCell`) untuk Kode, Nama, Satuan, Deskripsi. Klik (atau Enter/Spasi saat fokus) → input. Enter atau blur menyimpan, Escape membatalkan tanpa request. Teks sama dengan tersimpan → tutup tanpa request. Validasi dan error database (`toUserMessage`) tampil di bawah sel, input tetap terbuka. Simpan sukses tanpa toast.
- Jenis: Select kecil di sel, menyimpan langsung saat diganti (nonaktif + spinner selama menyimpan). Mengubah jenis hanya memengaruhi TOPSIS (tech spec 9.4).
- Baris input (`DraftRows`): Kode (terisi otomatis), Nama, Satuan, Jenis (default Benefit), Deskripsi, lalu ikon "Tambah baris" (`Plus`, menyisipkan baris baru di bawahnya, nonaktif pada batas 10) dan "Hapus baris" (`X`). Di bawah baris input ada tombol `ghost` "Batal" (membuang semua baris input) dan `LoadingButton` "Simpan {n} kriteria". Enter di input mana pun = simpan.
- Simpan: semua baris divalidasi `draftErrors`. Ada error → pesan di bawah input terkait, tanpa request. Tanpa error → satu request `createCriteriaMany`, baris input hilang, toast "{n} kriteria ditambahkan." Error database tampil di baris penutup dan baris input tetap ada.
- Hapus: ikon per baris atau checkbox + `SelectionBar` "Hapus terpilih". Keduanya lewat `ConfirmDialog`, lalu toast Lampiran B. Pilihan dikosongkan setelah hapus.

### 5.2 Alternatif (stage `session`)
- Indikator "{n} alternatif · minimal 2". `SearchInput` menyaring kode atau nama (trim, tidak peka huruf besar/kecil) di klien. Baris input tidak ikut disaring.
- `PageHeader` aksi: tombol `default` "Tambah alternatif". Tanpa batas jumlah.
- Tabel urut position: checkbox, Kode, Nama, Deskripsi, ikon Hapus. Edit inline, baris input (Kode, Nama, Deskripsi), dan hapus satu/banyak sama dengan Kriteria. Toast simpan "{n} alternatif ditambahkan."
- Tabel kosong: "Belum ada alternatif. Klik Tambah alternatif untuk mulai." Hasil cari kosong: "Tidak ada alternatif yang cocok."
- "Pilih semua" hanya memilih baris yang sedang tampil (hasil cari pada halaman tabel yang aktif).

### 5.4 Pagination (Kriteria dan Alternatif)
- `TablePagination` di bawah tabel: "Menampilkan {awal} sampai {akhir} dari {total}", pilihan "Baris per halaman" 10 (default), 20, 50, tombol halaman sebelumnya, nomor halaman, dan halaman berikutnya.
- Mengubah kata kunci cari atau ukuran halaman kembali ke halaman 1. Pindah halaman mengosongkan pilihan baris.
- Baris input baru tetap tampil di bawah baris halaman aktif.

### 5.3 Validasi (klien, sebelum kirim)
| Field | Aturan |
|-------|--------|
| Kode | wajib, pola `^[A-Za-z0-9_-]{1,10}$`, belum dipakai |
| Nama | wajib, 1 sampai 150 karakter, alternatif belum dipakai |
| Satuan | opsional, maks 50 |
| Jenis | wajib, `benefit` atau `cost` (default `benefit`) |
| Deskripsi | opsional, maks 1000 |

Kode/nama ganda yang lolos klien tetap ditolak database (`23505`) dan pesannya tampil di bawah sel atau di baris penutup.

## 6. UI
`PageHeader` + `SectionCard` + `Table`. Memuat dan terkunci ditangani `StageGate`. Komponen dan gaya: DESIGN 6.1 (`IconAction`, `LoadingButton`), 6.7, 6.12. Hapus dengan `ConfirmDialog`.

## 7. Teks UI
| Konteks | Teks |
|---------|------|
| Header aksi | Tambah kriteria · Tambah alternatif |
| Baris input | placeholder Kode · Nama · Satuan · Deskripsi. Ikon "Tambah baris" · "Hapus baris". Tombol "Batal" · "Simpan {n} kriteria" / "Simpan {n} alternatif" |
| Penjelasan jenis (tooltip di Select) | Benefit: Makin besar nilainya, makin diprioritaskan. · Cost: Makin kecil nilainya, makin diprioritaskan. |
| Keterangan batas | Batas 10 kriteria sudah tercapai. |
| Tabel kosong | Belum ada kriteria. Klik Tambah kriteria untuk mulai. · Belum ada alternatif. Klik Tambah alternatif untuk mulai. |
| Validasi | Kode wajib diisi. · Kode hanya boleh berisi huruf, angka, garis bawah, atau tanda hubung, maksimal 10 karakter. · Nama wajib diisi. · Nama maksimal 150 karakter. · Satuan maksimal 50 karakter. · Deskripsi maksimal 1000 karakter. · Kode {kode} sudah dipakai. · Nama {nama} sudah dipakai. |
| Pilihan | {n} dipilih · Batal pilih · Hapus terpilih |
| Hapus kriteria | Judul "Hapus kriteria {kode}?" atau "Hapus {n} kriteria?", isi "Nilai matriks dan perbandingan AHP yang melibatkan kriteria ini ikut terhapus.", tombol "Hapus" |
| Hapus alternatif | Judul "Hapus alternatif {kode}?" atau "Hapus {n} alternatif?", isi "Nilai matriks milik alternatif ini ikut terhapus.", tombol "Hapus" |
| Cari | Placeholder "Cari kode atau nama" · hasil kosong "Tidak ada alternatif yang cocok." |
| Toast | {n} kriteria ditambahkan. · {n} alternatif ditambahkan. · Alternatif dihapus. · {n} alternatif dihapus. · Kriteria dihapus. Perbandingan AHP dihitung ulang dari kriteria yang tersisa. |
| Label aria | Pilih {kode} · Pilih semua · {Kolom} {kode} (sel inline) · Hapus {kode} · {Kolom} baris {n} (baris input) |

## 8. Acceptance criteria
- AC-06-1 · Diberikan session dengan C1, C2, Ketika "Tambah kriteria" diklik, Maka muncul satu baris input dengan kode `C3` dan fokus di Nama. Sebelum diklik tidak ada baris input.
- AC-06-2 · Diberikan kriteria `C1` sudah ada, Ketika sel kode `C2` diubah menjadi `C1` lalu Enter, Maka pesan "Kode atau nama sudah dipakai di session ini." tampil di bawah sel dan input tetap terbuka.
- AC-06-3 · Diberikan 8 kriteria dan 2 baris input, Maka "Tambah kriteria" dan ikon "Tambah baris" nonaktif dan "Batas 10 kriteria sudah tercapai." tampil.
- AC-06-4 · Diberikan kriteria berperbandingan AHP dan bernilai matriks, Ketika dihapus, Maka nilai dan perbandingan terkait hilang dan toast Lampiran B tampil.
- AC-06-5 · Diberikan data preset, Ketika mencari "Pekalongan", Maka tersisa 2 baris (Kab. Pekalongan, Kota Pekalongan).
- AC-06-6 · Diberikan kode `A 1` (berspasi) di baris input, Ketika disimpan, Maka pesan validasi kode tampil tanpa request.
- AC-06-7 · Diberikan jenis C5 diubah dari Cost ke Benefit lewat Select, Maka nilai tersimpan dan peringkat TOPSIS berubah sedangkan bobot AHP tetap.
- AC-06-8 · Diberikan data preset, Ketika halaman Kriteria tampil, Maka ada 5 baris dan C5 berjenis Cost.
- AC-06-9 · Diberikan "Tambah alternatif" diklik lalu ikon "Tambah baris" diklik dua kali, Maka ada 3 baris input dengan kode berurutan. "Hapus baris" pada baris kedua menyisakan 2 baris.
- AC-06-10 · Diberikan 3 baris input alternatif terisi nama, Ketika "Simpan 3 alternatif" diklik, Maka ketiganya tersimpan dalam satu request, baris input hilang, dan toast "3 alternatif ditambahkan." tampil.
- AC-06-11 · Diberikan dua baris input dengan kode sama atau kode yang sudah ada, Ketika disimpan, Maka pesan "Kode {kode} sudah dipakai." tampil di baris terkait tanpa request.
- AC-06-12 · Diberikan 3 alternatif dicentang, Ketika "Hapus terpilih" dikonfirmasi, Maka ketiganya terhapus dalam satu request dan toast "3 alternatif dihapus." tampil.
- AC-06-13 · Diberikan pencarian aktif, Ketika "Pilih semua" dicentang, Maka hanya baris hasil cari yang terpilih.
- AC-06-14 · Diberikan data preset, Ketika halaman Alternatif dibuka, Maka tampil 10 baris dan "Menampilkan 1 sampai 10 dari 35". Halaman 4 berisi 5 baris. Memilih 20 baris per halaman menampilkan 20 baris dari halaman 1.

## 9. Tes
- Unit `utils.test.js`: `nextCode`, `nextPosition`, validasi, `draftErrors`.
- AC-06-5, 06-8: E2E `flow.spec.js`. Tambah 3 kriteria dan 2 alternatif lewat baris input: E2E `gating.spec.js`.
- AC lainnya: manual.

## 10. Pertanyaan terbuka
Tidak ada.

## Riwayat perubahan
- 2026-12-14 · Draft awal (Prompt 2).
- 2026-12-14 · Revisi UX atas permintaan pengguna (disetujui): dialog tambah/ubah diganti edit inline per sel dan baris tambah inline, ditambah tambah banyak (tempel daftar) dan hapus banyak dengan checkbox. AC ditulis ulang (06-1 sampai 06-13). Tech spec 3, 8.2, 12.4, 12.5, 14.6 dan DESIGN 6.1, 6.12 ikut diubah.
- 2026-12-14 · Atas permintaan pengguna: tombol Tambah, Simpan, dan Hapus menampilkan spinner saat memproses (`LoadingButton`), Select jenis nonaktif dengan spinner selama menyimpan.
- 2026-12-14 · Revisi kedua atas permintaan pengguna (disetujui): baris tambah yang selalu tampil dan dialog tempel daftar dihapus. Diganti baris input yang muncul setelah tombol "Tambah kriteria/alternatif" diklik, bisa ditambah dan dihapus per baris, lalu disimpan sekaligus dalam satu request. Impor CSV kriteria dan alternatif dipindah ke spec 08 (Prompt 10). `createCriterion` dan `createAlternative` diganti `create*Many`. AC-06-1, 06-3, 06-6, 06-9, 06-10, 06-11 diubah.
- 2026-12-15 · Atas permintaan pengguna: pagination untuk tabel Kriteria dan Alternatif (default 10, pilihan 10/20/50). "Pilih semua" hanya memilih baris di halaman aktif. Hook `usePagination` dan komponen `TablePagination` dipakai ulang di Manajemen Session. AC-06-14 ditambahkan.
