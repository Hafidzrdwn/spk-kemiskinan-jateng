# 13 · Halaman Istilah (non-MVP)
Status: selesai
Rujukan: tech spec bagian 1 (F13), 12.10, Lampiran A. DESIGN.md 6.2, 6.11, 9.

## 1. Tujuan
Halaman glosarium yang bisa dicari, memakai data yang sama dengan tooltip singkatan (`TermHeader`).

## 2. Ruang lingkup
Masuk: `GlossaryPage`.
Tidak masuk: menambah atau mengubah istilah lewat UI, istilah di luar Lampiran A. Dikerjakan paling akhir, setelah semua fitur MVP.

## 3. File yang dibuat atau diubah
`src/pages/GlossaryPage.jsx`, `src/pages/glossary/TermItem.jsx`.

## 4. Kontrak data dan fungsi
- Sumber: `GLOSSARY` dari `src/lib/glossary.js` (spec 09). Tidak ada data baru.
- Field `page` setiap istilah **(usulan)**: Umum → SPK, MADM `/dashboard`, Session `/sessions`, Alternatif `/alternatives`, Kriteria, Benefit, Cost `/criteria`, AHP `/ahp`, TOPSIS `/topsis`. Indikator → `/criteria`. AHP → `/ahp`. TOPSIS → `/topsis`, kecuali V dan Peringkat → `/ranking`.

## 5. Perilaku dan aturan
- Tidak dibungkus `StageGate` (selalu terbuka).
- `SearchInput` mencari di `term`, `name`, dan `long` (trim, tidak peka huruf besar/kecil). Simbol seperti `D+` dicari apa adanya.
- Daftar dikelompokkan per grup dengan urutan Umum, Indikator dan sumber data, AHP, TOPSIS. Grup tanpa hasil disembunyikan.
- Setiap item: istilah (bobot 600), nama lengkap, arti (`long`), rumus `Latex` bila ada, link "Dipakai di {judul halaman}" ke `page`.
- Hasil cari kosong: `EmptyState`.

## 6. UI
`PageHeader`, `SearchInput`, `SectionCard` per grup, `Latex`, `EmptyState`. State: sukses, hasil kosong.

## 7. Teks UI
| Konteks | Teks |
|---------|------|
| Header | Istilah · Daftar istilah dan singkatan yang dipakai di aplikasi. |
| Grup | Umum · Indikator dan sumber data · AHP · TOPSIS |
| Cari **(usulan)** | Placeholder "Cari istilah, nama, atau arti" |
| Link **(usulan)** | Dipakai di {judul halaman} |
| Kosong **(usulan)** | Judul "Istilah tidak ditemukan", deskripsi "Coba kata kunci lain." |

## 8. Acceptance criteria
- AC-13-1 · Diberikan halaman Istilah, Ketika dibuka tanpa kata kunci, Maka seluruh istilah Lampiran A tampil dalam 4 grup.
- AC-13-2 · Diberikan kata kunci "D+", Ketika dicari, Maka istilah D+ tampil beserta rumusnya.
- AC-13-3 · Diberikan kata kunci "zzz", Ketika dicari, Maka `EmptyState` "Istilah tidak ditemukan" tampil.
- AC-13-4 · Diberikan istilah CR, Ketika link "Dipakai di Perhitungan AHP" diklik, Maka pindah ke `/ahp`.
- AC-13-5 · Diberikan tidak ada session aktif, Ketika halaman dibuka, Maka tetap terbuka tanpa `LockedPanel`.

## 9. Tes
Semua AC manual (Prompt 15). Skrip demo langkah 9 memakai AC-13-2.

## 10. Pertanyaan terbuka
Tidak ada. Kedua pertanyaan draft dijawab dengan usulan masing-masing (lihat Riwayat).

## Riwayat perubahan
- 2026-12-14 · Draft awal (Prompt 2).
- 2026-12-14 · Prompt 15: usulan dipakai apa adanya (pemetaan `page` yang sudah ada di `glossary.js`, pencarian mencakup `long`, teks cari, link, dan kosong, file `TermItem.jsx`). Judul halaman pada link diambil dari `findNavItem` di `src/lib/navigation.js` agar sama dengan judul di sidebar. Istilah ditampilkan sebagai kartu dalam grid 2 kolom di layar sedang ke atas.
