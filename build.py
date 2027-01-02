CDN='https://cdn.jsdelivr.net/npm/three@0.147.0/'
libs=['build/three.min.js','examples/js/loaders/GLTFLoader.js','examples/js/utils/SkeletonUtils.js','examples/js/shaders/CopyShader.js','examples/js/shaders/LuminosityHighPassShader.js','examples/js/postprocessing/EffectComposer.js','examples/js/postprocessing/RenderPass.js','examples/js/postprocessing/ShaderPass.js','examples/js/postprocessing/UnrealBloomPass.js']
page=open('src/page.html').read()
js=''.join(open('src/%s.js'%n).read() for n in ['world','chars','suara','actors','beasts','heroes','gear','vfx','cinema','pet','village','dungeon','game','ui','bab2','bab3','bab4','mulai','atmos','ultra','layar','uji','ujibab','en','bahasa'])
js=js.replace('/* ---------- wilayah ---------- */','/* ---------- wilayah ---------- */',1)
# models.js harus ada setelah scene dan height(), sebelum dipakai membangun dunia
mark='/* ---------- medan ---------- */'
assert mark in js
js=js.replace(mark,open('src/models.js').read()+mark,1)
tags=''.join('<script src="%s%s"></script>\n'%(CDN,l) for l in libs)
boot="""<script>
(async()=>{
const L=document.getElementById('load');
const prog=(p,label)=>{p=Math.round(p);document.querySelector('#flame').style.transform='scaleY('+Math.max(.06,p/100)+')';document.querySelector('#load .bar i').style.transform='scaleX('+p/100+')';document.querySelector('#load .bar').setAttribute('aria-valuenow',p);document.getElementById('loadText').textContent=label+' '+p+'%'};
const fail=t=>{L.textContent=t||'Tampilan 3D tidak bisa dimuat di perangkat ini. Periksa koneksi lalu muat ulang.'};
if(!window.THREE||!THREE.UnrealBloomPass||!THREE.GLTFLoader||!THREE.SkeletonUtils){fail();return}
let ASSETS;
try{
  let done=0;const get=async u=>{const r=await fetch(u);if(!r.ok)throw new Error(u);const j=await r.json();prog(++done/2*60,'Memuat dunia');return j};
  const[cj,pj]=await Promise.all([get('assets/chars.json'),get('assets/props.json')]);
  const loader=new THREE.GLTFLoader();
  const parse=b64=>{const s=atob(b64),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);return new Promise((ok,no)=>loader.parse(u.buffer,'',ok,no))};
  const chars={};let n=0;for(const k in cj){chars[k]=await parse(cj[k]);prog(60+ ++n/9*40,'Membangunkan penghuni')}
  ASSETS={chars,props:(await parse(pj.glb)).scenes};
}catch(e){console.error(e);fail('Aset gagal dimuat. Periksa koneksi lalu muat ulang.');return}
try{
""" + js + """
}catch(e){console.error(e);fail()}
})();
</script>
"""
# pasang di layar utama (hanya versi situs sendiri, bukan artifact)
pwa='''<link rel="manifest" href="manifest.webmanifest"><link rel="icon" href="icons/icon-192.png"><link rel="apple-touch-icon" href="icons/apple-touch-icon.png">
<meta name="theme-color" content="#0b1026"><meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
<script>
(()=>{let ev=null;const P=window.PWA={onchange:null,
  get standalone(){return navigator.standalone===true||matchMedia('(display-mode: standalone),(display-mode: fullscreen)').matches&&!document.fullscreenElement},
  get ios(){return /iphone|ipad|ipod/i.test(navigator.userAgent)||navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1},
  get ready(){return !!ev},
  async install(){const e=ev;ev=null;e.prompt();const r=await e.userChoice;P.onchange&&P.onchange();return r.outcome}};
addEventListener('beforeinstallprompt',e=>{e.preventDefault();ev=e;P.onchange&&P.onchange()});
addEventListener('appinstalled',()=>{ev=null;P.done=true;P.onchange&&P.onchange()});
if('serviceWorker' in navigator)addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}));})();
</script>'''
import hashlib,json
def sidik(*isi):
    h=hashlib.sha1()
    for b in isi:h.update(b)
    return h.hexdigest()[:8]
open('index.html','w').write('<!doctype html>\n<html lang="id"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><style>body{margin:0}[hidden]{display:none!important}</style>\n'+pwa+'\n</head><body>\n'+page+tags+boot+'</body></html>\n')
libs_url=[CDN+l for l in libs]
open('sw.js','w').write(open('src/sw.js').read()
    .replace('__APP__',sidik(open('index.html','rb').read(),open('manifest.webmanifest','rb').read()))
    .replace('__ASET__',sidik(open('assets/chars.json','rb').read(),open('assets/props.json','rb').read(),json.dumps(libs_url).encode()))
    .replace('__LIBS__',json.dumps(libs_url)))
