// La bibliothèque de la guilde : une étagère par rareté de grimoire (E en haut, M en bas),
// et tout en bas un étage vitré réservé aux Uniques. Chaque emplacement correspond à une nature :
// un livre s'y range dès qu'on possède un grimoire de cette nature et de cette rareté, sinon l'emplacement reste vide.
import * as THREE from 'three';
import {makeView} from './hero3d.js';
import {noiseTex} from './fx.js';
import {NATFX} from './weapons.js';
import * as D from './data.js';
const NATS=D.GRIM_NAT.map(x=>x[0]);
const SHELVES=['E','D','C','B','A','S','M','U'];
const RCOL={E:0x9aa0a6,D:0x5fd38a,C:0x4aa3ff,B:0xb06bff,A:0xff9a3c,S:0xff4d5e,M:0xffd34a,U:0xffffff};
const SW=.2,SH=.46,GAP=.035;
function plate(txt,col){const c=document.createElement('canvas');c.width=128;c.height=128;const x=c.getContext('2d');x.fillStyle='#1a120c';x.beginPath();x.arc(64,64,58,0,7);x.fill();x.lineWidth=7;x.strokeStyle='#'+new THREE.Color(col).getHexString();x.stroke();x.fillStyle=x.strokeStyle;x.font='800 64px Archivo, Inter, sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(txt,64,68);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t}
function countTex(n){const c=document.createElement('canvas');c.width=64;c.height=64;const x=c.getContext('2d');x.fillStyle='rgba(10,8,6,.85)';x.beginPath();x.arc(32,32,28,0,7);x.fill();x.fillStyle='#f0d9a6';x.font='700 30px Inter, sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText('×'+n,32,34);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t}
function spineTex(nat,col){const c=document.createElement('canvas');c.width=64;c.height=256;const x=c.getContext('2d');const g=x.createLinearGradient(0,0,64,0);const cc=new THREE.Color(col);const dk='#'+cc.clone().multiplyScalar(.28).getHexString(),md='#'+cc.clone().multiplyScalar(.55).getHexString();g.addColorStop(0,dk);g.addColorStop(.5,md);g.addColorStop(1,dk);x.fillStyle=g;x.fillRect(0,0,64,256);
 x.fillStyle='#c9a24f';x.fillRect(0,22,64,7);x.fillRect(0,227,64,7);x.fillRect(0,40,64,3);x.fillRect(0,213,64,3);
 x.save();x.translate(36,128);x.rotate(-Math.PI/2);x.fillStyle='#f3e3bd';x.font='600 26px Cinzel, serif';x.textAlign='center';x.textBaseline='middle';x.fillText(nat.length>11?nat.slice(0,10)+'.':nat,0,0);x.restore();const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t}
export function mountLibrary(cv,st,onPick){const v=makeView(cv,{bloom:.45,exposure:1.05});const S=v.S;S.background=new THREE.Color(0x0a0807);S.fog=new THREE.FogExp2(0x0a0807,.06);S.environmentIntensity=.25;
 const W=NATS.length*(SW+GAP)+GAP,H=SHELVES.length*SH;const root=new THREE.Group();S.add(root);
 const wood=new THREE.MeshStandardMaterial({color:0x3a2416,roughness:.78,map:noiseTex()}),dark=new THREE.MeshStandardMaterial({color:0x1c120b,roughness:.9});
 // murs et sol
 const wall=new THREE.Mesh(new THREE.PlaneGeometry(30,14),new THREE.MeshStandardMaterial({color:0x17120f,roughness:.95,map:noiseTex()}));wall.position.set(0,5,-.55);root.add(wall);
 const fl=new THREE.Mesh(new THREE.PlaneGeometry(30,12),new THREE.MeshStandardMaterial({color:0x120d0a,roughness:.95,map:noiseTex()}));fl.rotation.x=-Math.PI/2;fl.position.y=-.02;root.add(fl);
 // le meuble
 const back=new THREE.Mesh(new THREE.BoxGeometry(W+.3,H+.4,.05),dark);back.position.set(0,H/2+.1,-.42);root.add(back);
 for(const sx of[-1,1]){const side=new THREE.Mesh(new THREE.BoxGeometry(.14,H+.5,.5),wood);side.position.set(sx*(W/2+.12),H/2+.1,-.2);root.add(side)}
 const top=new THREE.Mesh(new THREE.BoxGeometry(W+.5,.16,.58),wood);top.position.set(0,H+.4,-.18);root.add(top);
 const books=[],pick=[];const owned={};for(const it of st.inv)if(it.kind==='grimoire'){const k=it.rar+'|'+it.nature;(owned[k]=owned[k]||[]).push(it)}
 SHELVES.forEach((r,si)=>{const y=H-(si+1)*SH+.12;const board=new THREE.Mesh(new THREE.BoxGeometry(W+.12,.05,.46),wood);board.position.set(0,y,-.2);root.add(board);
  const pl=new THREE.Mesh(new THREE.CircleGeometry(.11,32),new THREE.MeshBasicMaterial({map:plate(r,RCOL[r]),transparent:true}));pl.position.set(-W/2-.12,y+SH/2,.06);root.add(pl);
  NATS.forEach((n,ni)=>{const x=-W/2+GAP+SW/2+ni*(SW+GAP);const list=owned[r+'|'+n];const col=(NATFX[n]&&NATFX[n].c)||0x8a6a4a;
   if(list){const h=.34+((ni*7)%5)*.012;const m=new THREE.Mesh(new THREE.BoxGeometry(SW*.92,h,.28),[dark,dark,new THREE.MeshStandardMaterial({color:0xd8c9a6,roughness:.9}),dark,new THREE.MeshStandardMaterial({map:spineTex(n,col),roughness:.55,metalness:.1,emissive:new THREE.Color(col),emissiveIntensity:r==='U'||r==='M'?.55:.3,emissiveMap:spineTex(n,col)}),dark]);
    m.position.set(x,y+.025+h/2,-.1);m.rotation.z=((ni*13)%7-3)*.006;m.userData={id:list[0].id,base:m.position.clone()};if(books.length<16){const halo=new THREE.PointLight(col,.35,.55,2);halo.position.set(x,y+.25,.12);root.add(halo)}root.add(m);books.push(m);pick.push(m);
    if(list.length>1){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:countTex(list.length),transparent:true,depthTest:false}));s.scale.setScalar(.13);s.position.set(x,y+.08,.0);root.add(s)}}
   else{const ghost=new THREE.Mesh(new THREE.BoxGeometry(SW*.9,.32,.26),new THREE.MeshBasicMaterial({color:0xc8a878,transparent:true,opacity:.025,depthWrite:false}));ghost.position.set(x,y+.025+.16,-.2);root.add(ghost);
    const edge=new THREE.LineSegments(new THREE.EdgesGeometry(ghost.geometry),new THREE.LineBasicMaterial({color:0x8a7456,transparent:true,opacity:.13}));edge.position.copy(ghost.position);root.add(edge)}});
  // l'étage du bas, vitré, pour les Uniques
  if(r==='U'){const glass=new THREE.Mesh(new THREE.PlaneGeometry(W+.06,SH-.04),new THREE.MeshPhysicalMaterial({color:0xcfe6ff,transparent:true,opacity:.16,roughness:.05,metalness:0,transmission:.6,clearcoat:1}));glass.position.set(0,y+SH/2,.05);root.add(glass);
   const trim=new THREE.Mesh(new THREE.BoxGeometry(W+.12,.03,.03),new THREE.MeshStandardMaterial({color:0xc9a24f,metalness:.9,roughness:.3}));for(const yy of[y+.02,y+SH-.03]){const tr=trim.clone();tr.position.set(0,yy,.06);root.add(tr)}
   const gl=new THREE.PointLight(0xffe8c0,1.2,2.2,2);gl.position.set(0,y+SH/2,.2);root.add(gl)}});
 // lumières : bougies chaudes de part et d'autre
 S.add(new THREE.HemisphereLight(0x8a7a6a,0x0a0606,.55));const key=new THREE.SpotLight(0xffd9a8,26,14,.7,.8,1.5);key.position.set(0,H+2.5,3.5);key.target.position.set(0,H/2,-.3);S.add(key,key.target);
 const cand=[];for(const sx of[-1,1]){const l=new THREE.PointLight(0xffa850,2.4,5,1.8);l.position.set(sx*(W/2+.5),H*.62,.6);S.add(l);cand.push(l)}
 // caméra : on voit toute la hauteur, on glisse pour parcourir la largeur
 const cam=v.cam;let px=-W/2+1,tx=px;const maxX=W/2-.8,minX=-W/2+.8;
 const fit=()=>{v.size();cam.fov=48;cam.updateProjectionMatrix()};fit();addEventListener('resize',fit);
 const dist=()=>Math.max(4.2,(H*.58)/Math.tan(THREE.MathUtils.degToRad(cam.fov/2)));
 let down=null,moved=0;const rc=new THREE.Raycaster(),mv=new THREE.Vector2();
 cv.addEventListener('pointerdown',e=>{down={x:e.clientX,px:tx};moved=0});
 cv.addEventListener('pointermove',e=>{if(!down)return;const dx=e.clientX-down.x;moved=Math.max(moved,Math.abs(dx));tx=Math.max(minX,Math.min(maxX,down.px-dx*.012))});
 cv.addEventListener('pointerup',e=>{const was=down;down=null;if(!was||moved>8)return;const r=cv.getBoundingClientRect();mv.set((e.clientX-r.left)/r.width*2-1,-((e.clientY-r.top)/r.height)*2+1);rc.setFromCamera(mv,cam);const h=rc.intersectObjects(pick,false)[0];if(h){const b=h.object;b.userData.pull=1;setTimeout(()=>onPick(b.userData.id),260)}});
 let alive=true,t=0,last=performance.now();const loop=now=>{if(!alive)return;requestAnimationFrame(loop);if(document.hidden)return;const dt=Math.min(.05,(now-last)/1000);last=now;t+=dt;
  px+=(tx-px)*Math.min(1,dt*6);cam.position.set(px,H*.52,dist());cam.lookAt(px*.96,H*.5,-.2);
  cand.forEach((l,i)=>l.intensity=2.2+.35*Math.sin(t*7+i*2)+.2*Math.sin(t*13+i));
  books.forEach(b=>{const p=b.userData.pull||0;if(p>0){b.userData.pull=Math.max(0,p-dt*1.2)}const k=Math.sin((1-(b.userData.pull||0))*Math.PI);b.position.z=b.userData.base.z+(b.userData.pull?k*.16:0)});v.comp.render()};requestAnimationFrame(loop);
 cv.animate([{opacity:0},{opacity:1}],{duration:700,easing:'ease-out',fill:'both'});
 return{dispose(){alive=false;removeEventListener('resize',fit);try{v.dispose()}catch(e){}}}}
