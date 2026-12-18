
/* ================= SUASANA: berkas cahaya, warna per wilayah, peringatan nyawa rendah ================= */
const shaftTex=(()=>{const W=32,Hh=128,c=document.createElement('canvas');c.width=W;c.height=Hh;const x=c.getContext('2d'),d=x.createImageData(W,Hh);
  for(let j=0;j<Hh;j++)for(let i=0;i<W;i++){const u=Math.sin(Math.PI*i/(W-1)),v=Math.sin(Math.PI*j/(Hh-1)),a=Math.pow(u,2)*Math.pow(v,1.4)*255,o=(j*W+i)*4;d.data[o]=d.data[o+1]=d.data[o+2]=255;d.data[o+3]=a}
  x.putImageData(d,0,0);const t=new THREE.CanvasTexture(c);return t})();
const SHAFT_D=SUN_OFF.clone().normalize(),SHAFT_Q=new THREE.Quaternion().setFromUnitVectors(new V3(0,1,0),SHAFT_D);
const shafts=[];
for(let i=0;i<9;i++){const g=new THREE.Group(),m=new THREE.MeshBasicMaterial({map:shaftTex,color:0xffe6b0,transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false,fog:false,side:THREE.DoubleSide});
  for(const r of[0,1.57]){const p=new THREE.Mesh(new THREE.PlaneGeometry(3.2,20),m);p.rotation.y=r;g.add(p)}
  g.quaternion.copy(SHAFT_Q);g.visible=false;scene.add(g);shafts.push({g,m,cell:null,h:0})}
const GRADE={desa:[1,1,1,1],hutan:[.97,1.03,.96,1.08],ruin:[1.02,.98,.94,.95],salju:[.94,1,1.08,.9],pantai:[1.04,1,.96,1.1],bawah:[.95,.97,1.06,.9],abu:[1.12,.95,.86,1.12],kubur:[.9,1.04,1,.6],badai:[.9,.98,1.12,.88],mistis:[.95,.88,1.16,.85]};
const _tg=new V3(1,1,1);let satNow=1,lowT=0;const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
const SHAFT_AREA={desa:.8,hutan:1,ruin:.6,salju:.5,pantai:.7,abu:0,bawah:0,kubur:.5,mistis:.45,badai:0};
/* kunang-kunang malam hari di desa dan hutan */
const FF_N=coarse?28:56,ffGeo=new THREE.BufferGeometry(),ffPos=new Float32Array(FF_N*3),ffSeed=Array.from({length:FF_N},()=>[rr(-16,16),rr(.4,2.6),rr(-16,16),rr(0,TAU),rr(.4,1.1)]);
ffGeo.setAttribute('position',new THREE.BufferAttribute(ffPos,3));
const ffMat=new THREE.PointsMaterial({map:glowTex,size:.85,transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false,color:0xd8ff7a,fog:false});
const fireflies=new THREE.Points(ffGeo,ffMat);fireflies.frustumCulled=false;fireflies.visible=false;scene.add(fireflies);
function atmosTick(dt){
  if(!playing)return;
  const g=GRADE[curArea]||GRADE.desa,k=Math.min(1,dt*1.2),night=nightK*.5;
  _tg.set(g[0]*(1-night*.1),g[1]*(1-night*.04),g[2]*(1+night*.1));
  const tint=finalPass.uniforms.tint.value;tint.lerp(_tg,k);satNow=lerp(satNow,g[3]*(1-night*.18),k);finalPass.uniforms.sat.value=satNow;
  /* nyawa rendah: tepi layar memerah dan berdenyut pelan */
  const frac=H.hp>0?H.hp/stat.maxHp:1,base=clamp((.34-frac)/.24,0,1);lowT+=dt;
  finalPass.uniforms.low.value=base*(calm?.7:.55+.3*Math.sin(lowT*6));
  /* kilau air */
  uGlint.value=lerp(uGlint.value,(1-nightK*.65)*(1-wx.k)*(1-wx.f*.6)*(tier<2?1:.6),k);
  /* kunang-kunang */
  const ffK=tier<2&&!Dun&&(curArea==='desa'||curArea==='hutan')?nightK*(1-wx.k):0;fireflies.visible=ffK>.05;
  if(fireflies.visible){ffMat.opacity=ffK*(.6+.25*Math.sin(T*2.1));for(let i=0;i<FF_N;i++){const q=ffSeed[i],t=T*q[4]*.5+q[3];
    let x=(q[0]+Math.sin(t)*1.6)-(H.x%32),z=(q[2]+Math.cos(t*.8)*1.6)-(H.z%32);x=((x+16)%32+32)%32-16;z=((z+16)%32+32)%32-16;
    ffPos[i*3]=H.x+x;ffPos[i*3+2]=H.z+z;ffPos[i*3+1]=height(H.x+x,H.z+z)+q[1]+Math.sin(t*1.7)*.35}ffGeo.attributes.position.needsUpdate=true}
  /* berkas cahaya */
  const on=tier<2&&!Dun&&!(cine>0);let str=0;
  if(on){const a=SHAFT_AREA[curArea]??.5,moon=curArea==='kubur'||curArea==='mistis';str=a*(moon?1:(1-nightK)*(1-wx.k)*(1-wx.f*.6))}
  const col=curArea==='kubur'?0x9fe0c8:curArea==='mistis'?0xb79cff:null;
  const cx=Math.floor(H.x/18),cz=Math.floor(H.z/18);let n=0;
  for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){const s=shafts[n++],gx=cx+i,gz=cz+j,hh=hash(gx*3.7,gz*5.3);
    if(!s.cell||s.cell[0]!==gx||s.cell[1]!==gz){s.cell=[gx,gz];s.h=hh;const x=(gx+hash(gz,gx+1))*18,z=(gz+hash(gx+2,gz))*18;s.g.position.set(x+SHAFT_D.x*8,height(x,z)+SHAFT_D.y*8,z+SHAFT_D.z*8)}
    const show=str>.02&&s.h>.4;s.g.visible=show;if(show){s.m.color.setHex(col||0xffe6b0);s.m.opacity=str*.24*(.7+.3*Math.sin(T*.35+s.h*20))*smooth(.4,.7,s.h)}}
}
