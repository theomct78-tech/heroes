// Décors vivants derrière l'écran principal : le hall de ta guilde, et la salle du portail (portail endormi).
// 30 images/s, en pause dès qu'une scène plein écran est ouverte ou que l'appli passe en arrière-plan.
import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {makeView,Parts,glow} from './hero3d.js';
import {makeKey} from './reveal.js';
import {buildHall,buildAntechamber,loadCrests} from './decor.js';
import {MODELS,HALL_KK} from './models.js';
const GL={};let glP=null;const loadGL=()=>glP||(glP=Promise.all([loadCrests(),...HALL_KK.map(k=>new GLTFLoader().loadAsync(MODELS[k]).then(g=>{GL[k]=g}).catch(()=>{}))]));
const BG={};
// une seule scène de fond vivante à la fois : les autres sont libérées (mémoire limitée sur iPhone)
async function mount(kind,guild){const id=kind+':'+guild;for(const k in BG)if(k!==id){BG[k].dispose();delete BG[k]}if(BG[id]){BG[id].show();return BG[id]}
 const cv=document.createElement('canvas');cv.className='bg3d';cv.style.opacity=0;document.body.prepend(cv);const h={cv,alive:true,on:true};BG[id]=h;
 h.show=()=>{h.on=true;cv.style.display='';cv.animate([{opacity:0},{opacity:1}],{duration:700,easing:'ease-out',fill:'forwards'})};h.hide=()=>{h.on=false;cv.style.display='none'};
 h.dispose=()=>{h.alive=false;try{h.v&&h.v.dispose()}catch(e){}cv.remove()};
 await loadGL();if(!h.alive)return h;
 const v=h.v=makeView(cv,{bloom:.55,exposure:1});v.S.environmentIntensity=.18;
 const w=kind==='hall'?buildHall(GL,guild):buildAntechamber(GL,'Ténèbres');if(kind!=='hall'&&w.userData.P)w.userData.P.S.t=-1;v.S.add(w);
 const[fc,fd]=w.userData.fog;v.S.fog=new THREE.FogExp2(fc,fd);v.S.background=new THREE.Color(fc);v.S.add(new THREE.HemisphereLight(0x8a90b0,0x120c10,w.userData.amb));
 h.fx=[];if(kind==='hall')h.raven=(col,onLand)=>raven(v.S,h,col,onLand);
 const cam=v.cam;const P=new THREE.Vector3(...w.userData.cam.p),T=new THREE.Vector3(...w.userData.cam.t);const sway=kind==='hall'?1:.35;
 const fit=()=>{v.size();cam.fov=cv.clientWidth<cv.clientHeight?(kind==='hall'?62:66):48;cam.updateProjectionMatrix()};fit();addEventListener('resize',fit);
 if(h.on)h.show();
 let last=0,t=0;const loop=now=>{if(!h.alive)return;requestAnimationFrame(loop);if(!h.on||document.hidden||document.querySelector('.scene,.intro'))return;if(now-last<33)return;const dt=Math.min(.05,(now-last)/1000);last=now;t+=dt;
  w.userData.ups.forEach(u=>{try{u(t,dt)}catch(e){}});h.fx.forEach(u=>u(dt));cam.position.set(P.x+Math.sin(t*.07)*1.2*sway,P.y+Math.sin(t*.11)*.25*sway,P.z+(kind==='hall'?-1.5:0)+Math.sin(t*.05)*1.5*sway);cam.lookAt(T.x+Math.sin(t*.06)*.6*sway,T.y,T.z);v.comp.render()};requestAnimationFrame(loop);return h}
export const mountHall=guild=>mount('hall',guild);
export const mountPortalRoom=()=>mount('portal',0);
export function hideAll(){for(const k in BG){BG[k].dispose();delete BG[k]}}
export const hideHall=hideAll;

// 3A · Le corbeau messager : un corbeau spectral traverse le hall, lâche la clé qui tombe en tournoyant
// et se plante dans la table de la guilde ; les runes s'allument dans la couleur de la lettre.
const TABLE_Y=1.02,TABLE=new THREE.Vector3(0,TABLE_Y,-6.2);
function wingGeo(){const s=new THREE.Shape();s.moveTo(0,0);s.bezierCurveTo(.25,.18,.8,.22,1.25,.05);s.lineTo(1.05,-.02);s.lineTo(1.12,-.1);s.lineTo(.9,-.12);s.lineTo(.95,-.2);s.lineTo(.7,-.2);s.lineTo(.72,-.27);s.bezierCurveTo(.45,-.2,.2,-.16,0,-.12);const g=new THREE.ShapeGeometry(s,12);g.rotateX(-Math.PI/2);return g}
function raven(S,h,col,onLand){const C=new THREE.Color(col);const spec=new THREE.Color(0xbfe4ff);const G=new THREE.Group();S.add(G);
 const mat=new THREE.MeshBasicMaterial({color:0x9ccfff,transparent:true,opacity:.75,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide});
 const bird=new THREE.Group();G.add(bird);const body=new THREE.Mesh(new THREE.SphereGeometry(.22,14,10),mat);body.scale.set(1,.8,2.1);bird.add(body);
 const head=new THREE.Mesh(new THREE.SphereGeometry(.14,12,8),mat);head.position.set(0,.1,.46);bird.add(head);const beak=new THREE.Mesh(new THREE.ConeGeometry(.05,.22,8),mat);beak.rotation.x=Math.PI/2;beak.position.set(0,.08,.64);bird.add(beak);
 const tail=new THREE.Mesh(new THREE.ConeGeometry(.16,.5,4),mat);tail.rotation.x=-Math.PI/2;tail.scale.set(1.4,1,.25);tail.position.set(0,0,-.6);bird.add(tail);
 const eye=glow(0xe8f6ff,.18,.9);eye.position.set(0,.16,.52);bird.add(eye);const aura=glow(0x8cc4ff,2.4,.18);bird.add(aura);
 const wg=wingGeo();const wl=new THREE.Group(),wr=new THREE.Group();wl.position.set(.12,.06,.05);wr.position.set(-.12,.06,.05);const ml=new THREE.Mesh(wg,mat);const mr=new THREE.Mesh(wg,mat);mr.scale.x=-1;wl.add(ml);wr.add(mr);bird.add(wl,wr);bird.scale.setScalar(1.6);
 const key=makeKey(col);key.visible=false;key.scale.setScalar(2.1);G.add(key);const km=key.userData.m;
 const kl=new THREE.PointLight(C,0,5,2);key.add(kl);
 const P=new Parts(500,.07);P.drag=.6;S.add(P.obj);
 const ring=new THREE.Mesh(new THREE.RingGeometry(.35,.95,48,1),new THREE.MeshBasicMaterial({color:C,transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide,map:runeTex()}));ring.rotation.x=-Math.PI/2;ring.position.copy(TABLE).y+=.02;S.add(ring);
 const curve=new THREE.CatmullRomCurve3([new THREE.Vector3(-11,6.5,3),new THREE.Vector3(-4,5.2,-2),new THREE.Vector3(0,4.4,-5.4),new THREE.Vector3(4.5,5.4,-7),new THREE.Vector3(12,7.5,-6)]);
 let t=0,fall=null,landed=-1;const FLY=4.2,DROP=.47;const tmp=new THREE.Vector3(),nx=new THREE.Vector3();
 const up=dt=>{t+=dt;const u=Math.min(1,t/FLY);
  if(u<1){curve.getPointAt(u,tmp);curve.getPointAt(Math.min(1,u+.01),nx);bird.position.copy(tmp);bird.lookAt(nx);const f=Math.sin(t*11);wl.rotation.z=f*.85;wr.rotation.z=-f*.85;bird.position.y+=-f*.06;
   for(let q=0;q<3;q++)P.emit(tmp.x+(Math.random()-.5)*.4,tmp.y+(Math.random()-.5)*.3,tmp.z+(Math.random()-.5)*.4,(Math.random()-.5)*.2,-.1-Math.random()*.2,(Math.random()-.5)*.2,.8+Math.random()*.8,spec,.9);
   mat.opacity=.75*Math.min(1,u*6,(1-u)*6)}else bird.visible=false;
  if(!fall&&u>=DROP){fall={p:bird.position.clone(),v:new THREE.Vector3(0,.6,0),r:0};key.visible=true;key.position.copy(fall.p);for(let q=0;q<30;q++)P.emit(fall.p.x,fall.p.y,fall.p.z,(Math.random()-.5)*1.5,Math.random()*1.2,(Math.random()-.5)*1.5,1.2,spec,1.2)}
  if(fall&&landed<0){// la clé tombe en tournoyant et s'aligne sur la table
   fall.v.y-=9.8*dt*.8;fall.p.addScaledVector(fall.v,dt);fall.p.x+=(TABLE.x-fall.p.x)*Math.min(1,dt*3);fall.p.z+=(TABLE.z-fall.p.z)*Math.min(1,dt*3);fall.r+=dt*14;key.position.copy(fall.p);key.rotation.set(Math.sin(fall.r*.5)*.6,fall.r,Math.cos(fall.r*.4)*.4);km.emissiveIntensity=.6;kl.intensity=2;
   const stopY=TABLE_Y+.38*2.1;if(fall.p.y<=stopY){landed=t;key.position.set(TABLE.x,stopY-.08,TABLE.z);key.rotation.set(0,fall.r%(Math.PI*2),0);
    for(let q=0;q<90;q++){const a=Math.random()*6.283,s=1+Math.random()*2.5;P.emit(TABLE.x,TABLE_Y+.05,TABLE.z,Math.cos(a)*s,.4+Math.random()*1.6,Math.sin(a)*s,1+Math.random(),C.clone().lerp(new THREE.Color(0xffffff),.3),1.6)}
    onLand&&onLand()}}
  if(landed>=0){const k=t-landed;const sh=Math.max(0,.25-k)*.25;key.position.x=TABLE.x+Math.sin(k*90)*sh;key.rotation.y+=dt*.6;
   const a=Math.min(1,k*2.2)*(k>6?Math.max(0,1-(k-6)/1.2):1);ring.material.opacity=.9*a;ring.rotation.z=k*.25;ring.scale.setScalar(1.1+.7*eo(k*1.6));km.emissiveIntensity=.6+1.4*a*(1+Math.sin(k*4)*.2);kl.intensity=6*a;
   if(Math.random()<.4*a)P.emit(TABLE.x+(Math.random()-.5)*1.6,TABLE_Y+.05,TABLE.z+(Math.random()-.5)*1.6,0,.3+Math.random()*.5,0,1.5,C,1);
   if(k>6){key.scale.setScalar(2.1*Math.max(.001,1-(k-6)/1.2));}
   if(k>7.6){h.fx.splice(h.fx.indexOf(up),1);S.remove(G,P.obj,ring);G.traverse(o=>{o.geometry&&o.geometry.dispose()})}}
  P.update(dt)};
 h.fx.push(up)}
const eo=x=>1-Math.pow(1-Math.min(1,Math.max(0,x)),3);
let _rt=null;function runeTex(){if(_rt)return _rt;const c=document.createElement('canvas');c.width=c.height=512;const x=c.getContext('2d');x.translate(256,256);x.strokeStyle='#fff';x.fillStyle='#fff';x.lineWidth=5;
 x.beginPath();x.arc(0,0,236,0,7);x.stroke();x.beginPath();x.arc(0,0,190,0,7);x.stroke();x.font='bold 34px serif';x.textAlign='center';x.textBaseline='middle';const R='ᚠᚢᚦᚨᚱᚲᚷᚹᚺᚾᛁᛃᛇᛈᛉᛊᛏᛒᛖᛗ';
 for(let i=0;i<20;i++){x.save();x.rotate(i/20*Math.PI*2);x.fillText(R[i],0,-213);x.restore()}c.getContext('2d');_rt=new THREE.CanvasTexture(c);return _rt}
