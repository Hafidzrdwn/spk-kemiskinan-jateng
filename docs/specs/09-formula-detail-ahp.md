# 09 · Detail Rumus dan Perhitungan AHP
Status: selesai
Rujukan: tech spec bagian 7.2, 7.4, 7.7, 12.7, 13, 14.1, Lampiran A dan B. DESIGN.md 6.5, 6.8, 6.9, 10.

## 1. Tujuan
Pola tabel bersih: hover angka menampilkan rumus umum, klik membuka modal substitusi angka. Pola ini dipakai pertama di halaman AHP (Langkah 1 sampai 5, urutan sama dengan Excel v3).

## 2. Ruang lingkup
Masuk: `glossary.js`, komponen `calc/*`, `inspectors.js` (kind `ahp.*`, `texText`, pemotongan suku), `AhpPage`.
Tidak masuk: kind `topsis.*` (spec 10), halaman Istilah (spec 13), analisis sensitivitas.

## 3. File yang dibuat atau diubah
`src/lib/glossary.js`, `src/lib/inspectors.js`, `src/components/calc/{Latex,InspectProvider,InspectCell,InspectDialog,TermHeader}.jsx`, `src/pages/AhpPage.jsx`, `src/pages/ahp/{SaatyScaleCard,PairwiseForm,JudgementPanel,AhpResultSteps}.jsx`. `src/components/ui/tooltip.jsx` mendapat prop `arrow` (default `true`) agar tooltip rumus bisa bergaya popover putih tanpa panah gelap.

## 4. Kontrak data dan fungsi
| Nama | Kontrak |
|------|---------|
| `GLOSSARY` | array `{ term, name, short, long, formula, group, page }` berisi seluruh Lampiran A. `group` ∈ `Umum`, `Indikator`, `AHP`, `TOPSIS`. Nilai `page` mengikuti spec 13 Bagian 4 |
| `findTerm(term)` | entri glosarium atau `undefined` |
| `findIndicatorTerm(criterionName)` | singkatan grup `Indikator` yang namanya (tanpa akhiran "(Cn)") sama dengan nama kriteria, tidak peka huruf besar/kecil, atau `undefined` |
| `Latex` | prop `latex`, `display` (bool). `katex.renderToString(latex, { displayMode, throwOnError: false })` dalam `useMemo` |
| `InspectProvider` | prop `results = { ahp, topsis, criteria, alternatives }`, `children`. Menyimpan state dialog dan merender satu `InspectDialog` |
| `InspectCell` | prop `kind`, `params`, `children` (angka terformat), `label` (untuk `aria-label` "Detail rumus {label}"). Hover 300 ms: tooltip rumus umum + "Klik untuk melihat substitusi angka". Klik: buka dialog |
| `InspectDialog` | bagian "Arti", "Rumus umum", "Substitusi angka", "Hasil" (Presisi penuh `fmtFull`, Nilai tampil), catatan Lampiran B |
| `TermHeader` | prop `term`, `children`. Garis bawah putus-putus, tooltip `name` + `short` |
| `buildInspection(kind, params, results)` | `{ title, description, general, steps, result: { full, shown } }`. `general` dan `steps` string LaTeX. Kind tidak dikenal → `Error` |
| `texText(s)` | escape `\ { } _ ^ # % & $ ~`, dibungkus `\text{…}` |

Kind AHP (params `{ i }` atau `{ i, j }`, indeks position): `ahp.column_sum`, `ahp.normalized`, `ahp.weight`, `ahp.weighted_sum`, `ahp.ratio`, `ahp.lambda_max`, `ahp.ci`, `ahp.ri`, `ahp.cr`, rumus persis tabel tech spec 13. Angka memakai `texNum`. Jumlah kriteria selalu tampil penuh. `description` diambil dari `long` glosarium istilah terkait **(usulan)**.

## 5. Perilaku dan aturan

### 5.1 Halaman AHP (stage `matrix`)
1. Kartu **Skala Saaty**: nilai 1, 3, 5, 7, 9 dengan frasa 7.4, nilai 2, 4, 6, 8 sebagai nilai tengah, kebalikan 1/x, dan cara baca baris dibanding kolom.
2. **Langkah 1 · Matriks perbandingan berpasangan (A)**: grid n×n. Diagonal terkunci `1`. Segitiga atas `Select` 17 label (`SAATY_VALUES`), nilai awal tersimpan atau `1`. Segitiga bawah `inverseLabel`, hanya baca, ikut berubah. Panel **Arti penilaian** di samping berisi `describeJudgement` tiap pasangan, mengikuti isi form. Badge `warning` "Belum disimpan" saat form berbeda dari data tersimpan (pasangan yang belum tersimpan dihitung berbeda). Tombol "Hitung dan simpan" menyimpan seluruh pasangan lewat `saveComparisons`, invalidate bundle, toast Lampiran B.
3. Langkah 2 sampai 5 dari data **tersimpan** (`useWorkflow().ahp`), hanya tampil jika perbandingan lengkap. Jika belum: `EmptyState` **(usulan)**.
   - **Langkah 2 · Jumlah setiap kolom**: matriks A (desimal) + baris Σ kolom.
   - **Langkah 3 · Normalisasi matriks**: ā + baris cek jumlah = 1 (`normalizedColumnSums`, spec 02 4.3).
   - **Langkah 4 · Bobot prioritas (w)**: kolom Kriteria, Nama, Jumlah baris, n, Bobot w, Bobot % (`fmtPercent`), Urutan (`weightRanks`). Footer **Total** menampilkan `weightSum` (harus 1 dan 100%). Di bawah tabel tampil **Urutan bobot**, misalnya `C3 > C2 > C4 > C5 > C1`, dengan persen tiap kriteria. Bobot yang tampil sama dihubungkan dengan `=`.
   - **Langkah 5 · Uji konsistensi**: tabel (A·w)ᵢ, wᵢ, rasio dengan footer **Rata-rata rasio** yang menampilkan λ maks (bisa diklik), lalu kartu λ maks, CI, RI, CR dan `StatusPill lg`. Tidak konsisten → `Alert` danger.
4. Setiap langkah memakai `StepHeader`. Angka maksimal 4 desimal tanpa nol di belakang koma. Angka hasil dibungkus `InspectCell`. Header bersingkatan memakai `TermHeader`.
5. Form disinkronkan ulang dari data tersimpan setelah simpan berhasil dan saat daftar kriteria berubah.
6. `data-testid="ahp-cr"` pada angka CR.

### 5.2 Teks kriteria di panel Arti penilaian **(perlu keputusan)**
Contoh tech spec memakai `C3 (P0)`, padahal tabel `criteria` tidak punya kolom singkatan. Usulan: cari entri glosarium grup `Indikator` yang `name`-nya diawali nama kriteria (mis. "Persentase Penduduk Miskin (C3)" → `P0`). Ketemu → `{kode} ({term})`. Tidak ketemu (session umum) → `{kode} ({nama kriteria})`.

## 6. UI
`SectionCard`, `StepHeader`, `Table`, `Select`, `Badge`, `StatusPill`, `Alert`, `Tooltip`, `Dialog` 720 px, `EmptyState`. Kolom pertama sticky. State: terkunci/memuat lewat `StageGate`, belum lengkap (`EmptyState`), belum disimpan (badge), menyimpan (tombol nonaktif + spinner), konsisten/tidak konsisten.

## 7. Teks UI
| Konteks | Teks |
|---------|------|
| Tombol / badge | Hitung dan simpan · Belum disimpan |
| Toast | Perbandingan AHP tersimpan. |
| Status | Konsisten (CR ≤ 0,10) · Tidak konsisten (CR > 0,10). Revisi penilaian di Langkah 1. |
| Alert tidak konsisten **(usulan)** | Bobot belum layak dipakai karena penilaian belum konsisten. TOPSIS dan Hasil Ranking terkunci sampai CR ≤ 0,10. |
| Belum lengkap **(usulan)** | Judul "Hasil belum tersedia", deskripsi "Simpan perbandingan di Langkah 1 untuk melihat Langkah 2 sampai 5." |
| Tooltip / catatan modal | Klik untuk melihat substitusi angka · Angka substitusi dibulatkan 4 desimal agar mudah dibaca. Hasil dihitung dari presisi penuh. |
| Arti langkah **(usulan)** | 1: Nilai aᵢⱼ menunjukkan seberapa penting kriteria baris dibanding kriteria kolom. · 2: Setiap kolom dijumlahkan sebagai pembagi normalisasi. · 3: Setiap nilai dibagi jumlah kolomnya sehingga tiap kolom berjumlah 1. · 4: Bobot adalah rata-rata baris matriks normalisasi. · 5: Penilaian layak dipakai jika CR tidak lebih dari 0,10. |

## 8. Acceptance criteria
- AC-09-1 · Diberikan data preset, Ketika halaman AHP dibuka, Maka `ahp-cr` menampilkan "0,0153" dengan status "Konsisten (CR ≤ 0,10)" dan bobot C3 tampil 0,4162.
- AC-09-2 · Diberikan bobot C3, Ketika di-hover, Maka tooltip rumus umum tampil. Ketika diklik, Maka modal memuat lima suku ā dibagi 5 dan hasil presisi penuh.
- AC-09-3 · Diberikan data preset, Ketika panel Arti penilaian tampil, Maka memuat "C3 (P0) lebih penting daripada C1 (GK) (nilai 5)".
- AC-09-4 · Diberikan Select (C1, C2) diubah ke `3`, Ketika belum disimpan, Maka sel (C2, C1) menjadi `1/3`, panel arti berubah, badge "Belum disimpan" tampil, dan Langkah 2 sampai 5 belum berubah.
- AC-09-5 · Diberikan pasangan siklik disimpan, Ketika halaman tampil, Maka status "Tidak konsisten (CR > 0,10)…" dan `Alert` tampil, serta TOPSIS terkunci.
- AC-09-6 · Diberikan header `w`, `CR`, `λ maks`, Ketika di-hover, Maka tooltip nama lengkap dan arti singkat tampil.
- AC-09-7 · Diberikan 3 kriteria baru tanpa perbandingan, Ketika halaman dibuka, Maka semua Select bernilai `1`, badge "Belum disimpan" tampil, dan Langkah 2 sampai 5 diganti `EmptyState`.
- AC-09-8 · Diberikan setiap `InspectCell`, Ketika difokus dengan keyboard dan Enter ditekan, Maka modal terbuka.

## 9. Tes
- AC-09-1, 09-2: E2E `flow.spec.js`. AC-09-5, 09-7: E2E `gating.spec.js`.
- AC-09-3, 09-4, 09-6, 09-8: manual (Prompt 11).

## 10. Pertanyaan terbuka
Tidak ada. Ketiga pertanyaan draft dijawab dengan usulan masing-masing (lihat Riwayat).

## Riwayat perubahan
- 2026-12-14 · Draft awal (Prompt 2).
- 2026-12-14 · Prompt 11: usulan dipakai apa adanya (singkatan dari glosarium dengan fallback `{kode} ({nama})`, `description` dari `long` glosarium, teks UI dan nama file). Langkah 2 sampai 5 ditaruh di `pages/ahp/AhpResultSteps.jsx`. Pencocokan singkatan memakai kesamaan nama (bukan awalan) agar tidak salah cocok. Modal RI menambahkan tabel RI n = 3 sampai 10 di bagian Arti. Tooltip rumus muncul setelah 300 ms, tooltip singkatan langsung.
- 2026-12-14 · Perapian UI setelah review screenshot E2E: modal rumus dibatasi setinggi layar. Judul dan arti tetap di atas, isi bergulir di dalam modal, dan catatan pembulatan di bawah. Arti ditulis langsung di bawah judul. Kotak rumus lebih rapat. Hasil tampil sebagai dua kartu (Nilai tampil yang ditonjolkan dan Presisi penuh). Isi dan urutan bagian tidak berubah.
- 2026-12-15 · Atas permintaan pengguna: `fmt` kini membulatkan ke maksimal 4 desimal dan membuang nol di belakang koma (`15,0000` → `15`, `15,0500` → `15,05`, `15,0578` tetap). Berlaku juga untuk `fmtPercent` dan `texNum`. Presisi penuh di modal tidak berubah. Tech spec 7.5 dan Bagian 13 diperbarui.
- 2026-12-15 · Atas permintaan pengguna: Langkah 4 diberi footer Total (Σw = 1, 100%) dan baris Urutan bobot (`C3 > C2 > ...`). Langkah 5 diberi footer Rata-rata rasio = λ maks. Tabel TOPSIS tidak diubah karena total kolomnya tidak bermakna, kecuali cek Σr² di Langkah 3 yang sudah ada.
