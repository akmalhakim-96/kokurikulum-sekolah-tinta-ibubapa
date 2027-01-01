# Portal Ibu Bapa – Kokurikulum Sekolah Tinta

Laman untuk ibu bapa menghantar pencapaian luar sekolah anak (PAJSK):

1. Ibu bapa cari nama anak dan sahkan dengan **No. MyKid anak**.
2. Isi borang dan muat naik **sijil** + **surat PAJSK** penganjur.
3. Fail disimpan ke **Google Drive** (folder bukti murid) dan butiran ke tab
   **PENCAPAIAN** dalam Google Sheet *PANGKALAN DATA KOKURIKULUM*
   (STATUS SEMAKAN = MENUNGGU). AI (Gemini dalam Apps Script) memberi andaian markah.
4. **Admin** menyemak dan meluluskan di sistem Kokurikulum (`kokurikulum.sekolahtinta.my`,
   Rekod PAJSK > Sijil Ibu Bapa, repo PAJSK2027new). Sistem itu juga menghantar emel status
   (diterima, lulus, ditolak) ke emel yang diisi ibu bapa (lajur EMEL IBU BAPA). Rekod yang LULUS terus muncul di web
   utama kerana kedua-dua laman guna Sheet yang sama.

Laman ini tidak menyimpan data sendiri. Semua melalui Apps Script dalam repo
[kokurikulum-sekolah-tinta](https://github.com/akmalhakim-96/kokurikulum-sekolah-tinta)
(`apps-script/`).

## Persediaan

- Settings > Pages > Source: **Deploy from a branch**, branch **gh-pages**, **/ (root)**.
  Custom domain: `kokurikulumpajsk.sekolahtinta.my` (rekod DNS **CNAME** `kokurikulumpajsk` →
  `akmalhakim-96.github.io`). Untuk tukar domain, ubah baris CNAME dalam
  `.github/workflows/deploy.yml`.
- Settings > Secrets and variables > Actions > Variables:
  `VITE_APPS_SCRIPT_URL` = URL Web App Apps Script yang sama dengan app utama.
- Setiap perubahan ke `main` membina dan menerbitkan laman secara automatik.

## Pembangun

`bun install`, `bun run dev`, `bun run test` (logik markah PAJSK dalam
`src/portal/logic.ts`, salinan daripada app utama: ubah kedua-duanya bersama).

## Mod cubaan

Buka portal dengan `?cuba` pada hujung alamat. Data rekaan dalam `src/portal/cuba.ts`; tiada permintaan dihantar ke Apps Script, Sheet, Drive atau emel.
