/* ---------- monster buatan sendiri ---------- */
/* badan menyatu: cincin-cincin sepanjang lengkungan, jari-jari per titik [x,y,z,r] */
function loft(pts,radial=12,seg=18,ridge=0,freq=7){
  const curve=new THREE.CatmullRomCurve3(pts.map(p=>new V3(p[0],p[1],p[2]))),n=pts.length-1,pos=[],idx=[];
  const fr=curve.computeFrenetFrames(seg,false),c=new V3(),v=new V3();
  for(let i=0;i<=seg;i++){const u=i/seg,f=u*n,k=Math.min(n-1,Math.floor(f)),r=lerp(pts[k][3],pts[k+1][3],f-k);curve.getPoint(u,c);
    for(let j=0;j<radial;j++){const a=j/radial*TAU,rr2=r*(1+ridge*Math.sin(a*freq+u*5));v.copy(fr.normals[i]).multiplyScalar(Math.cos(a)*rr2).addScaledVector(fr.binormals[i],Math.sin(a)*rr2).add(c);pos.push(v.x,v.y,v.z)}}
  const w=radial;for(let i=0;i<seg;i++)for(let j=0;j<radial;j++){const a=i*w+j,a1=i*w+(j+1)%w,b=a+w,b1=a1+w;idx.push(a,a1,b,a1,b1,b)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();return g;
}
const beastGeo={};
/* geometri dibuat sekali per jenis; bagian bawah digelapkan agar berbobot */
function sculpt(key,parts,smooth=true,shade=.35){
  if(beastGeo[key])return beastGeo[key];
  const g=merge(parts(),smooth),p=g.attributes.position,col=g.attributes.color.array;g.computeBoundingBox();const b=g.boundingBox,h=b.max.y-b.min.y||1;
  for(let i=0;i<p.count;i++){const s=1-shade+shade*1.25*clamp((p.getY(i)-b.min.y)/h,0,1);for(let k=0;k<3;k++)col[i*3+k]=Math.pow(col[i*3+k]*s,2.2)}
  g.attributes.color.lin=true;g.userData.lin=true;g.computeBoundingSphere();return beastGeo[key]=g;
}
function part(parent,geo,mat){const m=new THREE.Mesh(geo,mat);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m}
function beadEye(parent,x,y,z,color,s,glowing=true){const m=new THREE.Mesh(BALL(s,10,8),glowing?emissive(color,2.4):new THREE.MeshStandardMaterial({color:C(color).convertSRGBToLinear(),roughness:.15}));m.position.set(x,y,z);parent.add(m);return m}
function beast(type){
  const k=KIND[type],g=new THREE.Group(),mat=actorMat(),body=pivot(g,0,0,0),rig={g,body,mat,legs:[],arms:[]};

  if(k.rig==='slime'){
    mat.transparent=true;mat.opacity=.82;mat.roughness=.12;mat.metalness=.15;
    part(body,sculpt('lendir'+k.color,()=>{const s=BALL(.66,32,22),p=s.attributes.position;for(let i=0;i<p.count;i++){let x=p.getX(i),y=p.getY(i),z=p.getZ(i);const up=Math.max(0,y/.66);
        if(y<0){y*=.55;const f=1+(-y)*.5;x*=f;z*=f}else{y*=.95+Math.pow(up,6)*.5;x*=1-up*up*.12;z*=1-up*up*.12}p.setXYZ(i,x,y+.38,z)}
      return[P(s,k.color),P(BALL(.17,14,10),k.color,.55,.14,.12,{s:[1,.7,1]}),P(BALL(.12,12,8),k.color,-.56,.12,-.18,{s:[1,.7,1]}),P(loft([[0,1.05,0,.1],[.06,1.3,-.02,.055],[.2,1.38,0,.005]],8,10),k.abu?'#5a2a1a':'#3f9a4c'),P(BALL(.13,10,8),k.abu?'#ffd08a':'#8ee67a',.28,1.34,0,{s:[1.5,.25,.8],rz:-.4})]},true,.3),mat);
    const core=new THREE.Mesh(ICO(.17,1),emissive(k.abu?'#ffd35a':'#d8ff8a',1.5));core.position.set(0,.42,-.05);body.add(core);rig.core=core;
    for(const s of[-1,1]){beadEye(body,s*.21,.6,.54,'#ffffff',.12,false);beadEye(body,s*.2,.6,.645,'#12241a',.072,false);beadEye(body,s*.2+.028,.635,.705,'#ffffff',.022)}
    const mouth=new THREE.Mesh(new THREE.TorusGeometry(.1,.022,6,14,Math.PI),new THREE.MeshStandardMaterial({color:0x06170c}));mouth.position.set(0,.4,.66);mouth.rotation.z=Math.PI;body.add(mouth);
    rig.anim=(t,moving,wind,strike,e)=>{const h=Math.abs(Math.sin((t+e.seed)*(moving?6:2.4))),sq=1+(moving?(1-h)*.22:h*.07)+wind*.38;
      body.position.y=(moving?h*.5:0)+strike*.3;body.scale.set(sq,1/sq+strike*.55,sq);body.rotation.x=strike*.35;core.position.y=.42+Math.sin(t*3+e.seed)*.05};
  }

  if(k.rig==='wolf'){
    const fur=k.color,pale=k.abu?'#f0b49a':'#c3cbe8',dark=k.abu?'#4a2a30':'#4d5680';
    part(body,sculpt('wolf-b'+k.color,()=>[P(loft([[0,.86,-.72,.02],[0,.88,-.58,.24],[0,.82,-.2,.25],[0,.86,.2,.37],[0,1,.52,.27],[0,1.17,.74,.19],[0,1.22,.82,.04]],14,26,.04,11),fur),P(loft([[0,.68,-.4,.02],[0,.66,0,.17],[0,.72,.36,.26],[0,.95,.66,.12],[0,1.05,.74,.01]],10,16),pale),
      ...[0,1,2,3,4,5,6].map(i=>P(CONE(.085-i*.005,.36-i*.025,6),i%2?dark:pale,0,1.34-i*.075,.6-i*.19,{rx:-.95}))],true,.32),mat);
    const head=pivot(body,0,1.2,.78);rig.head=head;
    part(head,sculpt('wolf-h'+k.color,()=>[P(BALL(.26,18,14),fur,0,.05,.04,{s:[1,.92,1.05]}),P(loft([[0,.06,.1,.19],[0,.01,.32,.115],[0,0,.5,.075],[0,0,.55,.01]],10,12),pale),P(BALL(.06,10,8),'#141426',0,.04,.55),
      ...[-1,1].flatMap(s=>[P(loft([[s*.14,.2,0,.1],[s*.19,.36,-.04,.06],[s*.23,.52,-.09,.004]],7,8),dark),P(loft([[s*.19,.03,0,.11],[s*.34,-.04,-.08,.004]],6,6),pale),P(CONE(.024,.1,5),'#ffffff',s*.06,-.07,.42,{rx:Math.PI})])],true,.22),mat);
    const jaw=pivot(head,0,-.08,.14);part(jaw,sculpt('wolf-j'+k.color,()=>[P(loft([[0,0,0,.1],[0,-.03,.18,.07],[0,-.02,.33,.02]],8,8),dark)],true,.1),mat);rig.jaw=jaw;
    for(const s of[-1,1])beadEye(head,s*.125,.11,.245,'#ff5d73',.042);
    for(const[i,[x,z]] of[[-.23,.36],[.23,.36],[-.21,-.45],[.21,-.45]].entries()){const l=pivot(body,x,.82,z),back=z<0;
      part(l,sculpt('wolf-l'+i+k.color,()=>[P(loft(back?[[0,.06,0,.15],[0,-.24,.09,.11],[0,-.48,-.1,.065],[0,-.74,0,.06]]:[[0,.06,0,.14],[0,-.3,-.03,.095],[0,-.55,.02,.065],[0,-.74,.04,.06]],9,12),dark),P(BALL(.1,10,8),pale,0,-.76,.08,{s:[1,.62,1.45]})],true,.2),mat);rig.legs.push(l)}
    const tail=pivot(body,0,.9,-.66);rig.tail=tail;part(tail,sculpt('wolf-t'+k.color,()=>[P(loft([[0,0,.04,.09],[0,.06,-.24,.17],[0,.22,-.5,.14],[0,.42,-.68,.004]],10,14,.12,9),fur),P(loft([[0,.3,-.58,.09],[0,.44,-.7,.003]],8,6),pale)],true,.15),mat);
    rig.anim=(t,moving,wind,strike,e)=>{const c=(t+e.seed)*11,a=moving?1:0;
      rig.legs.forEach((l,i)=>l.rotation.x=a*Math.sin(c+(i<2?0:2.4)+(i%2)*.45)*.75-wind*(i<2?-.5:.35)-strike*(i<2?.9:-.5));
      body.position.y=a*Math.abs(Math.sin(c))*.09-wind*.16+strike*.22;body.rotation.x=a*Math.sin(c+1)*.07+wind*.12-strike*.2;body.position.z=strike*.5-wind*.2;
      head.rotation.x=wind*.3-strike*.35+Math.sin(t*1.7+e.seed)*.05;jaw.rotation.x=a*.08+wind*.35+strike*.7;tail.rotation.y=Math.sin(t*(moving?9:2.4)+e.seed)*(moving?.35:.22);tail.rotation.x=-a*.3};
  }

  if(k.rig==='treant'){
    const bark='#7a533a',deep='#4a3022';
    part(body,sculpt('akar-b',()=>[P(loft([[0,.5,0,1.05],[0,1,0,.82],[.04,1.9,.03,.74],[0,2.7,.02,.9],[0,3.3,0,.62],[0,3.6,0,.1]],22,30,.09,9),bark),
      ...[0,1,2,3,4,5,6].map(i=>{const a=i*.9+.45,s=Math.sin(a),c=Math.cos(a);return P(loft([[s*.6,1,c*.6,.34],[s*1.15,.42,c*1.15,.25],[s*1.75,.12,c*1.75,.13],[s*2.25,.02,c*2.25,.004]],9,14,.1,5),deep)}),
      ...[-1,1].flatMap(s=>[P(BALL(.24,12,10),'#1c100a',s*.34,2.34,.72,{s:[1.15,.85,.6]}),P(loft([[s*.08,2.52,.9,.02],[s*.34,2.68,.93,.13],[s*.68,2.72,.72,.02]],8,10),deep),P(loft([[s*.5,3.2,-.1,.2],[s*1.05,4.1,-.2,.11],[s*1.5,4.5,-.1,.02]],7,10),deep)]),
      P(BALL(.3,14,10),'#1c100a',0,1.66,.68,{s:[1.5,.85,.6]}),...[-.26,-.08,.1,.27].map((x,i)=>P(CONE(.065,.24,4),'#d9c49a',x,i%2?1.5:1.83,.88,{rx:i%2?0:Math.PI}))],true,.4),mat);
    const crown=pivot(body,0,3.7,0);rig.crown=crown;
    part(crown,sculpt('akar-c',()=>{const out=[];const cols=['#2f7a45','#3f8f47','#55a84e','#72c25a'];for(let i=0;i<46;i++){const a=i*2.399,t=i/46,r=Math.sqrt(1-Math.pow(t*1.3-.45,2)||0)*1.9;
        out.push(P(ICO(.42+((i*37)%10)*.035,1),cols[Math.min(3,Math.floor(t*3+((i%3)*.4)))],Math.sin(a)*r*.92,t*2.1-.25,Math.cos(a)*r*.8-.15,{j:.28,ry:a}))}
      for(let i=0;i<9;i++){const a=i*1.9;out.push(P(ICO(.13,0),i%2?'#ff8fb3':'#ffd35a',Math.sin(a)*1.7,.5+Math.sin(a*2)*.6,Math.cos(a)*1.45,{}))}return out},false,.45),mat);
    for(const s of[-1,1]){const a=pivot(body,s*.72,2.55,.05);
      part(a,sculpt('akar-a'+s,()=>[P(loft([[0,0,0,.34],[s*.75,-.25,.05,.24],[s*1.15,-1.05,.25,.2],[s*1.25,-1.75,.45,.26]],10,18,.11,6),bark),...[-.34,0,.34].map(o=>P(loft([[s*1.25,-1.72,.45,.14],[s*(1.3+o*.7),-2.15,.62,.08],[s*(1.22+o),-2.42,.92,.004]],7,8),deep)),
        P(ICO(.36,1),'#55a84e',s*.8,.05,0,{j:.3}),P(ICO(.24,1),'#3f8f47',s*1.12,-.75,.1,{j:.3})],true,.3),mat);rig.arms.push(a)}
    for(const s of[-1,1]){beadEye(body,s*.33,2.34,.86,'#c8ff6a',.105);glow('#b6ff5a',.8,body,.55).position.set(s*.33,2.34,1.02)}
    rig.anim=(t,moving,wind,strike,e)=>{const c=t*4+e.seed,a=moving?1:0;body.rotation.z=a*Math.sin(c)*.05;body.position.y=a*Math.abs(Math.sin(c))*.12;body.rotation.x=-wind*.2+strike*.34;
      crown.rotation.z=Math.sin(t*1.3+e.seed)*.035-body.rotation.z*.6;crown.rotation.x=Math.sin(t*1.1)*.025;
      rig.arms.forEach((arm,i)=>{const s=i?1:-1;arm.rotation.x=a*Math.sin(c+i*Math.PI)*.3-wind*2.3+strike*.7;arm.rotation.z=s*(wind*.5+Math.sin(t*1.8+i)*.05)})};
  }

  if(k.rig==='golem'){
    const stone='#8b90a5',dark='#666c84',sand='#b9996a',moss='#66a257';
    part(body,sculpt('batu-b',()=>[P(ICO(1.05,2),stone,0,2.4,0,{s:[1.3,.98,.92],j:.16}),P(ICO(.66,1),dark,0,1.45,.02,{s:[1.15,.8,.95],j:.16}),P(ICO(.6,1),sand,-.72,2.95,.35,{s:[1,.62,.8],j:.22}),P(ICO(.6,1),sand,.72,2.95,.35,{s:[1,.62,.8],j:.22}),
      P(ICO(.45,1),dark,0,1.95,.72,{s:[1.5,.7,.5],j:.2}),...[0,1,2,3,4,5,6,7].map(i=>P(ICO(.3,1),moss,Math.sin(i*2.1)*.95,3.12+Math.cos(i*1.3)*.22,Math.cos(i*2.1)*.55-.12,{s:[1.3,.34,1.2],j:.35}))],false,.42),mat);
    const head=pivot(body,0,3.3,.3);rig.head=head;part(head,sculpt('batu-h',()=>[P(ICO(.5,1),'#a3a9bd',0,.24,0,{s:[1.05,.86,.95],j:.12}),P(BOX(.86,.17,.34),dark,0,.4,.31,{rx:-.18}),P(BOX(.56,.2,.26),dark,0,.02,.36)],false,.25),mat);
    for(const s of[-1,1])beadEye(head,s*.18,.24,.46,'#ffc04a',.075);
    for(const[x,y,z,h,rz] of[[-1.05,3.3,-.15,.9,.55],[-.7,3.45,-.45,.65,.25],[1.1,3.28,-.2,.82,-.6],[.5,3.3,-.65,.55,-.2]]){const m=new THREE.Mesh(new THREE.OctahedronGeometry(.22),emissive('#ffb545',1.25));m.scale.set(.8,h*2.6,.8);m.position.set(x,y,z);m.rotation.z=rz;body.add(m)}
    for(const[x,y,rz,h] of[[-.5,2.75,.6,.6],[.5,2.75,-.6,.6],[-.4,2.2,-.5,.5],[.4,2.2,.5,.5],[-.72,2.45,1.3,.34],[.72,2.45,-1.3,.34]]){const m=new THREE.Mesh(BOX(.055,h,.05),emissive('#ffb545',2));m.position.set(x,y,.99);m.rotation.z=rz;body.add(m)}
    const core=new THREE.Mesh(new THREE.OctahedronGeometry(.33),emissive('#ffd071',2.3));core.position.set(0,2.45,1.04);body.add(core);rig.core=core;glow('#ffb545',2,core,.55);
    for(const s of[-1,1]){const a=pivot(body,s*1.38,2.85,0);part(a,sculpt('batu-a'+s,()=>[P(ICO(.6,1),sand,s*.1,.08,0,{j:.2}),P(ICO(.34,1),dark,s*.28,-.52,0,{s:[1,1.35,1],j:.14}),P(ICO(.3,1),stone,s*.36,-.98,.04,{j:.16}),P(ICO(.58,1),stone,s*.44,-1.52,.1,{s:[1,1.28,1],j:.18}),P(ICO(.6,1),dark,s*.48,-2.2,.18,{s:[1.05,.86,1.1],j:.14}),...[-.25,0,.25].map(o=>P(ICO(.19,0),sand,s*.48+o,-2.42,.66,{j:.2}))],false,.35),mat);rig.arms.push(a);
      const l=pivot(body,s*.6,1.2,0);part(l,sculpt('batu-l'+s,()=>[P(ICO(.42,1),dark,0,-.25,0,{s:[1,1.15,1],j:.14}),P(ICO(.48,1),stone,s*.06,-.82,.05,{s:[1,1.1,1],j:.16}),P(BOX(.82,.3,1),dark,s*.08,-1.06,.14)],false,.25),mat);rig.legs.push(l)}
    rig.anim=(t,moving,wind,strike,e)=>{const c=t*4.6+e.seed,a=moving?1:0,w=a*Math.sin(c);
      rig.legs.forEach((l,i)=>l.rotation.x=(i?-w:w)*.55);rig.arms.forEach((arm,i)=>{const s=i?1:-1;arm.rotation.x=(i?w:-w)*.4-wind*2.7+strike*.8;arm.rotation.z=s*(wind*.25+Math.sin(t*1.6)*.03)});
      body.position.y=a*Math.abs(Math.cos(c))*.11+Math.sin(t*1.8+e.seed)*.035-strike*.2;body.rotation.x=-wind*.24+strike*.42;body.rotation.z=w*.035;head.rotation.y=Math.sin(t*.9+e.seed)*.22;core.rotation.y=t*2.2;core.scale.setScalar(1+wind*.6+Math.sin(t*4)*.06)};
  }
  return rig;
}
