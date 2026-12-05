/* Hexa Tunggal Jaya - Kerangka Bersama Semua Modul (Bilah Atas Seragam, Tema, Pindah Modul, Akun, Jam, Loading) - 6 Des 2026 */
(function () {
  if (window.__htjShell) return;
  window.__htjShell = 1;
  var NONCE = (document.currentScript && document.currentScript.nonce) || '';
  var KEYS = ['portal_tema', 'gdtema', 'hexa_tema', 'tema'];
  var P = location.pathname;
  function g(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function ok(v) { return v === 'gelap' || v === 'terang'; }
  function wib() { return Number(new Intl.DateTimeFormat('en-GB', { hour: '2-digit', hour12: false, timeZone: 'Asia/Jakarta' }).format(new Date())) % 24; }
  var raw = Storage.prototype.setItem;

  /* ================= Tema: Otomatis (Gelap 18.00-07.00), Terang, Gelap ================= */
  function htjAuto() { return (wib() >= 18 || wib() < 7) ? 'gelap' : 'terang'; }
  var MD = g('htj_tema_mode'); if (MD !== 'gelap' && MD !== 'terang') MD = 'otomatis';
  var M = MD === 'otomatis' ? htjAuto() : MD;
  function terap(v) {
    var d = document.documentElement, gl = v === 'gelap';
    d.classList.toggle('dark', gl); d.classList.toggle('terang', !gl);
    d.setAttribute('data-tema', v);
    var mt = document.querySelector('meta[name=theme-color]'); if (mt) mt.setAttribute('content', gl ? '#06142B' : '#F2F5FA');
    if (window.htjBarTema) window.htjBarTema();
  }
  function tulis(v) {
    M = v;
    try { raw.call(localStorage, 'htj_tema', v); KEYS.forEach(function (k) { raw.call(localStorage, k, v); }); } catch (e) {}
  }
  function aturMode(md) { MD = md; try { raw.call(localStorage, 'htj_tema_mode', MD); } catch (e) {} var v = MD === 'otomatis' ? htjAuto() : MD; tulis(v); terap(v); }
  function htjGanti() { aturMode(MD === 'otomatis' ? 'terang' : MD === 'terang' ? 'gelap' : 'otomatis'); }
  window.htjTema = { mode: function () { return MD; }, atur: aturMode, ganti: htjGanti };
  setInterval(function () { if (MD === 'otomatis') { var a = htjAuto(); if (a !== M) { tulis(a); terap(a); } } }, 30000);
  tulis(M); terap(M);
  /* Modul Yang Mengatur Tema Sendiri (Mis. Berdasarkan Jam) Selalu Diselaraskan Dengan Pilihan Tema Bersama */
  window.PAKSA_TEMA = M === 'gelap' ? 'dark' : 'light';
  new MutationObserver(function () {
    var d = document.documentElement, gl = M === 'gelap';
    window.PAKSA_TEMA = gl ? 'dark' : 'light';
    if (d.classList.contains('dark') !== gl) d.classList.toggle('dark', gl);
    if (d.classList.contains('terang') === gl) d.classList.toggle('terang', !gl);
  }).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
  Storage.prototype.setItem = function (k, v) {
    if (this === window.localStorage && KEYS.indexOf(k) >= 0 && ok(v)) { aturMode(v); return; }
    return raw.apply(this, arguments);
  };
  window.addEventListener('storage', function (e) {
    if (e.key === 'htj_tema_mode') { MD = e.newValue === 'gelap' || e.newValue === 'terang' ? e.newValue : 'otomatis'; }
    if (e.key === 'htj_tema' && ok(e.newValue)) { M = e.newValue; terap(M); }
  });

  function gaya(css) { var s = document.createElement('style'); if (NONCE) s.setAttribute('nonce', NONCE); s.textContent = css; (document.head || document.documentElement).appendChild(s); }

  /* ================= Penyesuaian Warna Per Modul ================= */
  if (P.indexOf('/admin') === 0) {
    gaya('html[data-tema="terang"]{--bg:#F2F5FA;--panel:#FFFFFF;--line:#E1E7F0;--text:#0B1B33;--muted:#5B6B82}' +
      'html[data-tema="gelap"]{--bg:#06142B;--panel:#0D2142;--panel-2:#10284F;--line:#1B355C;--text:#EAF1FF;--muted:#8FA6C8}');
  }
  if (P.indexOf('/siaran') === 0) {
    gaya('html.terang{--card:#FFFFFF;--line:#E1E7F0;--txt:#0B1B33;--mut:#5B6B82;background:#F2F5FA}' +
      'html.terang body{background:#F2F5FA;color:#0B1B33}' +
      'html.terang .card{box-shadow:0 6px 24px rgba(0,41,87,.08)}');
  }
  gaya('html.dark .hxMuat{background:rgba(6,20,43,.95)!important}' +
    'html.dark .hxMuat .p1,html.dark .hxMuat .p3{fill:#CFE3FF}' +
    'html.dark .hxMuat .t,html.dark .hxMuat #hxMuatT{color:#EAF1FF!important}' +
    'html.dark .hxMuat .bar{background:rgba(255,255,255,.14)!important}');

  /* ================= Semua Teks Proses Menjadi "Loading" ================= */
  var RE = /^\s*(Sedang\s+|Lagi\s+)?(Menyiapkan|Nyiapin|Nyiapkan|Memuat|Memeriksa|Membuka|Mengambil|Menghubungkan|Menyambungkan|Memproses|Diproses|Menyusun|Menghitung|Mencari|Menyinkronkan|Menunggu(?=\s+(?:Data|Server|Jawaban|Respons|Koneksi)))\b[^\n]{0,50}$/i;
  function cek(n) {
    if (n.nodeType === 3) {
      var p = n.parentNode; if (!p || /^(SCRIPT|STYLE|TEXTAREA|INPUT|BUTTON|A|LABEL|OPTION|SELECT)$/.test(p.nodeName)) return;
      if (p.closest && p.closest('#htjBar,#htjPn')) return;
      if (n.nodeValue.length < 70 && RE.test(n.nodeValue)) n.nodeValue = 'Loading';
    } else if (n.nodeType === 1 && !/^(SCRIPT|STYLE|TEXTAREA|INPUT)$/.test(n.nodeName)) {
      var w = document.createTreeWalker(n, NodeFilter.SHOW_TEXT, null), t, c = 0;
      while ((t = w.nextNode()) && c++ < 400) cek(t);
    }
  }
  var antri = [], jadwal = false;
  function proses() { jadwal = false; var a = antri; antri = []; a.forEach(cek); }
  new MutationObserver(function (ms) {
    ms.forEach(function (m) {
      if (m.type === 'characterData') antri.push(m.target);
      else Array.prototype.forEach.call(m.addedNodes, function (x) { antri.push(x); });
    });
    if (!jadwal) { jadwal = true; setTimeout(proses, 40); }
  }).observe(document.documentElement, { childList: true, subtree: true, characterData: true });
  function satu() {
    Array.prototype.forEach.call(document.querySelectorAll('[data-htj-satu]'), function (e) { if (e.textContent.trim() !== 'Loading') { e.style.removeProperty('display'); e.removeAttribute('data-htj-satu'); } });
    Array.prototype.forEach.call(document.querySelectorAll('div,span,p,small,h1,h2,h3'), function (e) {
      if (e.children.length || e.textContent.trim() !== 'Loading' || e.hasAttribute('data-htj-satu')) return;
      var s = e.previousElementSibling;
      if (s && !s.children.length && s.textContent.trim() === 'Loading' && s.style.display !== 'none') { e.setAttribute('data-htj-satu', '1'); e.style.setProperty('display', 'none', 'important'); }
    });
  }
  setInterval(satu, 250);

  /* ================= Animasi Loading ================= */
  gaya('.htjM{position:fixed;inset:0;z-index:2147483000;display:flex;align-items:center;justify-content:center;background:rgba(245,247,251,.94);-webkit-backdrop-filter:blur(14px);backdrop-filter:blur(14px)}' +
    'html.dark .htjM{background:rgba(6,20,43,.95)}' +
    '.htjM .in{text-align:center;padding:24px}' +
    '.htjM svg{width:78px;height:88px;display:block;margin:0 auto 22px;animation:htjN 1.8s ease-in-out infinite}' +
    '.htjM polygon{opacity:0;animation:htjS 1.8s ease-in-out infinite}' +
    '.htjM .p2{animation-delay:.18s}.htjM .p3{animation-delay:.36s}.htjM .p4{animation-delay:.54s}' +
    'html.dark .htjM .p1,html.dark .htjM .p3{fill:#CFE3FF}' +
    '@keyframes htjS{0%{opacity:0;transform:translateY(5px)}22%,72%{opacity:1;transform:none}92%,100%{opacity:0;transform:translateY(-3px)}}' +
    '@keyframes htjN{0%,100%{transform:scale(.96)}50%{transform:scale(1.03)}}' +
    '.htjM .t{font:700 21px -apple-system,BlinkMacSystemFont,"SF Pro Text",Inter,Arial,sans-serif;letter-spacing:-.01em;color:#002957}' +
    'html.dark .htjM .t{color:#EAF1FF}' +
    '.htjM .bar{width:180px;height:4px;border-radius:4px;background:rgba(0,41,87,.12);margin:18px auto 0;overflow:hidden}' +
    'html.dark .htjM .bar{background:rgba(255,255,255,.14)}' +
    '.htjM .bar i{display:block;width:40%;height:100%;border-radius:4px;background:linear-gradient(90deg,#0665CF,#4C9BFF);animation:htjG 1.3s ease-in-out infinite}' +
    '@keyframes htjG{0%{transform:translateX(-110%)}100%{transform:translateX(260%)}}');
  var IKON = '<svg viewBox="0 8 46 52"><polygon class="p1" fill="#002957" points="20,9 1,20.5 1,48.5 20,59.5 20,53.5 6.5,45.5 6.5,23.5 15,18.5 15,43.5 20,46.5 20,36 31,36 31,30 20,30"/><polygon class="p2" fill="#0665CF" points="25,9 31,12.5 31,18 25,15"/><polygon class="p3" fill="#002957" points="25,15 31,18 31,25 25,25"/><polygon class="p4" fill="#0665CF" points="36,15.5 45,20.5 45,48.5 25.5,59.5 25,59.2 25,36 31,36 31,50.5 39.5,45.5 39.5,23.5 36,21.5"/></svg>';
  window.htjMuat = function (awal) {
    if (document.getElementById('htjM')) return;
    var d = document.createElement('div'); d.id = 'htjM'; d.className = 'htjM';
    d.innerHTML = '<div class="in">' + IKON + '<div class="t">Loading</div><div class="bar"><i></i></div></div>';
    (document.body || document.documentElement).appendChild(d);
    if (!awal) { try { sessionStorage.setItem('htj_nav', String(Date.now())); } catch (e) {} }
  };
  window.addEventListener('pageshow', function (e) { if (e.persisted) { var d = document.getElementById('htjM'); if (d) d.remove(); } });
  var NAV = 0; try { NAV = Number(sessionStorage.getItem('htj_nav') || 0); } catch (e) {}
  if (NAV && Date.now() - NAV < 20000) {
    window.htjMuat(true);
    var t0 = Date.now();
    var iv = setInterval(function () {
      var tampak = false;
      Array.prototype.forEach.call(document.querySelectorAll(window.htjMuatBawaan || '.hxMuat:not(.off)'), function (e) { if (!tampak && window.htjAktifMuat && window.htjAktifMuat(e)) tampak = true; });
      if ((document.readyState === 'complete' && !tampak && Date.now() - t0 > 900) || Date.now() - t0 > 15000) {
        clearInterval(iv); try { sessionStorage.removeItem('htj_nav'); } catch (e) {}
        var d = document.getElementById('htjM'); if (d) d.remove();
      }
    }, 300);
  }

  /* ================= Loading Seragam: Layar Muat Bawaan Modul Diganti Animasi Bersama ================= */
  var MUAT_BAWAAN = '.hxload,#vPrep,#vLoading,#vLoad,#ldOv,.ldov,#muat,.hxMuat,#hxMuat,.layar-muat,#loading.loading,.loader,.loading-layar';
  gaya('body ' + MUAT_BAWAAN.split(',').join(',body ') + '{opacity:0!important;pointer-events:none!important;transition:none!important}');
  var MUAT_OTO = false; window.htjMuatBawaan = MUAT_BAWAAN;
  function aktifMuat(e) {
    if (!e.getClientRects().length) return false;
    var k = typeof e.className === 'string' ? e.className : ''; if (/(^|\s)(hidden|hide|off|tersembunyi|selesai|done)(\s|$)/.test(k)) return false;
    var cs = getComputedStyle(e); if (cs.display === 'none' || cs.visibility === 'hidden') return false;
    var r = e.getBoundingClientRect(); return r.width > 40 && r.height > 40;
  }
  window.htjAktifMuat = aktifMuat;
  setInterval(function () {
    if (!document.body) return;
    var ada = false;
    Array.prototype.forEach.call(document.querySelectorAll(MUAT_BAWAAN), function (e) { if (!ada && aktifMuat(e)) ada = true; });
    var m = document.getElementById('htjM');
    if (ada && !m) { MUAT_OTO = true; window.htjMuat(true); }
    else if (!ada && m && MUAT_OTO) { MUAT_OTO = false; m.remove(); }
  }, 120);

  /* ================= Bilah Atas Seragam ================= */
  var TV = P.indexOf('/operasional') === 0;
  if (window.__htjNoBar || TV) return;

  var LOGO = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 8 210 53" role="img" aria-label="PT. Hexa Tunggal Jaya"><polygon fill="#0665CF" points="25,9 31,12.5 31,18 25,15"/><polygon fill="#002957" points="25,15 31,18 31,25 25,25"/><polygon fill="#002957" points="20,9 1,20.5 1,48.5 20,59.5 20,53.5 6.5,45.5 6.5,23.5 15,18.5 15,43.5 20,46.5 20,36 31,36 31,30 20,30"/><polygon fill="#0665CF" points="36,15.5 45,20.5 45,48.5 25.5,59.5 25,59.2 25,36 31,36 31,50.5 39.5,45.5 39.5,23.5 36,21.5"/><rect x="53.6" y="12" width="1" height="44" fill="#002957"/><path fill="#002957" d="M65.0 30.0H67.32V25.60H69.82C72.82 25.60 74.44 23.79 74.44 21.30C74.44 18.82 72.85 17.0 69.85 17.0H65.0ZM67.32 23.68V18.95H69.50C71.28 18.95 72.05 19.91 72.05 21.30C72.05 22.68 71.28 23.68 69.51 23.68Z M76.39 18.96H80.41V30.0H82.74V18.96H86.74V17.0H76.39Z M90.77 30.14C91.56 30.14 92.17 29.53 92.17 28.75C92.17 27.97 91.56 27.36 90.77 27.36C89.98 27.36 89.37 27.97 89.37 28.75C89.37 29.53 89.98 30.14 90.77 30.14Z M100.35 30.0H102.68V24.33H108.73V30.0H111.06V17.0H108.73V22.37H102.68V17.0H100.35Z M114.13 30.0H122.61V28.03H116.46V24.40H122.13V22.47H116.46V18.96H122.58V17.0H114.13Z M124.57 30.0H127.24L129.25 27.08C129.90 26.15 130.17 25.64 130.53 24.96C130.90 25.66 131.17 26.15 131.79 27.08L133.76 30.0H136.50L131.89 23.27L136.16 17.0H133.53L131.92 19.37C131.26 20.36 130.94 21.01 130.56 21.76C130.18 21.01 129.87 20.37 129.22 19.37L127.64 17.0H124.94L129.23 23.35Z M137.86 30.0H140.41L141.47 26.78H146.33L147.44 30.0H150.00L145.35 17.0H142.40ZM142.09 24.90 142.64 23.24C143.00 22.08 143.39 20.62 143.85 18.81C144.33 20.61 144.74 22.05 145.13 23.24L145.69 24.90Z"/><path fill="#002957" d="M65.0 36.96H69.01V48.0H71.34V36.96H75.34V35.0H65.0Z M82.84 48.19C86.01 48.19 88.11 46.27 88.11 43.48V35.0H85.78V43.29C85.78 44.92 84.64 46.10 82.84 46.10C81.04 46.10 79.90 44.92 79.90 43.29V35.0H77.57V43.48C77.57 46.27 79.66 48.19 82.84 48.19Z M90.92 48.0H93.29V41.54C93.29 40.81 93.21 39.44 93.12 37.84C94.00 39.53 94.49 40.46 95.17 41.55L99.22 48.0H101.87V35.0H99.50V41.82C99.50 42.61 99.55 43.93 99.64 45.19C99.07 43.89 98.51 42.90 98.05 42.16L93.55 35.0H90.92Z M110.29 48.17C113.50 48.17 115.81 46.10 115.81 42.76V41.20H110.54V43.03H113.55C113.50 44.90 112.25 46.08 110.30 46.08C108.11 46.08 106.61 44.44 106.61 41.5C106.61 38.55 108.14 36.91 110.25 36.91C111.83 36.91 112.89 37.76 113.31 39.15H115.69C115.29 36.59 113.08 34.82 110.22 34.82C106.82 34.82 104.27 37.32 104.27 41.51C104.27 45.62 106.71 48.17 110.29 48.17Z M123.87 48.17C127.08 48.17 129.39 46.10 129.39 42.76V41.20H124.12V43.03H127.13C127.08 44.90 125.83 46.08 123.88 46.08C121.69 46.08 120.19 44.44 120.19 41.5C120.19 38.55 121.73 36.91 123.83 36.91C125.41 36.91 126.47 37.76 126.89 39.15H129.27C128.87 36.59 126.66 34.82 123.80 34.82C120.40 34.82 117.85 37.32 117.85 41.51C117.85 45.62 120.29 48.17 123.87 48.17Z M130.97 48.0H133.52L134.58 44.78H139.44L140.55 48.0H143.11L138.46 35.0H135.51ZM135.20 42.90 135.75 41.24C136.11 40.08 136.50 38.62 136.96 36.81C137.44 38.61 137.85 40.05 138.24 41.24L138.80 42.90Z M145.04 48.0H153.11V46.03H147.37V35.0H145.04Z M163.61 48.17C166.16 48.17 167.79 46.73 167.79 44.15V35.0H165.47V44.17C165.47 45.54 164.74 46.25 163.61 46.25C162.47 46.25 161.74 45.54 161.74 44.17V43.41H159.41V44.16C159.41 46.73 161.04 48.17 163.61 48.17Z M169.72 48.0H172.27L173.33 44.78H178.19L179.30 48.0H181.85L177.21 35.0H174.26ZM173.95 42.90 174.50 41.24C174.86 40.08 175.25 38.62 175.71 36.81C176.19 38.61 176.60 40.05 176.99 41.24L177.55 42.90Z M187.71 48.0H190.04V42.96L194.79 35.0H192.08L189.81 39.10C189.47 39.72 189.18 40.27 188.89 41.02C188.60 40.29 188.32 39.73 187.96 39.10L185.64 35.0H182.92L187.71 42.96Z M195.86 48.0H198.41L199.47 44.78H204.33L205.44 48.0H207.99L203.35 35.0H200.40ZM200.09 42.90 200.64 41.24C201.00 40.08 201.39 38.62 201.85 36.81C202.33 38.61 202.74 40.05 203.13 41.24L203.69 42.90Z"/></svg>';
  var SK = function (p) { return '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + p + '</svg>'; };
  var IK = {
    pindah: SK('<rect x="3.5" y="3.5" width="7" height="7" rx="1.8"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.8"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.8"/><rect x="13.5" y="13.5" width="7" height="7" rx="1.8"/>'),
    turun: SK('<path d="M6 9l6 6 6-6"/>'),
    beranda: SK('<path d="M3.5 11L12 4l8.5 7"/><path d="M5.5 10v9.5h13V10"/>'),
    keluar: SK('<path d="M14 4h4.5a1.5 1.5 0 0 1 1.5 1.5v13a1.5 1.5 0 0 1-1.5 1.5H14"/><path d="M10 16l4-4-4-4M14 12H4"/>'),
    otomatis: SK('<circle cx="12" cy="12" r="8"/><path d="M12 4v16" /><path d="M12 4a8 8 0 0 1 0 16z" fill="currentColor"/>'),
    terang: SK('<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M4.6 4.6l1.4 1.4M18 18l1.4 1.4M2.5 12h2M19.5 12h2M4.6 19.4L6 18M18 6l1.4-1.4"/>'),
    gelap: SK('<path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/>'),
    penjualan: SK('<path d="M6 7h12l-1 13H7L6 7z"/><path d="M9 7a3 3 0 0 1 6 0"/>'),
    hrga: SK('<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5h6v2M3 12h18M11 12v2h2v-2"/>'),
    logops: SK('<path d="M3 6h11v10H3zM14 10h4l3 3v3h-7"/><circle cx="7" cy="17.5" r="1.8"/><circle cx="17" cy="17.5" r="1.8"/>'),
    tukarfaktur: SK('<path d="M6 3h12v18l-3-2-3 2-3-2-3 2V3z"/><path d="M9 8h6M9 12h6M9 16h3"/>'),
    hati: SK('<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>'),
    marketing: SK('<path d="M3 10v4l2 .5V18h3v-2.8L18 18V6L3 10z"/><path d="M21 10v4"/>'),
    gudang: SK('<path d="M3 9l9-5 9 5v11H3z"/><path d="M7 20v-7h10v7"/><path d="M7 16.5h10"/>'),
    operasional: SK('<rect x="3" y="5" width="18" height="12" rx="2"/><path d="M8 21h8M12 17v4"/>'),
    siaran: SK('<path d="M4 10v4h3l6 4V6L7 10H4z"/><path d="M16.5 9a4 4 0 0 1 0 6M19 6.5a7.5 7.5 0 0 1 0 11"/>')
  };
  var NAMA_MODUL = { '': 'Beranda', hati: 'Hati', hrga: 'HR & GA', logops: 'Log Operasional', penjualan: 'Penjualan', tukarfaktur: 'Tukar Faktur', marketing: 'Marketing', gudang: 'Gudang', siaran: 'Panel Siaran' };
  function ini() { var p = location.pathname, m = { '/admin': 'hati', '/hrga': 'hrga', '/logops': 'logops', '/penjualan': 'penjualan', '/tukarfaktur': 'tukarfaktur', '/marketing': 'marketing', '/gudang': 'gudang', '/siaran': 'siaran' }; for (var k in m) { if (p === k || p.indexOf(k + '/') === 0) return m[k]; } return ''; }
  var CUR = ini();
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function judul(s) { return String(s || '').replace(/[^\s@]+/g, function (w) { return w.charAt(0).toUpperCase() + w.slice(1).toLowerCase(); }); }

  var F = '-apple-system,BlinkMacSystemFont,"SF Pro Text","SF Pro Display",Inter,"Helvetica Neue",Arial,sans-serif';
  gaya(
    /* Kerangka: bilah selalu terang agar logo tampil dengan warna aslinya di semua tema */
    ':root{--htjH:60px}' +
    '#htjBar{position:sticky;top:0;left:0;right:0;z-index:35;box-sizing:border-box;font-family:' + F + ';color:#0B1B33;background:rgba(255,255,255,.92);-webkit-backdrop-filter:saturate(180%) blur(18px);backdrop-filter:saturate(180%) blur(18px);border-bottom:1px solid #E3E8EF;box-shadow:0 1px 0 rgba(0,41,87,.02),0 6px 20px rgba(0,41,87,.06);padding-top:env(safe-area-inset-top);-webkit-user-select:none;user-select:none;letter-spacing:-.01em}' +
    'html.dark #htjBar{background:rgba(242,246,252,.96);border-bottom-color:#C9D6E8;box-shadow:0 8px 26px rgba(0,0,0,.35)}' +
    '#htjBar *{box-sizing:border-box}' +
    '#htjBar .in{display:grid;grid-template-columns:auto minmax(0,1fr) auto auto;grid-template-areas:"lg md jm ak";align-items:center;column-gap:16px;height:60px;max-width:1320px;margin:0 auto;padding:0 max(20px,env(safe-area-inset-right)) 0 max(20px,env(safe-area-inset-left))}' +
    '#htjBar .lg{grid-area:lg;display:flex;align-items:center;border:0;background:none;padding:0;margin:0;cursor:pointer;height:100%}' +
    '#htjBar .lg svg{display:block;height:34px;width:auto}' +
    '#htjBar .md{grid-area:md;display:flex;align-items:center;gap:12px;min-width:0}' +
    '#htjBar .md .gr{width:1px;height:28px;background:#D5DEEA;flex:none}' +
    '#htjBar .md b{font-size:17px;font-weight:700;color:#002957;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
    '#htjBar .jm{grid-area:jm;display:flex;flex-direction:column;align-items:flex-end;line-height:1.15;white-space:nowrap;font-variant-numeric:tabular-nums}' +
    '#htjBar .jm .h{font-size:12px;font-weight:600;color:#5B6B82}' +
    '#htjBar .jm .w{font-size:15px;font-weight:800;color:#002957}' +
    '#htjBar .ak{grid-area:ak;display:flex;align-items:center;gap:8px}' +
    '#htjBar button.t{display:inline-flex;align-items:center;justify-content:center;gap:8px;height:40px;padding:0 14px;border-radius:12px;border:1px solid #D5DEEA;background:#FFFFFF;color:#002957;font:700 14px ' + F + ';cursor:pointer;white-space:nowrap;transition:background .15s,border-color .15s}' +
    '#htjBar button.t:hover{background:#F1F6FD;border-color:#B9CCE6}' +
    '#htjBar button.t:focus-visible,#htjBar .lg:focus-visible{outline:3px solid rgba(6,101,207,.35);outline-offset:2px}' +
    '#htjBar button.pm{background:#0665CF;border-color:#0665CF;color:#fff}' +
    '#htjBar button.pm:hover{background:#0557B3;border-color:#0557B3}' +
    '#htjBar .av{width:28px;height:28px;border-radius:50%;background:linear-gradient(135deg,#0665CF,#002957);color:#fff;display:inline-flex;align-items:center;justify-content:center;font-size:13px;font-weight:800;flex:none}' +
    '#htjBar .us{display:flex;flex-direction:column;align-items:flex-start;line-height:1.1;max-width:160px}' +
    '#htjBar .us b{font-size:13.5px;max-width:160px;overflow:hidden;text-overflow:ellipsis}' +
    '#htjBar .us small{font-size:11px;font-weight:700;color:#5B6B82;letter-spacing:.02em}' +
    '#htjBar button.uk{padding:0 8px 0 6px}' +
    '#htjBar button.uk svg{color:#5B6B82}' +
    /* Panel (Pindah Modul / Akun) */
    '#htjPn{position:fixed;z-index:2147482600;box-sizing:border-box;width:300px;max-width:calc(100vw - 20px);max-height:calc(100dvh - var(--htjH) - 24px);overflow:auto;border-radius:18px;background:#FFFFFF;color:#0B1B33;border:1px solid #E1E7F0;box-shadow:0 18px 50px rgba(0,41,87,.24);padding:8px;font:600 15px ' + F + ';letter-spacing:-.01em;animation:htjMasuk .14s ease-out}' +
    '@keyframes htjMasuk{from{opacity:0;transform:translateY(-4px)}to{opacity:1;transform:none}}' +
    'html.dark #htjPn{background:#0D2142;color:#EAF1FF;border-color:#1E3D69;box-shadow:0 18px 50px rgba(0,0,0,.55)}' +
    '#htjPn *{box-sizing:border-box}' +
    '#htjPn .h{padding:10px 12px 6px;font-size:11px;font-weight:800;letter-spacing:.08em;text-transform:uppercase;color:#5B6B82}' +
    'html.dark #htjPn .h{color:#8FA6C8}' +
    '#htjPn .ls{display:grid;grid-template-columns:1fr;gap:2px}' +
    '#htjPn.lebar{width:460px}#htjPn.lebar .ls{grid-template-columns:1fr 1fr}' +
    '#htjPn a,#htjPn button.i{display:flex;align-items:center;gap:12px;width:100%;text-align:left;text-decoration:none;color:inherit;background:none;border:0;font:inherit;padding:10px 12px;border-radius:12px;cursor:pointer;min-height:44px}' +
    '#htjPn a .ic,#htjPn button.i .ic{width:32px;height:32px;border-radius:10px;background:#E6EEF9;color:#0665CF;display:inline-flex;align-items:center;justify-content:center;flex:none}' +
    'html.dark #htjPn a .ic,html.dark #htjPn button.i .ic{background:#12305A;color:#7DB8FF}' +
    '#htjPn a:hover,#htjPn button.i:hover{background:#F1F6FD}html.dark #htjPn a:hover,html.dark #htjPn button.i:hover{background:#12305A}' +
    '#htjPn hr{border:0;border-top:1px solid #E1E7F0;margin:6px 4px}html.dark #htjPn hr{border-top-color:#1B355C}' +
    '#htjPn .pr{display:flex;align-items:center;gap:12px;padding:12px}' +
    '#htjPn .pr .av{width:44px;height:44px;border-radius:50%;background:linear-gradient(135deg,#0665CF,#002957);color:#fff;display:flex;align-items:center;justify-content:center;font-size:18px;font-weight:800;flex:none}' +
    '#htjPn .pr b{display:block;font-size:16px}#htjPn .pr span{display:block;font-size:12.5px;color:#5B6B82;font-weight:600;overflow-wrap:anywhere}html.dark #htjPn .pr span{color:#8FA6C8}' +
    '#htjPn .pr .rl{display:inline-block;margin-top:4px;font-size:11px;font-weight:800;letter-spacing:.06em;text-transform:uppercase;color:#0665CF;background:#E6EEF9;border-radius:99px;padding:3px 9px}html.dark #htjPn .pr .rl{background:#12305A;color:#7DB8FF}' +
    '#htjPn .sg{display:grid;grid-template-columns:repeat(3,1fr);gap:4px;margin:2px 8px 8px;padding:4px;border-radius:12px;background:#EEF2F8}html.dark #htjPn .sg{background:#0A1C39}' +
    '#htjPn .sg button{display:flex;flex-direction:column;align-items:center;gap:3px;border:0;background:none;color:inherit;font:700 12px ' + F + ';padding:8px 4px;border-radius:9px;cursor:pointer;min-height:52px}' +
    '#htjPn .sg button.on{background:#FFFFFF;color:#0665CF;box-shadow:0 2px 8px rgba(0,41,87,.12)}html.dark #htjPn .sg button.on{background:#12305A;color:#9CC7FF}' +
    '#htjPn .sg small{display:block;margin:0 12px 8px;font-size:11.5px;color:#5B6B82}' +
    '#htjPn .ko{color:#C0352B}#htjPn .ko .ic{background:#FDECEA!important;color:#C0352B!important}html.dark #htjPn .ko{color:#FF8F87}html.dark #htjPn .ko .ic{background:#3A1A22!important;color:#FF8F87!important}' +
    '#htjPn .ket{padding:2px 12px 8px;font-size:12px;color:#5B6B82}' +
    /* ---------- Tablet Tegak & HP Lebar (600-1023px) ---------- */
    '@media (max-width:1023px){#htjBar .in{column-gap:12px}#htjBar .us{display:none}#htjBar .lg svg{height:30px}#htjBar .md b{font-size:16px}}' +
    /* ---------- HP Tegak (< 600px): Dua Baris ---------- */
    '@media (max-width:599px){' +
    ':root{--htjH:98px}' +
    '#htjBar .in{grid-template-columns:minmax(0,1fr) auto;grid-template-areas:"lg ak" "md jm";height:auto;row-gap:2px;column-gap:10px;padding:8px max(14px,env(safe-area-inset-right)) 8px max(14px,env(safe-area-inset-left))}' +
    '#htjBar .lg{height:44px}#htjBar .lg svg{height:30px}' +
    '#htjBar .md .gr{display:none}#htjBar .md b{font-size:15.5px}' +
    '#htjBar .jm{flex-direction:row;align-items:baseline;gap:6px}#htjBar .jm .h{font-size:12px}#htjBar .jm .w{font-size:13.5px}' +
    '#htjBar button.t{height:40px;min-width:40px;padding:0 11px}#htjBar button.pm span{display:none}#htjBar button.pm{width:44px;padding:0}' +
    '}' +
    /* ---------- Layar Sangat Sempit (Fold Tertutup, < 360px) ---------- */
    '@media (max-width:359px){#htjBar .lg svg{height:26px}#htjBar .jm .h{display:none}#htjBar button.t{height:38px;min-width:38px}#htjBar button.pm{width:40px}#htjBar .ak{gap:6px}#htjBar button.uk svg{display:none}#htjBar button.uk{padding:0 5px}}' +
    /* ---------- HP Mendatar (Tinggi Layar Pendek): Satu Baris Ringkas ---------- */
    '@media (orientation:landscape) and (max-height:520px){' +
    ':root{--htjH:52px}' +
    '#htjBar .in{grid-template-columns:auto minmax(0,1fr) auto auto;grid-template-areas:"lg md jm ak";height:52px;padding:0 max(16px,env(safe-area-inset-right)) 0 max(16px,env(safe-area-inset-left));row-gap:0;column-gap:12px}' +
    '#htjBar .lg{height:52px}#htjBar .lg svg{height:28px}#htjBar .md .gr{display:block;height:22px}#htjBar .md b{font-size:15px}' +
    '#htjBar .jm{flex-direction:row;align-items:baseline;gap:6px}#htjBar .jm .h{font-size:12px}#htjBar .jm .w{font-size:14px}' +
    '#htjBar button.t{height:36px;min-width:36px;padding:0 10px}#htjBar button.pm span{display:none}#htjBar button.pm{width:40px;padding:0}#htjBar .us{display:none}' +
    '}' +
    /* ---------- Layar Ganda (Surface Duo, Lipat Terbuka Melebar) ---------- */
    '@media (horizontal-viewport-segments:2){#htjBar .in{max-width:none;grid-template-columns:minmax(0,calc(env(viewport-segment-width 0 0) - 40px)) auto auto;grid-template-areas:"lg jm ak";column-gap:calc(env(viewport-segment-left 1 0) - env(viewport-segment-right 0 0) + 16px)}#htjBar .md{display:none}}' +
    /* ---------- Panel Di HP: Lembar Bawah ---------- */
    '@media (max-width:599px){#htjPn{left:8px!important;right:8px!important;width:auto!important;top:auto!important;bottom:calc(8px + env(safe-area-inset-bottom));max-height:78dvh;border-radius:22px;padding:10px}#htjPn.lebar .ls{grid-template-columns:1fr 1fr}#htjPn::before{content:"";display:block;width:40px;height:5px;border-radius:3px;background:#D5DEEA;margin:2px auto 6px}html.dark #htjPn::before{background:#1E3D69}}' +
    '#htjTutup{position:fixed;inset:0;z-index:2147482590;background:rgba(6,20,43,.28)}@media (min-width:600px){#htjTutup{background:transparent}}'
  );

  /* ---------- Sembunyikan Kontrol Ganda Bawaan Tiap Modul (Logo, Tema, Keluar, Pindah Modul, Nama) ---------- */
  var SEMBUNYI = {
    '': '#vApp>.bar,#vAdm>.bar>svg,#vAdm>.bar>.sp,#bTema,#bKeluar,.jamBox.jamPutih',
    logops: 'header.top,.greet-top,#btnKeluar,#btnTheme,.top .who,#hxPindah',
    hrga: '.brandbar',
    penjualan: '.brandbar',
    tukarfaktur: '.brandbar,.brand,.brandlogo',
    gudang: '.atas .merek,.atas #bTema,.atas #bPindah,.atas #bKeluar',
    marketing: '.atas,#bTema,#bPindah,#bKeluar',
    siaran: 'body>.wrap>header',
    hati: '#m-accurate,#m-wa,#m-password,#m-akun,#m-marketing,#m-gudang,#m-tema,#m-keluar,#htjTop,#htjTemaH,#htjKeluar,#htjLogoH,header.kepala .logo-hati'
  };
  gaya((SEMBUNYI[CUR] ? SEMBUNYI[CUR] + '{display:none!important}' : '') +
    '#htjB,#htjT,#htjK,#htjU,#hxPindah{display:none!important}' +
    (CUR === 'hati' ? '.app{height:calc(100dvh - var(--htjH))!important}' : '') +
    (CUR === 'gudang' ? '.atas{padding-top:0!important}.atas:not(:has(#bNama:not(.hide))){display:none!important}' : '') +
    (CUR === 'logops' ? '.dategrp{top:calc(var(--htjH) + 0px)!important}' : ''));

  /* ---------- Elemen Lengket Bawaan Modul Diturunkan Di Bawah Bilah ---------- */
  function turunkan() {
    var h = (document.getElementById('htjBar') || {}).offsetHeight || 0;
    document.documentElement.style.setProperty('--htjH', h + 'px');
    if (!h) return;
    Array.prototype.forEach.call(document.querySelectorAll('header,nav,.atas,.topbar,.kepala,.tabs,.po-top,.topwrap,.bar,.filters,.dategrp,[class*="sticky"]'), function (e) {
      if (e.closest('#htjBar,#htjPn,#htjM') || e.hasAttribute('data-htj-top')) return;
      var cs = getComputedStyle(e); if (cs.position !== 'sticky') return;
      var t = parseFloat(cs.top); if (isNaN(t) || t > 90) return;
      if (e.closest('table')) return;
      e.setAttribute('data-htj-top', String(t));
      e.style.setProperty('top', 'calc(var(--htjH) + ' + t + 'px)', 'important');
    });
  }

  /* ---------- Jam & Tanggal (WIB) ---------- */
  var HARI = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'], HRS = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
  var BLN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'], BLS = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
  var FMT = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Jakarta', weekday: 'short', day: 'numeric', month: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false });
  function detak() {
    var bar = document.getElementById('htjBar'); if (!bar) return;
    var o = {}; FMT.formatToParts(new Date()).forEach(function (x) { o[x.type] = x.value; });
    var hi = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(o.weekday), bl = Number(o.month) - 1;
    var w = (o.hour === '24' ? '00' : o.hour) + ':' + o.minute + ':' + o.second + ' WIB';
    var lebar = window.innerWidth, sempit = lebar < 600 || (window.innerHeight <= 520 && lebar > window.innerHeight);
    var h = sempit ? HRS[hi] + ', ' + o.day + ' ' + BLS[bl] + ' ' + o.year : HARI[hi] + ', ' + o.day + ' ' + BLN[bl] + ' ' + o.year;
    if (lebar < 600 && lebar >= 360) h = HRS[hi] + ', ' + o.day + ' ' + BLS[bl];
    var a = bar.querySelector('.jm .h'), b = bar.querySelector('.jm .w');
    if (a.textContent !== h) a.textContent = h;
    if (b.textContent !== w) b.textContent = w;
  }

  /* ---------- Data Akun ---------- */
  var AK = null;
  function muatAkun(cb) {
    fetch('/api/sesi', { credentials: 'same-origin', cache: 'no-store' }).then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; }).then(function (d) {
      AK = d && d.nama ? d : null; cb && cb();
    });
  }

  /* ---------- Bangun Bilah ---------- */
  function bangun() {
    var bar = document.getElementById('htjBar');
    if (!AK) { if (bar) bar.remove(); document.documentElement.style.setProperty('--htjH', '0px'); document.documentElement.classList.remove('htj-ada-bar'); return; }
    var nm = judul(String(AK.nama).split(/[\s@]/)[0]), peran = AK.peran === 'ADMIN' ? 'Pemilik' : 'Staf';
    if (!bar) {
      bar = document.createElement('div'); bar.id = 'htjBar'; bar.setAttribute('role', 'banner');
      bar.innerHTML = '<div class="in">' +
        '<button class="lg" type="button" aria-label="Muat Ulang Halaman" title="Muat Ulang">' + LOGO + '</button>' +
        '<div class="md"><span class="gr"></span><b></b></div>' +
        '<div class="jm" aria-live="off"><span class="h"></span><span class="w"></span></div>' +
        '<div class="ak"><button class="t pm" type="button" aria-haspopup="true" aria-label="Pindah Modul" title="Pindah Modul">' + IK.pindah + '<span>Pindah Modul</span></button>' +
        '<button class="t uk" type="button" aria-haspopup="true"><span class="av"></span><span class="us"><b></b><small></small></span>' + IK.turun + '</button></div>' +
        '</div>';
      document.body.insertBefore(bar, document.body.firstChild);
      bar.querySelector('.lg').onclick = function () { window.htjMuat && window.htjMuat(); location.reload(); };
      bar.querySelector('.pm').onclick = function (e) { e.stopPropagation(); panel('pm', this); };
      bar.querySelector('.uk').onclick = function (e) { e.stopPropagation(); panel('uk', this); };
      document.documentElement.classList.add('htj-ada-bar');
    }
    bar.querySelector('.md b').textContent = NAMA_MODUL[CUR] || 'Hexa Tunggal Jaya';
    bar.querySelector('.av').textContent = nm.charAt(0) || '?';
    bar.querySelector('.us b').textContent = nm;
    bar.querySelector('.us small').textContent = peran;
    bar.querySelector('.uk').setAttribute('aria-label', 'Akun ' + nm + ' (' + peran + ')');
    bar.querySelector('.uk').title = AK.nama + ' · ' + peran;
    detak(); turunkan();
  }
  window.htjSegar = function () { muatAkun(bangun); };

  /* ---------- Panel ---------- */
  var PN = null, JENIS = '';
  function tutup() { var a = document.getElementById('htjPn'), b = document.getElementById('htjTutup'); if (a) a.remove(); if (b) b.remove(); PN = null; JENIS = ''; }
  function letak(btn) {
    if (!PN) return;
    if (window.innerWidth < 600) { PN.style.left = PN.style.top = ''; return; }
    var r = btn.getBoundingClientRect(), w = PN.offsetWidth;
    PN.style.left = Math.max(10, Math.min(window.innerWidth - w - 10, r.right - w)) + 'px';
    PN.style.top = (r.bottom + 10) + 'px';
  }
  function isiAkun() {
    var nm = AK ? judul(AK.nama) : '', md = MD;
    var h = '<div class="pr"><span class="av">' + esc(nm.charAt(0)) + '</span><div><b>' + esc(nm) + '</b><span>' + esc(AK ? AK.email : '') + '</span><span class="rl">' + (AK && AK.peran === 'ADMIN' ? 'Pemilik' : 'Staf') + '</span></div></div><hr>' +
      '<div class="h">Tema Tampilan</div><div class="sg" role="radiogroup">' +
      ['otomatis', 'terang', 'gelap'].map(function (k) { return '<button type="button" role="radio" aria-checked="' + (md === k) + '" data-tm="' + k + '" class="' + (md === k ? 'on' : '') + '">' + IK[k] + (k === 'otomatis' ? 'Otomatis' : k === 'terang' ? 'Terang' : 'Gelap') + '</button>'; }).join('') + '</div>' +
      '<div class="ket">Otomatis: Gelap Pukul 18.00–07.00 WIB, Terang Di Luar Jam Itu.</div><hr>' +
      (CUR ? '<a href="/"><span class="ic">' + IK.beranda + '</span>Beranda</a>' : '') +
      '<button type="button" class="i ko" data-keluar="1"><span class="ic">' + IK.keluar + '</span>Keluar</button>';
    return h;
  }
  function isiModul() {
    var URUT = ['penjualan', 'hrga', 'logops', 'tukarfaktur', 'hati', 'marketing', 'gudang', 'operasional', 'siaran'];
    var l = ((AK && AK.modul) || []).slice().sort(function (x, y) { var a = URUT.indexOf(x.id), b = URUT.indexOf(y.id); return (a < 0 ? 99 : a) - (b < 0 ? 99 : b); });
    var h = '<div class="h">Pindah Modul</div><div class="ls">';
    if (CUR) h += '<a href="/"><span class="ic">' + IK.beranda + '</span>Beranda</a>';
    l.forEach(function (m) { if (m.id !== CUR) h += '<a href="/buka/' + encodeURIComponent(m.id) + '"><span class="ic">' + (IK[m.id] || IK.pindah) + '</span>' + esc(m.nama) + '</a>'; });
    return h + '</div>';
  }
  function panel(jenis, btn) {
    if (PN && JENIS === jenis) { tutup(); return; }
    tutup();
    var tt = document.createElement('div'); tt.id = 'htjTutup'; tt.onclick = tutup; document.body.appendChild(tt);
    PN = document.createElement('div'); PN.id = 'htjPn'; JENIS = jenis; PN.setAttribute('role', 'dialog');
    PN.setAttribute('aria-label', jenis === 'pm' ? 'Pindah Modul' : 'Akun');
    var n = ((AK && AK.modul) || []).length;
    if (jenis === 'pm' && n > 5 && window.innerWidth >= 900) PN.className = 'lebar';
    PN.innerHTML = jenis === 'pm' ? isiModul() : isiAkun();
    document.body.appendChild(PN);
    letak(btn);
    PN.addEventListener('click', function (e) {
      var a = e.target.closest && e.target.closest('a'); if (a) { window.htjMuat && window.htjMuat(); return; }
      var tm = e.target.closest && e.target.closest('[data-tm]');
      if (tm) { aturMode(tm.getAttribute('data-tm')); PN.innerHTML = isiAkun(); return; }
      if (e.target.closest && e.target.closest('[data-keluar]')) {
        window.htjMuat && window.htjMuat();
        fetch('/api/keluar', { method: 'POST', credentials: 'same-origin' }).catch(function () {}).then(function () { location.href = '/'; });
      }
    });
  }
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') tutup(); });
  window.addEventListener('resize', function () { tutup(); detak(); turunkan(); });

  /* ---------- Mulai ---------- */
  function mulai() {
    muatAkun(bangun);
    setInterval(detak, 1000);
    setInterval(turunkan, 1200);
    document.addEventListener('visibilitychange', function () { if (!document.hidden) muatAkun(bangun); });
  }
  if (document.body) mulai(); else document.addEventListener('DOMContentLoaded', mulai);

  /* ================= Hati (/admin): Kata "Bot/AI" Diganti, Dialog Rapi ================= */
  if (CUR === 'hati') {
    var SUB = !/^\/admin\/?$/.test(location.pathname);
    gaya('dialog.htjD{position:fixed!important;top:calc(var(--htjH) + 12px);left:50%;right:auto;bottom:auto;transform:translateX(-50%);margin:0!important;z-index:40;width:min(680px,100% - 32px)!important;max-height:calc(100dvh - var(--htjH) - 28px);border-top:4px solid var(--biru)!important;box-shadow:0 24px 70px rgba(0,41,87,.30)!important}' +
      'html[data-tema="gelap"] dialog.htjD{box-shadow:0 24px 70px rgba(0,0,0,.6)!important}' +
      (SUB ? 'html.dark{--bg:#06142B;--kartu:#0D2142;--teks:#EAF1FF;--redup:#9FB3D1;--garis:#1B355C;color-scheme:dark}html.terang{--bg:#F5F7FA;--kartu:#FFFFFF;--teks:#0B1B2E;--redup:#5F6B7A;--garis:#E3E8EF;color-scheme:light}.wadah{max-width:1040px!important;padding-top:24px!important}.grid{grid-template-columns:repeat(auto-fill,minmax(260px,1fr))!important}.grid>*,.dua>*,.rk>*{min-width:0}input,select,textarea{max-width:100%;min-width:0}html.dark input,html.dark select,html.dark textarea{background:#0A1C39;color:#EAF1FF;border-color:#1E3D69}a[href="/admin"]{display:inline-flex;align-items:center;gap:6px;padding:8px 18px;border-radius:999px;background:#E6F0FD;border:1px solid #C9DDF8;color:#0665CF!important;font-weight:700;font-size:14px;text-decoration:none!important}html.dark a[href="/admin"]{background:#12335E;border-color:#1E4C86;color:#9CC7FF!important}' : ''));
    HTMLDialogElement.prototype.showModal = function () {
      var self = this;
      Array.prototype.forEach.call(document.querySelectorAll('dialog.htjD[open]'), function (o) { if (o !== self) o.close(); });
      this.classList.add('htjD'); this.show();
    };
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') Array.prototype.forEach.call(document.querySelectorAll('dialog.htjD[open]'), function (o) { o.close(); }); });
    var _cf = window.confirm; window.confirm = function (m) { return _cf.call(window, String(m).replace(/\bbot\b/gi, 'Hati')); };
    var sens = function (root) {
      var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null), n, c = 0;
      while ((n = w.nextNode()) && c++ < 800) {
        if (/^(TEXTAREA|INPUT|SCRIPT|STYLE)$/.test(n.parentNode.nodeName)) continue;
        var v = n.nodeValue, x = v.replace(/\bbot\b/gi, 'Hati').replace(/\brobot\b/gi, 'Hati').replace(/\s*\(AI\)/g, '').replace(/\bAI\b\s*/g, '');
        if (x !== v) n.nodeValue = x;
      }
    };
    var NAMA = { 'm-templat': 'Buat Broadcast', 'm-siaran': 'Kontak Broadcast', 'm-profil': 'Rubah Foto Profil Whatsapp' };
    setInterval(function () {
      Array.prototype.forEach.call(document.querySelectorAll('dialog,header,.daftar-menu,h1,h2,h3,label'), sens);
      Array.prototype.forEach.call(document.querySelectorAll('#dialog-libur p'), function (p) { if (/Bot memakai|memakai daftar ini|Hati memakai daftar/i.test(p.textContent) || /Tutup Sabtu, Minggu/.test(p.textContent)) p.remove(); });
      var lg = document.getElementById('layar-login'); if (lg && !lg.classList.contains('tersembunyi')) { location.replace('/'); return; }
      var st = document.querySelector('header.kepala .judul strong'); if (st && st.textContent !== 'Hati') st.textContent = 'Hati';
      Object.keys(NAMA).forEach(function (k) { var e = document.getElementById(k); if (e && e.textContent.trim() !== NAMA[k]) e.textContent = NAMA[k]; });
    }, 400);
  }
})();
