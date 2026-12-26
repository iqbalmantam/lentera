
/* ================= UJI BAB: lompat langsung ke bab mana pun untuk menguji, tanpa menyentuh simpanan ================= */
(()=>{
const BAB=[
  {nama:'Bab 1: Lembah Surya',sub:'Hutan, reruntuhan, salju',awal:1,raja:5,pos:[0,8.5],posRaja:[0,56]},
  {nama:'Bab 2: Lembah Abu',sub:'Tungku dan benteng arang',awal:7,raja:10,go:()=>abuTravel('abu')},
  {nama:'Bab 3: Kuburan dan Kabut',sub:'Makam tua dan area mistis',awal:12,raja:17,go:()=>b3Travel('kubur')},
  {nama:'Bab 4: Dataran Badai',sub:'Petir dan menara',awal:19,raja:23,go:()=>b4Travel('badai')}];
let kelas='ksatria';
function mulai(k,keRaja){
  const b=BAB[k],s=fresh();s.cls=kelas;s.uji=true;s.main=keRaja?b.raja:b.awal;
  s.lvl=BATAS[k];s.done=k>=1;s.done2=k>=2;s.done3=k>=3;s.atkUp=k*2;s.armUp=k*2;s.pots=9;s.gold=600+k*1500;
  closeModal();begin(s);
  setTimeout(()=>{
    if(b.go){if(k===2&&keRaja)b3Travel('mistis');else b.go();
      if(keRaja){const q=[null,[AX,-30],[MX,-24],[BX,-20]][k];H.x=q[0];H.z=q[1];camPos.set(H.x,13,H.z+12);look.set(H.x,1,H.z)}}
    else if(keRaja){H.x=b.posRaja[0];H.z=b.posRaja[1];camPos.set(H.x,13,H.z+12);look.set(H.x,1,H.z)}
    toast('Mode uji: '+b.nama+(keRaja?' (menuju raja)':'')+'. Kemajuan tidak disimpan.',4200);
  },150);
}
function menu(){
  const baris=el('div',undefined,'ujikls');
  const kb=Object.keys(CLASSES).map(id=>{const x=btn(CLASSES[id].name,()=>{kelas=id;kb.forEach((q,i)=>q.classList.toggle('on',Object.keys(CLASSES)[i]===id))},kelas===id?'on':'');return x});
  baris.append(...kb);
  const isi=[el('p','Lompat langsung ke bab mana pun untuk menguji. Level, senjata, dan ramuan disiapkan sesuai bab. Simpanan permainanmu tidak disentuh.'),baris];
  BAB.forEach((b,k)=>{const r=el('div',undefined,'ujirow');r.append(el('b',b.nama),el('small',b.sub),btn('Mulai bab',()=>mulai(k,false),'main'),btn('Langsung ke raja',()=>mulai(k,true)));isi.push(r)});
  isi.push(btn('Kunci menu uji di perangkat ini',()=>{try{localStorage.removeItem(FLAG)}catch(e){}const t=$('bUjiBab');t&&t.remove();closeModal()}));isi.push(btn('Batal',closeModal));
  modal('Uji bab',isi);
}
const HASH='1b7119252b5f68b1ec735b2637ab7ebdff41e97c259f0c9a35d7e80b633524f8',FLAG='lentera-dev';
const sha=async x=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(x)))].map(v=>v.toString(16).padStart(2,'0')).join('');
function pasang(){
  if($('bUjiBab'))return;
  const t=document.createElement('button');t.type='button';t.id='bUjiBab';t.className='link';t.textContent='Uji bab (tanpa menyimpan)';t.onclick=menu;
  $('title').querySelector('.foot').append(t);
}
/* menu uji hanya muncul di perangkat pemilik: buka sekali dengan alamat ?uji=KODE, lalu diingat di perangkat itu */
(async()=>{
  try{
    const q=new URLSearchParams(location.search).get('uji');
    if(q&&crypto.subtle&&await sha(q)===HASH){localStorage.setItem(FLAG,HASH);history.replaceState(null,'',location.pathname+location.hash)}
    if(localStorage.getItem(FLAG)===HASH)pasang();
  }catch(e){}
})();
})();
