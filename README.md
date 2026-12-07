# Rapi Barbershop — Aplikasi Pemesanan Layanan Barbershop

Project UAS **Pemrograman Web 1** (Paket D) — Tema: *Service Booking Management* — Studi kasus: **Barbershop**.

Aplikasi web untuk memilih jenis potongan rambut, memilih barber, menentukan jadwal, dan mencatat pemesanan pelanggan.
Dibangun dengan **HTML5, CSS3, JavaScript, dan jQuery** (tanpa backend, data disimpan di `localStorage`).

## Cara Menjalankan

1. Ekstrak folder, lalu buka `index.html` di browser (Chrome/Edge/Firefox).
2. Pastikan terhubung ke internet (jQuery dan font dimuat dari CDN).

## Struktur File

Semua file berada dalam **satu folder yang sama** (tanpa subfolder), jadi cukup upload semuanya langsung ke root repository.

```
index.html        Beranda (layanan unggulan, barber, cara pesan, FAQ)
layanan.html      Katalog layanan (cari, filter, urutkan)
booking.html      Form pemesanan
riwayat.html      Riwayat & pengelolaan pemesanan
style.css         Seluruh gaya (responsif)
data.js           Data: object SHOP, array LAYANAN, BARBER, TAMBAHAN, PROMO, JAM_SLOT
utils.js          Fungsi bantu: format, perhitungan, validasi, helper DOM
storage.js        Fungsi localStorage: tambah, ubah, hapus, cek bentrok jadwal
common.js         Menu mobile, toast (jQuery), kartu layanan
home.js           Beranda (+ FAQ accordion jQuery)
layanan.js        Katalog (+ pencarian & filter jQuery)
booking.js        Pemesanan: slot jam, promo, validasi, simpan
riwayat.js        Statistik, filter, ubah status, CSV
```

## 5 Fitur Utama

| No | Fitur | Lokasi |
|----|-------|--------|
| 1 | Katalog layanan: cari, filter kategori, urutkan harga/nama | `layanan.html`, `layanan.js` |
| 2 | Pemesanan: pilih layanan, barber, tanggal, dan jam | `booking.html`, `booking.js` |
| 3 | Slot jam dinamis sesuai durasi: bentrok, terlewat, atau melewati jam tutup otomatis nonaktif | `renderSlots()` di `booking.js` |
| 4 | Perhitungan pesanan: subtotal, promo, DP, durasi, estimasi selesai | `hitungPesanan()` dan `hitungTotal()` di `utils.js` |
| 5 | Riwayat pemesanan: ubah status, hapus, filter, statistik, unduh CSV | `riwayat.html`, `riwayat.js` |

Fitur tambahan: kode pemesanan otomatis (BRB-0001), layanan tambahan, FAQ accordion, data contoh, notifikasi toast.

## Perhitungan pada Aplikasi

Seluruh perhitungan ada di fungsi `hitungPesanan()` (`utils.js`) dan ditampilkan pada kartu **Ringkasan** halaman Pesan Sekarang:

| Hitungan | Rumus |
|----------|-------|
| Subtotal | harga layanan utama + jumlah harga layanan tambahan (looping) |
| Diskon promo | RAPI10 = 10% dari subtotal; HEMAT5K = potongan Rp5.000 (`switch` pada `hitungTotal()`) |
| Total | subtotal - diskon |
| DP (uang muka) | 30% x total (konstanta `DP_PERSEN` di `data.js`) |
| Sisa bayar | total - DP, dibayar di tempat |
| Total durasi | durasi layanan utama + durasi tambahan (menit) |
| Estimasi selesai | jam mulai + total durasi (`jamKeMenit()` dan `menitKeJam()`) |
| Cek bentrok jadwal | rentang [mulai, mulai + durasi) tidak boleh menabrak pesanan lain milik barber yang sama (`isSlotBooked()` di `storage.js`) |
| Slot melewati jam tutup | mulai + durasi > 21.00 otomatis dinonaktifkan |

Halaman Riwayat juga menghitung: pendapatan (status Selesai), rata-rata per pesanan, layanan terpopuler, serta jumlah pesanan, total durasi, dan pendapatan **per barber**.

## Pemetaan ke Ketentuan Soal

| Ketentuan | Implementasi |
|-----------|--------------|
| Minimal 3 halaman HTML saling terhubung | 4 halaman + menu navigasi |
| HTML5 & Semantic HTML | `header`, `nav`, `main`, `section`, `article`, `aside`, `footer`, `form`, `fieldset`, `table`, `caption` |
| CSS responsif | Grid/Flexbox + media query (900px, 720px, 560px); tabel jadi kartu di layar kecil |
| JavaScript: function | `hitungTotal()`, `cariById()`, `validasiNama()`, `addBooking()`, dll. |
| JavaScript: selection | `if/else`, `switch` (jenis promo, urutan, aksi tabel) |
| JavaScript: looping | `for`, `for...of`, `for...in`, `forEach`, `filter` (slot jam, statistik, render) |
| JavaScript: object | `SHOP`, `PROMO`, array of object `LAYANAN`/`BARBER`/pemesanan |
| DOM & EventListener | `getElementById`, `createElement`, `addEventListener` (click, submit, change, input, blur) |
| jQuery minimal 1 fitur | Pencarian + filter katalog, FAQ accordion, toast |
| Validasi form | Nama, telepon, layanan, barber, tanggal, jam, kode promo |
| LocalStorage | Kunci `rapi_bookings` di `storage.js` |

## Cara Publikasi (GitHub Pages)

1. Buat repository baru di GitHub (contoh: `uas-barbershop`), set **Public**.
2. Upload **semua file** (klik **Add file → Upload files**, drag seluruh 14 file langsung ke root repository, tanpa folder), lalu **Commit changes**.
3. Buka **Settings → Pages**. Pada *Build and deployment*, pilih **Deploy from a branch**, branch `main`, folder `/ (root)`, lalu **Save**.
4. Tunggu 1-2 menit. Link website tampil di halaman Pages: `https://USERNAME.github.io/uas-barbershop/`.
5. Kumpulkan: link repository, link website, dan link video lewat formulir yang diberikan dosen.

## Saran Alur Video Demo (maks. 30 menit)

1. Perkenalan singkat dan tema (1 menit).
2. Tur fitur: Beranda → Layanan (cari/filter, tunjukkan jQuery) → Pesan Sekarang (coba validasi salah, lalu benar, promo) → Riwayat (ubah status, filter, data contoh) (6-8 menit).
3. Penjelasan kode per file sesuai tabel pemetaan di atas, tunjukkan potongan function, selection, looping, object, DOM/EventListener, jQuery, dan localStorage (10-15 menit).
4. Penutup.
