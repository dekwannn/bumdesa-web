# BUMDesa Admin Panel — Piutang Dana Penyertaan

Admin panel Next.js untuk mengelola data Piutang Dana Penyertaan BUMDesa Sari Guna Amertha langsung ke Google Sheets.

## Setup & Cara Menjalankan

### 1. Buat Google Service Account

1. Buka https://console.cloud.google.com/
2. Buat project baru
3. Aktifkan Google Sheets API: APIs & Services → Library → "Google Sheets API" → Enable
4. Buat Service Account: APIs & Services → Credentials → Create Credentials → Service Account
5. Download credentials JSON: klik service account → Keys → Add Key → JSON

### 2. Share Google Sheets ke Service Account

1. Buka spreadsheet di Google Sheets
2. Klik tombol Share
3. Masukkan `client_email` dari file JSON
4. Berikan akses Editor

### 3. Isi Environment Variables

Buat file .env.local di root project:

```
GOOGLE_SPREADSHEET_ID=1mHQtfarCoy7ebqlEhM5Q4URExYehe6ump4Y_bztyVLc
GOOGLE_CLIENT_EMAIL=your-service-account@your-project.iam.gserviceaccount.com
GOOGLE_PRIVATE_KEY="-----BEGIN RSA PRIVATE KEY-----\nISI_PRIVATE_KEY\n-----END RSA PRIVATE KEY-----\n"
```

### 4. Jalankan Aplikasi

```
npm install
npm run dev
```

Buka http://localhost:3000

## Struktur Proyek

```
app/
  page.tsx                  # Halaman utama admin panel
  api/piutang/
    route.ts                # GET & POST
    [id]/route.ts           # PUT & DELETE
lib/
  sheets.ts                 # Google Sheets API utility
.env.local                  # Credentials (jangan di-commit!)
```

CATATAN: Saldo pinjaman dihitung otomatis: Pinjaman Awal + Keluar - Masuk
