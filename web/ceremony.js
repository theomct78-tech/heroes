// 2A · Le Hall des Neuf Bannières (cérémonie d'affectation, premier lancement).
// Un hall gothique à la voûte effondrée, des cendres qui tombent par la brèche, 9 bannières au-dessus de 9 brasiers.
// Le grimoire vierge s'élève, ton nom s'y écrit à l'encre de lumière ; les bannières s'éteignent une à une, chacune à sa manière ;
// il en reste deux, long silence, l'une s'éteint ; la dernière s'embrase et son capitaine descend dans la lumière.
// La guilde est déjà tirée (côté serveur en phase 6) : la cérémonie la révèle, elle ne la choisit pas.
import * as THREE from 'three';
import {makeView,Parts,glow} from './hero3d.js';
import {banner,brazier,GUILDS,loadCrests} from './decor.js';
import {ashFall,shaft,noiseTex} from './fx.js';
import {GUILD} from './guilds.js';
const C=c=>new THREE.Color(c);const RN=(a,b)=>a+Math.random()*(b-a);const cl=x=>Math.min(1,Math.max(0,x));const eo=x=>1-Math.pow(1-cl(x),3);const eio=x=>{x=cl(x);return x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2};
// manière dont chaque bannière s'éteint, et comment la tienne s'embrase
const OUT=['cendres','soleil','consume','dechire','fane','efface','plumes','voile','givre'];
const WIN=['noire','soleil','rugit','envol','petales','lame','plumes','voile','maree'];
export async function ceremony(d,st,{sfx=()=>{},speech}){await loadCrests().catch(()=>{});
 const ours=st.guild||0;const cv=document.createElement('canvas');cv.className='cer-cv';d.appendChild(cv);
 const ui=document.createElement('div');ui.className='cer-ui';ui.innerHTML='<div class="cer-line"></div><button class="cer-skip">Passer ›</button>';d.appendChild(ui);const line=ui.querySelector('.cer-line');
 const say=(t,ms=2600)=>{line.textContent=t;line.animate([{opacity:0,filter:'blur(6px)',transform:'translateY(8px)'},{opacity:1,filter:'blur(0)',transform:'none',offset:.18},{opacity:1,filter:'blur(0)',offset:.82},{opacity:0,filter:'blur(6px)'}],{duration:ms,fill:'both',easing:'ease-out'})};
 const v=makeView(cv,{bloom:.42,exposure:1});const S=v.S,cam=v.cam;S.background=C(0x050407);S.fog=new THREE.FogExp2(0x050407,.034);S.environmentIntensity=.12;S.add(new THREE.HemisphereLight(0x6a7090,0x0a0608,.6));
 const stoneM=new THREE.MeshStandardMaterial({color:0x2c2a30,roughness:.95,map:noiseTex()});
 const floor=new THREE.Mesh(new THREE.CircleGeometry(16,64),new THREE.MeshStandardMaterial({color:0x1e1c22,roughness:.85,metalness:.1,map:noiseTex()}));floor.rotation.x=-Math.PI/2;S.add(floor);
 // cercle gravé au centre
 const inlay=new THREE.Mesh(new THREE.RingGeometry(1.5,1.62,64),new THREE.MeshBasicMaterial({color:0x6a5a40}));inlay.rotation.x=-Math.PI/2;inlay.position.y=.01;S.add(inlay);
 // mur circulaire, piliers, voûte effondrée
 const wall=new THREE.Mesh(new THREE.CylinderGeometry(13,13,16,48,1,true),new THREE.MeshStandardMaterial({color:0x1a181e,roughness:1,side:THREE.BackSide,map:noiseTex()}));wall.position.y=8;S.add(wall);
 const R=8.2,N=9,A0=-2.1,A1=2.1;const ang=i=>A0+(A1-A0)*i/(N-1);const at=(i,r=R)=>new THREE.Vector3(Math.sin(ang(i))*r,0,-Math.cos(ang(i))*r);
 for(let i=0;i<=N;i++){const a=A0+(A1-A0)*(i-.5)/(N-1);const p=new THREE.Mesh(new THREE.CylinderGeometry(.42,.5,13,10),stoneM);p.position.set(Math.sin(a)*(R+.4),6.5,-Math.cos(a)*(R+.4));S.add(p);
  const rib=new THREE.Mesh(new THREE.TorusGeometry(R*.9,.18,6,24,Math.PI*.42),stoneM);rib.position.set(p.position.x*.5,12.4,p.position.z*.5);rib.rotation.set(Math.PI/2,0,-a-Math.PI/2);if(i%3!==1)S.add(rib)}
 // brèche : colonne de lumière et cendres
 const sh=shaft({r0:2.2,r1:3.6,h:16,c:0x9fb0d8,op:.12});sh.position.set(0,16,-1.2);S.add(sh);
 const ash=ashFall({n:260,x0:-5,x1:5,z0:-7,z1:3,top:13,c1:0xffc08a,c2:0xff6a30,size:.06,speed:.5});S.add(ash);
 const moon=new THREE.SpotLight(0xa8b8e8,16,30,.2,.7,1.2);moon.position.set(0,16,-4);moon.target.position.set(0,0,-4.4);S.add(moon,moon.target);
 // estrade et silhouettes des capitaines en contre-jour
 const dais=new THREE.Mesh(new THREE.BoxGeometry(9,1.1,2.6),stoneM);dais.position.set(0,.55,-10.6);S.add(dais);for(let k=0;k<2;k++){const stp=new THREE.Mesh(new THREE.BoxGeometry(3,.36,.6),stoneM);stp.position.set(0,.18+k*.36,-9-k*.55+.6);S.add(stp)}
 const backlight=glow(0xffb878,11,.5);backlight.scale.set(13,6.5,1);backlight.position.set(0,2.8,-12.6);S.add(backlight);const bl=new THREE.PointLight(0xffb070,30,9,1.5);bl.position.set(0,3,-12);S.add(bl);
 const black=new THREE.MeshBasicMaterial({color:0x020203});const caps=[];
 for(let i=0;i<N;i++){const g=new THREE.Group();const body=new THREE.Mesh(new THREE.CapsuleGeometry(.24,.95,4,10),black);body.position.y=.85;g.add(body);const hd=new THREE.Mesh(new THREE.SphereGeometry(.17,12,10),black);hd.position.y=1.6;g.add(hd);
  const cape=new THREE.Mesh(new THREE.ConeGeometry(.5,1.5,10,1,true),black);cape.position.y=.78;g.add(cape);const sx=(i-4)*.92;g.position.set(sx,1.1,-10.9-Math.abs(i-4)*.05);g.scale.setScalar(1.08+((i*37)%5)*.03);S.add(g);caps.push(g)}
 // bannières et brasiers
 const B=[];for(let i=0;i<N;i++){const gi=i;const p=at(i);const bn=banner(GUILDS[gi],1.7,4.4);bn.position.set(p.x,6.7,p.z);bn.lookAt(0,6.7,0);const bLight=new THREE.SpotLight(C(GUILD[gi].c).lerp(C(0xffffff),.4),18,9,.5,.8,1.4);bLight.position.set(p.x*.8,1.8,p.z*.8);bLight.target.position.set(p.x,5,p.z);S.add(bLight,bLight.target);S.add(bn);const br=brazier(GUILD[gi].c,1.25);br.position.set(p.x*.93,0,p.z*.93);S.add(br);
  const fireL=[];br.traverse(o=>{if(o.isLight)fireL.push([o,o.intensity])});fireL.push([bLight,bLight.intensity]);const cloth=bn.children[0];cloth.material=cloth.material.clone();cloth.material.transparent=true;
  B.push({gi,bn,br,cloth,fireL,alive:1,fx:null,top:new THREE.Vector3(p.x,5,p.z),base:new THREE.Vector3(p.x*.93,1.6,p.z*.93)})}
 const P=new Parts(1600,.08);P.drag=.35;S.add(P.obj);const Pn=new Parts(500,.12,THREE.NormalBlending);Pn.drag=.8;S.add(Pn.obj);
 // grimoire vierge
 const book=new THREE.Group();const cover=new THREE.MeshStandardMaterial({color:0x3a2a1a,roughness:.7,metalness:.1});const gold=new THREE.MeshStandardMaterial({color:0xc8a050,metalness:.9,roughness:.3});
 const pc=document.createElement('canvas');pc.width=512;pc.height=640;const px=pc.getContext('2d');const ptex=new THREE.CanvasTexture(pc);ptex.colorSpace=THREE.SRGBColorSpace;
 const paper=()=>{const gr=px.createRadialGradient(256,320,60,256,320,420);gr.addColorStop(0,'#d9c69c');gr.addColorStop(1,'#a88a58');px.fillStyle=gr;px.fillRect(0,0,512,640);px.strokeStyle='#8a6a3a55';px.lineWidth=3;px.strokeRect(30,30,452,580)};paper();
 const mkHalf=s=>{const h=new THREE.Group();const cv2=new THREE.Mesh(new THREE.BoxGeometry(.62,.04,.82),cover);cv2.position.x=s*.31;h.add(cv2);const pg=new THREE.Mesh(new THREE.BoxGeometry(.58,.05,.78),new THREE.MeshBasicMaterial({color:0x9a8662}));pg.position.set(s*.3,s>0?.045:.045,0);h.add(pg);const cn=new THREE.Mesh(new THREE.BoxGeometry(.1,.045,.1),gold);cn.position.set(s*.57,0,.36);h.add(cn);const cn2=cn.clone();cn2.position.z=-.36;h.add(cn2);return h};
 const L_=mkHalf(-1),R_=mkHalf(1);book.add(L_,R_);const page=new THREE.Mesh(new THREE.PlaneGeometry(.56,.74),new THREE.MeshBasicMaterial({map:ptex,color:0xb8b0a0}));page.rotation.x=-Math.PI/2;page.position.set(.3,.075,0);R_.add(page);
 const turn=new THREE.Mesh(new THREE.PlaneGeometry(.56,.74),new THREE.MeshBasicMaterial({color:0xa8946e,side:THREE.DoubleSide}));turn.geometry.translate(.28,0,0);turn.rotation.x=-Math.PI/2;const turnP=new THREE.Group();turnP.add(turn);turnP.position.y=.08;book.add(turnP);turnP.visible=false;
 const bookL=new THREE.PointLight(0xffe0b0,0,2.6,2);bookL.position.set(0,.5,.2);book.add(bookL);const bookG=glow(0xffe8c0,1.6,0);bookG.position.y=.1;book.add(bookG);
 L_.rotation.z=Math.PI-.04;L_.position.y=.09;book.position.set(0,.2,.9);book.rotation.x=.75;book.scale.setScalar(.001);S.add(book);
 // caméra à la première personne
 const camP=new THREE.Vector3(0,1.66,3.4),look=new THREE.Vector3(0,3,-6),lookT=look.clone();let shake=0,fovT=60;
 const fit=()=>{v.size();cam.fov=fovT*(cv.clientWidth<cv.clientHeight?1.12:.82);cam.updateProjectionMatrix()};fit();addEventListener('resize',fit);
 let t=0,last=performance.now(),alive=true;const ups=[];
 const loop=now=>{if(!alive)return;requestAnimationFrame(loop);const dt=Math.min(.05,(now-last)/1000);last=now;t+=dt;
  look.lerp(lookT,1-Math.exp(-dt*1.6));cam.position.copy(camP);cam.position.x+=Math.sin(t*.4)*.04+(Math.random()-.5)*shake;cam.position.y+=Math.sin(t*.55)*.03+(Math.random()-.5)*shake;shake*=Math.exp(-dt*5);cam.lookAt(look);
  if(Math.abs(cam.fov-fovT*(cv.clientWidth<cv.clientHeight?1.12:.82))>.05){cam.fov+=(fovT*(cv.clientWidth<cv.clientHeight?1.12:.82)-cam.fov)*Math.min(1,dt*2);cam.updateProjectionMatrix()}
  B.forEach(b=>{b.bn.userData.update(t*(b.frozen?0:1)+ (b.frozen||0));b.br.userData.update(t,dt);if(b.fx)b.fx(dt)});ash.userData.update(t,dt);sh.userData.update&&sh.userData.update(t);
  for(let i=ups.length-1;i>=0;i--)if(ups[i](dt)===false)ups.splice(i,1);P.update(dt);Pn.update(dt);v.comp.render()};requestAnimationFrame(loop);
 let skip=false;const wait=s=>new Promise(r=>{let e=0;ups.push(dt=>{e+=dt;if(e>=s||skip){r();return false}})});
 ui.querySelector('.cer-skip').onclick=()=>{skip=true};
 const tween=(s,f,ease=eio)=>new Promise(r=>{let e=0;ups.push(dt=>{e+=dt;const k=skip?1:cl(e/s);f(ease(k),dt);if(k>=1){r();return false}})});
 const fireOff=(b,s=1.2)=>{const f=b.br.userData.fire;return tween(s,k=>{f.scale.setScalar(Math.max(.001,1-k));b.fireL.forEach(([l,i0])=>l.intensity=i0*(1-k))})};
 const fireOn=(b,s,mul=1)=>{const f=b.br.userData.fire;return tween(s,k=>{f.scale.setScalar(Math.max(.001,k*mul));b.fireL.forEach(([l,i0])=>l.intensity=i0*k*mul)},eo)};
 const lookAtB=b=>{lookT.set(b.top.x*.92,4.2,b.top.z*.92)};
 // ---------- les extinctions ----------
 const extinguish=async(b,kind)=>{const m=b.cloth.material;const col=C(GUILD[b.gi].c);const geo=b.cloth.geometry;const pos=geo.attributes.position;
  sfx('ceremony_out');const fo=fireOff(b,1.3);const box=new THREE.Box3().setFromObject(b.bn);const rnd=()=>new THREE.Vector3(RN(box.min.x,box.max.x),RN(box.min.y,box.max.y),RN(box.min.z,box.max.z));
  if(kind==='givre'){b.frozen=t;await tween(1.6,k=>{m.color.copy(C(0xffffff)).lerp(C(0xbfe8ff),k);m.emissive=m.emissive||C(0);m.emissive.copy(C(0x5aa8d8)).multiplyScalar(k*.35);if(Math.random()<.7){const p=rnd();P.emit(p.x,p.y,p.z,RN(-.1,.1),RN(-.3,0),RN(-.1,.1),RN(1,2),C(0xd8f4ff),1.4)}});await tween(.9,k=>{m.opacity=1-k*.85})}
  else if(kind==='consume'||kind==='cendres'||kind==='soleil'){// la bannière brûle de bas en haut
   const top=box.max.y,bot=box.min.y;await tween(2,k=>{b.cloth.scale.y=Math.max(.001,1-k);const ey=top-(top-bot)*(1-k);for(let q=0;q<6;q++){P.emit(RN(box.min.x,box.max.x),ey+RN(-.08,.08),RN(box.min.z,box.max.z),RN(-.2,.2),RN(.3,1),RN(-.2,.2),RN(.8,1.6),kind==='cendres'?C(0x8a8078):col.clone().lerp(C(0xffa040),.5),1.6)}},x=>x)}
  else if(kind==='dechire'){// déchirée en deux, les morceaux tombent
   const L2=b.cloth.clone(),R2=b.cloth.clone();L2.material=m.clone();R2.material=m.clone();L2.scale.x=.5;R2.scale.x=.5;L2.position.x=-.42;R2.position.x=.42;b.bn.add(L2,R2);b.cloth.visible=false;const p0=box.getCenter(new THREE.Vector3());for(let q=0;q<40;q++)Pn.emit(p0.x,p0.y,p0.z,RN(-1,1),RN(-.5,1),RN(-1,1),RN(1,2),col,1);
   let vy=0;await tween(1.8,(k,dt)=>{vy+=dt*7;L2.position.y-=vy*dt;R2.position.y-=vy*dt;L2.rotation.z+=dt*1.6;R2.rotation.z-=dt*1.4;L2.position.x-=dt*.5;R2.position.x+=dt*.5;L2.material.opacity=R2.material.opacity=1-k},x=>x)}
  else if(kind==='plumes'){await tween(1.8,k=>{m.opacity=1-k;for(let q=0;q<3;q++){const p=rnd();Pn.emit(p.x,p.y,p.z,RN(-.4,.4),RN(-.6,-.1),RN(-.4,.4),RN(1.5,2.5),col,1)}})}
  else if(kind==='voile'){await tween(1.5,(k,dt)=>{b.bn.rotation.x=-k*1.2;b.bn.position.y-=k*dt*3;m.opacity=1-k})}
  else if(kind==='fane'){await tween(1.8,k=>{m.color.copy(C(0xffffff)).lerp(C(0x3a3a30),k);b.cloth.scale.y=1-k*.25;if(Math.random()<.4){const p=rnd();Pn.emit(p.x,p.y,p.z,RN(-.2,.2),-.6,RN(-.2,.2),2,C(0x5a6a3a),1)}});await tween(.7,k=>m.opacity=1-k)}
  else{await tween(2.2,k=>{m.opacity=1-k},x=>x)}// s'efface sans bruit
  await fo;b.alive=0};
 // ---------- l'embrasement ----------
 const ignite=async b=>{const col=C(GUILD[b.gi].c);const kind=WIN[b.gi];const box=new THREE.Box3().setFromObject(b.bn);const c0=box.getCenter(new THREE.Vector3());const f=b.br.userData.fire;
  sfx('ceremony_win');shake=.05;const fl=fireOn(b,1.4,1.8);const flash=new THREE.PointLight(col,0,18,1.4);flash.position.copy(c0);S.add(flash);
  if(kind==='noire'){f.traverse(o=>{if(o.material&&o.material.color)o.material.color.lerp(C(0x1a0a08),.6)})}
  ups.push(dt=>{const k=Math.random();if(kind==='noire'){Pn.emit(b.base.x+RN(-.4,.4),b.base.y+.4,b.base.z+RN(-.4,.4),RN(-.2,.2),RN(1,2),RN(-.2,.2),RN(2,3),C(0x16100e),1)}
   else if(kind==='plumes'){if(k<.6){const p=c0.clone().add(new THREE.Vector3(RN(-1,1),RN(-2,2),RN(-.4,.4)));P.emit(p.x,p.y,p.z,RN(-.6,.6),RN(-.2,.6),RN(-.4,.6),RN(2,3),C(0xfff0c0).lerp(col,.4),1.6)}}
   else{if(k<.7){const p=c0.clone().add(new THREE.Vector3(RN(-.9,.9),RN(-2.2,2.2),RN(-.3,.3)));P.emit(p.x,p.y,p.z,RN(-.2,.2),RN(.2,1),RN(-.2,.2),RN(1,2),col.clone().lerp(C(0xffffff),.3),1.5)}}
   return !b.done});
  await tween(1.2,k=>{flash.intensity=40*Math.sin(k*Math.PI)+8;b.cloth.material.emissive=b.cloth.material.emissive||C(0);b.cloth.material.emissive.copy(col).multiplyScalar(.5*k);if(kind==='voile'){b.bn.rotation.x=Math.sin(k*18)*.18*(1-k)}},eo);
  for(let q=0;q<200;q++){const a=Math.random()*6.283,s=RN(1,4);P.emit(c0.x,c0.y,c0.z,Math.cos(a)*s,RN(-1,3),Math.sin(a)*s,RN(1,2.2),kind==='noire'?C(0xff4a2a):col.clone().lerp(C(0xffffff),.4),1.8)}
  await fl};
 // ---------- déroulé ----------
 d.querySelector('.cer-cv').animate([{opacity:0},{opacity:1}],{duration:2200,fill:'both',easing:'ease-out'});
 lookT.set(0,9,-4);await wait(.4);say('Le Hall des Neuf Bannières.',3400);await tween(4,k=>{lookT.set(Math.sin(k*1.2-.6)*5,8-k*4.6,-6)});
 // le grimoire s'élève et s'ouvre
 lookT.set(0,1.1,.4);say('Un grimoire vierge s\'élève vers toi.',3000);await tween(2.4,k=>{book.scale.setScalar(Math.max(.001,k));book.position.y=.2+k*1.05;book.rotation.y=(1-k)*1.4;bookL.intensity=k*.18;bookG.material.opacity=k*.06},eo);
 await tween(1.3,k=>{L_.rotation.z=(Math.PI-.04)*(1-k)+.1*k;L_.position.y=.09*(1-k);R_.rotation.z=-.1*k},eio);
 // les pages tournent seules
 turnP.visible=true;for(let q=0;q<4;q++){await tween(.42,k=>{turnP.rotation.z=.03+k*(Math.PI-.06);turnP.position.y=.08+Math.sin(k*Math.PI)*.02},eio)}turnP.visible=false;
 // le nom s'écrit à l'encre de lumière et brûle légèrement le papier
 const name=st.name||'Héros';px.textAlign='center';px.textBaseline='middle';const fs=Math.min(96,Math.floor(400/Math.max(4,name.length)*1.6));px.font=`italic 600 ${fs}px Georgia, serif`;const w=px.measureText(name).width;let xx=256-w/2;
 px.fillStyle='#6a4a2a';px.font='600 26px Georgia, serif';px.fillText('Registre des Neuf',256,110);px.font=`italic 600 ${fs}px Georgia, serif`;ptex.needsUpdate=true;
 for(const ch of name){const cw=px.measureText(ch).width;const cx=xx+cw/2;xx+=cw;await tween(.22,k=>{px.save();px.globalAlpha=.25;px.shadowColor='#ffb040';px.shadowBlur=24*k;px.fillStyle='#ffd070';px.fillText(ch,cx,320);px.restore();ptex.needsUpdate=true});
  px.save();px.shadowColor='#3a1a06';px.shadowBlur=10;px.fillStyle='#4a2a0e';px.fillText(ch,cx+1,323);px.restore();px.save();px.shadowColor='#ff9a20';px.shadowBlur=16;px.fillStyle='#c07a14';px.fillText(ch,cx,320);px.restore();px.save();px.globalAlpha=.55;px.fillStyle='#ffd27a';px.fillText(ch,cx,318);px.restore();ptex.needsUpdate=true;
  const wp=new THREE.Vector3(.3+(cx/512-.5)*.56,.09,(320/640-.5)*.74);R_.localToWorld(wp);for(let q=0;q<6;q++)P.emit(wp.x,wp.y,wp.z,RN(-.1,.1),RN(.1,.4),RN(-.1,.1),RN(.4,.9),C(0xffc060),1.4)}
 await wait(1.2);say('Les guildes te jaugent.',2800);await tween(1.1,k=>{L_.rotation.z=.1+(Math.PI-.14)*k;L_.position.y=.09*k},eio);await tween(1.4,k=>{book.position.y=1.25-k*1.6;book.position.z=.9+k*.9;book.rotation.x=.75+k*.5;bookL.intensity=.18*(1-k)},eio);book.visible=false;lookT.set(0,4.5,-7);await wait(1.2);
 // ordre des extinctions : la tienne reste, une autre l'accompagne jusqu'au bout
 const others=B.filter(b=>b.gi!==ours).sort(()=>Math.random()-.5);const rival=others.pop();
 for(let i=0;i<others.length;i++){const b=others[i];lookAtB(b);await wait(i<2?1.1:.75);await extinguish(b,OUT[b.gi]);await wait(i<2?.5:.25)}
 // deux bannières, long silence
 const me=B[ours];lookT.set((me.top.x+rival.top.x)/2*.7,4.6,(me.top.z+rival.top.z)/2*.7);fovT=52;await wait(3.2);
 lookAtB(rival);await wait(1.3);await extinguish(rival,OUT[rival.gi]);await wait(1.4);
 // la dernière s'embrase
 lookAtB(me);fovT=46;await wait(1.2);await ignite(me);say('Les '+GUILD[ours].n+'.',3600);await wait(2);
 // le capitaine descend dans la lumière
 const cap=caps[4];lookT.set(0,2.2,-8);fovT=50;const spot=new THREE.SpotLight(C(GUILD[ours].c).lerp(C(0xffffff),.5),0,14,.32,.6,1.2);spot.position.set(0,9,-5.4);spot.target.position.set(0,0,-6);S.add(spot,spot.target);
 await tween(1.2,k=>{spot.intensity=60*k});await tween(3.4,k=>{cap.position.set(0,1.1-k*1.1,-10.9+k*4.8);lookT.set(0,2.4-k*.6,-8+k*2)},eio);
 const halo=glow(C(GUILD[ours].c).lerp(C(0xffffff),.35),3.2,0);halo.position.set(0,1.1,-.35);cap.add(halo);const rim=new THREE.PointLight(C(GUILD[ours].c),0,4,2);rim.position.set(0,1.6,-.6);cap.add(rim);await tween(1.4,k=>{halo.material.opacity=.38*k;rim.intensity=6*k});
 me.done=true;ui.querySelector('.cer-skip').remove();
 await speech(GUILD[ours]);
 await new Promise(r=>{cv.animate([{opacity:1},{opacity:0}],{duration:900,fill:'forwards'}).finished.then(r)});alive=false;removeEventListener('resize',fit);try{v.dispose()}catch(e){}cv.remove();ui.remove()}
