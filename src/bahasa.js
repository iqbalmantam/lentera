/* ---------- bahasa: Indonesia / English ---------- */
const lg=(id,en)=>LANG==='en'?en:id;
const EXACT={'Lewati':'Skip','Mulai':'Start','Pagi':'Morning','Siang':'Noon','Sore':'Evening','Malam':'Night','Fajar':'Dawn','Senja':'Dusk'};
const LANGKEY='lentera-lang';
let LANG='id';try{LANG=localStorage.getItem(LANGKEY)==='en'?'en':'id'}catch(e){}
const tr=(()=>{
  const cache=new Map(),tpl=[];let big=null;
  const esc=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
  function init(){
    const ks=Object.keys(EN),frag=[];
    for(const k of ks){
      if(k.includes('{}')){
        const parts=k.split('{}').map(esc);
        tpl.push({re:new RegExp('^'+parts.join('(.+?)')+'$'),to:EN[k]});
      }else if(k.trim().length>2)frag.push(k);
    }
    frag.sort((a,b)=>b.length-a.length);
    const L='(?<![A-Za-zÀ-ÿ])',R='(?![A-Za-zÀ-ÿ])';
    big=new RegExp(frag.map(k=>{const t=k.trim();return (/^[A-Za-zÀ-ÿ0-9]/.test(t)?L:'')+esc(t)+(/[A-Za-zÀ-ÿ0-9]$/.test(t)?R:'')}).join('|'),'g');
    big.map=new Map(frag.map(k=>[k.trim(),EN[k].trim()]));
  }
  function t(s){
    if(!s||!/[A-Za-z]/.test(s))return s;
    if(!big)init();
    if(cache.has(s))return cache.get(s);
    let r;
    const lead=s.match(/^\s*/)[0],tail=s.match(/\s*$/)[0],core=s.trim();
    if(LANG==='en'&&EXACT[core]!==undefined)r=lead+EXACT[core]+tail;
    else if(EN[s]!==undefined)r=EN[s];
    else if(EN[core]!==undefined)r=lead+EN[core]+tail;
    else{
      r=null;
      for(const p of tpl){const m=core.match(p.re);if(m){let i=0;r=lead+p.to.replace(/\{\}/g,()=>t(m[++i]))+tail;break}}
      if(r===null)r=s.replace(big,m=>big.map.get(m)||m);
    }
    if(cache.size>4000)cache.clear();
    cache.set(s,r);return r;
  }
  return t;
})();
const trText=new WeakMap(),trAttr=new WeakMap(),TRATTR=['aria-label','title','placeholder'];
let trObs=null;
function trNode(n){
  if(n.nodeType===3){
    const p=n.parentNode;if(p&&(p.nodeName==='SCRIPT'||p.nodeName==='STYLE'))return;
    const v=n.data,rec=trText.get(n);
    if(rec&&v===rec.t)return;
    const x=tr(v);trText.set(n,{o:v,t:x});if(x!==v)n.data=x;
  }else if(n.nodeType===1){
    for(const a of TRATTR){
      if(!n.hasAttribute(a))continue;
      const v=n.getAttribute(a);let m=trAttr.get(n);if(!m){m={};trAttr.set(n,m)}
      if(m[a]&&m[a].t===v)continue;
      const x=tr(v);m[a]={o:v,t:x};if(x!==v)n.setAttribute(a,x);
    }
    for(let c=n.firstChild;c;c=c.nextSibling)trNode(c);
  }
}
function trUndo(n){
  if(n.nodeType===3){const r=trText.get(n);if(r&&n.data===r.t)n.data=r.o;trText.delete(n)}
  else if(n.nodeType===1){
    const m=trAttr.get(n);if(m){for(const a in m)if(n.getAttribute(a)===m[a].t)n.setAttribute(a,m[a].o);trAttr.delete(n)}
    for(let c=n.firstChild;c;c=c.nextSibling)trUndo(c);
  }
}
function trStart(){
  if(trObs)return;
  trNode(document.body);document.title=tr(document.title);
  trObs=new MutationObserver(ms=>{
    for(const m of ms){
      if(m.type==='characterData')trNode(m.target);
      else if(m.type==='attributes')trNode(m.target);
      else for(const n of m.addedNodes)trNode(n);
    }
    trObs.takeRecords();
  });
  trObs.observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:TRATTR});
}
function trStop(){if(!trObs)return;trObs.disconnect();trObs=null;trUndo(document.body)}
(()=>{
  const f=CanvasRenderingContext2D.prototype.fillText,s=CanvasRenderingContext2D.prototype.strokeText;
  CanvasRenderingContext2D.prototype.fillText=function(t,...a){return f.call(this,LANG==='en'?tr(String(t)):t,...a)};
  CanvasRenderingContext2D.prototype.strokeText=function(t,...a){return s.call(this,LANG==='en'?tr(String(t)):t,...a)};
})();
function terapkanBahasa(){
  document.documentElement.lang=LANG;
  if(LANG==='en')trStart();else{const t=document.title;trStop();if(t)document.title='Penjaga Lentera'}
}
function ubahBahasa(){
  LANG=LANG==='en'?'id':'en';try{localStorage.setItem(LANGKEY,LANG)}catch(e){}
  terapkanBahasa();
}
terapkanBahasa();
/* pilihan bahasa saat pertama kali membuka game */
(()=>{
  let ada=false;try{ada=localStorage.getItem(LANGKEY)!==null}catch(e){ada=true}
  if(ada||navigator.webdriver)return;
  const o=document.createElement('div');o.id='bhs';o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');o.setAttribute('aria-label','Language / Bahasa');
  o.innerHTML='<div class="bhs-box"><h2>Penjaga Lentera</h2><p>Pilih bahasa<br><span>Choose your language</span></p><div class="bhs-row"><button type="button" data-l="id">Bahasa Indonesia</button><button type="button" data-l="en">English</button></div><small>Bisa diubah nanti di Pengaturan<br>You can change this later in Settings</small></div>';
  o.addEventListener('click',e=>{
    const b=e.target.closest('button[data-l]');if(!b)return;
    LANG=b.dataset.l;try{localStorage.setItem(LANGKEY,LANG)}catch(x){}
    terapkanBahasa();o.remove();
  });
  document.body.append(o);
  const f=o.querySelector('button');if(f)f.focus();
})();
