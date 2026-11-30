// Familiers : vrais animaux animés (Quaternius CC0, Khronos/PixelMannen, Kelgar CC0, three.js / ro.me).
// Aucune anatomie inventée : la rareté joue sur le pelage, les yeux, la taille et l'aura de l'élément.
import * as THREE from 'three';
import * as SkeletonUtils from 'three/addons/utils/SkeletonUtils.js';
import {V} from './weapons.js';
import {addParts} from './myth3d.js';
// [nom, rareté, nature, modèle, hauteur, pelage, effets]
// pelage : null = naturel ; {d,m,l} = sombre/principal/clair (modèles à aplats) ; {tint:[couleur,part d'origine]} (modèles texturés)
export const FAMS=[
['Lapin de garenne','E','Terre','rabbit',.42,null,{}],
['Chiot des rues','E','Terre','dog',.5,null,{}],
['Renard roux','E','Feu','fox',.55,null,{}],
['Husky des neiges','D','Glace','husky',.62,null,{}],
['Biche des bois','D','Végétal','deer',.85,null,{}],
['Jackalope','D','Terre','rabbit',.5,null,{myth:1,parts:[{t:'antlers',c:0x6a5036,sc:.95,gap:.05,off:[0,.02,.03],tilt:.15}]}],
['Loup gris','C','Vent','wolf',.78,null,{}],
['Cheval de trait','C','Terre','horse',1.15,null,{}],
['Renard argenté','C','Glace','fox',.6,{tint:[0xa8acb4,0]},{p:'frost'}],
['Cerf des forêts','B','Végétal','stag',1.15,null,{p:'leaves'}],
['Loup noir','B','Ténèbres','wolf',.85,{d:0x08070a,m:0x16141a,l:0x2a262e},{eyes:0xffc030,p:'shadow'}],
['Kitsune à trois queues','B','Transformation','fox',.62,{tint:[0xd6cec2,.05]},{myth:1,eyes:0xff5a8a,parts:[{t:'tails',n:3,L:.75,R:.14,c:0xd6cec2,tip:0xd8285a,tipAt:.8,th0:.6,curl:.9,fan:.85,hide:1}]}],
['Griffon des falaises','A','Vent','wolf',.9,{names:{Main:0xa8783e,Main_Light:0xd8b880,Nose:0x3a2a1a}},{myth:1,eyes:0xffb020,parts:[{t:'eagle',c:0xcfc8ba,c2:0xb08850,beak:0xe8b830,cere:0xf0c840,eye:0xffa020,sc:.82,off:[0,.03,.08]},{t:'wings',c1:0x8a5e2e,c2:0x3a2614,cov:0xc8a066,sc:.72,off:[0,.08,-.04],raise:.9,sweep:.5}]}],
['Cauchemar','A','Ténèbres','horse',1.3,{names:{Main:0x0c0b10,Main_Dark:0x060608,Main_Light:0x1c1a22,Muzzle:0x121016,Hooves:0x050505,Hair:{c:0x2a0a4a,e:0x8a2aff,ei:1.4}}},{myth:1,eyes:0xc05aff,parts:[{t:'flames',on:['neck'],c1:0xd08aff,c2:0x4a0aaa,size:.12,rise:.2,n:180,jit:.05,life:.7,off:[0,.15,-.06],gain:1.5},{t:'flames',on:['tail'],c1:0xd08aff,c2:0x4a0aaa,size:.08,rise:.15,n:90,jit:.06,life:.7,gain:1.3},{t:'flames',on:['FFL','FFR','FFBL','FFBR'],c1:0xd08aff,c2:0x4a0aaa,size:.06,rise:.12,n:80,jit:.04,life:.5,gain:1.2}]}],
['Chien des enfers','A','Feu','wolf',.9,{d:0x0a0806,m:0x1a1210,l:0x3a2016},{myth:1,eyes:0xff7a10,parts:[{t:'horns',c:0x1a1410,tip:0xff5a10,sc:.85,gap:.07,off:[0,.05,.02],tilt:.1},{t:'flames',on:['back','neck'],c1:0xffc050,c2:0xff2a00,size:.08,rise:.4,n:200,jit:.1,off:[0,.07,0],gain:1.2}]}],
['Loup sanguinaire','S','Sang','wolf',.98,{d:0x1a0406,m:0x3a0a0e,l:0x5a1a1a},{eyes:0xff1a10,p:'blood'}],
['Licorne','S','Lumière','horse',1.3,{names:{Main:0xf4f2f6,Main_Dark:0xd8d4e0,Main_Light:0xffffff,Muzzle:0xe8e2ea,Hooves:0xc8b070,Hair:{c:0xe8dcff,e:0xb8a0ff,ei:.35}}},{myth:1,eyes:0x9fd0ff,p:'motes',parts:[{t:'horn',L:.22,R:.022,c:0xfff4d8,glow:0xffe0a0,off:[0,.02,.07],tilt:.9}]}],
['Péryton','S','Vent','stag',1.25,{d:0x0a0a10,m:0x1a1820,l:0x34303e},{myth:1,eyes:0x7affd8,p:'shadow',parts:[{t:'wings',c1:0x1a1822,c2:0x050508,cov:0x2e2a38,sc:.62,off:[0,.08,-.03],raise:.85,sweep:.55}]}],
['Pégase','M','Lumière','horse',1.45,{names:{Main:0xf6f4f0,Main_Dark:0xdcd6cc,Main_Light:0xffffff,Muzzle:0xe8e2da,Hooves:0xd8b860,Hair:{c:0xf0d890,e:0xffc860,ei:.25}}},{myth:1,eyes:0xffe8a0,p:'motes',parts:[{t:'wings',c1:0xe8e4dc,c2:0xd0b47a,cov:0xf2eee6,sc:.78,off:[0,.1,-.02],raise:.8,sweep:.45}]}],
['Dragon ancestral','M','Feu','dragon',1.35,{names:{Dragon_Main:0x5a1410,Dragon_Secondary:0xd8a040,Dragon_Horn:0x2a1a12}},{eyes:0xffb020,p:'embers',fly:1}],
['Kirin','M','Foudre','deer',1.2,{d:0x1a2a4a,m:0xc89a38,l:0xf2e0a8},{myth:1,parts:[{t:'antlers',c:0xe8c060,sc:.6,gap:.035,off:[0,.03,.01],tilt:-.35},{t:'flames',on:['neck'],c1:0xd8f4ff,c2:0x2a8aff,size:.07,rise:.25,n:120,jit:.05,life:.6,off:[0,.14,-.05]},{t:'flames',on:['FFL','FFR','FFBL','FFBR'],c1:0xd8f4ff,c2:0x2a8aff,size:.045,rise:.1,n:60,jit:.03,life:.4}]}],
['Fenrir, loup-roi des neiges','U','Glace','wolf',1.5,{d:0x4a5462,m:0xb8c4d0,l:0xf0f4f8},{myth:1,eyes:0x7ad8ff,p:'frost',parts:[{t:'chains',R:.1,c:0x8a9098,off:[0,0,0],tilt:-.35}]}],
['Kyūbi, renard à neuf queues','U','Feu','fox',1.75,{tint:[0xffa040,.25]},{myth:1,eyes:0xffd040,parts:[{t:'tails',n:9,L:.85,R:.12,c:0xe88a2a,tip:0xfff0c8,glow:0x2a0800,tipAt:.8,th0:.15,curl:1.35,fan:2.9,hide:1},{t:'flames',on:['back'],c1:0xffd060,c2:0xff3a00,size:.04,rise:.35,n:80,jit:.1}]}],
['Destrier spectral','U','Mort','horse',1.6,{ghost:0x5affd0},{eyes:0x9affe0,p:'souls'}]];
const ANIM={dragon:'CharacterArmature|Flying_Idle',rabbit:'Basic',dog:'Idle',fox:'Survey',husky:'Idle',deer:'Idle_2',wolf:'Idle',horse:'Idle',stag:'Idle'};
const TX={};function tintTex(map,hex,keep){const key=map.uuid+hex+keep;if(TX[key])return TX[key];const img=map.image;const c=document.createElement('canvas');c.width=img.width;c.height=img.height;const x=c.getContext('2d');x.drawImage(img,0,0);const d=x.getImageData(0,0,c.width,c.height);const t=new THREE.Color(hex);
 for(let i=0;i<d.data.length;i+=4){const r=d.data[i],g=d.data[i+1],b=d.data[i+2];const l=(r*.3+g*.59+b*.11)/255;const k=.35+l*1.25;d.data[i]=Math.min(255,(t.r*255*k)*(1-keep)+r*keep);d.data[i+1]=Math.min(255,(t.g*255*k)*(1-keep)+g*keep);d.data[i+2]=Math.min(255,(t.b*255*k)*(1-keep)+b*keep)}
 x.putImageData(d,0,0);const tx=new THREE.CanvasTexture(c);tx.flipY=map.flipY;tx.colorSpace=THREE.SRGBColorSpace;return TX[key]=tx}
const PCOL={frost:[0x9fe6ff,.06,'fall'],mist:[0xd8e8f0,.14,'rise'],leaves:[0x7ac050,.07,'fall'],shadow:[0x5a2aaa,.09,'rise'],drops:[0x7ad8ff,.05,'fall'],blood:[0xa00a10,.1,'rise'],motes:[0xffe8a0,.05,'rise'],embers:[0xff6a10,.06,'rise'],fire:[0xff8a20,.12,'rise'],stars:[0xffffff,.05,'fall'],souls:[0x7affd8,.12,'rise']};
let _dot=null;const dot=()=>{if(_dot)return _dot;const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d');const g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.4,'rgba(255,255,255,.6)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,64,64);return _dot=new THREE.CanvasTexture(c)};
const lum=c=>c.r*.3+c.g*.59+c.b*.11;
export function buildFamiliar3D(f,GL){const[name,rar,nat,mdl,H,coat,fx]=f;const src=GL[mdl];const outer=new THREE.Group();if(!src)return outer;const anim=[];
 const s=SkeletonUtils.clone(src.scene);const mats=[];s.traverse(o=>{if(o.isMesh){o.castShadow=true;o.material=o.material.clone();mats.push(o.material)}});
 const eyeRe=/Eye|Pupil/i;const body=mats.filter(m=>!eyeRe.test(m.name||''));
 if(coat&&coat.tint){mats.forEach(m=>{if(m.map){m.map=tintTex(m.map,coat.tint[0],coat.tint[1]);m.color.set(0xffffff)}});const t=new THREE.Color(coat.tint[0]);s.traverse(o=>{if(o.isMesh&&o.geometry.attributes.color){o.geometry=o.geometry.clone();const ca=o.geometry.attributes.color;for(let i=0;i<ca.count;i++){const l=ca.getX(i)*.3+ca.getY(i)*.59+ca.getZ(i)*.11;const kk=.35+l*1.3;ca.setXYZ(i,t.r*kk*(1-coat.tint[1])+ca.getX(i)*coat.tint[1],t.g*kk*(1-coat.tint[1])+ca.getY(i)*coat.tint[1],t.b*kk*(1-coat.tint[1])+ca.getZ(i)*coat.tint[1])}ca.needsUpdate=true}})}
 else if(coat&&coat.ghost){mats.forEach(m=>{m.transparent=true;m.opacity=eyeRe.test(m.name||'')?1:.5;m.emissive=new THREE.Color(coat.ghost);m.emissiveIntensity=.35;m.color.lerp(new THREE.Color(coat.ghost),.6);m.depthWrite=false})}
 else if(coat&&coat.names){mats.forEach(m=>{const v=coat.names[m.name];if(v==null)return;if(typeof v==='object'){if(v.c!=null)m.color.set(v.c);if(v.e){m.emissive=new THREE.Color(v.e);m.emissiveIntensity=v.ei||1}}else m.color.set(v)})}
 else if(coat){const sorted=[...new Set(body)].sort((a,b)=>lum(a.color)-lum(b.color));sorted.forEach((m,i)=>{const u=sorted.length>1?i/(sorted.length-1):.5;const c=u<.34?coat.d:u<.67?coat.m:coat.l;m.color.set(c);if(coat.metal){m.metalness=.75;m.roughness=.3}})}
 mats.forEach(m=>{if(!coat||!coat.metal){m.metalness=0;m.roughness=Math.max(.55,m.roughness||.6)}});
 if(fx.eyes)mats.filter(m=>eyeRe.test(m.name||'')).forEach(m=>{m.emissive=new THREE.Color(fx.eyes);m.emissiveIntensity=fx.eyeI||2.2});
 const g=new THREE.Group();g.add(s);outer.add(g);
 s.updateMatrixWorld(true);s.traverse(o=>{if(o.isSkinnedMesh){o.skeleton.update();o.computeBoundingBox()}});const bb=new THREE.Box3().setFromObject(s,true);const sz=bb.getSize(V());const k=H/Math.max(sz.y,fx.fly?sz.x*.45:0);s.scale.multiplyScalar(k);s.position.y=-bb.min.y*k;
 const mx=new THREE.AnimationMixer(s);const clips=src.animations;const c=(ANIM[mdl]&&clips.find(a=>a.name===ANIM[mdl]))||clips.find(a=>/Idle$/.test(a.name))||clips[0];let ac=null;if(c){ac=mx.clipAction(c);ac.play();mx.update(0)}
 const after=[];if(fx.parts){s.updateMatrixWorld(true);addParts(outer,s,H,mdl,fx.parts,anim,after)}if(ac)ac.time=Math.random()*c.duration;
 if(fx.p){const[col,size,mode]=PCOL[fx.p];const n=fx.p==='shadow'||fx.p==='souls'?50:36;const pg=new THREE.BufferGeometry();const pp=new Float32Array(n*3);pg.setAttribute('position',new THREE.BufferAttribute(pp,3));const pts=new THREE.Points(pg,new THREE.PointsMaterial({map:dot(),color:col,size:size*Math.max(1,H)*1.4,transparent:true,opacity:.8,blending:THREE.AdditiveBlending,depthWrite:false}));outer.add(pts);const sd=Array.from({length:n},()=>[Math.random()*6.283,Math.random(),Math.random()]);
  anim.push(t=>{for(let i=0;i<n;i++){const[a,r,ph]=sd[i];const f2=(t*.3+ph)%1;pp[i*3]=Math.cos(a+t*.1)*(.25+r*.5)*H;pp[i*3+1]=mode==='fall'?(1-f2)*H*1.4:(.05+f2*1.3)*H;pp[i*3+2]=Math.sin(a+t*.1)*(.25+r*.5)*H}pg.attributes.position.needsUpdate=true})}
 outer.userData={name,rar,nat,h:H,update(t,dt=1/60){mx.update(dt);after.forEach(f2=>f2());anim.forEach(f2=>f2(t,dt));if(fx.fly){g.position.y=H*.55+Math.sin(t*1.4)*.06*H;g.rotation.y=Math.sin(t*.4)*.5}}};return outer}
export const famH=n=>{const f=FAMS.find(x=>x[0]===n);return f?f[4]:1};
