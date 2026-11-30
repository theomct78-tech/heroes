// Phase 3 · le héros en 3D (figurine KayKit, armures et armes des lots 1 à 3), l'équipement 21B « le flux »,
// la fiche 3D d'un objet, et la montée de rang 6A « l'investiture ».
import * as THREE from 'three';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js';
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js';
import * as SkeletonUtils from 'three/addons/utils/SkeletonUtils.js';
import {buildWeapon} from './weapons.js';
import {buildArmor,armorAura} from './armors.js';
import {loadKnight,revealModel} from './thumbs.js';
import {GUILDS,banner,brazier} from './decor.js';
import {buildGrimoire,buildRelic} from './items.js';
import {FAMS as FAM3D,buildFamiliar3D} from './fam3d.js';
import {FAMSRC,MODELS,CRESTS} from './models.js';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
const FGL={};const FL=new GLTFLoader();const loadFam=k=>FGL[k]?Promise.resolve():FL.loadAsync(FAMSRC[k]).then(g=>{FGL[k]=g}).catch(()=>{});
const GODS7=['Vaelor','Isyra','Myrr','Orun','Neyra','Kaal','Thessa'];
import {dotTex,noiseTex,mist,particles} from './fx.js';
const RC={E:0x9ba1a9,D:0x3fbf6a,C:0x4f8dff,B:0xa974ff,A:0xff8a2b,S:0xff3b2e,M:0xffc840,U:0xffffff,NAT:0xffc840,CNT:0xffc840,MDE:0xffffff};
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));const lerp=(a,b,t)=>a+(b-a)*t;const sm=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t)};const eo=x=>{x=clamp(x);return 1-(1-x)*(1-x)};const RN=(a,b)=>a+Math.random()*(b-a);const C=h=>new THREE.Color(h);
const hash=s=>{let h=2166136261;for(const c of String(s)){h^=c.charCodeAt(0);h=Math.imul(h,16777619)>>>0}return h%100000+1};
export class Parts{constructor(n,size=.08,blend=THREE.AdditiveBlending){this.n=n;this.p=new Float32Array(n*3);this.v=new Float32Array(n*3);this.c=new Float32Array(n*3);this.b=new Float32Array(n*3);this.l=new Float32Array(n);this.m=new Float32Array(n);this.tg=new Float32Array(n*3);this.home=new Uint8Array(n);for(let k=0;k<n;k++)this.p[k*3+1]=-999;
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(this.p,3));g.setAttribute('color',new THREE.BufferAttribute(this.c,3));this.g=g;this.mat=new THREE.PointsMaterial({size,map:dotTex(),vertexColors:true,transparent:true,depthWrite:false,blending:blend});this.obj=new THREE.Points(g,this.mat);this.obj.frustumCulled=false;this.i=0;this.grav=0;this.drag=1}
 emit(x,y,z,vx,vy,vz,life,col,k=1){const i=this.i;this.i=(i+1)%this.n;const j=i*3;this.p[j]=x;this.p[j+1]=y;this.p[j+2]=z;this.v[j]=vx;this.v[j+1]=vy;this.v[j+2]=vz;this.l[i]=life;this.m[i]=life;this.b[j]=col.r*k;this.b[j+1]=col.g*k;this.b[j+2]=col.b*k;this.home[i]=0;return i}
 update(dt){const d=Math.pow(this.drag,dt);for(let i=0;i<this.n;i++){if(this.l[i]<=0)continue;const j=i*3;this.l[i]-=dt;if(this.home[i]){for(let a=0;a<3;a++){const dd=this.tg[j+a]-this.p[j+a];this.v[j+a]=this.v[j+a]*.9+dd*7*dt*10}}else{this.v[j+1]-=this.grav*dt;this.v[j]*=d;this.v[j+1]*=d;this.v[j+2]*=d}this.p[j]+=this.v[j]*dt;this.p[j+1]+=this.v[j+1]*dt;this.p[j+2]+=this.v[j+2]*dt;const f=clamp(this.l[i]/this.m[i]);const a=Math.min(1,f*3)*f;this.c[j]=this.b[j]*a;this.c[j+1]=this.b[j+1]*a;this.c[j+2]=this.b[j+2]*a;if(this.l[i]<=0)this.p[j+1]=-999}this.g.attributes.position.needsUpdate=true;this.g.attributes.color.needsUpdate=true}}
export function glow(col,s,op){const m=new THREE.Sprite(new THREE.SpriteMaterial({map:dotTex(),color:C(col),transparent:true,opacity:op,blending:THREE.AdditiveBlending,depthWrite:false}));m.scale.setScalar(s);return m}
// ---------- moteur de rendu partagé ----------
// téléphones : définition un peu réduite et ombres plus légères, pour rester sous la limite de mémoire d'iOS
const MOBILE=typeof matchMedia!=='undefined'&&matchMedia('(pointer:coarse)').matches;
export function makeView(canvas,{bloom=.5,exposure=1.05}={}){const R=new THREE.WebGLRenderer({canvas,antialias:true,alpha:false});R.setPixelRatio(Math.min(MOBILE?1.5:2,devicePixelRatio));R.toneMapping=THREE.ACESFilmicToneMapping;R.toneMappingExposure=exposure;R.shadowMap.enabled=true;R.shadowMap.type=MOBILE?THREE.PCFShadowMap:THREE.PCFSoftShadowMap;
 const S=new THREE.Scene();const pm=new THREE.PMREMGenerator(R);S.environment=pm.fromScene(new RoomEnvironment(),.04).texture;S.environmentIntensity=.3;
 const cam=new THREE.PerspectiveCamera(36,1,.05,200);const comp=new EffectComposer(R);comp.addPass(new RenderPass(S,cam));const bp=new UnrealBloomPass(new THREE.Vector2(256,256),bloom,.5,.82);comp.addPass(bp);comp.addPass(new OutputPass());
 const size=()=>{const w=canvas.clientWidth||300,h=canvas.clientHeight||300;R.setSize(w,h,false);comp.setSize(w,h);cam.aspect=w/h;cam.updateProjectionMatrix()};size();
 return{R,S,cam,comp,size,dispose(){try{S.traverse(o=>{if(o.geometry)o.geometry.dispose();const m=o.material;if(m)(Array.isArray(m)?m:[m]).forEach(x=>{for(const k in x){const v=x[k];if(v&&v.isTexture)v.dispose()}x.dispose()})});S.environment&&S.environment.dispose();pm.dispose();comp.renderTarget1&&comp.renderTarget1.dispose();comp.renderTarget2&&comp.renderTarget2.dispose();bp.dispose&&bp.dispose()}catch(e){}R.dispose();R.forceContextLoss&&R.forceContextLoss()}}}
// glisser pour tourner
function dragRotate(el,target,opt={}){let x0=null,v=0;el.addEventListener('pointerdown',e=>{x0=e.clientX;v=0;el.setPointerCapture(e.pointerId)});el.addEventListener('pointermove',e=>{if(x0==null)return;const dx=e.clientX-x0;x0=e.clientX;v=dx*.012;target.rotation.y+=v});el.addEventListener('pointerup',()=>{x0=null});el.addEventListener('pointercancel',()=>{x0=null});
 return dt=>{if(x0==null){target.rotation.y+=v;v*=Math.pow(.05,dt);if(opt.auto&&Math.abs(v)<.002)target.rotation.y+=opt.auto*dt;if(opt.home&&Math.abs(v)<.002){const r=Math.atan2(Math.sin(target.rotation.y),Math.cos(target.rotation.y));target.rotation.y=r*Math.pow(.2,dt)}}}}
// ---------- figurine du héros ----------
const HEAD=/^(heaume|cornes|capuche|couronne|masque|diademe)$/;
// apparence du héros (choisie au premier lancement) : on repeint les cases peau, cheveux et yeux de l'atlas de la tête
// apparence : visage (4 têtes KayKit), coupe, barbe, couleurs. Les têtes sont découpées en pièces à la volée :
// les zones « cheveux » de l'atlas (case 1) sont regroupées en îlots : sourcils, barbe (sous les yeux) et coiffure (le reste).
export const LOOKS={skin:['#f6c09c','#e6ad84','#c98b5e','#a36a43','#7a4b2e','#4f301f'],hair:['#daae7d','#b98a4e','#7d5130','#4a2d1c','#1e1816','#a8412a','#d8d2c8','#5b4a7a'],eyes:['#13191b','#2f5578','#3f6a35','#5e3b1f','#6f7780','#9a2f22']};
export const LOOK_N={skin:['Clair','Doré','Mat','Ambré','Brun','Ébène'],hair:['Blond','Miel','Châtain','Brun','Noir','Roux','Blanc','Cendre'],eyes:['Nuit','Bleu','Vert','Noisette','Gris','Braise'],
 face:['Franc','Buriné','Fin','Doux'],cut:['Courte','Rasée','Chignon','Longue'],beard:['Aucune','Barbe']};
export const FACES={homme:[0,1],femme:[2,3]};// visages : 0 chevalier, 1 barbare, 2 mage, 3 voleuse
const HEADN=['knight','barbarian','mage','rogue'],CUTSRC=[0,null,2,3];// coupe : 0 courte (chevalier), 1 rasée, 2 chignon (mage), 3 longue (voleuse)
let HP=null;
export function headParts(){if(HP)return HP;const L=new GLTFLoader();HP=Promise.all(HEADN.map(n=>L.loadAsync(MODELS['head_'+n]).then(g=>{let m=null;g.scene.traverse(o=>{if(o.isSkinnedMesh||o.isMesh)m=m||o});return split(m.geometry)}).catch(e=>{console.warn(e);return null})));return HP}
function split(geo){const idx=geo.index.array,uv=geo.attributes.uv,pos=geo.attributes.position;const T=idx.length/3;const cell=t=>{const k=idx[t*3];return Math.floor(uv.getY(k)*4)===0?Math.floor(uv.getX(k)*8):-1};
 let ey=0,en=0;for(let t=0;t<T;t++)if(cell(t)===2)for(let q=0;q<3;q++){ey+=pos.getY(idx[t*3+q]);en++}ey/=Math.max(1,en);
 const key=k=>[pos.getX(k),pos.getY(k),pos.getZ(k)].map(v=>Math.round(v*2e3)).join();const par=[...Array(T).keys()];const f=x=>{while(par[x]!==x)x=par[x]=par[par[x]];return x};const seen=new Map();
 for(let t=0;t<T;t++){if(cell(t)!==1)continue;for(let q=0;q<3;q++){const k=key(idx[t*3+q]);if(seen.has(k))par[f(t)]=f(seen.get(k));else seen.set(k,t)}}
 const comp=new Map();for(let t=0;t<T;t++){if(cell(t)!==1)continue;const r=f(t);if(!comp.has(r))comp.set(r,[]);comp.get(r).push(t)}
 const face=[],hair=[],beard=[];let tot=0;comp.forEach(c=>tot+=c.length);
 for(let t=0;t<T;t++)if(cell(t)!==1)face.push(t);
 comp.forEach(c=>{let y=0,z=0;c.forEach(t=>{for(let q=0;q<3;q++){y+=pos.getY(idx[t*3+q]);z+=pos.getZ(idx[t*3+q])}});y/=c.length*3;z/=c.length*3;
  if(y<ey-.02)beard.push(...c);else if(c.length<tot*.12&&y<ey+.25)face.push(...c);else hair.push(...c)});
 const sub=L=>{if(!L.length)return null;const g=geo.clone();const a=new (idx.constructor)(L.length*3);L.forEach((t,i)=>{a[i*3]=idx[t*3];a[i*3+1]=idx[t*3+1];a[i*3+2]=idx[t*3+2]});g.setIndex(new THREE.BufferAttribute(a,1));return g};
 return{face:sub(face),hair:sub(hair),beard:sub(beard)}}
// crâne rasé : la coupe courte, resserrée contre le crâne et peinte couleur peau (sinon l'arrière de la tête est vide)
let SCALP=null;function scalp(g){if(SCALP)return SCALP;const c=g.clone();const uv=c.attributes.uv,p=c.attributes.position;c.computeBoundingBox();const ctr=c.boundingBox.getCenter(new THREE.Vector3());ctr.y-=.05;const ids=new Set(c.index.array);
 for(const i of ids){const x=uv.getX(i);if(Math.floor(x*8)===1)uv.setX(i,x-1/8);const v=new THREE.Vector3().fromBufferAttribute(p,i).sub(ctr).multiplyScalar(.93).add(ctr);p.setXYZ(i,v.x,v.y,v.z)}
 uv.needsUpdate=true;p.needsUpdate=true;c.computeVertexNormals();return SCALP=c}
// pose la tête choisie sur la figurine (à la place de la tête d'origine)
export async function applyHead(hero,look){if(!hero||!look)return;const P=await headParts();let head=null;hero.traverse(m=>{if(m.isMesh&&m.name==='Knight_Head')head=m});if(!head)return;
 (head.userData.extra||[]).forEach(m=>m.parent&&m.parent.remove(m));head.userData.extra=[];
 const F=P[look.face|0];if(F&&F.face)head.geometry=F.face;Object.assign(head.material,{metalness:0,roughness:1,envMapIntensity:.35});
 const add=(g,name)=>{if(!g)return;const m=new THREE.SkinnedMesh(g,head.material);m.name=name;m.castShadow=true;m.bind(head.skeleton,head.bindMatrix);m.visible=head.visible&&!((name==='Knight_Hair'||name==='Knight_Scalp')&&head.userData.hood);head.parent.add(m);head.userData.extra.push(m)};
 const cs=CUTSRC[look.cut|0];if(cs!==null&&P[cs])add(P[cs].hair,'Knight_Hair');else if(P[0]&&P[0].hair)add(scalp(P[0].hair),'Knight_Scalp');if((look.beard|0)===1&&P[1])add(P[1].beard,'Knight_Beard');applyLook(hero,look)}
const lookCache=new Map();
function lookTex(base,look){const k=[look.skin|0,look.hair|0,look.eyes|0].join();if(lookCache.has(k))return lookCache.get(k);const img=base.image;const c=document.createElement('canvas');c.width=img.width;c.height=img.height;const g=c.getContext('2d');g.drawImage(img,0,0);const cw=c.width/8,ch=c.height/4;
 const paint=(cx,hex)=>{const b=new THREE.Color(hex);const top=b.clone().offsetHSL(0,0,.035),bot=b.clone().offsetHSL(0,-.02,-.09);const gr=g.createLinearGradient(0,0,0,ch);gr.addColorStop(0,'#'+top.getHexString());gr.addColorStop(.5,hex);gr.addColorStop(1,'#'+bot.getHexString());g.fillStyle=gr;g.fillRect(cx*cw,0,cw,ch)};
 paint(0,LOOKS.skin[look.skin|0]);paint(1,LOOKS.hair[look.hair|0]);paint(2,LOOKS.eyes[look.eyes|0]);
 const t=new THREE.CanvasTexture(c);t.flipY=base.flipY;t.colorSpace=base.colorSpace;t.magFilter=base.magFilter;t.minFilter=base.minFilter;t.wrapS=base.wrapS;t.wrapT=base.wrapT;t.generateMipmaps=base.generateMipmaps;lookCache.set(k,t);return t}
export function applyLook(hero,look){if(!look||!hero)return;hero.traverse(m=>{if(m.isMesh&&m.name==='Knight_Head'&&m.material.map){const b=m.userData.baseMap||(m.userData.baseMap=m.material.map);m.material.map=lookTex(b,look);m.material.needsUpdate=true}})}
const GCOL=['#5a1512','#b38a2e','#8e1b16','#8a929c','#1f3f8f','#1f6a2e','#c25a46','#4e1f70','#1c7a82'];
// la cape d'origine colle au corps : on l'écarte du dos et on l'élargit pour qu'elle tombe par-dessus toutes les armures
const _crest={};function crestTex(i){if(_crest[i])return _crest[i];const t=new THREE.TextureLoader().load(CRESTS[i]);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return _crest[i]=t}
let CAPE=null;function capeGeo(g){if(CAPE)return CAPE;const c=g.clone();const p=c.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i);const d=Math.min(1,Math.max(0,-y/1.12));p.setX(i,p.getX(i)*(1.06+.06*d));p.setZ(i,p.getZ(i)-(.15+.2*d))}p.needsUpdate=true;c.computeVertexNormals();c.computeBoundingSphere();return CAPE=c}
const SHIELD_OFF=[0,0,.22,0];
export async function buildHero(st,byId){let shieldO=null,shieldFix=0;const kn=await loadKnight();const base=SkeletonUtils.clone(kn.scene);base.updateMatrixWorld(true);const bones={};let hr=null,hl=null;
 base.traverse(o=>{if(o.isBone)bones[o.name]=o;if(/handslot\.?r$/i.test(o.name))hr=o;if(/handslot\.?l$/i.test(o.name))hl=o});
 const suit=new THREE.MeshStandardMaterial({color:0x26221f,roughness:.92});let head=null;
 base.traverse(m=>{if(!m.isMesh)return;m.castShadow=true;if(/^(1H_|2H_|Badge|Rectangle|Round|Spike|Knight_Helmet|Knight_Cape)/.test(m.name))m.visible=false;else if(/Knight_(Body|Arm|Leg)/.test(m.name))m.material=suit;if(m.name==='Knight_Cape'&&st.guild!=null){m.visible=true;m.geometry=capeGeo(m.geometry);m.material=new THREE.MeshStandardMaterial({color:new THREE.Color(GCOL[st.guild]||'#553'),roughness:.88,side:THREE.DoubleSide});m.userData.cape=1}else if(m.name==='Knight_Head'){head=m;m.material=m.material.clone();m.material.roughness=.85;m.material.color.setScalar(.82)}});
 const mx=new THREE.AnimationMixer(base);const idle=kn.animations.find(a=>a.name==='Idle');if(idle)mx.clipAction(idle).play();mx.update(.01);base.updateMatrixWorld(true);
 // emblème de la guilde cousu dans le dos de la cape (suit la poitrine)
 {let cape=null;base.traverse(m=>{if(m.userData&&m.userData.cape)cape=m});const chest=bones.chest||bones.Chest||Object.values(bones).find(b=>/chest|spine/i.test(b.name));
  if(cape&&chest&&CRESTS[st.guild]){const g=cape.geometry;g.computeBoundingBox();const bb=g.boundingBox.clone().applyMatrix4(cape.matrixWorld);const w=(bb.max.x-bb.min.x)*.5;
   const tex=crestTex(st.guild);const dec=new THREE.Mesh(new THREE.PlaneGeometry(w,w),new THREE.MeshStandardMaterial({map:tex,transparent:true,alphaTest:.35,roughness:.8,polygonOffset:true,polygonOffsetFactor:-4,depthWrite:false}));
   const ty=bb.max.y-(bb.max.y-bb.min.y)*.36;let zb=Infinity;const pv=new THREE.Vector3(),pa=g.attributes.position;for(let i=0;i<pa.count;i++){pv.fromBufferAttribute(pa,i).applyMatrix4(cape.matrixWorld);if(Math.abs(pv.y-ty)<w*.5&&Math.abs(pv.x-(bb.min.x+bb.max.x)/2)<w*.5)zb=Math.min(zb,pv.z)}if(!isFinite(zb))zb=bb.min.z;
   dec.rotation.y=Math.PI;dec.position.set((bb.min.x+bb.max.x)/2,ty,zb-.015);base.add(dec);dec.updateMatrixWorld(true);chest.attach(dec);dec.userData.crest=1}}
 const ups=[];const slots={};
 const put=(slot,it)=>{if(!it)return;if(slot==='tete'&&st.hideHelm)return;const sk=it.skin||{};const seed=hash(sk.id||it.id);const sty=sk.style||it.style||'Démoniaque',rr=sk.rar||it.rar;
  const vt=sk.type||it.type;if(it.kind==='armure'){const a=buildArmor(vt,sty,rr,seed);a.parts.forEach(p=>{const b=bones[p.bone];if(b)b.attach(p.obj)});ups.push(armorAura(a,true));slots[slot]={parts:a.parts.map(p=>p.obj),it};if(HEAD.test(vt)&&head&&/heaume/.test(vt))head.visible=false;if(head&&/capuche|heaume|cornes/.test(vt))head.userData.hood=1}
  else{const w=buildWeapon(vt,sty,rr,seed);const hand=slot==='main2'?hl:hr;if(hand){hand.add(w);if(it.type==='bouclier'){shieldO=w;const o=window.__so||SHIELD_OFF;w.position.x+=o[0];w.position.y+=o[1];w.position.z+=o[2];if(o[3])w.rotation.y+=o[3]}}ups.push(t=>w.userData.update&&w.userData.update(t));slots[slot]={parts:[w],it}}};
 const eq=st.equip;['tete','torse','jambes','main1'].forEach(s=>put(s,byId(eq[s])));if(eq.main2&&eq.main2!==eq.main1)put('main2',byId(eq.main2));
 const g=new THREE.Group();g.add(base);const H0=new THREE.Box3().setFromObject(base);const HH=H0.max.y-H0.min.y;
 const sp=await buildSpecials(st,byId,HH);g.add(sp.group);ups.push(...sp.ups);
 g.userData={bones,slots,HH,spec:sp.pos,update(t,dt){mx.update(dt);ups.forEach(u=>{try{u(t,dt)}catch(e){}});
  if(shieldO&&shieldFix<3&&t>.3){shieldFix++;g.updateMatrixWorld(true);const bb=new THREE.Box3().setFromObject(shieldO);const base=new THREE.Vector3();g.getWorldPosition(base);const floor=base.y+.09*HH/2.4;if(bb.min.y<floor){const wp=new THREE.Vector3();shieldO.getWorldPosition(wp);wp.y+=floor-bb.min.y;shieldO.parent.worldToLocal(wp);shieldO.position.copy(wp)}}}};if(st.look)await applyHead(g,st.look);return g}
export const SPEC_POS=HH=>({grimoire:new THREE.Vector3(HH*.42,HH*.62,.25),relique:new THREE.Vector3(-HH*.36,HH*.86,.15),familier:new THREE.Vector3(-HH*.5,0,-.55)});
export async function specialModel(it,HH){if(it.kind==='grimoire'){const b=buildGrimoire(it.nature,it.rar,hash(it.id));const n=normSize(b,HH*.22);return{o:n,u:t=>b.userData.update&&b.userData.update(t,1/60)}}
 if(it.kind==='relique'){const r=buildRelic(it.god,'EDCBASMU'.indexOf(it.rar));const n=normSize(r,HH*.16);return{o:n,u:t=>r.userData.update&&r.userData.update(t)}}
 if(it.kind==='familier'){const f=FAM3D.find(x=>x[0]===it.name);if(!f)return null;await loadFam(f[3]);const p=buildFamiliar3D(f,FGL);const b=new THREE.Box3().setFromObject(p);const h=b.max.y-b.min.y||1;const k=HH*Math.min(.62,.26+f[4]*.22)/h;p.scale.multiplyScalar(k);const o=new THREE.Group();o.add(p);o.rotation.y=.5;return{o,u:(t,dt)=>p.userData.update&&p.userData.update(t,dt)}}return null}
function normSize(g,size){const b=new THREE.Box3().setFromObject(g);const sz=b.getSize(new THREE.Vector3());const c=b.getCenter(new THREE.Vector3());const o=new THREE.Group();g.position.sub(c);o.add(g);o.scale.setScalar(size/Math.max(sz.x,sz.y,sz.z,1e-3));return o}
async function buildSpecials(st,byId,HH){const group=new THREE.Group();const ups=[];const P=SPEC_POS(HH);
 for(const k of['grimoire','relique','familier']){const it=byId(st.equip[k]);if(!it)continue;const m=await specialModel(it,HH);if(!m)continue;m.o.position.copy(P[k]);group.add(m.o);const y0=P[k].y;
  ups.push((t,dt)=>{m.u(t,dt);if(k!=='familier'){m.o.position.y=y0+Math.sin(t*1.5+(k==='relique'?1:0))*HH*.025;m.o.rotation.y+=dt*(k==='relique'?.8:.3)}})}return{group,ups,pos:P}}
const slotBone={tete:'head',torse:'chest',jambes:'hips',main1:'handslot.r',main2:'handslot.l'};
function stage(S,guildIdx=0){const g=new THREE.Group();const neutral=guildIdx==null;const gd=neutral?['',0x2a2420,0xffa050,'']:GUILDS[guildIdx%9];
 const fl=new THREE.Mesh(new THREE.CircleGeometry(6,64),new THREE.MeshStandardMaterial({color:0x1a181e,roughness:.95,map:noiseTex()}));fl.rotation.x=-Math.PI/2;fl.receiveShadow=true;g.add(fl);
 const ms=mist({w:10,d:10,c:0x2a2634,op:.25,layers:2,y:.08,dy:.2});g.add(ms);
 const key=new THREE.SpotLight(0xffe2c8,22,14,.5,.7,1.4);key.position.set(2.2,5.5,3.8);key.castShadow=true;key.shadow.mapSize.set(1024,1024);key.target.position.set(0,1,0);g.add(key,key.target);
 const rim=new THREE.DirectionalLight(gd[2],1.6);rim.position.set(-3,3,-4);g.add(rim);const fill=new THREE.HemisphereLight(0x6070a0,0x0a0606,.35);g.add(fill);
 // la torche quitte le sol pour le mur du fond : sa place revient au familier
 const wall=new THREE.Mesh(new THREE.PlaneGeometry(14,7),new THREE.MeshStandardMaterial({color:0x121016,roughness:.96,map:noiseTex()}));wall.position.set(0,3.5,-3.2);wall.receiveShadow=true;g.add(wall);
 const br=brazier(gd[2],.8);br.scale.setScalar(.42);br.position.set(-1.55,2.05,-3.05);g.add(br);const arm=new THREE.Mesh(new THREE.BoxGeometry(.07,.07,.32),new THREE.MeshStandardMaterial({color:0x2a2420,metalness:.6,roughness:.5}));arm.position.set(-1.55,2.0,-3.05+.13);g.add(arm);const br2=brazier(gd[2],.8);br2.scale.setScalar(.42);br2.position.set(1.55+1.2,2.05,-3.05);g.add(br2);const bn=neutral?{userData:{update(){}}}:banner(gd,1.1,2.6);if(!neutral){bn.position.set(1.6,3.4,-2.2);g.add(bn)}
 S.background=C(0x07060b);S.fog=new THREE.FogExp2(0x07060b,.07);
 g.userData.update=(t,dt)=>{ms.userData.update(t);br.userData.update(t,dt);br2.userData.update(t,dt);bn.userData.update(t)};return g}
// ---------- la vue Héros ----------
export class HeroView{constructor(canvas,st,byId,opts={}){this.cv=canvas;this.st=st;this.byId=byId;this.v=makeView(canvas,{bloom:.45});this.T=0;this.alive=true;this.fx=[];this.root=new THREE.Group();this.v.S.add(this.root);
  this.stage=stage(this.v.S,st.guild===null?null:(st.guild||0));this.v.S.add(this.stage);this.v.cam.position.set(0,1.75,5.4);this.v.cam.lookAt(0,1.05,0);this.turn=dragRotate(canvas,this.root,{auto:opts.auto??.12,home:opts.home});
  this.ready=this.rebuild();const clock=new THREE.Clock();const loop=()=>{if(!this.alive)return;requestAnimationFrame(loop);const dt=Math.min(clock.getDelta(),.05);this.tick(dt)};loop();this.onResize=()=>{this.v.size();this.refit&&this.refit()};addEventListener('resize',this.onResize)}
 async rebuild(){const h=await buildHero(this.st,this.byId);if(!this.alive)return;if(this.hero)this.root.remove(this.hero);this.hero=h;this.root.add(h);if(!this.framed){this.framed=true;const b=new THREE.Box3().setFromObject(h);const H=b.max.y-b.min.y;const cam=this.v.cam;const fit=()=>{const tn=Math.tan(THREE.MathUtils.degToRad(cam.fov/2));let d=(H*.86)/tn*(cam.aspect<.75?1.25:1);const hasF=!!this.st.equip.familier;const need=(hasF?H*.92:H*.6)/(tn*cam.aspect);d=Math.max(d,Math.min(need,d*1.45));cam.position.set(hasF?-H*.12:0,H*.58,d);cam.lookAt(hasF?-H*.12:0,H*.5,0)};fit();this.refit=fit}return h}
 tick(dt){this.T+=dt;const t=this.T;this.stage.userData.update(t,dt);if(this.hero)this.hero.userData.update(t,dt);this.turn(dt);this.fx=this.fx.filter(f=>!f(t,dt));
  const sh=this.shake||0;this.shake=sh*Math.pow(.02,dt);const o=new THREE.Vector3(Math.sin(t*37)*sh*.05,Math.sin(t*41)*sh*.05,0);this.v.cam.position.add(o);this.v.comp.render();this.v.cam.position.sub(o)}
 // 21B le flux : l'objet se dissout en particules qui coulent jusqu'au héros et s'y recondensent ; l'aura pulse
 async equipFlow(it,onDone){const col=C(RC[it.rar]);const m=await revealModel(it,1.0);m.position.set(1.45,1.2,1.2);this.v.S.add(m);
  const P=new Parts(1400,.06);this.v.S.add(P.obj);const pts=[];m.updateMatrixWorld(true);m.traverse(o=>{if(o.isMesh&&o.geometry&&o.geometry.attributes.position){const a=o.geometry.attributes.position;const step=Math.max(1,Math.floor(a.count/220));for(let i=0;i<a.count;i+=step){pts.push(new THREE.Vector3().fromBufferAttribute(a,i).applyMatrix4(o.matrixWorld))}}});
  const ring=new THREE.Mesh(new THREE.RingGeometry(.55,.62,64),new THREE.MeshBasicMaterial({color:col.clone().multiplyScalar(2),transparent:true,opacity:0,toneMapped:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,depthWrite:false}));ring.rotation.x=-Math.PI/2;ring.position.y=.04;this.v.S.add(ring);
  const aura=glow(RC[it.rar],2.6,0);aura.position.set(0,1.1,0);this.v.S.add(aura);const L=new THREE.PointLight(col,0,6,1.5);L.position.set(0,1.4,1);this.v.S.add(L);
  const slot=it.kind==='armure'?({tete:'tete',torse:'torse',jambes:'jambes'})[this.slotOf(it)]:'main1';const bone=this.hero&&(this.hero.userData.bones[slotBone[slot]]||Object.values(this.hero.userData.bones).find(b=>/handslot\.?r$/i.test(b.name)));
  const target=new THREE.Vector3(0,1.2,0);if(bone){bone.updateWorldMatrix(true,false);bone.getWorldPosition(target)}
  let t0=null,phase=0,swapped=false;
  this.fx.push((t,dt)=>{if(t0==null)t0=t;const l=t-t0;m.rotation.y+=dt*1.2;
   if(l<.5){m.scale.setScalar(lerp(.6,1,eo(l/.5)))}
   else if(phase===0){phase=1;m.visible=false;pts.forEach(p=>{const i=P.emit(p.x,p.y,p.z,RN(-.4,.4),RN(-.1,.6),RN(-.4,.4),RN(1.4,2),col.clone().lerp(C(0xffffff),.35),1.6);P.home[i]=0;P.tg[i*3]=target.x+RN(-.12,.12);P.tg[i*3+1]=target.y+RN(-.15,.15);P.tg[i*3+2]=target.z+RN(-.12,.12)})}
   if(phase===1&&l>.75){for(let i=0;i<P.n;i++)if(P.l[i]>0)P.home[i]=1;phase=2}
   if(phase>=2&&l>1.5&&!swapped){swapped=true;this.shake=.6;L.intensity=18;onDone&&onDone();this.rebuild()}
   if(swapped){const u=l-1.5;aura.material.opacity=Math.max(0,.55*Math.sin(clamp(u/1.1)*Math.PI));ring.material.opacity=Math.max(0,.9-u*.7);ring.scale.setScalar(1+u*4);L.intensity=Math.max(0,L.intensity-dt*14)}
   P.update(dt);if(l>3.2){this.v.S.remove(m,P.obj,ring,aura,L);return true}})}
 // 22B l'orbite : l'objet tourne autour du héros, puis se range à son côté en lévitation
 async orbit(it,onDone){const HH=this.hero?this.hero.userData.HH:2.4;const m=await specialModel(it,HH);if(!m){onDone&&onDone();return}const P=SPEC_POS(HH)[it.kind];const col=C(RC[it.rar]);this.v.S.add(m.o);
  const T=new Parts(500,.05);this.v.S.add(T.obj);let t0=null,done=false;const end=new THREE.Vector3();
  this.fx.push((t,dt)=>{if(t0==null)t0=t;const l=t-t0;m.u(t,dt);const R=HH*.55;
   if(l<2.4){const a=l*Math.PI*1.6;const r=lerp(R*1.4,R,l/2.4);m.o.position.set(Math.sin(a)*r,lerp(HH*1.05,P.y+.01,l/2.4),Math.cos(a)*r);for(let i=0;i<3;i++)T.emit(m.o.position.x,m.o.position.y,m.o.position.z,RN(-.1,.1),RN(-.1,.1),RN(-.1,.1),RN(.5,.9),col,1.6)}
   else{if(!done){done=true;end.copy(m.o.position)}const k=eo((l-2.4)/.6);m.o.position.lerpVectors(end,P.clone().applyAxisAngle(new THREE.Vector3(0,1,0),this.root.rotation.y),k)}
   T.update(dt);if(l>3.1){this.v.S.remove(m.o,T.obj);onDone&&onDone();this.rebuild();return true}})}
 slotOf(it){return({heaume:'tete',cornes:'tete',capuche:'tete',couronne:'tete',masque:'tete',diademe:'tete',cuirasse:'torse',maille:'torse',brigandine:'torse',robe:'torse',manteau:'torse',gilet:'torse'})[it.type]||'jambes'}
 dispose(){this.alive=false;removeEventListener('resize',this.onResize);this.v.dispose()}}
// ---------- la fiche 3D d'un objet ----------
export class ItemView{constructor(canvas,it){this.alive=true;this.v=makeView(canvas,{bloom:.55,exposure:1.1});const S=this.v.S;{const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');const col='#'+C(RC[it.rar]).getHexString();const gr=g.createRadialGradient(128,118,10,128,128,180);gr.addColorStop(0,col+'66');gr.addColorStop(.45,'#16131c');gr.addColorStop(1,'#0b0a10');g.fillStyle=gr;g.fillRect(0,0,256,256);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;S.background=t}
  const key=new THREE.DirectionalLight(0xfff0dd,2.4);key.position.set(2,3,4);const rim=new THREE.DirectionalLight(RC[it.rar],3);rim.position.set(-3,2,-3);S.add(key,rim,new THREE.HemisphereLight(0x8090b0,0x100808,.5));
  this.tilt=new THREE.Group();S.add(this.tilt);this.root=new THREE.Group();this.tilt.add(this.root);if(it.kind==='arme'||it.kind==='plan_arme')this.tilt.rotation.z=-.6;this.v.cam.position.set(0,0,4.2);this.v.cam.lookAt(0,0,0);this.turn=dragRotate(canvas,this.root,{auto:.35});
  revealModel(it,it.kind==='mat'?1.6:it.kind==='arme'||it.kind==='plan_arme'?2.9:2.1).then(m=>{if(!this.alive)return;this.m=m;this.root.add(m)});const clock=new THREE.Clock();let T=0;
  const loop=()=>{if(!this.alive)return;requestAnimationFrame(loop);const dt=Math.min(clock.getDelta(),.05);T+=dt;this.turn(dt);if(this.m&&this.m.userData.update)this.m.userData.update(T);this.tilt.position.y=Math.sin(T*1.2)*.04;this.v.comp.render()};loop()}
 dispose(){this.alive=false;this.v.dispose()}}
// ---------- 6A l'investiture ----------
function letterTex(txt,col){const c=document.createElement('canvas');c.width=c.height=512;const g=c.getContext('2d');g.textAlign='center';g.textBaseline='middle';g.font=`900 ${txt.length>1?250:380}px Cinzel, serif`;const gr=g.createLinearGradient(0,60,0,450);gr.addColorStop(0,'#fff');gr.addColorStop(.45,'#'+C(col).getHexString());gr.addColorStop(1,'#1a1620');g.fillStyle=gr;g.shadowColor='#000';g.shadowBlur=18;g.fillText(txt,256,270);g.shadowBlur=0;g.lineWidth=6;g.strokeStyle='rgba(255,255,255,.55)';g.strokeText(txt,256,270);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t}
function mannequin(mat){const g=new THREE.Group();const add=(geo,x,y,z)=>{const me=new THREE.Mesh(geo,mat);me.position.set(x,y,z);me.castShadow=true;g.add(me);return me};
 add(new THREE.CapsuleGeometry(.13,.75,4,10),-.17,.55,0);add(new THREE.CapsuleGeometry(.13,.75,4,10),.17,.55,0);add(new THREE.CapsuleGeometry(.3,.55,4,12),0,1.42,0);add(new THREE.SphereGeometry(.2,16,12),0,2.08,0);add(new THREE.CapsuleGeometry(.09,.6,4,8),-.45,1.45,0);add(new THREE.CapsuleGeometry(.09,.6,4,8),.45,1.45,0);return g}
function beam(col,rt,rb,h){const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,uniforms:{c:{value:C(col)},o:{value:0}},vertexShader:'varying vec3 n;varying vec3 vw;varying float y;void main(){n=normalize(normalMatrix*normal);vec4 mv=modelViewMatrix*vec4(position,1.);vw=normalize(-mv.xyz);y=uv.y;gl_Position=projectionMatrix*mv;}',fragmentShader:'uniform vec3 c;uniform float o;varying vec3 n;varying vec3 vw;varying float y;void main(){float f=pow(abs(dot(normalize(n),normalize(vw))),3.);float a=f*mix(.1,1.,y)*smoothstep(0.,.18,y);gl_FragColor=vec4(c*o*a,1.);}'});const me=new THREE.Mesh(new THREE.CylinderGeometry(rt,rb,h,40,1,true),m);me.userData.beam=m;return me}
export async function investiture(host,st,byId,rank,sfx){
 const ov=document.createElement('div');ov.className='scene';ov.innerHTML='<canvas></canvas><div class="sc-mid" style="top:auto;bottom:calc(env(safe-area-inset-bottom) + 90px)"></div><button class="sc-pass">Passer</button>';host.appendChild(ov);const cv=ov.querySelector('canvas'),mid=ov.querySelector('.sc-mid');
 const v=makeView(cv,{bloom:.7});const S=v.S;const gi=(st.guild||0)%9;const gd=GUILDS[gi];const col=RC[rank]||0xffc840;
 S.background=C(0x050409);S.fog=new THREE.FogExp2(0x07060b,.06);
 const stoneM=new THREE.MeshStandardMaterial({color:0x2a272c,roughness:.95,map:noiseTex()});const floor=new THREE.Mesh(new THREE.PlaneGeometry(40,40),stoneM);floor.rotation.x=-Math.PI/2;floor.receiveShadow=true;S.add(floor);
 const wall=new THREE.Mesh(new THREE.PlaneGeometry(30,14),stoneM);wall.position.set(0,7,-5);S.add(wall);for(const x of[-4.2,4.2]){const c=new THREE.Mesh(new THREE.CylinderGeometry(.42,.52,12,14),stoneM);c.position.set(x,6,-3.6);S.add(c)}
 S.add(new THREE.AmbientLight(0x2a2436,.5));const moon=new THREE.DirectionalLight(0x8090c0,.5);moon.position.set(2,10,6);S.add(moon);const key=new THREE.SpotLight(0xffe2c8,30,16,.5,.7,1.4);key.position.set(1.5,7,4);key.target.position.set(0,1,.4);key.castShadow=true;S.add(key,key.target);
 const br=brazier(gd[2],1);br.position.set(0,0,-4.2);S.add(br);const bwall=banner(gd,1.6,4.2);bwall.position.set(0,8.6,-4.85);S.add(bwall);
 const sil=new THREE.MeshStandardMaterial({color:0x0b0a0e,roughness:.85});const torches=[];for(let k=0;k<5;k++)for(const sx of[-1,1]){const m=mannequin(sil);m.position.set(sx*RN(1.7,2.1),0,-k*1.1+.8);m.rotation.y=-sx*Math.PI/2;m.scale.setScalar(RN(.95,1.08));S.add(m);const tl=glow(0xff8a3a,.35,.9);tl.position.set(m.position.x-sx*.3,2.1,m.position.z);S.add(tl);torches.push(tl)}
 const hero=await buildHero(st,byId);{const b=new THREE.Box3().setFromObject(hero);hero.scale.setScalar(1.75/(b.max.y-b.min.y))}hero.position.set(0,0,.75);hero.rotation.y=Math.PI;S.add(hero);
 const capt=mannequin(new THREE.MeshStandardMaterial({color:0x14121a,roughness:.7}));capt.position.set(0,0,-.6);S.add(capt);
 const sword0=buildWeapon('espadon','Céleste','A',7);{const b=new THREE.Box3().setFromObject(sword0);sword0.scale.setScalar(1.5/(b.max.y-b.min.y))}const sword=new THREE.Group();sword.add(sword0);S.add(sword);
 const ban=banner(gd,2.2,3.2);ban.position.set(0,7.8,-.2);ban.scale.y=.01;S.add(ban);
 const L=new THREE.Mesh(new THREE.PlaneGeometry(1.4,1.4),new THREE.MeshBasicMaterial({map:letterTex(rank,col),transparent:true,toneMapped:false,opacity:0}));S.add(L);const Lg=new THREE.PointLight(col,0,8,1.6);S.add(Lg);
 const shaft=beam(col,.6,1.8,10);shaft.position.set(0,5,.6);S.add(shaft);const SP=new Parts(400,.07);SP.drag=.5;S.add(SP.obj);let boom=false,T=0,shake=0,alive=true,played=false;
 let resolve;const done=new Promise(r=>resolve=r);const finish=()=>{if(!alive)return;alive=false;ov.classList.add('out');setTimeout(()=>{ov.remove();v.dispose()},350);resolve()};
 ov.addEventListener('click',e=>{if(e.target.classList.contains('sc-pass')||T>8.2)finish()});
 const size=()=>{v.size();v.cam.fov=cv.clientWidth<cv.clientHeight?52:40;v.cam.updateProjectionMatrix()};size();
 const clock=new THREE.Clock();const loop=()=>{if(!alive)return;requestAnimationFrame(loop);const dt=Math.min(clock.getDelta(),.05);T+=dt;const t=T;
  if(!played&&t>.2){played=true;sfx&&sfx('rank_up')}
  br.userData.update(t,dt);bwall.userData.update(t);ban.userData.update(t);hero.userData.update(t,dt);torches.forEach((tl,i)=>tl.material.opacity=.7+.25*Math.sin(t*9+i));
  const hand=new THREE.Vector3(.42,1.5,-.45);const up=new THREE.Vector3(.1,1,.15).normalize();const shR=new THREE.Vector3(.28,1.35,.6),shL=new THREE.Vector3(-.28,1.35,.6);const dR=shR.clone().sub(hand).normalize(),dL=shL.clone().sub(hand).normalize();
  let dir=up.clone();if(t>1.2)dir.lerp(dR,eo((t-1.2)/.8));if(t>2.6){dir.copy(dR).lerp(up,Math.sin(clamp((t-2.6)/.9)*Math.PI)*.6).lerp(dL,eo((t-2.6)/.9))}if(t>3.8)dir.lerp(up,eo((t-3.8)/.8));dir.normalize();sword.position.copy(hand);sword.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),dir);
  ban.scale.y=Math.max(.01,eo((t-4)/1.2));
  const d=eo((t-5)/1.8);L.position.set(0,lerp(7.5,3.5,d),.6);L.material.opacity=sm(5,5.4,t);Lg.position.copy(L.position);shaft.userData.beam.uniforms.o.value=sm(5,6,t)*.35;
  if(t>6.8&&!boom){boom=true;shake=1;Lg.intensity=40;for(let i=0;i<220;i++)SP.emit(0,3.5,.6,RN(-3,3),RN(-2,3),RN(-2,2),RN(.5,1.4),C(col),3);mid.innerHTML=`<div class="sc-big" style="color:#${C(col).getHexString()}">Rang ${rank}</div><div class="sc-s">${gd[0]} t'adoube. Touche pour continuer.</div>`}
  if(boom){Lg.intensity=Math.max(10,Lg.intensity*Math.pow(.2,dt))}SP.update(dt);shake*=Math.pow(.02,dt);
  const pull=sm(4.6,7,t);v.cam.position.set(lerp(1.4,0,pull)+Math.sin(t*37)*shake*.04,lerp(2.1,2.7,pull),lerp(5.6,7.6,pull));v.cam.lookAt(0,lerp(1.3,2.9,pull),0);v.comp.render()};loop();
 addEventListener('resize',size);return done}
