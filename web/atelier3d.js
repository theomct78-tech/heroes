// Phase 4 · animations de l'atelier (étape 4 validée) : 23A l'enclume, 24B le cercle d'enchanteur, 25A la coquille qui se fend, 26A le creuset.
import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {makeView,Parts,glow} from './hero3d.js';
import {revealModel} from './thumbs.js';
import {buildForge} from './decor.js';
import {buildEgg} from './items.js';
import {FAMS as FAM3D,buildFamiliar3D} from './fam3d.js';
import {MODELS,FAMSRC,FORGE_KK} from './models.js';
import {noiseTex,dotTex,mist} from './fx.js';
const RC={E:0x9ba1a9,D:0x3fbf6a,C:0x4f8dff,B:0xa974ff,A:0xff8a2b,S:0xff3b2e,M:0xffc840,U:0xffffff};
const RNAME={E:'Commun',D:'Peu commun',C:'Rare',B:'Épique',A:'Légendaire',S:'Supérieur',M:'Mythique',U:'Unique'};
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));const lerp=(a,b,t)=>a+(b-a)*t;const sm=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t)};const eo=x=>{x=clamp(x);return 1-(1-x)*(1-x)};const RN=(a,b)=>a+Math.random()*(b-a);const C=h=>new THREE.Color(h);
const L=new GLTFLoader();const GL={};const loadSet=keys=>Promise.all(keys.filter(k=>!GL[k]).map(k=>L.loadAsync(k in FAMSRC?FAMSRC[k]:MODELS[k]).then(g=>{GL[k]=g}).catch(()=>{})));
// cadre commun : plein écran, caption, « Passer », toucher pour fermer à la fin
function overlay(host,{bloom=.6}={}){const ov=document.createElement('div');ov.className='scene';ov.innerHTML='<canvas></canvas><div class="rv-cap"></div><div class="rv-hint"></div><button class="sc-pass">Passer</button>';host.appendChild(ov);
 const cv=ov.querySelector('canvas');const v=makeView(cv,{bloom});v.S.environmentIntensity=.25;const cap=ov.querySelector('.rv-cap'),hint=ov.querySelector('.rv-hint');let alive=true,T=0,shake=0,ready=false,resolve;const done=new Promise(r=>resolve=r);const ups=[];
 const finish=()=>{if(!alive)return;alive=false;ov.classList.add('out');setTimeout(()=>{ov.remove();v.dispose()},350);resolve()};
 ov.addEventListener('click',e=>{if(e.target.classList.contains('sc-pass')||ready)finish()});
 const look=new THREE.Vector3();const size=()=>{v.size();v.cam.fov=cv.clientWidth<cv.clientHeight?55:42;v.cam.updateProjectionMatrix()};size();addEventListener('resize',size);
 const clock=new THREE.Clock();const loop=()=>{if(!alive)return;requestAnimationFrame(loop);const dt=Math.min(clock.getDelta(),.05);T+=dt;ups.forEach(u=>u(T,dt));shake*=Math.pow(.02,dt);const o=new THREE.Vector3(Math.sin(T*37)*shake*.05,Math.sin(T*41)*shake*.05,0);v.cam.position.add(o);v.cam.lookAt(look);v.comp.render();v.cam.position.sub(o)};
 const api={ov,v,S:v.S,cam:v.cam,look,ups,done,finish,get T(){return T},kick(s){shake=Math.max(shake,s)},caption(h){cap.innerHTML=h;cap.style.opacity=h?1:0},hint(t){hint.textContent=t;hint.style.opacity=t?1:0},ready(){ready=true;api.hint('Touche pour continuer')},start(){loop()}};window.__ov=api;return api}
function capItem(it,sub){const c='#'+C(RC[it.rar]).getHexString();return `<div class="rv-tag" style="--c:${c}">${RNAME[it.rar]}${it.tier?' · T'+it.tier:''}</div><div class="rv-n">${it.name}</div><div class="rv-s">${sub||''}</div>`}
// étoiles du tier (17C)
function tierStars(S,anchor,tier,t0){const st=[];for(let i=0;i<tier;i++){const s=glow(0xfff2c0,.13,0);s.add(glow(0xffffff,.05,0));S.add(s);st.push(s)}return(t)=>{st.forEach((s,k)=>{const lt=t-t0;const f=sm(k*.35,k*.35+.3,lt);const ob=clamp((lt-k*.35)/1.2);const a=t*3+k*2.1;const c=anchor();s.position.set(lerp(c.x+Math.cos(a)*.8,c.x+(k-(tier-1)/2)*.3,eo(ob)),lerp(c.y+Math.sin(a*1.3)*.4,c.y+.95,eo(ob)),lerp(c.z+Math.sin(a)*.8,c.z,eo(ob)));s.material.opacity=f;s.children[0].material.opacity=f})}}
// ---------- 23A l'enclume ----------
export async function forgeAnim(host,it,sfx,sub){await loadSet(FORGE_KK);const o=overlay(host,{bloom:.7});const w=buildForge(GL);o.S.add(w);o.S.fog=new THREE.FogExp2(0x0a0604,.04);o.S.background=C(0x0a0604);o.S.add(new THREE.HemisphereLight(0x5a6080,0x0a0606,.4));
 // cadrage adapté au portrait : on recule selon le ratio, puis on s'approche de l'objet après la trempe
 const port=()=>Math.max(1,1.25*innerHeight/innerWidth/1.6);const CA=new THREE.Vector3(-1.6,3.1,7),LA=new THREE.Vector3(.1,1.6,-.6),CB=new THREE.Vector3(1,3.3,3.6),LB=new THREE.Vector3(-.1,2.9,0);o.cam.position.copy(CA).sub(LA).multiplyScalar(port()).add(LA);o.look.copy(LA);const m=await revealModel(it,1.6);m.visible=false;m.position.set(-.1,2.2,0);o.S.add(m);
 const steam=new Parts(500,.55,THREE.NormalBlending);steam.drag=.8;o.S.add(steam.obj);const L2=new THREE.PointLight(RC[it.rar],0,7,1.5);L2.position.set(0,2.6,1);o.S.add(L2);
 let tw=0,hz=null,quench=false,stars=null,played=false;const speed=2.6;
 o.ups.push((t,dt)=>{if(!played&&t>.1){played=true;sfx&&sfx('forge')}const f=t<3.6?speed:.25;tw+=dt*f;w.userData.ups.forEach(u=>u(tw,dt*f));
  if(w.userData.shake){o.kick(w.userData.shake*4);w.userData.shake=0}
  if(t>3.6&&!quench){quench=true;w.userData.blade.forEach(b=>b.visible=false);w.userData.sparks.userData.setRate(0);m.visible=true;m.scale.setScalar(.3);o.kick(.4);L2.intensity=30;for(let i=0;i<260;i++)steam.emit(RN(-.6,.6),1.8,RN(-.3,.3),RN(-.6,.6),RN(1,3),RN(-.4,.4),RN(1.4,2.6),C(0xd8d4d0),.55)}
  if(quench){const l=t-3.6;const k=eo(l/1.6);const hp=w.userData.hammer;if(hp){if(hz===null)hz=hp.rotation.z;hz=lerp(hz,-1.25,Math.min(1,dt*4));hp.rotation.z=hz}const ca=CA.clone().sub(LA).multiplyScalar(port()).add(LA),cb=CB.clone().sub(LB).multiplyScalar(Math.min(port(),1.5)).add(LB);o.cam.position.lerpVectors(ca,cb,k);o.look.lerpVectors(LA,LB,k);m.scale.setScalar(lerp(m.scale.x,1,Math.min(1,dt*4)));m.position.y=2.2+Math.sin(t*1.4)*.05+eo(l/1.2)*1;m.rotation.y=t*.7;if(m.userData.update)m.userData.update(t);L2.intensity=Math.max(6,L2.intensity*Math.pow(.3,dt));
   if(l>.9&&!stars){o.caption(capItem(it,sub));if(it.tier)stars=tierStars(o.S,()=>m.position,it.tier,t)}if(l>2.6)o.ready()}
  stars&&stars(t);steam.update(dt)});o.start();return o.done}
// ---------- 24B le cercle d'enchanteur ----------
function runeCanvas(seed){const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');let s=seed*97+13;const r=()=>{s=s*16807%2147483647;return s/2147483647};g.strokeStyle='#fff';g.lineWidth=10;g.lineCap='round';g.shadowColor='#fff';g.shadowBlur=14;
 g.beginPath();g.arc(128,128,96,0,7);g.stroke();g.beginPath();g.moveTo(128,40);g.lineTo(128,216);for(let k=0;k<4;k++){const y=60+r()*130;g.moveTo(128,y);g.lineTo(128+(r()-.5)*150,y+(r()-.5)*70)}g.stroke();const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t}
export async function enchantAnim(host,it,res,sfx){const o=overlay(host,{bloom:.8});const S=o.S;S.background=C(0x07060c);S.fog=new THREE.FogExp2(0x07060c,.06);const col=C(RC[it.rar]).lerp(C(0x9a7aff),.5);
 const fl=new THREE.Mesh(new THREE.CircleGeometry(8,48),new THREE.MeshStandardMaterial({color:0x1a181e,roughness:.95,map:noiseTex()}));fl.rotation.x=-Math.PI/2;S.add(fl);S.add(new THREE.HemisphereLight(0x6070a0,0x080608,.4));const key=new THREE.SpotLight(0xcfc0ff,18,12,.5,.7,1.4);key.position.set(1.5,6,3);key.target.position.set(0,1,0);S.add(key,key.target);
 const altar=new THREE.Mesh(new THREE.CylinderGeometry(.75,.9,1,8),new THREE.MeshStandardMaterial({color:0x3a3640,roughness:.85,map:noiseTex()}));altar.position.y=.5;S.add(altar);
 const rings=[];for(let i=0;i<5;i++){const r=new THREE.Mesh(new THREE.RingGeometry(1.25+i*.42,1.33+i*.42,96),new THREE.MeshBasicMaterial({color:col.clone().multiplyScalar(2.2),transparent:true,opacity:.06,toneMapped:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,depthWrite:false}));r.rotation.x=-Math.PI/2;r.position.y=.02;S.add(r);rings.push(r)}
 const m=await revealModel(it,1.4);m.position.set(0,1.75,0);if(it.kind==='arme')m.rotation.z=Math.PI/2;S.add(m);
 const rm=new THREE.MeshBasicMaterial({map:runeCanvas(res.f+it.name.length),transparent:true,opacity:0,color:col.clone().multiplyScalar(2.5),toneMapped:false,blending:THREE.AdditiveBlending,depthWrite:false});const rune=new THREE.Mesh(new THREE.PlaneGeometry(1.4,1.4),rm);rune.position.set(0,3.1,.2);S.add(rune);
 const P=new Parts(500,.06);P.drag=.85;S.add(P.obj);const Lt=new THREE.PointLight(col,0,7,1.5);Lt.position.set(0,2.2,1);S.add(Lt);o.cam.position.set(0,2.6,5.4);o.look.set(0,1.6,0);let played=false,hit=false,capd=false;
 o.ups.push((t,dt)=>{if(!played&&t>.1){played=true;window.__force=res.f;sfx&&sfx('enchant')}m.rotation.y+=dt*.5;if(m.userData.update)m.userData.update(t);
  // la rune se dessine dans l'air
  const draw=sm(.3,1.8,t);rm.opacity=draw*(t<2.6?1:Math.max(0,1-(t-2.6)*2));rune.rotation.z=t*.3;if(t<1.8&&Math.random()<.9){const a=RN(0,6.28)*draw;P.emit(Math.cos(a)*.55,3.1+Math.sin(a)*.55,.2,0,0,0,RN(.4,.8),col,2)}
  // puis s'imprime dans l'objet
  if(t>2.2){const k=eo((t-2.2)/.5);rune.position.y=lerp(3.1,1.75,k);rune.scale.setScalar(lerp(1,.3,k))}
  if(t>2.7&&!hit){hit=true;o.kick(.5);Lt.intensity=26;for(let i=0;i<160;i++){const a=RN(0,6.28),e=RN(-1,1),v=RN(1,3.5);P.emit(0,1.75,0,Math.cos(a)*Math.cos(e)*v,Math.sin(e)*v,Math.sin(a)*Math.cos(e)*v,RN(.4,1),col,2.5)}}
  // les anneaux du cercle s'allument selon la force
  rings.forEach((r,i)=>{const on=i<res.f&&t>2.9+i*.28;r.material.opacity=on?.85+.15*Math.sin(t*4+i):.06});Lt.intensity=Math.max(hit?4+res.f:0,Lt.intensity*Math.pow(.3,dt));
  if(t>2.9+res.f*.28+.3&&!capd){capd=true;o.caption(`<div class="rv-tag" style="--c:#${col.getHexString()}">Force ${['','I','II','III','IV','V'][res.f]}</div><div class="rv-n">${res.name}</div><div class="rv-s">+${String(res.v).replace('.',',')} pt · ${it.name}</div>`);o.ready()}P.update(dt)});o.start();return o.done}
// ---------- 25A la coquille qui se fend ----------
export async function hatchAnim(host,fam,sfx,sub){const f3=FAM3D.find(x=>x[0]===fam.name);await loadSet(f3?[f3[3]]:[]);const o=overlay(host,{bloom:.7});const S=o.S;S.background=C(0x07060c);S.fog=new THREE.FogExp2(0x07060c,.06);
 const fl=new THREE.Mesh(new THREE.CircleGeometry(8,48),new THREE.MeshStandardMaterial({color:0x1c1a1e,roughness:.95,map:noiseTex()}));fl.rotation.x=-Math.PI/2;fl.receiveShadow=true;S.add(fl);S.add(new THREE.HemisphereLight(0x6070a0,0x080608,.45));const key=new THREE.SpotLight(0xffe8d0,20,12,.5,.7,1.4);key.position.set(1.5,6,3);key.target.position.set(0,.6,0);key.castShadow=true;S.add(key,key.target);
 const ms=mist({w:10,d:10,c:0x2a2634,op:.25,layers:2,y:.08,dy:.2});S.add(ms);const egg=buildEgg('X');S.add(egg);const col=C(RC[fam.rar]);
 let pet=null;if(f3){pet=buildFamiliar3D(f3,GL);pet.visible=false;S.add(pet);const b=new THREE.Box3().setFromObject(pet);pet.userData.h=b.max.y-b.min.y}
 const shards=new Parts(300,.09,THREE.NormalBlending);shards.grav=5;shards.drag=.9;S.add(shards.obj);const beamL=new THREE.PointLight(col,0,8,1.4);beamL.position.set(0,2.2,1);S.add(beamL);const halo=glow(RC[fam.rar],3,0);halo.position.y=.9;S.add(halo);
 o.cam.position.set(0,1.9,5);o.look.set(0,.9,0);let started=false,out=false,capd=false;
 // l'œuf vole en éclats : des morceaux de coquille partent dans tous les sens, certains sortent de l'écran, les autres retombent et restent au sol
 const frags=[];const eb=new THREE.Box3().setFromObject(egg);const eH=eb.max.y-eb.min.y,eR=Math.max(eb.max.x-eb.min.x,eb.max.z-eb.min.z)/2,eC=eb.getCenter(new THREE.Vector3());let shellM=null;egg.traverse(m=>{if(m.isMesh&&!shellM)shellM=m.material});
 function explode(){egg.visible=false;const mat=(shellM?shellM.clone():new THREE.MeshStandardMaterial({color:0xe8dcc0,roughness:.6}));mat.side=THREE.DoubleSide;
  for(let i=0;i<90;i++){const pl=RN(.16,.42),tl=RN(.14,.36);const geo=new THREE.SphereGeometry(eR*RN(.95,1.05),3,2,RN(0,6.28),pl,RN(.2,2.4),tl);const m=new THREE.Mesh(geo,mat);m.castShadow=true;
   const a=Math.random()*Math.PI*2,up=RN(-.2,1);const dir=new THREE.Vector3(Math.cos(a),up,Math.sin(a)).normalize();m.position.set(eC.x+dir.x*eR*.6,eC.y+dir.y*eH*.35,eC.z+dir.z*eR*.6);
   const fly=i%4===0;const sp=fly?RN(6,10):RN(1.6,4);const v=dir.clone().multiplyScalar(sp);v.y=fly?RN(2,5):RN(2,4.5);if(fly)v.z=Math.abs(v.z)+RN(3,6);
   m.rotation.set(RN(0,6),RN(0,6),RN(0,6));S.add(m);frags.push({m,v,w:new THREE.Vector3(RN(-9,9),RN(-9,9),RN(-9,9)),rest:false})}}
 o.ups.push((t,dt)=>{for(const f of frags){if(f.rest)continue;f.v.y-=9.8*dt;f.m.position.addScaledVector(f.v,dt);f.m.rotation.x+=f.w.x*dt;f.m.rotation.y+=f.w.y*dt;f.m.rotation.z+=f.w.z*dt;
  if(f.m.position.y<.03){f.m.position.y=.03;f.v.y*=-.32;f.v.x*=.55;f.v.z*=.55;f.w.multiplyScalar(.5);if(Math.abs(f.v.y)<.4&&f.v.length()<.5){f.rest=true;f.m.rotation.x=Math.round(f.m.rotation.x/Math.PI)*Math.PI+RN(-.3,.3)}}}});
 o.ups.push((t,dt)=>{ms.userData.update(t);egg.userData.update(t);if(!started&&t>.6){started=true;egg.userData.t0=t;egg.userData.rar=fam.rar;sfx&&sfx('hatch')}
  if(started){const k=t-egg.userData.t0;if(k<2.2&&Math.random()<k*.3)shards.emit(RN(-.3,.3),RN(.4,1.2),RN(-.3,.3),RN(-1,1),RN(0,1.5),RN(-1,1),RN(.6,1.2),C(0xd8cbb0),1);
   if(k>2.2&&!out){out=true;o.kick(.7);beamL.intensity=24;for(let i=0;i<90;i++)shards.emit(RN(-.2,.2),RN(.8,1.4),RN(-.2,.2),RN(-2.5,2.5),RN(1,4),RN(-2.5,2.5),RN(.6,1.2),C(0xd8cbb0),1);explode();if(pet){pet.visible=true;pet.scale.setScalar(.01)}}
   if(out){const l=k-2.2;halo.material.opacity=Math.max(.15,.7*(1-l/2));beamL.intensity=Math.max(6,beamL.intensity*Math.pow(.3,dt));if(pet){const s=eo(l/.9);pet.scale.setScalar(Math.max(.01,s));pet.position.set(0,0,.6);pet.rotation.y=Math.sin(t*.5)*.4+.3;if(pet.userData.update)pet.userData.update(t,dt)}
    if(l>1&&!capd){capd=true;o.caption(`<div class="rv-tag" style="--c:#${col.getHexString()}">${RNAME[fam.rar]}</div><div class="rv-n">${fam.name}</div><div class="rv-s">${sub||''}</div>`);o.ready()}}}
  if(pet&&pet.visible){const H=pet.userData.h||1;o.look.set(0,Math.min(1.2,.3+H*.5),0)}shards.update(dt)});o.start();return o.done}
// ---------- 26A le creuset ----------
export async function recycleAnim(host,it,res,sfx,matName){const o=overlay(host,{bloom:.8});const S=o.S;S.background=C(0x0a0604);S.fog=new THREE.FogExp2(0x0a0604,.05);
 const fl=new THREE.Mesh(new THREE.CircleGeometry(8,48),new THREE.MeshStandardMaterial({color:0x1c1816,roughness:.95,map:noiseTex()}));fl.rotation.x=-Math.PI/2;S.add(fl);S.add(new THREE.HemisphereLight(0x6a5040,0x080404,.4));
 const pot=new THREE.Mesh(new THREE.CylinderGeometry(1.05,.75,1.2,20,1,true),new THREE.MeshStandardMaterial({color:0x2a2622,metalness:.8,roughness:.5,side:THREE.DoubleSide}));pot.position.y=.6;S.add(pot);const lip=new THREE.Mesh(new THREE.TorusGeometry(1.05,.07,8,32),pot.material);lip.rotation.x=Math.PI/2;lip.position.y=1.2;S.add(lip);
 const lavaM=new THREE.ShaderMaterial({uniforms:{t:{value:0}},vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform float t;varying vec2 vUv;void main(){vec2 p=vUv*6.;float n=sin(p.x*1.7+t*.6)*sin(p.y*2.3-t*.4)+sin((p.x+p.y)*1.3+t*.8)*.6;float h=smoothstep(-.6,1.,n);vec3 c=mix(vec3(.6,.06,.0),vec3(1.,.75,.25),h);gl_FragColor=vec4(c*2.2,1.);}',toneMapped:false});
 const lava=new THREE.Mesh(new THREE.CircleGeometry(1,32),lavaM);lava.rotation.x=-Math.PI/2;lava.position.y=1.05;S.add(lava);const LL=new THREE.PointLight(0xff6a20,22,8,1.6);LL.position.set(0,1.8,.4);S.add(LL);
 const m=await revealModel(it,1.3);m.position.set(0,3.2,0);S.add(m);const mats=[];m.traverse(x=>{if(x.isMesh&&x.material&&x.material.emissive){x.material=x.material.clone();mats.push(x.material)}});
 const ing=[];const ic=C(RC[it.rar]);for(let i=0;i<6;i++){const g=new THREE.Mesh(new THREE.BoxGeometry(.34,.1,.16),new THREE.MeshStandardMaterial({color:C(0x8a8a90).lerp(ic,.4),metalness:1,roughness:.3,emissive:0xff6a20,emissiveIntensity:2}));g.visible=false;S.add(g);ing.push({g,v:new THREE.Vector3(),land:false})}
 const P=new Parts(400,.07);P.grav=5;P.drag=.8;S.add(P.obj);o.cam.position.set(0,2.8,5.2);o.look.set(0,1.4,0);let played=false,burst=false,capd=false;
 o.ups.push((t,dt)=>{lavaM.uniforms.t.value=t;LL.intensity=20+Math.sin(t*9)*3;if(!played&&t>.1){played=true;sfx&&sfx('recycle')}
  // l'objet descend dans la lave et fond
  const d=eo(t/1.6);m.position.y=lerp(3.2,1.5,d)-(t>1.6?sm(1.6,2.8,t)*1.2:0);m.rotation.y=t*.6;mats.forEach(mt=>{mt.emissive.set(0xff5a10);mt.emissiveIntensity=sm(1.2,2.6,t)*3});m.scale.y=1-sm(1.8,2.9,t)*.9;if(t>1.5&&Math.random()<.6)P.emit(RN(-.4,.4),1.1,RN(-.4,.4),RN(-.5,.5),RN(1,3),RN(-.5,.5),RN(.4,.8),C(0xffa040),2.5);
  if(t>3&&!burst){burst=true;m.visible=false;o.kick(.6);for(let i=0;i<150;i++)P.emit(0,1.1,0,RN(-2,2),RN(2,5),RN(-2,2),RN(.6,1.2),C(0xffc060),2.5);ing.forEach((x,i)=>{x.g.visible=true;x.g.position.set(0,1.2,0);const a=i/6*6.28+RN(-.3,.3);x.v.set(Math.cos(a)*RN(1.2,2),RN(4,5.5),Math.sin(a)*RN(.8,1.4)+.8)})}
  if(burst){ing.forEach(x=>{if(x.land)return;x.v.y-=9.8*dt;x.g.position.addScaledVector(x.v,dt);x.g.rotation.x+=dt*6;x.g.rotation.z+=dt*4;if(x.g.position.y<.05&&x.v.y<0){x.g.position.y=.05;x.g.rotation.set(0,x.g.rotation.y,0);x.land=true}x.g.material.emissiveIntensity=Math.max(0,x.g.material.emissiveIntensity-dt*1.2)});
   if(t>4.2&&!capd){capd=true;o.caption(`<div class="rv-tag" style="--c:#${ic.getHexString()}">Recyclé</div><div class="rv-n">${it.name}</div><div class="rv-s">${matName}</div>`);o.ready()}}P.update(dt)});o.start();return o.done}
