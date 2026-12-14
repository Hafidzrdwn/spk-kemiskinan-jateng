# 08 · CSV Matriks, Kriteria, dan Alternatif
Status: selesai
Rujukan: tech spec bagian 11, 12.4, 12.5, 12.6, 14.5 (`csv.test.js`), Lampiran B. DESIGN.md 6.1, 6.4, 6.6, 6.11.

## 1. Tujuan
Mengisi matriks, kriteria, dan alternatif secara massal lewat CSV yang rapi dibuka di Excel berlocale Indonesia.

## 2. Ruang lingkup
Masuk: `src/lib/csv.js` (fungsi murni). Halaman Matriks: Unduh template, Ekspor CSV, Impor CSV (dialog impor + pratinjau + terapkan). Halaman Kriteria dan Alternatif: Unduh template dan Impor CSV dengan pratinjau (kode sama diperbarui, kode baru ditambah).
Tidak masuk: impor perbandingan AHP, ekspor hasil (out of scope), format Excel `.xlsx`, menghapus data lewat CSV.

## 3. File yang dibuat atau diubah
- `src/lib/csv.js`, `tests/unit/csv.test.js`, `src/lib/download.js` (`downloadText`, satu-satunya kode Blob/DOM untuk unduhan).
- `src/components/common/CsvImportDialog.jsx` (langkah pilih file + mode opsional, lalu pratinjau, dipakai tiga halaman).
- `src/api/criteria.js` (`upsertCriteria`), `src/api/alternatives.js` (`upsertAlternatives`).
- `src/pages/AssessmentsPage.jsx`, `src/pages/CriteriaPage.jsx`, `src/pages/AlternativesPage.jsx`.

## 4. Kontrak data dan fungsi
| Fungsi | Kontrak |
|--------|---------|
| `detectDelimiter(headerLine)` | `;` jika jumlah `;` lebih banyak dari `,`, selain itu `,` |
| `parseCsvNumber(text, delimiter)` | Trim. Kosong → `null`. Delimiter `;`: pola `^\d+(,\d+)?$` atau `^\d{1,3}(\.\d{3})+(,\d+)?$` (titik ribuan). Delimiter `,`: pola `^\d+(\.\d+)?$`. Tidak cocok atau negatif → `NaN` |
| `parseCsv(text, context)` | Matriks. `context = { criteria, alternatives, mode: 'update_only' \| 'upsert' }`. Memakai papaparse (BOM dibuang). Keluaran `{ rows, errors, summary }` |
| `buildCsv(rows, criteria, { withValues })` | Matriks. `rows = { code, name, values: { [criterionId]: number } }[]`. String diawali BOM, delimiter `;`, koma desimal, tanpa pemisah ribuan, baris dipisah `\r\n` |
| `parseCriteriaCsv(text, criteria)` / `parseAlternativesCsv(text, alternatives)` | Keluaran `{ rows, errors, summary }` |
| `buildCriteriaCsv(criteria)` / `buildAlternativesCsv(alternatives)` | Header + satu baris per data, format tulis sama dengan matriks |
| `slugify(name)` | huruf kecil, selain huruf/angka menjadi `-`, tanpa `-` di awal/akhir. Kosong → `session` |
| `upsertCriteria(sessionId, rows)` / `upsertAlternatives(sessionId, rows)` | Satu upsert `onConflict: 'session_id,code'`. `rows` berisi nilai lengkap (nilai lama digabung perubahan) + `position` |

Bentuk `rows` matriks: `{ line, status: 'new' \| 'update', alternativeId \| null, code, name, values: { [criterionId]: number } }` (sel kosong tidak masuk `values`). `summary`: `{ total, newCount, updateCount, cellCount }`.
Bentuk `rows` kriteria/alternatif: `{ line, status, id \| null, code, values }` dengan `values` hanya berisi kolom yang terisi di file (`name`, `unit`, `type`, `description`). `summary`: `{ total, newCount, updateCount }`.
`errors`: string berisi nomor baris file (header = baris 1).

## 5. Perilaku dan aturan

### 5.1 CSV Matriks
- Header: `kode_alternatif;nama_alternatif;<kode kriteria urut position>`. Nama kolom dicocokkan tidak peka huruf besar/kecil.
- Error header (impor dihentikan, tidak ada `rows`): kolom `kode_alternatif` atau `nama_alternatif` tidak ada, kolom kriteria hilang, kolom tidak dikenal.
- Pencocokan baris persis tech spec 11 (aturan 1 sampai 6). Kode otomatis `A{angka terbesar + 1}` memakai `nextCode`, bertambah untuk setiap alternatif baru dalam satu file.
- Kode baru di file divalidasi pola `^[A-Za-z0-9_-]{1,10}$` dan nama 1 sampai 150 karakter sebelum Terapkan.
- Lebih dari 1000 baris data → satu error dan tidak ada `rows`.
- Terapkan hanya aktif bila `errors` kosong dan `rows` tidak kosong: `createAlternativesMany` untuk semua baris `new` (position berurutan dari `max + 1`) → `upsertCells` → invalidate `['bundle', id]` dan `['sessions']` → toast. Jika `upsertCells` gagal setelah alternatif dibuat, tampilkan error dan biarkan alternatif tersebut.
- Template: header + satu baris per alternatif (kode, nama, nilai kosong). Nama file `template_matriks_<slug-session>.csv`. Ekspor: sama dengan nilai saat ini, `matriks_<slug-session>.csv`.
- Tombol CSV tampil bila matriks tidak terkunci, walau belum ada alternatif (impor upsert bisa mengisi session kosong). "Ekspor CSV" nonaktif jika belum ada alternatif. Default mode `update_only`.
- Ekspor lalu impor ulang file yang sama tidak mengubah data.

### 5.2 CSV Kriteria dan Alternatif
- Header Kriteria: `kode;nama;satuan;jenis;deskripsi`. Header Alternatif: `kode;nama;deskripsi`. Kolom `kode` dan `nama` wajib ada di header, kolom lain boleh tidak ada (berarti tidak diubah). Kolom asing → error header.
- Pencocokan baris:
  1. `kode` terisi dan ada di session → diperbarui.
  2. `kode` terisi dan belum ada → dibuat baru, `nama` wajib.
  3. `kode` kosong → dicocokkan dengan `nama` (tidak peka huruf besar/kecil). Ketemu → diperbarui. Tidak ketemu → dibuat baru dengan kode otomatis `nextCode`.
  4. Sel kosong pada baris yang diperbarui = tidak diubah. Pada baris baru: satuan dan deskripsi kosong menjadi null, jenis kosong menjadi `benefit`.
  5. Baris kosong dilewati. Data yang sama muncul dua kali → error. Maksimal 1000 baris data.
- Validasi mengikuti spec 06 5.3. Jenis tidak peka huruf besar/kecil. Nama alternatif tidak boleh sama dengan alternatif lain (di session atau di file). Kriteria: jumlah kriteria setelah impor maksimal 10.
- Terapkan: satu request `upsertCriteria`/`upsertAlternatives` (baris baru diberi position berurutan dari `max + 1`), invalidate `['bundle', id]` dan `['sessions']`, toast. Id lama tetap sehingga nilai matriks dan perbandingan AHP tidak hilang.
- Unduh template: header + data yang sudah ada (hanya header jika belum ada data). Nama file `template_kriteria_<slug-session>.csv` dan `template_alternatif_<slug-session>.csv`. Mengunduh lalu mengimpor ulang tanpa perubahan tidak mengubah data.

## 6. UI
- Matriks, di `PageHeader`: "Impor CSV" (`default`, ikon `Upload`), "Unduh template" dan "Ekspor CSV" (`outline`, ikon `Download`).
- Kriteria dan Alternatif, di `PageHeader`: "Tambah kriteria/alternatif" (`default`), "Impor CSV" (`outline`, ikon `Upload`), "Unduh template" (`outline`, ikon `Download`).
- `CsvImportDialog` langkah 1 (lebar 520): input file `.csv`, `RadioGroup` mode beserta penjelasannya (hanya matriks), tombol "Batal" dan "Lanjutkan" (`LoadingButton`, nonaktif sebelum file dipilih). Langkah 2 (lebar 720): ringkasan, daftar error (`Alert` danger, maks tinggi dengan scroll), tabel 50 baris pertama (Baris, kolom data, Status `StatusPill` Baru/Diperbarui, sel kosong pada baris diperbarui tampil "Tidak diubah"), tombol "Kembali" (`ghost`), "Batal" (`ghost`), "Terapkan" (`LoadingButton`, nonaktif bila ada error atau tanpa baris).

## 7. Teks UI
| Konteks | Teks |
|---------|------|
| Judul dialog | Impor CSV matriks · Impor CSV kriteria · Impor CSV alternatif |
| Deskripsi dialog | Pilih file CSV hasil Unduh template atau Ekspor CSV. |
| Mode | Perbarui yang sudah ada: Hanya mengisi nilai alternatif yang sudah ada di session. · Perbarui dan tambah baru: Alternatif yang belum ada akan dibuat otomatis. |
| Ringkasan matriks | {total} baris dibaca · {newCount} alternatif baru · {updateCount} diperbarui · {cellCount} sel akan diisi |
| Ringkasan kriteria/alternatif | {total} baris dibaca · {newCount} kriteria baru · {updateCount} diperbarui (atau "alternatif baru") |
| Lebih dari 50 baris | Menampilkan 50 dari {total} baris. |
| Error nilai | Baris {line}, kolom {kode}: "{nilai}" bukan angka yang valid |
| Error header | Kolom kode_alternatif tidak ditemukan. · Kolom kriteria {kode} tidak ada di file. · Kolom {nama} tidak dikenal. · Kolom nama_alternatif tidak ditemukan. · Kolom kode tidak ditemukan. · Kolom nama tidak ditemukan. · File CSV kosong. |
| Error baris matriks | Baris {line}: alternatif {kode atau nama} tidak ditemukan di session ini. · Baris {line}: nama alternatif wajib diisi untuk alternatif baru. · Baris {line}: nama "{nama}" sudah dipakai alternatif lain. · Baris {line}: alternatif {kode atau nama} muncul lebih dari sekali. · Baris {line}: kode "{kode}" tidak valid. |
| Error baris kriteria/alternatif | Baris {line}: {pesan validasi spec 06} · Baris {line}: jenis harus benefit atau cost. · Baris {line}: {kode atau nama} muncul lebih dari sekali. · Baris {line}: nama "{nama}" sudah dipakai alternatif lain. · Jumlah kriteria setelah impor menjadi {n}, maksimal 10. |
| Batas | File berisi lebih dari 1000 baris data. |
| Tombol | Lanjutkan · Kembali · Batal · Terapkan |
| Toast | Impor selesai. {n} alternatif baru dan {m} sel diperbarui. · Impor selesai. {n} kriteria baru dan {m} diperbarui. · Impor selesai. {n} alternatif baru dan {m} diperbarui. |

## 8. Acceptance criteria
- AC-08-1 · Diberikan header `a;b;c` dan `a,b,c`, Ketika `detectDelimiter`, Maka hasilnya `;` dan `,`.
- AC-08-2 · Diberikan delimiter `;`, Ketika `parseCsvNumber('709.785')`, `('6,93')`, `('1.234,5')`, `('abc')`, `('-1')`, Maka 709785, 6.93, 1234.5, NaN, NaN.
- AC-08-3 · Diberikan header tanpa `kode_alternatif` atau tanpa satu kriteria atau dengan kolom asing, Ketika `parseCsv`, Maka error header yang sesuai.
- AC-08-4 · Diberikan alternatif dengan nilai 6.93, Ketika `buildCsv` dengan nilai, Maka diawali BOM, memakai `;`, dan berisi `6,93`.
- AC-08-5 · Diberikan data preset, Ketika ekspor lalu impor ulang file yang sama, Maka pratinjau 35 baris Diperbarui tanpa error dan data tidak berubah setelah Terapkan.
- AC-08-6 · Diberikan session kosong dengan 5 kriteria, Ketika CSV 35×5 diimpor mode upsert, Maka 35 alternatif baru dibuat dan matriks "175 / 175 sel terisi".
- AC-08-7 · Diberikan mode `update_only` dan kode yang tidak ada, Ketika pratinjau tampil, Maka ada error baris dan Terapkan nonaktif.
- AC-08-8 · Diberikan file ekspor, Ketika dibuka di Excel berlocale Indonesia, Maka kolom terpisah rapi dan angka memakai koma desimal.
- AC-08-9 · Diberikan CSV kriteria berisi C1 (nama diubah) dan baris tanpa kode bernama baru, Ketika diimpor, Maka pratinjau "1 kriteria baru · 1 diperbarui", C1 berganti nama, kriteria baru mendapat kode berikutnya, dan nilai matriks C1 tetap ada.
- AC-08-10 · Diberikan 5 kriteria dan CSV berisi 6 kriteria baru, Ketika pratinjau tampil, Maka error batas 10 tampil dan Terapkan nonaktif.
- AC-08-11 · Diberikan data preset, Ketika template alternatif diunduh lalu diimpor ulang, Maka 35 baris Diperbarui tanpa error dan data tidak berubah.

## 9. Tes
- AC-08-1 sampai 08-4 dan aturan pencocokan kriteria/alternatif: unit `csv.test.js`.
- AC-08-5 sampai 08-11: manual (Prompt 10).

## 10. Pertanyaan terbuka
Tidak ada.

## Riwayat perubahan
- 2026-12-14 · Draft awal (Prompt 2).
- 2026-12-14 · Atas keputusan pengguna: cakupan ditambah impor CSV dan template untuk Kriteria dan Alternatif (kode sama diperbarui, kode baru ditambah). Pembuatan alternatif baru memakai `createAlternativesMany`.
- 2026-12-14 · Prompt 10: usulan pada draft awal (nama_alternatif wajib, validasi kode/nama baru, tombol tampil saat belum ada alternatif, default `update_only`, header tidak peka huruf besar/kecil, `\r\n`, teks UI) dipakai apa adanya. Detail CSV kriteria/alternatif ditulis (5.2, AC-08-9 sampai 08-11). Dialog impor menjadi satu komponen dua langkah `CsvImportDialog` di `components/common` karena dipakai tiga halaman.
