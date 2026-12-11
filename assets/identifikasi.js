/* Identifikasi Serangga - mesin kunci dikotom. (c) Choirul Mahdianto, informasiserangga.com */
(function(){
var root=document.getElementById('app')||document.getElementById('identifikasi-serangga');if(!root)return;
var BASE=root.getAttribute('data-base')||root.getAttribute('data-sumber')||'./';
var D={kunci:{},takson:null,pustaka:null,indeks:null},K=null,hist=[];
function esc(s){return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')}
function lapor(nama,data){try{if(typeof window.gtag==='function')window.gtag('event',nama,data)}catch(e){}}
function j(p){return fetch(BASE+p).then(function(r){if(!r.ok)throw new Error(p);return r.json()})}
function el(id){return document.getElementById(id)}
function cp(no){for(var i=0;i<K.couplet.length;i++)if(K.couplet[i].no===no)return K.couplet[i]}

function muatKunci(id){
  if(D.kunci[id])return Promise.resolve(D.kunci[id]);
  return j('data/kunci/'+id+'.json').then(function(k){D.kunci[id]=k;return k});
}
function tulisHash(){
  var h=K.id+(hist.length?'/'+hist.map(function(x){return x.no+x.p}).join('.'):'');
  if(location.hash.slice(1)!==h)history.replaceState(null,'','#'+h);
}
function bacaHash(){
  var h=location.hash.slice(1).split('/');var id=h[0]||utama();var langkah=h[1]?h[1].split('.'):[];
  return muatKunci(id).then(function(k){K=k;hist=[];
    langkah.forEach(function(s){var m=s.match(/^(\w+?)([ab])$/);if(m)hist.push({no:m[1],p:m[2]})});
    tampil();
  });
}
function utama(){for(var i=0;i<D.indeks.length;i++)if(D.indeks[i].utama)return D.indeks[i].id;return D.indeks[0].id}
function posisi(){var no=K.mulai,res=null;
  for(var i=0;i<hist.length;i++){var c=cp(hist[i].no);if(!c||hist[i].no!==no){hist=hist.slice(0,i);break}
    var o=c[hist[i].p];if(o.takson){res=o.takson;hist=hist.slice(0,i+1);break}no=o.ke}
  return {no:no,takson:res};
}
function tampil(){
  var p=posisi();tulisHash();
  el('judul-kunci').textContent=K.judul;
  el('cakupan').textContent=K.cakupan;
  var v=el('tampilan');v.innerHTML='';
  if(p.takson){el('langkah').textContent='Hasil identifikasi';v.appendChild(kartuTakson(p.takson,true));lapor('identifikasi_hasil',{kunci:K.id,takson:p.takson,langkah:hist.length})}
  else{var c=cp(p.no);el('langkah').textContent='Langkah '+(hist.length+1)+' | Couplet '+c.no;
    var q=document.createElement('div');q.className='tanya';q.textContent=c.tanya;v.appendChild(q);
    ['a','b'].forEach(function(s){var b=document.createElement('button');b.type='button';b.className='opsi'+(c[s].gambar?' bergambar':'');
      var tx=document.createElement('div');tx.innerHTML=c[s].teks;
      b.innerHTML=(c[s].gambar?'<img class="opsi-gambar" loading="lazy" width="240" height="160" src="'+BASE+'assets/gambar/'+esc(K.id)+'/'+esc(c[s].gambar)+'" alt="Ilustrasi pilihan '+esc(c.no)+s+': '+esc(tx.textContent)+'">':'')+'<span class="opsi-teks"><b>'+esc(c.no)+s+'.</b> '+c[s].teks+'</span>';
      b.onclick=function(){hist.push({no:c.no,p:s});tampil();window.scrollTo({top:root.getBoundingClientRect().top+window.pageYOffset-10,behavior:'smooth'})};v.appendChild(b)});
  }
  var ol=el('jalur');ol.innerHTML='';
  hist.forEach(function(h){var li=document.createElement('li');var t=document.createElement('div');t.innerHTML=cp(h.no)[h.p].teks;li.textContent='['+h.no+h.p+'] '+t.textContent;ol.appendChild(li)});
  el('kotak-jalur').style.display=hist.length?'block':'none';
  el('kembali').disabled=!hist.length;
  el('sumber-kunci').innerHTML='<p>'+esc(K.catatan||'')+'</p><ol class="pustaka">'+(K.sumber||[]).map(function(s){return '<li>'+esc(D.pustaka[s]||s)+'</li>'}).join('')+'</ol>';
}
function kartuTakson(id,denganLanjut){
  var t=D.takson[id]||{nama:id,label:[],ciri:[]};var d=document.createElement('div');d.className='hasil';
  var h='<div class="kecil">'+esc(t.tingkat==='catatan'?'Hasil':t.tingkat.charAt(0).toUpperCase()+t.tingkat.slice(1))+'</div><h2>'+esc(t.nama_lengkap||t.nama)+'</h2>';
  if(t.nama_umum)h+='<div class="sub">'+esc(t.nama_umum)+'</div>';
  h+='<div>'+(t.label||[]).map(function(x){return '<span class="tag">'+esc(x)+'</span>'}).join('')+'</div>';
  if(t.ciri&&t.ciri.length)h+='<b>Ciri diagnostik:</b><ul>'+t.ciri.map(function(x){return '<li>'+x+'</li>'}).join('')+'</ul>';
  if(t.contoh)h+='<p><b>Contoh di Indonesia:</b> '+t.contoh+'</p>';
  if(t.keterangan)h+='<p>'+t.keterangan+'</p>';
  var k=D.kamus&&D.kamus[id];
  if(k){var KU='https://kamus.informasiserangga.com/istilah/',ch=function(a){return a.map(function(x){return '<a class="tag k" target="_blank" rel="noopener" href="'+KU+x[1]+'/">'+esc(x[0])+'</a>'}).join('')};
    h+='<div class="kamus-hasil"><b>Di Kamus Istilah Serangga:</b> ';
    if(k.u)h+='<a target="_blank" rel="noopener" href="'+KU+k.u+'/">arti &ldquo;'+esc(k.t)+'&rdquo; &rarr;</a>';
    if(k.istilah.length)h+='<div class="kecil">Istilah dalam ciri diagnostik:</div><div>'+ch(k.istilah)+'</div>';
    h+='</div>'}
  d.innerHTML=h;
  if(denganLanjut){var f=document.createElement('p');
    if(t.kunci_lanjut){var a=document.createElement('a');a.className='btn utama';a.href='#'+t.kunci_lanjut;a.textContent='Lanjutkan identifikasi '+t.nama+' →';f.appendChild(a)}
    else if(t.tingkat!=='catatan'){f.className='kecil';f.textContent='Kunci lanjutan (famili, genus, spesies) untuk '+t.nama+' sedang disusun.'}
    var a2=document.createElement('a');a2.href=BASE+'takson/'+id+'.html';a2.className='btn';a2.style.marginLeft='6px';a2.textContent='Halaman takson';
    if(t.tingkat!=='catatan')f.appendChild(a2);d.appendChild(f);
    var n=document.createElement('p');n.className='kecil';n.innerHTML='Cocokkan kembali dengan ciri di atas. Jika tidak sesuai, tekan <b>Kembali</b> dan periksa ulang pilihan sebelumnya.';d.appendChild(n)}
  return d;
}
el('kembali').onclick=function(){hist.pop();tampil()};
el('ulang').onclick=function(){hist=[];tampil()};
window.addEventListener('hashchange',function(){var cur=K?K.id+(hist.length?'/'+hist.map(function(x){return x.no+x.p}).join('.'):''):'';if(location.hash.slice(1)!==cur)bacaHash()});
Promise.all([j('data/kunci/indeks.json'),j('data/takson.json'),j('data/pustaka.json'),j('data/kamus.json').catch(function(){return {}})]).then(function(r){
  D.indeks=r[0];D.takson=r[1];D.pustaka=r[2];D.kamus=r[3];return bacaHash();
}).catch(function(e){el('tampilan').textContent='Gagal memuat data kunci ('+e.message+'). Muat ulang halaman.'});
})();
