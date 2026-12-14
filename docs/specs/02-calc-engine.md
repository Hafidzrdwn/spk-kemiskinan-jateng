# 02 · Mesin Hitung dan Format Angka
Status: selesai
Rujukan: tech spec bagian 0 (D5, D11), 7.1 sampai 7.6, 9.2, 14.1 sampai 14.5, Lampiran B.

## 1. Tujuan
Fungsi murni AHP, TOPSIS, arti penilaian, format angka, dan status alur yang hasilnya cocok dengan benchmark Excel v3.

## 2. Ruang lingkup
Masuk: `src/lib/calc/ahp.js`, `src/lib/calc/topsis.js`, `src/lib/judgement.js`, `src/lib/format.js`, `src/lib/workflow.js`, tes unit `ahp`, `topsis`, `format`, `workflow`.
Tidak masuk: `inspectors.js` (spec 09, 10), `csv.js` (spec 08), React, Supabase.

## 3. File yang dibuat atau diubah
`src/lib/calc/ahp.js`, `src/lib/calc/topsis.js`, `src/lib/judgement.js`, `src/lib/format.js`, `src/lib/workflow.js`, `tests/unit/{ahp,topsis,format,workflow}.test.js`.

## 4. Kontrak data dan fungsi
Semua fungsi murni, float64, tanpa pembulatan (kecuali `format.js`).

### 4.1 `calc/ahp.js`
Ekspor dan bentuk keluaran persis tech spec 7.2: `SAATY_VALUES`, `RANDOM_INDEX`, `CR_THRESHOLD`, `parseSaaty`, `inverseLabel`, `buildMatrix(criterionIds, pairs)` (kunci `pairs` = `"rowId:colId"`, pasangan hilang → `null`), `calculateAhp(matrix)` (n di luar 3..10 → `RangeError('Jumlah kriteria harus 3 sampai 10.')`).

### 4.2 `calc/topsis.js`
`calculateTopsis(x, weights, types)` persis tech spec 7.3. Seri V dipecah indeks lebih kecil. Pemilik A+/A− seri diambil indeks pertama.

### 4.3 Angka turunan untuk tampilan **(usulan)**
Halaman AHP/TOPSIS butuh angka yang bukan keluaran rujukan. Agar matematika tetap di `calc/`, keluaran **ditambah** properti berikut (properti lama tetap):
| Fungsi | Properti tambahan | Dipakai di |
|--------|-------------------|-----------|
| `calculateAhp` | `normalizedColumnSums` (Σ kolom ā, cek = 1), `weightSum` (Σw, cek = 1), `weightRanks` (urutan bobot, 1 = terbesar, seri oleh indeks) | AHP Langkah 3 dan 4 |
| `calculateTopsis` | `normalizedSquareSums` (Σr² per kriteria, cek = 1), `distanceSum` (D+ + D−), `squaredDiffPlus` dan `squaredDiffMinus` (matriks m×n (yᵢⱼ − Aⱼ)²) | TOPSIS Langkah 3, 7, modal D+/D− |

### 4.4 `judgement.js`
`describeJudgement(label, rowText, colText)` → string sesuai tabel tech spec 7.4. Label < 1: kriteria kolom yang lebih penting, besaran = kebalikan label. Frasa: 1 `sama penting`, 3 `sedikit lebih penting`, 5 `lebih penting`, 7 `sangat lebih penting`, 9 `mutlak lebih penting`. Nilai genap memakai frasa ganjil di bawah dan di atasnya.

### 4.5 `format.js`
| Fungsi | Kontrak |
|--------|---------|
| `fmt(x, d = 4)` | `Intl.NumberFormat('id-ID')` dibulatkan ke maksimal `d` desimal, nol di belakang koma dibuang. Hasil bulat nol tanpa minus |
| `fmtRaw(x)` | id-ID, maksimum 6 desimal, pemisah ribuan titik |
| `fmtPercent(x, d = 2)` | `0.416212` → `41,62%` |
| `fmtFull(x)` | `String(x)` dengan titik diganti koma |
| `texNum(x, d = 4)` | `fmt` dengan koma → `{,}`, negatif dibungkus kurung |
| `parseInputNumber(text)` | Trim. Kosong → `{ value: null }`. Pola valid `^\d+(,\d+)?$` → `{ value }`. Diawali `-` → `{ error: 'Nilai tidak boleh negatif.' }`. Selain itu (termasuk titik) → `{ error: 'Gunakan koma untuk desimal dan tanpa pemisah ribuan.' }` **(usulan untuk input non-angka lain)** |

Masukan `fmt*` harus angka finit. Pemanggil yang menjaga nilai `null`.

### 4.6 `workflow.js`
`getStatus(bundle, ahp)` → `{ criteriaCount, criteriaOk, alternativesCount, matrixFilled, matrixTotal, matrixComplete, ahpComplete, ahpCr, ahpConsistent }`:
- `criteriaOk` = 3 ≤ n ≤ 10. `matrixTotal` = kriteria × alternatif. `matrixFilled` hanya menghitung sel milik kriteria dan alternatif yang ada. `matrixComplete` = total > 0 dan terisi = total.
- `ahpComplete` = `criteriaOk` dan setiap pasangan (i < j menurut position) punya perbandingan. `ahpCr` = `ahp?.cr ?? null`. `ahpConsistent` = `ahp?.consistent ?? false`.

`getBlockers(status, stage)` → `{ message, to, label }[]`. `status === null` → hanya blocker session. Urutan dan stage tempat blocker berlaku:
| Blocker | Stage | `to` | `label` |
|---------|-------|------|---------|
| Tanpa session | semua | `/sessions` | Buka Manajemen Session |
| Kriteria tidak 3..10 | matrix, topsis | `/criteria` | Kelola kriteria |
| Alternatif < 2 | topsis | `/alternatives` | Kelola alternatif |
| Matriks belum lengkap | topsis | `/assessments` | Lengkapi matriks |
| AHP belum lengkap | topsis | `/ahp` | Buka Perhitungan AHP |
| AHP tidak konsisten (hanya jika `ahpComplete`) | topsis | `/ahp` | Revisi AHP |

Semua blocker yang berlaku ditampilkan sekaligus. CR di pesan memakai `fmt(cr)`.

`getSteps(status)` → 6 langkah `{ key, label, to, done, current }`:
| key | label | to | done |
|-----|-------|----|------|
| session | Session | `/sessions` | `status !== null` |
| criteria | Kriteria | `/criteria` | `criteriaOk` |
| alternatives | Alternatif | `/alternatives` | alternatif ≥ 2 |
| matrix | Matriks Penilaian | `/assessments` | `matrixComplete` |
| ahp | AHP Konsisten | `/ahp` | `ahpComplete` dan `ahpConsistent` |
| ranking | TOPSIS dan Ranking | `/ranking` **(usulan)** | lima langkah sebelumnya selesai |

`current` = langkah pertama yang belum selesai. Semua selesai → tidak ada `current`.

## 5. Perilaku dan aturan
- Pembagi TOPSIS 0 → r = 0. D+ + D− = 0 → V = 0 (rujukan 7.3).
- `CI` memakai `Math.max(0, …)` agar tidak tampil `-0,0000`.
- Kode boleh dipecah menjadi fungsi kecil asal nama ekspor dan keluaran sama.

## 6. UI
Tidak ada UI.

## 7. Teks UI
Pesan blocker persis Lampiran B. Pesan `parseInputNumber` persis Lampiran B. Kalimat judgement persis tech spec 7.4.

## 8. Acceptance criteria
- AC-02-1 · Diberikan perbandingan BPS (14.1), Ketika `calculateAhp`, Maka Σ kolom, ā, w, (A·w), rasio, λ maks 5,068323, CI 0,017081, RI 1,12, CR 0,015251 cocok dengan toleransi 1e-6 dan `consistent` true.
- AC-02-2 · Diberikan kasus identitas dan siklik n = 3 (14.4), Ketika `calculateAhp`, Maka nilainya sesuai tabel 14.4 dan siklik tidak konsisten.
- AC-02-3 · Diberikan matriks 2×2 atau 11×11, Ketika `calculateAhp`, Maka `RangeError`.
- AC-02-4 · Diberikan satu pasangan hilang, Ketika `buildMatrix`, Maka `null`.
- AC-02-5 · Diberikan referensi kecil 14.3, Ketika `calculateTopsis`, Maka semua besaran cocok 1e-6 dan peringkat A1=3, A2=4, A3=2, A4=1 (`order` [3, 2, 0, 1]).
- AC-02-6 · Diberikan dataset BPS dan bobot AHP, Ketika `calculateTopsis`, Maka V delapan baris benchmark 14.2 cocok 5e-5, D+ dan D− Brebes cocok, 35 peringkat unik, semua V di [0, 1].
- AC-02-7 · Diberikan dua V sama, Ketika `calculateTopsis`, Maka indeks lebih kecil mendapat peringkat lebih baik.
- AC-02-8 · Diberikan contoh tabel 7.5, Ketika fungsi format dipanggil, Maka hasilnya sama (`fmt(0.978657)` = `0,9787`, `fmt(-0.00001)` = `0,0000`, `fmtRaw(709785)` = `709.785`, `fmtPercent(0.416212)` = `41,62%`, `parseInputNumber('709.785')` → error).
- AC-02-9 · Diberikan contoh 7.4, Ketika `describeJudgement`, Maka kalimat persis sama.
- AC-02-10 · Diberikan status-status di 14.5, Ketika `getBlockers`/`getSteps`, Maka blocker dan `current` sesuai tabel 4.6.
- AC-02-11 · Diberikan properti tambahan 4.3, Ketika dihitung untuk data BPS, Maka `normalizedColumnSums` dan `normalizedSquareSums` bernilai 1 (1e-9).

## 9. Tes
| File | AC |
|------|----|
| `ahp.test.js` | 02-1, 02-2, 02-3, 02-4, `parseSaaty`, `inverseLabel`, 02-11 bagian AHP |
| `topsis.test.js` | 02-5, 02-6, 02-7, 02-11 bagian TOPSIS |
| `format.test.js` | 02-8 |
| `workflow.test.js` | 02-10: tanpa session, kriteria < 3, matriks belum penuh, CR > 0,10, semua siap → blocker topsis kosong, tepat satu `current` |
| manual (Prompt 11) | 02-9 lewat panel Arti penilaian |

Benchmark dibaca dari `src/data/bps_jateng_2025.json`. Toleransi tidak boleh dilonggarkan.

## 10. Pertanyaan terbuka
1. Setuju menambah properti turunan di 4.3? Tanpa itu, Σ cek, urutan bobot, D+ + D−, dan selisih kuadrat terpaksa dihitung di komponen (melanggar D5).
2. Setuju langkah "TOPSIS dan Ranking" di `getSteps` mengarah ke `/ranking`?
3. Setuju input sel non-angka selain titik dan minus (mis. `abc`, `5,`) memakai pesan "Gunakan koma untuk desimal dan tanpa pemisah ribuan."?

## Riwayat perubahan
- 2026-12-14 · Draft awal (Prompt 2).
- 2026-12-15 · Atas permintaan pengguna: `fmt` kini membulatkan ke maksimal 4 desimal dan membuang nol di belakang koma (`15,0000` → `15`, `15,0500` → `15,05`, `15,0578` tetap). Berlaku juga untuk `fmtPercent` dan `texNum`. Presisi penuh di modal tidak berubah. Tech spec 7.5 dan Bagian 13 diperbarui.
- 2026-12-15 · `calculateAhp` menambah `weightSum` (Σw) untuk footer Total di AHP Langkah 4.
