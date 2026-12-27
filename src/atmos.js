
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
/* cuaca khas wilayah: badai salju, badai abu, petir, tanah basah, daun dan kelopak berguguran */
const SP_N=coarse?220:420,spPos=new Float32Array(SP_N*3),spSeed=Array.from({length:SP_N},()=>[rr(-20,20),rr(0,14),rr(-20,20),rr(0,TAU),rr(.6,1.4)]);
const spGeo=new THREE.BufferGeometry();spGeo.setAttribute('position',new THREE.BufferAttribute(spPos,3));
const spMat=new THREE.PointsMaterial({map:glowTex,size:.34,transparent:true,opacity:0,depthWrite:false,fog:false,color:0xffffff});
const stormP=new THREE.Points(spGeo,spMat);stormP.frustumCulled=false;stormP.visible=false;scene.add(stormP);
const LF_N=coarse?36:70,lfPos=new Float32Array(LF_N*3),lfCol=new Float32Array(LF_N*3),lfSeed=Array.from({length:LF_N},()=>[rr(-18,18),rr(0,9),rr(-18,18),rr(0,TAU),rr(.6,1.3)]);
const lfGeo=new THREE.BufferGeometry();lfGeo.setAttribute('position',new THREE.BufferAttribute(lfPos,3));lfGeo.setAttribute('color',new THREE.BufferAttribute(lfCol,3));
const lfTex=(()=>{const c=document.createElement('canvas');c.width=c.height=32;const x=c.getContext('2d');x.fillStyle='#fff';x.beginPath();x.ellipse(16,16,13,7,.6,0,TAU);x.fill();return new THREE.CanvasTexture(c)})();
const lfMat=new THREE.PointsMaterial({map:lfTex,size:.75,vertexColors:true,transparent:true,opacity:0,depthWrite:false,alphaTest:.1});
const leaves=new THREE.Points(lfGeo,lfMat);leaves.frustumCulled=false;leaves.visible=false;scene.add(leaves);
const LF_COL={hutan:['#e0a63a','#c4572a','#7fbf4a','#d98a2e'],desa:['#ffd1e0','#ffffff','#ffc2d4','#fff0b0']};let lfArea='',litT=14,wetV=0;
function kilat(){flash('#e4ecff',.5);setTimeout(()=>flash('#ffffff',.38),130);setTimeout(()=>flash('#dbe6ff',.25),260);SFX.guntur(rr(.4,2.2))}
function weatherTick(dt){
  const sk=(curArea==='salju'||curArea==='abu')&&!Dun&&playing;
  wx.p=lerp(wx.p||0,sk&&wx.kind==='hujan'?1:0,Math.min(1,dt*.5));
  stormP.visible=wx.p>.03;
  if(stormP.visible){const snow=curArea==='salju',vx=snow?2.2:9,vy=snow?-3.4:.5;
    spMat.color.setHex(snow?0xffffff:0xff9a52);spMat.size=snow?.55:.4;spMat.blending=snow?THREE.NormalBlending:THREE.AdditiveBlending;spMat.opacity=(snow?.85:.8)*wx.p;
    for(let i=0;i<SP_N;i++){const q=spSeed[i],x=((q[0]+T*vx*q[4]+Math.sin(T*q[4]+q[3])*(snow?.8:.4)-H.x)%40+60)%40-20,z=((q[2]-H.z)%40+60)%40-20,ty=((q[1]+T*vy*q[4])%14+14)%14;
      spPos[i*3]=H.x+x;spPos[i*3+2]=H.z+z;spPos[i*3+1]=height(H.x+x,H.z+z)+ty}
    spGeo.attributes.position.needsUpdate=true;
    scene.fog.near*=1-.3*wx.p;scene.fog.far*=1-.35*wx.p}
  /* petir saat hujan deras */
  litT-=dt;if(litT<=0){litT=rr(10,28);if(wx.k>.75&&playing&&!Dun&&!(cine>0))kilat()}
  /* tanah basah mengering perlahan sesudah hujan */
  wetV=Math.max(wx.k,wetV-dt/90);if(!playing||Dun||!OUTSIDE.includes(curArea))wetV=0;uWet.value=wetV;
  /* daun berguguran di hutan, kelopak di desa */
  const lf=(curArea==='hutan'||curArea==='desa')&&!Dun&&playing&&tier<2&&wx.k<.3&&!(cine>0);
  if(lf&&lfArea!==curArea){lfArea=curArea;LF_COL[curArea].forEach((h,k)=>{});for(let i=0;i<LF_N;i++){const c=C(LF_COL[curArea][i%4]);lfCol[i*3]=c.r;lfCol[i*3+1]=c.g;lfCol[i*3+2]=c.b}lfGeo.attributes.color.needsUpdate=true}
  lfMat.opacity=lerp(lfMat.opacity,lf?.9:0,Math.min(1,dt*1.5));leaves.visible=lfMat.opacity>.03;
  if(leaves.visible){for(let i=0;i<LF_N;i++){const q=lfSeed[i],x=((q[0]+Math.sin(T*.7*q[4]+q[3])*2.2-H.x)%36+54)%36-18,z=((q[2]+Math.cos(T*.5*q[4]+q[3])*1.6-H.z)%36+54)%36-18,ty=((q[1]-T*.9*q[4])%9+9)%9;
      lfPos[i*3]=H.x+x;lfPos[i*3+2]=H.z+z;lfPos[i*3+1]=height(H.x+x,H.z+z)+ty}
    lfGeo.attributes.position.needsUpdate=true}
}
function atmosTick(dt){
  weatherTick(dt);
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
