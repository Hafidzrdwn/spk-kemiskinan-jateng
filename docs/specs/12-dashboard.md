# 12 · Dashboard
Status: disetujui
Rujukan: tech spec bagian 7.6 (`getSteps`), 12.2, 14.2, Lampiran B. DESIGN.md 6.2, 6.3, 6.11, 7.1 sampai 7.3, 11.

## 1. Tujuan
Ringkasan session aktif yang meniru komposisi referensi: kartu angka, progres alur, bobot kriteria, serta 5 teratas dan 3 terbawah.

## 2. Ruang lingkup
Masuk: `DashboardPage`, `HalfGauge`, `PillBarChart`, daftar ringkas peringkat.
Tidak masuk: widget referensi yang tidak dipakai (avatar, notifikasi, time tracker, reminders), grafik selain bobot dan progres.

## 3. File yang dibuat atau diubah
`src/pages/DashboardPage.jsx`, `src/pages/dashboard/RankList.jsx` **(usulan)**, `src/components/charts/HalfGauge.jsx`, `src/components/charts/PillBarChart.jsx`.

## 4. Kontrak data dan fungsi
- Data: `useWorkflow()` → `session`, `status`, `steps`, `ahp`, `topsis`, `bundle`. Tidak dibungkus `StageGate`.
- `HalfGauge` prop: `steps` (hasil `getSteps`). Menghitung tampilan saja: jumlah `done`, satu `current`, sisanya arsir.
- `PillBarChart` prop: `data = { code, weight }[]` urut position. Warna menurut urutan bobot (`weightRanks`).
- `RankList` prop: `title`, `items = { rank, code, name, value }[]`, `tone: 'top' | 'bottom'`.

## 5. Perilaku dan aturan
- Tanpa session aktif: hanya `EmptyState` "Belum ada session aktif" + tombol "Buka Manajemen Session".
- Baris 4 `StatCard` (grid 12 kolom, gap 16):
  1. **Peringkat 1** (`hero`): nama alternatif + `V = 0,9787`. `topsis` null → "Belum ada hasil". Tombol ke `/ranking`.
  2. **Kriteria**: jumlah + "Minimal 3, maksimal 10". Tombol ke `/criteria`.
  3. **Alternatif**: jumlah + "Minimal 2". Tombol ke `/alternatives`.
  4. **Konsistensi AHP**: CR `fmt` + `StatusPill` (Konsisten / Tidak konsisten / Belum dihitung). Tanpa `ahp` → "-" **(usulan)**. Tombol ke `/ahp`.
- **Progres alur**: `HalfGauge` (angka `x/6`, caption "tahap selesai", legenda Selesai, Sedang dikerjakan, Belum) + daftar 6 langkah. Selesai: centang hijau. Current: ditandai `brand-400` dan teks bobot 600. Belum: lingkaran berarsir. Setiap langkah adalah link ke `to`.
- **Bobot kriteria (AHP)**: `PillBarChart` DESIGN 7.3. **(usulan)** Tampil jika `ahp` ada (perbandingan lengkap). CR > 0,10 tetap ditampilkan dengan `StatusPill` danger "Tidak konsisten" di judul kartu. Tanpa `ahp`: `EmptyState` kecil dengan link ke `/ahp`.
- **5 teratas** dan **3 terbawah**: daftar peringkat, kode, nama, V (`fmt`), tombol "Lihat semua" ke `/ranking`. `topsis` null → pesan langkah berikutnya.
- Data belum siap: pesan singkat "Langkah berikutnya: {label langkah current}." dengan link ke `to` langkah itu.

## 6. UI
`PageHeader`, `StatCard` (×4), `SectionCard`, `StatusPill`, `HalfGauge`, `PillBarChart`, `RankList`, `EmptyState`. Arsir lewat `bg-hatch` (HTML) dan `<pattern>` (SVG). State: tanpa session, memuat (`Skeleton` kartu), sebagian siap, siap.

## 7. Teks UI
| Konteks | Teks |
|---------|------|
| Header | Dashboard · Ringkasan alur perhitungan dan hasil pada session aktif. |
| Kartu | Peringkat 1 · Kriteria · Alternatif · Konsistensi AHP |
| Keterangan kartu | Belum ada hasil · Minimal 3, maksimal 10 · Minimal 2 |
| Status AHP | Konsisten (CR ≤ 0,10) · Tidak konsisten (CR > 0,10) · Belum dihitung |
| Judul bagian | Progres alur · Bobot kriteria (AHP) · 5 teratas · 3 terbawah |
| Gauge | tahap selesai · Selesai · Sedang dikerjakan · Belum |
| Tombol | Lihat semua · Buka Manajemen Session |
| Tanpa session | Belum ada session aktif · deskripsi **(usulan)** "Pilih atau buat session untuk mulai menghitung." |
| Belum siap **(usulan)** | Langkah berikutnya: {label}. |

## 8. Acceptance criteria
- AC-12-1 · Diberikan tidak ada session aktif, Ketika Dashboard dibuka, Maka hanya `EmptyState` "Belum ada session aktif" dengan tombol "Buka Manajemen Session".
- AC-12-2 · Diberikan data preset, Ketika Dashboard dibuka, Maka progres "6/6", kartu Peringkat 1 "Kab. Brebes" dengan "V = 0,9787", CR "0,0153" berstatus Konsisten.
- AC-12-3 · Diberikan data preset, Ketika bobot tampil, Maka C3 paling tinggi (41,62%) dan berwarna paling gelap.
- AC-12-4 · Diberikan data preset, Ketika daftar tampil, Maka 5 teratas Brebes, Pemalang, Banyumas, Kebumen, Cilacap dan 3 terbawah Kota Pekalongan, Kota Magelang, Kota Salatiga.
- AC-12-5 · Diberikan session baru kosong, Ketika Dashboard dibuka, Maka progres 1/6, langkah Kriteria ditandai sedang dikerjakan, dan pesan "Langkah berikutnya: Kriteria." tampil.
- AC-12-6 · Diberikan setiap kartu, Ketika tombol panah diklik, Maka pindah ke halaman terkait.

## 9. Tes
- AC-12-2 (Peringkat 1): E2E `flow.spec.js`. AC-12-1: langkah awal `flow.spec.js` (Dashboard kosong).
- AC-12-3 sampai 12-6: manual (Prompt 14).

## 10. Pertanyaan terbuka
1. Setuju grafik bobot tetap tampil saat CR > 0,10 dengan penanda "Tidak konsisten"?
2. Setuju kartu Konsistensi AHP menampilkan "-" saat belum dihitung?
3. Setuju teks bertanda usulan?

## Riwayat perubahan
- 2026-12-14 · Draft awal (Prompt 2).
