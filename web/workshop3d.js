// L'atelier en 3D, derrière l'onglet Atelier : la forge (enclume et four), la table d'enchantement,
// la cuve de recyclage et la couveuse dans une même salle. Le poste choisi attire la caméra.
import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {makeView,Parts,glow} from './hero3d.js';
import {buildForge} from './decor.js';
import {buildEgg} from './items.js';
import {noiseTex} from './fx.js';
import {MODELS,FORGE_KK} from './models.js';
const C=c=>new THREE.Color(c);const RN=(a,b)=>a+Math.random()*(b-a);
const GL={};let glP=null;const loadGL=()=>glP||(glP=Promise.all(FORGE_KK.map(k=>new GLTFLoader().loadAsync(MODELS[k]).then(g=>{GL[k]=g}).catch(()=>{}))));
// où se trouve chaque poste, et d'où la caméra le regarde
const POS={ench:new THREE.Vector3(-5.2,0,-2.8),recy:new THREE.Vector3(5.2,0,-2.8),couv:new THREE.Vector3(4.6,0,2.6)};
const CAMS={forge:{p:[-1.9,3.9,9.2],t:[0,-.1,-1.4]},ench:{p:[-1.6,3,2.8],t:[-5.2,1.2,-2.8]},recy:{p:[1.6,3.1,2.6],t:[5.2,1,-2.8]},couv:{p:[.6,2.7,7.4],t:[4.6,.7,2.6]}};
function runeTex(){const c=document.createElement('canvas');c.width=c.height=512;const g=c.getContext('2d');g.translate(256,256);g.strokeStyle='#c9a8ff';g.lineWidth=5;g.shadowColor='#a070ff';g.shadowBlur=18;
 for(const r of[230,196,120]){g.beginPath();g.arc(0,0,r,0,7);g.stroke()}for(let i=0;i<12;i++){g.save();g.rotate(i/12*Math.PI*2);g.font='600 34px serif';g.fillStyle='#e0ccff';g.fillText('ᚠᚢᚦᚨᚱᚲᚷᚹᚺᚾᛁᛃ'[i],-10,-205);g.restore()}
 g.beginPath();for(let i=0;i<=6;i++){const a=i/6*Math.PI*2*2;g.lineTo(Math.cos(a)*196,Math.sin(a)*196)}g.stroke();const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t}
function enchantStation(){const g=new THREE.Group();const stone=new THREE.MeshStandardMaterial({color:0x2c2833,roughness:.9,map:noiseTex()});
 const base=new THREE.Mesh(new THREE.CylinderGeometry(.75,.95,.5,8),stone);base.position.y=.25;const col=new THREE.Mesh(new THREE.CylinderGeometry(.38,.5,.6,8),stone);col.position.y=.8;const top=new THREE.Mesh(new THREE.CylinderGeometry(1.05,.9,.16,24),stone);top.position.y=1.18;g.add(base,col,top);
 const disc=new THREE.Mesh(new THREE.CircleGeometry(.95,48),new THREE.MeshBasicMaterial({map:runeTex(),transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,toneMapped:false}));disc.rotation.x=-Math.PI/2;disc.position.y=1.27;g.add(disc);
 const cry=new THREE.Mesh(new THREE.OctahedronGeometry(.22,0),new THREE.MeshStandardMaterial({color:0xb08aff,emissive:0x7a40ff,emissiveIntensity:2.2,roughness:.15,metalness:.2}));cry.scale.y=1.6;cry.position.y=1.95;g.add(cry);
 const L=new THREE.PointLight(0x9a60ff,9,6,1.6);L.position.y=2;g.add(L);const halo=glow(0x9a60ff,1.6,.35);halo.position.y=1.95;g.add(halo);
 const P=new Parts(120,.05);P.drag=.5;g.add(P.obj);
 // livres et bougies posés autour
 for(const [x,z,r] of[[-.9,.7,.3],[.95,.55,-.4]]){const b=new THREE.Mesh(new THREE.BoxGeometry(.42,.12,.32),new THREE.MeshStandardMaterial({color:0x3a1e2a,roughness:.8}));b.position.set(x,.06,z);b.rotation.y=r;g.add(b)}
 g.userData.update=(t,dt)=>{disc.rotation.z=t*.12;cry.position.y=1.95+Math.sin(t*1.6)*.07;cry.rotation.y=t*.9;L.intensity=8+Math.sin(t*3)*1.5;if(Math.random()<.5)P.emit(RN(-.8,.8),1.3,RN(-.8,.8),0,RN(.2,.6),0,RN(1,2),C(0xb890ff),1);P.update(dt)};return g}
function vatStation(){const g=new THREE.Group();const iron=new THREE.MeshStandardMaterial({color:0x2a2622,metalness:.8,roughness:.5,side:THREE.DoubleSide});
 const pot=new THREE.Mesh(new THREE.CylinderGeometry(1.05,.75,1.2,20,1,true),iron);pot.position.y=.6;const lip=new THREE.Mesh(new THREE.TorusGeometry(1.05,.07,8,32),iron);lip.rotation.x=Math.PI/2;lip.position.y=1.2;g.add(pot,lip);
 for(let i=0;i<3;i++){const a=i/3*Math.PI*2;const leg=new THREE.Mesh(new THREE.BoxGeometry(.14,.5,.14),iron);leg.position.set(Math.cos(a)*.7,.2,Math.sin(a)*.7);g.add(leg)}
 const lavaM=new THREE.ShaderMaterial({uniforms:{t:{value:0}},vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform float t;varying vec2 vUv;void main(){vec2 p=vUv*6.;float n=sin(p.x*1.7+t*.6)*sin(p.y*2.3-t*.4)+sin((p.x+p.y)*1.3+t*.8)*.6;float h=smoothstep(-.6,1.,n);vec3 c=mix(vec3(.6,.06,.0),vec3(1.,.75,.25),h);gl_FragColor=vec4(c*2.2,1.);}',toneMapped:false});
 const lava=new THREE.Mesh(new THREE.CircleGeometry(1,32),lavaM);lava.rotation.x=-Math.PI/2;lava.position.y=1.05;g.add(lava);const L=new THREE.PointLight(0xff6a20,14,7,1.6);L.position.set(0,1.8,.3);g.add(L);
 const P=new Parts(160,.06);P.grav=-1.2;P.drag=.6;g.add(P.obj);
 g.userData.update=(t,dt)=>{lavaM.uniforms.t.value=t;L.intensity=13+Math.sin(t*5)*2+Math.sin(t*11)*1;if(Math.random()<.6)P.emit(RN(-.7,.7),1.1,RN(-.7,.7),RN(-.1,.1),RN(.6,1.4),RN(-.1,.1),RN(.8,1.6),C(0xff8a30),1);P.update(dt)};return g}
function nestStation(st){const g=new THREE.Group();const wood=new THREE.MeshStandardMaterial({color:0x4a2e1c,roughness:.85,map:noiseTex()});
 const crate=new THREE.Mesh(new THREE.BoxGeometry(2.2,.6,1.6),wood);crate.position.y=.3;g.add(crate);
 const straw=new THREE.MeshStandardMaterial({color:0xc8a050,roughness:1,map:noiseTex()});const nest=new THREE.Mesh(new THREE.TorusGeometry(.78,.26,10,28),straw);nest.rotation.x=Math.PI/2;nest.scale.set(1.25,.9,1);nest.position.y=.72;g.add(nest);
 for(let i=0;i<40;i++){const s=new THREE.Mesh(new THREE.CylinderGeometry(.012,.012,RN(.3,.6),4),straw);s.position.set(RN(-1,1),.72+RN(-.05,.15),RN(-.55,.55));s.rotation.set(RN(0,3),RN(0,3),RN(1,2));g.add(s)}
 const lamp=new THREE.PointLight(0xffa050,7,5,1.6);lamp.position.set(0,2.2,.4);g.add(lamp);const h=glow(0xffa050,1.4,.3);h.position.set(0,2.2,.4);g.add(h);
 const eggs=[];const inc=st.incub||[];const n=Math.max(1,inc.length);const now=Date.now();
 for(let i=0;i<inc.length;i++){const e=buildEgg('X');const b=new THREE.Box3().setFromObject(e);const sc=.62/Math.max(.01,b.max.y-b.min.y);e.scale.setScalar(sc);e.position.set((i-(inc.length-1)/2)*.48,.62,((i%2)?.12:-.08));e.userData.ready=inc[i].end<=now;g.add(e);eggs.push(e)}
 g.userData.update=(t,dt)=>{lamp.intensity=6.6+Math.sin(t*2)*.5;eggs.forEach((e,i)=>{if(e.userData.update)e.userData.update(t);const w=e.userData.ready?.22*Math.max(0,Math.sin(t*9+i))*(Math.sin(t*1.3+i)>.2?1:0):.02*Math.sin(t*1.1+i);e.rotation.z=w})};return g}
let H=null;
export async function mountWorkshop(st,station){const key=(st.incub||[]).map(x=>x.id+(x.end<=Date.now()?'r':'')).join()+'|'+K_(st);
 if(H&&H.key!==key){H.dispose();H=null}if(H){H.show();H.focus(station);return H}
 const cv=document.createElement('canvas');cv.className='bg3d';cv.style.opacity=0;document.body.prepend(cv);const h={cv,alive:true,on:true,key};H=h;
 h.show=()=>{h.on=true;cv.style.display='';cv.animate([{opacity:0},{opacity:1}],{duration:600,easing:'ease-out',fill:'forwards'})};h.hide=()=>{h.on=false;cv.style.display='none'};h.dispose=()=>{h.alive=false;try{h.v&&h.v.dispose()}catch(e){}cv.remove()};
 let target=station;h.focus=s=>{target=s};
 await loadGL();if(!h.alive)return h;
 const v=h.v=makeView(cv,{bloom:.6,exposure:1});v.S.environmentIntensity=.15;const w=buildForge(GL);v.S.add(w);const[fc,fd]=w.userData.fog;v.S.fog=new THREE.FogExp2(fc,fd*.8);v.S.background=C(fc);v.S.add(new THREE.HemisphereLight(0x8a7a70,0x100806,w.userData.amb+.15));
 const busyForge=((st.forge&&st.forge.jobs)||[]).length>0;if(!busyForge){(w.userData.blade||[]).forEach(b=>b.visible=false);if(w.userData.hammer)w.userData.hammer.visible=false;if(w.userData.sparks&&w.userData.sparks.obj)w.userData.sparks.obj.visible=false}
 // on dégage les accessoires du décor qui encombrent les postes
 w.updateMatrixWorld(true);const bx=new THREE.Box3(),cc=new THREE.Vector3();for(const ch of[...w.children]){bx.setFromObject(ch);if(bx.isEmpty())continue;bx.getCenter(cc);if(cc.y>3)continue;for(const p of Object.values(POS)){if(Math.hypot(cc.x-p.x,cc.z-p.z)<2.1){ch.visible=false;break}}}
 const ench=enchantStation();ench.position.copy(POS.ench);ench.rotation.y=.5;const vat=vatStation();vat.position.copy(POS.recy);vat.rotation.y=-.5;const nest=nestStation(st);nest.position.copy(POS.couv);nest.rotation.y=-.9;v.S.add(ench,vat,nest);
 const cam=v.cam;const cp=new THREE.Vector3(...CAMS[station].p),ct=new THREE.Vector3(...CAMS[station].t);
 const fit=()=>{v.size();const W=cv.clientWidth,Ht=cv.clientHeight;cam.fov=W<Ht?60:46;cam.clearViewOffset();cam.setViewOffset(W,Ht,0,Ht*.2,W,Ht);cam.updateProjectionMatrix()};fit();addEventListener('resize',fit);
 if(h.on)h.show();
 let last=0,t=0;const loop=now=>{if(!h.alive)return;requestAnimationFrame(loop);if(!h.on||document.hidden||document.querySelector('.scene,.intro'))return;if(now-last<33)return;const dt=Math.min(.05,(now-last)/1000);last=now;t+=dt;
  const tp=CAMS[target]||CAMS.forge;const k=1-Math.pow(.12,dt);cp.lerp(new THREE.Vector3(...tp.p),k);ct.lerp(new THREE.Vector3(...tp.t),k);
  (w.userData.ups||[]).forEach(u=>{try{u(t,dt)}catch(e){}});ench.userData.update(t,dt);vat.userData.update(t,dt);nest.userData.update(t,dt);
  cam.position.set(cp.x+Math.sin(t*.09)*.25,cp.y+Math.sin(t*.13)*.08,cp.z);cam.lookAt(ct);v.comp.render()};requestAnimationFrame(loop);return h}
function K_(st){return((st.forge&&st.forge.jobs)||[]).length}
// quitter l'atelier libère la carte graphique (sur iPhone, plusieurs scènes 3D gardées en mémoire font planter l'appli)
export function hideWorkshop(){if(H){H.dispose();H=null}}
