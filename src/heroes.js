/* ---------- kelas pahlawan ---------- */
const CLASSES={
  ksatria:{name:'Ksatria',desc:'Pedang seimbang. Tebasan ketiga paling berat.',bars:[3,3,1],hp:1,atk:1,spd:1,dur:1,reach:0,range:3,dodge:1,
    s1:'Tebasan Cahaya',s2:'Sinar Lentera',
    key:'knight',blade:'1H_Sword',hide:['1H_Sword_Offhand','Rectangle_Shield','Round_Shield','Spike_Shield','2H_Sword','Knight_Helmet']},
  barbar:{name:'Barbar',desc:'Kapak besar. Lambat, kuat, dan tahan pukul.',bars:[4,4,1],hp:1.25,atk:1.3,spd:.95,dur:1.22,reach:.45,range:3.45,dodge:1.15,
    s1:'Pusaran Kapak',s2:'Hentakan Bumi',
    key:'barbarian',blade:'2H_Axe',tint:'#ffd9c2',hide:['1H_Axe_Offhand','Barbarian_Round_Shield','1H_Axe','Mug']},
  penyihir:{name:'Penyihir',desc:'Menembak bola api dari jauh. Tubuhnya rapuh.',bars:[2,3,3],hp:.85,atk:.95,spd:1,dur:1.05,reach:0,range:15,dodge:1,
    s1:'Ledakan Es',s2:'Hujan Bintang',ranged:{speed:19,color:'#ff8a3c',size:.22,splash:true},
    key:'mage',tint:'#ffc4cd',hide:['Spellbook','1H_Wand','Mage_Hat']},
  pemanah:{name:'Pemanah',desc:'Panah cepat dan lincah. Sering berguling.',bars:[2,2,4],hp:.9,atk:.76,spd:1.08,dur:.82,reach:0,range:18,dodge:.7,
    s1:'Hujan Panah',s2:'Panah Tembus',ranged:{speed:30,color:'#ffe9a8',size:.13,arrow:true},
    key:'hooded',tint:'#ffd89a',hide:['Knife_Offhand','2H_Crossbow','Knife','Throwable']}
};
const classOf=()=>CLASSES[S.cls]||CLASSES.ksatria;
function makeHero(id){const c=CLASSES[id]||CLASSES.ksatria;
  const cl=CLASSES[id]?id:'ksatria',w=weapon();
  const r=character(c.key,{blade:c.blade&&armName(cl,w),hide:armHide(cl,c.hide),tint:c.tint,lantern:true});dress(r,cl);
  for(const n of['bSpin','bBolt'])document.getElementById(n).setAttribute('aria-label',n==='bSpin'?c.s1:c.s2);
  return r}

function pickClass(current,done,title='Pilih pahlawanmu'){
  let chosen=current||'ksatria';
  const grid=el('div',undefined,'classes'),cards={},go=btn('',()=>{closeModal();done(chosen)},'main');go.id='pickGo';
  const label=['Darah','Serang','Jarak'],info=el('p','','skills');
  const select=id=>{chosen=id;for(const k in cards)cards[k].setAttribute('aria-pressed',k===id);const c=CLASSES[id];go.textContent='Pakai '+c.name;info.textContent=`Jangkauan ${c.range} m`+(c.ranged?' (jarak ideal '+Math.round(c.range*.25)+' sampai '+Math.round(c.range*.8)+' m)':'')+'. Jurus: '+c.s1+' dan '+c.s2+'.'};
  for(const id in CLASSES){const c=CLASSES[id],b=btn('',()=>select(id),'class'),img=el('img');img.alt='';img.src=portrait(c.name);b.append(img,el('b',c.name),el('small',c.desc));
    c.bars.forEach((v,i)=>{const row=el('span',label[i],'meter'),bar=el('i');bar.style.setProperty('--v',v);row.setAttribute('aria-label',label[i]+' '+v+' dari 4');row.append(bar);b.append(row)});
    cards[id]=b;grid.append(b)}
  modal(title,[grid,info,go,btn('Batal',closeModal)]);select(chosen);
}
