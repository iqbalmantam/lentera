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
