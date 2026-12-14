# 00 · Indeks Spec

Spec per modul untuk alur Spec-Driven Development (tech spec D17). Prompt implementasi hanya boleh mengerjakan isi spec yang berstatus `disetujui`. Setelah modul lulus verifikasi, status diubah menjadi `selesai`.

Prioritas jika bertentangan: `01_TECH_SPEC_PRD.md` > `DESIGN.md` > `docs/specs/*.md` > `02_STEP_BY_STEP_PROMPTS.md`.

Usulan yang ditandai **(usulan)** di dalam spec adalah keputusan yang belum ada di tech spec. Usulan itu baru berlaku setelah disetujui lewat review (Prompt 2b/2c) dan tercantum di bagian "Pertanyaan terbuka" tiap spec.

| No | File | Modul | Prompt | Status |
|----|------|-------|--------|--------|
| 01 | `01-data-layer.md` | Schema Supabase, `src/api/*`, hooks data, pesan error | 3 | selesai |
| 02 | `02-calc-engine.md` | `ahp.js`, `topsis.js`, `judgement.js`, `format.js`, `workflow.js` + tes unit | 4 | selesai |
| 03 | `03-design-layout.md` | Token, komponen bersama, shell, sidebar, topbar, rute | 5 | selesai |
| 04 | `04-gating.md` | `useWorkflow`, `StageGate`, `LockedPanel`, menu terkunci | 6 | selesai |
| 05 | `05-sessions-preset.md` | Manajemen Session dan preset BPS | 7 | selesai |
| 06 | `06-criteria-alternatives.md` | Kriteria dan Alternatif | 8 | selesai |
| 07 | `07-assessment-matrix.md` | Matriks Penilaian, edit langsung di sel | 9 | selesai |
| 08 | `08-csv.md` | CSV matriks, kriteria, alternatif: template, ekspor, impor, pratinjau + tes unit | 10 | selesai |
| 09 | `09-formula-detail-ahp.md` | Glosarium, KaTeX, tooltip hover, modal klik, halaman AHP | 11 | disetujui |
| 10 | `10-topsis.md` | Halaman TOPSIS Langkah 1 sampai 7 | 12 | disetujui |
| 11 | `11-ranking.md` | Hasil Ranking | 13 | disetujui |
| 12 | `12-dashboard.md` | Dashboard | 14 | disetujui |
| 13 | `13-glossary-page.md` | Halaman Istilah (non-MVP) | 15 | disetujui |
| 14 | `14-e2e-qa.md` | Playwright flow dan gating, QA, README | 16 | disetujui |
| 15 | `15-deploy.md` | Deploy Vercel | 17 | disetujui |

## Keputusan yang sudah disepakati sebelum spec ditulis (Prompt 0 dan 1)
- `.gitignore` tidak lagi mengabaikan `docs/`. `berkas/` tetap diabaikan.
- `.prettierignore` menambah `src/data` (dataset harus identik dengan `docs/data`) dan `CLAUDE.md`.
- Blok `devtools` di `vite.config.js` dan paket `@vitejs/devtools*` dipertahankan.
- `index.html` memakai `lang="id"` dan judul `Timbang`.
- Komponen shadcn (CLI 4.24, base `radix`, style `new-york`) mengimpor `cn` dari paket `cn`. `src/lib/utils.js` tetap ada dan dipakai kode aplikasi.
- Topbar menampilkan breadcrumb `Grup / Judul halaman`.

## Riwayat perubahan
- 2026-12-14 · Draft awal (Prompt 2).
