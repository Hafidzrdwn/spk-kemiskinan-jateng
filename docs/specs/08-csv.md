# 08 · CSV Matriks Penilaian
Status: disetujui
Rujukan: tech spec bagian 11, 12.6, 14.5 (`csv.test.js`), Lampiran B. DESIGN.md 6.4, 6.6, 6.11.

## 1. Tujuan
Mengisi matriks secara massal lewat CSV yang rapi dibuka di Excel berlocale Indonesia.

## 2. Ruang lingkup
Masuk: `src/lib/csv.js` (fungsi murni), tombol Unduh template, Ekspor CSV, Impor CSV, dialog impor, dialog pratinjau, terapkan.
Masuk (tambahan 2026-12-14): Impor CSV dan Unduh template di halaman Kriteria dan Alternatif (tech spec 11, bagian CSV Kriteria dan Alternatif). Detail kontrak, teks, dan AC ditulis saat Prompt 10.
Tidak masuk: impor perbandingan AHP, ekspor hasil (out of scope), format Excel `.xlsx`.

## 3. File yang dibuat atau diubah
`src/lib/csv.js`, `tests/unit/csv.test.js`, `src/pages/AssessmentsPage.jsx`, `src/pages/assessments/{ImportDialog,ImportPreviewDialog}.jsx`.

## 4. Kontrak data dan fungsi
| Fungsi | Kontrak |
|--------|---------|
| `detectDelimiter(headerLine)` | `;` jika jumlah `;` lebih banyak dari `,`, selain itu `,` |
| `parseCsvNumber(text, delimiter)` | Trim. Kosong → `null`. Delimiter `;`: pola `^\d+(,\d+)?$` atau `^\d{1,3}(\.\d{3})+(,\d+)?$` (titik ribuan). Delimiter `,`: pola `^\d+(\.\d+)?$`. Tidak cocok atau negatif → `NaN` |
| `parseCsv(text, context)` | `context = { criteria, alternatives, mode: 'update_only' \| 'upsert' }`. Memakai papaparse (BOM dibuang). Keluaran `{ rows, errors, summary }` |
| `buildCsv(rows, criteria, { withValues })` | `rows = { code, name, values: { [criterionId]: number } }[]`. Keluaran string diawali BOM, delimiter `;`, koma desimal, tanpa pemisah ribuan, baris dipisah `\r\n` **(usulan)** |
| `slugify(name)` | huruf kecil, selain huruf/angka menjadi `-`, tanpa `-` di awal/akhir. Kosong → `session` **(usulan)** |

Bentuk `rows` hasil `parseCsv`: `{ line, status: 'new' \| 'update', alternativeId \| null, code, name, values: { [criterionId]: number } }` (sel kosong tidak masuk `values`).
`summary`: `{ total, newCount, updateCount, cellCount }`. `errors`: string berisi nomor baris file (header = baris 1).

## 5. Perilaku dan aturan
- Header: `kode_alternatif;nama_alternatif;<kode kriteria urut position>`. Kode kriteria dicocokkan tidak peka huruf besar/kecil **(usulan)**.
- Error header (impor dihentikan, tidak ada `rows`): kolom `kode_alternatif` tidak ada, kolom kriteria hilang, kolom tidak dikenal. **(usulan)** kolom `nama_alternatif` juga wajib ada.
- Pencocokan baris persis tech spec 11 (aturan 1 sampai 6). Kode otomatis `A{angka terbesar + 1}` memakai `nextCode`, bertambah untuk setiap alternatif baru dalam satu file.
- **(usulan)** Kode baru di file divalidasi pola `^[A-Za-z0-9_-]{1,10}$` dan nama 1 sampai 150 karakter sebelum Terapkan.
- Lebih dari 1000 baris data → satu error dan tidak ada `rows`.
- Terapkan hanya aktif bila `errors` kosong dan `rows` tidak kosong: `createAlternativesMany` untuk semua baris `new` (position berurutan dari `max + 1`) → `upsertCells` → invalidate `['bundle', id]` dan `['sessions']` → toast. Jika `upsertCells` gagal setelah alternatif dibuat, tampilkan error dan biarkan alternatif tersebut.
- Template: header + satu baris per alternatif (kode, nama, nilai kosong). Nama file `template_matriks_<slug-session>.csv`. Ekspor: sama dengan nilai saat ini, `matriks_<slug-session>.csv`. Unduhan lewat Blob di komponen halaman.
- **(usulan)** Tombol CSV tetap tampil walau belum ada alternatif (impor upsert bisa mengisi session kosong). "Ekspor CSV" nonaktif jika belum ada alternatif. `EmptyState` matriks tetap tampil di bawahnya.
- Ekspor lalu impor ulang file yang sama tidak mengubah data.

## 6. UI
- Tombol di `PageHeader` halaman Matriks: "Impor CSV" (`default`, ikon `Upload`), "Unduh template" dan "Ekspor CSV" (`outline`, ikon `Download`).
- Dialog impor (520): input file `.csv`, `RadioGroup` mode beserta penjelasannya, tombol "Lanjutkan". Default mode `update_only` **(usulan)**.
- Dialog pratinjau (720): ringkasan, daftar error (`Alert` danger, maks tinggi dengan scroll), tabel 50 baris pertama (Baris, Kode, Nama, Status badge Baru/Diperbarui, nilai tiap kriteria, sel kosong tampil "Tidak diubah"), tombol "Batal" (`ghost`) dan "Terapkan" (`default`).

## 7. Teks UI
| Konteks | Teks |
|---------|------|
| Mode | Perbarui yang sudah ada: Hanya mengisi nilai alternatif yang sudah ada di session. · Perbarui dan tambah baru: Alternatif yang belum ada akan dibuat otomatis. |
| Ringkasan | {total} baris dibaca · {newCount} alternatif baru · {updateCount} diperbarui · {cellCount} sel akan diisi |
| Error nilai | Baris {line}, kolom {kode}: "{nilai}" bukan angka yang valid |
| Error header | Kolom kode_alternatif tidak ditemukan. · Kolom kriteria {kode} tidak ada di file. · Kolom {nama} tidak dikenal. · Kolom nama_alternatif tidak ditemukan. |
| Error baris | Baris {line}: alternatif {kode atau nama} tidak ditemukan di session ini. · Baris {line}: nama alternatif wajib diisi untuk alternatif baru. · Baris {line}: nama "{nama}" sudah dipakai alternatif lain. · Baris {line}: alternatif {kode atau nama} muncul lebih dari sekali. · Baris {line}: kode "{kode}" tidak valid. |
| Batas | File berisi lebih dari 1000 baris data. |
| Toast | Impor selesai. {n} alternatif baru dan {m} sel diperbarui. |

Semua teks selain "Error nilai" bertanda **(usulan)**.

## 8. Acceptance criteria
- AC-08-1 · Diberikan header `a;b;c` dan `a,b,c`, Ketika `detectDelimiter`, Maka hasilnya `;` dan `,`.
- AC-08-2 · Diberikan delimiter `;`, Ketika `parseCsvNumber('709.785')`, `('6,93')`, `('1.234,5')`, `('abc')`, `('-1')`, Maka 709785, 6.93, 1234.5, NaN, NaN.
- AC-08-3 · Diberikan header tanpa `kode_alternatif` atau tanpa satu kriteria atau dengan kolom asing, Ketika `parseCsv`, Maka error header yang sesuai.
- AC-08-4 · Diberikan alternatif dengan nilai 6.93, Ketika `buildCsv` dengan nilai, Maka diawali BOM, memakai `;`, dan berisi `6,93`.
- AC-08-5 · Diberikan data preset, Ketika ekspor lalu impor ulang file yang sama, Maka pratinjau 35 baris Diperbarui tanpa error dan data tidak berubah setelah Terapkan.
- AC-08-6 · Diberikan session kosong dengan 5 kriteria, Ketika CSV 35×5 diimpor mode upsert, Maka 35 alternatif baru dibuat dan matriks "175 / 175 sel terisi".
- AC-08-7 · Diberikan mode `update_only` dan kode yang tidak ada, Ketika pratinjau tampil, Maka ada error baris dan Terapkan nonaktif.
- AC-08-8 · Diberikan file ekspor, Ketika dibuka di Excel berlocale Indonesia, Maka kolom terpisah rapi dan angka memakai koma desimal.

## 9. Tes
- AC-08-1 sampai 08-4: unit `csv.test.js`.
- AC-08-5 sampai 08-8: manual (Prompt 10).

## 10. Pertanyaan terbuka
1. Setuju kolom `nama_alternatif` wajib ada di header?
2. Setuju kode baru dan nama baru divalidasi sebelum Terapkan?
3. Setuju tombol CSV tetap tampil saat belum ada alternatif dan default mode `update_only`?
4. Setuju kode kriteria di header tidak peka huruf besar/kecil dan baris dipisah `\r\n`?
5. Setuju teks UI bertanda usulan?

## Riwayat perubahan
- 2026-12-14 · Draft awal (Prompt 2).
- 2026-12-14 · Atas keputusan pengguna: cakupan ditambah impor CSV dan template untuk Kriteria dan Alternatif (kode sama diperbarui, kode baru ditambah). Pembuatan alternatif baru memakai `createAlternativesMany`.
