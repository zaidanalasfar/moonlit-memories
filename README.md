# Moonlit Memories ♡

Website kejutan ulang tahun bertema Dreamy Pastel Pink + Sky Blue, dibuat dengan HTML, CSS, dan JavaScript murni.

## Menjalankan website
1. Extract folder `moonlit-memories`.
2. Buka `index.html` di browser (Chrome/Edge).
3. Untuk pengalaman terbaik, jalankan melalui VS Code dengan ekstensi Live Server.

## Personalisasi
Edit `js/config.js`:
- `password`: password login (default `061219`)
- `defaultName`: nama default (My Love)
- `birthdayDate`: teks tanggal ulang tahun
- `trackTitle` dan `trackArtist`: informasi lagu di music player

## Masukkan media milik kalian
- Foto: ganti URL foto contoh di `index.html` atau ubah `src` masing-masing gambar. Simpan foto lokal di `assets/images/memories/`.
- Video: masukkan video MP4 bernama `memories.mp4` ke `assets/video/`.
- Musik: masukkan MP3 bernama `song.mp3` ke `assets/music/`.

Music player sengaja tidak autoplay. Pengunjung perlu menekan tombol Play karena browser modern membatasi autoplay audio.

## Catatan password
Password di website statis ini hanya gerbang kejutan sederhana, bukan keamanan sungguhan. Nilainya dapat dilihat dari source code JavaScript.

## Catatan koneksi
Google Fonts dan foto contoh menggunakan URL eksternal sehingga membutuhkan koneksi internet. Ganti foto contoh dengan foto pribadi sebelum website dipublikasikan.


## Animasi bunga
Animasi bunga kecil dibuat sangat lambat (180 detik) dan hanya menggunakan tiga ornamen. Pengaturan ada di bagian akhir `css/style.css` dan blok petal di `js/main.js`.
