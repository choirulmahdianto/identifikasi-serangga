# Panduan data kunci determinasi

Tujuan: kunci bertingkat **ordo → famili → genus → spesies**. Setiap kunci berdiri sendiri dalam satu berkas, lalu disambungkan lewat `kunci_lanjut` pada takson.

## 1. Takson (`data/takson.json`)

Kunci objek = id takson (huruf kecil, tanda hubung). Contoh spesies:

```json
"hypothenemus-hampei": {
  "nama": "Hypothenemus hampei",
  "nama_lengkap": "Hypothenemus hampei (Ferrari, 1867)",
  "tingkat": "spesies",
  "induk": "hypothenemus",
  "nama_umum": "Penggerek buah kopi (PBKo)",
  "label": ["Holometabola", "Hama utama kopi"],
  "ciri": ["...", "..."],
  "contoh": "",
  "keterangan": "...",
  "kunci_lanjut": null,
  "sumber": ["kode-pustaka"]
}
```

- `tingkat`: ordo, subordo, infraordo, famili, subfamili, genus, spesies, atau `catatan` (hasil non-takson).
- `induk`: id takson setingkat di atasnya. Halaman takson otomatis menampilkan hierarki dan anggota kelompok.
- `kunci_lanjut`: id kunci untuk melanjutkan identifikasi dari takson ini (mis. Coleoptera → `famili-coleoptera`). `null` bila belum ada.
- `ciri`, `contoh`, `keterangan` boleh memakai `<i>` untuk nama ilmiah.

## 2. Kunci (`data/kunci/<id>.json`) dan daftarkan di `data/kunci/indeks.json`

```json
{
  "id": "famili-coleoptera",
  "judul": "Kunci Famili Coleoptera Penting di Indonesia",
  "tingkat": "famili",
  "cakupan": "Kumbang dewasa yang umum di pertanian dan perkebunan",
  "takson_awal": "coleoptera",
  "mulai": "1",
  "versi": "1.0",
  "catatan": "Metode, batasan, dan dasar penyusunan.",
  "sumber": ["kode-pustaka"],
  "couplet": [
    { "no": "1", "tanya": "Perhatikan kepala.",
      "a": { "teks": "Kepala memanjang membentuk moncong...", "ke": "2" },
      "b": { "teks": "Kepala tidak bermoncong...", "takson": "scarabaeidae" } }
  ]
}
```

Setiap pilihan boleh punya `"gambar": "1a.svg"` (berkas di `assets/gambar/<id-kunci>/`): gambar garis hitam putih 240×160 yang menyorot bagian tubuh yang dimaksud. Build gagal bila berkasnya tidak ada.

Aturan setiap pilihan: punya **tepat satu** dari `ke` (nomor couplet berikutnya) atau `takson` (hasil akhir). `build.js` menolak kunci bila couplet tidak terjangkau, ada siklus, nomor ganda, atau takson/pustaka belum terdaftar.

## 3. Pustaka (`data/pustaka.json`)

Kode singkat → sitasi lengkap. Untuk kunci spesies, utamakan revisi taksonomi atau monografi kelompok tersebut, kunci resmi karantina/OPT, dan spesimen acuan di koleksi (mis. MZB-BRIN).

## 4. Prinsip ilmiah

1. Pakai karakter yang bisa diamati dengan lup/mikroskop stereo; sebutkan bila perlu preparat atau genitalia.
2. Kedua pilihan dalam satu couplet harus saling meniadakan, sejajar, dan mengamati bagian tubuh yang sama.
3. Cantumkan batas cakupan (wilayah, fase hidup, jenis kelamin) di `cakupan`.
4. Tulis ulang dengan kata-kata sendiri; jangan menyalin teks kunci dari pustaka.
5. Uji kunci dengan spesimen yang sudah teridentifikasi sebelum terbit, lalu naikkan `versi`.
