import {NodeIO} from '@gltf-transform/core';
import {ALL_EXTENSIONS} from '@gltf-transform/extensions';
import {prune,dedup,resample,quantize,weld,textureCompress,mergeDocuments,unpartition} from '@gltf-transform/functions';
import sharp from 'sharp';import fs from 'fs';import path from 'path';
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS);
const A='/home/claude/assets/';
const CH=A+'KayKit-Character-Pack-Adventures-1.0/addons/kaykit_character_pack_adventures/Characters/gltf/';
const SK=A+'KayKit-Character-Pack-Skeletons-1.0/addons/kaykit_character_pack_skeletons/Characters/gltf/';
const CLIPS=['Idle','Walking_A','Running_A','1H_Melee_Attack_Slice_Diagonal','1H_Melee_Attack_Slice_Horizontal','1H_Melee_Attack_Chop','2H_Melee_Attack_Spin','2H_Melee_Attack_Chop','Dodge_Forward','Hit_A','Death_A','Spellcast_Shoot','Spellcast_Long','Cheer'];
const chars={};
for(const [key,file] of Object.entries({knight:CH+'Knight.glb',mage:CH+'Mage.glb',barbarian:CH+'Barbarian.glb',rogue:CH+'Rogue.glb',hooded:CH+'Rogue_Hooded.glb',minion:SK+'Skeleton_Minion.glb',warrior:SK+'Skeleton_Warrior.glb',smage:SK+'Skeleton_Mage.glb',srogue:SK+'Skeleton_Rogue.glb'})){
  const d=await io.read(file);
  for(const a of d.getRoot().listAnimations())if(!CLIPS.includes(a.getName())){a.listChannels().forEach(c=>c.dispose());a.listSamplers().forEach(s=>s.dispose());a.dispose()}
  await d.transform(resample(),prune(),dedup(),textureCompress({encoder:sharp,resize:[512,512],targetFormat:'png'}),quantize({quantizeWeight:8}),unpartition());
  const b=await io.writeBinary(d);chars[key]=Buffer.from(b).toString('base64');console.log(key,(b.length/1024|0)+'KB')}
fs.writeFileSync('/home/claude/rpg/assets/chars.json',JSON.stringify(chars));
/* properti diam: digabung dalam satu GLB, tiap model jadi satu scene bernama */
const find=(dir,name)=>{for(const e of fs.readdirSync(dir,{withFileTypes:true})){const p=path.join(dir,e.name);if(e.isDirectory()){const r=find(p,name);if(r)return r}else if(e.name===name+'.gltf'||e.name===name+'.glb'||e.name===name+'.gltf.glb')return p}return null};
const HEX=A+'KayKit-Medieval-Hexagon-Pack-1.0/addons',DUN=A+'KayKit-Dungeon-Remastered-1.0/addons';
const want={hex:['building_home_A_red','building_home_B_blue','building_tavern_green','building_church_yellow','building_blacksmith_red','building_windmill_blue','building_well_blue','building_market_yellow','building_tower_A_green','building_castle_red','tent','barrel','crate_A_big','crate_B_small','sack','weaponrack','wheelbarrow','flag_red','fence_wood_straight','tree_single_A','tree_single_B','rock_single_A','rock_single_C','mountain_A_grass_trees','mountain_B','mountain_C','cloud_big','waterlily_A','building_destroyed','wall_straight','wall_straight_gate','building_bridge_A'],
 dun:['pillar','pillar_decorated','column','torch_lit','chest_gold','banner_red','barrel_large','rubble_large','wall_broken','floor_tile_large','stairs','candle_triple','coin_stack_large','table_medium','sword_shield']};
const main=await io.read(find(HEX,want.hex[0]));main.getRoot().listScenes()[0].setName(want.hex[0]);const got=[want.hex[0]],missing=[];
for(const [dir,list] of [[HEX,want.hex.slice(1)],[DUN,want.dun]])for(const n of list){const f=find(dir,n);if(!f){missing.push(n);continue}
  const d=await io.read(f);d.getRoot().listScenes()[0].setName(n);mergeDocuments(main,d);got.push(n)}
await main.transform(dedup(),prune(),textureCompress({encoder:sharp,resize:[512,512],targetFormat:'png'}),quantize(),unpartition());
const b=await io.writeBinary(main);fs.writeFileSync('/home/claude/rpg/assets/props.json',JSON.stringify({glb:Buffer.from(b).toString('base64')}));
console.log('props',(b.length/1024|0)+'KB',got.length,'hilang:',missing.join(','));
