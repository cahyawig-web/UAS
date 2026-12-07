/* ==========================================================
   booking.js — HALAMAN PEMESANAN
   Fitur: pilih layanan & barber, slot jam dinamis, hitung total,
          kode promo, validasi form, simpan ke localStorage.
   ========================================================== */

let slotTerpilih = '';   // jam yang sedang dipilih (string, contoh "10:00")

// Referensi elemen DOM
const form = document.getElementById('bookingForm');
const inputNama = document.getElementById('nama');
const inputTelepon = document.getElementById('telepon');
const selectLayanan = document.getElementById('layanan');
const inputTanggal = document.getElementById('tanggal');
const inputCatatan = document.getElementById('catatan');
const inputPromo = document.getElementById('promo');

/* ---------- Helper kecil ---------- */

function getBarberId() {
  const dipilih = document.querySelector('input[name="barber"]:checked');
  return dipilih ? Number(dipilih.value) : 0;
}

/** Mengambil array object layanan tambahan yang dicentang (LOOPING) */
function getTambahanDipilih() {
  const hasil = [];
  document.querySelectorAll('input[name="tambahan"]:checked').forEach(function (cb) {
    const t = cariById(TAMBAHAN, cb.value);
    if (t) hasil.push(t);
  });
  return hasil;
}

/** Perhitungan lengkap berdasarkan pilihan form saat ini */
function hitungDariForm() {
  return hitungPesanan(cariById(LAYANAN, selectLayanan.value), getTambahanDipilih(), inputPromo.value, slotTerpilih);
}

/** Tampilkan atau hapus pesan error pada sebuah field */
function setError(field, pesan) {
  document.getElementById('f-' + field).classList.toggle('invalid', pesan !== '');
  document.getElementById('err-' + field).textContent = pesan;
}

/* ---------- Mengisi pilihan (LOOPING) ---------- */

function isiPilihanLayanan() {
  for (let i = 0; i < LAYANAN.length; i++) {
    const l = LAYANAN[i];
    const opsi = el('option', '', l.nama + ' - ' + formatRupiah(l.harga));
    opsi.value = l.id;
    selectLayanan.appendChild(opsi);
  }
  // Pilih otomatis jika datang dari tombol "Pesan" di halaman Layanan (?layanan=ID)
  const idUrl = new URLSearchParams(location.search).get('layanan');
  if (idUrl && cariById(LAYANAN, idUrl)) {
    selectLayanan.value = idUrl;
  }
}

function isiPilihanTambahan() {
  const wadah = document.getElementById('tambahanOptions');
  for (const t of TAMBAHAN) {
    const label = el('label', 'addon');
    const cb = document.createElement('input');
    cb.type = 'checkbox';
    cb.name = 'tambahan';
    cb.value = t.id;
    label.appendChild(cb);
    label.appendChild(el('span', '', t.nama + ' (+' + formatRupiah(t.harga) + ', +' + t.durasi + ' menit)'));
    wadah.appendChild(label);
  }
}

function isiPilihanBarber() {
  const wadah = document.getElementById('barberOptions');
  BARBER.forEach(function (b) {
    const label = el('label', 'barber-option');
    const radio = document.createElement('input');
    radio.type = 'radio';
    radio.name = 'barber';
    radio.value = b.id;
    const kotak = el('span');
    kotak.appendChild(el('strong', '', b.nama));
    kotak.appendChild(el('small', 'muted', b.spesialis));
    label.appendChild(radio);
    label.appendChild(kotak);
    wadah.appendChild(label);
  });
}

/* ---------- Slot jam dinamis ---------- */

function renderSlots() {
  const grid = document.getElementById('slotGrid');
  const hint = document.getElementById('slotHint');
  const barberId = getBarberId();
  const tanggal = inputTanggal.value;
  grid.innerHTML = '';

  if (!barberId || tanggal === '' || validasiTanggal(tanggal) !== '') {
    slotTerpilih = '';
    hint.textContent = 'Pilih barber dan tanggal yang valid terlebih dahulu.';
    return;
  }

  // Durasi total (layanan utama + tambahan) menentukan slot yang masih muat
  const durasi = hitungPesanan(cariById(LAYANAN, selectLayanan.value), getTambahanDipilih(), '', '').durasi || 30;
  const hariIni = (tanggal === todayISO());
  const sekarang = new Date();
  const menitSekarang = sekarang.getHours() * 60 + sekarang.getMinutes();
  const menitTutup = SHOP.closeHour * 60;
  let tersedia = 0;

  for (const jam of JAM_SLOT) {
    const tombol = el('button', 'slot', jam);
    tombol.type = 'button';
    const mulai = jamKeMenit(jam);

    // SELECTION: slot tidak bisa dipilih jika sudah lewat, melewati jam tutup, atau bentrok
    const terlewat = hariIni && mulai <= menitSekarang;
    const lewatTutup = mulai + durasi > menitTutup;
    const terisi = isSlotBooked(tanggal, jam, barberId, durasi);
    const nonaktif = terlewat || lewatTutup || terisi;

    if (nonaktif) {
      tombol.disabled = true;
      if (jam === slotTerpilih) slotTerpilih = '';
    } else {
      tersedia++;
    }
    if (jam === slotTerpilih) tombol.classList.add('selected');

    tombol.addEventListener('click', function () {
      slotTerpilih = jam;
      setError('jam', '');
      renderSlots();
      updateSummary();
    });
    grid.appendChild(tombol);
  }

  hint.textContent = tersedia > 0
    ? tersedia + ' slot tersedia untuk durasi ' + durasi + ' menit.'
    : 'Tidak ada slot yang cukup untuk durasi ' + durasi + ' menit pada tanggal ini.';
}

/* ---------- Ringkasan & hitung total ---------- */

function updateSummary() {
  const layanan = cariById(LAYANAN, selectLayanan.value);
  const barber = cariById(BARBER, getBarberId());
  const tambahan = getTambahanDipilih();
  const hasil = hitungDariForm();

  document.getElementById('sumLayanan').textContent = layanan ? layanan.nama : '-';
  document.getElementById('sumTambahan').textContent = tambahan.length ? tambahan.map(function (t) { return t.nama; }).join(', ') : '-';
  document.getElementById('sumBarber').textContent = barber ? barber.nama : '-';
  document.getElementById('sumTanggal').textContent = inputTanggal.value ? formatTanggal(inputTanggal.value) : '-';
  document.getElementById('sumJam').textContent = slotTerpilih || '-';
  document.getElementById('sumDurasi').textContent = hasil.durasi + ' menit';
  document.getElementById('sumSelesai').textContent = hasil.jamSelesai;
  document.getElementById('sumHarga').textContent = formatRupiah(hasil.subtotal);
  document.getElementById('sumDiskon').textContent = '- ' + formatRupiah(hasil.diskon);
  document.getElementById('sumTotal').textContent = formatRupiah(hasil.total);
  document.getElementById('dpPersen').textContent = DP_PERSEN;
  document.getElementById('sumDp').textContent = formatRupiah(hasil.dp);
  document.getElementById('sumSisa').textContent = formatRupiah(hasil.sisa);

  // Pesan status promo
  const hint = document.getElementById('promoHint');
  if (inputPromo.value.trim() === '') {
    hint.textContent = '';
    hint.className = 'hint';
  } else {
    hint.textContent = hasil.promo.pesan;
    hint.className = 'hint ' + (hasil.promo.valid ? 'ok' : 'err');
  }
}

/* ---------- Validasi form ---------- */

/** Mengembalikan true jika semua field valid; field pertama yang salah diberi fokus */
function validasiForm() {
  const aturan = [
    { field: 'nama',    pesan: validasiNama(inputNama.value),         elemen: inputNama },
    { field: 'telepon', pesan: validasiTelepon(inputTelepon.value),   elemen: inputTelepon },
    { field: 'layanan', pesan: selectLayanan.value === '' ? 'Pilih salah satu layanan.' : '', elemen: selectLayanan },
    { field: 'barber',  pesan: getBarberId() === 0 ? 'Pilih salah satu barber.' : '', elemen: document.querySelector('input[name="barber"]') },
    { field: 'tanggal', pesan: validasiTanggal(inputTanggal.value),   elemen: inputTanggal },
    { field: 'jam',     pesan: slotTerpilih === '' ? 'Pilih salah satu jam yang tersedia.' : '', elemen: document.getElementById('slotGrid') }
  ];

  let valid = true;
  let pertama = null;
  for (const a of aturan) {
    setError(a.field, a.pesan);
    if (a.pesan !== '') {
      valid = false;
      if (!pertama) pertama = a.elemen;
    }
  }

  // Kode promo yang diisi harus valid
  const promo = hitungTotal(1000, inputPromo.value);
  if (!promo.valid) {
    valid = false;
    if (!pertama) pertama = inputPromo;
  }

  if (pertama && pertama.focus) pertama.focus();
  return valid;
}

/* ---------- Simpan pesanan ---------- */

function tampilkanSukses(booking) {
  document.querySelector('.booking-layout').hidden = true;
  document.getElementById('kodeBooking').textContent = booking.kode;
  document.getElementById('detailBooking').textContent =
    booking.layananNama + ' dengan ' + booking.barberNama + ', ' + formatTanggal(booking.tanggal) +
    ' pukul ' + booking.jam + ' (estimasi selesai ' + booking.jamSelesai + '). Total ' + formatRupiah(booking.total) +
    ', DP ' + formatRupiah(booking.dp) + ', sisa ' + formatRupiah(booking.total - booking.dp) + ' dibayar di tempat.';
  document.getElementById('successBox').hidden = false;
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function simpanPesanan() {
  const layanan = cariById(LAYANAN, selectLayanan.value);
  const barber = cariById(BARBER, getBarberId());
  const tambahan = getTambahanDipilih();
  const tanggal = inputTanggal.value;
  const hasil = hitungDariForm();

  // Cek ulang: slot bisa saja terisi dari tab lain
  if (isSlotBooked(tanggal, slotTerpilih, barber.id, hasil.durasi)) {
    setError('jam', 'Slot ini baru saja terisi. Pilih jam lain.');
    renderSlots();
    return;
  }

  const booking = addBooking({
    nama: inputNama.value.trim(),
    telepon: inputTelepon.value.trim(),
    layananId: layanan.id,
    layananNama: layanan.nama,
    tambahan: tambahan.map(function (t) { return t.nama; }),
    barberId: barber.id,
    barberNama: barber.nama,
    tanggal: tanggal,
    jam: slotTerpilih,
    jamSelesai: hasil.jamSelesai,
    durasi: hasil.durasi,
    catatan: inputCatatan.value.trim(),
    promo: inputPromo.value.trim().toUpperCase(),
    harga: hasil.subtotal,
    diskon: hasil.diskon,
    total: hasil.total,
    dp: hasil.dp
  });
  tampilkanSukses(booking);
  showToast('Pesanan ' + booking.kode + ' berhasil disimpan.');
}

function resetFormPesanan() {
  form.reset();
  slotTerpilih = '';
  for (const f of ['nama', 'telepon', 'layanan', 'barber', 'tanggal', 'jam']) setError(f, '');
  isiTanggalMinimal();
  renderSlots();
  updateSummary();
  document.getElementById('successBox').hidden = true;
  document.querySelector('.booking-layout').hidden = false;
}

function isiTanggalMinimal() {
  inputTanggal.min = todayISO();
}

/* ---------- Inisialisasi & EventListener ---------- */

document.addEventListener('DOMContentLoaded', function () {
  isiPilihanLayanan();
  isiPilihanTambahan();
  isiPilihanBarber();
  isiTanggalMinimal();
  renderSlots();
  updateSummary();

  // Perubahan pilihan -> perbarui slot dan ringkasan
  selectLayanan.addEventListener('change', function () { setError('layanan', ''); renderSlots(); updateSummary(); });
  document.getElementById('tambahanOptions').addEventListener('change', function () { renderSlots(); updateSummary(); });
  inputTanggal.addEventListener('change', function () { setError('tanggal', validasiTanggal(inputTanggal.value)); renderSlots(); updateSummary(); });
  document.getElementById('barberOptions').addEventListener('change', function () { setError('barber', ''); renderSlots(); updateSummary(); });
  inputPromo.addEventListener('input', updateSummary);

  // Validasi langsung saat pengguna selesai mengetik
  inputNama.addEventListener('blur', function () { setError('nama', validasiNama(inputNama.value)); });
  inputTelepon.addEventListener('blur', function () { setError('telepon', validasiTelepon(inputTelepon.value)); });

  document.getElementById('btnPromo').addEventListener('click', function () {
    updateSummary();
    const hasil = hitungTotal(1000, inputPromo.value);
    showToast(inputPromo.value.trim() === '' ? 'Masukkan kode promo terlebih dahulu.' : hasil.pesan);
  });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (!validasiForm()) {
      showToast('Periksa kembali isian formulir.');
      return;
    }
    simpanPesanan();
  });

  document.getElementById('btnBaru').addEventListener('click', resetFormPesanan);
});
