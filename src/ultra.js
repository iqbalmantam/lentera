/* ---------- Ultra: PBR prosedural, awan volumetrik, motion blur, partikel GPU, IBL ---------- */
const PBR={value:0};
const noiseTex=(()=>{const N=256,r=new Uint8Array(N*N),d=new Uint8Array(N*N*4);let s=1234567;
  for(let i=0;i<r.length;i++){s=(s*1664525+1013904223)>>>0;r[i]=s>>>24}
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){const o=(y*N+x)*4;d[o]=r[y*N+x];d[o+1]=r[((y+17)%N)*N+(x+37)%N];d[o+3]=255}
  const t=new THREE.DataTexture(d,N,N,THREE.RGBAFormat);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=t.minFilter=THREE.LinearFilter;t.needsUpdate=true;return t})();
const uNoise={value:noiseTex};
const GLSL_NZ=`uniform sampler2D tNz;
float nz3(vec3 x){vec3 p=floor(x),f=fract(x);f=f*f*(3.-2.*f);vec2 uv=(p.xy+vec2(37.,17.)*p.z+f.xy+.5)/256.;vec2 rg=texture2D(tNz,uv).rg;return mix(rg.x,rg.y,f.z);}
`;
const GLSL_BUMP=`vec3 pbrBump(vec3 sp,vec3 sn,vec2 dH,float fd){vec3 sx=dFdx(sp),sy=dFdy(sp);vec3 r1=cross(sy,sn),r2=cross(sn,sx);float det=dot(sx,r1)*fd;vec3 g=sign(det)*(dH.x*r1+dH.y*r2);return normalize(abs(det)*sn-g);}
`;
/* tambahkan detail mikro (normal + kekasaran) berbasis posisi dunia ke bahan standar */
function pbrInject(sh){
  sh.uniforms.uPbr=PBR;sh.uniforms.tNz=uNoise;
  sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vPW;')
    .replace('#include <begin_vertex>','#include <begin_vertex>\n{vec4 pw=vec4(transformed,1.);\n#ifdef USE_INSTANCING\npw=instanceMatrix*pw;\n#endif\nvPW=(modelMatrix*pw).xyz;}');
  sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vPW;uniform float uPbr;\n'+GLSL_NZ+GLSL_BUMP)
    .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nif(uPbr>0.){float rn=nz3(vPW*2.3)*.6+nz3(vPW*7.1)*.4;roughnessFactor=clamp(roughnessFactor+(rn-.5)*.4*uPbr,.16,1.);}')
    .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\nif(uPbr>0.){float hh=nz3(vPW*3.)*.65+nz3(vPW*9.)*.35;float fa=uPbr*smoothstep(38.,8.,length(vViewPosition));normal=pbrBump(-vViewPosition,normal,vec2(dFdx(hh),dFdy(hh))*.22*fa,faceDirection);}');
}
THREE.MeshStandardMaterial.prototype.onBeforeCompile=function(sh){pbrInject(sh)};

/* ----- awan volumetrik: raymarching 3D di shader langit ----- */
{const u=sky.material.uniforms;u.vol={value:0};u.cover={value:.25};u.tNz=uNoise;
 let f=sky.material.fragmentShader;
 f=f.replace('uniform vec3 top,mid,sun,dir;uniform float night,uTime;','uniform vec3 top,mid,sun,dir;uniform float night,uTime,vol,cover;\n'+GLSL_NZ);
 f=f.replace('vec2 q=d.xz/(d.y+.25)*2.2+uTime*.012;float cl=n(q)*.6+n(q*2.3)*.28+n(q*5.1)*.12;c=mix(c,mid*1.25,smoothstep(.55,.8,cl)*smoothstep(.02,.25,d.y)*.7);',
`if(vol<.5){vec2 q=d.xz/(d.y+.25)*2.2+uTime*.012;float cl=n(q)*.6+n(q*2.3)*.28+n(q*5.1)*.12;c=mix(c,mid*1.25,smoothstep(.55,.8,cl)*smoothstep(.02,.25,d.y)*.7);}
  else if(d.y>.02){
    float t0=360./d.y,t1=800./d.y;const int N=9;float dt=(t1-t0)/float(N);vec3 ro=vec3(uTime*7.,0.,uTime*3.);
    float T=1.;vec3 acc=vec3(0.);
    vec3 shade=mid*.5+top*.18,lit=mix(vec3(1.),sun,.55)*1.35;
    float sil=pow(max(dot(d,dir),0.),5.);
    for(int i=0;i<N;i++){
      vec3 p=d*(t0+(float(i)+.5)*dt)+ro;float hg=clamp((p.y-360.)/440.,0.,1.);
      float prof=smoothstep(0.,.2,hg)*smoothstep(1.,.5,hg);
      float den=nz3(p*.0042)*.6+nz3(p*.0107)*.3+nz3(p*.027)*.1;
      den=smoothstep(.56-cover*.22,.86,den)*prof;
      if(den>.01){
        float ls=nz3((p+dir*110.)*.0042)*.6+nz3((p+dir*110.)*.0107)*.3;
        float l=exp(-clamp((ls-.42)*3.4,0.,3.));
        vec3 col=mix(shade,lit,l)+sun*sil*.35*(1.-den);
        float a=1.-exp(-den*dt*.022);acc+=T*a*col;T*=1.-a;
      }
    }
    float fade=smoothstep(.02,.2,d.y);float dn=1.-night*.78;
    c=mix(c,c*T+acc*dn,fade);
  }`);
 sky.material.fragmentShader=f;sky.material.needsUpdate=true}

/* ----- IBL: peta lingkungan dari langit ----- */
const ibl=(()=>{const pm=new THREE.PMREMGenerator(renderer),sc=new THREE.Scene(),mat=sky.material.clone();mat.uniforms.vol={value:0};
  sc.add(new THREE.Mesh(sky.geometry,mat));return{pm,sc,mat,rt:null,sig:'',t:0,on:false}})();
function iblUpdate(force){
  const u=sky.material.uniforms,m=ibl.mat.uniforms;
  const sig=[u.top.value,u.mid.value,u.sun.value].map(c=>[c.r,c.g,c.b].map(v=>Math.round(v*12)).join(',')).join('|')+Math.round(u.night.value*6);
  if(!force&&sig===ibl.sig)return;ibl.sig=sig;
  m.top.value.copy(u.top.value);m.mid.value.copy(u.mid.value);m.sun.value.copy(u.sun.value);m.dir.value.copy(u.dir.value);m.night.value=u.night.value;
  const old=ibl.rt;ibl.rt=ibl.pm.fromScene(ibl.sc,0,.1,400);scene.environment=ibl.rt.texture;if(old)old.dispose();
}
function iblSet(on){
  if(on===ibl.on)return;ibl.on=on;
  if(on){iblUpdate(true);scene.traverse(o=>{const ms=o.material?[].concat(o.material):[];for(const m of ms)if(m.isMeshStandardMaterial)m.envMapIntensity=.6})}
  else{scene.environment=null}
}

/* ----- motion blur berbasis gerak kamera ----- */
const mbPass=(()=>{const p=new THREE.ShaderPass({uniforms:{tDiffuse:{value:null},dir:{value:new THREE.Vector2()},zoom:{value:0}},
  vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'uniform sampler2D tDiffuse;uniform vec2 dir;uniform float zoom;varying vec2 v;void main(){vec3 s=vec3(0.);for(int i=0;i<9;i++){float k=float(i)/8.-.5;s+=texture2D(tDiffuse,v+dir*k+(v-.5)*zoom*k).rgb;}gl_FragColor=vec4(s/9.,1.);}'});
  p.enabled=false;composer.insertPass(p,composer.passes.length-1);return p})();
const mbPrev=new V3(0,0,-1),mbCur=new V3(),mbRight=new V3(),mbUp=new V3(),mbV=new THREE.Vector2();let mbZoom=0;
function mbTick(dt){
  if(!ultra||tier!==0||dt<=0){mbPass.enabled=false;return}
  camera.getWorldDirection(mbCur);mbRight.setFromMatrixColumn(camera.matrixWorld,0);mbUp.setFromMatrixColumn(camera.matrixWorld,1);
  const fovH=camera.fov*Math.PI/180*Math.max(camera.aspect,1),fovV=camera.fov*Math.PI/180;
  const dx=mbCur.clone().sub(mbPrev).dot(mbRight),dy=mbCur.clone().sub(mbPrev).dot(mbUp);mbPrev.copy(mbCur);
  const c=(x,m)=>Math.max(-m,Math.min(m,x));
  const jump=Math.hypot(dx,dy)>.25;mbV.x=jump?0:lerp(mbV.x,c(dx/fovH*.45,.012),.4);mbV.y=jump?0:lerp(mbV.y,c(dy/fovV*.45,.012),.4);
  mbZoom=lerp(mbZoom,H.dash>0?.045:0,H.dash>0?.6:.25);
  const amt=Math.abs(mbV.x)+Math.abs(mbV.y)+mbZoom;
  mbPass.enabled=amt>.0025&&!paused&&!titleMode;
  mbPass.uniforms.dir.value.copy(mbV);mbPass.uniforms.zoom.value=mbZoom;
}

/* ----- partikel GPU: posisi dihitung di vertex shader ----- */
const GPU_N=coarse?2500:6000;
const gpu=(()=>{const g=new THREE.BufferGeometry(),N=GPU_N;
  const A={o:new Float32Array(N*3),v:new Float32Array(N*3),t:new Float32Array(N*3),c:new Float32Array(N*4)};
  for(let i=0;i<N;i++)A.t[i*3]=-1e4;
  g.setAttribute('position',new THREE.BufferAttribute(A.o,3));g.setAttribute('aV',new THREE.BufferAttribute(A.v,3));g.setAttribute('aT',new THREE.BufferAttribute(A.t,3));g.setAttribute('aC',new THREE.BufferAttribute(A.c,4));
  const u={uT:{value:0},uScale:{value:600}};
  const m=new THREE.ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,
    vertexShader:`uniform float uT,uScale;attribute vec3 aV,aT;attribute vec4 aC;varying vec4 vC;
    void main(){float age=uT-aT.x,k=age/aT.y;if(age<0.||k>1.){gl_Position=vec4(2.,2.,2.,1.);gl_PointSize=0.;return;}
      vec3 p=position+aV*(1.-exp(-2.2*age))/2.2;p.y-=.5*aT.z*age*age;
      vec4 mv=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mv;
      float s=aC.w*(1.-.65*k);gl_PointSize=clamp(s*uScale/-mv.z,1.,96.);
      float fl=.75+.25*sin(age*40.+aT.x*9.);vC=vec4(aC.rgb*fl,(1.-k)*(1.-k));}`,
    fragmentShader:`varying vec4 vC;void main(){float d=length(gl_PointCoord-.5);float a=smoothstep(.5,.05,d);gl_FragColor=vec4(vC.rgb,a*vC.a);}`});
  const p=new THREE.Points(g,m);p.frustumCulled=false;p.visible=false;p.renderOrder=6;scene.add(p);
  return{p,A,u,g,i:0,dirty:false,t:0}})();
const _gc=new THREE.Color();
function gpuBurst(x,y,z,color,n,power){
  if(!ultra||!gpu.p.visible)return;const A=gpu.A,N=GPU_N;_gc.set(color);_gc.convertSRGBToLinear();
  const cnt=Math.min(n*3,160);
  for(let k=0;k<cnt;k++){const i=gpu.i;gpu.i=(i+1)%N;
    const a=Math.random()*TAU,e=Math.random(),sp=power*(.35+Math.random()*.9);
    A.o[i*3]=x;A.o[i*3+1]=y;A.o[i*3+2]=z;
    A.v[i*3]=Math.cos(a)*sp*(1-e*.4);A.v[i*3+1]=(.4+e*1.3)*power*.7;A.v[i*3+2]=Math.sin(a)*sp*(1-e*.4);
    A.t[i*3]=gpu.t;A.t[i*3+1]=.5+Math.random()*.9;A.t[i*3+2]=9+Math.random()*5;
    const h=1.4+Math.random()*1.2;A.c[i*4]=_gc.r*h;A.c[i*4+1]=_gc.g*h;A.c[i*4+2]=_gc.b*h;A.c[i*4+3]=.16+Math.random()*.2}
  gpu.dirty=true;
}
/* kabut debu/serbuk di sekitar pemain, sepenuhnya di GPU */
const field=(()=>{const N=coarse?2200:5000,g=new THREE.BufferGeometry(),s=new Float32Array(N*4),pos=new Float32Array(N*3);
  for(let i=0;i<N*4;i++)s[i]=Math.random();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('aS',new THREE.BufferAttribute(s,4));
  const u={uT:{value:0},uC:{value:new V3()},uScale:{value:600},uCol:{value:new THREE.Color(1,.95,.7)},uRise:{value:.35},uA:{value:0}};
  const m=new THREE.ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,
    vertexShader:`uniform float uT,uScale,uRise;uniform vec3 uC;attribute vec4 aS;varying float vA;
    void main(){vec3 q=vec3(aS.x,aS.y,aS.z);
      vec2 dr=vec2(sin(uT*.31+aS.w*6.283),cos(uT*.27+aS.w*6.283))*1.4;
      vec2 xz=(fract(q.xz+dr/44.-uC.xz/44.)-.5)*44.+uC.xz;
      float hy=fract(q.y+uT*uRise*(.04+aS.w*.05))*11.;
      vec3 p=vec3(xz.x,uC.y+hy-.6,xz.y);vec4 mv=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mv;
      float dist=length(mv.xyz);float tw=.55+.45*sin(uT*(1.3+aS.w*2.)+aS.z*40.);
      vA=tw*smoothstep(0.,.08,fract(q.y+uT*uRise*(.04+aS.w*.05)))*smoothstep(1.,.85,fract(q.y+uT*uRise*(.04+aS.w*.05)))*smoothstep(26.,8.,dist);
      gl_PointSize=clamp((.05+aS.w*.09)*uScale/-mv.z,1.,14.);}`,
    fragmentShader:`uniform vec3 uCol;uniform float uA;varying float vA;void main(){float d=length(gl_PointCoord-.5);float a=smoothstep(.5,0.,d);gl_FragColor=vec4(uCol*1.6,a*vA*uA);}`});
  const p=new THREE.Points(g,m);p.frustumCulled=false;p.visible=false;p.renderOrder=5;scene.add(p);return{p,u}})();

let ultraOn=false,ultraT=0;
function ultraSet(on){
  if(on===ultraOn)return;ultraOn=on;PBR.value=on?1:0;
  sky.material.uniforms.vol.value=on?1:0;gpu.p.visible=on;field.p.visible=on;
  iblSet(on);if(!on){mbPass.enabled=false}
}
function ultraTick(dt){
  const on=ultra&&tier===0;if(on!==ultraOn)ultraSet(on);if(!on)return;
  ultraT+=dt;gpu.t+=dt;gpu.u.uT.value=gpu.t;
  const sc=renderer.domElement.height/(2*Math.tan(camera.fov*Math.PI/360));gpu.u.uScale.value=sc;field.u.uScale.value=sc;
  if(gpu.dirty){gpu.dirty=false;for(const k of['position','aV','aT','aC'])gpu.g.attributes[k].needsUpdate=true}
  field.u.uT.value=ultraT;field.u.uC.value.set(H.x,height(H.x,H.z),H.z);field.u.uC.value.x=camera.position.x*.5+H.x*.5;field.u.uC.value.z=camera.position.z*.5+H.z*.5;
  field.u.uCol.value.copy(motes.m.color);field.u.uA.value=(curArea==='bawah'?.5:.42)*(1-wx.k*.7);
  field.u.uRise.value=curArea==='salju'?-.9:curArea==='abu'?.9:.3;
  sky.material.uniforms.cover.value=lerp(sky.material.uniforms.cover.value,.18+.6*Math.max(wx.k,wx.p)+.15*nightK,Math.min(1,dt));
  ibl.t-=dt;if(ibl.t<=0){ibl.t=2;iblUpdate(false)}
  mbTick(dt);
}
