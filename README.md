# RakesaStudio — Landing Page Toko Fashion

Website landing page e-commerce fashion **RakesaStudio** yang modern, bersih, dan responsif (desktop, tablet, dan mobile). Dibangun menggunakan **HTML5**, **Tailwind CSS v4**, dan **Vanilla JavaScript** ringan tanpa framework berat.

## Fitur Utama

- **Sticky Top Navbar**: Logo brand, navigasi bagian halaman, panel pencarian produk *live*, tombol keranjang dengan badge jumlah item, dan *hamburger menu* mobile.
- **Hero Section**: Headline editorial, subjudul ringkas, tombol CTA utama (*Belanja Sekarang*) dan sekunder (*Lihat Koleksi*), serta visual unggulan proporsional.
- **Kategori Produk**: Grid responsif 4 kategori (*Atasan*, *Outer*, *Celana*, *Aksesori*) yang bisa diklik untuk langsung memfilter daftar produk.
- **Top Produk (8 Produk)**: Kartu produk rasio konsisten (`4:5`) lengkap dengan badge label, rating bintang, harga format Rupiah, filter kategori, dan tombol **Tambah ke Keranjang** yang memunculkan notifikasi *toast* serta memperbarui *slide-over* keranjang belanja.
- **Newsletter Form**: Validasi format email di sisi klien dengan pesan sukses/error langsung di bawah form tanpa *reload* halaman.
- **FAQ Accordion**: 5 pertanyaan umum seputar pemesanan, pengiriman, ukuran, retur, dan pembayaran dengan transisi buka-tutup yang halus.
- **Footer Lengkap**: Deskripsi brand, navigasi cepat, info kontak, tautan sosial media, dan copyright 2026.
- **Fallback Gambar Estetik**: Selama folder `assets/images/` masih kosong, setiap slot gambar otomatis menampilkan *placeholder* gradasi dan SVG minimalis sehingga tidak ada *broken image*.

## Struktur Folder

```text
projek_tokofashion/
├── index.html          # Halaman utama landing page
├── src/
│   ├── input.css       # Sumber CSS Tailwind v4 & kustomisasi tema/font
│   └── js/
│       └── main.js     # Logika interaktif (menu mobile, pencarian, keranjang, FAQ, newsletter)
├── dist/
│   └── output.css      # Hasil build CSS siap pakai (ikut di-commit)
├── assets/
│   └── images/         # Tempat menyimpan aset foto lokal
├── package.json        # Konfigurasi npm & script build Tailwind CSS
├── .gitignore
└── README.md
```

## Daftar Aset Gambar yang Dibutuhkan

Saat ini folder `assets/images/` masih kosong. Anda dapat langsung menambahkan file foto berikut dengan rasio yang disarankan **4:5** (portrait, misalnya `800×1000 px` atau `960×1200 px`). Begitu file diletakkan di folder tersebut, gambar akan otomatis menggantikan *placeholder* tanpa perlu mengubah kode HTML:

- `assets/images/hero.jpg` — Foto utama editorial / lookbook hero
- `assets/images/category-1.jpg` — Foto kategori **Atasan**
- `assets/images/category-2.jpg` — Foto kategori **Outer**
- `assets/images/category-3.jpg` — Foto kategori **Celana**
- `assets/images/category-4.jpg` — Foto kategori **Aksesori**
- `assets/images/product-1.jpg` — Kemeja Linen Relaxed
- `assets/images/product-2.jpg` — Blazer Oversized Mocha
- `assets/images/product-3.jpg` — Celana Kulot High Waist
- `assets/images/product-4.jpg` — Tote Bag Kanvas Minimal
- `assets/images/product-5.jpg` — Kaos Rib Knit Sand
- `assets/images/product-6.jpg` — Cardigan Rajut Soft Cream
- `assets/images/product-7.jpg` — Chino Ankle Charcoal
- `assets/images/product-8.jpg` — Scarf Voile Terracotta

## Cara Menjalankan Build

Proyek ini sudah menyertakan hasil build `dist/output.css`, sehingga Anda bisa langsung membuka `index.html` di browser tanpa perlu build ulang.

Jika Anda melakukan perubahan pada `index.html` atau `src/input.css`, jalankan perintah berikut:

```bash
# Install dependensi (jika belum)
npm install

# Build CSS sekali (minified ke dist/output.css)
npm run build

# Mode pengembangan (watch perubahan otomatis)
npm run dev
```

## Catatan

- Menggunakan Google Fonts: **Playfair Display** (judul/display) dan **Plus Jakarta Sans** (teks/UI).
- Fitur keranjang dan checkout pada halaman ini berjalan di sisi klien sebagai simulasi antarmuka e-commerce.
