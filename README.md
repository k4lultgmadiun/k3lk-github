# Portal K3LK - GitHub Edition

Klon frontend portal K3LK yang berjalan sepenuhnya di GitHub Pages dan menggunakan repository JSON sebagai penyimpanan.

## Arsitektur

- GitHub Pages untuk aplikasi statis.
- `data/*.json` sebagai sumber data.
- GitHub Actions untuk validasi data dan deployment.
- Browser storage untuk prototipe CRUD lokal.
- Tidak menggunakan Google Sheets atau Google Drive.

## Jalankan lokal

```bash
python3 -m http.server 8080
```

Buka `http://localhost:8080`.

## Sinkronisasi data

Ekspor perubahan melalui halaman **Sinkronisasi GitHub**, lalu commit file `data/apd.json` ke branch `main`. Untuk aplikasi produksi, tambahkan GitHub App atau backend kecil agar penulisan data tidak mengandalkan token personal pengguna.
Portal K3LK statis dengan penyimpanan data GitHub-native (JSON/CSV) tanpa Google Sheets atau Drive
