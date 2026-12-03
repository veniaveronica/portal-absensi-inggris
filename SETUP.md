# Portal Guru — cara pasang

## Isi folder
- `index.html` — aplikasi (login, menu, absensi, rekap, data siswa, 8 slot web)
- `api/index.js` — penghubung ke database Neon
- `package.json` — daftar paket (di bawah)

## 1. Coba dulu tanpa database
Buka `index.html` di browser, login `admin` / `admin`. Data tersimpan di browser saja (mode demo).

## 2. Siapkan Neon
Buat project di neon.tech, lalu jalankan SQL ini di **SQL Editor**:

```sql
create table teachers (
  id serial primary key,
  username text unique not null,
  name text not null,
  pass_hash text not null
);

create table students (
  id serial primary key,
  name text not null,
  class text not null
);

create table attendance (
  student_id int references students(id) on delete cascade,
  date date not null,
  status char(1) not null check (status in ('H','I','S','A')),
  note text not null default '',
  primary key (student_id, date)
);
```

## 3. Deploy ke Vercel
`package.json`:
```json
{ "type": "module", "dependencies": { "@neondatabase/serverless": "^1.0.0" } }
```
Upload folder ini ke GitHub, impor ke Vercel, lalu isi Environment Variables:
- `DATABASE_URL` — connection string dari Neon
- `SECRET` — teks acak panjang (bebas)
- `SETUP_KEY` — kata kunci rahasia untuk membuat akun guru

Lalu di `script.js` ubah `API_URL: ""` menjadi `API_URL: "/api"`.

## 4. Buat akun guru pertama
Jalankan sekali di terminal (ganti isinya):
```
curl -X POST https://NAMA-SITUS.vercel.app/api -H "Content-Type: application/json" \
  -d '{"action":"register","setupKey":"SETUP_KEY_KAMU","username":"bu.ani","name":"Bu Ani","password":"sandi-kuat"}'
```

## 5. Masukkan 8 web kamu
Taruh file web di folder yang sama (mis. `web1/index.html`), lalu isi `url: "web1/index.html"` pada `CONFIG.APPS`.

> Jangan pernah menaruh `DATABASE_URL` di `index.html`; kunci itu hanya boleh ada di Vercel.
