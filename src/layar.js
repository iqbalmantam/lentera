
/* ================= HP: LANDSCAPE DAN LAYAR PENUH ================= */
(()=>{
const hp=matchMedia('(pointer:coarse)').matches&&matchMedia('(hover:none)').matches;
if(!hp)return;
const root=document.documentElement,ori=screen.orientation;
const bisaPenuh=!!(root.requestFullscreen||root.webkitRequestFullscreen);
const penuh=()=>!!(document.fullscreenElement||document.webkitFullscreenElement)||matchMedia('(display-mode: fullscreen),(display-mode: standalone)').matches||navigator.standalone===true;
const kunci=()=>{try{const p=ori&&ori.lock&&ori.lock('landscape');p&&p.catch&&p.catch(()=>{})}catch(e){}};
let sibuk=false,tutupAt=0;
async function masuk(){
  if(sibuk)return;sibuk=true;
  try{
    if(bisaPenuh&&!penuh()){const f=root.requestFullscreen||root.webkitRequestFullscreen;const p=f.call(root,{navigationUI:'hide'});if(p&&p.then)await p}
    kunci();
  }catch(e){}
  sibuk=false;
}
/* masuk layar penuh lewat sentuhan pemain: tombol judul, dan sentuhan pertama setelah keluar tanpa sengaja */
document.addEventListener('click',e=>{if(e.target.closest&&e.target.closest('#bNew,#bCont,#bPutar'))masuk()},true);
document.addEventListener('pointerup',e=>{
  if(e.pointerType==='mouse'||!playing||penuh()||!bisaPenuh)return;
  if(performance.now()-tutupAt<1200)return;
  masuk();
},true);
const ubah=()=>{if(!penuh())tutupAt=performance.now();else kunci()};
document.addEventListener('fullscreenchange',ubah);document.addEventListener('webkitfullscreenchange',ubah);

/* mode tegak: tampilan "putar HP" menutup layar, permainan dijeda sampai HP diputar */
const tegak=matchMedia('(orientation:portrait) and (max-width:600px)');
let dijeda=false;
const sinkron=()=>{
  if(tegak.matches){if(playing&&!paused){paused=true;dijeda=true;releaseInput()}}
  else if(dijeda){dijeda=false;if($('modal').hidden&&$('talk').hidden)paused=false}
};
(tegak.addEventListener?tegak.addEventListener('change',sinkron):tegak.addListener(sinkron));
sinkron();
})();
