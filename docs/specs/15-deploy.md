# 15 · Deploy Vercel
Status: selesai
Rujukan: tech spec bagian 0 (D14), 4.1, 4.7, 15.

## 1. Tujuan
Aplikasi siap dideploy ke Vercel sebagai SPA, dengan langkah deploy tertulis di README.

## 2. Ruang lingkup
Masuk: memastikan `vercel.json`, uji `npm run build` dan `npm run preview`, bagian "Deploy ke Vercel" di README.
Tidak masuk: menjalankan perintah deploy, login Vercel, domain kustom, CI/CD, preview per branch.

## 3. File yang dibuat atau diubah
`vercel.json` (hanya jika belum sesuai), `README.md`.

## 4. Kontrak data dan fungsi
- `vercel.json`: `{ "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }] }`.
- Environment variable di Vercel: `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` (nilai sama dengan `.env` lokal).
- Pengaturan project: preset framework Vite, build command `npm run build`, output `dist`.

## 5. Perilaku dan aturan
- Refresh di rute dalam (mis. `/topsis`) tidak 404 karena rewrite.
- Env `VITE_*` dibaca saat build, sehingga perubahan env di Vercel butuh redeploy. Ini dicatat di README.
- `.env` tidak pernah di-commit.
- Agent tidak menjalankan `vercel`, `vercel login`, atau deploy apa pun.

## 6. UI
Tidak ada UI baru.

## 7. Teks UI
Tidak ada. README berbahasa Indonesia tanpa `—` dan titik koma penghubung.

## 8. Acceptance criteria
- AC-15-1 · Diberikan `npm run build` lalu `npm run preview`, Ketika `/topsis` dibuka langsung, Maka aplikasi tampil (bukan 404 dari server preview).
- AC-15-2 · Diberikan README, Ketika bagian "Deploy ke Vercel" dibaca, Maka memuat langkah: push ke GitHub, import repo di Vercel, preset Vite, build command, output `dist`, kedua env, deploy, dan catatan redeploy saat env berubah.
- AC-15-3 · Diberikan aplikasi sudah dideploy dengan env benar, Ketika URL dibuka dan skrip demo dijalankan, Maka hasil sama dengan lokal (Peringkat 1 Kab. Brebes, CR 0,0153).
- AC-15-4 · Diberikan repo, Ketika verifikasi standar dijalankan, Maka lint, format, build, dan tes unit lulus.

## 9. Tes
AC-15-1, 15-2, 15-4: dicek agent (Prompt 17). AC-15-3: manual oleh kelompok setelah deploy.

## 10. Pertanyaan terbuka
Tidak ada.

## Riwayat perubahan
- 2026-12-14 · Draft awal (Prompt 2).
- 2026-12-15 · Prompt 17: `vercel.json` sudah sesuai tech spec 4.7 sehingga tidak diubah. README ditambah bagian "Deploy ke Vercel" termasuk cek `npm run preview` di `/topsis`, pengaturan Node.js 22.x (Vite 8 butuh Node 22.12 ke atas), dan catatan redeploy saat env berubah. Verifikasi dijalankan pengguna.
