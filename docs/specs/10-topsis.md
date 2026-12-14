# 10 · Perhitungan TOPSIS
Status: selesai
Rujukan: tech spec bagian 7.3, 12.8, 13, 14.2, Lampiran A dan B. DESIGN.md 6.5, 6.6, 6.8, 6.9.

## 1. Tujuan
Langkah 1 sampai 7 TOPSIS tampil bersih seperti sheet TOPSIS Excel v3, dan setiap angka hasil bisa diinspeksi.

## 2. Ruang lingkup
Masuk: kind `topsis.*` di `inspectors.js`, `TopsisPage` dengan Tabs.
Tidak masuk: ekspor hasil, perbandingan metode, sensitivitas, grafik (spec 11).

## 3. File yang dibuat atau diubah
`src/lib/inspectors.js`, `src/lib/format.js` (`texRaw`, `texSci`), `src/hooks/useWorkflow.js` (mengembalikan `decisionMatrix`), `src/pages/TopsisPage.jsx`, `src/pages/topsis/{TopsisTables,TopsisSteps}.jsx`.

## 4. Kontrak data dan fungsi
- Data: `useWorkflow()` → `topsis`, `ahp.weights`, `bundle`, `decisionMatrix`. Halaman dibungkus `InspectProvider` dengan `results = { ahp, topsis, criteria, alternatives, x }` (`x` = `decisionMatrix`, dibutuhkan substitusi Σx² dan r).
- Kind (params indeks position): `topsis.sum_squares {j}`, `topsis.divisor {j}`, `topsis.r {i,j}`, `topsis.y {i,j}`, `topsis.a_plus {j}`, `topsis.a_minus {j}`, `topsis.d_plus {i}`, `topsis.d_minus {i}`, `topsis.v {i}`. Rumus umum dan substitusi persis tabel tech spec 13.
- Pemotongan suku: jika suku > 6, tampil 3 suku pertama, `\cdots`, suku terakhir (berlaku untuk Σx² dan A+/A−). Jumlah kriteria tampil penuh.
- `a_plus`/`a_minus`: substitusi `\max`/`\min` sesuai jenis, plus nama pemilik nilai (`idealPositiveIndex`/`idealNegativeIndex`).
- `d_plus`/`d_minus`: substitusi akar jumlah kuadrat, plus rincian selisih kuadrat per kriteria dari `squaredDiffPlus`/`squaredDiffMinus` (spec 02 4.3).

## 5. Perilaku dan aturan
- Stage `topsis`. Tabs segmented pill "Langkah 1" sampai "Langkah 7", tab awal Langkah 1, state tab lokal.
- Setiap tab memakai `StepHeader`. Tabel `overflow-x-auto`, kolom pertama sticky, angka maksimal 4 desimal (nol di belakang koma dibuang) rata kanan.

| Tab | Isi |
|-----|-----|
| 1 · X | Baris Jenis (badge) dan Bobot w di atas, lalu baris nilai `fmtRaw` per alternatif (Kode, Nama, nilai) |
| 2 · Pembagi | Baris Σx² dan √Σx² per kriteria (InspectCell) |
| 3 · R | Matriks r (InspectCell) + baris cek Σr² = 1 (`normalizedSquareSums`) |
| 4 · Y | Baris bobot di atas, badge jenis di header, matriks y (InspectCell) |
| 5 · A+ A− | Baris Jenis, A+, A− (InspectCell), Pemilik nilai A+, Pemilik nilai A− (nama alternatif) |
| 6 · D+ D− | Kode, Nama, D+, D− (InspectCell) |
| 7 · V | Kode, Nama, D+, D−, D+ + D− (`distanceSum`), V (InspectCell), Peringkat |

- **(usulan)** Baris Langkah 6 dan 7 urut position seperti Excel v3, bukan urut peringkat.
- Label tab memakai lingkaran nomor 18 px + teks pendek (DESIGN 6.5).
- Header bersingkatan (X, R, Y, w, A+, A−, D+, D−, V, Σx², √Σx²) memakai `TermHeader`. Tanda minus memakai `−` (U+2212).

## 6. UI
`PageHeader`, `Tabs`, `SectionCard`, `StepHeader`, `Table`, `Badge`, `InspectCell`, `InspectDialog`, `TermHeader`. State: terkunci/memuat lewat `StageGate`, sukses (tabel).

## 7. Teks UI
| Konteks | Teks |
|---------|------|
| Tab | `Langkah 1 · X`, `Langkah 2 · Pembagi`, `Langkah 3 · R`, `Langkah 4 · Y`, `Langkah 5 · A+ A−`, `Langkah 6 · D+ D−`, `Langkah 7 · V` |
| Judul langkah | Matriks keputusan (X) · Pembagi normalisasi · Matriks ternormalisasi (R) · Matriks ternormalisasi terbobot (Y) · Solusi ideal A+ dan A− · Jarak D+ dan D− · Nilai preferensi V dan peringkat |
| Arti langkah **(usulan)** | 1: Nilai asli setiap alternatif pada tiap kriteria beserta bobot AHP. · 2: Akar jumlah kuadrat tiap kriteria dipakai sebagai pembagi. · 3: Nilai dibagi pembaginya agar semua kriteria sebanding. · 4: Nilai ternormalisasi dikalikan bobot kriteria. · 5: Nilai terbaik dan terburuk tiap kriteria sesuai jenisnya. · 6: Jarak setiap alternatif ke solusi ideal positif dan negatif. · 7: Makin besar V, makin tinggi prioritas alternatif. |
| Label baris | Jenis · Bobot w · Σx² · √Σx² · Σr² · A+ · A− · Pemilik nilai A+ · Pemilik nilai A− |

## 8. Acceptance criteria
- AC-10-1 · Diberikan data preset, Ketika Langkah 7 dibuka, Maka V Kab. Brebes "0,9787" dengan peringkat 1, dan modal V menampilkan presisi penuh yang sama dengan `topsis.preference`.
- AC-10-2 · Diberikan Langkah 5, Ketika tampil, Maka pemilik nilai A+ C1 adalah Kota Semarang dan A+ C5 adalah Kab. Pemalang.
- AC-10-3 · Diberikan Langkah 2, Ketika pembagi C1 diklik, Maka substitusi memuat 3 suku pertama, `\cdots`, dan suku terakhir.
- AC-10-4 · Diberikan Langkah 3, Ketika tampil, Maka baris cek Σr² bernilai 1,0000 untuk setiap kriteria.
- AC-10-5 · Diberikan V Brebes, Ketika di-hover, Maka tooltip rumus umum tampil.
- AC-10-6 · Diberikan D+ Brebes diklik, Ketika modal terbuka, Maka ada rincian selisih kuadrat 5 kriteria dan hasil 0,0029.
- AC-10-7 · Diberikan tabel 35 baris, Ketika digulir horizontal, Maka kolom pertama tetap terlihat.

## 9. Tes
- AC-10-1, 10-5: E2E `flow.spec.js`. Angka V dan D+: unit `topsis.test.js`.
- AC-10-2 sampai 10-4, 10-6, 10-7: manual (Prompt 12).

## 10. Pertanyaan terbuka
Tidak ada. Kedua pertanyaan draft dijawab dengan usulan masing-masing (lihat Riwayat).

## Riwayat perubahan
- 2026-12-14 · Draft awal (Prompt 2).
- 2026-12-14 · Prompt 12: usulan dipakai apa adanya (baris Langkah 6 dan 7 urut position, teks arti langkah). `useWorkflow` mengembalikan `decisionMatrix` agar inspektor tidak menyusun ulang X. Selisih kuadrat di modal D+/D− ditulis dalam notasi ilmiah (`texSci`) karena dengan 4 atau 6 desimal hampir semuanya tampil nol. Nilai X di modal memakai `texRaw` (format asli seperti Langkah 1). Modal A+/A− memotong daftar 35 nilai y dan menyebut pemilik nilai, modal V menyebut peringkat.
- 2026-12-15 · Atas permintaan pengguna: `fmt` kini membulatkan ke maksimal 4 desimal dan membuang nol di belakang koma (`15,0000` → `15`, `15,0500` → `15,05`, `15,0578` tetap). Berlaku juga untuk `fmtPercent` dan `texNum`. Presisi penuh di modal tidak berubah. Tech spec 7.5 dan Bagian 13 diperbarui.
