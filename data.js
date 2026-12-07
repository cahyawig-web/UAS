/* ==========================================================
   data.js — DATA UTAMA APLIKASI (menggunakan OBJECT & ARRAY)
   Semua data layanan, barber, jam, dan promo ada di sini.
   ========================================================== */

// Object: informasi barbershop
const SHOP = {
  name: 'Rapi Barbershop',
  openHour: 9,      // jam buka
  closeHour: 21,    // jam tutup
  address: 'Jl. Contoh No. 12, Serang, Banten',
  phone: '0812-3456-7890',
  whatsapp: 'https://wa.me/6281234567890',
  email: 'halo@rapibarbershop.id'
};

// Array of object: daftar layanan / jenis potongan rambut
const LAYANAN = [
  { id: 1, nama: 'Classic Haircut', kategori: 'Potong Rambut', harga: 45000, durasi: 30, emoji: '✂️', unggulan: true,
    deskripsi: 'Potongan klasik rapi dengan gunting dan clipper, cocok untuk penampilan sehari-hari.' },
  { id: 2, nama: 'Fade Haircut', kategori: 'Potong Rambut', harga: 60000, durasi: 40, emoji: '💈', unggulan: true,
    deskripsi: 'Gradasi halus (low, mid, atau skin fade) untuk tampilan modern dan bersih.' },
  { id: 3, nama: 'Kids Haircut', kategori: 'Potong Rambut', harga: 40000, durasi: 30, emoji: '🧒', unggulan: false,
    deskripsi: 'Potong rambut anak dengan barber yang sabar dan suasana nyaman.' },
  { id: 4, nama: 'Hair Wash & Styling', kategori: 'Perawatan', harga: 30000, durasi: 20, emoji: '🚿', unggulan: false,
    deskripsi: 'Keramas, pijat kepala ringan, dan styling memakai pomade pilihan.' },
  { id: 5, nama: 'Beard Trim & Shave', kategori: 'Perawatan', harga: 35000, durasi: 20, emoji: '🧔', unggulan: false,
    deskripsi: 'Merapikan jenggot dan kumis, termasuk cukur bersih dengan handuk hangat.' },
  { id: 6, nama: 'Hair Coloring', kategori: 'Perawatan', harga: 150000, durasi: 90, emoji: '🎨', unggulan: false,
    deskripsi: 'Pewarnaan rambut penuh dengan pilihan warna dan konsultasi gaya.' },
  { id: 7, nama: 'Paket Hemat', kategori: 'Paket', harga: 70000, durasi: 50, emoji: '🎁', unggulan: true,
    deskripsi: 'Classic Haircut + Hair Wash & Styling dengan harga lebih hemat.' },
  { id: 8, nama: 'Paket Premium', kategori: 'Paket', harga: 110000, durasi: 70, emoji: '👑', unggulan: false,
    deskripsi: 'Fade Haircut + Beard Trim + Hair Wash & Styling untuk perawatan lengkap.' }
];

// Array of object: daftar barber
const BARBER = [
  { id: 1, nama: 'Bang Rizky', spesialis: 'Fade & Pompadour', pengalaman: 6, rating: 4.9, emoji: '👨‍🦱' },
  { id: 2, nama: 'Bang Dimas', spesialis: 'Classic & Kids Cut', pengalaman: 4, rating: 4.8, emoji: '🧑' },
  { id: 3, nama: 'Bang Fajar', spesialis: 'Coloring & Beard Care', pengalaman: 8, rating: 4.9, emoji: '🧔' }
];

// Object: kode promo (key = kode, value = aturan diskon)
const PROMO = {
  RAPI10:  { tipe: 'persen',  nilai: 10,   keterangan: 'Diskon 10%' },
  HEMAT5K: { tipe: 'nominal', nilai: 5000, keterangan: 'Potongan Rp5.000' }
};

// Array: slot jam per 1 jam, dibuat dengan LOOPING dari jam buka sampai jam tutup
const JAM_SLOT = [];
for (let jam = SHOP.openHour; jam < SHOP.closeHour; jam++) {
  JAM_SLOT.push(String(jam).padStart(2, '0') + ':00');
}

// Array of object: layanan tambahan (opsional) yang bisa ditambahkan ke layanan utama
const TAMBAHAN = [
  { id: 1, nama: 'Pijat Kepala', harga: 15000, durasi: 10 },
  { id: 2, nama: 'Hair Tonic', harga: 10000, durasi: 5 },
  { id: 3, nama: 'Masker Wajah', harga: 25000, durasi: 15 },
  { id: 4, nama: 'Pomade Premium', harga: 20000, durasi: 5 }
];

// Persentase uang muka (DP) yang dibayar saat memesan
const DP_PERSEN = 30;

const STATUS_LIST = ['Menunggu', 'Selesai', 'Dibatalkan'];
