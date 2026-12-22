# Panduan Integrasi (Google Apps Script & Supabase)

Folder ini disiapkan sebagai pelengkap opsional saat Anda siap menghubungkan aplikasi **AI Agent Cecep — Kantor 3D** ke Google Drive, Facebook, atau database Supabase.

## 1. Google Apps Script (`google-apps-script/Code.gs`)
1. Buka https://script.google.com dan buat **New project**.
2. Tempel isi `google-apps-script/Code.gs`, lalu klik ikon **Simpan (disket)**.
3. Buka **Project Settings → Script properties** dan tambahkan:
   - `DRIVE_FOLDER_ID` = ID folder Google Drive tujuan penyimpanan Docs.
   - `FB_PAGE_ID` = ID Halaman Facebook *(opsional, jika ingin posting FB)*.
   - `FB_PAGE_TOKEN` = Page Access Token Meta *(opsional, aman di sini—jangan taruh di HTML/JS)*.
   - `SECRET_KEY` = kata sandi acak *(opsional)*.
4. Klik **Deploy → New deployment → Web app**, pilih:
   - **Execute as:** Me
   - **Who has access:** Anyone
5. Salin URL Web App (`https://script.google.com/macros/s/.../exec`) lalu tempel di aplikasi **Pengaturan → URL Google (Simpan Ringkasan)**.

## 2. Supabase (`supabase/schema.sql`)
1. Buat project gratis di https://supabase.com.
2. Buka **SQL Editor**, tempel seluruh isi `supabase/schema.sql`, lalu klik **Run**.
3. Skema sudah mengaktifkan **Row Level Security (RLS)** sehingga hanya akun pemilik (`auth.uid()`) yang bisa membaca/menulis log dan draf.
4. Aktifkan **Authentication → Providers → Email** di Supabase saat nanti siap memasang login.

## Catatan Keamanan
- Jangan menanam API Key Gemini pribadi atau Token Facebook langsung di file `index.html` atau `js/` sebelum di-upload ke GitHub Pages.
- File zip ini tetap menjaga verifikasi lisensi ECDSA (`js/18-dock-license-theme.js`) dalam kondisi utuh.
