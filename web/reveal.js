// Révélation des objets (étape 3b validée) : 13A brume, 14B jugement (S), 15C aube dorée (M), 16F faille (U),
// 17C étoiles du tier, 18A pile de matériaux, 19C lévitation de l'œuf, 20C clé enchaînée.
// Les objets sortent un par un devant le coffre ouvert, du moins rare au plus rare.
import * as THREE from 'three';
import {dotTex} from './fx.js';
import {revealModel} from './thumbs.js';
const RAR='EDCBASMU';const RC={E:0x9ba1a9,D:0x3fbf6a,C:0x4f8dff,B:0xa974ff,A:0xff8a2b,S:0xff3b2e,M:0xffc840,U:0xffffff};
const RNAME={E:'Commun',D:'Peu commun',C:'Rare',B:'Épique',A:'Légendaire',S:'Supérieur',M:'Mythique',U:'Unique'};
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));const lerp=(a,b,t)=>a+(b-a)*t;const sm=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t)};
const ei=x=>clamp(x)*clamp(x);const eo=x=>{x=clamp(x);return 1-(1-x)*(1-x)};const RN=(a,b)=>a+Math.random()*(b-a);const C=h=>new THREE.Color(h);
const hueC=h=>new THREE.Color().setHSL(((h%1)+1)%1,1,.6);
class Parts{constructor(n,size=.08,blend=THREE.AdditiveBlending){this.n=n;this.p=new Float32Array(n*3);this.v=new Float32Array(n*3);this.c=new Float32Array(n*3);this.b=new Float32Array(n*3);this.l=new Float32Array(n);this.m=new Float32Array(n);for(let k=0;k<n;k++)this.p[k*3+1]=-999;
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(this.p,3));g.setAttribute('color',new THREE.BufferAttribute(this.c,3));this.g=g;
 this.mat=new THREE.PointsMaterial({size,map:dotTex(),vertexColors:true,transparent:true,depthWrite:false,blending:blend,sizeAttenuation:true});this.obj=new THREE.Points(g,this.mat);this.obj.frustumCulled=false;this.i=0;this.grav=0;this.drag=1}
 emit(x,y,z,vx,vy,vz,life,col,k=1){const i=this.i;this.i=(i+1)%this.n;const j=i*3;this.p[j]=x;this.p[j+1]=y;this.p[j+2]=z;this.v[j]=vx;this.v[j+1]=vy;this.v[j+2]=vz;this.l[i]=life;this.m[i]=life;this.b[j]=col.r*k;this.b[j+1]=col.g*k;this.b[j+2]=col.b*k}
 update(dt){const d=Math.pow(this.drag,dt);for(let i=0;i<this.n;i++){if(this.l[i]<=0)continue;const j=i*3;this.l[i]-=dt;this.v[j+1]-=this.grav*dt;this.v[j]*=d;this.v[j+1]*=d;this.v[j+2]*=d;this.p[j]+=this.v[j]*dt;this.p[j+1]+=this.v[j+1]*dt;this.p[j+2]+=this.v[j+2]*dt;if(this.grav>0&&this.p[j+1]<.03){this.p[j+1]=.03;this.v[j+1]*=-.25;this.v[j]*=.5;this.v[j+2]*=.5}const f=clamp(this.l[i]/this.m[i]);const a=Math.min(1,f*3)*f;this.c[j]=this.b[j]*a;this.c[j+1]=this.b[j+1]*a;this.c[j+2]=this.b[j+2]*a;if(this.l[i]<=0)this.p[j+1]=-999}this.g.attributes.position.needsUpdate=true;this.g.attributes.color.needsUpdate=true}}
function glow(col,s,op){const m=new THREE.Sprite(new THREE.SpriteMaterial({map:dotTex(),color:C(col),transparent:true,opacity:op,blending:THREE.AdditiveBlending,depthWrite:false}));m.scale.setScalar(s);return m}
function beam(col,rt,rb,h){const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,uniforms:{c:{value:C(col)},o:{value:0}},vertexShader:'varying vec3 n;varying vec3 vw;varying float y;void main(){n=normalize(normalMatrix*normal);vec4 mv=modelViewMatrix*vec4(position,1.);vw=normalize(-mv.xyz);y=uv.y;gl_Position=projectionMatrix*mv;}',fragmentShader:'uniform vec3 c;uniform float o;varying vec3 n;varying vec3 vw;varying float y;void main(){float f=pow(abs(dot(normalize(n),normalize(vw))),3.);float a=f*mix(.1,1.,y)*smoothstep(0.,.18,y);gl_FragColor=vec4(c*o*a,1.);}'});const me=new THREE.Mesh(new THREE.CylinderGeometry(rt,rb,h,40,1,true),m);me.userData.beam=m;return me}
function bolts(par,n,col){const arr=[];for(let k=0;k<n;k++){const ln=new THREE.Line(new THREE.BufferGeometry().setFromPoints([...Array(12)].map(()=>new THREE.Vector3())),new THREE.LineBasicMaterial({color:C(col).multiplyScalar(3),toneMapped:false,transparent:true,opacity:0}));par.add(ln);arr.push(ln)}
 return{fire(a,b){const ln=arr.find(l=>l.material.opacity<=0)||arr[0];const pa=ln.geometry.attributes.position;for(let i=0;i<12;i++){const u=i/11;pa.setXYZ(i,lerp(a.x,b.x,u)+(i&&i<11?RN(-.3,.3):0),lerp(a.y,b.y,u),lerp(a.z,b.z,u)+(i&&i<11?RN(-.2,.2):0))}pa.needsUpdate=true;ln.material.opacity=1},update(dt){arr.forEach(l=>l.material.opacity=Math.max(0,l.material.opacity-dt*4))}}}
function runeTex(i){const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');let s=97+i*13;const r=()=>{s=(s*16807)%2147483647;return s/2147483647};const R=(a,b)=>a+r()*(b-a);
 g.strokeStyle='#fff';g.lineWidth=7;g.lineCap='round';g.shadowColor='#fff';g.shadowBlur=8;g.beginPath();g.moveTo(64,18);g.lineTo(64,110);for(let k=0;k<3;k++){const y=R(28,100);g.moveTo(64,y);g.lineTo(64+R(-38,38),y+R(-26,26))}if(r()>.5){g.moveTo(34,64);g.arc(64,64,30,Math.PI,Math.PI*R(1.3,2))}g.stroke();const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t}
export function makeKey(col){const g=new THREE.Group();const m=new THREE.MeshStandardMaterial({color:0x8a7a5a,metalness:.95,roughness:.3,emissive:C(col),emissiveIntensity:0});
 const bow=new THREE.Mesh(new THREE.TorusGeometry(.17,.045,10,24),m);bow.position.y=.42;g.add(bow);const orn=new THREE.Mesh(new THREE.OctahedronGeometry(.07),m);orn.position.y=.42;g.add(orn);
 const sh=new THREE.Mesh(new THREE.CylinderGeometry(.035,.035,.62,10),m);g.add(sh);[[.09,-.22],[.07,-.12],[.11,-.02]].forEach(([w,y])=>{const tb=new THREE.Mesh(new THREE.BoxGeometry(w,.05,.04),m);tb.position.set(w/2+.02,y,0);g.add(tb)});g.userData.m=m;return g}
const beat=t=>{if(t<0)return 0;const p=t%1.4;return Math.exp(-p*14)+(p>.22?Math.exp(-(p-.22)*14)*.7:0)};
// silhouette noire ↔ matières d'origine
function shadowable(g){const list=[];g.traverse(o=>{if(o.isMesh)list.push([o,o.material]);else if(o.isPoints||o.isSprite||o.isLine)list.push([o,null])});const black=new THREE.MeshBasicMaterial({color:0x000000});
 return on=>list.forEach(([o,m])=>{if(m)o.material=on?black:m;else o.visible=!on})}
const typeLabelOf=it=>it.typeLabel||'';
export function createReveal(ctx){
 const{world,setCam,sfx,ui,items,keys,canvas,fog}=ctx;const CEN=new THREE.Vector3(0,1.5,1.6);
 const root=new THREE.Group();world.add(root);const amb=new Parts(260,1.2);root.add(amb.obj);
 // ordre : du moins rare au plus rare ; à rareté égale, les matériaux d'abord ; les clés supérieures à la fin
 const rk=it=>(it.kind==='oeuf'?2.5:RAR.indexOf(it.rar))+(it.kind==='mat'?-.1:0);
 // les objets ordinaires pour ton rang arrivent ensemble (« le lot ») ; les objets marquants gardent leur révélation
 const notable=ctx.notable||(()=>true);const sorted=[...items].sort((a,b)=>rk(a)-rk(b));const minor=sorted.filter(it=>!notable(it)),major=sorted.filter(it=>notable(it));
 const queue=sorted.map(it=>({it}));keys.forEach(L=>queue.push({key:L}));
 let idx=-1,step=null,done=false,shake=0;let total=queue.length;
 const st={T:0};
 function caption(it,show){if(!show){ui.cap.style.opacity=0;return}const c='#'+C(RC[it.rar]).getHexString();const tag=it.hidden?'Rareté cachée':RNAME[it.rar]+(it.tier?' · T'+it.tier:'');
  ui.cap.innerHTML=`<div class="rv-tag" style="--c:${c}">${tag}</div><div class="rv-n">${it.hidden?'Œuf mystère':it.name}</div><div class="rv-s">${ctx.sub(it)}</div>`;ui.cap.style.opacity=1}
 function hint(t){ui.hint.textContent=t;ui.hint.style.opacity=t?1:0}
 function count(){ui.count.innerHTML=[...Array(total)].map((_,i)=>`<i class="${i<idx?'d':i===idx?'c':''}"></i>`).join('')}
 // ---- étoiles du tier (17C)
 function tierStars(g,tier,t0){const stars=[];for(let i=0;i<tier;i++){const s=glow(0xfff2c0,.11,0);s.add(glow(0xffffff,.045,0));root.add(s);stars.push(s)}let played=false;
  return{u(t){if(!played&&t>t0){played=true;window.__tier=tier;sfx('tier')}stars.forEach((s,k)=>{const lt=t-t0;const f=sm(k*.35,k*.35+.3,lt);const orbit=clamp((lt-k*.35)/1.2);const a=t*3+k*2.1;
   const top=g.position.y+.95;s.position.set(lerp(Math.cos(a)*.8,(k-(tier-1)/2)*.3,eo(orbit)),lerp(g.position.y+Math.sin(a*1.3)*.4,top,eo(orbit)),lerp(CEN.z+Math.sin(a)*.8,CEN.z,eo(orbit)));s.material.opacity=f;s.children[0].material.opacity=f})},dispose(){stars.forEach(s=>root.remove(s))}}}
 // ---- 13A la brume qui se déchire (E à A, plans, parchemins, grimoires, reliques)
 function s13(it,g){const col=C(RC[it.rar]);const sh=shadowable(g);sh(true);g.position.copy(CEN);root.add(g);const M=new Parts(900,.45);M.drag=.9;root.add(M.obj);const F=new THREE.PointLight(col,0,6,1.5);F.position.copy(CEN).add(new THREE.Vector3(0,0,.8));root.add(F);
  let rev=-1,stars=null;const t0=st.T;hint('Touche pour révéler');
  const reveal=()=>{if(rev>=0)return;rev=st.T;sh(false);F.intensity=16;shake=.4;window.__rar=it.rar;sfx('reveal_ea');caption(it,true);hint('');
   for(let i=0;i<M.n;i++){if(M.l[i]<=0)continue;const j=i*3;const dx=M.p[j]-CEN.x,dy=M.p[j+1]-CEN.y,dz=M.p[j+2]-CEN.z,d=Math.hypot(dx,dy,dz)+.01;const v=RN(3,6);M.v[j]=dx/d*v;M.v[j+1]=dy/d*v;M.v[j+2]=dz/d*v;M.l[i]=Math.min(M.l[i],.7)}g.scale.multiplyScalar(1.25);
   if(it.tier&&(it.kind==='arme'||it.kind==='armure'))stars=tierStars(g,it.tier,st.T+.5)};
  const s0=g.scale.x;
  return{u(t,dt){g.rotation.y=(t-t0)*.6;if(g.userData.update)g.userData.update(t);
   if(rev<0){for(let i=0;i<10;i++){const a=RN(0,6.28),b=RN(-1.2,1.2),r0=RN(.6,.95);M.emit(CEN.x+Math.cos(a)*Math.cos(b)*r0,CEN.y+Math.sin(b)*r0*1.3,CEN.z+Math.sin(a)*Math.cos(b)*r0,-Math.sin(a)*.8,RN(-.1,.1),Math.cos(a)*.8,RN(.6,1.2),col,.35)}}
   g.scale.setScalar(lerp(g.scale.x,s0,Math.min(1,dt*6)));F.intensity=Math.max(rev>=0?4:0,F.intensity*Math.pow(.1,dt));M.update(dt);stars&&stars.u(t)},
   tap(){if(rev<0){reveal();return false}return st.T-rev>.5},ready:()=>rev>=0&&st.T-rev>(stars?1.6:.8),dispose(){root.remove(g,M.obj,F);stars&&stars.dispose()}}}
 // ---- 14B le jugement (S)
 function s14(it,g){const col=C(RC.S);g.visible=true;root.add(g);const Tr=new Parts(800,.3);root.add(Tr.obj);const E=new Parts(700,.1);E.grav=6;E.drag=.8;root.add(E.obj);const B=bolts(root,6,RC.S);const L=new THREE.PointLight(col,0,9,1.4);L.position.set(0,1,CEN.z+1.2);root.add(L);
  const rim=new THREE.Mesh(new THREE.TorusGeometry(.7,.06,8,40),new THREE.MeshBasicMaterial({color:new THREE.Color(2.6,.5,.3),toneMapped:false,transparent:true,opacity:0}));rim.rotation.x=-Math.PI/2;rim.position.set(0,.03,CEN.z);root.add(rim);
  const up=it.kind!=='arme';const t0=st.T;let hit=false,stars=null,capd=false;sfx('reveal_s');hint('');const P=(x,y,z)=>new THREE.Vector3(x,y,z);
  return{u(t,dt){const l=t-t0;if(g.userData.update)g.userData.update(t);
   if(l<1.4){const u=ei(l/1.4);g.position.set(lerp(-1.5,0,u),lerp(9,1.0,u),lerp(CEN.z-3,CEN.z,u));g.rotation.set(0,0,up?0:Math.PI+.2);for(let i=0;i<6;i++)Tr.emit(g.position.x,g.position.y+.6,g.position.z,RN(-.2,.2),RN(.5,1),RN(-.2,.2),RN(.3,.6),C(i%2?0xff3a20:0xffa060),2)}
   else if(!hit){hit=true;shake=1.5;L.intensity=22;rim.material.opacity=1;for(let i=0;i<350;i++){const a=RN(0,6.28),v=RN(1,5);E.emit(0,.1,CEN.z,Math.cos(a)*v,RN(2,6),Math.sin(a)*v,RN(.6,1.6),C(Math.random()>.4?0xff5a20:0x4a3a38),2)}for(let k=0;k<3;k++)B.fire(P(RN(-3,3),8,CEN.z+RN(-2,1)),P(RN(-1.6,1.6),0,CEN.z+RN(-.4,1.2)))}
   if(hit){if(l>1.6&&l<3.4&&Math.random()<.12)B.fire(P(RN(-3,3),8,CEN.z+RN(-2,1)),P(RN(-1.8,1.8),0,CEN.z+RN(-.4,1.4)));const u=eo((l-3.6)/1.6);g.position.set(0,lerp(1.0,CEN.y,u),CEN.z);g.rotation.set(0,u*Math.PI*2+l*.3*u,up?0:lerp(Math.PI+.2,0,u));rim.material.opacity=Math.max(.25,1-(l-1.4)/3);L.intensity=Math.max(5,L.intensity*Math.pow(.3,dt))}
   if(l>5.2&&!capd){capd=true;caption(it,true);if(it.tier)stars=tierStars(g,it.tier,t)}Tr.update(dt);E.update(dt);B.update(dt);stars&&stars.u(t)},
   tap(){return st.T-t0>6.4},skip(){},ready:()=>st.T-t0>6.8,dispose(){root.remove(g,Tr.obj,E.obj,L,rim);stars&&stars.dispose()}}}
 // ---- 15C l'aube dorée (M)
 function s15(it,g){const col=C(RC.M);const sh=shadowable(g);sh(true);g.position.copy(CEN);root.add(g);
  const sun=new THREE.Mesh(new THREE.CircleGeometry(1.9,64),new THREE.MeshBasicMaterial({color:new THREE.Color(1.0,.7,.28),toneMapped:false,fog:false}));sun.position.set(0,-3,-15);root.add(sun);const halo=glow(0xffc070,14,.18);halo.material.fog=false;sun.add(halo);halo.position.z=-.1;
  const rays=[];for(let i=0;i<10;i++){const ry=new THREE.Mesh(new THREE.PlaneGeometry(.5,22),new THREE.MeshBasicMaterial({map:dotTex(),color:new THREE.Color(1.2,.85,.4),transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,opacity:0,toneMapped:false,fog:false}));ry.rotation.z=i/10*Math.PI;sun.add(ry);rays.push(ry)}
  const G=new Parts(500,.06);root.add(G.obj);const L=new THREE.PointLight(col,0,8,1.4);L.position.set(0,1.6,CEN.z+1.4);root.add(L);let turned=false,stars=null;const t0=st.T;sfx('reveal_m');hint('');const fd0=fog?fog.density:0;
  return{u(t,dt){const l=t-t0;if(g.userData.update)g.userData.update(t);const rise=eo((l-.3)/3.2);sun.position.y=lerp(-3,2.6,rise);rays.forEach((ry,i)=>{ry.material.opacity=sm(2,3.5,l)*(.22+.15*Math.sin(t*1.5+i));ry.rotation.z=i/10*Math.PI+t*.05});if(fog)fog.density=lerp(fd0,fd0*.6,rise);
   const ry=l<4.2?Math.PI:Math.PI+eo((l-4.2)/1.2)*Math.PI;g.rotation.y=ry+(l>5.4?(l-5.4)*.4:0);if(l>4.6&&!turned){turned=true;sh(false);L.intensity=16;caption(it,true);if(it.tier)stars=tierStars(g,it.tier,t+.6)}L.intensity=Math.max(turned?6:0,L.intensity*Math.pow(.4,dt));
   if(Math.random()<.9)G.emit(RN(-3,3),RN(.2,3),CEN.z+RN(-2,1),RN(-.05,.05),RN(.1,.3),0,RN(2,4),col,rise*1.6);G.update(dt);stars&&stars.u(t)},
   tap(){return st.T-t0>6.5},ready:()=>st.T-t0>7.4,dispose(){root.remove(g,sun,G.obj,L);if(fog)fog.density=fd0;stars&&stars.dispose()}}}
 // ---- 16F la faille (U)
 function s16(it,g){root.add(g);g.position.set(0,9,CEN.z);const H=7;const rs=new THREE.Shape();rs.moveTo(0,H/2);for(let i=1;i<=10;i++)rs.lineTo((i%2?.35:.12)*(1-Math.abs(i-5)/5.5),H/2-i*H/10);for(let i=9;i>=1;i--)rs.lineTo(-(i%2?.32:.1)*(1-Math.abs(i-5)/5.5),H/2-i*H/10);rs.closePath();
  const rm=new THREE.ShaderMaterial({transparent:true,depthWrite:false,fog:false,uniforms:{u:{value:0}},vertexShader:'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec3 p;uniform float u;vec3 h(float x){return clamp(abs(fract(x+vec3(0.,.33,.67))*6.-3.)-1.,0.,1.);}void main(){vec3 c=h(p.y*.08+u*.1)*1.8+vec3(1.)*.6;gl_FragColor=vec4(c,1.);}'});
  const rift=new THREE.Mesh(new THREE.ShapeGeometry(rs),rm);rift.position.set(0,6,-8);rift.scale.x=0;root.add(rift);const pil=beam(0xffffff,.35,.6,12);pil.position.set(0,6,CEN.z);root.add(pil);
  const A=new Parts(900,.07,THREE.NormalBlending);root.add(A.obj);const W=new THREE.Mesh(new THREE.TorusGeometry(1,.05,6,64),new THREE.MeshBasicMaterial({color:0xffffff,toneMapped:false,transparent:true,opacity:0}));W.rotation.x=-Math.PI/2;W.position.set(0,.1,CEN.z);root.add(W);
  const L=new THREE.PointLight(0xffffff,0,8,1.4);L.position.set(0,1.8,CEN.z+1.2);root.add(L);let land=false,capd=false;const t0=st.T;sfx('reveal_u');hint('');
  return{u(t,dt){const l=t-t0;if(g.userData.update)g.userData.update(t);rm.uniforms.u.value=t;rift.scale.x=eo((l-.6)/2)*(1+Math.sin(t*7)*.04);const ash=l>1.6&&l<8.4;canvas.style.filter=ash?'saturate('+(1-sm(1.6,3,l)*.85)+')':'';
   if(ash)for(let i=0;i<10;i++)A.emit(RN(-6,6),RN(0,.3),CEN.z+RN(-6,3),RN(-.1,.1),RN(.4,1.2),RN(-.1,.1),RN(3,5),C(0x8a8288),1);
   pil.userData.beam.uniforms.o.value=sm(3,4,l)*(land?Math.max(.2,1-(l-8.4)):1)*.8;pil.userData.beam.uniforms.c.value.copy(hueC(t*.2));
   const d=eo((l-3.4)/5);g.position.y=lerp(9,CEN.y,d);g.rotation.y=t*.4;L.intensity=sm(3.4,6,l)*7;L.color.copy(hueC(t*.2));
   if(l>8.4&&!land){land=true;shake=1;canvas.style.filter=''}if(land){const u=l-8.4;W.scale.setScalar(1+u*8);W.material.opacity=Math.max(0,1-u/1.3);W.material.color.copy(hueC(t*.2)).multiplyScalar(2)}
   if(l>9.2&&!capd){capd=true;caption(it,true);ui.cap.querySelector('.rv-s').textContent+=' · Exemplaire unique'}A.update(dt)},
   tap(){return st.T-t0>10},ready:()=>st.T-t0>11,dispose(){canvas.style.filter='';root.remove(g,rift,pil,A.obj,W,L)}}}
 // ---- 18A la pile (matériaux)
 function s18(it,proto){const col=C(RC[it.rar]);const N=Math.min(6,it.qty||1);const pile=[[-.33,0,0],[0,0,0],[.33,0,0],[-.17,.13,0],[.17,.13,0],[0,.26,0]];const ig=[];
  for(let i=0;i<N;i++){const c=proto.clone(true);c.scale.multiplyScalar(.42);c.visible=false;root.add(c);ig.push(c)}const SP=new Parts(400,.06);SP.drag=.7;root.add(SP.obj);const L=new THREE.PointLight(col,0,6,1.4);L.position.set(0,1.4,CEN.z+1.2);root.add(L);
  const t0=st.T;let n=0;sfx('materials');hint('');
  return{u(t,dt){const l=t-t0;ig.forEach((g,i)=>{const s0=.3+i*.22;if(l<s0)return;g.visible=true;const u=clamp((l-s0)/.6),p=pile[i],e=eo(u);g.position.set(p[0]*e,lerp(2.4,1.05+p[1],e),lerp(CEN.z-.2,CEN.z+.2,e));g.rotation.set(0,(1-e)*6+.4,(1-e)*2);
    if(u>=1&&!g.userData.d){g.userData.d=1;n++;L.intensity=12;for(let q=0;q<20;q++)SP.emit(g.position.x,g.position.y,g.position.z,RN(-1,1),RN(0,1.5),RN(-1,1),RN(.3,.6),col,2);
     ui.cap.innerHTML=`<div class="rv-tag" style="--c:#${col.getHexString()}">${RNAME[it.rar]}</div><div class="rv-n">${it.name} <span class="rv-x">×${n===N?it.qty:Math.round(it.qty*n/N)}</span></div><div class="rv-s">${ctx.sub(it)}</div>`;ui.cap.style.opacity=1}});
   L.intensity=Math.max(3,L.intensity*Math.pow(.2,dt));SP.update(dt)},tap(){return st.T-t0>.6+N*.22},ready:()=>st.T-t0>1.4+N*.22,dispose(){ig.forEach(g=>root.remove(g));root.remove(SP.obj,L)}}}
 // ---- 19C la lévitation (œuf)
 function s19(it,e){root.add(e);const bm=beam(0xcfe0ff,.4,.8,8);bm.position.set(0,4,CEN.z);root.add(bm);const runes=[...Array(6)].map((_,i)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(.2,.2),new THREE.MeshBasicMaterial({map:runeTex(i),transparent:true,color:new THREE.Color(1.2,1.6,2.2),toneMapped:false,depthWrite:false,opacity:0}));root.add(m);return m});
  const L=new THREE.PointLight(0xbfd8ff,0,5,1.4);L.position.set(0,1.6,CEN.z+1);root.add(L);const t0=st.T;sfx('egg');hint('');let capd=false;const s0=e.scale.x;
  return{u(t,dt){const l=t-t0;bm.userData.beam.uniforms.o.value=sm(.2,1,l)*.25;const u=eo((l-.4)/2.4);e.position.set(0,lerp(.4,CEN.y,u)+Math.sin(t*1.5)*.04,CEN.z);e.rotation.y=t*.4;
   runes.forEach((m,i)=>{const a=t*1.2+i/6*6.283;m.position.set(Math.cos(a)*.7,e.position.y+Math.sin(t*2+i)*.15,CEN.z+Math.sin(a)*.7);m.lookAt(0,m.position.y,CEN.z+10);m.material.opacity=sm(1.4+i*.15,2+i*.15,l)});
   const b=beat(l-3);e.scale.setScalar(s0*(1+b*.05));L.intensity=4+b*8;if(l>3&&!capd){capd=true;caption(it,true);ui.cap.querySelector('.rv-s').textContent='Éclosion dans 12 à 72 h, à la couveuse'}},
   tap(){return st.T-t0>2.4},ready:()=>st.T-t0>3.6,dispose(){root.remove(e,bm,L);runes.forEach(m=>root.remove(m))}}}
 // ---- 20C la clé enchaînée
 function s20(L0){const ci=Math.min(5,['E','D','C','B','A','S','NAT','CNT','MDE'].indexOf(L0));const colH=[RC.E,RC.D,RC.C,RC.B,RC.A,RC.S][ci]||RC.M;const col=C(colH);const k=makeKey(colH);k.scale.setScalar(1.6);k.position.copy(CEN);root.add(k);
  const cm=new THREE.MeshStandardMaterial({color:0x3a3a40,metalness:.95,roughness:.5});const chains=[];[[.6,.4],[-.6,.4],[.7,-.3],[-.7,-.3]].forEach(([dx,dy])=>{const g=new THREE.Group();for(let i=0;i<7;i++){const l=new THREE.Mesh(new THREE.TorusGeometry(.06,.018,6,10),cm);l.position.set(dx*i/6*2.2,dy*i/6*2.2,0);l.rotation.y=i%2?Math.PI/2:0;l.rotation.z=Math.atan2(dy,dx);g.add(l)}g.position.copy(CEN);root.add(g);chains.push(g)});
  const SP=new Parts(300,.06);SP.grav=4;root.add(SP.obj);const L=new THREE.PointLight(col,0,6,1.4);L.position.set(0,1.5,CEN.z+1);root.add(L);const sn=[1.4,1.9,2.4,2.8];const done=[0,0,0,0];const t0=st.T;sfx('key_sup');hint('');let capd=false;
  return{u(t,dt){const l=t-t0;k.rotation.z=Math.sin(t*20)*.03*(l<2.8?sm(.6,1.4,l):0);chains.forEach((g,i)=>{if(l>sn[i]&&!done[i]){done[i]=1;shake=.3;g.visible=false;for(let q=0;q<40;q++)SP.emit(CEN.x+g.children[1].position.x,CEN.y+g.children[1].position.y,CEN.z,RN(-1.5,1.5),RN(0,2),RN(-1,1),RN(.3,.7),C(0xffd0a0),2.5)}});
   if(l>2.8){const u=eo((l-2.8)/1.2);k.position.y=CEN.y+u*.25;k.rotation.y=u*Math.PI*2+(l-4)*.5*(l>4?1:0);k.userData.m.emissiveIntensity=u*1.4;L.intensity=u*16;if(!capd){capd=true;ui.cap.innerHTML=`<div class="rv-tag" style="--c:#${col.getHexString()}">Clé supérieure</div><div class="rv-n">Clé de rang ${L0}</div><div class="rv-s">Elle ouvre un portail ${L0}</div>`;ui.cap.style.opacity=1}}SP.update(dt)},
   tap(){return st.T-t0>3.4},ready:()=>st.T-t0>4.2,dispose(){root.remove(k,SP.obj,L);chains.forEach(g=>root.remove(g))}}}
 // ---- enchaînement
 const models=queue.map(q=>q.it?revealModel(q.it).catch(e=>{console.warn(e);return new THREE.Group()}):null);
 // le joueur peut choisir de regrouper les objets ordinaires restants en un seul lot (les objets marquants gardent leur révélation)
 function collapse(){if(done)return false;const rest=queue.slice(idx+1);const mi=rest.filter(q=>q.it&&!notable(q.it));if(!mi.length)return false;const keep=rest.filter(q=>!(q.it&&!notable(q.it)));const lot={lot:mi.map(q=>q.it)};const lm=Promise.all(mi.map(q=>models[queue.indexOf(q)]));
  const before=queue.slice(0,idx+1),mb=models.slice(0,idx+1),mk=keep.map(q=>models[queue.indexOf(q)]);queue.length=0;queue.push(...before,lot,...keep);models.length=0;models.push(...mb,lm,...mk);total=queue.length;count();
  if(step&&step.ready&&!step.ready()&&idx>=0){}next();return true}
 // ---- le lot : les objets ordinaires apparaissent ensemble, en grille, une touche suffit
 function s21(list,gs){const N=list.length;const cols=N<=4?2:3;const rows=Math.ceil(N/cols);const dx=cols===2?.62:.56,dy=.62;const SP=new Parts(500,.06);SP.drag=.7;root.add(SP.obj);const L=new THREE.PointLight(0xfff0d0,0,7,1.4);L.position.set(0,1.6,CEN.z+1.4);root.add(L);
  gs.forEach((g,i)=>{const r=Math.floor(i/cols),c=i%cols,inRow=Math.min(cols,N-r*cols);g.userData.home=new THREE.Vector3((c-(inRow-1)/2)*dx,CEN.y+((rows-1)/2-r)*dy+.5,CEN.z);g.scale.multiplyScalar(cols===2?.42:.36);g.visible=false;root.add(g)});
  const t0=st.T;sfx('materials');hint('');const D=.22;
  ui.cap.innerHTML=`<div class="rv-tag" style="--c:#c9c2b4">Le reste du butin</div><div class="rv-lot">${(()=>{const m=new Map();list.forEach(it=>{const k=it.kind==='mat'?'m'+it.rar+it.name:'i'+(it.id||Math.random());const o=m.get(k);if(o)o.q+=it.qty||1;else m.set(k,{it,q:it.qty||1})});return[...m.values()].map(({it,q})=>`<span style="--c:#${C(RC[it.rar]).getHexString()}"><b>${it.rar}</b>${it.kind==='mat'?it.name+' ×'+q:it.name}</span>`).join('')})()}</div>`;
  return{u(t,dt){const l=t-t0;gs.forEach((g,i)=>{const s0=.25+i*D;if(l<s0)return;if(!g.visible){g.visible=true;L.intensity=8;const h=g.userData.home;for(let q=0;q<26;q++)SP.emit(h.x,h.y,h.z,RN(-1,1),RN(-.4,1.4),RN(-1,1),RN(.3,.7),C(RC[list[i].rar]),2)}const u=eo(clamp((l-s0)/.45)),h=g.userData.home;g.position.set(h.x,lerp(h.y+.9,h.y,u),h.z);g.rotation.y=(1-u)*5+t*.5;if(g.userData.update)g.userData.update(t)});
   if(l>.25+N*D+.2)ui.cap.style.opacity=1;L.intensity=Math.max(2,L.intensity*Math.pow(.2,dt));SP.update(dt)},
   tap(){return st.T-t0>.4+N*D},ready:()=>st.T-t0>.6+N*D,dispose(){gs.forEach(g=>root.remove(g));root.remove(SP.obj,L)}}}
 async function next(){if(step){step.dispose()}idx++;caption(null,false);if(idx>=total){done=true;hint('');count();return}count();const q=queue[idx];step={u(){},tap(){return false},ready:()=>false,dispose(){}};
  if(q.key){step=s20(q.key);return}if(q.lot){step=s21(q.lot,await models[idx]);return}const it=q.it;const g=await models[idx];
  if(it.kind==='mat')step=s18(it,g);else if(it.kind==='oeuf')step=s19(it,g);else if(it.rar==='U')step=s16(it,g);else if(it.rar==='M')step=s15(it,g);else if(it.rar==='S'&&(it.kind==='arme'||it.kind==='armure'))step=s14(it,g);else step=s13(it,g)}
 setCam([0,1.8,4.9],[0,1.45,CEN.z]);next();
 return{get done(){return done},get shake(){const s=shake;shake=0;return s},
  update(T,dt){st.T=T;if(Math.random()<.5)amb.emit(RN(-3,3),.15,RN(-1.5,3),RN(-.1,.1),0,RN(-.1,.1),RN(3,5),C(ctx.topCol),.07);amb.update(dt);if(step){step.u(T,dt);if(step.ready()&&!done&&ui.hint.textContent==='')hint(idx<total-1?'Touche pour continuer':'Touche pour voir ton butin')}},
  tap(){if(done)return true;if(!step)return false;const ok=step.tap();if(ok&&step.ready())next();return false},
  collapse,get minorLeft(){return queue.slice(idx+1).filter(q=>q.it&&!notable(q.it)).length},
  skipAll(){if(step)step.dispose();canvas.style.filter='';done=true}}}
