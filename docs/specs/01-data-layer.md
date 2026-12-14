# 01 · Lapisan Data
Status: selesai
Rujukan: tech spec bagian 0 (D2, D3, D4, D6, D7, D8, D9), 5, 6.2, 8. DESIGN.md tidak berlaku (tanpa UI).

## 1. Tujuan
Database Supabase siap pakai. Seluruh akses data lewat `src/api/*` dan hooks di `src/hooks/`, sehingga halaman tidak pernah memanggil Supabase langsung.

## 2. Ruang lingkup
Masuk: `supabase/schema.sql`, klien Supabase, 8 file `src/api`, hooks `useActiveSession`, `useSessions`, `useSessionBundle`, provider di `main.jsx`.
Tidak masuk: `useWorkflow` (spec 04), UI halaman, `useMutation` (dibuat di halaman yang membutuhkan), login, penyimpanan hasil AHP/TOPSIS (D4).

## 3. File yang dibuat atau diubah
- `supabase/schema.sql` (persis tech spec 5.2)
- `src/lib/supabase.js`
- `src/api/errors.js`, `sessions.js`, `bundle.js`, `criteria.js`, `alternatives.js`, `assessments.js`, `comparisons.js`, `preset.js`
- `src/hooks/useActiveSession.jsx`, `useSessions.js`, `useSessionBundle.js`
- `src/main.jsx`

## 4. Kontrak data dan fungsi

### 4.1 Klien
`export const supabase = createClient(VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY)`. Jika salah satu env kosong, modul melempar `Error('VITE_SUPABASE_URL dan VITE_SUPABASE_ANON_KEY belum diisi di .env.')` saat dimuat.

### 4.2 Bentuk data (nama kolom database dipakai apa adanya)
| Nama | Bentuk |
|------|--------|
| Session | `{ id, name, description, created_at, criteriaCount, alternativesCount }` **(usulan)**: `criteria(count)` dan `alternatives(count)` dipetakan menjadi angka di `listSessions` |
| Criterion | `{ id, session_id, code, name, unit, type, description, position }` |
| Alternative | `{ id, session_id, code, name, description, position }` |
| Assessment | `{ id, session_id, alternative_id, criterion_id, value }` |
| Comparison | `{ id, session_id, row_criterion_id, col_criterion_id, value }` (`value` label Saaty, D7) |
| Bundle | `{ criteria, alternatives, assessments, comparisons }` |

Input form: string di-trim, field opsional yang kosong disimpan `null`.
`SessionInput { name, description }` · `CriterionInput { code, name, unit, type, description }` · `AlternativeInput { code, name, description }`.

### 4.3 Fungsi `src/api` (async, satu fungsi satu aksi)
Setiap `{ error }` dari Supabase dilempar sebagai `new Error(toUserMessage(error))`.

| Fungsi | Keluaran |
|--------|----------|
| `toUserMessage(error)` | string pesan (Bagian 7) |
| `listSessions()` | `Session[]` urut `created_at` menurun |
| `createSession(input)` | Session baru (`id, name, description, created_at`) |
| `updateSession(id, input)` / `deleteSession(id)` | tidak ada |
| `fetchBundle(sessionId)` | `Bundle`, 4 query paralel. Kriteria dan alternatif urut `position` lalu `id` |
| `createCriteriaMany(sessionId, inputs, startPosition)` / `updateCriterion(id, patch)` / `deleteCriteriaMany(ids)` | baris-baris baru / tidak ada |
| `createAlternativesMany(sessionId, inputs, startPosition)` / `updateAlternative(id, patch)` / `deleteAlternativesMany(ids)` | baris-baris baru / tidak ada |
| `saveCell({ sessionId, alternativeId, criterionId, value })` | `value === null` menghapus baris, selain itu upsert `onConflict: 'alternative_id,criterion_id'` |
| `upsertCells(rows)` | `rows: { sessionId, alternativeId, criterionId, value }[]`, satu upsert massal. Array kosong tidak memanggil database |
| `saveComparisons(sessionId, items)` | `items: { rowCriterionId, colCriterionId, value }[]`, upsert `onConflict: 'row_criterion_id,col_criterion_id'` |
| `validateDataset(dataset)` | fungsi murni, melempar `Error('Dataset preset belum lengkap: <alasan>')` |
| `loadPreset(sessionId, dataset)` | tidak ada (tech spec 6.2) |

`position` untuk data baru dihitung pemanggil: `max(position) + 1` dari bundle, atau 1 jika kosong.

### 4.4 Hooks
| Hook | Kontrak |
|------|---------|
| `ActiveSessionProvider` + `useActiveSession()` | `{ activeSessionId: number \| null, setActiveSessionId(id), clearActiveSession() }`. Sinkron dengan `localStorage` key `timbang.activeSessionId`. Setelah `useSessions` sukses dan id tidak ada di daftar, otomatis dikosongkan |
| `useSessions()` | `useQuery({ queryKey: ['sessions'], queryFn: listSessions })` |
| `useSessionBundle(id)` | `useQuery({ queryKey: ['bundle', id], queryFn: () => fetchBundle(id), enabled: Boolean(id) })` |

### 4.5 `main.jsx`
`StrictMode > QueryClientProvider > BrowserRouter > ActiveSessionProvider > App`, plus `Toaster` dari `@/components/ui/sonner`. `QueryClient` dibuat sekali di modul. **(usulan)** default: `queries: { refetchOnWindowFocus: false, retry: 1 }`.

## 5. Perilaku dan aturan
- Isolasi: semua query anak memfilter `session_id`. Hapus session, kriteria, atau alternatif mengandalkan `ON DELETE CASCADE`.
- `validateDataset`: kriteria 3 sampai 10 dengan kode unik. Setiap alternatif punya nilai numerik ≥ 0 untuk semua kode kriteria. `pairwise` berisi tepat n(n−1)/2 pasangan unik, `value` anggota `SAATY_VALUES`. **(usulan)** `row` dan `col` harus kode yang dikenal, dengan urutan `row` sebelum `col` di daftar kriteria.
- `loadPreset`: urutan langkah persis tech spec 6.2. Kegagalan di tengah jalan menghapus semua kriteria dan alternatif session itu lalu melempar pesan ramah (Bagian 7).
- Aturan invalidate setelah mutasi (dijalankan di halaman): data session apa pun → `['bundle', id]`. Jumlah kriteria/alternatif berubah, atau session dibuat/diubah/dihapus → juga `['sessions']`.
- Hasil AHP/TOPSIS tidak pernah ditulis ke database.

## 6. UI
Tidak ada UI. Pesan error ditampilkan halaman lewat toast `sonner`.

## 7. Teks UI
| Kondisi | Teks |
|---------|------|
| Kode `23505` | Kode atau nama sudah dipakai di session ini. |
| Kode `23514` | Data tidak memenuhi aturan isian. |
| Jaringan gagal (error tanpa `code` dengan pesan berisi `fetch`) | Gagal terhubung ke database. Periksa koneksi internet lalu coba lagi. |
| Lainnya | Terjadi kesalahan. Coba lagi. |
| Preset ke session berisi | Preset hanya bisa dimuat ke session yang masih kosong. |
| Preset gagal di tengah jalan **(usulan)** | Data preset gagal dimuat. Session dikembalikan kosong, silakan coba lagi. |

## 8. Acceptance criteria
- AC-01-1 · Diberikan database kosong, Ketika `schema.sql` dijalankan di SQL Editor, Maka 5 tabel terbentuk dengan RLS aktif dan policy "akses publik demo".
- AC-01-2 · Diberikan tabel sudah ada, Ketika `schema.sql` dijalankan ulang, Maka tidak ada error dan tabel dibuat ulang kosong.
- AC-01-3 · Diberikan `.env` kosong, Ketika aplikasi dimulai, Maka muncul error yang menyebut kedua nama env.
- AC-01-4 · Diberikan 2 session, Ketika `listSessions` dipanggil, Maka session terbaru di atas dengan `criteriaCount` dan `alternativesCount` berupa angka.
- AC-01-5 · Diberikan dua session berisi data, Ketika `fetchBundle(A)` dipanggil, Maka hanya data session A yang kembali dengan kriteria dan alternatif urut `position` lalu `id`.
- AC-01-6 · Diberikan kriteria `C1`, Ketika kriteria lain dengan kode `C1` dibuat di session yang sama, Maka error bertuliskan "Kode atau nama sudah dipakai di session ini."
- AC-01-7 · Diberikan sel berisi, Ketika `saveCell` dipanggil dengan `value: null`, Maka barisnya terhapus. Dengan angka, nilai diperbarui tanpa baris ganda.
- AC-01-8 · Diberikan pasangan AHP tersimpan, Ketika `saveComparisons` dipanggil lagi untuk pasangan itu, Maka nilainya diperbarui tanpa baris ganda.
- AC-01-9 · Diberikan session kosong, Ketika `loadPreset` dengan dataset BPS, Maka tersimpan 5 kriteria, 35 alternatif, 175 nilai, dan 10 perbandingan dengan `position` 1..n mengikuti urutan dataset.
- AC-01-10 · Diberikan session yang sudah punya kriteria, Ketika `loadPreset`, Maka error "Preset hanya bisa dimuat ke session yang masih kosong." dan data tidak berubah.
- AC-01-11 · Diberikan dataset dengan 2 kriteria, Ketika `validateDataset`, Maka error berawalan "Dataset preset belum lengkap:".
- AC-01-12 · Diberikan insert nilai gagal di tengah preset, Ketika `loadPreset` berjalan, Maka session kembali tanpa kriteria dan alternatif.
- AC-01-13 · Diberikan session diaktifkan, Ketika halaman dimuat ulang, Maka session yang sama masih aktif. Jika session itu dihapus dari browser lain, `activeSessionId` menjadi `null` setelah daftar dimuat.
- AC-01-14 · Diberikan seluruh kode `src/`, Ketika dicari impor `@/lib/supabase`, Maka hanya ditemukan di `src/api/*`.

## 9. Tes
- AC-01-1, AC-01-2: manual di Supabase (langkah manual Prompt 3).
- AC-01-4, 01-5, 01-9, 01-13: E2E `flow.spec.js` (buat session dengan preset, data tampil).
- AC-01-6: E2E tidak wajib, cek manual di Prompt 8.
- AC-01-7, 01-8: E2E `gating.spec.js` (isi sel, simpan AHP berulang).
- AC-01-3, 01-10, 01-11, 01-12, 01-14: cek manual dan grep saat Prompt 3.

## 10. Pertanyaan terbuka
1. Setuju `listSessions` memetakan hitungan menjadi `criteriaCount` dan `alternativesCount`?
2. Setuju default `QueryClient` `refetchOnWindowFocus: false` dan `retry: 1`?
3. Setuju aturan tambahan `validateDataset` bahwa `row` harus sebelum `col` di urutan kriteria?
4. Setuju teks error preset gagal di tengah jalan (Bagian 7)?

## Riwayat perubahan
- 2026-12-14 · Draft awal (Prompt 2).
- 2026-12-14 · Mengikuti revisi spec 06 (disetujui pengguna): fungsi kriteria dan alternatif diganti versi banyak baris (`create*Many`, `delete*Many`) dan `update*` menerima patch sebagian.
