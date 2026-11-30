// Modèles 3D (KayKit CC0, Quaternius CC0, Khronos, Kelgar). En ligne, remplacés par les adresses des assets.
const K=['wall','pillar_decorated','rubble_half','floor_dirt_large_rocky','floor_dirt_large','wall_cracked','wall_broken','wall_arched','barrel_large','barrel_small_stack','keg_decorated','shelf_large','crates_stacked','sword_shield','sword_shield_broken','box_stacked','torch_mounted','bottle_A_brown','candle_triple','chair','floor_tile_large','floor_tile_large_rocks','pillar','rubble_large','table_long_broken','table_long_decorated_A','wall_archedwindow_open'];
export const MODELS=Object.fromEntries(K.map(k=>[k,'m/'+k+'.gltf.glb']));MODELS.Knight='m/Knight.glb';
export const FAMSRC={wolf:'m/f_wolf.glb',fox:'m/f_fox.glb',horse:'m/f_horse2.glb',stag:'m/f_stag.glb',rabbit:'m/f_rabbit.glb',husky:'m/f_husky.glb',dog:'m/f_dog.glb',deer:'m/f_deer.glb',dragon:'m/f_dragon.glb'};
export const FORGE_KK=K.slice(3,17);
export const HALL_KK=['wall','pillar_decorated','rubble_half','wall_cracked','wall_broken','wall_arched','barrel_large','barrel_small_stack','keg_decorated','crates_stacked','sword_shield_broken','box_stacked',...K.slice(17)];
export const CRESTS=[...Array(9)].map((_,i)=>'crest/crest_'+i+'.png');
for(const n of ['knight','barbarian','mage','rogue'])MODELS['head_'+n]='m/head_'+n+'.glb';
