/* ==========================================================
   home.js — HALAMAN BERANDA
   DOM: render layanan unggulan dan barber dari array of object
   jQuery: FAQ accordion (slideToggle)
   ========================================================== */

document.addEventListener('DOMContentLoaded', function () {
  // Info singkat di kartu hero
  document.getElementById('infoLayanan').textContent = LAYANAN.length;
  document.getElementById('infoBarber').textContent = BARBER.length;
  document.getElementById('infoPesanan').textContent = getBookings().length;

  // Layanan unggulan: LOOPING + SELECTION (hanya yang unggulan === true)
  const gridLayanan = document.getElementById('featuredServices');
  for (const layanan of LAYANAN) {
    if (layanan.unggulan) {
      gridLayanan.appendChild(buatKartuLayanan(layanan));
    }
  }

  // Daftar barber
  const gridBarber = document.getElementById('barberList');
  BARBER.forEach(function (b) {
    const kartu = el('article', 'card barber-card');
    const avatar = el('div', 'barber-avatar', b.emoji);
    avatar.setAttribute('aria-hidden', 'true');
    kartu.appendChild(avatar);
    kartu.appendChild(el('h3', '', b.nama));
    kartu.appendChild(el('p', 'muted', b.spesialis));
    kartu.appendChild(el('p', '', '⭐ ' + b.rating + '  |  ' + b.pengalaman + ' tahun pengalaman'));
    gridBarber.appendChild(kartu);
  });
});

// jQuery: accordion FAQ (hanya satu jawaban terbuka pada satu waktu)
$(function () {
  $('.faq-q').on('click', function () {
    const $tombol = $(this);
    const akanBuka = !$tombol.hasClass('open');

    // Tutup pertanyaan lain
    $('.faq-q').not($tombol).removeClass('open').attr('aria-expanded', 'false').next('.faq-a').slideUp(200);

    // Buka / tutup pertanyaan yang diklik
    $tombol.toggleClass('open', akanBuka).attr('aria-expanded', akanBuka);
    $tombol.next('.faq-a').slideToggle(200);
  });
});
