/* =====================================================
   script.js: perilaku tambahan untuk web data diri
   1. Latar berkas cahaya prismatik & bintang bergerak
   2. Tombol ganti tema
   3. Menu aktif saat digulir
   4. Muncul perlahan saat digulir
   5. Penanganan Pengiriman Form Kontak (Formspree + Supabase PostgreSQL)
   6. Navigasi pintar (sembunyi saat scroll ke bawah, muncul saat scroll ke atas)
   ===================================================== */

const akar = document.documentElement;
// Jika pengguna mengaktifkan "kurangi gerakan" di perangkatnya, animasi dimatikan
const kurangiGerak = window.matchMedia('(prefers-reduced-motion: reduce)').matches;


/* ===== 1. Latar Berkas Cahaya Prismatik & Bintang Bergerak ===== */
const kanvas = document.getElementById('bintang');
const ctx = kanvas.getContext('2d');
let lebar = 0;
let tinggi = 0;
let warna = '255, 255, 255';   // diambil dari variabel CSS --bintang
let bintang = [];

// Ambil warna bintang dari CSS, supaya ikut berubah saat tema berganti
function ambilWarna() {
  warna = getComputedStyle(akar).getPropertyValue('--bintang').trim() || '255, 255, 255';
}

// Atur ukuran kanvas dan buat bintang baru (jumlahnya mengikuti luas layar)
function aturKanvas() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);   // supaya tajam di layar HD
  lebar = window.innerWidth;
  tinggi = window.innerHeight;
  kanvas.width = lebar * dpr;
  kanvas.height = tinggi * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  const jumlah = Math.round((lebar * tinggi) / 9000);
  bintang = Array.from({ length: jumlah }, () => ({
    x: Math.random() * lebar,
    y: Math.random() * tinggi,
    r: Math.random() * 1.3 + 0.3,             // ukuran titik
    kecepatan: Math.random() * 0.15 + 0.03,   // kecepatan geser ke kanan
    fase: Math.random() * Math.PI * 2         // supaya kedipnya tidak serempak
  }));
}

// Menggambar berkas cahaya horizontal berkilau (glowing light beam)
// dengan refraksi spektrum atmosferik (oranye, sian, biru, putih)
// melengkung lembut di tengah layar, dan gelombang cahaya prismatik yang bergeser terus-menerus.
function gambarBerkasPrismatik(waktu, gulir) {
  const temaTerang = akar.getAttribute('data-tema') === 'terang';
  const t = kurangiGerak ? 0 : waktu * 0.001;

  // Posisi vertikal tengah layar (disertai efek paralaks lembut saat di-scroll)
  const baseY = tinggi * 0.48 - (gulir * 0.12);

  // Gradien spektrum prismatik bergerak (shifting prismatic light wave)
  const shiftPrisma = (t * 65) % (lebar * 2);
  const gradPrisma = ctx.createLinearGradient(shiftPrisma - lebar, 0, shiftPrisma + lebar, 0);

  if (!temaTerang) {
    gradPrisma.addColorStop(0.00, 'rgba(255, 120, 35, 0.45)');   // Orange
    gradPrisma.addColorStop(0.25, 'rgba(255, 255, 255, 0.70)');  // White Core
    gradPrisma.addColorStop(0.50, 'rgba(0, 240, 255, 0.55)');   // Cyan
    gradPrisma.addColorStop(0.75, 'rgba(45, 110, 255, 0.50)');  // Blue
    gradPrisma.addColorStop(1.00, 'rgba(255, 120, 35, 0.45)');   // Loop back to Orange
  } else {
    gradPrisma.addColorStop(0.00, 'rgba(235, 100, 20, 0.25)');
    gradPrisma.addColorStop(0.25, 'rgba(100, 150, 255, 0.22)');
    gradPrisma.addColorStop(0.50, 'rgba(0, 185, 210, 0.28)');
    gradPrisma.addColorStop(0.75, 'rgba(30, 80, 220, 0.25)');
    gradPrisma.addColorStop(1.00, 'rgba(235, 100, 20, 0.25)');
  }

  ctx.save();
  if (!temaTerang) {
    ctx.globalCompositeOperation = 'screen';
  }

  const step = 14;

  // 1. Gelombang Latar A: Pita aura atmosferik spektrum luas yang bergeser
  ctx.beginPath();
  for (let x = -20; x <= lebar + 20; x += step) {
    const normX = x / lebar;
    const lengkung = Math.sin(normX * Math.PI) * 45; // Melengkung anggun di tengah
    const gel1 = Math.sin(x * 0.0025 + t * 0.9) * 28 + Math.cos(x * 0.0012 - t * 0.6) * 16;
    const y = baseY + lengkung + gel1;
    if (x === -20) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.strokeStyle = gradPrisma;
  ctx.lineWidth = temaTerang ? 45 : 75;
  ctx.stroke();

  // Gelombang Latar B: Gelombang spektrum kedua untuk kedalaman interferensi cahaya
  ctx.beginPath();
  for (let x = -20; x <= lebar + 20; x += step) {
    const normX = x / lebar;
    const lengkung = Math.sin(normX * Math.PI) * 38;
    const gel2 = Math.sin(x * 0.0032 - t * 1.1 + 1.2) * 22 + Math.cos(x * 0.0018 + t * 0.8) * 12;
    const y = baseY + lengkung + gel2 + 8;
    if (x === -20) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.strokeStyle = !temaTerang ? 'rgba(0, 230, 255, 0.25)' : 'rgba(0, 160, 210, 0.16)';
  ctx.lineWidth = temaTerang ? 30 : 50;
  ctx.stroke();

  // 2. Berkas Utama (Glowing Horizontal Light Beam) melengkung melintasi tengah:
  // Lapisan Refraksi Oranye (bagian atas berkas - dispersi panjang gelombang merah/oranye)
  ctx.beginPath();
  for (let x = -20; x <= lebar + 20; x += step) {
    const normX = x / lebar;
    const lengkung = Math.sin(normX * Math.PI) * 42;
    const gelombang = Math.sin(x * 0.0028 + t * 1.3) * 14 + Math.cos(x * 0.0015 - t * 0.7) * 7;
    const y = baseY + lengkung + gelombang - 5;
    if (x === -20) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.strokeStyle = !temaTerang ? 'rgba(255, 125, 40, 0.42)' : 'rgba(235, 95, 20, 0.28)';
  ctx.lineWidth = 18;
  ctx.stroke();

  // Lapisan Refraksi Sian (bagian bawah berkas)
  ctx.beginPath();
  for (let x = -20; x <= lebar + 20; x += step) {
    const normX = x / lebar;
    const lengkung = Math.sin(normX * Math.PI) * 42;
    const gelombang = Math.sin(x * 0.0028 + t * 1.3) * 14 + Math.cos(x * 0.0015 - t * 0.7) * 7;
    const y = baseY + lengkung + gelombang + 5;
    if (x === -20) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.strokeStyle = !temaTerang ? 'rgba(0, 240, 255, 0.48)' : 'rgba(0, 175, 220, 0.30)';
  ctx.lineWidth = 14;
  ctx.stroke();

  // Lapisan Refraksi Biru Elektrik (refraksi luar bawah)
  ctx.beginPath();
  for (let x = -20; x <= lebar + 20; x += step) {
    const normX = x / lebar;
    const lengkung = Math.sin(normX * Math.PI) * 42;
    const gelombang = Math.sin(x * 0.0028 + t * 1.3) * 14 + Math.cos(x * 0.0015 - t * 0.7) * 7;
    const y = baseY + lengkung + gelombang + 10;
    if (x === -20) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.strokeStyle = !temaTerang ? 'rgba(45, 110, 255, 0.38)' : 'rgba(30, 85, 220, 0.22)';
  ctx.lineWidth = 22;
  ctx.stroke();

  // 3. Inti Berkas Putih Bercahaya Terang (Glowing White Core Beam)
  ctx.beginPath();
  for (let x = -20; x <= lebar + 20; x += step) {
    const normX = x / lebar;
    const lengkung = Math.sin(normX * Math.PI) * 42;
    const gelombang = Math.sin(x * 0.0028 + t * 1.3) * 14 + Math.cos(x * 0.0015 - t * 0.7) * 7;
    const y = baseY + lengkung + gelombang;
    if (x === -20) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.shadowColor = !temaTerang ? 'rgba(255, 255, 255, 0.95)' : 'rgba(91, 141, 239, 0.8)';
  ctx.shadowBlur = !temaTerang ? 16 : 8;
  ctx.strokeStyle = !temaTerang ? 'rgba(255, 255, 255, 0.94)' : 'rgba(255, 255, 255, 0.96)';
  ctx.lineWidth = !temaTerang ? 3.5 : 2.5;
  ctx.stroke();

  ctx.restore();
}

// Gambar satu bingkai (cahaya prismatik + bintang), lalu minta browser memanggil lagi
function gambar(waktu) {
  ctx.clearRect(0, 0, lebar, tinggi);
  const gulir = window.scrollY;

  // 1. Gambar berkas cahaya prismatik melengkung & gelombang pergeseran spektrum atmosferik
  gambarBerkasPrismatik(waktu, gulir);

  // 2. Gambar partikel bintang yang melayang
  for (const b of bintang) {
    if (!kurangiGerak) {
      b.x += b.kecepatan;
      if (b.x > lebar + 2) b.x = -2;   // keluar di kanan, masuk lagi dari kiri
    }
    // Bintang bergeser saat digulir (efek kedalaman paralaks)
    const y = (((b.y - gulir * b.r * 0.12) % tinggi) + tinggi) % tinggi;
    const kedip = 0.55 + 0.45 * Math.sin(waktu / 900 + b.fase);

    ctx.beginPath();
    ctx.arc(b.x, y, b.r, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(' + warna + ',' + (kedip * 0.9) + ')';
    ctx.fill();
  }

  if (!kurangiGerak) requestAnimationFrame(gambar);
}

window.addEventListener('resize', () => {
  // Di HP, bilah alamat membuat tinggi berubah saat digulir, jadi abaikan perubahan kecil
  if (window.innerWidth !== lebar || Math.abs(window.innerHeight - tinggi) > 150) {
    aturKanvas();
    if (kurangiGerak) gambar(0);
  }
});


/* ===== 2. Tombol ganti tema ===== */
const tombolTema = document.getElementById('tombol-tema');

function terapkanTema(tema, simpan) {
  akar.setAttribute('data-tema', tema);
  tombolTema.textContent = tema === 'terang' ? '☾' : '☀';
  tombolTema.setAttribute('aria-label', tema === 'terang' ? 'Ganti ke tema gelap' : 'Ganti ke tema terang');
  if (simpan) {
    try { localStorage.setItem('tema', tema); } catch (e) {}   // ingat pilihan di browser
  }
  ambilWarna();
  if (kurangiGerak) gambar(0);
}

tombolTema.addEventListener('click', () => {
  const sekarang = akar.getAttribute('data-tema') === 'terang' ? 'terang' : 'gelap';
  terapkanTema(sekarang === 'terang' ? 'gelap' : 'terang', true);
});


/* ===== 3. Menu aktif saat digulir ===== */
const linkMenu = document.querySelectorAll('.nav li a');
const bagian = document.querySelectorAll('main section[id]');

// Pengamat ini memberi tahu kita saat sebuah bagian melewati garis tengah layar
const pengamatMenu = new IntersectionObserver((daftar) => {
  daftar.forEach((e) => {
    if (e.isIntersecting) {
      linkMenu.forEach((a) => {
        a.classList.toggle('aktif', a.getAttribute('href') === '#' + e.target.id);
      });
    }
  });
}, { rootMargin: '-45% 0px -50% 0px' });

bagian.forEach((b) => pengamatMenu.observe(b));


/* ===== 4. Muncul perlahan saat digulir ===== */
const targetMuncul = document.querySelectorAll(
  'section:not(.hero) h2, .tentang p, .data, .garis-waktu li, .chip-baris, .kartu, .game-showcase, .kontak p, .kontak .email, .sosmed, .tabel-wrapper, .form-kontak'
);

if (!kurangiGerak) {
  // Sembunyikan dulu lewat JavaScript, jadi kalau JS gagal, isi tetap terlihat
  targetMuncul.forEach((el) => el.classList.add('muncul'));

  const pengamatMuncul = new IntersectionObserver((daftar) => {
    daftar.forEach((e) => {
      if (e.isIntersecting) {
        e.target.classList.add('tampil');
        pengamatMuncul.unobserve(e.target);
        // Setelah animasi selesai, lepas kelasnya supaya efek hover kartu tetap jalan
        setTimeout(() => e.target.classList.remove('muncul', 'tampil'), 900);
      }
    });
  }, { threshold: 0.15 });

  targetMuncul.forEach((el) => pengamatMuncul.observe(el));
}


/* ===== Jalankan saat halaman dibuka ===== */
terapkanTema(akar.getAttribute('data-tema') === 'terang' ? 'terang' : 'gelap', false);
aturKanvas();
requestAnimationFrame(gambar);

/* ===== 5. Penanganan Pengiriman Form Kontak (Formspree + Supabase) ===== */
// Isi kredensial project Supabase kamu di sini (Project Settings -> API)
const SUPABASE_URL = 'https://mcqvsuyzccnfmckdgshg.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_m1lt0g7jKEIeSeB8nLH3Fw_-0XMDG0d';
const SUPABASE_TABEL = 'pesan_kontak';

const formKontak = document.querySelector('.form-kontak');
const statusForm = document.getElementById('status-form');
const tombolKirim = document.getElementById('tombol-kirim');

/** Kirim data formulir ke endpoint Formspree. */
async function kirimKeFormspree(form, formData) {
  const respon = await fetch(form.action, {
    method: form.method,
    body: formData,
    headers: { 'Accept': 'application/json' }
  });
  if (!respon.ok) {
    const hasil = await respon.json().catch(() => ({}));
    const pesan = hasil.errors ? hasil.errors.map((err) => err.message).join(', ') : 'Gagal mengirim ke Formspree.';
    throw new Error(pesan);
  }
}

/** Simpan salinan pesan ke tabel PostgreSQL Supabase lewat REST API. */
async function simpanKeSupabase(payload) {
  const baseUrl = SUPABASE_URL.trim().replace(/\/+$/, '');
  const anonKey = SUPABASE_ANON_KEY.trim();
  const headers = {
    'Content-Type': 'application/json',
    'apikey': anonKey,
    'Prefer': 'return=minimal'
  };
  // Legacy anon key berbentuk JWT (eyJ...) perlu Authorization Bearer;
  // publishable key baru (sb_publishable_...) hanya menggunakan header apikey.
  if (!anonKey.startsWith('sb_')) {
    headers['Authorization'] = `Bearer ${anonKey}`;
  }

  const respon = await fetch(`${baseUrl}/rest/v1/${SUPABASE_TABEL}`, {
    method: 'POST',
    headers,
    body: JSON.stringify(payload)
  });
  if (!respon.ok) {
    const detail = await respon.json().catch(() => ({}));
    throw new Error(detail.message || 'Gagal menyimpan ke database Supabase.');
  }
}

if (formKontak) {
  formKontak.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!tombolKirim || !statusForm) return;

    tombolKirim.disabled = true;
    tombolKirim.textContent = 'Mengirim...';
    statusForm.className = 'form-status';
    statusForm.textContent = '';

    const data = new FormData(formKontak);
    const payloadDb = {
      nama: (data.get('nama') || '').toString().trim(),
      email: (data.get('email') || '').toString().trim(),
      topik: (data.get('topik') || '').toString().trim() || null,
      pesan: (data.get('pesan') || '').toString().trim()
    };

    const supabaseAktif = Boolean(SUPABASE_URL.trim() && SUPABASE_ANON_KEY.trim());
    const tugas = [{ nama: 'Formspree', promise: kirimKeFormspree(formKontak, data) }];
    if (supabaseAktif) {
      tugas.push({ nama: 'Database', promise: simpanKeSupabase(payloadDb) });
    }

    try {
      const hasil = await Promise.allSettled(tugas.map((t) => t.promise));
      const gagalList = hasil
        .map((r, i) => (r.status === 'rejected' ? { tujuan: tugas[i].nama, alasan: r.reason?.message || 'Error' } : null))
        .filter(Boolean);

      if (gagalList.length === 0) {
        statusForm.className = 'form-status sukses';
        statusForm.textContent = supabaseAktif
          ? 'Pesan berhasil terkirim & tersimpan ke database! Terima kasih.'
          : 'Pesan berhasil terkirim! Terima kasih.';
        formKontak.reset();
      } else if (gagalList.length < tugas.length) {
        console.error('Sebagian tujuan gagal:', gagalList);
        statusForm.className = 'form-status sukses';
        statusForm.textContent = `Pesan terkirim, namun ${gagalList.map((g) => `${g.tujuan} gagal (${g.alasan})`).join('; ')}.`;
        formKontak.reset();
      } else {
        console.error('Semua tujuan gagal:', gagalList);
        statusForm.className = 'form-status gagal';
        statusForm.textContent = gagalList[0].alasan || 'Gagal mengirim pesan. Silakan coba lagi.';
      }
    } catch (err) {
      statusForm.className = 'form-status gagal';
      statusForm.textContent = 'Terjadi kesalahan koneksi. Periksa internet Anda.';
    } finally {
      tombolKirim.disabled = false;
      tombolKirim.textContent = 'Kirim Pesan';
    }
  });
}

/* ===== 6. Navigasi pintar: Sembunyi saat scroll ke bawah, muncul saat scroll ke atas ===== */
const nav = document.querySelector('.nav');
let posisiScrollTerakhir = window.scrollY;
const ambangBatasScroll = 8; // toleransi pergeseran pixel agar tidak terlalu sensitif

window.addEventListener('scroll', () => {
  const posisiSekarang = Math.max(0, window.scrollY);

  // Jika masih di area atas halaman (<= 60px), pastikan navbar selalu terlihat
  if (posisiSekarang <= 60) {
    nav.classList.remove('sembunyi');
    posisiScrollTerakhir = posisiSekarang;
    return;
  }

  // Lewati jika pergerakan scroll masih sangat kecil (di bawah toleransi)
  if (Math.abs(posisiSekarang - posisiScrollTerakhir) < ambangBatasScroll) {
    return;
  }

  // Gulir ke bawah -> sembunyikan navigasi
  // Gulir ke atas -> munculkan navigasi kembali
  if (posisiSekarang > posisiScrollTerakhir) {
    nav.classList.add('sembunyi');
  } else {
    nav.classList.remove('sembunyi');
  }

  posisiScrollTerakhir = posisiSekarang;
}, { passive: true });
