/* ==========================================================
   common.js — FITUR UMUM DI SEMUA HALAMAN
   (menu mobile, menu aktif, tahun footer, toast dengan jQuery)
   ========================================================== */

document.addEventListener('DOMContentLoaded', function () {
  // 1) Menu mobile: EventListener click pada tombol hamburger
  const toggle = document.getElementById('navToggle');
  const menu = document.getElementById('navMenu');
  if (toggle && menu) {
    toggle.addEventListener('click', function () {
      const open = menu.classList.toggle('open');
      toggle.setAttribute('aria-expanded', open);
    });
  }

  // 2) Menandai menu aktif sesuai nama file halaman (selection + looping)
  const halaman = location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('#navMenu a').forEach(function (link) {
    if (link.getAttribute('href') === halaman) {
      link.classList.add('active');
    }
  });

  // 3) Tahun otomatis di footer
  const tahun = document.getElementById('year');
  if (tahun) tahun.textContent = new Date().getFullYear();
});

/** Toast notifikasi memakai jQuery (fadeIn, delay, fadeOut) */
function showToast(pesan) {
  $('#toast').stop(true, true).text(pesan).fadeIn(200).delay(2600).fadeOut(300);
}

/**
 * Membuat kartu layanan (DOM): dipakai di halaman Beranda dan Layanan.
 * Atribut data-* dipakai jQuery untuk pencarian dan filter.
 */
function buatKartuLayanan(l) {
  const kartu = el('article', 'card service-card service-item');
  kartu.setAttribute('data-kategori', l.kategori);
  kartu.setAttribute('data-cari', (l.nama + ' ' + l.deskripsi).toLowerCase());

  const emoji = el('span', 'service-emoji', l.emoji);
  emoji.setAttribute('aria-hidden', 'true');

  const meta = el('div', 'service-meta');
  const info = el('div');
  info.appendChild(el('div', 'price', formatRupiah(l.harga)));
  info.appendChild(el('small', 'muted', l.durasi + ' menit'));
  const tombol = el('a', 'btn btn-outline btn-sm', 'Pesan');
  tombol.href = 'booking.html?layanan=' + l.id;
  meta.appendChild(info);
  meta.appendChild(tombol);

  kartu.appendChild(emoji);
  kartu.appendChild(el('span', 'badge', l.kategori));
  kartu.appendChild(el('h3', '', l.nama));
  kartu.appendChild(el('p', 'muted', l.deskripsi));
  kartu.appendChild(meta);
  return kartu;
}
