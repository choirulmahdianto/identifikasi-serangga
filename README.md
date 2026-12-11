# Identifikasi Serangga

Alat identifikasi serangga dengan **kunci determinasi dikotom** berbahasa Indonesia, disusun oleh **Choirul Mahdianto** untuk situs [Informasi Serangga](https://www.informasiserangga.com). Terbit di <https://identifikasi.informasiserangga.com>.

Saat ini tersedia kunci **ordo serangga dewasa** (38 couplet, 28 takson). Struktur datanya disiapkan untuk berlanjut ke kunci famili, genus, hingga spesies.

## Isi repositori

- `data/kunci/indeks.json` — daftar semua kunci yang aktif
- `data/kunci/<id>.json` — satu berkas per kunci (couplet bernomor, pilihan a/b)
- `data/takson.json` — data induk semua takson (ordo, famili, genus, spesies)
- `data/pustaka.json` — daftar pustaka; dirujuk dengan kode singkat
- `index.html`, `assets/identifikasi.js`, `assets/identifikasi.css` — situs penuh
- `assets/widget.js` — widget sidebar Blogger
- `assets/gambar/<id-kunci>/` — gambar hitam putih tiap pilihan couplet (SVG, mis. `1a.svg`), dirujuk lewat properti `gambar` di setiap pilihan
- `assets/halaman.css`, `assets/halaman-markup.html`, `halaman-blogger.html` — halaman Blogger "Identifikasi Serangga" (pola sama dengan halaman Kamus)
- `build.js` — memvalidasi semua kunci lalu membangun situs ke `_site/` (termasuk halaman per takson dan `sitemap.xml`)
- `DATA.md` — panduan menambah kunci baru sampai tingkat spesies

Setiap `push` ke `main` menjalankan GitHub Actions: `node build.js` lalu terbit ke GitHub Pages. **Bila ada rujukan couplet/takson/pustaka yang rusak, build gagal dan situs lama tetap tayang.**

## Widget Blogger

```html
<div id="kid-w" data-sumber="https://identifikasi.informasiserangga.com/" data-kunci="ordo-dewasa"></div>
<script src="https://identifikasi.informasiserangga.com/assets/widget.js"></script>
```

## Halaman Blogger

Isi `halaman-blogger.html` ditempel ke halaman Blogger **Identifikasi Serangga** (`/p/identifikasi-serangga.html`) dalam mode HTML. Mesin dan data tetap dimuat dari subdomain, sehingga perubahan di repo langsung ikut tampil. Tayangan halaman ini tercatat di Statistik Blogger, sama seperti halaman Kamus. Tombol "Versi lengkap" dan "Lihat jalur" di widget sidebar mengarah ke halaman ini (bisa diganti lewat atribut `data-halaman`).
