/* ==========================================================
   riwayat.js — HALAMAN RIWAYAT PEMESANAN
   Fitur: statistik, filter status, pencarian, ubah status,
          hapus, data contoh, unduh CSV (semua dari localStorage)
   ========================================================== */

let filterStatus = 'Semua';
let kataCari = '';

/** Menyaring array pemesanan berdasarkan status dan kata kunci */
function saringData(daftar) {
  return daftar.filter(function (b) {
    const cocokStatus = (filterStatus === 'Semua') || (b.status === filterStatus);
    const cocokKata = b.nama.toLowerCase().indexOf(kataCari) !== -1 || b.kode.toLowerCase().indexOf(kataCari) !== -1;
    return cocokStatus && cocokKata;
  });
}

/** Menghitung statistik dengan LOOPING dan OBJECT sebagai penghitung */
function renderStatistik(daftar) {
  let menunggu = 0;
  let selesai = 0;
  let pendapatan = 0;
  const hitungLayanan = {};            // object: { "Fade Haircut": 3, ... }

  for (const b of daftar) {
    if (b.status === 'Menunggu') {
      menunggu++;
    } else if (b.status === 'Selesai') {
      selesai++;
      pendapatan += b.total;
    }
    if (b.status !== 'Dibatalkan') {
      hitungLayanan[b.layananNama] = (hitungLayanan[b.layananNama] || 0) + 1;
    }
  }

  // Cari layanan terpopuler (looping pada key object)
  let populer = '';
  let max = 0;
  for (const nama in hitungLayanan) {
    if (hitungLayanan[nama] > max) {
      max = hitungLayanan[nama];
      populer = nama;
    }
  }

  document.getElementById('statTotal').textContent = daftar.length;
  document.getElementById('statMenunggu').textContent = menunggu;
  document.getElementById('statSelesai').textContent = selesai;
  document.getElementById('statPendapatan').textContent = formatRupiah(pendapatan);
  // Rata-rata pendapatan per pesanan selesai (SELECTION: hindari pembagian dengan nol)
  document.getElementById('statRata').textContent =
    selesai > 0 ? 'Rata-rata ' + formatRupiah(Math.round(pendapatan / selesai)) + ' / pesanan' : '';
  document.getElementById('statPopuler').textContent =
    populer ? 'Layanan terpopuler: ' + populer + ' (' + max + ' pesanan)' : '';

  renderPerBarber(daftar);
}

/** Menghitung jumlah pesanan aktif dan pendapatan (status Selesai) untuk setiap barber */
function renderPerBarber(daftar) {
  const wadah = document.getElementById('ringkasanBarber');
  wadah.innerHTML = '';

  for (const b of BARBER) {
    let pesanan = 0;
    let pendapatan = 0;
    let menit = 0;
    for (const p of daftar) {
      if (p.barberId !== b.id || p.status === 'Dibatalkan') continue;
      pesanan++;
      menit += (p.durasi || 60);
      if (p.status === 'Selesai') pendapatan += p.total;
    }
    const kartu = el('div', 'card');
    kartu.appendChild(el('strong', '', b.nama));
    kartu.appendChild(el('p', 'muted', pesanan + ' pesanan aktif, total durasi ' + menit + ' menit'));
    kartu.appendChild(el('div', 'price', formatRupiah(pendapatan)));
    wadah.appendChild(kartu);
  }
}

function buatTombolAksi(teks, aksi, kode, kelas) {
  const t = el('button', 'btn btn-sm ' + kelas, teks);
  t.type = 'button';
  t.setAttribute('data-aksi', aksi);
  t.setAttribute('data-kode', kode);
  return t;
}

function renderTabel(daftar) {
  const tbody = document.getElementById('bodyRiwayat');
  tbody.innerHTML = '';
  document.getElementById('emptyRiwayat').style.display = daftar.length === 0 ? 'block' : 'none';
  document.getElementById('tabelRiwayat').style.display = daftar.length === 0 ? 'none' : '';

  for (const b of daftar) {
    const tr = document.createElement('tr');
    const sel = function (label, isi) {
      const td = el('td');
      td.setAttribute('data-label', label);
      if (typeof isi === 'string') td.textContent = isi; else td.appendChild(isi);
      tr.appendChild(td);
    };

    sel('Kode', b.kode);
    sel('Pelanggan', b.nama + ' (' + b.telepon + ')');
    sel('Layanan', b.layananNama + (b.tambahan && b.tambahan.length ? ' + ' + b.tambahan.join(', ') : ''));
    sel('Barber', b.barberNama);
    sel('Jadwal', b.tanggal + ' ' + b.jam + (b.jamSelesai ? '-' + b.jamSelesai : ''));
    sel('Total', formatRupiah(b.total));
    sel('Status', el('span', 'status status-' + b.status, b.status));

    const aksi = el('div', 'actions');
    if (b.status === 'Menunggu') {
      aksi.appendChild(buatTombolAksi('Selesai', 'selesai', b.kode, 'btn-outline'));
      aksi.appendChild(buatTombolAksi('Batalkan', 'batal', b.kode, 'btn-outline'));
    }
    aksi.appendChild(buatTombolAksi('Hapus', 'hapus', b.kode, 'btn-danger'));
    sel('Aksi', aksi);

    tbody.appendChild(tr);
  }
}

function render() {
  const semua = getBookings();
  renderStatistik(semua);
  renderTabel(saringData(semua).slice().reverse());   // terbaru di atas
}

/** Data contoh untuk demo (dipakai saat video presentasi) */
function isiDataContoh() {
  const contoh = [
    { nama: 'Budi Santoso',   telepon: '081234567890', layananId: 2, barberId: 1, tanggal: dateOffsetISO(1),  jam: '10:00', status: 'Menunggu' },
    { nama: 'Andi Pratama',   telepon: '085711223344', layananId: 7, barberId: 2, tanggal: dateOffsetISO(1),  jam: '13:00', status: 'Menunggu' },
    { nama: 'Rendi Saputra',  telepon: '081398765432', layananId: 8, barberId: 3, tanggal: dateOffsetISO(-1), jam: '15:00', status: 'Selesai' },
    { nama: 'Doni Kurniawan', telepon: '082122334455', layananId: 1, barberId: 2, tanggal: dateOffsetISO(-2), jam: '11:00', status: 'Selesai' },
    { nama: 'Fikri Ramadhan', telepon: '087811223399', layananId: 5, barberId: 3, tanggal: dateOffsetISO(2),  jam: '16:00', status: 'Dibatalkan' }
  ];
  let ditambah = 0;
  for (const c of contoh) {
    const l = cariById(LAYANAN, c.layananId);
    const b = cariById(BARBER, c.barberId);
    const hitung = hitungPesanan(l, [], '', c.jam);          // pakai fungsi perhitungan yang sama
    if (isSlotBooked(c.tanggal, c.jam, c.barberId, hitung.durasi)) continue;
    const baru = addBooking({
      nama: c.nama, telepon: c.telepon, layananId: l.id, layananNama: l.nama, tambahan: [],
      barberId: b.id, barberNama: b.nama, tanggal: c.tanggal, jam: c.jam,
      jamSelesai: hitung.jamSelesai, durasi: hitung.durasi,
      catatan: '', promo: '', harga: hitung.subtotal, diskon: hitung.diskon, total: hitung.total, dp: hitung.dp
    });
    if (c.status !== 'Menunggu') updateStatus(baru.kode, c.status);
    ditambah++;
  }
  showToast(ditambah + ' data contoh ditambahkan.');
}

/** Unduh seluruh data sebagai berkas CSV */
function unduhCsv() {
  const data = getBookings();
  if (data.length === 0) { showToast('Belum ada data untuk diunduh.'); return; }

  const kolom = ['kode', 'nama', 'telepon', 'layananNama', 'tambahan', 'barberNama', 'tanggal', 'jam', 'jamSelesai', 'durasi', 'harga', 'diskon', 'total', 'dp', 'status'];
  const baris = [kolom.join(',')];
  for (const b of data) {
    const nilai = kolom.map(function (k) {
      const isi = Array.isArray(b[k]) ? b[k].join('; ') : (b[k] === undefined ? '' : b[k]);
      return '"' + String(isi).replace(/"/g, '""') + '"';
    });
    baris.push(nilai.join(','));
  }
  const blob = new Blob(['\uFEFF' + baris.join('\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'riwayat-pemesanan.csv';
  a.click();
  URL.revokeObjectURL(url);
}

document.addEventListener('DOMContentLoaded', function () {
  render();

  document.getElementById('cariRiwayat').addEventListener('input', function (e) {
    kataCari = e.target.value.toLowerCase().trim();
    render();
  });
  document.getElementById('filterStatus').addEventListener('change', function (e) {
    filterStatus = e.target.value;
    render();
  });

  // Event delegation: satu listener untuk semua tombol aksi di tabel
  document.getElementById('bodyRiwayat').addEventListener('click', function (e) {
    const tombol = e.target.closest('button[data-aksi]');
    if (!tombol) return;
    const kode = tombol.getAttribute('data-kode');

    switch (tombol.getAttribute('data-aksi')) {
      case 'selesai':
        updateStatus(kode, 'Selesai');
        showToast(kode + ' ditandai selesai.');
        break;
      case 'batal':
        if (!confirm('Batalkan pesanan ' + kode + '?')) return;
        updateStatus(kode, 'Dibatalkan');
        showToast(kode + ' dibatalkan.');
        break;
      case 'hapus':
        if (!confirm('Hapus pesanan ' + kode + ' secara permanen?')) return;
        deleteBooking(kode);
        showToast(kode + ' dihapus.');
        break;
    }
    render();
  });

  document.getElementById('btnDemo').addEventListener('click', function () { isiDataContoh(); render(); });
  document.getElementById('btnCsv').addEventListener('click', unduhCsv);
  document.getElementById('btnClear').addEventListener('click', function () {
    if (getBookings().length === 0) { showToast('Data sudah kosong.'); return; }
    if (confirm('Hapus semua data pemesanan?')) {
      clearBookings();
      showToast('Semua data dihapus.');
      render();
    }
  });
});
