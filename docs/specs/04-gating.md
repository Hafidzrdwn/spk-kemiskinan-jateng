# 04 · Status Alur dan Gating
Status: disetujui
Rujukan: tech spec bagian 0 (D4, D10), 7.6, 8.3 (`useWorkflow`), 9, 10, Lampiran B. DESIGN.md 6.10, 6.11.

## 1. Tujuan
Halaman ber-stage terkunci atau terbuka sesuai aturan tech spec 9, dengan pesan dan tombol menuju langkah yang harus diselesaikan.

## 2. Ruang lingkup
Masuk: `useWorkflow`, `StageGate`, `LockedPanel`, tanda terkunci di sidebar, pembungkusan halaman ber-stage.
Tidak masuk: logika `getStatus`/`getBlockers`/`getSteps` (spec 02), isi halaman.

## 3. File yang dibuat atau diubah
`src/hooks/useWorkflow.js`, `src/components/gate/StageGate.jsx`, `src/components/gate/LockedPanel.jsx`, `src/components/layout/AppSidebar.jsx`, `src/pages/{Criteria,Alternatives,Assessments,Ahp,Topsis,Ranking}Page.jsx`.

## 4. Kontrak data dan fungsi

### 4.1 `useWorkflow()`
Mengembalikan `{ isLoading, isError, error, refetch, session, bundle, ahp, topsis, status, blockers, steps }`:
| Properti | Isi |
|----------|-----|
| `session` | baris dari `useSessions` yang id-nya `activeSessionId`, atau `null` |
| `bundle` | data `useSessionBundle(activeSessionId)` |
| `ahp` | `calculateAhp(buildMatrix(ids, pairs))` jika `criteriaOk` dan `buildMatrix` tidak `null`, selain itu `null`. `ids` urut position, `pairs` dari `comparisons` |
| `topsis` | `calculateTopsis(x, ahp.weights, types)` jika `ahp.consistent`, `matrixComplete`, dan alternatif ≥ 2, selain itu `null`. `x[i][j]` = nilai alternatif i (position) pada kriteria j (position) |
| `status` | `null` jika tidak ada session aktif, selain itu `getStatus(bundle, ahp)` |
| `blockers` **(usulan)** | objek per stage `{ session, matrix, topsis }`, masing-masing hasil `getBlockers(status, stage)` |
| `steps` | `getSteps(status)` |
| `isLoading` | session aktif ada dan bundle (atau daftar session) masih dimuat pertama kali |

Semua turunan memakai `useMemo` dengan dependensi data query. Tidak ada state lokal salinan server.

### 4.2 Komponen
| Komponen | Prop | Perilaku |
|----------|------|----------|
| `StageGate` | `stage: 'session' \| 'matrix' \| 'topsis'`, `children` | Memuat → skeleton. Error → panel error **(usulan)**. `blockers[stage]` tidak kosong → `LockedPanel`. Selain itu `children` |
| `LockedPanel` | `blockers` | Kartu maks 640 px, ikon `Lock` dalam lingkaran `warning-bg`, judul, deskripsi, daftar blocker (pesan kiri, tombol `outline sm` ke `to` di kanan, pemisah border) |

## 5. Perilaku dan aturan
- Peta stage persis tech spec 9.1. Dashboard, Manajemen Session, dan Istilah tidak dibungkus.
- **(usulan)** `PageHeader` tetap tampil di atas, `StageGate` hanya membungkus isi di bawahnya.
- Sidebar: item yang `blockers[item.stage]` tidak kosong tampil opasitas 55% + ikon `Lock` 12 px di kanan, tetap bisa diklik. Saat collapsed, tooltip tetap menyebut nama menu.
- Skeleton memakai komponen `Skeleton` dengan bentuk kartu (radius 20).
- Panel error **(usulan)**: `SectionCard` berisi pesan `error.message` dan tombol "Coba lagi" yang memanggil `refetch`.
- Data berubah → invalidate → `useWorkflow` menghitung ulang → gating berubah tanpa muat ulang halaman (D4, tech spec 9.3, 9.4).
- Halaman AHP tetap terbuka saat CR > 0,10 (stage `matrix`).

## 6. UI
Komponen DESIGN.md: `SectionCard`, `Skeleton`, `Button` (`outline sm`), ikon `Lock`. State: memuat (skeleton), error (panel error), terkunci (`LockedPanel`), terbuka (isi halaman).

## 7. Teks UI
- Judul panel: "Menu ini masih terkunci". Deskripsi: "Selesaikan langkah berikut agar menu ini terbuka."
- Pesan dan tombol blocker: persis Lampiran B (lihat spec 02 Bagian 4.6).
- Panel error **(usulan)**: judul "Data session gagal dimuat", tombol "Coba lagi".

## 8. Acceptance criteria
- AC-04-1 · Diberikan tidak ada session aktif, Ketika membuka Kriteria sampai Hasil Ranking, Maka tampil `LockedPanel` dengan pesan "Pilih atau buat session terlebih dahulu." dan tombol "Buka Manajemen Session".
- AC-04-2 · Diberikan session dengan 2 kriteria, Ketika membuka Matriks Penilaian atau Perhitungan AHP, Maka terkunci dengan pesan "Kriteria harus 3 sampai 10. Saat ini ada 2 kriteria." dan tombol "Kelola kriteria".
- AC-04-3 · Diberikan 3 kriteria, 2 alternatif, matriks 4 / 6 sel, Ketika membuka TOPSIS, Maka terkunci dengan pesan "Matriks penilaian belum lengkap (4 / 6 sel terisi)." dan pesan AHP yang berlaku.
- AC-04-4 · Diberikan semua syarat terpenuhi tetapi CR > 0,10, Ketika membuka TOPSIS atau Ranking, Maka terkunci dengan pesan CR, sedangkan halaman AHP tetap terbuka.
- AC-04-5 · Diberikan semua syarat terpenuhi, Ketika membuka TOPSIS dan Ranking, Maka isi halaman tampil.
- AC-04-6 · Diberikan menu terkunci, Ketika sidebar tampil, Maka item redup dengan ikon gembok dan tetap bisa diklik menuju halamannya.
- AC-04-7 · Diberikan TOPSIS terbuka, Ketika satu sel matriks dikosongkan, Maka TOPSIS dan Ranking langsung terkunci tanpa muat ulang.
- AC-04-8 · Diberikan bundle sedang dimuat, Ketika halaman ber-stage dibuka, Maka tampil skeleton, bukan `LockedPanel`.

## 9. Tes
- AC-04-1 sampai 04-5: unit `workflow.test.js` (logika) dan E2E `gating.spec.js` (UI).
- AC-04-6, 04-8: manual (Prompt 6).
- AC-04-7: manual (Prompt 9), dan bagian siklik `gating.spec.js` membuktikan perubahan langsung.

## 10. Pertanyaan terbuka
1. Setuju `blockers` di `useWorkflow` berbentuk objek per stage?
2. Setuju `PageHeader` tetap tampil di halaman terkunci?
3. Setuju ada panel error dengan tombol "Coba lagi" saat bundle gagal dimuat?

## Riwayat perubahan
- 2026-12-14 · Draft awal (Prompt 2).
