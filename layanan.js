/* ==========================================================
   layanan.js — HALAMAN KATALOG LAYANAN
   jQuery: pencarian live (keyup) + filter kategori + animasi show/hide
   JavaScript: pengurutan array (sort) dan render ulang DOM
   ========================================================== */

let modeUrut = 'default';

/** Mengurutkan salinan array layanan (SELECTION dengan switch) */
function urutkanLayanan(daftar, mode) {
  const salinan = daftar.slice();
  switch (mode) {
    case 'termurah':
      salinan.sort(function (a, b) { return a.harga - b.harga; });
      break;
    case 'termahal':
      salinan.sort(function (a, b) { return b.harga - a.harga; });
      break;
    case 'nama':
      salinan.sort(function (a, b) { return a.nama.localeCompare(b.nama); });
      break;
    default:
      break; // urutan awal
  }
  return salinan;
}

/** Menggambar ulang semua kartu, lalu menerapkan filter aktif */
function renderLayanan() {
  const grid = document.getElementById('serviceGrid');
  grid.innerHTML = '';
  urutkanLayanan(LAYANAN, modeUrut).forEach(function (l) {
    grid.appendChild(buatKartuLayanan(l));
  });
  terapkanFilter();
}

/** jQuery: tampilkan hanya kartu yang cocok dengan kata kunci dan kategori */
function terapkanFilter() {
  const kata = $('#searchLayanan').val().toLowerCase().trim();
  const kategori = $('.filter-btn.active').data('kategori');
  let tampil = 0;

  $('.service-item').each(function () {
    const $kartu = $(this);
    const cocokKategori = (kategori === 'Semua') || ($kartu.data('kategori') === kategori);
    const cocokKata = String($kartu.data('cari')).indexOf(kata) !== -1;

    if (cocokKategori && cocokKata) {
      $kartu.stop(true, true).fadeIn(150);   // stop() mencegah animasi lama bertabrakan
      tampil++;
    } else {
      $kartu.stop(true, true).hide();
    }
  });

  $('#resultCount').text('Menampilkan ' + tampil + ' dari ' + LAYANAN.length + ' layanan');
  $('#emptyState').toggle(tampil === 0);
}

$(function () {
  renderLayanan();

  // Event jQuery: ketik pada kolom pencarian
  $('#searchLayanan').on('keyup input', terapkanFilter);

  // Event jQuery (delegasi): klik tombol kategori
  $('#filterKategori').on('click', '.filter-btn', function () {
    $('.filter-btn').removeClass('active').attr('aria-pressed', 'false');
    $(this).addClass('active').attr('aria-pressed', 'true');
    terapkanFilter();
  });

  // EventListener JavaScript biasa: ganti urutan
  document.getElementById('sortLayanan').addEventListener('change', function (e) {
    modeUrut = e.target.value;
    renderLayanan();
  });
});
