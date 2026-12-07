/* ==========================================================
   storage.js — PENYIMPANAN DATA PEMESANAN DI LOCALSTORAGE
   Data disimpan sebagai array of object dalam format JSON.
   ========================================================== */

const STORAGE_KEY = 'rapi_bookings';

/** Ambil semua pemesanan (array). Jika kosong atau rusak, kembalikan array kosong. */
function getBookings() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  } catch (e) {
    return [];
  }
}

function saveBookings(daftar) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(daftar));
}

/** Buat kode pemesanan berikutnya, contoh: BRB-0001 */
function generateKode(daftar) {
  let max = 0;
  for (const b of daftar) {
    const nomor = parseInt(b.kode.split('-')[1], 10);
    if (nomor > max) max = nomor;
  }
  return 'BRB-' + String(max + 1).padStart(4, '0');
}

/** Tambah pemesanan baru, mengembalikan object pemesanan yang tersimpan */
function addBooking(data) {
  const daftar = getBookings();
  const booking = Object.assign({}, data, {
    kode: generateKode(daftar),
    status: 'Menunggu',
    dibuat: new Date().toISOString()
  });
  daftar.push(booking);
  saveBookings(daftar);
  return booking;
}

/** Ubah status pemesanan berdasarkan kode */
function updateStatus(kode, statusBaru) {
  const daftar = getBookings();
  for (const b of daftar) {
    if (b.kode === kode) {
      b.status = statusBaru;
    }
  }
  saveBookings(daftar);
}

function deleteBooking(kode) {
  saveBookings(getBookings().filter(function (b) { return b.kode !== kode; }));
}

function clearBookings() {
  localStorage.removeItem(STORAGE_KEY);
}

/**
 * Cek apakah rentang waktu [jam, jam + durasi) bentrok dengan pemesanan lain
 * milik barber yang sama pada tanggal yang sama (pesanan Dibatalkan diabaikan).
 * Dua rentang bentrok jika: mulaiBaru < selesaiLama DAN selesaiBaru > mulaiLama.
 */
function isSlotBooked(tanggal, jam, barberId, durasi) {
  const mulaiBaru = jamKeMenit(jam);
  const selesaiBaru = mulaiBaru + (durasi || 60);
  return getBookings().some(function (b) {
    if (b.tanggal !== tanggal || b.barberId !== Number(barberId) || b.status === 'Dibatalkan') return false;
    const mulaiLama = jamKeMenit(b.jam);
    const selesaiLama = mulaiLama + (b.durasi || 60);   // data lama tanpa durasi dianggap 60 menit
    return mulaiBaru < selesaiLama && selesaiBaru > mulaiLama;
  });
}
