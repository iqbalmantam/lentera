/* ---------- aset 3D (KayKit, CC0) ---------- */
function denorm(geo){
  if(geo.userData.f)return geo;
  for(const n of['position','normal','uv','tangent']){const a=geo.attributes[n];if(!a)continue;
    const it=a.itemSize,out=new Float32Array(a.count*it),src=a.isInterleavedBufferAttribute?a.data.array:a.array,stride=a.isInterleavedBufferAttribute?a.data.stride:it,off=a.offset||0;
    const T=src.constructor,max=a.normalized?(T===Int8Array?127:T===Uint8Array?255:T===Int16Array?32767:T===Uint16Array?65535:1):1;
    for(let i=0;i<a.count;i++)for(let k=0;k<it;k++)out[i*it+k]=Math.max(-1e9,a.normalized?Math.max(src[i*stride+off+k]/max,-1):src[i*stride+off+k]);
    geo.setAttribute(n,new THREE.BufferAttribute(out,it))}
  geo.userData.f=true;geo.boundingBox=geo.boundingSphere=null;return geo;
}
const propCache={};
/* satu model properti menjadi satu geometri + satu bahan, siap di-instance */
function prop(name){
  if(propCache[name])return propCache[name];
  const root=ASSETS.props.find(s=>s.name===name)||ASSETS.props.find(s=>s.name===name.replace(/_/g,''));
  if(!root)throw new Error('model hilang: '+name);
  root.updateMatrixWorld(true);const pos=[],nor=[],uv=[];let src=null;const v=new V3(),nm=new THREE.Matrix3();
  root.traverse(o=>{if(!o.isMesh)return;src=src||o.material;const g=denorm(o.geometry).index?o.geometry.toNonIndexed():o.geometry;nm.getNormalMatrix(o.matrixWorld);
    const p=g.attributes.position,n=g.attributes.normal,t=g.attributes.uv;
    for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(o.matrixWorld);pos.push(v.x,v.y,v.z);v.fromBufferAttribute(n,i).applyMatrix3(nm).normalize();nor.push(v.x,v.y,v.z);uv.push(t?t.getX(i):0,t?t.getY(i):0)}});
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  g.computeBoundingBox();const b=g.boundingBox,c=b.getCenter(new V3());g.translate(-c.x,-b.min.y,-c.z);g.computeBoundingBox();g.computeBoundingSphere();
  const size=g.boundingBox.getSize(new V3());
  return propCache[name]={g,size,mat:new THREE.MeshStandardMaterial({map:src.map,color:src.color.clone(),roughness:.85,metalness:0})};
}
/* taruh properti dengan lebar (atau tinggi) sasaran dalam meter */
function place(name,x,z,o={}){
  const p=prop(name),s=o.h?o.h/p.size.y:(o.w||2)/Math.max(p.size.x,p.size.z);
  let mat=p.mat;if(o.tint||o.boost){mat=p.mat.clone();if(o.tint)mat.color.set(o.tint);if(o.boost)mat.color.setRGB(...o.boost)}
  const big=s*p.size.y>2.2&&o.fade!==false;if(big){mat=mat.clone();mat.onBeforeCompile=foliageMat.onBeforeCompile}
  const m=new THREE.Mesh(p.g,mat);m.scale.setScalar(s);m.position.set(x,(o.y!==undefined?o.y:height(x,z))-(o.sink||0),z);m.rotation.y=o.r||0;m.castShadow=o.cast!==false;m.receiveShadow=true;
  if((o.y===undefined||o.still)&&o.solid!==false){const f=footprint(p.g,s);if(f&&Math.max(f.hw,f.hd)>.2){const a=m.rotation.y,c=Math.cos(a),n=Math.sin(a);solidBox(x+f.cx*c+f.cz*n,z-f.cx*n+f.cz*c,f.hw*.94,f.hd*.94,a)}}
  if(o.y===undefined||o.still){const k=[mat.map&&mat.map.uuid,mat.color.r,mat.color.g,mat.color.b,big,m.castShadow,Math.floor(m.position.x/48),Math.floor(m.position.z/48)].join();(still[k]=still[k]||[]).push(m)}else scene.add(m);
  return m;
}
const still={};
function flushProps(){
  const v=new V3(),nm=new THREE.Matrix3();
  for(const k in still){const list=still[k],n=list.reduce((a,m)=>a+m.geometry.attributes.position.count,0),pos=new Float32Array(n*3),nor=new Float32Array(n*3),uv=new Float32Array(n*2);let o=0;
    for(const m of list){m.updateMatrix();nm.getNormalMatrix(m.matrix);const a=m.geometry.attributes;
      for(let i=0;i<a.position.count;i++,o++){v.fromBufferAttribute(a.position,i).applyMatrix4(m.matrix).toArray(pos,o*3);v.fromBufferAttribute(a.normal,i).applyMatrix3(nm).normalize().toArray(nor,o*3);uv[o*2]=a.uv.getX(i);uv[o*2+1]=a.uv.getY(i)}}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('normal',new THREE.BufferAttribute(nor,3));g.setAttribute('uv',new THREE.BufferAttribute(uv,2));g.computeBoundingSphere();
    const mesh=new THREE.Mesh(g,list[0].material);mesh.castShadow=list[0].castShadow;mesh.receiveShadow=true;scene.add(mesh);delete still[k]}
}
