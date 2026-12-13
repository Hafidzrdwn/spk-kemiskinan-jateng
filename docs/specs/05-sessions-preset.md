# 05 · Manajemen Session dan Preset BPS
Status: disetujui
Rujukan: tech spec bagian 0 (D3, D6), 6, 8.2, 8.3, 12.3, Lampiran B. DESIGN.md 6.2 sampai 6.4, 6.6, 6.11, 9.

## 1. Tujuan
Membuat, mengubah, menghapus, dan mengaktifkan session, serta memuat data BPS Jateng 2025 ke session kosong.

## 2. Ruang lingkup
Masuk: `SessionsPage` (tabel, dialog buat/ubah, konfirmasi hapus, aktifkan, preset).
Tidak masuk: duplikasi session, impor/ekspor session, berbagi session, login.

## 3. File yang dibuat atau diubah
`src/pages/SessionsPage.jsx`, `src/pages/sessions/SessionFormDialog.jsx` (dipakai untuk buat dan ubah), `src/lib/format.js` (`fmtDate`) **(usulan)**.

## 4. Kontrak data dan fungsi
- Data: `useSessions()`, `useActiveSession()`.
- Mutasi (`useMutation`): `createSession`, `updateSession`, `deleteSession`, `loadPreset(sessionId, dataset)` dengan `dataset` dari `src/data/bps_jateng_2025.json`.
- Invalidate: buat/ubah/hapus → `['sessions']`. Preset → `['sessions']` dan `['bundle', id]`. Hapus → juga `removeQueries(['bundle', id])`.
- **(usulan)** `fmtDate(iso)` di `format.js`: `Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })`, contoh `14 Des 2026`.

## 5. Perilaku dan aturan
- Tabel urut `created_at` menurun. Kolom: Nama, Deskripsi (dipotong satu baris, tooltip teks lengkap), Kriteria, Alternatif, Dibuat, lalu aksi. Session aktif diberi badge "Aktif".
- Aksi baris (tombol `ghost sm`): "Aktifkan" (disembunyikan pada session aktif), "Ubah", "Hapus", dan "Muat preset BPS Jateng 2025" hanya jika `criteriaCount === 0` dan `alternativesCount === 0`.
- Buat session: dialog berisi Nama (wajib, 1 sampai 120 karakter), Deskripsi (opsional, maks 1000), checkbox "Langsung isi dengan data BPS Jateng 2025" (default tidak dicentang). Urutan: `createSession` → `setActiveSessionId(id)` → jika dicentang `loadPreset` → `navigate('/dashboard')`.
- **(usulan)** Preset gagal setelah session dibuat: session tetap ada dan aktif, toast error, pengguna tetap di Manajemen Session agar bisa menekan "Muat preset BPS Jateng 2025".
- Ubah: dialog yang sama dengan nilai awal terisi, tanpa checkbox preset.
- Hapus: `ConfirmDialog` menyebut nama session. Jika session yang dihapus sedang aktif, `clearActiveSession()`.
- Aktifkan: `setActiveSessionId(id)` lalu toast.
- Muat preset dari baris: tanpa dialog konfirmasi **(usulan)** karena session pasti kosong. Tombol menampilkan status memuat dan nonaktif selama proses.
- Validasi di klien sebelum kirim. Error database ditampilkan lewat `toUserMessage` di dalam dialog.

## 6. UI
- `PageHeader` dengan aksi tombol `default` "Buat session" (ikon `Plus`).
- `SectionCard` berisi `Table`. Memuat: `Skeleton` baris. Kosong: `EmptyState` (ikon `Layers`). Error: pesan + tombol "Coba lagi".
- Dialog lebar 520, tombol batal `ghost` dan aksi `default`. Hapus memakai `ConfirmDialog` dengan tombol `destructive`.
- Badge "Aktif": bg `brand-800` teks putih.

## 7. Teks UI
| Konteks | Teks |
|---------|------|
| Tombol utama | Buat session |
| Judul dialog buat / ubah | Buat session / Ubah session |
| Label field | Nama session · Deskripsi (opsional) · Langsung isi dengan data BPS Jateng 2025 |
| Tombol dialog | Batal · Simpan |
| Validasi | Nama session wajib diisi. · Nama session maksimal 120 karakter. · Deskripsi maksimal 1000 karakter. |
| Konfirmasi hapus | Judul "Hapus session ini?", isi "Session {nama} beserta seluruh kriteria, alternatif, nilai, dan perbandingan AHP di dalamnya akan dihapus permanen.", tombol "Hapus" |
| Kosong | Judul "Belum ada session", deskripsi "Buat session pertama untuk mulai menyusun keputusan.", tombol "Buat session" |
| Toast | Session dibuat. · Perubahan tersimpan. · Session dihapus. · Session {nama} sekarang aktif. · Data BPS Jateng 2025 berhasil dimuat. |

Semua teks selain toast preset bertanda **(usulan)**.

## 8. Acceptance criteria
- AC-05-1 · Diberikan halaman Manajemen Session, Ketika session dibuat dengan nama "Demo" tanpa preset, Maka session muncul paling atas, menjadi aktif, dan pengguna diarahkan ke Dashboard.
- AC-05-2 · Diberikan dialog buat dengan centang preset, Ketika disimpan, Maka session berisi 5 kriteria, 35 alternatif, 175 nilai, 10 perbandingan, toast "Data BPS Jateng 2025 berhasil dimuat." tampil, dan kartu Session Aktif berganti.
- AC-05-3 · Diberikan session kosong dan session berisi, Ketika tabel tampil, Maka tombol preset hanya ada di baris session kosong.
- AC-05-4 · Diberikan nama kosong atau 121 karakter, Ketika disimpan, Maka pesan validasi tampil di bawah field dan tidak ada request.
- AC-05-5 · Diberikan session aktif, Ketika dihapus lewat konfirmasi, Maka session hilang dari tabel dan session aktif kosong (kartu sidebar "Belum ada session aktif").
- AC-05-6 · Diberikan dua session, Ketika "Aktifkan" ditekan di session lain, Maka badge "Aktif" berpindah dan semua halaman memakai data session itu.
- AC-05-7 · Diberikan session diubah namanya, Ketika disimpan, Maka tabel, kartu sidebar, dan chip topbar menampilkan nama baru.
- AC-05-8 · Diberikan belum ada session, Ketika halaman dibuka, Maka `EmptyState` "Belum ada session" tampil.

## 9. Tes
- AC-05-1, 05-2: E2E `flow.spec.js` dan `gating.spec.js` (membuat session).
- AC-05-3 sampai 05-8: manual (Prompt 7).

## 10. Pertanyaan terbuka
1. Setuju perilaku saat preset gagal setelah session dibuat (tetap di halaman Session)?
2. Setuju menambah `fmtDate` ke `format.js`?
3. Setuju muat preset dari baris tanpa dialog konfirmasi?
4. Setuju teks UI bertanda usulan?

## Riwayat perubahan
- 2026-12-14 · Draft awal (Prompt 2).
