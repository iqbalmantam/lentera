
/* ================= UJI PERFORMA SEBELUM MAIN: kualitas grafis ditentukan dan dicek di layar judul ================= */
(()=>{
const KEY='lentera-uji',NAMA=['Tinggi','Sedang','Ringan'],HARI=30*864e5;
if(navigator.webdriver&&!/[?&]bench=1/.test(location.search))return;
const box=document.createElement('div');box.id='uji';box.setAttribute('role','status');box.setAttribute('aria-live','polite');box.hidden=true;
box.innerHTML='<p></p><button type="button" class="link" hidden>Uji ulang</button><i class="bar" hidden><u></u></i>';
$('title').querySelector('.foot').prepend(box);
const teks=box.querySelector('p'),ulang=box.querySelector('button'),bar=box.querySelector('.bar'),isi=bar.querySelector('u');
const tombol=['bNew','bCont'].map($);
const kunci=on=>tombol.forEach(b=>{b.disabled=on});
const raf=()=>new Promise(r=>requestAnimationFrame(r));
function tandaPerangkat(){let g='';try{const gl=renderer.getContext(),x=gl.getExtension('WEBGL_debug_renderer_info');g=x?gl.getParameter(x.UNMASKED_RENDERER_WEBGL):''}catch(e){}
  return g+'|'+screen.width+'x'+screen.height+'|'+devicePixelRatio}
const baca=()=>{try{return JSON.parse(localStorage.getItem(KEY))}catch(e){return null}};
/* pasang tingkat grafis lalu ukur: bilas dulu 0,45 dtk (kompilasi shader dan buffer baru), kemudian rata-rata selama 1,1 dtk */
async function ukur(n){
  ultra=false;applyTier(n);
  let t=await raf(),w=t+450,lambat=0;
  while(t<w){const x=await raf();if(x-t>200&&++lambat>=2)return{fps:0,p95:999};t=x}
  let ds=[],prev=await raf(),end=prev+1100;lambat=0;
  while(prev<end){const now=await raf(),d=now-prev;prev=now;if(document.hidden||d>2000){ds=[];end=now+1100;continue}
    if(d>200&&++lambat>=3)return{fps:0,p95:999};ds.push(d)}
  if(ds.length<8)return{fps:0,p95:999};
  const mean=ds.reduce((a,b)=>a+b,0)/ds.length,s=ds.slice().sort((a,b)=>a-b);
  return{fps:1000/mean,p95:s[Math.floor(s.length*.95)]};
}
let jalan=false;
async function uji(){
  if(jalan||quality!=='auto')return;jalan=true;kunci(true);ulang.hidden=true;bar.hidden=false;box.hidden=false;
  const jaga=setTimeout(()=>{kunci(false)},30000);let pilih=2;
  try{
    for(let n=0;n<3;n++){
      teks.textContent='Memeriksa performa perangkat: grafis '+NAMA[n].toLowerCase()+'...';isi.style.transform='scaleX('+(n/3+.05)+')';
      if(n===2){pilih=2;break}
      const r=await ukur(n);
      if(r.fps>=50&&r.p95<=40){pilih=n;break}
    }
  }catch(e){pilih=2}
  clearTimeout(jaga);
  fps.tier=pilih;fps.dropped=pilih>0;fps.slow=fps.calm=0;fps.wait=2;fps.ultra=false;fps.noUltra=false;fps.up=0;applyQ();savePrefs();
  try{localStorage.setItem(KEY,JSON.stringify({sig:tandaPerangkat(),tier:pilih,at:Date.now()}))}catch(e){}
  isi.style.transform='scaleX(1)';bar.hidden=true;tampil();kunci(false);jalan=false;
}
function tampil(){
  box.hidden=false;
  teks.textContent=quality==='auto'?'Grafis disesuaikan dengan perangkat ini: '+NAMA[tier]:'Grafis diatur manual: '+NAMA[tier];
  ulang.hidden=quality!=='auto';
}
ulang.onclick=uji;
/* tunggu layar judul tampil; uji hanya sekali per perangkat (diulang bila perangkat berubah atau hasil lebih dari 30 hari) */
const tunggu=setInterval(()=>{
  if($('title').hidden||document.hidden)return;clearInterval(tunggu);
  const s=baca();
  if(quality==='auto'&&!(s&&s.sig===tandaPerangkat()&&Date.now()-s.at<HARI))uji();else tampil();
},150);
})();
