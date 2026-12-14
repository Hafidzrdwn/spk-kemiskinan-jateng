# 05 · Manajemen Session dan Preset BPS
Status: selesai
Rujukan: tech spec bagian 0 (D3, D6), 6, 8.2, 8.3, 12.3, Lampiran B. DESIGN.md 6.1 sampai 6.4, 6.6, 6.11, 6.12, 9.

## 1. Tujuan
Membuat, mengubah, menghapus, dan mengaktifkan session, serta memuat data BPS Jateng 2025 ke session kosong.

## 2. Ruang lingkup
Masuk: `SessionsPage` (tabel, dialog buat/ubah, konfirmasi hapus, aktifkan, preset).
Tidak masuk: duplikasi session, impor/ekspor session, berbagi session, login.

## 3. File yang dibuat atau diubah
`src/pages/SessionsPage.jsx`, `src/pages/sessions/SessionFormDialog.jsx` (dipakai untuk buat dan ubah), `src/pages/sessions/SessionsTable.jsx`, `src/lib/format.js` (`fmtDate`), `src/components/common/IconAction.jsx`, `src/components/ui/dropdown-menu.jsx` (shadcn, styling DESIGN 6.12).

## 4. Kontrak data dan fungsi
- Data: `useSessions()`, `useActiveSession()`.
- Mutasi (`useMutation`): `createSession`, `updateSession`, `deleteSession`, `loadPreset(sessionId, dataset)` dengan `dataset` dari `src/data/bps_jateng_2025.json`.
- Invalidate: buat/ubah/hapus → `['sessions']`. Preset → `['sessions']` dan `['bundle', id]`. Hapus → juga `removeQueries(['bundle', id])`.
- `fmtDate(iso)` di `format.js`: `Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })`, contoh `14 Des 2026`.

## 5. Perilaku dan aturan
- Tabel urut `created_at` menurun. Kolom: Nama, Deskripsi (dipotong satu baris, tooltip teks lengkap), Kriteria, Alternatif, Dibuat, lalu aksi. Session aktif diberi badge "Aktif".
- Aksi baris:
  - `IconAction` **Ubah** (ikon `Pencil`) dan **Hapus** (ikon `Trash2`, varian bahaya) selalu terlihat.
  - `IconAction` **Aksi lain** (ikon `MoreHorizontal`) membuka dropdown berisi "Aktifkan" (ikon `CircleCheck`, hanya session yang tidak aktif) dan "Muat preset BPS Jateng 2025" (ikon `Database`, hanya jika `criteriaCount === 0` dan `alternativesCount === 0`). Jika dropdown tidak berisi item, pemicunya disembunyikan tetapi ruangnya tetap agar kolom sejajar.
  - Selama preset dimuat, pemicu "Aksi lain" menampilkan spinner dan nonaktif.
- Buat session: dialog berisi Nama (wajib, 1 sampai 120 karakter), Deskripsi (opsional, maks 1000), checkbox "Langsung isi dengan data BPS Jateng 2025" (default tidak dicentang). Urutan: `createSession` → refetch daftar → jika belum ada session aktif `setActiveSessionId(id)` → jika dicentang `loadPreset`. Pengguna **tetap di Manajemen Session** (tidak ada navigasi).
- Toast buat session: jika langsung aktif "Session dibuat dan langsung aktif." Jika sudah ada session aktif lain, session aktif tidak berubah dan toast "Session dibuat." memiliki tombol aksi "Aktifkan" yang mengaktifkan session baru.
- Preset gagal setelah session dibuat: session tetap ada, toast error, pengguna bisa memakai "Muat preset BPS Jateng 2025" dari menu baris.
- Ubah: dialog yang sama dengan nilai awal terisi, tanpa checkbox preset.
- Hapus: `ConfirmDialog` menyebut nama session. Jika session yang dihapus sedang aktif, `clearActiveSession()`.
- Aktifkan: `setActiveSessionId(id)` lalu toast.
- Muat preset dari menu: tanpa dialog konfirmasi karena session pasti kosong.
- Validasi di klien sebelum kirim. Error database ditampilkan lewat `toUserMessage` di dalam dialog.

## 6. UI
- `PageHeader` dengan aksi tombol `default` "Buat session" (ikon `Plus`).
- `SectionCard` berisi `Table`. Memuat: `Skeleton` baris. Kosong: `EmptyState` (ikon `Layers`). Error: pesan + tombol "Coba lagi".
- Dialog lebar 520, tombol batal `ghost` dan aksi `default`. Hapus memakai `ConfirmDialog` dengan tombol `destructive`.
- Badge "Aktif": bg `brand-800` teks putih.
- Aksi baris: `IconAction` dan dropdown sesuai DESIGN 6.1 dan 6.12.

## 7. Teks UI
| Konteks | Teks |
|---------|------|
| Tombol utama | Buat session |
| Judul dialog buat / ubah | Buat session / Ubah session |
| Label field | Nama session · Deskripsi (opsional) · Langsung isi dengan data BPS Jateng 2025 |
| Tombol dialog | Batal · Simpan |
| Tooltip aksi baris | Ubah · Hapus · Aksi lain |
| Item menu | Aktifkan · Muat preset BPS Jateng 2025 |
| Validasi | Nama session wajib diisi. · Nama session maksimal 120 karakter. · Deskripsi maksimal 1000 karakter. |
| Konfirmasi hapus | Judul "Hapus session ini?", isi "Session {nama} beserta seluruh kriteria, alternatif, nilai, dan perbandingan AHP di dalamnya akan dihapus permanen.", tombol "Hapus" |
| Kosong | Judul "Belum ada session", deskripsi "Buat session pertama untuk mulai menyusun keputusan.", tombol "Buat session" |
| Toast memuat | Memuat data BPS Jateng 2025. (diganti toast berhasil atau error setelah selesai) |
| Toast | Session dibuat dan langsung aktif. · Session dibuat. (aksi "Aktifkan") · Perubahan tersimpan. · Session dihapus. · Session {nama} sekarang aktif. · Data BPS Jateng 2025 berhasil dimuat. |

## 8. Acceptance criteria
- AC-05-1 · Diberikan belum ada session aktif, Ketika session "Demo" dibuat tanpa preset, Maka session muncul paling atas, langsung aktif, dan pengguna tetap di Manajemen Session.
- AC-05-2 · Diberikan dialog buat dengan centang preset, Ketika disimpan, Maka session berisi 5 kriteria, 35 alternatif, 175 nilai, 10 perbandingan dan toast "Data BPS Jateng 2025 berhasil dimuat." tampil.
- AC-05-3 · Diberikan session kosong dan session berisi, Ketika menu "Aksi lain" dibuka, Maka item preset hanya ada di session kosong.
- AC-05-4 · Diberikan nama kosong atau 121 karakter, Ketika disimpan, Maka pesan validasi tampil di bawah field dan tidak ada request.
- AC-05-5 · Diberikan session aktif, Ketika dihapus lewat konfirmasi, Maka session hilang dari tabel dan session aktif kosong (kartu sidebar "Belum ada session aktif").
- AC-05-6 · Diberikan dua session, Ketika "Aktifkan" dipilih dari menu session lain, Maka badge "Aktif" berpindah dan semua halaman memakai data session itu.
- AC-05-7 · Diberikan session diubah namanya, Ketika disimpan, Maka tabel, kartu sidebar, dan chip topbar menampilkan nama baru.
- AC-05-8 · Diberikan belum ada session, Ketika halaman dibuka, Maka `EmptyState` "Belum ada session" tampil.
- AC-05-9 · Diberikan sudah ada session aktif, Ketika session baru dibuat, Maka session aktif tidak berubah, toast "Session dibuat." tampil dengan tombol "Aktifkan", dan menekannya mengaktifkan session baru.

## 9. Tes
- AC-05-1, 05-2: E2E `flow.spec.js` dan `gating.spec.js` (membuat session).
- AC-05-3 sampai 05-9: manual.

## 10. Pertanyaan terbuka
Tidak ada.

## Riwayat perubahan
- 2026-12-14 · Draft awal (Prompt 2).
- 2026-12-14 · Revisi UX atas permintaan pengguna (disetujui): buat session tidak lagi pindah ke Dashboard, aktif otomatis hanya jika belum ada session aktif, toast dengan aksi "Aktifkan". Aksi baris menjadi `IconAction` Ubah dan Hapus plus dropdown "Aksi lain" (Aktifkan, Muat preset). AC-05-1, 05-2, 05-3, 05-6 disesuaikan, AC-05-9 ditambah. Tech spec 12.3 dan 14.6 ikut diubah.
- 2026-12-14 · Atas permintaan pengguna: tombol proses memakai `LoadingButton` (DESIGN 6.1), dan memuat preset menampilkan toast memuat "Memuat data BPS Jateng 2025." yang diganti toast hasil.
- 2026-12-15 · Atas permintaan pengguna: tabel session diberi pagination yang sama dengan Kriteria dan Alternatif (`TablePagination`, default 10 baris, pilihan 10/20/50).
