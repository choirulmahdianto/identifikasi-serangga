/* Bangun situs statis identifikasi.informasiserangga.com dan validasi semua kunci.
   Jalankan: node build.js  -> hasil di folder _site
   Build GAGAL bila ada couplet/takson/pustaka yang rujukannya rusak, supaya kunci yang cacat tidak terbit. */
const fs = require('fs');
const path = require('path');
const OUT = '_site';
const SITE = 'https://identifikasi.informasiserangga.com/';

const baca = p => JSON.parse(fs.readFileSync(p, 'utf8'));
const takson = baca('data/takson.json');
const pustaka = baca('data/pustaka.json');
const indeks = baca('data/kunci/indeks.json');
const galat = [];

/* ---------- Validasi ---------- */
const kunci = {};
for (const k of indeks) {
  const f = `data/kunci/${k.id}.json`;
  if (!fs.existsSync(f)) { galat.push(`indeks: berkas ${f} tidak ada`); continue; }
  kunci[k.id] = baca(f);
}
for (const id in kunci) {
  const k = kunci[id];
  if (k.id !== id) galat.push(`${id}: properti id (${k.id}) tidak sama dengan nama berkas`);
  const no = new Map();
  for (const c of k.couplet) {
    if (no.has(c.no)) galat.push(`${id}: couplet ${c.no} ganda`);
    no.set(c.no, c);
    if (!c.tanya) galat.push(`${id}: couplet ${c.no} tanpa pertanyaan`);
    for (const s of ['a', 'b']) {
      const o = c[s];
      if (!o || !o.teks) { galat.push(`${id}: couplet ${c.no}${s} tanpa teks`); continue; }
      if (!!o.ke === !!o.takson) galat.push(`${id}: couplet ${c.no}${s} harus punya tepat satu dari "ke" atau "takson"`);
      if (o.takson && !takson[o.takson]) galat.push(`${id}: couplet ${c.no}${s} merujuk takson "${o.takson}" yang tidak ada di takson.json`);
      if (o.gambar && !fs.existsSync(`assets/gambar/${id}/${o.gambar}`)) galat.push(`${id}: couplet ${c.no}${s} memakai gambar assets/gambar/${id}/${o.gambar} yang tidak ada`);
    }
  }
  for (const c of k.couplet) for (const s of ['a', 'b']) {
    const o = c[s]; if (o && o.ke && !no.has(o.ke)) galat.push(`${id}: couplet ${c.no}${s} menuju couplet ${o.ke} yang tidak ada`);
  }
  if (!no.has(k.mulai)) galat.push(`${id}: couplet awal ${k.mulai} tidak ada`);
  // keterjangkauan dan siklus
  const dikunjungi = new Set(); const tumpuk = [[k.mulai, new Set()]];
  while (tumpuk.length) {
    const [n, jalan] = tumpuk.pop(); const c = no.get(n); if (!c) continue;
    if (jalan.has(n)) { galat.push(`${id}: siklus pada couplet ${n}`); continue; }
    dikunjungi.add(n);
    for (const s of ['a', 'b']) if (c[s] && c[s].ke) tumpuk.push([c[s].ke, new Set([...jalan, n])]);
  }
  for (const n of no.keys()) if (!dikunjungi.has(n)) galat.push(`${id}: couplet ${n} tidak dapat dicapai`);
  for (const s of k.sumber || []) if (!pustaka[s]) galat.push(`${id}: sumber "${s}" tidak ada di pustaka.json`);
}
for (const id in takson) {
  const t = takson[id];
  if (t.kunci_lanjut && !kunci[t.kunci_lanjut]) galat.push(`takson ${id}: kunci_lanjut "${t.kunci_lanjut}" belum terdaftar di indeks`);
  for (const s of t.sumber || []) if (!pustaka[s]) galat.push(`takson ${id}: sumber "${s}" tidak ada di pustaka.json`);
}
if (galat.length) { console.error('VALIDASI GAGAL:\n- ' + galat.join('\n- ')); process.exit(1); }

/* ---------- Salin berkas statis ---------- */
fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });
const salin = (a, b) => {
  if (fs.statSync(a).isDirectory()) { fs.mkdirSync(b, { recursive: true }); for (const f of fs.readdirSync(a)) salin(path.join(a, f), path.join(b, f)); }
  else fs.copyFileSync(a, b);
};
for (const f of ['index.html', 'CNAME', 'assets', 'data']) salin(f, path.join(OUT, f));

/* ---------- Tautan ke Kamus Istilah Serangga ----------
   Data kamus diambil saat build dari situs kamus (atau dari berkas lokal lewat variabel KAMUS_DATA).
   Bila kamus tidak dapat dimuat, situs tetap dibangun tanpa tautan kamus. */
const KAMUS = 'https://kamus.informasiserangga.com/';
let kamusData = null;
try {
  kamusData = process.env.KAMUS_DATA ? baca(process.env.KAMUS_DATA)
    : JSON.parse(require('child_process').execFileSync('curl', ['-sfL', '--max-time', '60', KAMUS + 'data/istilah.json'], { encoding: 'utf8', maxBuffer: 1e8 }));
} catch (e) { console.warn('Peringatan: data kamus tidak dapat dimuat, tautan kamus dilewati.'); }
const normK = s => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const kamusNama = new Map();   // nama huruf kecil -> {t, u, k}
if (kamusData) for (const r of kamusData.istilah) kamusNama.set(normK(r[0]), { t: r[0], u: r[5], k: r[2] });
const urlKamus = u => `${KAMUS}istilah/${u}/`;
// istilah morfologi/perkembangan/taksonomi yang dicari di dalam teks ciri diagnostik
const UMUM = new Set(['Spesies', 'Genus', 'Famili', 'Ordo', 'Takson', 'Taksonomi', 'Klasifikasi', 'Subordo', 'Superordo', 'Infraordo', 'Superfamili', 'Subfamili', 'Tribus', 'Subgenus', 'Subspesies', 'Morf', 'Homonim', 'Holotipe', 'Paratipe']);
const kandidat = [...kamusNama.values()].filter(x => x.t.length >= 4 && !/[()]/.test(x.t) && ('AMF'.includes(x.k) || (x.k === 'T' && /^[A-Z][a-z]+$/.test(x.t) && !UMUM.has(x.t))))
  .sort((a, b) => b.t.length - a.t.length)
  .map(x => ({ ...x, re: new RegExp('(^|[^a-z0-9])' + normK(x.t).replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '($|[^a-z0-9])') }));
const kamusTakson = {};
for (const [id, t] of Object.entries(takson)) {
  const utama = kamusNama.get(normK(t.kamus || t.nama)) || kamusNama.get(normK(String(t.nama_lengkap || '').split(/[ (,]/)[0]));
  let sisa = normK([...(t.ciri || []), t.keterangan || ''].join(' ').replace(/<[^>]+>/g, ' '));
  const istilah = [];
  for (const x of kandidat) {
    if (istilah.length >= 10) break;
    if (utama && x.u === utama.u) continue;
    if (x.re.test(sisa)) { istilah.push([x.t, x.u]); sisa = sisa.replace(x.re, '$1 $2'); }
  }
  const label = (t.label || []).map(l => kamusNama.get(normK(l))).filter(Boolean).map(x => [x.t, x.u]);
  if (utama || istilah.length || label.length) kamusTakson[id] = { u: utama ? utama.u : null, t: utama ? utama.t : null, istilah, label };
}
fs.writeFileSync(path.join(OUT, 'data', 'kamus.json'), JSON.stringify(kamusTakson));
const tautanKamus = id => {
  const k = kamusTakson[id]; if (!k) return '';
  return `<div class="kartu kamus"><b>Di Kamus Istilah Serangga:</b>
${k.u ? `<p><a class="btn" href="${urlKamus(k.u)}">Arti &ldquo;${esc(k.t)}&rdquo; di Kamus &rarr;</a></p>` : ''}
${k.istilah.length ? `<p class="kecil">Istilah dalam ciri diagnostik:</p><div>${k.istilah.map(([n, u]) => `<a class="tag k" href="${urlKamus(u)}">${esc(n)}</a>`).join('')}</div>` : ''}
${k.label.length ? `<p class="kecil">Istilah terkait:</p><div>${k.label.map(([n, u]) => `<a class="tag k" href="${urlKamus(u)}">${esc(n)}</a>`).join('')}</div>` : ''}</div>`;
};

/* ---------- Halaman per takson ---------- */
const esc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const teks = s => String(s ?? '').replace(/<[^>]+>/g, '');
const kapital = s => s.charAt(0).toUpperCase() + s.slice(1);
const kerangka = (judul, deskripsi, kanonik, isi) => `<!DOCTYPE html>
<html lang="id"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(judul)} - Identifikasi Serangga</title>
<meta name="description" content="${esc(deskripsi)}">
<link rel="canonical" href="${kanonik}">
<link rel="stylesheet" href="../assets/identifikasi.css"><script async src="https://www.googletagmanager.com/gtag/js?id=G-EWTCLJL9SD"></script><script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','G-EWTCLJL9SD');</script></head>
<body><header class="top"><div class="in"><h1>Identifikasi Serangga</h1>
<nav><a href="../">Mulai identifikasi</a><a href="./">Daftar takson</a><a href="https://www.informasiserangga.com/">Informasi Serangga</a><a href="https://kamus.informasiserangga.com/">Kamus Istilah</a></nav></div></header>
<main class="wrap">${isi}</main>
<footer>&copy; Choirul Mahdianto &middot; <a href="https://www.informasiserangga.com/">informasiserangga.com</a></footer></body></html>`;

fs.mkdirSync(path.join(OUT, 'takson'), { recursive: true });
const daftar = Object.entries(takson).filter(([, t]) => t.tingkat !== 'catatan').sort((a, b) => a[1].nama.localeCompare(b[1].nama));
for (const [id, t] of daftar) {
  const anak = Object.entries(takson).filter(([, x]) => x.induk === id);
  const isi = `<div class="kartu hasil">
<div class="kecil">${esc(kapital(t.tingkat))}${t.induk && takson[t.induk] ? ` dalam <a href="${t.induk}.html">${esc(takson[t.induk].nama)}</a>` : ''}</div>
<h2>${esc(t.nama_lengkap || t.nama)}</h2>${t.nama_umum ? `<div class="sub">${esc(t.nama_umum)}</div>` : ''}
<div>${(t.label || []).map(x => `<span class="tag">${esc(x)}</span>`).join('')}</div>
${t.ciri && t.ciri.length ? `<b>Ciri diagnostik:</b><ul>${t.ciri.map(x => `<li>${x}</li>`).join('')}</ul>` : ''}
${t.contoh ? `<p><b>Contoh di Indonesia:</b> ${t.contoh}</p>` : ''}${t.keterangan ? `<p>${t.keterangan}</p>` : ''}
${anak.length ? `<p><b>Kelompok di dalamnya:</b> ${anak.map(([a, x]) => `<a href="${a}.html">${esc(x.nama)}</a>`).join(', ')}</p>` : ''}
<p>${t.kunci_lanjut ? `<a class="btn utama" href="../#${t.kunci_lanjut}">Identifikasi lebih lanjut &rarr;</a>` : `<span class="kecil">Kunci famili/genus/spesies untuk ${esc(t.nama)} sedang disusun.</span>`}</p>
</div>
${tautanKamus(id)}
<div class="kartu"><b>Sumber:</b><ol class="pustaka">${(t.sumber || []).map(s => `<li>${esc(pustaka[s])}</li>`).join('')}</ol></div>`;
  fs.writeFileSync(path.join(OUT, 'takson', id + '.html'),
    kerangka(`${t.nama}${t.nama_umum ? ' (' + t.nama_umum + ')' : ''}`,
      `${t.nama}: ${t.nama_umum || ''}. Ciri diagnostik: ${teks((t.ciri || []).join('; '))}.`.slice(0, 300),
      `${SITE}takson/${id}.html`, isi));
}
const tingkatUrut = [...new Set(daftar.map(([, t]) => t.tingkat))];
fs.writeFileSync(path.join(OUT, 'takson', 'index.html'), kerangka('Daftar takson', 'Daftar takson serangga yang dapat diidentifikasi dengan kunci determinasi berbahasa Indonesia.', `${SITE}takson/`,
  `<div class="kartu"><h2 style="margin-top:0;font-family:Georgia,serif;color:#2f5d3a">Daftar takson</h2>${tingkatUrut.map(tk => `<h3>${esc(kapital(tk))}</h3><ul>${daftar.filter(([, t]) => t.tingkat === tk).map(([id, t]) => `<li><a href="${id}.html">${esc(t.nama)}</a>${t.nama_umum ? ' &ndash; ' + esc(t.nama_umum) : ''}</li>`).join('')}</ul>`).join('')}</div>`));

/* ---------- Sitemap ---------- */
const url = [SITE, SITE + 'takson/', ...daftar.map(([id]) => `${SITE}takson/${id}.html`)];
fs.writeFileSync(path.join(OUT, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${url.map(u => `<url><loc>${u}</loc></url>`).join('\n')}\n</urlset>\n`);
fs.writeFileSync(path.join(OUT, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${SITE}sitemap.xml\n`);

const jml = Object.values(kunci).reduce((n, k) => n + k.couplet.length, 0);
console.log(`OK: ${Object.keys(kunci).length} kunci, ${jml} couplet, ${daftar.length} halaman takson, ${Object.keys(kamusTakson).length} takson bertaut ke kamus -> ${OUT}/`);
