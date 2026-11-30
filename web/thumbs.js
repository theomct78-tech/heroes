// Illustrations des cartes : chaque objet est rendu en 3D (une fois), puis gardé en image.
import * as THREE from 'three';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import * as SkeletonUtils from 'three/addons/utils/SkeletonUtils.js';
import {buildWeapon} from './weapons.js';
import {buildArmor} from './armors.js';
import {buildGrimoire,buildEgg,buildRelic} from './items.js';
import {MODELS,FAMSRC} from './models.js';
import {FAMS as FAM3D,buildFamiliar3D} from './fam3d.js';
const FGL={};const loadFamGL=k=>FGL[k]?Promise.resolve():new GLTFLoader().loadAsync(FAMSRC[k]).then(g=>{FGL[k]=g}).catch(()=>{});

const W=360,H=504;let R=null,S=null,cam=null,key=null,rim=null,knight=null;
const RC={E:0x9ba1a9,D:0x3fbf6a,C:0x4f8dff,B:0xa974ff,A:0xff8a2b,S:0xff3b2e,M:0xffc840,U:0xe8d8ff};
const hash=s=>{let h=2166136261;for(const c of String(s)){h^=c.charCodeAt(0);h=Math.imul(h,16777619)>>>0}return h%100000+1};
function setup(){const cv=document.createElement('canvas');cv.width=W;cv.height=H;R=new THREE.WebGLRenderer({canvas:cv,antialias:true,alpha:true,preserveDrawingBuffer:true});R.setSize(W,H,false);R.setPixelRatio(1);R.toneMapping=THREE.ACESFilmicToneMapping;R.toneMappingExposure=1.15;R.setClearColor(0,0);
 S=new THREE.Scene();const pm=new THREE.PMREMGenerator(R);S.environment=pm.fromScene(new RoomEnvironment(),.04).texture;S.environmentIntensity=.55;
 cam=new THREE.PerspectiveCamera(30,W/H,.01,100);key=new THREE.DirectionalLight(0xfff0dd,2.6);key.position.set(2,3,4);rim=new THREE.DirectionalLight(0xffffff,3.2);rim.position.set(-3,2,-3);S.add(key,rim,new THREE.HemisphereLight(0x8090b0,0x100808,.5))}
export async function loadKnight(){if(knight)return knight;const g=await new GLTFLoader().loadAsync(MODELS.Knight);knight=g;return g}
function frame(obj,{yaw=.5,pitch=.12,fill=.82,dist=1}={}){const box=new THREE.Box3().setFromObject(obj);const c=box.getCenter(new THREE.Vector3()),sz=box.getSize(new THREE.Vector3());
 const r=Math.max(sz.y/fill,sz.x/(fill*cam.aspect),sz.z*.6/fill)*.5;const d=r/Math.tan(THREE.MathUtils.degToRad(cam.fov/2))*dist;
 cam.position.set(c.x+Math.sin(yaw)*Math.cos(pitch)*d,c.y+Math.sin(pitch)*d,c.z+Math.cos(yaw)*Math.cos(pitch)*d);cam.lookAt(c)}
function clear(){for(let i=S.children.length-1;i>=0;i--){const o=S.children[i];if(o!==key&&o!==rim&&!o.isHemisphereLight)S.remove(o)}}
// matériaux : petit tas de lingots, peaux, bûches/os ou cristaux
function matPile(fam,rar,qty){const g=new THREE.Group();const c=new THREE.Color(RC[rar]);const ri='EDCBASMU'.indexOf(rar);const n=Math.min(5,Math.max(1,qty||1));
 for(let i=0;i<n;i++){let m;const a=i/n*6.28,rr=n>1?.32:0;
  if(fam==='metal'){m=new THREE.Mesh(new THREE.BoxGeometry(.62,.16,.26),new THREE.MeshStandardMaterial({color:new THREE.Color(0x8a8a90).lerp(c,.35+ri*.05),metalness:1,roughness:.28,emissive:c,emissiveIntensity:ri>=5?.25:0}));m.position.set(Math.cos(a)*rr*.6,.08+(i%2)*.17,Math.sin(a)*rr*.4);m.rotation.y=a+.3}
  else if(fam==='cuir'){m=new THREE.Mesh(new THREE.CylinderGeometry(.09,.09,.6,14),new THREE.MeshStandardMaterial({color:new THREE.Color(0x5a3a22).lerp(c,.25),roughness:.8}));m.rotation.z=Math.PI/2;m.position.set(0,.09+i*.17,(i%2-.5)*.1);m.rotation.y=i*.5}
  else if(fam==='bois'){m=new THREE.Mesh(new THREE.CylinderGeometry(.07,.09,.75,8),new THREE.MeshStandardMaterial({color:new THREE.Color(ri%2?0xd8ccb0:0x6a4a2a).lerp(c,.2),roughness:.75}));m.rotation.z=Math.PI/2;m.rotation.y=(i-2)*.35;m.position.set(0,.08+Math.floor(i/2)*.15,(i%2-.5)*.2)}
  else{m=new THREE.Mesh(new THREE.OctahedronGeometry(.22,0),new THREE.MeshStandardMaterial({color:c,emissive:c,emissiveIntensity:.5+ri*.15,roughness:.15,metalness:.1,transparent:true,opacity:.9}));m.scale.set(.7,1.5,.7);m.position.set(Math.cos(a)*rr,.3,Math.sin(a)*rr);m.rotation.z=(Math.random()-.5)*.6}
  g.add(m)}return g}
function scroll(rar){const g=new THREE.Group();const c=new THREE.Color(RC[rar]);const pap=new THREE.MeshStandardMaterial({color:0xd8c8a0,roughness:.9});
 const r1=new THREE.Mesh(new THREE.CylinderGeometry(.11,.11,.9,20),pap);r1.rotation.z=Math.PI/2;r1.position.y=.55;g.add(r1);
 const sh=new THREE.Mesh(new THREE.PlaneGeometry(.86,.55),pap);sh.position.set(0,.28,0);g.add(sh);
 const rib=new THREE.Mesh(new THREE.TorusGeometry(.13,.025,8,24),new THREE.MeshStandardMaterial({color:c,emissive:c,emissiveIntensity:.3}));rib.position.y=.55;rib.rotation.y=Math.PI/2;g.add(rib);
 const seal=new THREE.Mesh(new THREE.CylinderGeometry(.08,.08,.03,20),new THREE.MeshStandardMaterial({color:0x8a1a14,roughness:.5}));seal.rotation.x=Math.PI/2;seal.position.set(0,.42,.13);g.add(seal);return g}
// plan : l'objet en fantôme lumineux
function ghost(obj,rar){const c=new THREE.Color(RC[rar]).lerp(new THREE.Color(0x9ad8ff),.6);obj.traverse(o=>{if(o.isMesh||o.isPoints||o.isLine||o.isSprite){if(o.isPoints||o.isSprite){o.visible=false;return}o.material=new THREE.MeshBasicMaterial({color:c,wireframe:true,transparent:true,opacity:.35,depthWrite:false})}});return obj}
function norm(g,size){const b=new THREE.Box3().setFromObject(g);const sz=b.getSize(new THREE.Vector3()),c=b.getCenter(new THREE.Vector3());const k=size/Math.max(sz.y,sz.x*1.1,sz.z*1.1,1e-3);const o=new THREE.Group();g.position.sub(c);o.add(g);o.scale.setScalar(k);return o}
// modèle 3D d'un objet pour la révélation : centré, taille homogène
export async function revealModel(it,size=1.5){const seed=hash(it.id||it.mk||it.name);let g;
 if(it.kind==='armure'||it.kind==='plan_armure'){const kn=await loadKnight();const base=SkeletonUtils.clone(kn.scene);const bones={};base.traverse(b=>{if(b.isBone)bones[b.name]=b});
  const idle=kn.animations.find(a=>a.name==='Idle');if(idle){const mx=new THREE.AnimationMixer(base);mx.clipAction(idle).play();mx.update(.4)}base.updateMatrixWorld(true);
  const a=buildArmor(it.type,it.style||'Démoniaque',it.rar,seed);a.parts.forEach(p=>{const b=bones[p.bone];if(b)b.attach(p.obj)});base.updateMatrixWorld(true);
  g=new THREE.Group();a.parts.forEach(p=>{const c=p.obj;const m=c.matrixWorld.clone();c.parent&&c.parent.remove(c);m.decompose(c.position,c.quaternion,c.scale);g.add(c)});
  if(it.kind==='plan_armure')ghost(g,it.rar);g.userData.update=t=>{a.anim&&a.anim.forEach&&a.anim.forEach(f=>{try{f(t)}catch(e){}})};return norm(g,size*({tete:.62,torse:.95,jambes:1.05}[a.slot]||.9))}
 const r=await buildFor(it);g=r.g;if(it.kind==='arme'||it.kind==='plan_arme'){g.children[0].rotation.z=0}
 const n=norm(g,it.kind==='mat'?size*.8:it.kind==='oeuf'?size*.6:it.kind==='grimoire'||it.kind==='relique'?size*.75:size);n.userData.update=t=>{g.traverse(o=>{if(o.userData&&typeof o.userData.update==='function'&&o!==n)try{o.userData.update(t,.016)}catch(e){}})};return n}
async function buildFor(it){const seed=hash(it.id||it.mk||it.name);
 if(it.kind==='arme'||it.kind==='plan_arme'){const w=buildWeapon(it.type,it.style||'Démoniaque',it.rar,seed,it.rar==='U'?null:null);w.userData.update&&w.userData.update(1.2);w.rotation.z=-.62;const g=new THREE.Group();g.add(w);if(it.kind==='plan_arme')ghost(g,it.rar);return{g,f:{yaw:.25,pitch:.05,fill:.9}}}
 if(it.kind==='armure'||it.kind==='plan_armure'){const kn=await loadKnight();const base=SkeletonUtils.clone(kn.scene);const bones={};base.traverse(b=>{if(b.isBone)bones[b.name]=b});
  const idle=kn.animations.find(a=>a.name==='Idle');if(idle){const mx=new THREE.AnimationMixer(base);mx.clipAction(idle).play();mx.update(.4)}
  const body=new THREE.MeshStandardMaterial({color:0x17151c,roughness:.95});base.traverse(m=>{if(!m.isMesh)return;if(/^(1H_|2H_|Badge|Rectangle|Round|Spike|Knight_Helmet|Knight_Cape)/.test(m.name))m.visible=false;else{m.material=body;if(m.name==='Knight_Head'&&!/^(heaume|cornes|capuche|couronne|masque|diademe)$/.test(it.type))m.visible=false}});
  base.updateMatrixWorld(true);const a=buildArmor(it.type,it.style||'Démoniaque',it.rar,seed);a.parts.forEach(p=>{const b=bones[p.bone];if(b)b.attach(p.obj)});base.updateMatrixWorld(true);
  const g=new THREE.Group();g.add(base);if(it.kind==='plan_armure'){base.visible=false;const gg=new THREE.Group();a.parts.forEach(p=>{p.obj.updateMatrixWorld(true);const c=p.obj.clone();p.obj.matrixWorld.decompose(c.position,c.quaternion,c.scale);gg.add(c)});ghost(gg,it.rar);g.add(gg);return{g,focus:gg,f:{yaw:.5,pitch:.1,fill:.8}}}
  const focus=new THREE.Group();a.parts.forEach(p=>{const b=new THREE.Box3().setFromObject(p.obj);const m=new THREE.Mesh(new THREE.BoxGeometry(...b.getSize(new THREE.Vector3()).toArray()));m.position.copy(b.getCenter(new THREE.Vector3()));m.visible=false;focus.add(m)});g.add(focus);
  const slot=a.slot;return{g,focus,f:{yaw:.55,pitch:slot==='jambes'?.05:.1,fill:slot==='tete'?.62:slot==='torse'?.78:.85}}}
 if(it.kind==='grimoire'){const b=buildGrimoire(it.nature,it.rar,seed);b.userData.update&&b.userData.update(1.2,.016);return{g:b,f:{yaw:.45,pitch:.25,fill:.9}}}
 if(it.kind==='oeuf'){const e=buildEgg('X');e.userData.update&&e.userData.update(1);return{g:e,f:{yaw:.3,pitch:.1,fill:.72}}}
 if(it.kind==='relique'){const gi=['Vaelor','Isyra','Myrr','Orun','Neyra','Kaal','Thessa'].indexOf(it.god);const r=buildRelic(it.god,'EDCBASMU'.indexOf(it.rar));r.userData.update&&r.userData.update(1);return{g:r,f:{yaw:.4,pitch:.2,fill:.72}}}
 if(it.kind==='familier'){const f=FAM3D.find(x=>x[0]===it.name);if(f){await loadFamGL(f[3]);const p=buildFamiliar3D(f,FGL);p.userData.update&&p.userData.update(1,.016);const g=new THREE.Group();g.add(p);return{g,f:{yaw:.9,pitch:.15,fill:.62}}}}
 if(it.kind==='parchemin')return{g:scroll(it.rar),f:{yaw:.25,pitch:.35,fill:.8}};
 if(it.kind==='mat')return{g:matPile(it.fam,it.rar,it.qty),f:{yaw:.6,pitch:.45,fill:.62}};
 return{g:new THREE.Group(),f:{}}}
const cache=new Map();const queue=[];let busy=false;const waiters=new Map();
export const thumbKey=it=>it.id||('mat:'+it.fam+':'+it.rar);
export function thumb(it){const k=thumbKey(it);if(cache.has(k))return Promise.resolve(cache.get(k));if(waiters.has(k))return waiters.get(k);
 const p=new Promise(res=>{queue.push([it,res])});waiters.set(k,p);pump();return p}
export const cached=it=>cache.get(thumbKey(it));
async function pump(){if(busy)return;busy=true;while(queue.length){const[it,res]=queue.shift();let url='';
  try{if(!R)setup();clear();const{g,focus,f}=await buildFor(it);S.add(g);g.updateMatrixWorld(true);frame(focus||g,f);
   rim.color.set(RC[it.rar]||0xffffff);R.render(S,cam);url=R.domElement.toDataURL('image/png');S.remove(g)}catch(e){console.warn('vignette',it.kind,e)}
  cache.set(thumbKey(it),url);waiters.delete(thumbKey(it));res(url);await new Promise(r=>setTimeout(r,16))}busy=false}
