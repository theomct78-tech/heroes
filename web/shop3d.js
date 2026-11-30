// La boutique de la guilde : six meubles-vitrines, chacun sous une vitre, l'objet tournant dessous.
// Une étiquette de cire est collée sur chaque vitre avec le prix ; la toucher ouvre la fiche de l'objet.
// Au renouvellement (28F), des draps de velours couvrent les vitrines puis sont tirés pour découvrir les nouveaux objets.
import * as THREE from 'three';
import {makeView,Parts,glow} from './hero3d.js';
import {revealModel} from './thumbs.js';
import {noiseTex} from './fx.js';
const C=c=>new THREE.Color(c);const RN=(a,b)=>a+Math.random()*(b-a);const eo=x=>1-Math.pow(1-Math.min(1,Math.max(0,x)),3);
const RCOL={E:0x9aa0a6,D:0x5fd38a,C:0x4aa3ff,B:0xb06bff,A:0xff9a3c,S:0xff4d5e,M:0xffd34a,U:0xffffff};
function tagTex(txt,col,sold){const c=document.createElement('canvas');c.width=256;c.height=128;const x=c.getContext('2d');
 x.fillStyle=sold?'#3a3438':'#e9dcc0';x.beginPath();x.roundRect(8,8,240,112,18);x.fill();x.strokeStyle='#8a6a3a';x.lineWidth=4;x.stroke();
 x.fillStyle=sold?'#6a2a2a':'#a8321e';x.beginPath();x.arc(40,64,22,0,7);x.fill();x.fillStyle='#e9c6a0';x.font='700 22px serif';x.textAlign='center';x.textBaseline='middle';x.fillText('✦',40,66);
 x.fillStyle=sold?'#a89c90':'#2a1a0e';x.font='700 40px Inter, sans-serif';x.textAlign='left';x.fillText(sold?'Vendu':txt,74,56);x.fillStyle='#'+C(col).getHexString();x.fillRect(74,86,150,8);
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t}
export function mountShop(cv,items,sold,fmt,onPick,{reveal=false,onDrape=null}={}){const snd=onDrape;const v=makeView(cv,{bloom:.55,exposure:1.05});const S=v.S;S.background=C(0x0c0908);S.fog=new THREE.FogExp2(0x0c0908,.07);S.environmentIntensity=.35;
 const wood=new THREE.MeshStandardMaterial({color:0x3a2416,roughness:.75,map:noiseTex()}),trim=new THREE.MeshStandardMaterial({color:0xb08a46,metalness:.85,roughness:.35});
 const fl=new THREE.Mesh(new THREE.PlaneGeometry(30,30),new THREE.MeshStandardMaterial({color:0x2a1c14,roughness:.9,map:noiseTex()}));fl.rotation.x=-Math.PI/2;S.add(fl);
 const wall=new THREE.Mesh(new THREE.PlaneGeometry(30,12),new THREE.MeshStandardMaterial({color:0x1c1512,roughness:.95,map:noiseTex()}));wall.position.set(0,5,-6.5);S.add(wall);
 S.add(new THREE.HemisphereLight(0xa08a70,0x100806,.5));const key=new THREE.SpotLight(0xffe2b8,30,22,.75,.7,1.4);key.position.set(0,9,5);key.target.position.set(0,0,-2.4);S.add(key,key.target);const back=new THREE.PointLight(0xffc890,14,9,1.6);back.position.set(0,3.2,-4);S.add(back);
 const slots=[[-1.15,0],[1.15,0],[-1.15,-2.3],[1.15,-2.3],[-1.15,-4.6],[1.15,-4.6]];const cases=[],pick=[],drapes=[];
 items.forEach((it,i)=>{const[x,z]=slots[i];const g=new THREE.Group();g.position.set(x,0,z);S.add(g);const col=RCOL[it.rar]||0xffffff;
  const base=new THREE.Mesh(new THREE.BoxGeometry(1.5,.9,1.2),wood);base.position.y=.45;g.add(base);const top=new THREE.Mesh(new THREE.BoxGeometry(1.6,.07,1.3),trim);top.position.y=.93;g.add(top);
  const velvet=new THREE.Mesh(new THREE.BoxGeometry(1.36,.04,1.06),new THREE.MeshStandardMaterial({color:0x3a0e18,roughness:.95}));velvet.position.y=.98;g.add(velvet);
  const glass=new THREE.Mesh(new THREE.BoxGeometry(1.4,1.05,1.1),new THREE.MeshPhysicalMaterial({color:0xddeeff,transparent:true,opacity:.14,roughness:.04,metalness:0,clearcoat:1,depthWrite:false}));glass.position.y=1.5;g.add(glass);
  const edges=new THREE.LineSegments(new THREE.EdgesGeometry(glass.geometry),new THREE.LineBasicMaterial({color:0xb08a46,transparent:true,opacity:.7}));edges.position.copy(glass.position);g.add(edges);
  const L=new THREE.PointLight(col,sold.includes(i)?0:3.2,2.6,2);L.position.set(0,1.6,.2);g.add(L);const halo=glow(col,1.1,sold.includes(i)?0:.22);halo.position.set(0,1.45,0);g.add(halo);
  const tag=new THREE.Mesh(new THREE.PlaneGeometry(.5,.25),new THREE.MeshBasicMaterial({map:tagTex(fmt(it),col,sold.includes(i)),transparent:true}));tag.position.set(.36,1.14,.56);tag.rotation.z=-.06;g.add(tag);tag.userData.idx=i;pick.push(tag);glass.userData.idx=i;pick.push(glass);
  const c={g,it,L,halo,model:null,tag,glass};cases.push(c);
  if(!sold.includes(i))revealModel(it,1.05).then(m=>{c.model=m;m.position.set(0,1.5,0);g.add(m)}).catch(()=>{});
  // drap de velours (renouvellement)
  if(reveal){const geo=new THREE.BoxGeometry(1.7,1.4,1.4,24,14,24);const p=geo.attributes.position;const base=Float32Array.from(p.array);
   for(let k=0;k<p.count;k++){const x=p.getX(k),y=p.getY(k),z=p.getZ(k);const ang=Math.atan2(z,x);const hang=Math.max(0,-(y-.7))/1.4;// plis verticaux plus marqués vers le bas
    const f=1+hang*(.08+.05*Math.sin(ang*9+i))+ (y>.69?-.04:0);p.setX(k,x*f);p.setZ(k,z*f);if(y<-.69)p.setY(k,y-.05*Math.sin(ang*7+i*2)-.04)}
   geo.computeVertexNormals();const rest=Float32Array.from(p.array);
   const dr=new THREE.Mesh(geo,new THREE.MeshPhysicalMaterial({color:0x6a0f24,roughness:.62,sheen:1,sheenRoughness:.35,sheenColor:new THREE.Color(0xff8aa0)}));dr.position.y=1.62;g.add(dr);
   const fringe=new THREE.Mesh(new THREE.TorusGeometry(1,.025,6,48),trim);fringe.rotation.x=Math.PI/2;fringe.scale.set(.9,.74,1);fringe.position.y=-.72;dr.add(fringe);
   drapes.push({m:dr,d:.6+i*.2,rest,seed:i})}});
 const P=new Parts(200,.05);P.drag=.5;S.add(P.obj);
 const cam=v.cam;const fit=()=>{v.size();cam.fov=cv.clientWidth<cv.clientHeight?54:42;cam.updateProjectionMatrix()};fit();addEventListener('resize',fit);
 const rc=new THREE.Raycaster(),mv=new THREE.Vector2();let down=null;
 cv.addEventListener('pointerdown',e=>{down={x:e.clientX,y:e.clientY}});
 cv.addEventListener('pointerup',e=>{if(!down)return;const mvd=Math.hypot(e.clientX-down.x,e.clientY-down.y);down=null;if(mvd>10)return;const r=cv.getBoundingClientRect();mv.set((e.clientX-r.left)/r.width*2-1,-((e.clientY-r.top)/r.height)*2+1);rc.setFromCamera(mv,cam);const h=rc.intersectObjects(pick,false)[0];if(h){const i=h.object.userData.idx;const c=cases[i];c.bump=.35;onPick(i)}});
 let alive=true,t=0,last=performance.now();const loop=now=>{if(!alive)return;requestAnimationFrame(loop);if(document.hidden)return;const dt=Math.min(.05,(now-last)/1000);last=now;t+=dt;
  cam.position.set(Math.sin(t*.12)*.35,4.4,4.6);cam.lookAt(0,.9,-2.5);
  cases.forEach((c,i)=>{if(c.model){c.model.rotation.y=t*.6+i;c.model.position.y=1.5+Math.sin(t*1.4+i)*.04;if(c.model.userData.update)c.model.userData.update(t,dt)}if(c.bump){c.bump=Math.max(0,c.bump-dt);c.tag.scale.setScalar(1+Math.sin(c.bump/.35*Math.PI)*.15)}});
  drapes.forEach(d=>{const k=eo((t-d.d)/1.25);if(!d.m.visible)return;const pos=d.m.geometry.attributes.position;
   // le drap ondule au repos, puis il est tiré vers l'arrière et vers le haut en flottant
   for(let q=0;q<pos.count;q++){const y=d.rest[q*3+1];const low=Math.max(0,.7-y)/1.4;pos.array[q*3]=d.rest[q*3]+Math.sin(t*1.6+y*3+d.seed)*.012*low+k*low*Math.sin(t*9+y*5)*.08;pos.array[q*3+2]=d.rest[q*3+2]-k*low*low*1.1}
   pos.needsUpdate=true;d.m.geometry.computeVertexNormals();
   if(k>0){d.m.position.y=1.62+k*k*3.4;d.m.position.z=-k*2.2;d.m.rotation.x=-k*.9;if(!d.burst){d.burst=1;snd&&snd();const p=d.m.parent.position;for(let q=0;q<50;q++)P.emit(p.x+RN(-.7,.7),RN(.9,2.2),p.z+RN(-.6,.6),RN(-.3,.3),RN(.1,.7),RN(-.3,.3),RN(1,2),C(0xffd9a0),1.2)}}
   if(k>=1)d.m.visible=false});
  P.update(dt);v.comp.render()};requestAnimationFrame(loop);
 cv.animate([{opacity:0},{opacity:1}],{duration:600,easing:'ease-out',fill:'both'});
 return{markSold(i){const c=cases[i];if(!c)return;if(c.model){c.g.remove(c.model);c.model=null}c.L.intensity=0;c.halo.material.opacity=0;c.tag.material.map=tagTex('',RCOL[c.it.rar],true);c.tag.material.needsUpdate=true},dispose(){alive=false;removeEventListener('resize',fit);try{v.dispose()}catch(e){}}}}
