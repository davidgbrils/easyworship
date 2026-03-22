# EasyWorship Modern (Monorepo)

Aplikasi desktop presentasi gereja modern berbasis:
- Electron + React TypeScript
- Golang (Gin + WebSocket)
- Three.js (WebGL renderer)
- Supabase (PostgreSQL + Auth + Storage)

## Struktur

- `app/` aset orkestrasi dan SQL
- `backend/` REST API + WebSocket (Golang)
- `frontend/` UI operator dan remote web (React)
- `renderer/` engine render WebGL (Three.js)
- `electron/` runtime desktop multi-window
- `shared/` tipe data lintas modul

## Langkah Menjalankan (Urut)

1. Salin file `.env.example` menjadi `.env` di root, `backend`, dan `frontend`.
2. Isi kredensial Supabase.
3. Jalankan schema SQL: `app/supabase/schema.sql` pada Supabase SQL Editor.
4. Install dependency: `npm install`.
5. Jalankan backend: `npm run dev:backend`.
6. Jalankan frontend: `npm run dev:frontend`.
7. Jalankan electron: `npm run dev:electron`.

## Build dan Test

- Build semua modul: `npm run build:all`
- Build installer desktop Windows: `npm run dist:desktop`
- Test backend: `npm run test:backend`
- Test frontend basic: `npm run test:frontend`

Hasil installer akan tersedia di folder `electron/dist/` dengan nama file seperti `EasyWorship-Modern-Setup-0.1.0.exe`.

## Product Metadata dan Icon

- Konfigurasi metadata produk ada di `electron/package.json` pada blok `build`.
- Icon aplikasi ada di `electron/build/icon.ico` (Windows) dan `electron/build/icon.png`.

## Auto Update Flow

1. Ubah konfigurasi publish GitHub di `electron/package.json`:
	- `build.publish[0].owner`
	- `build.publish[0].repo`
2. Build release: `npm run dist:desktop`
3. Upload file berikut ke GitHub Release:
	- `electron/dist/EasyWorship-Modern-Setup-0.1.0.exe`
	- `electron/dist/latest.yml`
	- `electron/dist/EasyWorship-Modern-Setup-0.1.0.exe.blockmap`
4. Pada aplikasi desktop, halaman Live Control menyediakan tombol `Cek Update` dan `Install Update`.

## Optimasi Ukuran Bundle Frontend

- Route-level code splitting dengan `React.lazy` sudah aktif.
- Manual chunks Vite sudah dipecah menjadi:
  - `vendor-react`
  - `vendor-query`
  - `vendor-supabase`
  - `vendor-three`

## Endpoint Backend

- `GET/POST/PUT /api/songs`
- `GET /api/bible/books`
- `GET /api/bible`
- `GET/POST /api/slides`
- `POST /api/slides/reorder`
- `POST /api/slides/:id/live`
- `POST /api/slides/playback`
- `POST /api/slides/sync`
- `GET /api/media`
- `POST /api/features/ai/slides`
- `GET /api/features/streaming/providers`
- `POST /api/plugins/events`
- `WS /ws`

## Catatan

- Go di mesin ini dipanggil dengan path: `C:\Program Files\Go\bin\go.exe` jika PATH belum aktif.
- Frontend saat ini sudah mendukung layout operator: kiri playlist, tengah preview WebGL, kanan monitor live.
