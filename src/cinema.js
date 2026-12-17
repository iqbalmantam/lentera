/* ---------- panggung sinematik: layar meredup, gerak lambat, musuh terpental, jurus pamungkas ---------- */
const FX={dim:0,dimT:0,slow:0,push:0,rage:0,ulting:0};
const flyers=new Map();
function drama(sec,slow=0){FX.dimT=Math.max(FX.dimT,sec);FX.slow=Math.max(FX.slow,slow)}
function flash(color,o=.7){if(reduceMotion)return;const d=$('flash');d.style.background=color;d.animate([{opacity:o},{opacity:0}],{duration:320,easing:'cubic-bezier(.16,1,.3,1)'})}
function launch(e,power){if(e.dead&&e.dead>.1||e.kind.boss)return;flyers.set(e,{v:power,y:flyers.has(e)?flyers.get(e).y:0});e.stagger=Math.max(e.stagger||0,power/11);e.wind=0}
function launchAround(x,z,r,power){for(const e of enemies)if(canHit(e)&&dist(x,z,e.x,e.z)<r+e.kind.r)launch(e,power*rr(.85,1.15))}
/* dipanggil setelah gerak musuh, supaya tinggi terbang menimpa posisi di tanah */
function cinemaUpdate(dt){
  FX.dimT=Math.max(0,FX.dimT-dt);FX.dim+=((FX.dimT>0?1:0)-FX.dim)*Math.min(1,dt*9);FX.push=Math.max(0,FX.push-dt*.9);FX.ulting=Math.max(0,FX.ulting-dt);
  $('shade').style.opacity=FX.dim.toFixed(3);
  for(const[e,f] of flyers){if(!enemies.includes(e)){flyers.delete(e);continue}f.v-=24*dt;f.y+=f.v*dt;
    if(f.y<=0){flyers.delete(e);burst(e.x,height(e.x,e.z)+.2,e.z,'#c9b48a',8,4);shockwave(e.x,e.z,'#fff2c4',e.kind.r+1,.25);e.rig.g.position.y=height(e.x,e.z);continue}
    e.rig.g.position.y=height(e.x,e.z)+f.y}
}
/* dipanggil setelah cahaya diatur setiap bingkai */
function cinemaLight(){if(FX.dim<.01)return;const k=1-.62*FX.dim;sun.intensity*=k;hemi.intensity*=k;scene.fog.color.multiplyScalar(k)}
/* bekas di tanah: bertahan sebentar lalu memudar */
function groundMark(x,z,r,color,dur=3.5){const m=new THREE.Mesh(floorGeo,flat(color,.55,false));m.position.set(x,height(x,z)+.1,z);m.scale.setScalar(r);
  vfxAdd(dur,[m],k=>m.material.opacity=.55*(1-Math.max(0,(k-.5)*2)))}
function quake(x,z,face){const g=[];
  for(let i=0;i<5;i++){const a=face+(i-2)*.32+rr(-.08,.08),c=new THREE.Mesh(new THREE.PlaneGeometry(rr(2,3.6),.18).rotateX(-Math.PI/2),flat('#3a1d05',.85,false));
    const h=c.geometry.parameters.width/2;c.position.set(x+Math.sin(a)*h,height(x,z)+.17,z+Math.cos(a)*h);c.rotation.y=a-Math.PI/2;g.push(c)}
  vfxAdd(1.6,g,k=>{for(const c of g)c.material.opacity=.85*(1-Math.max(0,(k-.4)/.6))});burst(x,height(x,z)+.3,z,'#c99a5b',14,7)}

/* pamungkas: Amukan Lentera */
function charge(n){if(FX.ulting<=0)FX.rage=Math.min(100,FX.rage+n)}
function ultimate(){
  if(!playing||paused||cine>0||FX.rage<100||H.hp<=0)return;
  FX.rage=0;FX.ulting=2.6;H.inv=Math.max(H.inv,2.6);H.atk={t:0,combo:2,done:true,cast:true};drama(2.2,.7);FX.push=1;
  SFX.quest();const x=H.x,z=H.z,y=height(x,z);floatText(x,y+3.4,z,'Amukan Lentera!','#ffd35a');
  for(let i=0;i<6;i++)later(i*.09,()=>shockwave(x,z,'#ffd35a',7-i,.25));
  const beam=new THREE.Mesh(new THREE.CylinderGeometry(1,1,30,24,1,true).translate(0,15,0),flat('#ffc53d',.8)),
    core=new THREE.Mesh(new THREE.CylinderGeometry(.4,.4,30,16,1,true).translate(0,15,0),flat('#fffbe8',.95));
  beam.position.set(x,y,z);core.position.set(x,y,z);
  later(.55,()=>{vfxAdd(1.2,[beam,core],(k,t)=>{const w=Math.min(1,k*8)*(1-Math.max(0,(k-.55)/.45));beam.scale.set(1.5*w+.001+Math.sin(t*40)*.08*w,1,1.5*w+.001);core.scale.set(w+.001,1,w+.001)});
    flash('#fff6d0',.85);shake=1;fovKick=2;hitStop=Math.max(hitStop,.12);buzz(120);SFX.boom();shockwave(x,z,'#fff6d0',13,.8);groundMark(x,z,5,'#3a1d05',5);
    for(const e of enemies.slice()){if(e.dead||!canHit(e)||dist(x,z,e.x,e.z)>12+e.kind.r)continue;const dx=e.x-x,dz=e.z-z,d=Math.hypot(dx,dz)||1;launch(e,11);damageEnemy(e,stat.atk*(e.kind.boss?3.5:5),dx/d,dz/d)}
    for(let i=0;i<9;i++)later(.1+i*.11,()=>{const a=i*2.4,r=3+i*.85,px=x+Math.cos(a)*r,pz=z+Math.sin(a)*r;(i%2?vfxFrost:vfxFireStar)(px,pz,2.6)})});
}
