# 07 · Matriks Penilaian
Status: disetujui
Rujukan: tech spec bagian 7.5 (`fmtRaw`, `parseInputNumber`), 8.2 (`saveCell`), 9.4, 12.6, 14.6 (data-testid), Lampiran B. DESIGN.md 6.6, 6.7, 6.11.

## 1. Tujuan
Grid alternatif × kriteria yang bisa diisi langsung di sel, lengkap dengan indikator kelengkapan.

## 2. Ruang lingkup
Masuk: `AssessmentsPage`, `MatrixCell`, progres terisi.
Tidak masuk: tombol dan dialog CSV (spec 08), navigasi keyboard antar sel (Tab/panah), undo, edit massal.

## 3. File yang dibuat atau diubah
`src/pages/AssessmentsPage.jsx`, `src/pages/assessments/MatrixCell.jsx`.

## 4. Kontrak data dan fungsi
- Data: `useWorkflow()` (`bundle`, `status.matrixFilled`, `status.matrixTotal`).
- `MatrixCell` prop: `sessionId`, `alternative`, `criterion`, `value` (`number | null`).
- Mutasi `saveCell({ sessionId, alternativeId, criterionId, value })`, sukses → invalidate `['bundle', id]`.
- Nilai awal input = nilai tersimpan dengan titik diganti koma, tanpa pemisah ribuan (`6.93` → `6,93`). Kosong → string kosong.

## 5. Perilaku dan aturan
- Stage `matrix`.
- Progres "{terisi} / {total} sel terisi" + `Progress` (tinggi 8, isi `brand-600`).
- Grid: baris = alternatif urut position, kolom = kriteria urut position. Kolom pertama sticky berisi kode (bobot 600) + nama. Header kriteria: kode, nama, satuan (`muted`), badge jenis. Tabel `overflow-x-auto`.
- Sel diam: `fmtRaw` rata kanan. Sel kosong: latar `warning-bg` 60% + teks "Kosong".
- Klik sel (atau Enter/Spasi saat fokus) → input. Enter atau blur menyimpan. Escape membatalkan tanpa request.
- Input diparse `parseInputNumber`. Error → pesan di bawah sel, input tetap terbuka, tidak ada request.
- Teks sama dengan nilai tersimpan → tutup tanpa request. Kosong pada sel berisi → hapus nilai.
- Saat menyimpan: opasitas 60% + spinner kecil, input nonaktif.
- **(usulan)** Simpan sukses tanpa toast (agar tidak ramai). Gagal → toast `toUserMessage`, sel kembali ke nilai tersimpan.
- Tanpa alternatif: `EmptyState` menggantikan grid.
- `data-testid`: `matrix-progress` pada teks progres, `cell-<kodeAlt>-<kodeKrit>` pada setiap sel.

## 6. UI
`PageHeader`, `SectionCard` (progres di atas tabel), `Table`, `Badge`, `Progress`, `EmptyState`, `Input` (tinggi 36, border `brand-500`). State: memuat dan terkunci lewat `StageGate`, kosong (`EmptyState`), error sel, menyimpan, tersimpan.

## 7. Teks UI
| Konteks | Teks |
|---------|------|
| Progres | {terisi} / {total} sel terisi |
| Sel kosong | Kosong |
| Error format | Gunakan koma untuk desimal dan tanpa pemisah ribuan. |
| Error negatif | Nilai tidak boleh negatif. |
| Label input (aria) **(usulan)** | Nilai {nama alternatif} pada {kode kriteria} |
| Kosong **(usulan)** | Judul "Belum ada alternatif", deskripsi "Tambahkan alternatif dulu agar matriks bisa diisi.", tombol "Kelola alternatif" |

## 8. Acceptance criteria
- AC-07-1 · Diberikan data preset, Ketika halaman dibuka, Maka `matrix-progress` menampilkan "175 / 175 sel terisi".
- AC-07-2 · Diberikan sel C4 Kab. Cilacap, Ketika diisi "6,93" lalu Enter, Maka tersimpan dan sel menampilkan "6,93".
- AC-07-3 · Diberikan sel apa pun, Ketika diisi "709.785", Maka pesan "Gunakan koma untuk desimal dan tanpa pemisah ribuan." tampil di bawah sel dan tidak ada yang tersimpan.
- AC-07-4 · Diberikan sel apa pun, Ketika diisi "-5", Maka pesan "Nilai tidak boleh negatif." tampil.
- AC-07-5 · Diberikan sel berisi, Ketika dikosongkan lalu Enter, Maka nilai terhapus, sel tampil "Kosong", progres berkurang satu, dan TOPSIS terkunci.
- AC-07-6 · Diberikan sel sedang diedit, Ketika Escape ditekan, Maka nilai kembali seperti semula tanpa request.
- AC-07-7 · Diberikan session tanpa alternatif dengan 3 kriteria, Ketika halaman dibuka, Maka `EmptyState` dengan tombol "Kelola alternatif" tampil.
- AC-07-8 · Diberikan 35 baris, Ketika tabel digulir horizontal, Maka kolom alternatif tetap terlihat.

## 9. Tes
- AC-07-1: E2E `flow.spec.js`. Isi 6 sel lewat edit langsung: E2E `gating.spec.js`.
- `parseInputNumber`: unit `format.test.js` (spec 02).
- AC-07-2 sampai 07-8: manual (Prompt 9).

## 10. Pertanyaan terbuka
1. Setuju simpan sel sukses tanpa toast?
2. Setuju teks label input dan `EmptyState`?

## Riwayat perubahan
- 2026-12-14 · Draft awal (Prompt 2).
