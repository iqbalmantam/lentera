/* simpan game di perangkat supaya bisa dibuka tanpa internet; hanya menyentuh cache berawalan "lentera-" */
const APP='lentera-app-7cec40fa',ASET='lentera-aset-931625b3';
const HALAMAN=['./','manifest.webmanifest','icons/icon-192.png','icons/icon-512.png','icons/apple-touch-icon.png'];
const BERAT=['assets/chars.json','assets/props.json',...["https://cdn.jsdelivr.net/npm/three@0.147.0/build/three.min.js", "https://cdn.jsdelivr.net/npm/three@0.147.0/examples/js/loaders/GLTFLoader.js", "https://cdn.jsdelivr.net/npm/three@0.147.0/examples/js/utils/SkeletonUtils.js", "https://cdn.jsdelivr.net/npm/three@0.147.0/examples/js/shaders/CopyShader.js", "https://cdn.jsdelivr.net/npm/three@0.147.0/examples/js/shaders/LuminosityHighPassShader.js", "https://cdn.jsdelivr.net/npm/three@0.147.0/examples/js/postprocessing/EffectComposer.js", "https://cdn.jsdelivr.net/npm/three@0.147.0/examples/js/postprocessing/RenderPass.js", "https://cdn.jsdelivr.net/npm/three@0.147.0/examples/js/postprocessing/ShaderPass.js", "https://cdn.jsdelivr.net/npm/three@0.147.0/examples/js/postprocessing/UnrealBloomPass.js"]];
const isi=async(nama,daftar)=>{const c=await caches.open(nama);await Promise.all(daftar.map(async u=>{if(await c.match(u))return;const r=await fetch(u,{mode:'cors',cache:'no-cache'});if(!r.ok)throw new Error(u);await c.put(u,r)}))};
self.addEventListener('install',e=>e.waitUntil(Promise.all([isi(APP,HALAMAN),isi(ASET,BERAT)]).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('lentera-')&&n!==APP&&n!==ASET).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const q=e.request;if(q.method!=='GET')return;const u=new URL(q.url);
  /* halaman: internet dulu supaya pembaruan cepat sampai, simpanan kalau sedang luring */
  if(q.mode==='navigate'){e.respondWith(fetch(q).then(r=>{if(r.ok){const s=r.clone();caches.open(APP).then(c=>c.put('./',s))}return r}).catch(()=>caches.match('./',{cacheName:APP})));return}
  const font=/(^|\.)fonts\.(googleapis|gstatic)\.com$/.test(u.hostname);
  e.respondWith(caches.match(q,{ignoreVary:true}).then(hit=>hit||fetch(q).then(r=>{if(font&&(r.ok||r.type==='opaque')){const s=r.clone();caches.open(ASET).then(c=>c.put(q,s))}return r})));
});
