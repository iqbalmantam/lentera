const $=id=>document.getElementById(id);
const V3=THREE.Vector3, clamp=(v,a,b)=>v<a?a:v>b?b:v, lerp=(a,b,t)=>a+(b-a)*t, TAU=Math.PI*2;
const smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)};
const dist=(ax,az,bx,bz)=>Math.hypot(ax-bx,az-bz);
let seedN=12345;const rnd=()=>(seedN=(seedN*16807)%2147483647)/2147483647;
const rr=(a,b)=>a+rnd()*(b-a);
const coarse=matchMedia('(pointer: coarse)').matches;
const reduceMotion=matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- noise ---------- */
function hash(x,z){const s=Math.sin(x*127.1+z*311.7)*43758.5453;return s-Math.floor(s)}
function noise(x,z){const i=Math.floor(x),j=Math.floor(z),f=x-i,g=z-j,u=f*f*(3-2*f),v=g*g*(3-2*g);
  return lerp(lerp(hash(i,j),hash(i+1,j),u),lerp(hash(i,j+1),hash(i+1,j+1),u),v)}
const fbm=(x,z)=>noise(x,z)*.6+noise(x*2.1,z*2.1)*.28+noise(x*4.3,z*4.3)*.12;

/* ---------- wilayah ---------- */
const AREA={
  desa:{x:0,z:0,r:24,name:'Desa Lentera',ground:'#79b45a',fog:'#b9d6ee'},
  hutan:{x:-62,z:4,r:36,name:'Hutan Kabut',ground:'#2f7a55',fog:'#6fb59a'},
  ruin:{x:62,z:6,r:34,name:'Reruntuhan Surya',ground:'#c9a564',fog:'#e7c08a'},
  salju:{x:0,z:-66,r:34,name:'Puncak Beku',ground:'#a9bfe0',fog:'#8fa9d6'},
  gerhana:{x:0,z:66,r:28,name:'Tanah Gerhana',ground:'#4b3a66',fog:'#4a2c6e'}
};
const PATHS=['hutan','ruin','salju','gerhana'].map(k=>[AREA.desa,AREA[k]]);
function segDist(x,z,a,b){const dx=b.x-a.x,dz=b.z-a.z,t=clamp(((x-a.x)*dx+(z-a.z)*dz)/(dx*dx+dz*dz),0,1);return Math.hypot(x-a.x-dx*t,z-a.z-dz*t)}
const PSEG=PATHS.map(([a,b])=>{const dx=b.x-a.x,dz=b.z-a.z;return[a.x,a.z,dx,dz,1/(dx*dx+dz*dz)]});
function pathDist(x,z){const px=x+Math.sin(z*.13)*2,pz=z+Math.sin(x*.11)*2;let m=1e9;
  for(let i=0;i<4;i++){const q=PSEG[i];let t=((px-q[0])*q[2]+(pz-q[1])*q[3])*q[4];t=t<0?0:t>1?1:t;const ex=px-q[0]-q[2]*t,ez=pz-q[1]-q[3]*t,d=ex*ex+ez*ez;if(d<m)m=d}
  return Math.sqrt(m)}
const POND={x:-15,z:19,r:7};
/* Lembah Abu (bab 2): daratan sendiri jauh di barat */
const AX=-400,ABU_AT={x:11,z:2.2};
/* Bab 3: Kuburan Tua (KX) dan Area Mistis (MX) */
const KX=-800,MX=-1200,KUBUR_AT={x:-17.5,z:-2.5};
/* Bab 4: Dataran Badai (BX) */
const BX=-1600;
const badaiOK=(x,z)=>Math.hypot(x-BX,z)<58;
const POOLS=[[-14,16,4],[16,6,5],[-26,-20,5],[22,-26,4]].map(([x,z,r])=>[MX+x,z,r]);
const kuburOK=(x,z)=>Math.hypot(x-KX,z)<58;
const mistisOK=(x,z)=>Math.hypot(x-MX,z)<56&&POOLS.every(l=>Math.hypot(x-l[0],z-l[1])>l[2]+.3);
const LAVA=[[-14,24,4.5],[15,-2,5.5],[-24,-24,6.5],[9,31,3.5],[-42,20,5],[41,-10,3.5],[14,-33,3.5],[-12,6,3]].map(([x,z,r])=>[AX+x,z,r]);
const abuOK=(x,z)=>Math.hypot(x-AX,z)<56&&LAVA.every(l=>Math.hypot(x-l[0],z-l[1])>l[2]+.35);
function areaAt(x,z){if(x>300)return'bawah';if(x<-1400)return'badai';if(x<-1000)return'mistis';if(x<-600)return'kubur';if(x<-300)return'abu';let best='desa',bv=1e9;for(const k in AREA){const a=AREA[k],v=dist(x,z,a.x,a.z)/a.r;if(v<bv){bv=v;best=k}}return best}
function height(x,z){
  if(x>300)return 0;/* ruang bawah tanah */
  if(x<-300)return .2+(noise(x*.09,z*.09)-.5)*.7;
  let h=(fbm(x*.045+9,z*.045+3)-.45)*5.5;
  const flat=Math.max(1-smooth(17,30,Math.hypot(x,z)),1-smooth(3,10,pathDist(x,z)),
    1-smooth(14,24,dist(x,z,AREA.gerhana.x,AREA.gerhana.z)),1-smooth(12,22,dist(x,z,62,6)));
  h=lerp(h,.3,flat);
  h+=smooth(52,10,dist(x,z,0,-78))*7;
  h=lerp(h,-2.4,1-smooth(POND.r-3,POND.r+2,dist(x,z,POND.x,POND.z)));
  const edge=Math.hypot(x,z)+(noise(x*.06,z*.06)-.5)*14;
  return lerp(h,-5,smooth(96,112,edge));
}
const walkable=(x,z)=>x>300?dunOK(x,z):x<-1400?badaiOK(x,z):x<-1000?mistisOK(x,z):x<-600?kuburOK(x,z):x<-300?abuOK(x,z):height(x,z)>-.75&&Math.hypot(x,z)<103;

/* ---------- renderer ---------- */
const canvas=$('c');
const renderer=new THREE.WebGLRenderer({canvas,antialias:false,powerPreference:'high-performance'});
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
const scene=new THREE.Scene();
scene.fog=new THREE.Fog(0xb9d6ee,46,135);
const camera=new THREE.PerspectiveCamera(46,1,.5,190);
const C=h=>new THREE.Color(h);

/* geometri gabungan berwarna: satu draw call per model */
const _m=new THREE.Matrix4(),_q=new THREE.Quaternion(),_e=new THREE.Euler(),_s=new V3(),_p=new V3();
function P(geo,color,x=0,y=0,z=0,o={}){return{geo,color,x,y,z,rx:o.rx||0,ry:o.ry||0,rz:o.rz||0,s:o.s||[1,1,1],j:o.j||0}}
function merge(parts,smoothN){
  const pos=[],col=[],nor=[];const v=new V3(),nv=new V3(),nm=new THREE.Matrix3();
  for(const p of parts){
    const g=p.geo.index?p.geo.toNonIndexed():p.geo,a=g.attributes.position;
    _m.compose(_p.set(p.x,p.y,p.z),_q.setFromEuler(_e.set(p.rx,p.ry,p.rz)),_s.set(...p.s));
    const c=C(p.color);nm.getNormalMatrix(_m);const na=g.attributes.normal;
    for(let i=0;i<a.count;i++){v.fromBufferAttribute(a,i);
      if(p.j){const k=(hash(v.x*13.1+v.y*7.7,v.z*11.3+v.y*3.1)-.5)*p.j;v.multiplyScalar(1+k)}
      v.applyMatrix4(_m);pos.push(v.x,v.y,v.z);
      if(smoothN){nv.fromBufferAttribute(na,i).applyMatrix3(nm).normalize();nor.push(nv.x,nv.y,nv.z)}
      const sh=1+(hash(Math.floor(i/3)*.71,p.x+p.y)-.5)*.09;col.push(c.r*sh,c.g*sh,c.b*sh)}
  }
  const g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
  g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));
  if(smoothN)g.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));else g.computeVertexNormals();
  return g;
}
const HQ=(()=>{try{const p=JSON.parse(localStorage.getItem('penjaga-lentera-v1-pref'));return !!p&&(p.quality==='ultra'||(p.quality==='auto'&&p.hq===1))}catch(e){return false}})();
const SQ=n=>HQ?Math.round(n*1.75):n;
const BOX=(w,h,d)=>new THREE.BoxGeometry(w,h,d), CYL=(a,b,h,s=8)=>new THREE.CylinderGeometry(a,b,h,SQ(s)),
  CONE=(r,h,s=8)=>new THREE.ConeGeometry(r,h,SQ(s)), ICO=(r,d=0)=>new THREE.IcosahedronGeometry(r,d+(HQ&&d<2?1:0));
const vmat=new THREE.MeshStandardMaterial({vertexColors:true,flatShading:true,roughness:.82,metalness:.02});
function mesh(parts,mat=vmat,parent=scene){const m=new THREE.Mesh(merge(parts),mat);m.castShadow=m.receiveShadow=true;parent.add(m);return m}
const emissive=(color,i=1.6)=>new THREE.MeshStandardMaterial({color:0x111111,emissive:C(color),emissiveIntensity:i,flatShading:true});
const glowTex=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),g=x.createRadialGradient(32,32,0,32,32,32);
  g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.25,'rgba(255,255,255,.55)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,64,64);return new THREE.CanvasTexture(c)})();
function glow(color,size,parent=scene,o=.85){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,color:C(color),transparent:true,opacity:o,blending:THREE.AdditiveBlending,depthWrite:false}));s.scale.setScalar(size);parent.add(s);return s}

/* ---------- medan ---------- */
const colliders=[];const solid=(x,z,r)=>colliders.push({x,z,r});
const solidBox=(x,z,hw,hd,a)=>colliders.push({x,z,hw,hd,c:Math.cos(a),s:Math.sin(a),r:Math.hypot(hw,hd)});
/* dorong benda berjari-jari r keluar dari satu penghalang */
function pushOut(o,r,k){
  let dx=o.x-k.x,dz=o.z-k.z;const lim=k.r+r;if(dx>lim||dx<-lim||dz>lim||dz<-lim)return;
  if(k.hw===undefined){const d=Math.hypot(dx,dz);if(d<lim&&d>1e-4){o.x=k.x+dx/d*lim;o.z=k.z+dz/d*lim}return}
  const lx=dx*k.c-dz*k.s,lz=dx*k.s+dz*k.c,cx=clamp(lx,-k.hw,k.hw),cz=clamp(lz,-k.hd,k.hd);let ex=lx-cx,ez=lz-cz,d=Math.hypot(ex,ez),nx,nz;
  if(d>=r)return;
  if(d>1e-4){nx=cx+ex/d*r;nz=cz+ez/d*r}else if(k.hw-Math.abs(lx)<k.hd-Math.abs(lz)){nx=(lx<0?-1:1)*(k.hw+r);nz=lz}else{nx=lx;nz=(lz<0?-1:1)*(k.hd+r)}
  o.x=k.x+nx*k.c+nz*k.s;o.z=k.z-nx*k.s+nz*k.c;
}
/* tapak sebuah geometri setinggi badan (yang benar-benar bisa tersenggol) */
function footprint(geo,sc,top=1.7){
  const p=geo.attributes.position;let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9,rad=0;
  for(let i=0;i<p.count;i++){if(p.getY(i)*sc>top)continue;const x=p.getX(i)*sc,z=p.getZ(i)*sc;x0=Math.min(x0,x);x1=Math.max(x1,x);z0=Math.min(z0,z);z1=Math.max(z1,z);rad=Math.max(rad,Math.hypot(x,z))}
  return x1<x0?null:{cx:(x0+x1)/2,cz:(z0+z1)/2,hw:(x1-x0)/2,hd:(z1-z0)/2,rad};
}
const uTime={value:0};
const _cc={},CC=h=>_cc[h]||(_cc[h]=C(h));
function groundColor(x,z,h,bare){
  const c=new THREE.Color(0,0,0);let tw=0;
  const wx=x+(noise(x*.09,z*.09)-.5)*16,wz=z+(noise(x*.09+40,z*.09)-.5)*16;
  for(const k in AREA){const a=AREA[k],w=Math.pow(1/(Math.max(2,dist(wx,wz,a.x,a.z)-a.r*.45)),4);const g=CC(a.ground);c.r+=g.r*w;c.g+=g.g*w;c.b+=g.b*w;tw+=w}
  c.multiplyScalar(1/tw);
  const pd=pathDist(x,z);if(!bare&&pd<3.4)c.lerp(C(z<-40?'#b9c4da':z>40?'#6b5a80':'#d5b77e'),1-smooth(1.6,3.4,pd));
  if(!bare&&Math.hypot(x,z)<8.5)c.lerp(CC('#cdb591'),1-smooth(6.5,8.5,Math.hypot(x,z)));
  if(h<-.2)c.lerp(CC('#d9c38c'),smooth(-.2,-.9,h));
  c.multiplyScalar(.93+fbm(x*.3,z*.3)*.13);return c;
}
(function terrain(){
  const n=6,size=240/n,seg=(coarse?30:40)*(HQ?1.5:1)|0;
  /* peta jalan & alun-alun + derau detail, dihitung sekali lalu dipakai per piksel */
  const tex=(N,fill)=>{const d=new Uint8Array(N*N*4);for(let j=0;j<N;j++)for(let i=0;i<N;i++)fill(d,(j*N+i)*4,i,j);const t=new THREE.DataTexture(d,N,N);t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.needsUpdate=true;return t};
  const splat=tex(512,(d,o,i,j)=>{const x=i/512*240-120,z=j/512*240-120;d[o]=clamp(1-pathDist(x,z)/6,0,1)*255;d[o+1]=clamp(1-(Math.hypot(x,z)-5)/6,0,1)*255;d[o+3]=255});
  const wrap=(i,j,c)=>{const s=256/c,x=i/s,y=j/s,a=Math.floor(x),b=Math.floor(y),fx=x-a,fy=y-b,h=(u,v)=>{const q=Math.sin((u%c)*127.1+(v%c)*311.7+c)*43758.5453;return q-Math.floor(q)},ux=fx*fx*(3-2*fx),uy=fy*fy*(3-2*fy);return lerp(lerp(h(a,b),h(a+1,b),ux),lerp(h(a,b+1),h(a+1,b+1),ux),uy)};
  const det=tex(256,(d,o,i,j)=>{d[o]=(wrap(i,j,8)*.6+wrap(i,j,32)*.4)*255;d[o+1]=wrap(i,j,64)*255;d[o+3]=255});
  const mat=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.95});
  mat.onBeforeCompile=sh=>{sh.uniforms.uWet=uWet;sh.uniforms.uSplat={value:splat};sh.uniforms.uDet={value:det};sh.uniforms.uTime=uTime;
    sh.vertexShader='varying vec2 vG;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvG=position.xz;');
    sh.fragmentShader='uniform sampler2D uSplat,uDet;uniform float uTime,uWet;varying vec2 vG;\n'+sh.fragmentShader.replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.38,uWet*.85);').replace('#include <color_fragment>',`#include <color_fragment>\n      diffuseColor.rgb*=1.-uWet*.2;
      {vec2 sp=texture2D(uSplat,(vG+120.)/240.).rg;float n1=texture2D(uDet,vG/23.).r,n2=texture2D(uDet,vG/5.3).g;
      float pd=(1.-sp.r)*6.+(n1-.5)*1.3;float path=1.-smoothstep(1.75,2.75,pd);
      vec3 pc=vG.y<-40.?vec3(.45,.53,.68):vG.y>40.?vec3(.15,.11,.22):vec3(.66,.47,.21);
      float edge=smoothstep(3.4,2.5,pd)*(1.-path);diffuseColor.rgb*=1.-edge*.22;
      diffuseColor.rgb=mix(diffuseColor.rgb,pc*(.93+n2*.14),path);
      float pr=5.+(1.-sp.g)*6.;float plaza=step(.01,sp.g)*(1.-smoothstep(7.6,8.1,length(vG)));
      vec2 q=vec2(length(vG)*.9,atan(vG.y,vG.x)*floor(length(vG)*.9+1.)*1.0);vec2 f=abs(fract(q)-.5);
      float joint=smoothstep(.40,.48,max(f.x,f.y));float id=fract(sin(dot(floor(q),vec2(12.9,78.2)))*437.5);
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.42,.34,.24)*(.8+id*.35)*(1.-joint*.4),plaza);
      diffuseColor.rgb*=.86+n1*.22+n2*.06;
      float cs=texture2D(uDet,vG/110.+vec2(uTime*.0035,uTime*.0016)).r*.65+texture2D(uDet,vG/47.-vec2(uTime*.002,0.)).r*.35;diffuseColor.rgb*=1.-smoothstep(.5,.7,cs)*.3;
      {float nb=(1.-path)*(1.-plaza),dk=1.-smoothstep(.5,.78,dot(diffuseColor.rgb,vec3(.333)));
      float pat=texture2D(uDet,vG/37.+.31).g,sa=texture2D(uDet,vG*1.9).g,sb=texture2D(uDet,vG*3.7+.5).r;
      diffuseColor.rgb*=mix(vec3(1.),mix(vec3(1.1,1.03,.8),vec3(.9,1.07,.9),smoothstep(.3,.7,pat)),nb*dk*.6);
      diffuseColor.rgb*=1.+(smoothstep(.8,.92,sa)*.5-smoothstep(.12,.0,sb)*.5)*.14*nb;
      float peb=smoothstep(.84,.9,texture2D(uDet,vG*2.6+.17).g);diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*.72+vec3(.05,.045,.04),peb*path*.55);}}`);pbrInject(sh)};
  for(let cx=0;cx<n;cx++)for(let cz=0;cz<n;cz++){
    const g=new THREE.PlaneGeometry(size,size,seg,seg);g.rotateX(-Math.PI/2);g.translate(-120+(cx+.5)*size,0,-120+(cz+.5)*size);
    const a=g.attributes.position,col=new Float32Array(a.count*3),nor=g.attributes.normal,nv=new V3();let top=-9;
    for(let i=0;i<a.count;i++){const x=a.getX(i),z=a.getZ(i),h=height(x,z);a.setY(i,h);top=Math.max(top,h);
      const c=groundColor(x,z,h,true);col.set([c.r,c.g,c.b],i*3);
      nv.set(height(x-.6,z)-height(x+.6,z),1.2,height(x,z-.6)-height(x,z+.6)).normalize();nor.setXYZ(i,nv.x,nv.y,nv.z)}
    if(top<-3)continue;/* sepenuhnya di bawah laut */
    g.setAttribute('color',new THREE.BufferAttribute(col,3));g.computeBoundingSphere();
    const m=new THREE.Mesh(g,mat);m.receiveShadow=true;scene.add(m)}
})();

/* ---------- air ---------- */
const uGlint={value:0},uWet={value:0};
const water=(()=>{const g=new THREE.PlaneGeometry(420,420,64,64);g.rotateX(-Math.PI/2);
  const m=new THREE.MeshStandardMaterial({color:C('#2f8fbf').convertSRGBToLinear(),transparent:true,roughness:.22,metalness:.2});
  const N=256,data=new Uint8Array(N*N*4);for(let j=0;j<N;j++)for(let i=0;i<N;i++){const h=height(i/N*240-120,j/N*240-120),o=(j*N+i)*4;data[o]=clamp((h+5)/8*255,0,255);data[o+3]=255}
  const hmap=new THREE.DataTexture(data,N,N);hmap.magFilter=hmap.minFilter=THREE.LinearFilter;hmap.needsUpdate=true;
  m.onBeforeCompile=s=>{s.uniforms.uTime=uTime;s.uniforms.uGlint=uGlint;s.uniforms.uH={value:hmap};
    s.fragmentShader='uniform sampler2D uH;uniform float uTime,uGlint;varying vec2 vW;\n'+s.fragmentShader.replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
      {float n=sin(vW.x*3.1+uTime*1.7)*sin(vW.y*2.7-uTime*1.3)+sin(vW.x*7.3-uTime*2.9)*sin(vW.y*6.1+uTime*2.3);
      totalEmissiveRadiance+=vec3(1.,.93,.75)*smoothstep(1.2,1.7,n)*uGlint*1.5;}`).replace('#include <color_fragment>',`#include <color_fragment>
      float gh=texture2D(uH,(vW+120.)/240.).r*8.-5.;float depth=clamp((-1.05-gh)/2.2,0.,1.);
      diffuseColor.rgb=mix(vec3(.09,.52,.5),diffuseColor.rgb*.55,depth);diffuseColor.a=mix(.62,.93,depth);
      float wave=sin(depth*38.-uTime*2.4+sin(vW.x*.7)+cos(vW.y*.6));float foam=smoothstep(.2,.02,depth)+smoothstep(.75,1.,wave)*smoothstep(.45,.08,depth)*.6;
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.85,.95,1.),clamp(foam,0.,1.));`);
    s.vertexShader='uniform float uTime;varying vec2 vW;\n'+s.vertexShader.replace('#include <begin_vertex>',
    '#include <begin_vertex>\nvW=position.xz;transformed.y+=sin(position.x*.35+uTime*1.3)*.09+cos(position.z*.28+uTime)*.09+sin((position.x+position.z)*.9+uTime*2.)*.03;')};
  const w=new THREE.Mesh(g,m);w.position.y=-1.05;w.receiveShadow=true;scene.add(w);return w})();

/* ---------- rumput bergoyang ---------- */
const grassSets=[];let grassList;
(function grass(){
  const blade=new THREE.BufferGeometry();
  const pos=[];for(const [a,dx,dz,h] of[[0,0,0,.55],[2.1,.12,.05,.42],[4.2,-.08,.11,.47]]){const c=Math.cos(a)*.07,s=Math.sin(a)*.07;pos.push(dx-c,0,dz-s,dx+c,0,dz+s,dx+.05,h,dz+.03)}
  blade.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
  blade.setAttribute('normal',new THREE.Float32BufferAttribute(Array(9).fill([0,1,0]).flat(),3));
  const mat=new THREE.MeshStandardMaterial({side:THREE.DoubleSide,roughness:1,emissive:new THREE.Color(.05,.12,.03)});
  mat.onBeforeCompile=s=>{s.uniforms.uTime=uTime;s.vertexShader='uniform float uTime;varying float vH;\n'+s.vertexShader.replace('#include <begin_vertex>',
    '#include <begin_vertex>\nvH=position.y;float ph=instanceMatrix[3].x*.45+instanceMatrix[3].z*.3;transformed.x+=sin(uTime*1.8+ph)*position.y*.32;transformed.z+=cos(uTime*1.3+ph)*position.y*.18;');
    s.fragmentShader='varying float vH;\n'+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\ndiffuseColor.rgb*=mix(vec3(.55,.7,.5),vec3(1.5,1.4,.8),clamp(vH/.5,0.,1.));')};
  const N=coarse?9000:18000,list=[];let tries=0;
  while(list.length<N&&tries++<N*5){const x=rr(-100,100),z=rr(-100,100),h=height(x,z),ar=areaAt(x,z);
    if(h<-.3||pathDist(x,z)<3||Math.hypot(x,z)<9||(ar==='salju'&&rnd()<.93)||(ar==='ruin'&&rnd()<.75)||noise(x*.12,z*.12)<.42)continue;
    list.push({x,z,h,r:rnd()*TAU,s:rr(.7,1.5),c:groundColor(x,z,h).multiplyScalar(rr(1,1.3)).convertSRGBToLinear()})}
  grassList={blade,mat,list};
})();

/* ---------- pepohonan, batu, bunga ---------- */
const trunk='#6d4a35';
const MODEL={
  oak:()=>merge([P(CYL(.18,.3,1.6,7),trunk,0,.8,0),P(ICO(1.15),'#4f9e4c',0,2.2,0,{j:.25}),P(ICO(.8),'#63b355',.6,2.9,.2,{j:.25}),P(ICO(.7),'#3f8a47',-.7,2.7,-.2,{j:.25})]),
  pine:()=>merge([P(CYL(.16,.28,1.2,6),trunk,0,.6,0),P(CONE(1.35,1.8,8),'#1f6650',0,1.9,0,{j:.12}),P(CONE(1.05,1.6,8),'#278060',0,2.75,0,{j:.12}),P(CONE(.72,1.4,8),'#31966b',0,3.55,0,{j:.12})]),
  snowpine:()=>merge([P(CYL(.16,.28,1.2,6),trunk,0,.6,0),P(CONE(1.35,1.8,8),'#4a7a82',0,1.9,0),P(CONE(1,.9,8),'#eef6ff',0,2.45,0),P(CONE(1,1.5,8),'#5c8f95',0,2.9,0),P(CONE(.62,1.1,8),'#ffffff',0,3.75,0)]),
  palm:()=>merge([P(CYL(.16,.26,2.8,6),'#8d6b45',0,1.4,0,{rz:.09}),...[0,1,2,3,4,5].map(i=>P(BOX(1.7,.07,.42),'#6f9c45',-.13+Math.cos(i*1.05)*.75,2.75,Math.sin(i*1.05)*.75,{ry:-i*1.05,rz:-.3}))]),
  dead:()=>merge([P(CYL(.14,.34,2.4,6),'#3a2b48',0,1.2,0),P(CYL(.05,.12,1.3,5),'#3a2b48',.45,2,0,{rz:-.9}),P(CYL(.05,.11,1.1,5),'#3a2b48',-.4,2.4,.1,{rz:.8}),P(CYL(.03,.08,.9,5),'#3a2b48',.1,2.8,.2,{rx:.6})]),
  rock:()=>merge([P(ICO(.8),'#8d93a6',0,.35,0,{j:.6,s:[1.2,.8,1]}),P(ICO(.45),'#a1a7b8',.75,.2,.3,{j:.6})]),
  flower:()=>merge([P(CYL(.02,.02,.3,4),'#3f8a47',0,.15,0),P(ICO(.09),'#ffffff',0,.33,0)]),
  bush:()=>merge([P(ICO(.55),'#3f8a47',0,.36,0,{j:.3,s:[1.25,.8,1]}),P(ICO(.4),'#58a84f',.55,.28,.1,{j:.3}),P(ICO(.36),'#357a40',-.5,.25,-.12,{j:.3}),P(ICO(.07),'#d9453a',.15,.62,.38),P(ICO(.07),'#d9453a',-.3,.5,.4),P(ICO(.07),'#e8584a',.55,.5,.3)]),
  fern:()=>merge([0,1,2,3,4,5,6].map(i=>P(CONE(.1,.95,4),i%2?'#3f9a55':'#2f8449',Math.cos(i*.9)*.22,.4,Math.sin(i*.9)*.22,{rz:Math.cos(i*.9)*-1.0,rx:Math.sin(i*.9)*1.0,s:[1,1,.35]}))),
  shroom:()=>merge([P(CYL(.05,.07,.26,6),'#efe3cf',0,.13,0),P(ICO(.19),'#d8453a',0,.3,0,{s:[1,.55,1]}),P(ICO(.04),'#fff4e0',.08,.38,.06),P(CYL(.035,.05,.16,5),'#efe3cf',.3,.08,.1),P(ICO(.12),'#e8654a',.3,.19,.1,{s:[1,.55,1]})]),
  stump:()=>merge([P(CYL(.36,.46,.55,8),'#6d4a35',0,.27,0,{j:.12}),P(CYL(.32,.32,.04,8),'#cfa877',0,.56,0),P(ICO(.2),'#4f9e4c',.22,.52,.12,{s:[1.2,.4,1]})]),
  log:()=>merge([P(CYL(.24,.26,2.2,7),'#6d4a35',0,.24,0,{rz:Math.PI/2,j:.08}),P(CYL(.2,.2,.04,7),'#cfa877',1.11,.24,0,{rz:Math.PI/2}),P(ICO(.3),'#4f9e4c',-.2,.46,0,{s:[2.2,.35,.8]}),P(ICO(.16),'#d8453a',.4,.48,.1,{s:[1,.6,1]})]),
  mound:()=>merge([P(ICO(.75),'#f2f8ff',0,.14,0,{j:.2,s:[1.3,.55,1]}),P(ICO(.45),'#e4effc',.8,.08,.2,{j:.25,s:[1.1,.55,1]}),P(ICO(.2),'#8d93a6',-.5,.2,.3,{j:.4})]),
  tuft:()=>merge([0,1,2,3,4,5].map(i=>P(CONE(.05,.7,3),i%2?'#b59a4a':'#9c8240',Math.cos(i*1.05)*.1,.3,Math.sin(i*1.05)*.1,{rz:Math.cos(i*1.05)*-.5,rx:Math.sin(i*1.05)*.5}))),
  glowshroom:()=>merge([P(CYL(.06,.08,.5,6),'#d9c6ff',0,.25,0),P(ICO(.3),'#b36bff',0,.55,0,{s:[1,.6,1]}),P(CYL(.04,.05,.3,5),'#d9c6ff',.4,.15,.15),P(ICO(.17),'#8a5cff',.4,.33,.15,{s:[1,.6,1]})])
};

/* InstancedMesh per petak 36 m: petak di luar layar tidak digambar sama sekali */
const CELL=48;
function chunked(geo,mat,list,place,opts){
  const cells=new Map();for(const t of list){const k=Math.floor(t.x/CELL)+','+Math.floor(t.z/CELL);(cells.get(k)||cells.set(k,[]).get(k)).push(t)}
  const out=[],d=new THREE.Object3D();
  for(const[k,items] of cells){const[i,j]=k.split(',').map(Number),cg=new THREE.BufferGeometry();
    for(const n in geo.attributes)cg.setAttribute(n,geo.attributes[n]);
    cg.boundingSphere=new THREE.Sphere(new V3((i+.5)*CELL,2,(j+.5)*CELL),CELL*.71+6);
    const m=new THREE.InstancedMesh(cg,mat,items.length);
    items.forEach((t,n)=>{d.position.set(0,0,0);d.rotation.set(0,0,0);d.scale.setScalar(1);place(d,t);d.updateMatrix();m.setMatrixAt(n,d.matrix);if(t.c)m.setColorAt(n,t.c)});
    m.castShadow=opts.cast;m.receiveShadow=true;m.userData.full=items.length;scene.add(m);out.push(m)}
  return out}
const foliageMat=new THREE.MeshStandardMaterial({vertexColors:true,flatShading:true,roughness:.85});
/* pohon bergoyang tertiup angin: makin tinggi makin goyang, tiap pohon punya fase sendiri */
function swayShader(m){m.onBeforeCompile=s=>{s.uniforms.uTime=uTime;s.vertexShader='uniform float uTime;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nfloat ph=instanceMatrix[3].x*.31+instanceMatrix[3].z*.23;float gust=.6+.4*sin(uTime*.35+ph*.3);float a=position.y*position.y*.011*gust;transformed.x+=sin(uTime*1.25+ph)*a;transformed.z+=cos(uTime*.95+ph*1.3)*a*.7;')};return m}
swayShader(foliageMat);
function instanced(geo,list,cast=true,mat=vmat){
  for(const t of list)if(typeof t.c==='string')t.c=C(t.c).convertSRGBToLinear();
  return chunked(geo,mat,list,(d,t)=>{d.position.set(t.x,height(t.x,t.z)-.06,t.z);d.rotation.set(0,t.r,0);d.scale.setScalar(t.s)},{cast})}
grassSets.push(...chunked(grassList.blade,grassList.mat,grassList.list,(d,t)=>{d.position.set(t.x,t.h-.03,t.z);d.rotation.y=t.r;d.scale.set(t.s*.9,t.s*.72,t.s*.9)},{cast:false}));
const KEEP=[[34,-8,6],[-24,-22,5],[0,66,19],[62,6,17],[-72,8,11],[0,-72,10],[-30,6,4],[24,26,5]];
const free=(x,z,pad)=>walkable(x,z)&&pathDist(x,z)>pad&&Math.hypot(x,z)>22&&KEEP.every(k=>dist(x,z,k[0],k[1])>k[2]);
(function flora(){
  const lists={oak:[],pine:[],snowpine:[],palm:[],dead:[],rock:[]};
  const want={hutan:230,salju:90,ruin:45,gerhana:50,desa:45};
  for(const k in want){const a=AREA[k];let n=0,t=0;
    while(n<want[k]&&t++<3000){const x=a.x+rr(-1.25,1.25)*a.r,z=a.z+rr(-1.25,1.25)*a.r;
      if(!free(x,z,4.5)||areaAt(x,z)!==k)continue;
      const type=k==='hutan'?(rnd()<.6?'pine':'oak'):k==='salju'?'snowpine':k==='ruin'?'palm':k==='gerhana'?'dead':'oak';
      const s=rr(.75,1.45);lists[type].push({x,z,r:rnd()*TAU,s});n++}}
  for(let i=0,t=0;i<130&&t<2000;t++){const x=rr(-95,95),z=rr(-95,95);if(!free(x,z,3.5))continue;const s=rr(.5,1.4);lists.rock.push({x,z,r:rnd()*TAU,s});i++}
  const USE={oak:['tree_single_A',3.8],pine:['tree_single_B',4.6],rock:['rock_single_A',1.5]};
  for(const k in lists){if(!lists[k].length)continue;
    if(!USE[k]){const geo=MODEL[k]();for(const t of lists[k]){const f=footprint(geo,t.s);if(f)solid(t.x,t.z,clamp(f.rad*.82,.35,1.5))}instanced(geo,lists[k],true,foliageMat);continue}
    const[name,size]=USE[k],p=prop(name),geo=p.g.clone(),sc=k==='rock'?size/Math.max(p.size.x,p.size.z):size/p.size.y;geo.scale(sc,sc,sc);
    let mat=k==='rock'?p.mat:swayShader(p.mat.clone());
    for(const t of lists[k]){const f=footprint(geo,t.s);if(f)solid(t.x,t.z,f.rad*(k==='rock'?.85:.8))}
    instanced(geo,lists[k],true,mat)}
  const fl=[];for(let i=0;i<1100;i++){const x=rr(-45,30),z=rr(-30,40);if(height(x,z)<-.3||pathDist(x,z)<2.4||Math.hypot(x,z)<9)continue;fl.push({x,z,r:0,s:rr(.7,1.3),c:['#ffffff','#ffd357','#ff8fb3','#9ec5ff'][i%4]})}
  instanced(MODEL.flower(),fl,false,new THREE.MeshStandardMaterial({vertexColors:true,emissive:C('#222222')}));
  /* semak bawah: isi lantai tiap wilayah dengan tumbuhan, jamur, tunggul dan batang tumbang */
  const under=(area,type,n,pad,sMin=.8,sMax=1.3)=>{const a=AREA[area],out=[];
    for(let t=0;t<n*10&&out.length<n;t++){const x=a.x+rr(-1.2,1.2)*a.r,z=a.z+rr(-1.2,1.2)*a.r;
      if(areaAt(x,z)!==area||!walkable(x,z)||height(x,z)<-.3||pathDist(x,z)<pad||Math.hypot(x,z)<16||KEEP.some(k=>dist(x,z,k[0],k[1])<k[2]*.8))continue;
      out.push({x,z,r:rnd()*TAU,s:rr(sMin,sMax)})}
    if(out.length){const ms=instanced(MODEL[type](),out,type==='log'||type==='stump',type==='glowshroom'?new THREE.MeshStandardMaterial({vertexColors:true,emissive:C('#6a2aa0'),emissiveIntensity:1.1,flatShading:true}):foliageMat);if(type!=='log'&&type!=='stump')grassSets.push(...ms)}};
  under('hutan','bush',150,2.6);under('hutan','fern',190,2.2,.8,1.5);under('hutan','shroom',80,2.2,.8,1.5);under('hutan','stump',16,3,.9,1.3);under('hutan','log',12,3.2,.9,1.2);
  under('desa','bush',34,3.2,.7,1.1);under('desa','fern',24,3,.7,1);
  under('salju','mound',46,3,.7,1.5);under('ruin','tuft',90,2.6,.8,1.6);under('ruin','bush',14,3,.6,1);under('gerhana','glowshroom',44,3,.8,1.6);
})();

/* ---------- bangunan ---------- */
const lamps=[];
function lampPost(x,z){const y=height(x,z);mesh([P(CYL(.07,.12,2.1,6),'#2d3350',x,y+1.05,z),P(BOX(.46,.08,.46),'#2d3350',x,y+2.5,z),P(CONE(.38,.3,4),'#2d3350',x,y+2.68,z,{ry:.78})]);
  const b=new THREE.Mesh(BOX(.28,.36,.28),emissive('#ffb545',2.4));b.position.set(x,y+2.26,z);scene.add(b);
  const g=glow('#ffb545',2.6,scene,.55);g.position.copy(b.position);lamps.push(g);solid(x,z,.25)}
function house(name,x,z,ry,width){const y=height(x,z);place(name,x,z,{w:width,r:ry,sink:.06});
  const g=glow('#ffc560',1.6,scene,.4);g.position.set(x+Math.sin(ry)*width*.45,y+1.1,z+Math.cos(ry)*width*.45);lamps.push(g)}
(function village(){
  house('building_home_A_red',-11,-9,.7,5.2);house('building_home_B_blue',11,-11.5,-.7,5.6);house('building_tavern_green',15,6.5,-1.55,5.8);house('building_church_yellow',-16,-3,1.5,6);house('building_windmill_blue',10,15,-2.6,5);
  house('building_well_blue',-7,13,.4,2.6);house('building_market_yellow',-11,9,2.2,4.6);
  for(const[n,x,z,w] of[['barrel',12.6,7.6,.9],['barrel',13.3,6.8,.9],['crate_A_big',-8.6,-8,1.1],['crate_B_small',-8,-9.2,.8],['sack',9,-7,.9],['wheelbarrow',-13,6,1.4],['weaponrack',13.4,-5.2,1.8],['flag_red',5.2,-9.4,.6],['flag_red',-3.6,-9,.6]])place(n,x,z,{w,r:rnd()*TAU});
  for(const [x,z] of[[-6,-5.5],[6,-5.5],[-6,6],[6,6],[-3,-17],[6,-17.5],[-19.2,-1.5],[19,5.4],[3.3,19],[-5.4,20.4],[-30,7.4],[30,-3.6],[2.5,-34],[-2.5,36.4]])lampPost(x,z);
  house('building_blacksmith_red',10.5,-6.6,-1.2,4.6);
  for(let i=0;i<44;i++){const a=i/44*TAU,x=Math.sin(a)*21.5,z=Math.cos(a)*21.5;if(pathDist(x,z)<4.5||dist(x,z,POND.x,POND.z)<POND.r+2)continue;place('fence_wood_straight',x,z,{w:3.1,r:a,cast:false})}
})();
/* Lentera Agung */
const greatLantern=(()=>{const g=new THREE.Group();scene.add(g);
  mesh([P(CYL(2.6,3,.5,10),'#8d93a6',0,.45,0),P(CYL(1.8,2,.5,10),'#a9afc0',0,.9,0),P(CYL(.35,.55,2.6,8),'#3a3f5e',0,2.3,0),
    ...[0,1,2,3].map(i=>P(BOX(.12,2,.12),'#d9a441',Math.cos(i*1.57+.78)*.95,4.6,Math.sin(i*1.57+.78)*.95)),
    P(BOX(1.6,.2,1.6),'#d9a441',0,3.6,0),P(BOX(1.6,.2,1.6),'#d9a441',0,5.6,0),P(CONE(1.3,.9,4),'#c2503f',0,6.15,0,{ry:.78})],vmat,g);
  const core=new THREE.Mesh(ICO(.55,0),emissive('#ffb545',1.4));core.position.y=4.6;g.add(core);
  const halo=glow('#ffb545',5,g,.5);halo.position.y=4.6;
  const shards=['#ff6b4a','#ffd23f','#6fd6ff'].map((c,i)=>{const s=new THREE.Mesh(new THREE.OctahedronGeometry(.34),emissive(c,2));const h=glow(c,1.6,s,.8);s.visible=false;g.add(s);return s});
  solid(0,0,3);return{g,core,halo,shards}})();

/* reruntuhan */
(function ruins(){
  const cx=62,cz=6;
  for(let i=0;i<14;i++){const a=i/14*TAU,x=cx+Math.sin(a)*15,z=cz+Math.cos(a)*15;if(pathDist(x,z)<4)continue;
    place(['pillar_decorated','column','pillar','rubble_large'][i%4],x,z,{h:[4.8,3.2,4,1.2][i%4],r:a,tint:'#ffffff',boost:[2.1,1.6,1],sink:.1})}
  place('wall_straight_gate',64,-24,{w:8,boost:[2,1.55,1],sink:.2});
  place('building_destroyed',84,-9,{w:9,boost:[2,1.55,1],r:-.6});place('wall_broken',82,21,{w:7,boost:[1.9,1.45,.95],r:.8});
})();
/* menara gerhana */
const tower=(()=>{const parts=[];place('building_castle_red',0,90,{w:11,tint:'#6a4a9a',r:Math.PI});
  for(let i=0;i<8;i++){const a=i/8*TAU;if(Math.abs(Math.sin(a))<.5&&Math.cos(a)<0)continue;const x=Math.sin(a)*17,z=66+Math.cos(a)*17;parts.push(P(CONE(1,6+i%3,5),'#2a1f45',x,height(x,z)+3,z));solid(x,z,1)}
  mesh(parts);
  const eye=new THREE.Mesh(ICO(1,1),emissive('#b14dff',2.6));eye.position.set(0,18,90);scene.add(eye);const h=glow('#b14dff',9,scene,.7);h.position.copy(eye.position);return{eye,h}})();
/* kemah salju */
(function camp(){const y=height(6,-48);place('tent',9.4,-48,{w:3.6,r:-1.4});mesh([P(CYL(.12,.12,1.2,6),trunk,6,y+.15,-48,{rz:1.57}),P(CYL(.12,.12,1.2,6),trunk,6,y+.15,-48,{rx:1.57})]);
  const f=glow('#ff8a2a',2.4,scene,.9);f.position.set(6,y+.6,-48);lamps.push(f)})();

/* hiasan tiap wilayah */
(function decor(){
  const scatter=(area,list,n,r0,r1,gap=4.2)=>{const a=AREA[area];let made=0;for(let t=0;t<n*8&&made<n;t++){const an=rnd()*TAU,r=r0+rnd()*(r1-r0),x=a.x+Math.sin(an)*r,z=a.z+Math.cos(an)*r;
    if(pathDist(x,z)<gap||height(x,z)<-.3||[[-72,8],[62,-14],[0,-78],[0,72]].some(([u,v])=>dist(x,z,u,v)<7.5))continue;const[name,size,tint]=list[made%list.length];place(name,x,z,{h:size,r:rnd()*TAU,tint,sink:.08});made++}};
  scatter('salju',[['rock_single_A',1.6,'#dbe8ff'],['crate_A_big',1.1],['barrel',1.2],['rock_single_C',1.2,'#cfe0ff'],['wall_broken',2.4,'#c6d8f8']],18,10,24);
  scatter('gerhana',[['wall_broken',2.8,'#9a7ad0'],['rubble_large',1.1,'#a888e0'],['banner_red',2.6,'#c090ff'],['pillar',3.2,'#9a7ad0'],['candle_triple',.9]],20,9,22);
  scatter('hutan',[['rock_single_C',1.1],['sack',.8],['crate_B_small',.8]],6,8,22);
})();

/* pegunungan di cakrawala */
(function horizon(){for(let i=0;i<22;i++){const a=i/22*TAU+.1,r=118+(i%3)*9;place(['mountain_A_grass_trees','mountain_B','mountain_C'][i%3],Math.sin(a)*r,Math.cos(a)*r,{w:30+(i%4)*7,y:-4,r:i*1.7,cast:false})}})();

/* ---------- langit & cahaya ---------- */
const sky=new THREE.Mesh(new THREE.SphereGeometry(170,24,16),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,
  uniforms:{top:{value:C('#4d7fd6')},mid:{value:C('#b9d6ee')},sun:{value:C('#ffd9a0')},dir:{value:new V3(.5,.35,-.6).normalize()},night:{value:0},uTime},
  vertexShader:'varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`uniform vec3 top,mid,sun,dir;uniform float night,uTime;varying vec3 d;
  float h(vec3 p){return fract(sin(dot(p,vec3(12.9,78.2,37.7)))*43758.5);}
  float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);float a=h(i.xyy),b=h((i+vec2(1,0)).xyy),c=h((i+vec2(0,1)).xyy),e=h((i+1.).xyy);return mix(mix(a,b,f.x),mix(c,e,f.x),f.y);}
  void main(){float y=max(d.y,0.);vec3 c=mix(mid,top,pow(y,.6));
  float s=max(dot(d,dir),0.);c+=sun*(pow(s,400.)*3.+pow(s,8.)*.3);
  vec2 q=d.xz/(d.y+.25)*2.2+uTime*.012;float cl=n(q)*.6+n(q*2.3)*.28+n(q*5.1)*.12;c=mix(c,mid*1.25,smoothstep(.55,.8,cl)*smoothstep(.02,.25,d.y)*.7);
  vec3 g=floor(d*160.);c+=night*step(.996,h(g))*smoothstep(.02,.3,d.y)*(0.6+.4*sin(uTime*2.+h(g.zyx)*20.));
  gl_FragColor=vec4(c,1.);}`}));
scene.add(sky);
const hemi=new THREE.HemisphereLight(0xcfe3ff,0x4a5a3a,.75);scene.add(hemi);
const sun=new THREE.DirectionalLight(0xffe2b5,1.25);sun.castShadow=true;sun.shadow.mapSize.setScalar2048;
Object.assign(sun.shadow.camera,{left:-27,right:27,top:27,bottom:-27,near:1,far:120});sun.shadow.bias=-.0005;sun.shadow.normalBias=.04;scene.add(sun,sun.target);
const heroLight=new THREE.PointLight(0xffc36b,.6,14,1.6);scene.add(heroLight);

/* ---------- partikel suasana ---------- */
const motes=(()=>{const N=coarse?220:420,g=new THREE.BufferGeometry(),a=new Float32Array(N*3),seed=[];
  for(let i=0;i<N;i++)seed.push([rr(-24,24),rr(.3,9),rr(-24,24),rr(0,TAU)]);
  g.setAttribute('position',new THREE.BufferAttribute(a,3));
  const m=new THREE.PointsMaterial({map:glowTex,size:.3,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,color:0xfff0b0});
  const p=new THREE.Points(g,m);p.frustumCulled=false;scene.add(p);return{p,a,seed,m,N}})();
function updateMotes(t,cx,cz,area){sky.position.copy(camera.position);sky.visible=area!=='bawah';
  const snow=area==='salju',ember=area==='abu';motes.m.color.set(area==='kubur'?0x7dffb0:area==='mistis'?0xb79cff:area==='badai'?0x9fd0ff:ember?0xff7a2a:snow?0xffffff:area==='gerhana'?0xc77dff:area==='hutan'?0x8dffd0:area==='ruin'?0xffcf7a:0xfff0b0);
  motes.m.size=snow?.22:.3;
  motes.seed.forEach((s,i)=>{const wrap=(v,c)=>((v-c+24)%48+48)%48-24+c;
    const x=wrap(s[0]+Math.sin(t*.4+s[3])*1.5,cx),z=wrap(s[2]+Math.cos(t*.3+s[3])*1.5,cz);
    const y=snow?((s[1]-t*1.3)%9+9)%9:ember?(s[1]+t*.8)%9:s[1]*.6+Math.sin(t+s[3])*.4;
    motes.a.set([x,height(x,z)+y,z],i*3)});
  motes.p.geometry.attributes.position.needsUpdate=true;
}

/* ---------- suasana menurut wilayah dan kemajuan ---------- */
const MOOD={desa:['#4b7fd8','#bcd8ef','#ffe0ae',1.25,0],hutan:['#1f5f78','#79bda3','#d6ffd0',.95,.25],ruin:['#6a7fd0','#d9a874','#ffc478',1.08,0],
  salju:['#2a4a9a','#88a6d8','#cfdcff',.72,.4],bawah:['#0d0a20','#241c44','#ffd9a8',.8,.8],gerhana:['#0e0826','#3f2462','#c06bff',.55,1],abu:['#24070f','#7a2a1c','#ffb080',1.15,.35],
  kubur:['#05090c','#25363a','#8fd6c0',.62,.95],mistis:['#0a0618','#3a2a62','#b79cff',.58,1],badai:['#1a2742','#566f94','#cfe2ff',1.05,.4]};
const mood={top:C('#4b7fd8'),mid:C('#bcd8ef'),sun:C('#ffe0ae'),int:1.2,night:0};
function updateMood(area,progress,dt,force,extra=0){
  const m=MOOD[area],gloom=clamp((force!==undefined?force:clamp(1-progress,0,1))+extra,0,1),k=Math.min(1,dt*1.2);
  const dark=C('#141235'),dmid=C('#4a4478');
  mood.top.lerp(C(m[0]).lerp(dark,gloom*.62),k);mood.mid.lerp(C(m[1]).lerp(dmid,gloom*.55),k);mood.sun.lerp(C(m[2]).lerp(C('#9db0ff'),gloom*.6),k);
  mood.int=lerp(mood.int,m[3]*(1-gloom*.38),k);mood.night=lerp(mood.night,clamp(m[4]+gloom*.75,0,1),k);
  const u=sky.material.uniforms;u.top.value.copy(mood.top).convertSRGBToLinear();u.mid.value.copy(mood.mid).convertSRGBToLinear();u.sun.value.copy(mood.sun).convertSRGBToLinear();u.night.value=mood.night;
  scene.fog.color.copy(mood.mid).convertSRGBToLinear();sun.color.copy(mood.sun);sun.intensity=mood.int;hemi.color.copy(mood.mid).lerp(C('#ffffff'),.45);
  hemi.intensity=(.78-mood.night*.2)*(scene.environment?.62:1);heroLight.intensity=.2+mood.night*1.1;
  lamps.forEach(l=>l.material.opacity=.25+mood.night*.55);
}

/* ---------- pasca-proses: bloom + grading ---------- */
let composer,bloom,finalPass,tier=0,quality='auto',ultra=false;
const TIERS=[{pr:[1.75,2],bloom:true,shadow:1,grass:1},{pr:[1.5,1.5],bloom:true,shadow:.5,grass:.6},{pr:[1.25,1.3],bloom:false,shadow:0,grass:.3}];
function applyTier(n){tier=n;const t=TIERS[n];bloom.enabled=t.bloom;
  for(const rt of[composer.renderTarget1,composer.renderTarget2]){const s=Math.min(ultra&&n===0?8:[4,2,0][n],renderer.capabilities.maxSamples||4);if(rt.samples!==s){rt.samples=s;rt.dispose()}}
  sun.castShadow=t.shadow>0;const size=ultra&&n===0?4096:2048*(t.shadow||1);if(sun.shadow.mapSize.x!==size){sun.shadow.mapSize.setScalar(size);if(sun.shadow.map){sun.shadow.map.dispose();sun.shadow.map=null}}
  grassSets.forEach(m=>m.count=Math.floor(m.userData.full*t.grass));finalPass.uniforms.sharp.value=ultra&&n===0?.35:0;resize()}
/* grafis otomatis: ponsel mulai dari sedang; turun bila dua detik berturut-turut lambat; tingkat hasil penyesuaian diingat */
const autoStart=()=>coarse?1:0;
const fps={t:0,n:0,value:60,calm:0,slow:0,dropped:false,wait:2,tier:autoStart(),ultra:false,up:0,uslow:0,noUltra:false};
function watchFps(raw){
  if(raw>.5||document.hidden){fps.t=fps.n=0;return}
  fps.t+=raw;fps.n++;if(fps.t<1)return;fps.value=fps.n/fps.t;fps.t=fps.n=0;
  if(quality!=='auto'){return}if(fps.wait>0){fps.wait--;return}
  if(ultra&&quality==='auto'){if(fps.value<46){if(++fps.uslow>1){fps.ultra=false;fps.noUltra=true;fps.uslow=0;fps.wait=2;applyQ();savePrefs()}}else fps.uslow=0;return}
  if(fps.value<(tier?40:48)&&tier<2){fps.calm=0;if(++fps.slow>1){fps.dropped=true;autoTier(tier+1)}return}
  fps.slow=0;
  if(tier===0&&!fps.dropped&&!fps.noUltra&&fps.value>57){if(++fps.up>12){fps.up=0;fps.ultra=true;fps.wait=2;applyQ()}}else fps.up=0;
  if(fps.value>55&&tier>0&&!fps.dropped){if(++fps.calm>8)autoTier(tier-1)}else fps.calm=0;
}
function autoTier(n){fps.tier=n;fps.calm=fps.slow=0;fps.wait=2;applyTier(n);savePrefs()}
function setupComposer(){
  const rt=new THREE.WebGLRenderTarget(4,4,{type:THREE.HalfFloatType,samples:4});
  composer=new THREE.EffectComposer(renderer,rt);
  composer.addPass(new THREE.RenderPass(scene,camera));
  bloom=new THREE.UnrealBloomPass(new THREE.Vector2(256,256),.55,.45,.82);composer.addPass(bloom);
  finalPass=new THREE.ShaderPass({uniforms:{tDiffuse:{value:null},flash:{value:0},tint:{value:new V3(1,1,1)},sat:{value:1},low:{value:0},sharp:{value:0},px:{value:new THREE.Vector2(1/1280,1/720)}},
    vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`uniform sampler2D tDiffuse;uniform float flash,sat,low,sharp;uniform vec2 px;uniform vec3 tint;varying vec2 v;
    void main(){vec3 c=texture2D(tDiffuse,v).rgb;
    if(sharp>0.){vec3 n=(texture2D(tDiffuse,v+vec2(px.x,0.)).rgb+texture2D(tDiffuse,v-vec2(px.x,0.)).rgb+texture2D(tDiffuse,v+vec2(0.,px.y)).rgb+texture2D(tDiffuse,v-vec2(0.,px.y)).rgb)*.25;c=max(c+sharp*(c-n),0.);}
    c*=.7;
    c=(c*(2.3*c+.04))/(c*(2.2*c+.55)+.12);            /* filmic */
    c=pow(c,vec3(1./2.1));float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,1.2*sat);c*=tint;c=mix(c,c*c*(3.-2.*c),.22);
    c+=vec3(-.012,.0,.028)*(1.-l)+vec3(.022,.008,-.014)*l;
    vec2 q=v-.5;c*=1.-dot(q,q)*.62;c=mix(c,c*vec3(1.3,.5,.45),low*smoothstep(.5,1.05,length(q)*1.5));c+=flash;c+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)/255.;gl_FragColor=vec4(c,1.);}`});
  composer.addPass(finalPass);
}
setupComposer();
/* warna ditulis dalam sRGB; ubah ke linear agar pencahayaan benar */
function linearize(){scene.traverse(o=>{const g=o.geometry,at=g&&g.attributes.color;if(at&&!g.userData.lin&&!at.lin){const a=at.array;for(let i=0;i<a.length;i++)a[i]=Math.pow(a[i],2.2);at.lin=true}})}
function resize(){
  const w=$('game').clientWidth,h=$('game').clientHeight;if(!w||!h)return;
  const pr=Math.min(devicePixelRatio,ultra&&tier===0?(coarse?2.25:2.5):TIERS[tier].pr[coarse?0:1]);
  renderer.setPixelRatio(pr);renderer.setSize(w,h,false);composer.setPixelRatio(pr);composer.setSize(w,h);finalPass.uniforms.px.value.set(1/(w*pr),1/(h*pr));
  camera.aspect=w/h;camera.fov=typeof camFov==='function'?camFov():w<h?50:40;camera.updateProjectionMatrix();
}
