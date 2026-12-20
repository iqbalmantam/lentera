/* ---------- kelas pahlawan ---------- */
const CLASSES={
  ksatria:{name:'Ksatria',desc:'Pedang seimbang. Tebasan ketiga paling berat.',bars:[3,3,1],hp:1,atk:1,spd:1,dur:1,reach:0,range:3,dodge:1,
    s1:'Tebasan Cahaya',s2:'Sinar Lentera',ic:['M5 19C5 11 11 5 19 5M9 19c0-5 4-9 10-9M13 19c0-3 2-5 6-5','M13 2L5 14h6l-1 8 8-12h-6z'],
    key:'knight',blade:'1H_Sword',hide:['1H_Sword_Offhand','Rectangle_Shield','Round_Shield','Spike_Shield','2H_Sword','Knight_Helmet']},
  barbar:{name:'Barbar',desc:'Kapak besar. Lambat, kuat, dan tahan pukul.',bars:[4,4,1],hp:1.25,atk:1.3,spd:.95,dur:1.22,reach:.45,range:3.45,dodge:1.15,
    s1:'Pusaran Kapak',s2:'Hentakan Bumi',ic:['M12 10c0-4 4-7 8-6M12 14c0 4-4 7-8 6M10 12c-4 0-7-4-6-8M14 12c4 0 7 4 6 8M11 12a1 1 0 1 0 2 0a1 1 0 1 0-2 0','M3 20h18M6 20l3-9 3 5 3-12 3 16'],
    key:'barbarian',blade:'2H_Axe',tint:'#ffd9c2',hide:['1H_Axe_Offhand','Barbarian_Round_Shield','1H_Axe','Mug']},
  penyihir:{name:'Penyihir',desc:'Menembak bola api dari jauh. Tubuhnya rapuh.',bars:[2,3,3],hp:.85,atk:.95,spd:1,dur:1.05,reach:0,range:15,dodge:1,
    s1:'Ledakan Es',s2:'Hujan Bintang',ic:['M12 2v20M3.3 7l17.4 10M20.7 7L3.3 17M9 4l3 2 3-2M9 20l3-2 3 2','M12 2l2.9 6.3 6.9.8-5.1 4.7 1.4 6.8L12 17l-6.1 3.6 1.4-6.8L2.2 9.1l6.9-.8z'],ranged:{speed:19,color:'#ff8a3c',size:.22,splash:true},
    key:'mage',tint:'#ffc4cd',hide:['Spellbook','1H_Wand','Mage_Hat']},
  pemanah:{name:'Pemanah',desc:'Panah cepat dan lincah. Sering berguling.',bars:[2,2,4],hp:.9,atk:.76,spd:1.08,dur:.82,reach:0,range:18,dodge:.7,
    s1:'Hujan Panah',s2:'Panah Tembus',ic:['M6 3v14M3 14l3 4 3-4M12 6v14M9 17l3 4 3-4M18 3v14M15 14l3 4 3-4','M4 20L19 5M19 5h-6M19 5v6M4 20l1-4M4 20l4-1'],ranged:{speed:30,color:'#ffe9a8',size:.13,arrow:true},
    key:'hooded',tint:'#ffd89a',hide:['Knife_Offhand','2H_Crossbow','Knife','Throwable']}
};
const classOf=()=>CLASSES[S.cls]||CLASSES.ksatria;
function makeHero(id){const c=CLASSES[id]||CLASSES.ksatria;
  const cl=CLASSES[id]?id:'ksatria',w=weapon();
  const r=character(c.key,{blade:c.blade&&armName(cl,w),hide:armHide(cl,c.hide),tint:c.tint,lantern:true});dress(r,cl);
  for(const n of['bSpin','bBolt']){const b=document.getElementById(n),p=b.querySelector('svg path');b.setAttribute('aria-label',n==='bSpin'?c.s1:c.s2);if(p&&c.ic)p.setAttribute('d',c.ic[n==='bSpin'?0:1])}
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
