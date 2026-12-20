/* ---------- efek jurus andalan: Kubah Es (tombol putar) dan Bintang Api (tombol petir) ---------- */
const vfx=[];
/* material dipakai ulang: membuang material terakhir yang memakai satu shader membuang programnya, dan jurus berikutnya harus mengompilnya lagi (patah-patah) */
const matPool={};
function poolMat(key,make){const p=matPool[key]||(matPool[key]=[]),m=p.pop()||make();m.userData.pool=key;return m}
function vfxFree(m){const k=m.userData.pool,p=k&&matPool[k];if(p&&p.length<24)p.push(m);else m.dispose()}
/* geometri sekali pakai (cinema.js) ikut dibuang agar memori GPU tidak menumpuk; geometri bersama bertanda keep, sprite memakai geometri milik three */
function vfxDrop(c){if(c.material)vfxFree(c.material);if(c.geometry&&!c.isSprite&&!c.geometry.userData.keep)c.geometry.dispose()}
function vfxAdd(dur,objs,update){for(const o of objs)scene.add(o);vfx.push({t:0,dur,objs,update})}
function vfxUpdate(dt){cinemaUpdate(dt);for(let i=vfx.length-1;i>=0;i--){const f=vfx[i];f.t+=dt;const k=Math.min(1,f.t/f.dur);f.update(k,f.t);
  if(k>=1){for(const o of f.objs){scene.remove(o);o.traverse(vfxDrop)}vfx.splice(i,1)}}}
function softTex(stops,w,h){const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');g.translate(w/2,h*.62);g.scale(1,h/w);
  const r=g.createRadialGradient(0,0,0,0,0,w*.5);stops.forEach(([p,col])=>r.addColorStop(p,col));g.fillStyle=r;g.fillRect(-w/2,-w,w,w*2);return new THREE.CanvasTexture(c)}
const flameTex=softTex([[0,'rgba(255,250,210,1)'],[.25,'rgba(255,165,20,1)'],[.6,'rgba(230,50,0,.85)'],[1,'rgba(160,20,0,0)']],64,128);
const mistTex=softTex([[0,'rgba(235,250,255,.95)'],[.4,'rgba(130,200,255,.45)'],[1,'rgba(60,130,255,0)']],64,64);
function sprite(map,add=true){const m=poolMat('s'+map.uuid+add,()=>new THREE.SpriteMaterial({map,transparent:true,depthWrite:false,blending:add?THREE.AdditiveBlending:THREE.NormalBlending}));m.opacity=1;return new THREE.Sprite(m)}
const domeGeo=new THREE.SphereGeometry(1,40,20,0,Math.PI*2,0,Math.PI/2),
  shardGeo=new THREE.ConeGeometry(.22,1,5).translate(0,.5,0),
  floorGeo=new THREE.CircleGeometry(1,40).rotateX(-Math.PI/2);
const flat=(color,o,add=true)=>{const m=poolMat('f'+color+add,()=>new THREE.MeshBasicMaterial({color:C(color),transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:add?THREE.AdditiveBlending:THREE.NormalBlending}));m.opacity=o;return m};
const crackGeo=new THREE.PlaneGeometry(1,.6).translate(.5,0,0).rotateX(-Math.PI/2);
for(const g of[domeGeo,shardGeo,floorGeo,crackGeo])g.userData.keep=1;
/* kubah air: tepi menyala (fresnel) dan permukaan beriak */
function domeMat(){const m=poolMat('dome',makeDomeMat);m.uniforms.t.value=0;m.uniforms.a.value=1;return m}
function makeDomeMat(){return new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,uniforms:{t:{value:0},a:{value:1}},
  vertexShader:`uniform float t;varying vec3 p,n,v;void main(){p=position;float w=sin(p.x*7.+t*9.)*sin(p.z*6.-t*7.)*sin(p.y*8.+t*5.);vec4 m=modelViewMatrix*vec4(position*(1.+w*.07),1.);n=normalize(normalMatrix*normal);v=-m.xyz;gl_Position=projectionMatrix*m;}`,
  fragmentShader:`uniform float t,a;varying vec3 p,n,v;void main(){float rim=pow(1.-abs(dot(normalize(n),normalize(v))),2.);float s=sin(atan(p.z,p.x)*5.+p.y*9.-t*8.)*sin(p.y*14.+p.x*6.+t*4.);float foam=smoothstep(.45,1.,s);vec3 c=mix(vec3(.02,.25,.8),vec3(.85,.97,1.),clamp(rim+foam*.6,0.,1.));gl_FragColor=vec4(c,clamp(rim*.95+foam*.6+.12,0.,1.)*a);}`})}
function vfxFrost(x,z,R){
  const y=height(x,z),dome=new THREE.Mesh(domeGeo,domeMat()),floor=new THREE.Mesh(floorGeo,flat('#1565c8',.4,false));
  dome.position.set(x,y+.05,z);floor.position.set(x,y+.14,z);
  vfxAdd(1.05,[dome,floor],(k,t)=>{const grow=1-Math.pow(1-Math.min(1,k/.35),3),out=Math.max(0,(k-.62)/.38);
    const s=Math.max(.1,R*grow*(1+out*.25));dome.scale.set(s,s*.72*(1-out*.4),s);dome.rotation.y=t*1.6;dome.material.uniforms.t.value=t;dome.material.uniforms.a.value=1-out;
    floor.scale.setScalar(s);floor.material.opacity=.45*(1-out)});
  later(.3,()=>{const shards=[],mists=[],N=quality==='ringan'?10:18;
    for(let i=0;i<N;i++){const a=i/N*TAU+rr(-.15,.15),d=R*rr(.55,.95),s=new THREE.Mesh(shardGeo,flat(i%3?'#2f9bff':'#e8faff',.92,false)),px=x+Math.cos(a)*d,pz=z+Math.sin(a)*d;
      s.position.set(px,height(px,pz),pz);s.rotation.set(Math.sin(a)*.45,0,-Math.cos(a)*.45);s.userData.h=rr(1.1,2.4);shards.push(s)}
    for(let i=0;i<N;i++){const m=sprite(mistTex);m.userData.a=i/N*TAU;mists.push(m)}
    vfxAdd(1,[...shards,...mists],k=>{const up=Math.min(1,k/.18),out=Math.max(0,(k-.6)/.4);
      for(const s of shards){s.scale.set(1+up*.4,Math.max(.01,s.userData.h*up*(1-out)),1+up*.4);s.material.opacity=.85*(1-out)}
      for(const m of mists){const a=m.userData.a+k*1.4,d=R*(.85+k*.55);m.position.set(x+Math.cos(a)*d,y+.5+k*.9,z+Math.sin(a)*d);m.scale.setScalar(1.4+k*2.2);m.material.opacity=.7*(1-k)}});
    shockwave(x,z,'#dff6ff',R+1.2,.5);burst(x,y+1.4,z,'#bfe8ff',quality==='ringan'?16:36,8);shake=Math.max(shake,.3)});
}
/* enam retakan api menjalar dari titik sasaran */
function vfxFireStar(x,z){
  const y=height(x,z),ARM=6,N=quality==='ringan'?5:8,flames=[],cracks=[],spin=rr(0,TAU);
  const scorch=new THREE.Mesh(floorGeo,flat('#2a0800',.8,false));scorch.position.set(x,y+.12,z);
  for(let i=0;i<ARM;i++){const a=spin+i/ARM*TAU;
    const c=new THREE.Mesh(crackGeo,flat('#e83c00',.95,false));c.position.set(x,y+.2,z);c.rotation.y=-a;cracks.push(c);
    for(let j=1;j<=N;j++){const f=sprite(flameTex,j%3===0),d=j*.72,off=rr(-.25,.25),px=x+Math.cos(a)*d-Math.sin(a)*off,pz=z+Math.sin(a)*d+Math.cos(a)*off;
      f.center.set(.5,.12);f.position.set(px,height(px,pz)+.1,pz);f.userData={at:j/N*.28,w:rr(1.2,1.8)*(1-j/N*.4),h:rr(2.3,3.6)*(1-j/N*.45),p:rr(0,9)};flames.push(f)}}
  const core=sprite(flameTex,false);core.center.set(.5,.12);core.position.set(x,y,z);
  vfxAdd(1.5,[scorch,...cracks,core,...flames],(k,t)=>{const out=Math.max(0,(k-.65)/.35),len=Math.min(1,k/.28)*(N*.72+.4);
    scorch.scale.setScalar(.5+Math.min(1,k*5)*2);scorch.material.opacity=.7*(1-out);
    for(const c of cracks){c.scale.set(Math.max(.01,len),1,1);c.material.opacity=(1-out)*(.75+Math.sin(t*30)*.2)}
    const col=Math.max(0,1-k*2.2);core.scale.set(2+col*2,1+col*7,1);core.material.opacity=Math.max(.001,1-k*1.4);
    for(const f of flames){const u=f.userData,g=Math.min(1,Math.max(0,(k-u.at)/.1)),fl=1+Math.sin(t*22+u.p)*.18;
      f.scale.set(u.w*g*(1-out*.5)+.001,u.h*g*fl*(1-out)+.001,1);f.material.opacity=g*(1-out)}});
  burst(x,y+.5,z,'#ffb02e',quality==='ringan'?16:40,9);shockwave(x,z,'#ff7a1a',5.2,.45);shake=Math.max(shake,.45);
}

/* ---------- efek jurus per kelas: tiap kelas punya bentuk, warna, dan gerak sendiri ----------
   hanya memakai material dasar dan geometri bersama (tanpa shader baru), jadi tidak ada patah-patah saat pertama dipakai */
const vArc=new THREE.RingGeometry(.84,1,28,1,0,Math.PI*.6).rotateX(-Math.PI/2),
  vRing=new THREE.RingGeometry(.9,1,64).rotateX(-Math.PI/2),
  vPenta=new THREE.RingGeometry(.88,1,5).rotateX(-Math.PI/2),
  vBeam=new THREE.BoxGeometry(1,1,1).translate(0,0,.5),
  vColumn=new THREE.CylinderGeometry(1,1,1,20,1,true).translate(0,.5,0),
  vRock=new THREE.ConeGeometry(.3,1,5).translate(0,.5,0);
for(const g of[vArc,vRing,vPenta,vBeam,vColumn,vRock])g.userData.keep=1;
const vEase=k=>1-Math.pow(1-k,3);
const dustTex=softTex([[0,'rgba(205,165,115,.8)'],[.5,'rgba(150,115,80,.4)'],[1,'rgba(100,75,50,0)']],64,64);
const glintTex=softTex([[0,'rgba(255,255,240,1)'],[.3,'rgba(255,225,130,.7)'],[1,'rgba(255,190,60,0)']],64,64);
const starTex=softTex([[0,'rgba(255,250,255,1)'],[.3,'rgba(195,145,255,.85)'],[1,'rgba(110,60,255,0)']],64,64);
const lite=()=>quality==='ringan';
const sunHeight=(x,z)=>height(x,z);

/* KSATRIA, jurus 1: tebasan cahaya emas berputar keluar, dikelilingi tiang cahaya */
function vfxLight(x,z,R){
  const y=height(x,z),arcs=[],blades=[],B=lite()?8:14;
  const floor=new THREE.Mesh(floorGeo,flat('#ffcf5a',.2)),halo=new THREE.Mesh(vRing,flat('#fff3c4',.9)),core=sprite(glintTex);
  floor.position.set(x,y+.12,z);halo.position.set(x,y+.16,z);core.position.set(x,y+1,z);
  for(let i=0;i<3;i++){const a=new THREE.Mesh(vArc,flat(i%2?'#fff3c4':'#ffd35a',.95));a.userData.a=i/3*TAU;arcs.push(a)}
  for(let i=0;i<B;i++){const a=i/B*TAU,px=x+Math.cos(a)*R*.88,pz=z+Math.sin(a)*R*.88,b=new THREE.Mesh(shardGeo,flat(i%2?'#fff3c4':'#ffd35a',.9));b.position.set(px,height(px,pz),pz);b.userData.h=rr(2,3.4);blades.push(b)}
  vfxAdd(.9,[floor,halo,core,...arcs,...blades],(k,t)=>{const g=vEase(Math.min(1,k/.4)),out=Math.max(0,(k-.55)/.45),up=Math.min(1,Math.max(0,(k-.2)/.25));
    floor.scale.setScalar(Math.max(.1,R*g));floor.material.opacity=.22*(1-out);
    halo.scale.setScalar(Math.max(.1,R*g*1.02));halo.material.opacity=.9*(1-k);
    arcs.forEach((a,i)=>{a.scale.setScalar(Math.max(.1,R*(.35+.65*g)));a.rotation.y=a.userData.a+k*7;a.position.set(x,y+.3+i*.12+k*.6,z);a.material.opacity=.95*(1-out)});
    for(const b of blades){b.scale.set(.8,Math.max(.01,b.userData.h*up*(1-out)),.8);b.material.opacity=.9*(1-out)}
    core.scale.setScalar(1.5+g*3.2);core.material.opacity=Math.max(.001,.85-k*1.8)});
  burst(x,y+1,z,'#ffd35a',lite()?14:34,8);shockwave(x,z,'#fff3c4',R+.8,.45);shake=Math.max(shake,.3);
}
/* BARBAR, jurus 1: pusaran kapak berapi dan debu */
function vfxWhirl(x,z,R){
  const y=height(x,z),slashes=[],flames=[],dust=[],F=lite()?10:18,D=lite()?8:14;
  const scorch=new THREE.Mesh(floorGeo,flat('#2a0c04',.7,false));scorch.position.set(x,y+.12,z);
  for(let i=0;i<4;i++){const s=new THREE.Mesh(vArc,flat(i%2?'#ff7a1a':'#e2260a',.95));s.userData={a:i/4*TAU,l:i%2?.8:1};slashes.push(s)}
  for(let i=0;i<F;i++){const f=sprite(flameTex,true);f.center.set(.5,.12);f.userData={a:i/F*TAU,r:rr(.5,1),h:rr(1.6,2.8),p:rr(0,9)};flames.push(f)}
  for(let i=0;i<D;i++){const m=sprite(dustTex,false);m.userData={a:i/D*TAU+rr(-.2,.2),r:rr(.7,1)};dust.push(m)}
  vfxAdd(1,[scorch,...slashes,...flames,...dust],(k,t)=>{const g=vEase(Math.min(1,k/.35)),out=Math.max(0,(k-.6)/.4);
    scorch.scale.setScalar(Math.max(.1,R*.9*g));scorch.material.opacity=.6*(1-out);
    for(const s of slashes){const u=s.userData;s.scale.setScalar(Math.max(.1,R*(.5+.5*g)*u.l));s.rotation.y=u.a+t*14;s.position.set(x,y+.35+Math.sin(t*10+u.a)*.12,z);s.material.opacity=.95*(1-out)}
    for(const f of flames){const u=f.userData,a=u.a+t*9,d=R*u.r*(.4+.6*g),fl=1+Math.sin(t*22+u.p)*.2;f.position.set(x+Math.cos(a)*d,y+.1+k*u.h*.35,z+Math.sin(a)*d);f.scale.set(1.3*g+.001,u.h*g*fl*(1-out*.6)+.001,1);f.material.opacity=g*(1-out)}
    for(const m of dust){const u=m.userData,a=u.a+t*4,d=R*(.6+.5*k)*u.r;m.position.set(x+Math.cos(a)*d,y+.4+k*.9,z+Math.sin(a)*d);m.scale.setScalar(1.6+k*2.4);m.material.opacity=.55*(1-k)}});
  burst(x,y+.6,z,'#ff7a1a',lite()?16:36,9);shockwave(x,z,'#e2360a',R+.8,.45);shake=Math.max(shake,.5);
}
/* PEMANAH, jurus 1: semburat panah ke segala arah dan hujan panah jatuh dari langit */
function vfxVolley(x,z,R,face=0){
  const y=height(x,z),N=14,streaks=[],rain=[],M=lite()?10:20;
  const ring=new THREE.Mesh(vRing,flat('#e8ffd0',.9));ring.position.set(x,y+.2,z);
  for(let i=0;i<N;i++){const s=new THREE.Mesh(crackGeo,flat(i%2?'#ffe9a8':'#ffffff',.95));s.position.set(x,y+.3,z);s.rotation.y=face+i/N*TAU-Math.PI/2;streaks.push(s)}
  for(let i=0;i<M;i++){const a=rr(0,TAU),d=R*Math.sqrt(rr(.04,1)),px=x+Math.cos(a)*d,pz=z+Math.sin(a)*d,m=new THREE.Mesh(shardGeo,flat('#fff0b0',.95));m.rotation.x=Math.PI;m.scale.set(.5,1.6,.5);m.userData={px,pz,gy:height(px,pz),at:rr(0,.4)};m.position.set(px,y+99,pz);rain.push(m)}
  vfxAdd(1.1,[ring,...streaks,...rain],(k,t)=>{const g=vEase(Math.min(1,k/.3)),out=Math.max(0,(k-.7)/.3);
    ring.scale.setScalar(Math.max(.1,R*g));ring.material.opacity=.9*(1-k);
    for(const s of streaks){s.scale.set(Math.max(.01,R*g),1,.5);s.material.opacity=.95*(1-Math.min(1,k*1.5))}
    for(const m of rain){const u=m.userData,f=Math.min(1,Math.max(0,(k-u.at)/.22));m.position.y=f<=0?y+99:u.gy+1.6+(1-f*f)*9;m.material.opacity=f>0?.95*(1-out):0}});
  burst(x,y+1,z,'#e8ffd0',lite()?12:26,8);shockwave(x,z,'#ffe9a8',R+.6,.4);shake=Math.max(shake,.25);
}
/* sinar tipis dari satu titik ke arah tertentu (sinar Ksatria dan tembusan Pemanah) */
function vfxRay(x,z,face,len,w,c1,c2,dur=.5){
  const y=height(x,z)+1.1,a=new THREE.Mesh(vBeam,flat(c1,.9)),b=new THREE.Mesh(vBeam,flat(c2,1));
  for(const m of[a,b]){m.position.set(x,y,z);m.rotation.y=face}
  vfxAdd(dur,[a,b],k=>{const g=vEase(Math.min(1,k/.2)),out=Math.max(0,(k-.3)/.7),s=Math.max(.001,1-out);
    a.scale.set(w*s,w*s,len*g);b.scale.set(w*.4*s,w*.4*s,len*g);a.material.opacity=.85*s;b.material.opacity=s});
}
function vfxColumn(x,z,color,r,h,dur=.7){
  const y=height(x,z),c=new THREE.Mesh(vColumn,flat(color,.7)),halo=new THREE.Mesh(vRing,flat('#ffffff',.9)),floor=new THREE.Mesh(floorGeo,flat(color,.4));
  c.position.set(x,y,z);halo.position.set(x,y+.18,z);floor.position.set(x,y+.14,z);
  vfxAdd(dur,[c,halo,floor],k=>{const g=vEase(Math.min(1,k/.25)),out=Math.max(0,(k-.4)/.6);
    c.scale.set(r*(1-out*.7)+.001,h*g,r*(1-out*.7)+.001);c.material.opacity=.7*(1-out);
    halo.scale.setScalar(Math.max(.1,r*2.4*g));halo.material.opacity=.9*(1-k);floor.scale.setScalar(Math.max(.1,r*2.6*g));floor.material.opacity=.4*(1-out)});
}
/* KSATRIA, jurus 2: sinar Lentera menyambar dari pahlawan ke sasaran, tiang cahaya di titik kena */
function vfxSinar(tx,tz){
  const dx=tx-H.x,dz=tz-H.z,len=Math.max(5,Math.min(17,Math.hypot(dx,dz)));
  vfxRay(H.x,H.z,Math.atan2(dx,dz),len,.7,'#ffd35a','#ffffff',.55);
  vfxColumn(tx,tz,'#ffd35a',1.1,7,.8);burst(tx,height(tx,tz)+1,tz,'#ffe9a8',lite()?14:32,8);shockwave(tx,tz,'#fff3c4',3.6,.45);shake=Math.max(shake,.4);
}
/* BARBAR, jurus 2: batu runcing menyembul dan retakan membara di tiap hentakan */
function vfxRocks(x,z,r){
  const y=height(x,z),N=lite()?6:9,P=lite()?3:5,rocks=[],cracks=[],dust=[];
  for(let i=0;i<N;i++){const a=i/N*TAU+rr(-.2,.2),d=r*rr(.5,1),px=x+Math.cos(a)*d,pz=z+Math.sin(a)*d,m=new THREE.Mesh(vRock,flat(i%3?'#7a5a3c':'#9a7a52',1,false));
    m.position.set(px,height(px,pz)-.1,pz);m.rotation.set(Math.sin(a)*.4,0,-Math.cos(a)*.4);m.userData.h=rr(1.2,2.4)*(r/2.7);rocks.push(m)}
  for(let i=0;i<6;i++){const c=new THREE.Mesh(crackGeo,flat('#ff6a1a',.95));c.position.set(x,y+.16,z);c.rotation.y=-(i/6*TAU+rr(-.2,.2));cracks.push(c)}
  for(let i=0;i<P;i++){const m=sprite(dustTex,false);m.userData.a=i/P*TAU;dust.push(m)}
  vfxAdd(.75,[...rocks,...cracks,...dust],k=>{const up=Math.min(1,k/.16),out=Math.max(0,(k-.55)/.45);
    for(const m of rocks){m.scale.set(1,Math.max(.01,m.userData.h*up*(1-out*.9)),1);m.material.opacity=1-out*.6}
    for(const c of cracks){c.scale.set(Math.max(.01,r*Math.min(1,k/.2)),1,1);c.material.opacity=.95*(1-out)}
    for(const m of dust){const a=m.userData.a+k*2,d=r*.6*(.5+k);m.position.set(x+Math.cos(a)*d,y+.5+k*1.1,z+Math.sin(a)*d);m.scale.setScalar(1.4+k*2);m.material.opacity=.5*(1-k)}});
}
/* PENYIHIR, jurus 2: lingkaran sihir ungu dan bintang jatuh dari langit */
function vfxStarfall(tx,tz,n){
  const y=height(tx,tz),R=3.6,stars=[],S=Math.min(n+3,lite()?7:11);
  const floor=new THREE.Mesh(floorGeo,flat('#3a1a78',.45)),r1=new THREE.Mesh(vRing,flat('#b98cff',.9)),p1=new THREE.Mesh(vPenta,flat('#e5d2ff',.9)),p2=new THREE.Mesh(vPenta,flat('#b98cff',.8));
  for(const m of[floor,r1,p1,p2])m.position.set(tx,y+.14,tz);p2.rotation.y=Math.PI/5;
  for(let i=0;i<S;i++){const a=rr(0,TAU),d=R*Math.sqrt(rr(.03,1)),px=tx+Math.cos(a)*d,pz=tz+Math.sin(a)*d,head=sprite(starTex),t1=sprite(starTex),t2=sprite(starTex);
    head.userData={px,pz,gy:height(px,pz),at:rr(0,.5),hit:false,t1,t2};stars.push(head)}
  const tails=stars.flatMap(s=>[s.userData.t1,s.userData.t2]);
  vfxAdd(1.2,[floor,r1,p1,p2,...stars,...tails],(k,t)=>{const g=vEase(Math.min(1,k/.25)),out=Math.max(0,(k-.75)/.25);
    floor.scale.setScalar(Math.max(.1,R*g));floor.material.opacity=.45*(1-out);
    r1.scale.setScalar(Math.max(.1,R*g));r1.rotation.y=t*1.2;r1.material.opacity=.9*(1-out);
    p1.scale.setScalar(Math.max(.1,R*.82*g));p1.rotation.y=-t*1.6;p1.material.opacity=.9*(1-out);
    p2.scale.setScalar(Math.max(.1,R*.82*g));p2.rotation.y=Math.PI/5-t*1.6;p2.material.opacity=.8*(1-out);
    for(const s of stars){const u=s.userData,f=(k*1.2-u.at)/.28;
      if(f<=0){s.material.opacity=u.t1.material.opacity=u.t2.material.opacity=0;continue}
      const q=Math.min(1,f),px=u.px+(1-q)*6,py=u.gy+.3+(1-q)*14,pz=u.pz+(1-q)*4;
      s.position.set(px,py,pz);u.t1.position.set(px+.9,py+1.8,pz+.6);u.t2.position.set(px+1.8,py+3.6,pz+1.2);
      const vis=q<1?1:Math.max(0,1-(f-1)*4);s.scale.setScalar(1.3);u.t1.scale.setScalar(.9);u.t2.scale.setScalar(.6);
      s.material.opacity=vis;u.t1.material.opacity=.7*vis;u.t2.material.opacity=.4*vis;
      if(q>=1&&!u.hit){u.hit=true;burst(u.px,u.gy+.4,u.pz,'#c9a8ff',lite()?4:8,5);shockwave(u.px,u.pz,'#b98cff',1.5,.3)}}});
  shake=Math.max(shake,.3);
}
/* PEMANAH, jurus 2: tembusan angin kehijauan memanjang dengan riak di sepanjang garis */
function vfxPierce(x,z,face){
  const y=height(x,z),fx=Math.sin(face),fz=Math.cos(face),rings=[];
  vfxRay(x,z,face,16,.32,'#7dfff0','#ffffff',.55);
  for(let i=0;i<4;i++){const m=new THREE.Mesh(vRing,flat('#7dfff0',.9)),d=3+i*3,px=x+fx*d,pz=z+fz*d;m.position.set(px,height(px,pz)+.2,pz);m.userData.at=i*.1;rings.push(m)}
  vfxAdd(.7,rings,k=>{for(const m of rings){const f=Math.min(1,Math.max(0,(k-m.userData.at)/.5));m.scale.setScalar(Math.max(.1,.3+f*1.4));m.material.opacity=.9*(1-f)}});
  burst(x+fx*14,y+1,z+fz*14,'#7dfff0',lite()?10:20,7);burst(x,y+1,z,'#e8fff8',lite()?6:12,5);shake=Math.max(shake,.2);
}
const SKILL_FX={
  ksatria:{spin:vfxLight,flashS:'#fff0c0',markS:'#ffe08a',flash:'#fff0c0',mark:'#3a2a00'},
  barbar:{spin:vfxWhirl,flashS:'#ff9a6a',markS:'#d8501a',flash:'#ffb070',mark:'#2a1204'},
  penyihir:{spin:vfxFrost,flashS:'#cfeaff',markS:'#bfe6ff',flash:'#d2b8ff',mark:'#1a0a38'},
  pemanah:{spin:vfxVolley,flashS:'#eaffd0',markS:'#d8ffa8',flash:'#aefff4',mark:'#04282a'}
};
