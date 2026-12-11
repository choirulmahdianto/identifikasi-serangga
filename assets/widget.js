/* Widget Identifikasi Serangga (kunci dikotom) - (c) Choirul Mahdianto, informasiserangga.com. Hak cipta dilindungi. */
(function(){
var w=document.getElementById('kid-w');if(!w)return;
var SRC=w.getAttribute('data-sumber')||'https://identifikasi.informasiserangga.com/';
var KID=w.getAttribute('data-kunci')||'ordo-dewasa';
var HAL=w.getAttribute('data-halaman')||'https://www.informasiserangga.com/p/identifikasi-serangga.html';
var css='#kid-w{font-family:Arial,Helvetica,sans-serif;background:#fbf8f1;border:1px solid #e6dfcf;border-radius:12px;padding:14px;box-sizing:border-box;text-align:left;color:#1f2a22;line-height:1.45}'+
'#kid-w *{box-sizing:border-box}'+
'#kid-w .kid-t{font-family:Georgia,serif;font-weight:700;color:#2f5d3a;font-size:16px;margin:0 0 2px}'+
'#kid-w .kid-s{font-size:12px;color:#5f6b62;margin:0 0 10px}'+
'#kid-w .kid-bar{display:flex;justify-content:space-between;align-items:center;font-size:11px;color:#5f6b62;margin-bottom:6px}'+
'#kid-w .kid-bar a{color:#2f5d3a;cursor:pointer;text-decoration:none;margin-left:8px;font-weight:700}'+
'#kid-w .kid-bar a.off{opacity:.35;pointer-events:none}'+
'#kid-w .kid-q{font-size:13px;font-weight:700;color:#2f5d3a;margin:0 0 6px}'+
'#kid-w .kid-o{display:block;width:100%;text-align:left;font:inherit;font-size:12.5px;color:#1f2a22;background:#fff;border:1.5px solid #e6dfcf;border-radius:8px;padding:8px 9px;margin:0 0 6px;cursor:pointer}'+
'#kid-w .kid-o:hover,#kid-w .kid-o:focus{border-color:#3f7a4d;background:#eef5ef;outline:none}'+
'#kid-w .kid-o b{color:#2f5d3a}'+
'#kid-w .kid-o img{display:block;width:100%;max-width:240px;height:auto;margin:0 auto 6px;background:#fff;border:1px solid #e6dfcf;border-radius:6px;padding:0;box-shadow:none}'+
'#kid-w .kid-r{background:#fff;border:2px solid #3f7a4d;border-radius:10px;padding:10px}'+
'#kid-w .kid-r .kid-n{font-family:Georgia,serif;font-size:17px;font-weight:700;color:#2f5d3a}'+
'#kid-w .kid-r .kid-u{font-style:italic;font-size:12px;color:#5f6b62;margin-bottom:6px}'+
'#kid-w .kid-r ul{margin:4px 0 8px 16px;padding:0;font-size:12px}'+
'#kid-w .kid-btn{display:inline-block;background:#2f5d3a;color:#fff!important;border-radius:8px;padding:6px 10px;font-size:12px;font-weight:700;text-decoration:none;margin:2px 4px 0 0}'+
'#kid-w .kid-btn.l{background:#fff;color:#2f5d3a!important;border:1.5px solid #3f7a4d}'+
'#kid-w .kid-f{font-size:11px;color:#5f6b62;margin-top:8px}'+
'#kid-w .kid-f a{color:#2f5d3a;font-weight:700}';
var st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
w.innerHTML='<div class="kid-t">Identifikasi Serangga</div><div class="kid-s">Kunci determinasi dikotom: jawab dua pilihan sampai ketemu ordonya.</div>'+
 '<div class="kid-bar"><span id="kid-l">Memuat...</span><span><a id="kid-b" class="off">&larr; Kembali</a><a id="kid-u" class="off">&#8634; Ulang</a></span></div><div id="kid-v"></div>'+
 '<div class="kid-f">Berdasarkan Borror dkk. &amp; Gullan &amp; Cranston. <a href="'+HAL+'">Versi lengkap &rarr;</a></div>';
var K=null,T=null,KM={},hist=[],v=document.getElementById('kid-v'),lab=document.getElementById('kid-l'),bb=document.getElementById('kid-b'),bu=document.getElementById('kid-u');
function esc(s){return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')}
function cp(no){for(var i=0;i<K.couplet.length;i++)if(K.couplet[i].no===no)return K.couplet[i]}
function jalur(){return HAL+'#'+K.id+(hist.length?'/'+hist.map(function(h){return h.no+h.p}).join('.'):'')}
function show(){
  var no=K.mulai,res=null;
  for(var i=0;i<hist.length;i++){var o=cp(hist[i].no)[hist[i].p];if(o.takson){res=o.takson;break}no=o.ke}
  bb.className=hist.length?'':'off';bu.className=hist.length?'':'off';v.innerHTML='';
  if(res){var t=T[res]||{nama:res,ciri:[]};lab.textContent='Hasil identifikasi';
    var h='<div class="kid-r"><div style="font-size:11px;color:#5f6b62">'+esc(t.tingkat==='catatan'?'Hasil':t.tingkat.charAt(0).toUpperCase()+t.tingkat.slice(1))+'</div><div class="kid-n">'+esc(t.nama_lengkap||t.nama)+'</div>';
    if(t.nama_umum)h+='<div class="kid-u">'+esc(t.nama_umum)+'</div>';
    if(t.ciri&&t.ciri.length)h+='<ul>'+t.ciri.map(function(x){return '<li>'+x+'</li>'}).join('')+'</ul>';
    else if(t.keterangan)h+='<p style="font-size:12px;margin:4px 0 8px">'+t.keterangan+'</p>';
    if(t.tingkat!=='catatan')h+='<a class="kid-btn" target="_blank" rel="noopener" href="'+SRC+'takson/'+res+'.html">Detail '+esc(t.nama)+'</a>';
    var km=KM[res];if(km&&km.u)h+='<a class="kid-btn l" target="_blank" rel="noopener" href="https://kamus.informasiserangga.com/istilah/'+km.u+'/">Arti di Kamus</a>';
    h+='<a class="kid-btn l" href="'+jalur()+'">Lihat jalur</a></div>';
    v.innerHTML=h;return}
  var c=cp(no);lab.textContent='Langkah '+(hist.length+1)+' • couplet '+c.no;
  var q=document.createElement('div');q.className='kid-q';q.textContent=c.tanya;v.appendChild(q);
  ['a','b'].forEach(function(s){var b=document.createElement('button');b.type='button';b.className='kid-o';
    var tx=document.createElement('div');tx.innerHTML=c[s].teks;
    b.innerHTML=(c[s].gambar?'<img loading="lazy" width="240" height="160" src="'+SRC+'assets/gambar/'+esc(K.id)+'/'+esc(c[s].gambar)+'" alt="Ilustrasi '+esc(c.no)+s+': '+esc(tx.textContent)+'">':'')+'<b>'+esc(c.no)+s+'.</b> '+c[s].teks;b.onclick=function(){hist.push({no:c.no,p:s});show()};v.appendChild(b)});
}
bb.onclick=function(){if(hist.length){hist.pop();show()}};
bu.onclick=function(){hist=[];show()};
Promise.all([fetch(SRC+'data/kunci/'+KID+'.json').then(function(r){return r.json()}),fetch(SRC+'data/takson.json').then(function(r){return r.json()}),fetch(SRC+'data/kamus.json').then(function(r){return r.ok?r.json():{}}).catch(function(){return {}})])
.then(function(r){K=r[0];T=r[1];KM=r[2]||{};show()})
.catch(function(){lab.textContent='';v.innerHTML='<a class="kid-btn" href="'+SRC+'">Buka alat identifikasi &rarr;</a>'});
})();
