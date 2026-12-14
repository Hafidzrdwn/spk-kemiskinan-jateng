# CLAUDE.md · Aturan Kerja Agent untuk Proyek Timbang

Timbang adalah aplikasi web SPK (AHP untuk bobot kriteria, TOPSIS untuk peringkat alternatif) untuk Final Project mata kuliah SPK Kelompok 2. Studi kasus demo: prioritas penanganan kemiskinan 35 kabupaten/kota Jawa Tengah 2025 (data BPS).

## Peta dokumen
| File | Isi | Kapan dibaca |
|------|-----|--------------|
| `docs/01_TECH_SPEC_PRD.md` | Acuan tunggal: keputusan arsitektur, skema, rumus, alur, benchmark | Selalu, bagian yang dirujuk prompt |
| `docs/DESIGN.md` | Design system (token, komponen, aturan teks UI) | Setiap menyentuh UI |
| `docs/specs/*.md` | Spec per modul hasil SDD | Sebelum mengerjakan modul terkait |
| `docs/02_STEP_BY_STEP_PROMPTS.md` | Urutan kerja | Dibaca pengguna, bukan sumber aturan |
| `docs/data/bps_jateng_2025.json` | Dataset demo terverifikasi | Disalin apa adanya, jangan diubah |
| `berkas/` | Excel v3, paper, ketentuan FP, laporan | READ-ONLY. Jangan diubah, dipindah, atau dihapus |

Prioritas jika bertentangan: tech spec > DESIGN.md > specs > prompt. Jika menemukan pertentangan, berhenti dan tanyakan.

## Stack (terkunci)
React 19 + Vite, **JavaScript (JSX), bukan TypeScript**. Tailwind CSS v4 lewat `@tailwindcss/vite` (**dilarang** membuat `tailwind.config.js` dan `postcss.config.js`). shadcn/ui (`tsx: false`), lucide-react, react-router v7, Supabase (`@supabase/supabase-js`), TanStack Query v5, KaTeX, Recharts, papaparse, sonner. Tes: Vitest + Playwright. Alias `@/` = `src/`.

Sebelum menulis kode yang memakai API sebuah library, cek dokumentasi resmi versi terbaru (pakai Context7 jika tersedia). Jangan mengandalkan ingatan untuk API yang bisa berubah.

## Perintah
```
npm run dev            # server lokal http://localhost:5173
npm run build          # build produksi
npm run lint           # ESLint
npm run format:check   # Prettier (npm run format untuk merapikan)
npm test               # Vitest unit
npm run test:e2e       # Playwright E2E (headed, butuh .env dan Supabase siap)
npm run test:report    # screenshot laporan ke Vercel, session simulasi_uas
```

## Alur kerja Spec-Driven Development
1. Setiap fitur punya spec di `docs/specs/`. Baca spec modul **sebelum** menulis kode.
2. Kode wajib memenuhi acceptance criteria di spec. Jangan menambah perilaku yang tidak ada di spec.
3. Jika saat implementasi ternyata spec perlu diubah: berhenti, jelaskan alasannya, tunggu persetujuan, ubah spec dulu, baru kode. Catat perubahan di bagian "Riwayat perubahan" spec tersebut.
4. Ubah status spec di `docs/specs/00-index.md` menjadi `selesai` setelah modulnya lulus verifikasi.

## Aturan wajib
1. **Kerjakan hanya ruang lingkup prompt yang diberikan.** Jangan membuat fitur di daftar out of scope (login/akun, analisis sensitivitas, SAW, analisis kesesuaian/kontribusi, ekspor PDF/Excel hasil, GIS, dark mode).
2. **Jangan over-engineering.** Tanpa repository pattern, service class, store global, HOC, atau abstraksi "untuk jaga-jaga". Ikuti struktur folder di tech spec Bagian 3. Tidak wajib scalable, wajib rapi.
3. **Kode bersih dan mudah dibaca**: nama jelas, fungsi pendek, early return. **Minim komentar**: tidak ada doc comment/JSDoc, tidak ada komentar yang menjelaskan apa yang sudah jelas dari kode. Komentar hanya untuk alasan yang tidak terlihat dari kode. Tanpa kode mati, `console.log`, atau TODO.
4. **Reusable tapi fokus**: komponen dan fungsi dipakai ulang lewat prop/parameter. Satu fungsi satu tugas, jangan menggabungkan banyak aksi dalam satu fungsi. Komponen yang hanya dipakai satu halaman boleh tinggal di folder halamannya.
5. **Matematika hanya di `src/lib/calc/`** (fungsi murni, float64, tanpa pembulatan). Komponen dan inspektor rumus hanya memformat. Pembulatan hanya lewat `src/lib/format.js`.
6. **Data**: akses Supabase hanya lewat `src/api/*` dan hooks di `src/hooks/`. Server state lewat TanStack Query, jangan disalin ke state lokal kecuali untuk form.
7. **UI mengikuti `docs/DESIGN.md`**: pakai token, jangan menulis warna hex langsung di komponen.
8. **Teks UI berbahasa Indonesia yang natural.** Dilarang tanda pisah panjang (—) dan titik koma (;) sebagai penghubung kalimat. Tanpa emoji. Pakai teks baku di tech spec Lampiran B. Format angka Indonesia (`0,9787`, `709.785`).
9. **Jangan menebak** hal yang memengaruhi skema data, angka hasil, alur gating, atau tampilan utama. Tanyakan singkat dulu.
10. **Rahasia**: `.env` tidak boleh di-commit atau ditampilkan. Pakai `.env.example` untuk contoh.

## Tes
- Hanya dua jenis tes: **Vitest** (unit, modul murni di `tests/unit/`) dan **Playwright** (E2E di `e2e/`). Tes dasar saja, jangan berlebihan.
- Jika tes gagal, **perbaiki kode aplikasinya, bukan tesnya.** Tes, toleransi, dan angka benchmark tidak boleh dilonggarkan agar lulus. Jika tes ternyata bertentangan dengan spec, laporkan dan tanyakan.
- Jalankan perintah verifikasi yang diminta prompt dan laporkan hasil sebenarnya. Jangan klaim lulus tanpa menjalankan.
- Jika perintah gagal karena lingkungan (Supabase belum disiapkan, `.env` kosong, browser Playwright belum terpasang), jelaskan penyebab dan langkah perbaikannya untuk pengguna. Jangan mengakali.

## Penutup setiap tugas
1. **Ringkasan**: file yang dibuat/diubah, hasil setiap perintah verifikasi, temuan atau risiko, penyimpangan dari spec (jika ada).
2. **Langkah manual** untuk pengguna (jika ada), mis. menjalankan SQL di Supabase atau mengisi `.env`.
3. **Satu baris commit message** relevan, format Conventional Commits berbahasa Inggris (`feat: ...`, `fix: ...`, `chore: ...`, `test: ...`, `docs: ...`).
4. **Jangan menjalankan `git add`, `git commit`, atau `git push`.** Pengguna melakukan commit sendiri.
