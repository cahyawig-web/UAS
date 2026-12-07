/* ==========================================================
   utils.js — FUNGSI BANTU (function, selection, looping)
   ========================================================== */

/** Format angka menjadi rupiah, contoh: 45000 -> "Rp 45.000" */
function formatRupiah(angka) {
  return 'Rp ' + Number(angka).toLocaleString('id-ID');
}

/** Ubah Date menjadi teks YYYY-MM-DD (waktu lokal) */
function toISODate(d) {
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return d.getFullYear() + '-' + m + '-' + day;
}

/** Tanggal hari ini dalam format YYYY-MM-DD */
function todayISO() {
  return toISODate(new Date());
}

/** Tanggal hari ini + n hari dalam format YYYY-MM-DD */
function dateOffsetISO(n) {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return toISODate(d);
}

/** Format "2026-12-05" menjadi "Sabtu, 5 Desember 2026" */
function formatTanggal(iso) {
  const p = iso.split('-');
  const d = new Date(Number(p[0]), Number(p[1]) - 1, Number(p[2]));
  return d.toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
}

/** Cari object berdasarkan id di dalam array (LOOPING + SELECTION) */
function cariById(daftar, id) {
  for (let i = 0; i < daftar.length; i++) {
    if (daftar[i].id === Number(id)) {
      return daftar[i];
    }
  }
  return null;
}

/**
 * Hitung total biaya.
 * Mengembalikan object: { diskon, total, valid, pesan }
 * Memakai SELECTION (if dan switch) untuk jenis promo.
 */
function hitungTotal(harga, kodePromo) {
  const hasil = { diskon: 0, total: harga, valid: true, pesan: '' };
  const kode = (kodePromo || '').trim().toUpperCase();

  if (kode === '') {
    return hasil;                       // tanpa promo
  }
  const promo = PROMO[kode];
  if (!promo) {
    hasil.valid = false;
    hasil.pesan = 'Kode promo tidak ditemukan.';
    return hasil;
  }

  switch (promo.tipe) {
    case 'persen':
      hasil.diskon = Math.round(harga * promo.nilai / 100);
      break;
    case 'nominal':
      hasil.diskon = Math.min(promo.nilai, harga);
      break;
    default:
      hasil.diskon = 0;
  }
  hasil.total = harga - hasil.diskon;
  hasil.pesan = 'Promo berhasil: ' + promo.keterangan + '.';
  return hasil;
}

/* ----------------- PERHITUNGAN WAKTU & PESANAN ----------------- */

/** "10:30" -> 630 (menit sejak 00:00) */
function jamKeMenit(jam) {
  const p = jam.split(':');
  return Number(p[0]) * 60 + Number(p[1]);
}

/** 630 -> "10:30" */
function menitKeJam(menit) {
  const j = Math.floor(menit / 60);
  const m = menit % 60;
  return String(j).padStart(2, '0') + ':' + String(m).padStart(2, '0');
}

/**
 * PERHITUNGAN UTAMA PESANAN
 * Input : layanan utama (object), array layanan tambahan, kode promo, jam mulai
 * Output: object { subtotal, diskon, total, durasi, jamSelesai, dp, sisa, promo }
 * Memakai LOOPING (menjumlah tambahan) dan SELECTION (promo, jam mulai).
 */
function hitungPesanan(layanan, daftarTambahan, kodePromo, jamMulai) {
  const hasil = {
    subtotalLayanan: 0, subtotalTambahan: 0, subtotal: 0,
    diskon: 0, total: 0, durasi: 0, jamSelesai: '-',
    dp: 0, sisa: 0, promo: { valid: true, pesan: '' }
  };
  if (!layanan) return hasil;                      // belum memilih layanan

  hasil.subtotalLayanan = layanan.harga;
  hasil.durasi = layanan.durasi;

  for (const t of daftarTambahan) {                // looping: jumlahkan layanan tambahan
    hasil.subtotalTambahan += t.harga;
    hasil.durasi += t.durasi;
  }

  hasil.subtotal = hasil.subtotalLayanan + hasil.subtotalTambahan;

  const promo = hitungTotal(hasil.subtotal, kodePromo);   // diskon dihitung dari subtotal
  hasil.diskon = promo.diskon;
  hasil.total = promo.total;
  hasil.promo = { valid: promo.valid, pesan: promo.pesan };

  hasil.dp = Math.round(hasil.total * DP_PERSEN / 100);   // uang muka
  hasil.sisa = hasil.total - hasil.dp;                    // dibayar di tempat

  if (jamMulai) {                                         // estimasi jam selesai
    hasil.jamSelesai = menitKeJam(jamKeMenit(jamMulai) + hasil.durasi);
  }
  return hasil;
}

/* ----------------- VALIDASI FORM (mengembalikan pesan error, '' jika valid) ----------------- */

/** Nama: minimal 3 karakter dan hanya huruf/spasi/titik/apostrof */
function validasiNama(nama) {
  const n = nama.trim();
  if (n.length < 3) return 'Nama minimal 3 karakter.';
  if (!/^[A-Za-z .'-]+$/.test(n)) return 'Nama hanya boleh berisi huruf.';
  return '';
}

/** Telepon: format Indonesia, contoh 081234567890 atau +6281234567890 */
function validasiTelepon(telp) {
  const t = telp.trim().replace(/[\s-]/g, '');
  if (t === '') return 'Nomor telepon wajib diisi.';
  if (!/^(\+62|62|0)8[1-9][0-9]{7,10}$/.test(t)) return 'Format nomor tidak valid (contoh: 081234567890).';
  return '';
}

/** Tanggal: wajib diisi dan tidak boleh sebelum hari ini */
function validasiTanggal(tanggal) {
  if (tanggal === '') return 'Tanggal wajib dipilih.';
  if (tanggal < todayISO()) return 'Tanggal tidak boleh sebelum hari ini.';
  return '';
}

/* ----------------- HELPER DOM ----------------- */

/** Membuat elemen DOM: el('div', 'kelas', 'teks') */
function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}
