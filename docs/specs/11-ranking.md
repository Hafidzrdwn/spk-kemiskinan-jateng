# 11 · Hasil Ranking
Status: selesai
Rujukan: tech spec bagian 12.9, 13, 14.2, 14.6 (data-testid). DESIGN.md 6.6, 7.4.

## 1. Tujuan
Tabel peringkat lengkap dengan pencarian, sorotan 5 teratas dan 3 terbawah, serta dua grafik batang horizontal.

## 2. Ruang lingkup
Masuk: `RankingPage`, `RankBarChart`.
Tidak masuk: ekspor PDF/Excel, analisis sensitivitas, kontribusi kriteria, peta (out of scope).

## 3. File yang dibuat atau diubah
`src/pages/RankingPage.jsx`, `src/components/charts/RankBarChart.jsx`.

## 4. Kontrak data dan fungsi
- Data: `useWorkflow()` → `topsis` (`order`, `ranks`, `dPlus`, `dMinus`, `preference`), `bundle.alternatives`. Halaman dibungkus `InspectProvider`.
- `RankBarChart` prop: `data = { label, fullLabel, value }[]` (label `kode · nama`, dipotong bila lebih dari 28 karakter, `fullLabel` untuk tooltip), `tone: 'top' | 'bottom'`. Memakai Recharts lewat `ChartContainer` shadcn, `layout="vertical"`.

## 5. Perilaku dan aturan
- Stage `topsis`.
- Tabel urut peringkat (`topsis.order`): Peringkat, Kode, Nama, D+, D−, V. V dibungkus `InspectCell` (`topsis.v`). D+ dan D− tampil `fmt` tanpa inspeksi.
- `SearchInput` menyaring kode atau nama (tidak peka huruf besar/kecil). Peringkat dan sorotan tidak berubah karena pencarian.
- Sorotan: peringkat ≤ 5 latar `brand-100` 60%. Peringkat ≥ m − 2 latar `danger-bg` 60%. Jika tumpang tindih, sorotan 5 teratas menang. Legenda kecil di atas tabel.
- Status tidak hanya warna: legenda menyebut "5 teratas" dan "3 terbawah".
- `data-testid="rank-row-<peringkat>"` pada setiap baris.
- Grafik **10 teratas** (peringkat 1 sampai 10) dan **5 terbawah** (peringkat m − 4 sampai m). Data kurang → tampil yang ada. Urutan dari atas: peringkat terkecil dulu **(usulan)**.
- Batang radius penuh tinggi 20, nilai V (`fmt`) di kanan batang, grid tipis `border`, tanpa garis sumbu tebal. 10 teratas: gradien `brand-800` ke `brand-500` (`<linearGradient>` dengan warna dari variabel CSS). 5 terbawah: `brand-300`.
- **(usulan)** Label kategori lebih dari 28 karakter dipotong dengan `…` dan teks lengkap ada di tooltip grafik, agar label tidak bertumpuk.

## 6. UI
`PageHeader`, `SectionCard` (tabel, dua grafik berdampingan di layar lebar, bertumpuk di layar sempit), `SearchInput`, `Table`, `InspectCell`, `RankBarChart`. State: terkunci/memuat lewat `StageGate`, hasil cari kosong (baris teks), sukses.

## 7. Teks UI
| Konteks | Teks |
|---------|------|
| Judul kartu | Peringkat alternatif · 10 teratas · 5 terbawah |
| Legenda | 5 teratas · 3 terbawah |
| Kolom | Peringkat · Kode · Nama · D+ · D− · V |
| Cari | Placeholder "Cari kode atau nama" · kosong "Tidak ada alternatif yang cocok." |

Judul kartu dan teks cari bertanda **(usulan)**.

## 8. Acceptance criteria
- AC-11-1 · Diberikan data preset, Ketika halaman dibuka, Maka `rank-row-1` berisi Kab. Brebes 0,9787 dan `rank-row-35` berisi Kota Salatiga 0,0743.
- AC-11-2 · Diberikan data preset, Ketika mencari "Pekalongan", Maka tersisa 2 baris dengan peringkat aslinya.
- AC-11-3 · Diberikan tabel, Ketika tampil, Maka baris peringkat 1 sampai 5 berlatar hijau lembut dan 33 sampai 35 berlatar merah lembut, beserta legenda.
- AC-11-4 · Diberikan V Brebes, Ketika diklik, Maka modal rumus V terbuka.
- AC-11-5 · Diberikan data preset, Ketika grafik tampil, Maka 10 teratas dimulai Brebes dan 5 terbawah diakhiri Kota Salatiga, tanpa label bertumpuk.
- AC-11-6 · Diberikan 4 alternatif, Ketika halaman dibuka, Maka grafik menampilkan data yang ada tanpa error.

## 9. Tes
- AC-11-1: E2E `flow.spec.js`.
- AC-11-2 sampai 11-6: manual (Prompt 13).

## 10. Pertanyaan terbuka
Tidak ada. Kedua pertanyaan draft dijawab dengan usulan masing-masing (lihat Riwayat).

## Riwayat perubahan
- 2026-12-14 · Draft awal (Prompt 2).
- 2026-12-14 · Prompt 13: usulan dipakai apa adanya (grafik urut peringkat terkecil di atas, label lebih dari 28 karakter dipotong dengan teks lengkap di tooltip grafik, judul kartu dan teks cari). `RankBarChart` menerima `data = { label, fullLabel, value }[]` agar tooltip bisa menampilkan label lengkap. Tabel peringkat hanya 6 kolom sehingga tidak memakai kolom sticky. Dengan alternatif kurang dari 8, sorotan 5 teratas menang sesuai aturan tumpang tindih.
