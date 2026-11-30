// Phase 2 · la boucle du portail en 3D : antichambre → réussite ou échec → coffre qui mue → geyser.
import * as THREE from 'three';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js';
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {buildAntechamber} from './decor.js';
import {CRAR,CCOL,chestSequence} from './chests.js';
import {mist,noiseTex,particles,glow,dotTex} from './fx.js';
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));const lerp=(a,b,t)=>a+(b-a)*t;const ei=x=>x*x;const RN=(a,b)=>a+Math.random()*(b-a);
// particules à émission libre (reprises des prototypes d'animation)
class Parts{constructor(n,size=.08,blend=THREE.AdditiveBlending){this.n=n;this.p=new Float32Array(n*3);this.v=new Float32Array(n*3);this.c=new Float32Array(n*3);this.b=new Float32Array(n*3);this.l=new Float32Array(n);this.m=new Float32Array(n);for(let k=0;k<n;k++)this.p[k*3+1]=-999;
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(this.p,3));g.setAttribute('color',new THREE.BufferAttribute(this.c,3));this.g=g;
 this.mat=new THREE.PointsMaterial({size,map:dotTex(),vertexColors:true,transparent:true,depthWrite:false,blending:blend,sizeAttenuation:true});this.obj=new THREE.Points(g,this.mat);this.obj.frustumCulled=false;this.i=0;this.grav=0;this.drag=1}
 emit(x,y,z,vx,vy,vz,life,col,k=1){const i=this.i;this.i=(i+1)%this.n;const j=i*3;this.p[j]=x;this.p[j+1]=y;this.p[j+2]=z;this.v[j]=vx;this.v[j+1]=vy;this.v[j+2]=vz;this.l[i]=life;this.m[i]=life;this.b[j]=col.r*k;this.b[j+1]=col.g*k;this.b[j+2]=col.b*k}
 update(dt){const d=Math.pow(this.drag,dt);for(let i=0;i<this.n;i++){if(this.l[i]<=0)continue;const j=i*3;this.l[i]-=dt;this.v[j+1]-=this.grav*dt;this.v[j]*=d;this.v[j+1]*=d;this.v[j+2]*=d;this.p[j]+=this.v[j]*dt;this.p[j+1]+=this.v[j+1]*dt;this.p[j+2]+=this.v[j+2]*dt;if(this.p[j+1]<.02&&this.grav>0){this.p[j+1]=.02;this.v[j+1]*=-.2;this.v[j]*=.5;this.v[j+2]*=.5}const f=clamp(this.l[i]/this.m[i]);const a=Math.min(1,f*3)*f;this.c[j]=this.b[j]*a;this.c[j+1]=this.b[j+1]*a;this.c[j+2]=this.b[j+2]*a;if(this.l[i]<=0)this.p[j+1]=-999}this.g.attributes.position.needsUpdate=true;this.g.attributes.color.needsUpdate=true}}
const CC=h=>new THREE.Color(h);
import {NATFX} from './weapons.js';
import * as SFX from './sfx.js';
import {MODELS} from './models.js';
import {createReveal} from './reveal.js';

const GL={};let glReady=null;
function loadModels(){if(glReady)return glReady;const L=new GLTFLoader();glReady=Promise.all(Object.entries(MODELS).filter(([k])=>['wall','pillar_decorated','rubble_half'].includes(k)).map(([k,u])=>new Promise(ok=>L.load(u,g=>{GL[k]=g;ok()},undefined,()=>ok()))));return glReady}
export const sfx=(id)=>{if(window.__muteAll)return;try{const e=SFX.play(id);if(e&&e[4])SFX.haptic(e[4])}catch(e){}};
export const sfxOnly=id=>{try{SFX.play(id)}catch(e){}};
export const unlockAudio=()=>{try{const a=SFX.ctx();a.state==='suspended'&&a.resume()}catch(e){}};

let R=null,comp=null,S=null,cam=null,hemi=null;
function setup(cv){R=new THREE.WebGLRenderer({canvas:cv,antialias:true,powerPreference:'high-performance'});R.setPixelRatio(Math.min(2,devicePixelRatio));R.toneMapping=THREE.ACESFilmicToneMapping;R.toneMappingExposure=1.05;R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;
 S=new THREE.Scene();const pm=new THREE.PMREMGenerator(R);S.environment=pm.fromScene(new RoomEnvironment(),.04).texture;S.environmentIntensity=.25;
 cam=new THREE.PerspectiveCamera(58,1,.05,200);comp=new EffectComposer(R);comp.addPass(new RenderPass(S,cam));comp.addPass(new UnrealBloomPass(new THREE.Vector2(256,256),.55,.5,.82));comp.addPass(new OutputPass());
 hemi=new THREE.HemisphereLight(0x5a6080,0x0a0606,.3);S.add(hemi)}
function chestStage(){const g=new THREE.Group();const fl=new THREE.Mesh(new THREE.CircleGeometry(9,64),new THREE.MeshStandardMaterial({color:0x1c1a20,roughness:.9,map:noiseTex()}));fl.rotation.x=-Math.PI/2;fl.receiveShadow=true;g.add(fl);
 const ms=mist({w:14,d:14,c:0x2a2634,op:.3,layers:3,y:.1,dy:.22});g.add(ms);
 const key=new THREE.SpotLight(0xffe2c8,14,16,.55,.7,1.4);key.position.set(2.5,6,4);key.castShadow=true;key.shadow.mapSize.set(1024,1024);g.add(key,key.target);
 const rim=new THREE.DirectionalLight(0x6a7aff,1.2);rim.position.set(-3,3,-4);g.add(rim);
 g.userData.ups=[t=>ms.userData.update(t)];g.userData.cam={p:[2.4,2.6,4.6],t:[0,.8,0]};g.userData.fog=[0x07070b,.05];g.userData.amb=.35;return g}

// Lance la séquence. res = résultat d'openPortal. Retourne une promesse résolue à la fin (ou au toucher « Passer »).
export async function playPortal(res,host,opts={}){
 const ov=document.createElement('div');ov.className='scene';ov.innerHTML=`<canvas></canvas><div class="sc-top"><div class="sc-k">${res.blessed?'Portail béni · ':''}Portail ${res.label}</div><div class="sc-n">${res.name}</div><div class="sc-s">Nature ${res.nature.toLowerCase()} · ${Math.round(res.chance)} % de chance</div></div><div class="sc-mid"></div><div class="rv-count"></div><div class="rv-cap"></div><div class="rv-hint"></div><button class="sc-pass">Passer</button><button class="sc-rest" style="display:none"></button><div class="sc-veil"></div>`;host.appendChild(ov);
 const cv=ov.querySelector('canvas'),mid=ov.querySelector('.sc-mid'),veil=ov.querySelector('.sc-veil');const ui={cap:ov.querySelector('.rv-cap'),hint:ov.querySelector('.rv-hint'),count:ov.querySelector('.rv-count')};let rv=null,camGoal=null;
 if(!R)setup(cv);else{/* nouveau canvas : on réattache le renderer */R.dispose();setup(cv)}
 await loadModels();
 const size=()=>{const w=ov.clientWidth,h=ov.clientHeight;R.setSize(w,h,false);comp.setSize(w,h);cam.aspect=w/h;cam.fov=w<h?58:45;cam.updateProjectionMatrix()};size();addEventListener('resize',size);
 let world=null,ups=[],T=0,shake=0,camC={p:[0,0,0],t:[0,0,0]};const look=new THREE.Vector3();
 const setWorld=w=>{if(world)S.remove(world);world=w;S.add(w);ups=w.userData.ups;const[fc,fd]=w.userData.fog;S.fog=new THREE.FogExp2(fc,fd);S.background=new THREE.Color(fc);hemi.intensity=w.userData.amb;camC=w.userData.cam;cam.position.set(...camC.p);look.set(...camC.t);cam.lookAt(look)};
 const nat=res.aura&&['Feu','Glace','Sang','Végétal','Ténèbres','Foudre','Eau','Mort','Espace','Vent','Lumière','Terre'].includes(res.nature)?res.nature:res.nature;
 setWorld(buildAntechamber(GL,nat));world.userData.play();
 const ti=res.success?res.maxRar:0;const events=[];const at=(t,f)=>events.push([t,f]);
 // timeline de l'antichambre (calée sur decor.js : clé posée, runes, traînée, pierres, portail à 4,5 s)
 at(.6,()=>sfx('portal_key'));at(3.2,()=>sfx('portal_open'));
 let seq=null,phase='ante',endT=Infinity,dolly=0,chestLanded=-1,chestHolder=null,pushBack=-1;
 if(!res.success){
  // 9A · l'implosion : le portail vacille, se contracte violemment, implose en un point ; onde de choc, image décolorée, cendres qui retombent
  const P=world.userData.P;const F=NATFX[res.nature]||NATFX['Feu'];const nc=CC(F.dark?0x8a4aff:F.c);let t0=-1,boom=false;
  const ring=new THREE.Mesh(new THREE.TorusGeometry(1,.05,8,96),new THREE.MeshBasicMaterial({color:nc.clone().multiplyScalar(2.2),toneMapped:false,transparent:true,opacity:0}));ring.position.set(0,3.1,-3.0);world.add(ring);
  const ash=new Parts(700,.09,THREE.NormalBlending);ash.grav=.6;ash.drag=.7;world.add(ash.obj);
  const fall=new Parts(400,.05,THREE.NormalBlending);world.add(fall.obj);
  at(6.4,()=>{t0=T});at(7.0,()=>sfx('fail'));
  ups.push((t,dt)=>{ash.update(dt);fall.update(dt);if(t0<0)return;const u=T-t0;
   let sc=1;if(u<.9)sc=1+Math.sin(u*40)*.06*clamp(u/.6);else sc=Math.max(0,1-ei(clamp((u-.9)/.45)));
   P.portal.scale.setScalar(Math.max(.001,sc));P.S.ko=sc;
   if(u>1.35&&!boom){boom=true;shake=1.5;cv.style.transition='none';cv.style.filter='grayscale(1) contrast(1.3)';setTimeout(()=>{cv.style.transition='filter .6s';cv.style.filter=''},450);
    for(let i=0;i<600;i++){const a=RN(0,6.28),v=RN(.5,4.5);ash.emit(0,3.1,-3,Math.cos(a)*v,RN(-.5,2.4),Math.sin(a)*v*.5+RN(0,1.2),RN(2,4),CC(0x2a2226),1)}}
   if(boom){const w=(u-1.35)/1.2;ring.scale.setScalar(1+w*9);ring.material.opacity=Math.max(0,1-w);
    if(Math.random()<.9)for(let k=0;k<3;k++)fall.emit(RN(-6,6),RN(6,8),RN(-5,4),RN(-.1,.1),RN(-.6,-.25),0,RN(5,8),CC(0x7a6a68),.6)}});
  at(8.4,()=>{mid.innerHTML='<div class="sc-big" style="color:#ff5e52">Échec</div><div class="sc-s">Le portail s\'est refermé. La clé est perdue.</div>'});endT=11}
 else{
  // 1. le portail s'embrase : il enfle, une onde de choc part vers toi, une gerbe de lumière en jaillit
  const F=NATFX[res.nature]||NATFX['Feu'];const nc=new THREE.Color(F.dark?0x8a4aff:F.c);
  at(6.3,()=>{sfx('ceremony_win');const g=new THREE.Group();g.position.set(0,3.1,-3.0);world.add(g);
   const core=glow(nc.clone().lerp(new THREE.Color(0xffffff),.5).getHex(),1,1);g.add(core);const halo=glow(nc.getHex(),2,.8);g.add(halo);
   const ring=new THREE.Mesh(new THREE.RingGeometry(.92,1,96),new THREE.MeshBasicMaterial({color:nc.clone().multiplyScalar(2),transparent:true,opacity:1,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide,toneMapped:false}));g.add(ring);
   const ring2=ring.clone();ring2.material=ring.material.clone();g.add(ring2);
   const burst=particles({n:260,c1:0xffffff,c2:nc.getHex(),size:.09,life:1.3,gain:2.2,shrink:.4,spawn:()=>{const a=Math.random()*6.28,r=Math.random()*2.2;return[Math.cos(a)*r,Math.sin(a)*r*1.2,0]},vel:()=>{const a=Math.random()*6.28,v=2+Math.random()*5;return[Math.cos(a)*v,Math.sin(a)*v,3+Math.random()*7]}});g.add(burst);
   const L=new THREE.PointLight(nc,0,30,1);L.position.z=1.5;g.add(L);let a=0;
   ups.push((t,dt)=>{a+=dt;const k=Math.min(1,a/1.1);core.scale.setScalar(1+k*k*9);core.material.opacity=Math.min(1,.3+k);halo.scale.setScalar(3+k*14);halo.material.opacity=.5+k*.4;
    ring.scale.setScalar(.5+a*9);ring.position.z=a*5;ring.material.opacity=Math.max(0,1-a*1.1);const a2=Math.max(0,a-.35);ring2.scale.setScalar(.3+a2*11);ring2.position.z=a2*6;ring2.material.opacity=a2>0?Math.max(0,1-a2*1.2):0;
    burst.userData.setRate(a<.8?1:0);burst.userData.update(t,dt);L.intensity=k*60;shake=Math.max(shake,k*.9)})});
  at(7.25,()=>{veil.style.transition='opacity .25s';veil.style.background='#fff';veil.style.opacity='1'});
  // 2. 10C · le cratère : le coffre tombe du ciel comme une météorite, traînée de feu, cratère incandescent, onde de choc et débris
  let craterGo=-1,hit=false;
  at(7.6,()=>{const w=chestStage();const holder=new THREE.Group();chestHolder=holder;w.add(holder);seq=chestSequence(holder,CRAR[ti],r=>{});w.userData.ups.push((t,dt)=>seq.update(t,dt));
   const Fp=new Parts(900,.2);w.add(Fp.obj);const Dp=new Parts(600,.12,THREE.NormalBlending);Dp.grav=6;Dp.drag=.8;w.add(Dp.obj);const Sm=new Parts(300,.9,THREE.NormalBlending);Sm.drag=.6;w.add(Sm.obj);
   const crater=new THREE.Mesh(new THREE.CircleGeometry(1.35,40),new THREE.MeshStandardMaterial({color:0x0a0606,roughness:1}));crater.rotation.x=-Math.PI/2;crater.position.y=.012;crater.visible=false;w.add(crater);
   const rim=new THREE.Mesh(new THREE.TorusGeometry(1.35,.06,8,48),new THREE.MeshBasicMaterial({color:new THREE.Color(2.6,.8,.2),toneMapped:false,transparent:true}));rim.rotation.x=-Math.PI/2;rim.position.y=.05;rim.visible=false;w.add(rim);
   const cracks=new THREE.Mesh(new THREE.RingGeometry(1.5,2.6,48,1),new THREE.MeshBasicMaterial({color:new THREE.Color(1.6,.45,.1),toneMapped:false,transparent:true,opacity:0,map:noiseTex(),blending:THREE.AdditiveBlending,depthWrite:false}));cracks.rotation.x=-Math.PI/2;cracks.position.y=.02;w.add(cracks);
   const wave=new THREE.Mesh(new THREE.TorusGeometry(1,.025,6,64),new THREE.MeshBasicMaterial({color:new THREE.Color(1.3,.7,.45),toneMapped:false,transparent:true,opacity:0}));wave.rotation.x=-Math.PI/2;wave.position.y=.2;w.add(wave);
   const hl=new THREE.PointLight(0xff7a2e,0,10,1.6);hl.position.y=.6;w.add(hl);w.userData.craterFx=[rim,cracks,wave,hl];
   w.userData.ups.push((t,dt)=>{Fp.update(dt);Dp.update(dt);Sm.update(dt);if(craterGo<0)return;const u=T-craterGo;
    if(u<1.6){const e=ei(u/1.6);holder.position.set(lerp(-6,0,e),lerp(16,0,e),lerp(-8,0,e));holder.rotation.set(u*3,u*2,0);
     for(let i=0;i<8;i++)Fp.emit(holder.position.x+RN(-.35,.35),holder.position.y+.45+RN(-.3,.3),holder.position.z+RN(-.3,.3),RN(-.3,.3),RN(-.3,.3),RN(-.3,.3),RN(.3,.7),CC(i%2?0xff7a2e:0xffd090),2);
     for(let i=0;i<2;i++)Sm.emit(holder.position.x,holder.position.y+.4,holder.position.z,RN(-.2,.2),RN(-.1,.3),RN(-.2,.2),RN(1,2),CC(0x2a2222),.7)}
    else if(!hit){hit=true;chestLanded=T;holder.position.set(0,-.18,0);holder.rotation.set(.25,.4,-.18);crater.visible=rim.visible=true;shake=1.8;hl.intensity=60;
     for(let i=0;i<420;i++){const a=RN(0,6.28),v=RN(2,7);Dp.emit(Math.cos(a)*.5,.2,Math.sin(a)*.5,Math.cos(a)*v,RN(2,7),Math.sin(a)*v,RN(.8,2),CC(Math.random()>.7?0xff7a2e:0x4a3a38),Math.random()>.7?2:1)}
     for(let i=0;i<60;i++){const a=RN(0,6.28),v=RN(.6,2);Sm.emit(Math.cos(a)*1.2,.3,Math.sin(a)*1.2,Math.cos(a)*v,RN(.2,.8),Math.sin(a)*v,RN(1.5,3),CC(0x3a3036),.8)}}
    if(hit){const v=T-chestLanded;wave.scale.setScalar(1+v*9);wave.material.opacity=Math.max(0,1-v/1.1);const c=Math.max(.25,1-v/3);rim.material.color.setRGB(2.6*c,.8*c,.2);cracks.material.opacity=Math.max(0,.8-v*.3);hl.intensity=Math.max(6,hl.intensity*Math.pow(.2,dt));
     // le coffre s'arrache du cratère et se redresse avant de muer
     if(v>.9&&v<1.6){const k=ei(clamp((v-.9)/.7));holder.rotation.set(.25*(1-k),.4*(1-k),-.18*(1-k));holder.position.y=-.18+k*.18+Math.sin(k*Math.PI)*.25}}});
   setWorld(w);cam.position.set(.6,2.4,6.2);look.set(0,.6,0);camC={p:[.6,2.4,6.2],t:[0,.6,0]};phase='chest';veil.style.transition='opacity .6s';veil.style.opacity='0';mid.innerHTML='';craterGo=T});
  at(8.2,()=>sfx('success'));}
 let resolve;const done=new Promise(r=>resolve=r);let alive=true,mueT=0,step=0,openT=-1;
 const finish=()=>{if(!alive)return;alive=false;removeEventListener('resize',size);ov.classList.add('out');setTimeout(()=>{ov.remove();if(world)S.remove(world);R.dispose();R=null},350);resolve()};
 const restB=ov.querySelector('.sc-rest');const restUp=()=>{const n=rv&&!rv.done?rv.minorLeft:0;if(n>0){restB.textContent='Révéler le reste d\'un coup · '+n;restB.style.display=''}else restB.style.display='none'};setInterval(restUp,400);
 ov.addEventListener('click',e=>{if(e.target.classList.contains('sc-rest')){rv&&rv.collapse();restUp();return}if(e.target.classList.contains('sc-pass')){rv&&rv.skipAll();finish();return}if(rv){if(rv.tap())finish();return}if(!res.success&&T>8)finish()});
 const clock=new THREE.Clock();const off=new THREE.Vector3();
 function tick(dt){T+=dt;while(events.length&&events[0][0]<=T){events.shift()[1]()}
  ups.forEach(u=>u(T,dt));
  if(phase==="ante"){dolly=Math.min(1,T/7);cam.position.set(camC.p[0],camC.p[1]+.3,camC.p[2]+1.5-dolly*dolly*1.6)}
  if(phase==='chest'&&seq&&chestLanded>0&&T-chestLanded>1.7){mueT+=dt;
   if(seq.stage==='idle'&&seq.i<ti&&mueT>1.1){window.__mueStep=step++;sfx('mue');seq.evolve()}
   else if(seq.stage==='idle'&&seq.i>=ti&&openT<0&&mueT>1.2){openT=T;sfx('geyser');seq.open();shake=.5;mid.innerHTML=`<div class="sc-big" style="color:var(--rc)">${['Commun','Peu commun','Rare','Épique','Légendaire','Supérieur','Mythique','Unique'][ti]}</div>`;mid.style.setProperty('--rc','#'+CCOL[CRAR[ti]].toString(16).padStart(6,'0'))}
   if(openT>0&&T-openT>3.0&&!rv&&res.success){phase='reveal';pushBack=T;(world.userData.craterFx||[]).forEach(o=>o.visible=false);
    // le coffre recule au fond : seule sa brume colorée reste au sol, la colonne de lumière s'efface
    chestHolder.traverse(o=>{if(o.isMesh&&o.geometry&&o.geometry.parameters&&o.geometry.parameters.height===14)o.userData.fadeCol=true});mid.innerHTML='';ov.querySelector('.sc-top').style.opacity=0;
    rv=window.__rv=createReveal({world,sfx,ui,items:res.items,keys:res.keys||[],canvas:cv,fog:S.fog,topCol:CCOL[CRAR[ti]],sub:opts.sub||(()=>''),notable:opts.notable,setCam:(p,t)=>{camGoal={p:new THREE.Vector3(...p),t:new THREE.Vector3(...t)}}})}}
  if(pushBack>0&&chestHolder){const k=Math.min(1,(T-pushBack)/1.1),e=1-(1-k)*(1-k);chestHolder.position.z=-2.8*e;chestHolder.scale.setScalar(1-.2*e);chestHolder.traverse(o=>{if(o.userData.fadeCol){o.visible=k<1;if(o.material.uniforms&&o.material.uniforms.k)o.material.uniforms.k.value*=1-e;else if(o.material.opacity!=null)o.material.opacity*=1-e}})}
  if(rv){rv.update(T,dt);shake=Math.max(shake,rv.shake)}
  if(camGoal){const k=1-Math.pow(.04,dt);camC={p:camC.p.map((v,i)=>v+(camGoal.p.getComponent(i)-v)*k),t:camC.t};look.lerp(camGoal.t,k);cam.position.set(...camC.p)}
  if(T>endT)finish();
  if(world&&world.userData.shake){shake=world.userData.shake;world.userData.shake=0}shake*=Math.pow(.01,dt);
  off.set(Math.sin(T*.5)*.05+Math.sin(T*37)*shake*.3,Math.sin(T*.7)*.035+Math.sin(T*41)*shake*.3,0);cam.position.add(off);cam.lookAt(look);comp.render();cam.position.sub(off)}
 window.__seekScene=t=>{for(let i=0;i<t*30;i++)tick(1/30)};
 (function loop(){if(!alive)return;requestAnimationFrame(loop);if(window.__frozen)return;tick(Math.min(clock.getDelta(),.05))})();
 return done}
