// Heroes · générateur d'armes 3D (lot 1)
import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
const V=(x,y,z)=>new THREE.Vector3(x,y,z);
let SEED=1;const rnd=()=>{SEED=(SEED*16807)%2147483647;return (SEED-1)/2147483646};const R=(a,b)=>a+rnd()*(b-a);
export const STYLES={
 Elfique:{metal:0xd9e2ea,accent:0xd8c48a,glow:0x8fd4ff,wood:0xcdbf9e,leather:0x4a5a6a,guard:'leaf',blade:{w:.82,curve:.06,serr:0,tip:.22},pommel:'drop'},
 Nain:{metal:0x9a9a98,accent:0xc8913a,glow:0xff9a3a,wood:0x4a2e1a,leather:0x5a3418,guard:'block',blade:{w:1.28,curve:0,serr:0,tip:.1},pommel:'block'},
 Démoniaque:{metal:0x3a3236,accent:0x8a1a1a,glow:0xff3a1a,wood:0x1e1416,leather:0x2a0e10,guard:'horn',blade:{w:1.05,curve:.02,serr:.05,tip:.16},pommel:'skull'},
 Céleste:{metal:0xf2efe6,accent:0xe8c35a,glow:0xfff2b0,wood:0xe8e0cc,leather:0xf0e8d8,guard:'wing',blade:{w:.95,curve:0,serr:0,tip:.2},pommel:'halo'},
 Draconique:{metal:0x55625a,accent:0xb8402a,glow:0xff6a2a,wood:0x3a2a1a,leather:0x3a1a10,guard:'fang',blade:{w:1.1,curve:.04,serr:.035,tip:.18},pommel:'claw'},
 Sylvestre:{metal:0x8a9a7a,accent:0x6a8a3a,glow:0x8aff6a,wood:0x5a3a1e,leather:0x3a4a22,guard:'vine',blade:{w:.9,curve:.05,serr:0,tip:.24},pommel:'acorn'},
 Runique:{metal:0x7a8088,accent:0x3a4a5a,glow:0x5ae0ff,wood:0x3a3530,leather:0x2a2a30,guard:'rune',blade:{w:1.12,curve:0,serr:0,tip:.12},pommel:'stone'},
 Spectral:{metal:0x9fd8d0,accent:0x4a6a72,glow:0x7affe0,wood:0x2a3a3c,leather:0x1a2628,guard:'ghost',blade:{w:.92,curve:.03,serr:0,tip:.2},pommel:'wisp',ghost:true},
};
export const RAR=['E','D','C','B','A','S','M','U'];
export const RCOL={E:0x9ba1a9,D:0x3fbf6a,C:0x4f8dff,B:0xa974ff,A:0xff8a2b,S:0xff3b2e,M:0xffc840,U:0xff6ad5};
export const TYPES=[
 ['dague','Dague','1h'],['epee_courte','Épée courte','1h'],['epee_longue','Épée longue','1h'],['sabre','Sabre','1h'],['rapiere','Rapière','1h'],['hache','Hache','1h'],['masse','Masse','1h'],['fleau','Fléau','1h'],['faucille','Faucille','1h'],['fouet','Fouet','1h'],['baguette','Baguette','1h'],['bouclier','Bouclier','shield'],
 ['espadon','Espadon','2h'],['katana','Katana','2h'],['grande_hache','Grande hache','2h'],['marteau','Marteau de guerre','2h'],['lance','Lance','2h'],['hallebarde','Hallebarde','2h'],['faux','Faux','2h'],['baton','Bâton de mage','staff'],['arc','Arc long','bow'],['arbalete','Arbalète','xbow']];
// ---------- textures ----------
const texCache={};
function runeTex(seed){const k='r'+seed;if(texCache[k])return texCache[k];const c=document.createElement('canvas');c.width=64;c.height=512;const g=c.getContext('2d');g.fillStyle='#000';g.fillRect(0,0,64,512);g.strokeStyle='#fff';g.lineWidth=4;g.lineCap='round';SEED=seed*97+3;
 for(let y=30;y<490;y+=44){g.beginPath();const n=2+Math.floor(rnd()*3);let x=32,yy=y;g.moveTo(32,y);for(let i=0;i<n;i++){x=12+rnd()*40;yy=y+rnd()*34;g.lineTo(x,yy)}g.stroke();if(rnd()>.5){g.beginPath();g.arc(32,y+17,5,0,6.3);g.stroke()}}
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return texCache[k]=t}
function scaleTex(){if(texCache.sc)return texCache.sc;const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');g.fillStyle='#888';g.fillRect(0,0,256,256);for(let y=0;y<10;y++)for(let x=0;x<10;x++){const cx=x*28+(y%2)*14,cy=y*26;const gr=g.createRadialGradient(cx,cy-6,2,cx,cy,16);gr.addColorStop(0,'#fff');gr.addColorStop(1,'#333');g.fillStyle=gr;g.beginPath();g.arc(cx,cy,15,0,Math.PI);g.fill()}const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;return texCache.sc=t}
function damasTex(k){const key='dm'+k;if(texCache[key])return texCache[key];const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');g.fillStyle='#777';g.fillRect(0,0,256,256);for(let i=0;i<46;i++){g.strokeStyle=i%2?'rgba(255,255,255,.55)':'rgba(0,0,0,.6)';g.lineWidth=2+((i*7+k)%4);g.beginPath();for(let x=0;x<=256;x+=4){const y=i*6+Math.sin(x*.05+i*.7+k)*9+Math.sin(x*.13+k*2)*4;x?g.lineTo(x,y):g.moveTo(x,y)}g.stroke()}const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.colorSpace=THREE.SRGBColorSpace;return texCache[key]=t}
function crackTex(k){const key='ck'+k;if(texCache[key])return texCache[key];const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');g.fillStyle='#000';g.fillRect(0,0,256,256);let s=k*97+13;const r=()=>{s=(s*16807)%2147483647;return s/2147483647};g.strokeStyle='#fff';g.lineCap='round';for(let n=0;n<9;n++){let x=r()*256,y=r()*256;g.lineWidth=1.5+r()*2;g.beginPath();g.moveTo(x,y);for(let i=0;i<14;i++){x+=(r()-.5)*40;y+=(r()-.3)*30;g.lineTo(x,y)}g.stroke()}const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;return texCache[key]=t}
function grainTex(){if(texCache.gr)return texCache.gr;const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');const im=g.createImageData(256,256);for(let i=0;i<im.data.length;i+=4){const v=200+Math.random()*55|0;im.data[i]=im.data[i+1]=im.data[i+2]=v;im.data[i+3]=255}g.putImageData(im,0,0);g.globalAlpha=.25;g.strokeStyle='#555';for(let i=0;i<60;i++){g.beginPath();const y=Math.random()*256;g.moveTo(0,y);g.bezierCurveTo(80,y+8,170,y-8,256,y+Math.random()*10);g.stroke()}const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;return texCache.gr=t}
function grimeTex(){if(texCache.gm)return texCache.gm;const c=document.createElement('canvas');c.width=c.height=512;const g=c.getContext('2d');g.fillStyle='#cfcfcf';g.fillRect(0,0,512,512);
 for(let i=0;i<70;i++){const x=Math.random()*512,y=Math.random()*512,r=20+Math.random()*90;const gr=g.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,`rgba(${40+Math.random()*30|0},${24+Math.random()*12|0},${18},${.1+Math.random()*.16})`);gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.fillRect(x-r,y-r,2*r,2*r)}
 g.strokeStyle='rgba(255,255,255,.35)';g.lineWidth=1;for(let i=0;i<260;i++){g.beginPath();const x=Math.random()*512,y=Math.random()*512;g.moveTo(x,y);g.lineTo(x+(Math.random()-.5)*60,y+(Math.random()-.5)*14);g.stroke()}
 g.strokeStyle='rgba(20,10,8,.5)';for(let i=0;i<120;i++){g.beginPath();const x=Math.random()*512,y=Math.random()*512;g.moveTo(x,y);g.lineTo(x+(Math.random()-.5)*30,y+(Math.random()-.5)*30);g.stroke()}
 const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.colorSpace=THREE.SRGBColorSpace;return texCache.gm=t}
// ---------- matériaux selon rareté ----------
function mats(st,r){const S=STYLES[st];const ri=RAR.indexOf(r);const C=c=>new THREE.Color(c);
 let metalCol=C(S.metal).lerp(C(0x3e3c40),.55);let rough=[.7,.6,.5,.45,.4,.36,.32,.3][ri];
 if(ri===0)metalCol.lerp(C(0x7a7c80),.6);if(ri===1)metalCol.lerp(C(0xb8bec6),.4);if(ri===3)metalCol.multiplyScalar(.7);
 const exotic={Démoniaque:0x2c2326,Draconique:0xb8ae96,Céleste:0xcfc8b8,Elfique:0x9aa6b0,Nain:0x4a3e32,Sylvestre:0x4a3420,Runique:0x464c54,Spectral:0x8fb8b2};
 if(ri>=5)metalCol=C(exotic[st]).lerp(C(0x18141a),.35);
 let FIN=null;if(ri===6){const L=[{n:'obsidienne',c:0x0b0a0f,r:.12,mt:.6,cc:1,tx:'cr',a:0xb8bcc8},{n:'os',c:0xcfc2a4,r:.6,mt:.05,tx:'cr',a:0x2a2024},{n:'acier bleui',c:0x1a2a4a,r:.22,mt:1,tx:'dm',a:0xc8a050},{n:'or noir',c:0x3a2810,r:.28,mt:1,tx:'dm',a:0x0e0c0c},{n:'laque sang',c:0x4a080c,r:.18,mt:.4,cc:1,tx:'cr',a:0xd0c8b8},{n:'argent lunaire',c:0xaab0bc,r:.18,mt:1,tx:'dm',a:0x1a1418},{n:'bronze verdi',c:0x2e4a3e,r:.45,mt:.8,tx:'gm',a:0xb08a48},{n:'fer brûlé',c:0x3a2218,r:.55,mt:.9,tx:'gm',a:0x0c0a0a},{n:'écailles',c:0x24301c,r:.35,mt:.7,tx:'sc',a:0xc8b890},{n:'nacre noire',c:0x2a2630,r:.1,mt:.3,cc:1,ir:1,tx:'dm',a:0xe0d8d0}];
  FIN=L[(Math.floor(rnd()*L.length)+Object.keys(STYLES).indexOf(st)*3)%L.length];metalCol=C(FIN.c);rough=FIN.r}
 const blade=new THREE.MeshPhysicalMaterial({map:grimeTex(),roughnessMap:grainTex(),color:metalCol,metalness:st==='Sylvestre'&&ri>=5||st==='Draconique'&&ri>=5?.2:.95,roughness:rough,clearcoat:0,clearcoatRoughness:.3,envMapIntensity:1});
 if(!FIN&&ri>=2&&ri<=5){const f=rnd();if(f<.3){const k=Math.floor(rnd()*9);blade.map=damasTex(k);blade.bumpMap=damasTex(k);blade.bumpScale=.025}else if(f<.45){blade.map=null;blade.roughness=Math.max(.15,rough-.2)}}
 let FURY=null;if(ri===5){const SC={Démoniaque:0xff1a08,Draconique:0xff6a00,Nain:0xffb020,Céleste:0xffe070,Elfique:0x8a5aff,Sylvestre:0x6aff2a,Runique:0x2a9aff,Spectral:0x2affd0};const ks=Object.keys(SC);FURY=rnd()<.7?SC[st]:SC[ks[Math.floor(rnd()*ks.length)]];const k=Math.floor(rnd()*9);blade.emissiveMap=crackTex(k);blade.emissive=C(FURY);blade.emissiveIntensity=1.6;blade.map=grimeTex();blade.roughness=.35}
 if(FIN){const k=Math.floor(rnd()*9);blade.metalness=FIN.mt;blade.clearcoat=FIN.cc||0;if(FIN.ir){blade.iridescence=1;blade.iridescenceIOR=1.8}if(FIN.tx==='dm'){blade.map=damasTex(k);blade.bumpMap=damasTex(k);blade.bumpScale=.03}else if(FIN.tx==='sc'){blade.map=scaleTex();blade.bumpMap=scaleTex();blade.bumpScale=.06}else if(FIN.tx==='cr'){blade.emissiveMap=crackTex(k);blade.emissive=C(0xffffff);blade.emissiveIntensity=1.3}}
 if(S.ghost){blade.transparent=true;blade.opacity=ri>=4?.62:.85;blade.emissive=C(S.glow);blade.emissiveIntensity=ri>=4?.25:.08}
 if(ri<=1){blade.roughnessMap=grainTex();blade.bumpMap=grainTex();blade.bumpScale=.05}
 const ACP=[0xb8923c,0x9aa0a8,0x7a4a2a,0x1a1618,0xcfc2a4,0x6a1414,0x34463a,0x3a3048];const accentCol=FIN?C(FIN.a):ri<=1?C(0x4a3e34):(rnd()<.6?C(ACP[Math.floor(rnd()*ACP.length)]).lerp(C(S.accent),.25):C(S.accent).lerp(C(0x2a2224),.35));const accent=new THREE.MeshStandardMaterial({map:grimeTex(),color:accentCol,metalness:ri>=2?.85:.4,roughness:ri>=2?.42:.65});
 const wood=new THREE.MeshStandardMaterial({color:C(S.wood).multiplyScalar(ri<=1?.8:1),roughness:.75,map:grainTex()});
 const leather=new THREE.MeshStandardMaterial({color:rnd()<.5?C(S.leather):C([0x2a1a10,0x4a0e10,0x1a1a20,0x5a4630,0x1e2a3a,0xd8d0c0][Math.floor(rnd()*6)]),roughness:.85});
 const glow=new THREE.MeshBasicMaterial({color:C(S.glow).multiplyScalar(ri>=6?2.2:ri>=4?1.6:1.1),toneMapped:false,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false});
 const gem=new THREE.MeshPhysicalMaterial({color:ri===5?C(FURY):C(S.glow),emissive:ri===5?C(FURY):C(S.glow),emissiveIntensity:ri===5?2:ri>=4?1.2:.5,roughness:.05,metalness:0,clearcoat:1,transmission:0,transparent:true,opacity:.95});
 const dark=new THREE.MeshStandardMaterial({color:0x15131a,metalness:.6,roughness:.5});
 return {blade,accent,wood,leather,glow,gem,dark,ri,S,st,r}}
// ---------- primitives ----------
function bend(geo,L,curve){const p=geo.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i);const u=y/L;p.setX(i,p.getX(i)+curve*L*u*u)}p.needsUpdate=true;geo.computeVertexNormals();return geo}
function bladeShape(L,w,tip,serr,shape='std',variant='straight'){const s=new THREE.Shape();const n=30;const R_=[],L_=[];
 for(let i=0;i<=n;i++){const u=i/n;const y=u*L*(1-tip);let base=(shape==='leaf'?(.75+Math.sin(u*Math.PI)*.45):(1-u*.06));let hr=w/2*base,hl=w/2*base;
  if(variant==='flared'){const f=1+Math.pow(u,2.2)*.55;hr*=f;hl*=f}
  if(variant==='cleaver'){hr*=1+u*.7;hl*=.85}
  if(variant==='falchion'){hr*=1+Math.sin(u*Math.PI*.9)*.6}
  if(variant==='flamberge'){const wv=Math.sin(u*Math.PI*9)*w*.09;hr+=wv;hl-=wv}
  if(variant==='sawback'&&i%2&&u>.12&&u<.8)hl+=w*.14;
  if(variant==='hooked'&&u>.68&&u<.78)hl+=w*.32*(1-Math.abs(u-.73)/.05);
  if(variant==='ricasso'&&u<.16){hr*=.72;hl*=.72;if(i===4){hr*=1.4;hl*=1.4}}
  if(variant==='tanto'&&u>.85){hr*=1.0;hl*=.5}
  if(variant==='slab'){hr=w/2*(1.05-u*.04);hl=hr}
  if(variant==='kris'){const wv=Math.sin(u*Math.PI*5)*w*.16;hr=w/2*(1-u*.35)+wv;hl=w/2*(1-u*.35)-wv}
  if(variant==='notched'&&u>.1&&u<.2)hl-=w*.28;
  if(variant==='forked'&&u>.82){hr*=1.1;hl*=1.1}
  if(serr&&i%2&&i<n)hr+=serr;
  if(i>1&&i<n&&rnd()<.2)hr-=w*R(.025,.08);if(i>1&&i<n&&rnd()<.14)hl-=w*R(.02,.06);
  R_.push([hr,y]);L_.push([hl,y])}
 let tipX=0,tipY=L;if(variant==='slab'){tipY=L*(1-tip)+L*.035;tipX=-w*.18}if(variant==='broken'){tipY=L*(1-tip)+L*.02;tipX=w*.15}if(variant==='cleaver'){tipY=L*(1-tip*.3);tipX=w*.25}if(variant==='tanto'){tipX=w*.3}
 s.moveTo(-L_[0][0],0);for(const[x,y]of L_)s.lineTo(-x,y);s.lineTo(tipX,tipY);for(let i=R_.length-1;i>=0;i--)s.lineTo(R_[i][0],R_[i][1]);s.lineTo(-L_[0][0],0);
 return s}
function forkCut(s,L,w,tip){const p=new THREE.Path();const y0=L*(1-tip)-L*.12;p.moveTo(-w*.06,y0);p.lineTo(0,y0-L*.06);p.lineTo(w*.06,y0);p.lineTo(w*.02,L*(1-tip)+L*.02);p.lineTo(-w*.02,L*(1-tip)+L*.02);p.closePath();s.holes.push(p)}
function bladeHoles(s,L,w,n){for(let i=0;i<n;i++){const y=L*(.2+i*.12),r=w*.1;const p=new THREE.Path();p.absarc(0,y,r,0,Math.PI*2,true);s.holes.push(p)}}
function extrude(shape,depth,bev=.012){const g=new THREE.ExtrudeGeometry(shape,{depth,bevelEnabled:true,bevelThickness:bev,bevelSize:bev*1.4,bevelSegments:2,curveSegments:10});g.translate(0,0,-depth/2);return g}
function taperTube(pts,r0,r1,seg=24,rad=8){const path=new THREE.CatmullRomCurve3(pts);const g=new THREE.TubeGeometry(path,seg,1,rad,false);const p=g.attributes.position;for(let i=0;i<=seg;i++){const c=path.getPointAt(i/seg);const r=r0+(r1-r0)*(i/seg);for(let j=0;j<=rad;j++){const k=i*(rad+1)+j;const v=V(p.getX(k),p.getY(k),p.getZ(k)).sub(c).multiplyScalar(r).add(c);p.setXYZ(k,v.x,v.y,v.z)}}g.computeVertexNormals();return g}
const M=(g,m)=>{const o=new THREE.Mesh(g,m);o.castShadow=true;return o};
function runeStrip(m,L,w,y0,seed,z){const mat=m.glow.clone();mat.map=runeTex(seed);mat.opacity=m.ri>=4?1:.55;const g=new THREE.Group();for(const s of[1,-1]){const p=new THREE.Mesh(new THREE.PlaneGeometry(w,L),mat);p.position.set(0,y0+L/2,s*z);if(s<0)p.rotation.y=Math.PI;g.add(p)}g.userData.rune=mat;return g}
// ---------- poignée ----------
function grip(m,len,r=.045){r*=1.25;const g=new THREE.Group();const core=M(new THREE.CylinderGeometry(r,r*1.05,len,12),m.ri>=1?m.leather:m.wood);core.position.y=-len/2;g.add(core);
 if(m.ri>=1&&rnd()<.4){const n=Math.round(len*14);for(let i=0;i<n;i++){const b=M(new THREE.TorusGeometry(r*1.05,r*.22,5,12),m.leather);b.rotation.x=Math.PI/2;b.position.y=-(i+.5)*len/n;g.add(b)}}else if(m.ri>=1){const turns=Math.round(len*10);const pts=[];for(let i=0;i<=turns*12;i++){const u=i/(turns*12);const a=u*turns*6.283;pts.push(V(Math.cos(a)*r*1.06,-u*len,Math.sin(a)*r*1.06))}g.add(M(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),turns*12,r*.28,5),m.leather))}
 if(m.ri>=2){for(const y of[-.02,-len+.02]){const b=M(new THREE.CylinderGeometry(r*1.25,r*1.25,.035,14),m.accent);b.position.y=y;g.add(b)}}
 return g}
const PK=['block','drop','skull','halo','claw','stone','ring','spike','disc'];
function pommel(m,y,scale=1){const S=m.S,g=new THREE.Group();g.position.y=y;let o;const k=rnd()<.35?S.pommel:PK[Math.floor(rnd()*PK.length)];
 if(m.ri>0&&k==='ring'){o=M(new THREE.TorusGeometry(.07*scale,.02*scale,8,20),m.accent);o.position.y=-.06*scale;g.add(o);return g}
 if(m.ri>0&&k==='spike'){o=M(new THREE.ConeGeometry(.05*scale,.22*scale,6),m.blade);o.rotation.x=Math.PI;o.position.y=-.1*scale;g.add(o);const c=M(new THREE.CylinderGeometry(.06*scale,.05*scale,.05,8),m.accent);g.add(c);return g}
 if(m.ri>0&&k==='disc'){o=M(new THREE.CylinderGeometry(.09*scale,.09*scale,.05*scale,16),m.accent);o.rotation.x=Math.PI/2;o.position.y=-.06*scale;g.add(o);return g}
 if(m.ri===0){o=M(new THREE.SphereGeometry(.07*scale,10,8),m.blade);g.add(o);return g}
 if(k==='block'){o=M(new THREE.BoxGeometry(.14*scale,.12*scale,.14*scale),m.accent);o.rotation.y=Math.PI/4}
 else if(k==='drop'){o=M(new THREE.LatheGeometry([V(0,0,0),V(.05,-.03,0),V(.06,-.09,0),V(.03,-.17,0),V(0,-.21,0)].map(p=>new THREE.Vector2(p.x*scale,p.y*scale)),16),m.accent)}
 else if(k==='skull'){o=M(new THREE.SphereGeometry(.08*scale,12,10),m.blade);o.scale.set(1,1.15,1);if(m.ri>=2){for(const s of[-1,1]){const h=M(taperTube([V(0,0,0),V(s*.08,.03,0),V(s*.14,.1,0)],.03,.004,10,6),m.accent);h.position.y=.02;o.add(h)}}}
 else if(k==='halo'){o=M(new THREE.TorusGeometry(.08*scale,.016*scale,8,28),m.accent);o.position.y=-.1*scale;const c=M(new THREE.OctahedronGeometry(.05*scale),m.gem);c.position.y=-.1*scale;g.add(c)}
 else if(k==='claw'){o=new THREE.Group();for(let i=0;i<3;i++){const a=i/3*6.283;const c=M(taperTube([V(0,0,0),V(Math.cos(a)*.06,-.05,Math.sin(a)*.06),V(Math.cos(a)*.04,-.13,Math.sin(a)*.04)],.025,.004,10,6),m.accent);o.add(c)}const gm=M(new THREE.SphereGeometry(.05*scale,12,10),m.gem);gm.position.y=-.07;o.add(gm)}
 else if(k==='acorn'){o=M(new THREE.SphereGeometry(.07*scale,12,10),m.wood);o.scale.y=1.3;const cap=M(new THREE.SphereGeometry(.075*scale,12,6,0,6.3,0,1.4),m.accent);cap.position.y=.02;o.add(cap)}
 else if(k==='stone'){o=M(new THREE.DodecahedronGeometry(.08*scale),m.dark);}
 else if(k==='wisp'){o=M(new THREE.SphereGeometry(.06*scale,12,10),m.gem)}
 g.add(o);if(m.ri>=3&&k!=='halo'&&k!=='wisp'&&k!=='claw'){const gm=M(new THREE.OctahedronGeometry(.035*scale),m.gem);gm.position.set(0,-.06*scale,.05*scale);g.add(gm)}
 return g}
// ---------- garde ----------
const GK=['block','leaf','horn','wing','fang','rune','cross','disc','swept','crescent','spiked','basket','skullg'];
function guard(m,w=.42){w*=1.15*R(.8,1.3);const S=m.S,g=new THREE.Group(),k=m.ri===0?(rnd()<.5?'plain':'cross'):(rnd()<.35?S.guard:GK[Math.floor(rnd()*GK.length)]);g.userData.k=k;
 if(k==='cross'){const b=M(new THREE.BoxGeometry(w*1.15,.06,.07),m.blade);g.add(b);for(const s2 of[-1,1]){g.add(M(taperTube([V(s2*w*.55,0,0),V(s2*w*.65,-.05,0),V(s2*w*.68,-.14,0)],.035,.012,10,6),m.blade))}}
 else if(k==='disc'){const d=M(new THREE.CylinderGeometry(w*.38,w*.38,.05,m.ri>=2?8:28),m.accent);g.add(d);if(m.ri>=2)for(let i=0;i<8;i++){const a=i/8*6.283;const h=M(new THREE.CylinderGeometry(.025,.025,.06,8),m.dark);h.position.set(Math.cos(a)*w*.26,0,Math.sin(a)*w*.26);g.add(h)}}
 else if(k==='swept'){for(const s2 of[-1,1]){g.add(M(taperTube([V(0,0,0),V(s2*w*.3,.0,0),V(s2*w*.5,s2*.12,0),V(s2*w*.4,s2*.24,0),V(s2*w*.28,s2*.2,0)],.03,.012,24,6),m.accent))}g.add(M(new THREE.SphereGeometry(.05,10,8),m.blade))}
 else if(k==='crescent'){const sh=new THREE.Shape();sh.absarc(0,-.06,w*.5,.15,Math.PI-.15,false);sh.absarc(0,-.02,w*.42,Math.PI-.25,.25,true);g.add(M(extrude(sh,.05,.01),m.accent))}
 else if(k==='spiked'){g.add(M(new THREE.BoxGeometry(w,.08,.1),m.dark));for(let i=0;i<7;i++){const sp=M(new THREE.ConeGeometry(.02,R(.08,.18),5),m.blade);sp.position.set(-w/2+i*w/6,.06,0);g.add(sp)}for(const s2 of[-1,1]){const sp=M(new THREE.ConeGeometry(.03,.2,6),m.blade);sp.position.x=s2*(w/2+.08);sp.rotation.z=-s2*Math.PI/2;g.add(sp)}}
 else if(k==='basket'){g.add(M(new THREE.BoxGeometry(w*.7,.05,.08),m.accent));for(let i=0;i<4;i++){const a=(i/3-.5)*1.6;g.add(M(taperTube([V(0,0,0),V(Math.sin(a)*w*.3,-.1,.12+Math.cos(a)*.05),V(Math.sin(a)*w*.25,-.3,.12),V(0,-.4,.02)],.012,.012,20,5),m.accent))}}
 else if(k==='skullg'){const sk=skull(m,.08);sk.position.z=.03;g.add(sk);for(const s2 of[-1,1]){g.add(M(taperTube([V(s2*.06,.04,0),V(s2*w*.4,.08,0),V(s2*w*.55,.22,0)],.035,.004,14,6),m.accent))}}

 if(k==='plain'){g.add(M(new THREE.BoxGeometry(w*.8,.05,.07),m.blade))}
 else if(k==='block'){const b=M(new THREE.BoxGeometry(w,.11,.16),m.accent);g.add(b);if(m.ri>=2)for(const s of[-1,1]){const c=M(new THREE.BoxGeometry(.08,.16,.18),m.blade);c.position.x=s*w/2;g.add(c);for(const z of[-1,1]){const rv=M(new THREE.SphereGeometry(.018,8,6),m.accent);rv.position.set(s*w/2,0,z*.09);g.add(rv)}}}
 else if(k==='leaf'){for(const s of[-1,1]){const sh=new THREE.Shape();sh.moveTo(0,0);sh.quadraticCurveTo(w*.3,.08,w*.55,.16);sh.quadraticCurveTo(w*.3,-.02,0,-.03);const gg=extrude(sh,.03,.008);const o=M(gg,m.accent);o.scale.x=s;g.add(o)}const c=M(new THREE.SphereGeometry(.05,12,10),m.ri>=3?m.gem:m.accent);g.add(c)}
 else if(k==='horn'){for(const s of[-1,1]){g.add(M(taperTube([V(0,0,0),V(s*w*.3,.02,0),V(s*w*.5,.12,0),V(s*w*.52,.26,0)],.05,.006,18,8),m.accent))}g.add(M(new THREE.SphereGeometry(.07,12,10),m.blade))}
 else if(k==='wing'){for(const s of[-1,1])for(let i=0;i<(m.ri>=3?5:3);i++){const sh=new THREE.Shape();sh.moveTo(0,0);sh.quadraticCurveTo(.06,.03,.2+i*.02,.015);sh.quadraticCurveTo(.06,-.02,0,0);const o=M(extrude(sh,.012,.004),m.accent);o.scale.x=s;o.rotation.z=s*(.15+i*.22);o.position.set(s*.04,0,0);g.add(o)}g.add(M(new THREE.SphereGeometry(.05,12,10),m.blade))}
 else if(k==='fang'){for(const s of[-1,1]){g.add(M(taperTube([V(0,0,0),V(s*w*.35,-.02,0),V(s*w*.5,.08,0),V(s*w*.42,.18,.0)],.045,.004,16,8),m.accent))}const b=M(new THREE.SphereGeometry(.07,12,10),m.blade);b.scale.set(1.3,.8,.9);g.add(b)}
 else if(k==='vine'){const b=M(new THREE.CylinderGeometry(.03,.04,w,8),m.wood);b.rotation.z=Math.PI/2;g.add(b);for(const s of[-1,1]){const lf=new THREE.Shape();lf.moveTo(0,0);lf.quadraticCurveTo(.05,.05,0,.14);lf.quadraticCurveTo(-.05,.05,0,0);const o=M(extrude(lf,.008,.003),m.accent);o.position.set(s*w/2,0,0);o.rotation.z=-s*.6;g.add(o)}}
 else if(k==='rune'){const b=M(new THREE.BoxGeometry(w,.1,.12),m.dark);g.add(b);if(m.ri>=2){const rs=runeStrip(m,.08,w*.8,-.04,7,.062);rs.rotation.z=Math.PI/2;rs.position.set(w*.4-.0,0,0);rs.children.forEach(c=>{c.geometry=new THREE.PlaneGeometry(.08,w*.8)});g.add(rs)}}
 else if(k==='ghost'){g.add(M(new THREE.TorusGeometry(.1,.012,6,24),m.accent));const b=M(new THREE.BoxGeometry(w*.9,.035,.05),m.blade);g.add(b)}
 return g}
// ---------- lame ----------
function blade(m,L,w,opt={}){const S=m.S;const bs=S.blade;const W=w*bs.w*1.35;const ri=m.ri;const g=new THREE.Group();
 const VARS=opt.vars||['straight','flared','ricasso','sawback','hooked','falchion','cleaver','flamberge','broken','tanto','kris','notched'];const HERO=opt.hero||['slab','cleaver','forked','sawback','flamberge','notched','falchion'];const variant=opt.variant||(ri>=3&&rnd()<.55?HERO[Math.floor(rnd()*HERO.length)]:VARS[Math.floor(rnd()*VARS.length)]);
 const shape=bladeShape(L,W,opt.tip??bs.tip,ri>=2?(opt.serr??bs.serr):0,opt.leaf||(S.guard==='leaf'&&rnd()<.6)?'leaf':'std',variant);
 if(variant==='forked')forkCut(shape,L,W,opt.tip??bs.tip);
 if(!opt.noHoles&&(S.guard==='leaf'||S.guard==='wing'||S.guard==='rune'||rnd()<.12)&&rnd()<.55)bladeHoles(shape,L,W,1+Math.floor(rnd()*3));g.userData.variant=variant;
 let geo=extrude(shape,W*.15,Math.min(.02,W*.06));if(opt.curve||bs.curve)bend(geo,L,(opt.curve??0)+bs.curve*(opt.curveMul??1));
 g.add(M(geo,m.blade));
 if(ri>=2&&!opt.noFuller){const fs=new THREE.Shape();const fl=L*.62,fw=W*.16;fs.moveTo(-fw/2,0);fs.lineTo(-fw/2,fl);fs.lineTo(0,fl+fw);fs.lineTo(fw/2,fl);fs.lineTo(fw/2,0);fs.closePath();for(const s of[1,-1]){let fg=new THREE.ShapeGeometry(fs);if(opt.curve||bs.curve)bend(fg,L,(opt.curve??0)+bs.curve*(opt.curveMul??1));const f=new THREE.Mesh(fg,m.dark);f.position.set(0,L*.06,s*(W*.075+.022));if(s<0)f.rotation.y=Math.PI;g.add(f)}}
 if(rnd()<.5&&!opt.noFuller){const rg=new THREE.Shape();rg.moveTo(-W*.04,0);rg.lineTo(0,L*.8);rg.lineTo(W*.04,0);rg.closePath();for(const s2 of[1,-1]){let rgg=extrude(rg,.004,.003);if(opt.curve||bs.curve)bend(rgg,L,(opt.curve??0)+bs.curve*(opt.curveMul??1));const o=M(rgg,m.blade);o.position.set(0,L*.05,s2*(W*.075+.02));g.add(o)}}
 if(rnd()<.45)g.add(bloodDecal(L,W,W*.075+.024));
 if(rnd()<.35){const bd=bandage(m,W*.6,W*.18);bd.position.y=L*R(.08,.2);g.add(bd)}
 if(ri>=4&&!opt.noRunes){const rs=runeStrip(m,L*.55,W*.14,L*.08,L*13|0,W*.075+.026);if(opt.curve||bs.curve)rs.children.forEach(c=>{});g.add(rs);g.userData.rune=rs.userData.rune}
 if(ri>=5&&m.st==='Draconique'){const sc=new THREE.MeshStandardMaterial({color:0x2a3a30,roughness:.4,metalness:.3,bumpMap:scaleTex(),bumpScale:2});const p=M(new THREE.BoxGeometry(W*.5,L*.25,W*.1),sc);p.position.y=L*.14;g.add(p)}
 if(ri>=5&&m.st==='Démoniaque'){const lv=new THREE.MeshBasicMaterial({color:new THREE.Color(2.2,.5,.1),toneMapped:false});for(let i=0;i<5;i++){const c=M(new THREE.BoxGeometry(.012,L*R(.08,.18),W*.1),lv);c.position.set(R(-W*.25,W*.25),R(L*.15,L*.7),0);c.rotation.z=R(-.6,.6);g.add(c)}}
 return g}
function spikesRing(m,r,n,len,y=0){const g=new THREE.Group();for(let i=0;i<n;i++){const a=i/n*6.283;const c=M(new THREE.ConeGeometry(.025,len,6),m.accent);c.position.set(Math.cos(a)*r,y,Math.sin(a)*r);c.lookAt(Math.cos(a)*r*3,y,Math.sin(a)*r*3);c.rotateX(Math.PI/2);g.add(c)}return g}
function haft(m,len,r=.05,metal=false){const g=new THREE.Group();const h=M(new THREE.CylinderGeometry(r,r*1.1,len,12),metal?m.blade:m.wood);h.position.y=len/2-len*.18;g.add(h);
 if(m.ri>=1){for(let i=0;i<(m.ri>=3?5:3);i++){const b=M(new THREE.CylinderGeometry(r*1.25,r*1.25,.04,12),m.accent);b.position.y=-len*.18+len*(.12+i*.17);g.add(b)}}
 const wrap=grip(m,len*.22,r*1.02);wrap.position.y=len*.04;g.add(wrap);const cap=M(new THREE.ConeGeometry(r*1.3,.12,10),m.accent);cap.rotation.x=Math.PI;cap.position.y=-len*.18-.05;g.add(cap);return g}
function axeHead(m,size,dbl=false){const S=m.S;const sh=new THREE.Shape();const w=size*R(.75,1.4),h=size*R(.7,1.6);
 const KS=['plain','horn','leaf','block'];const k=m.ri===0?'plain':(rnd()<.5?S.guard:KS[Math.floor(rnd()*4)]);
 sh.moveTo(0,-h*.18);sh.lineTo(w*.35,-h*.22);
 if(k==='horn'||k==='fang'){sh.quadraticCurveTo(w*.8,-h*.75,w*1.05,-h*.55);sh.quadraticCurveTo(w*.85,0,w*1.05,h*.55);sh.quadraticCurveTo(w*.8,h*.75,w*.35,h*.22)}
 else if(k==='leaf'||k==='vine'){sh.quadraticCurveTo(w*1.05,-h*.5,w*1.0,0);sh.quadraticCurveTo(w*1.05,h*.6,w*.35,h*.22)}
 else{sh.lineTo(w*.95,-h*.5);sh.quadraticCurveTo(w*1.08,0,w*.95,h*.5);sh.lineTo(w*.35,h*.22)}
 sh.lineTo(0,h*.18);sh.closePath();const g=new THREE.Group();const geo=extrude(sh,w*.16,.02);const a=M(geo,m.blade);g.add(a);if(dbl){const b=a.clone();b.scale.x=-1;g.add(b)}
 const sock=M(new THREE.CylinderGeometry(w*.14,w*.14,h*.5,10),m.accent);g.add(sock);
 if(m.ri>=4){const rs=runeStrip(m,h*.4,w*.12,-h*.2,9,w*.05+.012);rs.position.x=w*.6;g.add(rs);g.userData.rune=rs.userData.rune}
 if(m.ri>=3&&!dbl){const sp=M(new THREE.ConeGeometry(w*.08,w*.5,8),m.accent);sp.rotation.z=Math.PI/2;sp.position.x=-w*.35;g.add(sp)}
 return g}


function bloodTex(){if(texCache.bl)return texCache.bl;const c=document.createElement('canvas');c.width=128;c.height=512;const g=c.getContext('2d');for(let i=0;i<26;i++){const x=20+Math.random()*88,y=Math.random()*512,r=3+Math.random()*14;g.fillStyle=`rgba(${70+Math.random()*40|0},4,6,${.5+Math.random()*.4})`;g.beginPath();g.ellipse(x,y,r,r*(1+Math.random()*2),Math.random(),0,6.3);g.fill();if(Math.random()<.5){g.fillRect(x-1,y,2+Math.random()*2,20+Math.random()*60)}}const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return texCache.bl=t}
function bloodDecal(L,W,z){const g=new THREE.Group();const mat=new THREE.MeshStandardMaterial({map:bloodTex(),transparent:true,roughness:.25,metalness:.1,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2});const h=L*R(.25,.5);for(const s of[1,-1]){const p=new THREE.Mesh(new THREE.PlaneGeometry(W*.8,h),mat);p.position.set(0,L*R(.15,.45),s*(z+.004));if(s<0)p.rotation.y=Math.PI;g.add(p)}return g}
function bandage(m,w,h){const mat=new THREE.MeshStandardMaterial({color:new THREE.Color(0x6a5a48).lerp(new THREE.Color(0x3a1810),rnd()*.6),roughness:.95,map:grainTex()});const g=new THREE.Group();const n=3+Math.floor(rnd()*3);for(let i=0;i<n;i++){const t=M(new THREE.BoxGeometry(w*1.25,h*.28,w*.5),mat);t.position.y=i*h*.26;t.rotation.z=R(-.25,.25);g.add(t)}if(rnd()<.6){const tail=M(taperTube([V(w*.6,0,0),V(w*.9,-h*.6,.02),V(w*.8,-h*1.6,.05)],h*.12,h*.06,10,4),mat);g.add(tail)}return g}
function chainDangle(m,len,links=6){const g=new THREE.Group();for(let i=0;i<links;i++){const l=M(new THREE.TorusGeometry(.028,.008,6,10),m.blade);l.scale.y=1.4;l.position.set(Math.sin(i*.6)*.02,-i*len/links,0);l.rotation.y=i%2?Math.PI/2:0;g.add(l)}if(rnd()<.5){const t=M(new THREE.OctahedronGeometry(.04),rnd()<.5?m.accent:m.gem);t.position.y=-len-.04;g.add(t)}else{const sk=skull(m,.05);sk.position.y=-len-.05;g.add(sk)}return g}
function ribbon(m,len){const col=[0x5a0e10,0x2a1a10,0x1a1a20,0x4a3a28][Math.floor(rnd()*4)];const mat=new THREE.MeshStandardMaterial({color:col,roughness:.95,side:THREE.DoubleSide});const pts=[];for(let i=0;i<10;i++){const u=i/9;pts.push(V(Math.sin(u*3)*.05,-u*len,Math.cos(u*2)*.04))}const geo=new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),24,.03,2,false);const o=M(geo,mat);o.scale.z=.2;return o}
function skull(m,r){const g=new THREE.Group();const bone=new THREE.MeshStandardMaterial({color:0xcbbf9e,roughness:.7,map:grimeTex()});const h=M(new THREE.SphereGeometry(r,12,10),bone);h.scale.set(1,1.05,1.1);g.add(h);const j=M(new THREE.BoxGeometry(r*1.1,r*.6,r*.9),bone);j.position.set(0,-r*.7,r*.2);g.add(j);const dk=new THREE.MeshBasicMaterial({color:0x050203});for(const s of[-1,1]){const e=new THREE.Mesh(new THREE.SphereGeometry(r*.26,8,6),dk);e.position.set(s*r*.38,-r*.05,r*.9);g.add(e)}if(m.ri>=4){const em=new THREE.MeshBasicMaterial({color:new THREE.Color(m.S.glow).multiplyScalar(2),toneMapped:false});for(const s of[-1,1]){const e=new THREE.Mesh(new THREE.SphereGeometry(r*.12,6,6),em);e.position.set(s*r*.38,-r*.05,r*1.05);g.add(e)}}return g}
function decorate(g,m,anchors){// petits détails selon rareté et tirage
 const ri=m.ri;const {pom,grd,gw}=anchors;
 if(pom&&ri>=1&&rnd()<.55){const c=chainDangle(m,R(.15,.32),5+Math.floor(rnd()*4));c.position.copy(pom);c.position.y-=.05;g.add(c)}
 if(grd&&ri>=2&&rnd()<.45){const r=ribbon(m,R(.3,.6));r.position.set(R(-.05,.05),grd.y-.02,0);g.add(r)}
 if(grd&&ri>=3&&(m.st==='Démoniaque'||m.st==='Spectral'||rnd()<.25)){const sk=skull(m,.06+ri*.006);sk.position.set(0,grd.y+.01,.07);g.add(sk)}
 if(grd&&ri>=2){const n=2+Math.floor(rnd()*3);for(let i=0;i<n;i++){const rv=M(new THREE.SphereGeometry(.018,8,6),m.accent);rv.position.set((i-(n-1)/2)*(gw/(n+1)),grd.y,.075);g.add(rv)}}
 if(grd&&ri>=5&&rnd()<.7){const n=2+Math.floor(rnd()*3);for(let i=0;i<n;i++){const sp=M(new THREE.ConeGeometry(.025,R(.12,.25),6),m.accent);const sgn=i%2?1:-1;sp.position.set(sgn*gw*R(.3,.5),grd.y+R(-.02,.06),0);sp.rotation.z=-sgn*R(.6,1.3);g.add(sp)}}
}

// ---------- aura meurtrière ----------
const shellVS=`uniform float uT;uniform float uK;varying vec3 vN;varying vec3 vV;varying float vY;
void main(){vec3 p=position+normal*uK*(0.6+0.4*sin(uT*3.0+position.y*9.0));vec4 mv=modelViewMatrix*vec4(p,1.0);vN=normalize(normalMatrix*normal);vV=normalize(-mv.xyz);vY=position.y;gl_Position=projectionMatrix*mv;}`;
const NOISE=`float h3(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}`;
const flameVS=NOISE+`uniform float uT;uniform float uK;varying vec3 vN;varying vec3 vV;varying float vNz;
void main(){float nz=n3(position*6.0+vec3(0.,-uT*2.2,0.))*0.7+n3(position*13.0+vec3(0.,-uT*4.,0.))*0.3;vNz=nz;vec3 p=position+normal*uK*(0.4+nz*1.6);p.y+=uK*nz*1.5;vec4 mv=modelViewMatrix*vec4(p,1.0);vN=normalize(normalMatrix*normal);vV=normalize(-mv.xyz);gl_Position=projectionMatrix*mv;}`;
const flameFS=`uniform vec3 uC;uniform float uI;uniform float uT;varying vec3 vN;varying vec3 vV;varying float vNz;
void main(){float f=pow(1.0-abs(dot(vN,vV)),1.4);float a=f*smoothstep(0.25,0.85,vNz)*uI;vec3 c=mix(uC*0.6,uC*2.2,vNz);gl_FragColor=vec4(c*a,a*0.9);}`;
const shellFS=`uniform vec3 uC;uniform float uT;uniform float uI;varying vec3 vN;varying vec3 vV;varying float vY;
void main(){float f=pow(1.0-abs(dot(vN,vV)),2.2);float fl=0.65+0.35*sin(uT*7.0+vY*14.0)*sin(uT*3.1+vY*5.0);gl_FragColor=vec4(uC*f*fl*uI,f*fl*uI);}`;
function auraSys(g,m,lite=false){const ri=m.ri;if(ri<3)return null;const red=new THREE.Color(0xff1408);const divine=ri===6;const col=ri===5?red.clone():divine?new THREE.Color(1,.96,.86):new THREE.Color(m.S.glow).lerp(red,.4);
 const shellU={uT:{value:0},uK:{value:[0,0,0,.01,.02,.04,.045,.05][ri]},uC:{value:col},uI:{value:[0,0,0,.9,1.6,3.4,4.2,3.4][ri]}};
 const shellM=new THREE.ShaderMaterial({uniforms:shellU,vertexShader:shellVS,fragmentShader:shellFS,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.FrontSide});
 const meshes=[];g.traverse(o=>{if(o.isMesh&&o.material&&!o.material.blending)meshes.push(o)});
 const flameU={uT:shellU.uT,uK:{value:[0,0,0,.03,.05,.11,.09,.11][ri]},uC:{value:col},uI:{value:[0,0,0,.35,.6,1.6,1.7,1.3][ri]}};
 const flameM=new THREE.ShaderMaterial({uniforms:flameU,vertexShader:flameVS,fragmentShader:flameFS,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide});
 const surf=[];g.updateMatrixWorld(true);const inv=new THREE.Matrix4().copy(g.matrixWorld).invert();
 meshes.forEach(o=>{if(o.geometry.attributes.normal){const sh=new THREE.Mesh(o.geometry,shellM);sh.renderOrder=2;o.add(sh);if(ri>=4&&!lite){const fl=new THREE.Mesh(o.geometry,flameM);fl.renderOrder=3;o.add(fl)}
   const pa=o.geometry.attributes.position;const mw=new THREE.Matrix4().multiplyMatrices(inv,o.matrixWorld);for(let i=0;i<Math.min(pa.count,60);i++){const k=Math.floor(Math.random()*pa.count);surf.push(new THREE.Vector3(pa.getX(k),pa.getY(k),pa.getZ(k)).applyMatrix4(mw))}}});
 const box=new THREE.Box3().setFromObject(g);const sz=box.getSize(new THREE.Vector3());const c=box.getCenter(new THREE.Vector3());
 const mkP=(n,size,blend,color,opac)=>{const geo=new THREE.BufferGeometry();const pos=new Float32Array(n*3);geo.setAttribute('position',new THREE.BufferAttribute(pos,3));const mat=new THREE.PointsMaterial({size,map:dotTex(),color,transparent:true,opacity:opac,depthWrite:false,blending:blend,sizeAttenuation:true});const p=new THREE.Points(geo,mat);p.frustumCulled=false;p.userData.v=[];for(let i=0;i<n;i++)p.userData.v.push({l:-Math.random()*2,x:0,y:0,z:0});return p};
 const smoke=divine?mkP(70,.07,THREE.AdditiveBlending,0xfff6dc,.9):mkP([0,0,0,30,55,80,110,120][ri],.3+ri*.04,THREE.NormalBlending,0x050304,.55);
 const emb=ri>=4?mkP([0,0,0,0,40,80,130,150][ri],.05,THREE.AdditiveBlending,divine?new THREE.Color(1.6,1.4,1):col.clone().multiplyScalar(2.2),1):null;
 if(lite){for(const p of[smoke,emb]){if(!p)continue;p.userData.v.length=Math.floor(p.userData.v.length*.15);p.geometry.setDrawRange(0,p.userData.v.length)}}g.add(smoke);if(emb)g.add(emb);

 let divineU=null;if(divine){const hm=new THREE.MeshBasicMaterial({color:new THREE.Color(2.2,2,1.6),toneMapped:false,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false});const halo=new THREE.Mesh(new THREE.TorusGeometry(Math.max(.18,sz.x*.35),.015,8,64),hm);halo.position.set(c.x,box.max.y+.22,c.z);halo.rotation.x=Math.PI/2;halo.visible=false;g.add(halo);
  const rays=[];for(let i=0;i<8;i++){const r=new THREE.Mesh(new THREE.PlaneGeometry(.05,sz.y*1.4),new THREE.MeshBasicMaterial({color:new THREE.Color(1.4,1.3,1),toneMapped:false,transparent:true,opacity:.15,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}));r.position.copy(c);r.rotation.y=i/8*Math.PI;r.visible=false;g.add(r);rays.push(r)}
  const fm=new THREE.MeshStandardMaterial({color:0xffffff,emissive:0xfff2d0,emissiveIntensity:.8,side:THREE.DoubleSide,transparent:true});const feathers=[];for(let i=0;i<8;i++){const sh=new THREE.Shape();sh.moveTo(0,0);sh.quadraticCurveTo(.04,.06,0,.16);sh.quadraticCurveTo(-.04,.06,0,0);const f=new THREE.Mesh(new THREE.ShapeGeometry(sh),fm);g.add(f);feathers.push({f,a:Math.random()*6.28,y:Math.random(),r:Math.max(sz.x,sz.z)*.5+.25+Math.random()*.2})}
  const wings=new THREE.Group();g.add(wings);wings.visible=false;const wm=new THREE.MeshBasicMaterial({color:new THREE.Color(1.5,1.4,1.15),toneMapped:false,transparent:true,opacity:.5,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide});
  for(const s2 of[-1,1]){const wg=new THREE.Group();wg.position.set(c.x,c.y+sz.y*.12,c.z-.05);for(let i=0;i<9;i++){const sh=new THREE.Shape();const L2=.5+i*.09;sh.moveTo(0,0);sh.quadraticCurveTo(L2*.35,.07,L2,.02);sh.quadraticCurveTo(L2*.35,-.05,0,0);const f=new THREE.Mesh(new THREE.ShapeGeometry(sh),wm);f.rotation.z=.15+i*.17;wg.add(f)}wg.scale.x=s2;wg.scale.multiplyScalar(Math.max(1,sz.y*.55));wings.add(wg)}
  divineU=t=>{wings.children.forEach((wg,i)=>{wg.rotation.y=(i?-1:1)*(.25+.2*Math.sin(t*1.6))});wm.opacity=.35+.2*Math.sin(t*1.6);halo.rotation.z=t*.5;hm.opacity=.75+.25*Math.sin(t*2);rays.forEach((r,i)=>{r.material.opacity=(g.userData.ownWings?0:1)*(.08+.1*Math.max(0,Math.sin(t*1.2+i*.9)));r.rotation.y=i/8*Math.PI+t*.15});feathers.forEach(o=>{const yy=((o.y+t*.08)%1);o.f.position.set(c.x+Math.cos(o.a+t*.4)*o.r,box.min.y+yy*sz.y*1.1,c.z+Math.sin(o.a+t*.4)*o.r);o.f.rotation.set(Math.sin(t+o.a),t+o.a,Math.cos(t*.7+o.a)*.6);o.f.material.opacity=Math.sin(yy*Math.PI)})}}
 let arcs=null;if(ri>=6){arcs=[];for(let i=0;i<4;i++){const ln=new THREE.Line(new THREE.BufferGeometry().setFromPoints(Array.from({length:8},()=>new THREE.Vector3())),new THREE.LineBasicMaterial({color:col.clone().multiplyScalar(3),transparent:true,toneMapped:false,blending:THREE.AdditiveBlending}));g.add(ln);arcs.push(ln)}}
 const spawn=(v)=>{const p=surf.length?surf[Math.floor(Math.random()*surf.length)]:c;v.x=p.x+(Math.random()-.5)*.04;v.y=p.y;v.z=p.z+(Math.random()-.5)*.04;v.l=1};
 let last=0;return function(t){const dt=Math.min(.05,Math.max(0,t-last));last=t;shellU.uT.value=t;flameU.uI.value=[0,0,0,.35,.6,1.6,1.0,1.3][ri]*(.85+.15*Math.sin(t*2.3)+(ri>=6?.15*Math.sin(t*19):0));
  for(const [p,rise,life] of [[smoke,.35,2.2],[emb,.9,1.2]]){if(!p)continue;const a=p.geometry.attributes.position.array;p.userData.v.forEach((v,i)=>{v.l-=dt/life;if(v.l<=0)spawn(v);v.y+=rise*dt;v.x+=Math.sin(t*2+i)*.05*dt;a[i*3]=v.x;a[i*3+1]=v.y;a[i*3+2]=v.z});p.geometry.attributes.position.needsUpdate=true}
  if(divineU)divineU(t);if(arcs)arcs.forEach((ln,k)=>{const on=!divine&&Math.sin(t*13+k*2.3)>.55;ln.visible=on;if(on){const pa=ln.geometry.attributes.position;let y=box.min.y+sz.y*(.3+Math.random()*.6);for(let i=0;i<8;i++){pa.setXYZ(i,c.x+(Math.random()-.5)*sz.x*1.1,y+(i-4)*.06+(Math.random()-.5)*.05,c.z+(Math.random()-.5)*.25)}pa.needsUpdate=true}});
  if(ri>=7){const h=(t*.12)%1;shellU.uC.value.setHSL(h,1,.55);flameU.uC.value.setHSL((h+.1)%1,1,.55)}}}
let _dot=null;function dotTex(){if(_dot)return _dot;const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d');const gr=g.createRadialGradient(32,32,0,32,32,32);gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,64,64);return _dot=new THREE.CanvasTexture(c)}


// ---------- Uniques : aura selon la nature ----------
export const NATFX={
 'Glace':{c:0x9fe6ff,c2:0xffffff,mode:'fall',n:110,size:.05,extra:'ice',move:'float'},
 'Ténèbres':{c:0x6a2aff,c2:0x050208,mode:'inward',n:120,size:.09,dark:true,extra:'eyes',move:'pulse'},
 'Végétal':{c:0x8aff5a,c2:0xffe08a,mode:'vortex',n:90,size:.06,extra:'leaves',move:'float'},
 'Sang':{c:0xff1020,c2:0x5a0008,mode:'drip',n:70,size:.045,extra:'heart',move:'pulse'},
 'Fil':{c:0xffd27a,c2:0xffffff,mode:'orbit',n:40,size:.03,extra:'threads',move:'float'},
 'Terre':{c:0xc88a4a,c2:0x6a4a2a,mode:'rise',n:60,size:.08,extra:'rocks',move:'heavy'},
 'Lumière':{c:0xfff0a0,c2:0xffffff,mode:'rise',n:110,size:.05,extra:'halo',move:'float'},
 'Feu':{c:0xff6a10,c2:0xffd040,mode:'rise',n:160,size:.06,extra:'flames',move:'float'},
 'Mort':{c:0x9affc8,c2:0x2a4a3a,mode:'orbit',n:24,size:.16,extra:'souls',move:'float'},
 'Foudre':{c:0x7ab8ff,c2:0xffffff,mode:'twinkle',n:80,size:.04,extra:'bolts',move:'jitter'},
 'Transformation':{c:0xff6ad5,c2:0x6affd5,mode:'vortex',n:100,size:.05,extra:'shift',move:'breathe'},
 'Miroir':{c:0xe0f0ff,c2:0xffffff,mode:'orbit',n:30,size:.04,extra:'prisms',move:'float'},
 'Anti-magie':{c:0x1a1a1a,c2:0x9a9a9a,mode:'rise',n:150,size:.12,dark:true,extra:'blackfire',move:'heavy'},
 'Eau':{c:0x4ad8ff,c2:0xc8f6ff,mode:'orbit',n:70,size:.05,extra:'mist',move:'float'},
 'Mercure':{c:0xd8e0e8,c2:0x8a9098,mode:'drip',n:60,size:.06,extra:'droplets',move:'float'},
 'Épines':{c:0xff3a5a,c2:0x2a0a10,mode:'rise',n:50,size:.05,extra:'thorns',move:'heavy'},
 'Espace':{c:0xb88aff,c2:0x6ad0ff,mode:'twinkle',n:160,size:.035,extra:'stars',move:'float'},
 'Vent':{c:0xc8fff0,c2:0xffffff,mode:'vortex',n:140,size:.035,extra:'wind',move:'spin'},
};
function natureAura(g,m,nat,still=false,k=1,shell=false){const F=NATFX[nat];if(!F)return null;const col=new THREE.Color(F.c),col2=new THREE.Color(F.c2);
 const box=new THREE.Box3().setFromObject(g);const sz=box.getSize(new THREE.Vector3());const c=box.getCenter(new THREE.Vector3());const H=sz.y,Rr=Math.max(sz.x,sz.z)*.5+.25;
 // coque et flammes teintées par la nature
 const shellU={uT:{value:0},uK:{value:.03},uC:{value:F.dark?(nat==='Anti-magie'?new THREE.Color(.9,.9,.85):new THREE.Color(.6,.3,1)):col.clone()},uI:{value:(F.dark?2.2:2.6)*Math.pow(k,.7)}};
 const shellM=new THREE.ShaderMaterial({uniforms:shellU,vertexShader:shellVS,fragmentShader:shellFS,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false});
 const flameU={uT:shellU.uT,uK:{value:(F.extra==='flames'||F.extra==='blackfire'?.16:.08)*Math.min(1.3,k)*(shell?.55:1)},uC:{value:F.dark?new THREE.Color(.04,.04,.04):col.clone()},uI:{value:(F.dark?2.2:1.1)*Math.min(1.2,k)}};
 const flameFSd=F.dark?`uniform vec3 uC;uniform float uI;uniform float uT;varying vec3 vN;varying vec3 vV;varying float vNz;void main(){float f=pow(1.0-abs(dot(vN,vV)),1.2);float a=f*smoothstep(0.2,0.8,vNz)*uI*0.6;gl_FragColor=vec4(uC,clamp(a,0.,0.95));}`:flameFS;
 const flameM=new THREE.ShaderMaterial({uniforms:flameU,vertexShader:flameVS,fragmentShader:flameFSd,transparent:true,blending:F.dark?THREE.NormalBlending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide});
 const meshes=[];g.traverse(o=>{if(o.isMesh&&o.material&&(shell?(o.material.isMeshStandardMaterial&&!o.material.transparent&&(o.geometry.computeBoundingSphere(),o.geometry.boundingSphere.radius>.2)):!o.material.blending)&&o.geometry.attributes.normal)meshes.push(o)});
 const surf=[];g.updateMatrixWorld(true);const inv=new THREE.Matrix4().copy(g.matrixWorld).invert();
 meshes.forEach(o=>{o.add(new THREE.Mesh(o.geometry,shellM));o.add(new THREE.Mesh(o.geometry,flameM));const pa=o.geometry.attributes.position;const mw=new THREE.Matrix4().multiplyMatrices(inv,o.matrixWorld);for(let i=0;i<Math.min(pa.count,80);i++){const k=Math.floor(Math.random()*pa.count);surf.push(new THREE.Vector3(pa.getX(k),pa.getY(k),pa.getZ(k)).applyMatrix4(mw))}});
 // particules
 const n=Math.max(8,Math.round(F.n*1.6*k));const geo=new THREE.BufferGeometry();const pos=new Float32Array(n*3),colA=new Float32Array(n*3);geo.setAttribute('position',new THREE.BufferAttribute(pos,3));geo.setAttribute('color',new THREE.BufferAttribute(colA,3));
 const pm=new THREE.PointsMaterial({size:F.size*1.35,map:dotTex(),vertexColors:true,transparent:true,depthWrite:false,blending:F.dark?THREE.NormalBlending:THREE.AdditiveBlending,opacity:F.dark?.85:1});const P=new THREE.Points(geo,pm);P.frustumCulled=false;g.add(P);
 const v=[];for(let i=0;i<n;i++)v.push({l:Math.random(),a:Math.random()*6.28,r:Rr*(.5+Math.random()*.8),y:box.min.y+Math.random()*H,s:.5+Math.random(),x:0,z:0,px:0,py:0,pz:0});
 const spawnS=q=>{const p=surf.length?surf[Math.floor(Math.random()*surf.length)]:c;q.px=p.x;q.py=p.y;q.pz=p.z};v.forEach(spawnS);
 // extras
 const ex=new THREE.Group();g.add(ex);const exU=[];ex.visible=k>=.5;
 const glowM=(cc,op=1)=>new THREE.MeshBasicMaterial({color:cc.clone().multiplyScalar(1.8),toneMapped:false,transparent:true,opacity:op,blending:THREE.AdditiveBlending,depthWrite:false});
 if(F.extra==='ice'){const im=new THREE.MeshPhysicalMaterial({color:0xcff4ff,roughness:.05,transmission:0,transparent:true,opacity:.75,emissive:0x3a9aff,emissiveIntensity:.5});for(let i=0;i<14;i++){const p=surf[Math.floor(Math.random()*surf.length)]||c;const cr=new THREE.Mesh(new THREE.ConeGeometry(.03,.12+Math.random()*.2,5),im);cr.position.copy(p);cr.rotation.set(Math.random()*3,Math.random()*3,Math.random()*3);ex.add(cr)}}
 if(F.extra==='halo'){const h=new THREE.Mesh(new THREE.TorusGeometry(.28,.02,8,48),glowM(col));h.position.set(c.x,box.max.y+.25,c.z);h.rotation.x=Math.PI/2;ex.add(h);exU.push(t=>{h.rotation.z=t*.8;h.scale.setScalar(1+Math.sin(t*2)*.05)});for(let i=0;i<6;i++){const ray=new THREE.Mesh(new THREE.PlaneGeometry(.04,H*1.2),glowM(col,.25));ray.position.copy(c);ray.rotation.y=i/6*Math.PI;ex.add(ray);exU.push(t=>{ray.material.opacity=.12+.12*Math.sin(t*1.5+i)})}}
 if(F.extra==='threads'){for(let k=0;k<6;k++){const ln=new THREE.Line(new THREE.BufferGeometry().setFromPoints(Array.from({length:24},()=>new THREE.Vector3())),new THREE.LineBasicMaterial({color:col.clone().multiplyScalar(2),transparent:true,toneMapped:false,blending:THREE.AdditiveBlending}));ex.add(ln);exU.push(t=>{const pa=ln.geometry.attributes.position;for(let i=0;i<24;i++){const u=i/23;const a=t*.6+k+u*6.28*1.5;pa.setXYZ(i,c.x+Math.cos(a)*Rr*(.6+.3*Math.sin(u*9+k)),box.min.y+u*H,c.z+Math.sin(a)*Rr*.7)}pa.needsUpdate=true})}}
 if(F.extra==='rocks'||F.extra==='prisms'||F.extra==='droplets'){const mm=F.extra==='rocks'?new THREE.MeshStandardMaterial({color:0x4a3a2a,roughness:.9}):F.extra==='prisms'?new THREE.MeshPhysicalMaterial({color:0xffffff,metalness:1,roughness:.02,iridescence:1}):new THREE.MeshStandardMaterial({color:0xdfe6ee,metalness:1,roughness:.08});for(let i=0;i<12;i++){const o=new THREE.Mesh(F.extra==='rocks'?new THREE.DodecahedronGeometry(.04+Math.random()*.06):F.extra==='prisms'?new THREE.OctahedronGeometry(.05):new THREE.SphereGeometry(.035,12,10),mm);ex.add(o);const a0=Math.random()*6.28,y0=box.min.y+Math.random()*H,r0=Rr*(.8+Math.random()*.6);exU.push(t=>{const a=a0+t*(F.extra==='rocks'?.4:.9);o.position.set(c.x+Math.cos(a)*r0,y0+Math.sin(t+a0)*.08,c.z+Math.sin(a)*r0);o.rotation.set(t+a0,t*1.3,0)})}}
 if(F.extra==='souls'||F.extra==='eyes'){for(let i=0;i<(F.extra==='eyes'?5:7);i++){const o=new THREE.Group();const m1=glowM(F.extra==='eyes'?new THREE.Color(0xff2a4a):col);for(const sx of[-1,1]){const e=new THREE.Mesh(new THREE.SphereGeometry(.012,6,6),m1);e.position.x=sx*.025;o.add(e)}if(F.extra==='souls'){const w=new THREE.Mesh(new THREE.SphereGeometry(.05,10,8),glowM(col,.35));w.scale.y=1.6;o.add(w)}ex.add(o);const a0=Math.random()*6.28,y0=box.min.y+H*(.2+Math.random()*.7),r0=Rr*(1+Math.random()*.4);exU.push(t=>{const a=a0+t*.5;o.position.set(c.x+Math.cos(a)*r0,y0+Math.sin(t*1.3+a0)*.1,c.z+Math.sin(a)*r0);o.visible=F.extra!=='eyes'||Math.sin(t*1.7+a0*3)>-.3})}}
 if(F.extra==='bolts'||F.extra==='blackfire'||F.extra==='wind'){for(let k=0;k<(F.extra==='wind'?5:6);k++){const ln=new THREE.Line(new THREE.BufferGeometry().setFromPoints(Array.from({length:16},()=>new THREE.Vector3())),new THREE.LineBasicMaterial({color:F.extra==='blackfire'?0xffffff:col.clone().multiplyScalar(3),transparent:true,toneMapped:false,opacity:F.extra==='wind'?.45:1,blending:THREE.AdditiveBlending}));ex.add(ln);exU.push(t=>{const pa=ln.geometry.attributes.position;
   if(F.extra==='wind'){for(let i=0;i<16;i++){const u=i/15;const a=t*3+k*1.25+u*2.4;const rr=Rr*(.7+u*.5);pa.setXYZ(i,c.x+Math.cos(a)*rr,box.min.y+H*((t*.25+k*.2+u*.25)%1),c.z+Math.sin(a)*rr)}}
   else{const on=Math.sin(t*(F.extra==='bolts'?11:7)+k*2.1)>(F.extra==='bolts'?.2:.7);ln.visible=on;if(on){const p0=surf[Math.floor(Math.random()*surf.length)]||c;let x=p0.x,y=p0.y,z=p0.z;for(let i=0;i<16;i++){pa.setXYZ(i,x,y,z);x+=(Math.random()-.5)*.12;y+=(Math.random()-.3)*.1;z+=(Math.random()-.5)*.12}}}pa.needsUpdate=true})}}
 if(F.extra==='thorns'||F.extra==='leaves'){const mm=F.extra==='thorns'?new THREE.MeshStandardMaterial({color:0x1a0a0c,roughness:.6}):new THREE.MeshStandardMaterial({color:0x5aa83a,emissive:0x2a6a1a,emissiveIntensity:.6,side:THREE.DoubleSide});const pts=[];for(let i=0;i<=40;i++){const u=i/40;const a=u*6.28*3;pts.push(new THREE.Vector3(c.x+Math.cos(a)*Rr*.45,box.min.y+u*H*.85,c.z+Math.sin(a)*Rr*.45))}const vine=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),120,.012,5),F.extra==='thorns'?mm:new THREE.MeshStandardMaterial({color:0x3a5a1a}));ex.add(vine);for(let i=0;i<22;i++){const p=pts[Math.floor(Math.random()*pts.length)];const o=new THREE.Mesh(F.extra==='thorns'?new THREE.ConeGeometry(.015,.08,5):new THREE.CircleGeometry(.04,6),mm);o.position.copy(p);o.rotation.set(Math.random()*3,Math.random()*3,Math.random()*3);ex.add(o)}let grow=0;exU.push((t)=>{const k=Math.min(1,t*.25);vine.geometry.setDrawRange(0,Math.floor(k*vine.geometry.index.count))})}
 if(F.extra==='heart'){exU.push(t=>{const b=Math.pow(Math.max(0,Math.sin(t*3.2)),8);shellU.uI.value=2.5+b*7;flameU.uI.value=1+b*2.5})}
 if(F.extra==='shift'||F.extra==='stars'||F.extra==='mist'){}
 const base=new THREE.Vector3();let first=true;
 return function(t){shellU.uT.value=t;if(F.extra==='shift'){const h=(t*.15)%1;shellU.uC.value.setHSL(h,1,.6);flameU.uC.value.setHSL((h+.5)%1,1,.6)}
  const pa=geo.attributes.position.array,ca=geo.attributes.color.array;
  for(let i=0;i<n;i++){const q=v[i];let x,y,z,cc=Math.random()<.5?col:col2;q.l-=.012*q.s;if(q.l<=0){q.l=1;spawnS(q);q.a=Math.random()*6.28;q.y=box.min.y+Math.random()*H}
   const L=1-q.l;
   if(F.mode==='rise'){x=q.px+Math.sin(t*2+i)*.04*L;y=q.py+L*H*.5;z=q.pz}
   else if(F.mode==='fall'){x=c.x+Math.cos(q.a)*q.r;y=box.max.y+.3-L*(H+.5);z=c.z+Math.sin(q.a)*q.r;x+=Math.sin(t+i)*.05}
   else if(F.mode==='drip'){x=q.px;y=q.py-L*L*1.6;z=q.pz}
   else if(F.mode==='inward'){const rr=q.r*1.6*(1-L);x=c.x+Math.cos(q.a+t*.5)*rr;y=q.y;z=c.z+Math.sin(q.a+t*.5)*rr}
   else if(F.mode==='orbit'){const a=q.a+t*.7*q.s;x=c.x+Math.cos(a)*q.r;y=q.y+Math.sin(t+i)*.06;z=c.z+Math.sin(a)*q.r}
   else if(F.mode==='vortex'){const a=q.a+t*2*q.s;const rr=q.r*(.4+L*.8);x=c.x+Math.cos(a)*rr;y=box.min.y+((q.y-box.min.y)/H+L*.6)%1*H;z=c.z+Math.sin(a)*rr}
   else{x=c.x+Math.cos(q.a)*q.r*1.1;y=q.y;z=c.z+Math.sin(q.a)*q.r*1.1;cc=Math.sin(t*6+i*1.7)>.6?col2:col}
   pa[i*3]=x;pa[i*3+1]=y;pa[i*3+2]=z;const fade=F.mode==='twinkle'?(.4+.6*Math.max(0,Math.sin(t*4+i))):Math.sin(q.l*Math.PI);ca[i*3]=cc.r*fade;ca[i*3+1]=cc.g*fade;ca[i*3+2]=cc.b*fade}
  geo.attributes.position.needsUpdate=true;geo.attributes.color.needsUpdate=true;exU.forEach(f=>f(t));
  // mouvement de l'arme selon la nature
  if(first){base.copy(g.position);first=false}
  const mv=still?null:F.move;if(!still){g.position.copy(base);g.rotation.z=0;g.scale.setScalar(1)}
  if(mv==='float'){g.position.y+=Math.sin(t*1.2)*.06}
  else if(mv==='heavy'){g.position.y+=Math.sin(t*.8)*.03}
  else if(mv==='jitter'){if(Math.sin(t*9)>.85){g.position.x+=(Math.random()-.5)*.02;g.position.z+=(Math.random()-.5)*.02}g.position.y+=Math.sin(t*1.5)*.04}
  else if(mv==='pulse'){g.scale.setScalar(1+Math.pow(Math.max(0,Math.sin(t*1.6)),10)*.04)}
  else if(mv==='breathe'){g.scale.setScalar(1+Math.sin(t*1.1)*.03);g.position.y+=Math.sin(t*1.1)*.05}
  else if(mv==='spin'){g.position.y+=Math.sin(t*1.4)*.08}
 }}


// ---------- spectacle au sol (M et U) ----------
function circleTex(){if(texCache.ci)return texCache.ci;const c=document.createElement('canvas');c.width=c.height=512;const g=c.getContext('2d');g.translate(256,256);g.strokeStyle='#fff';g.fillStyle='#fff';
 for(const[r,w]of[[240,6],[222,2],[170,3],[150,1.5],[96,3]]){g.lineWidth=w;g.beginPath();g.arc(0,0,r,0,6.283);g.stroke()}
 g.font='bold 26px serif';g.textAlign='center';const runes='ᚠᚢᚦᚨᚱᚲᚷᚹᚺᚾᛁᛃᛇᛈᛉᛊᛏᛒᛖᛗᛚᛜᛞᛟ';for(let i=0;i<24;i++){g.save();g.rotate(i/24*6.283);g.fillText(runes[i],0,-188);g.restore()}
 g.lineWidth=2.5;for(let k=0;k<2;k++){g.beginPath();for(let i=0;i<=6;i++){const a=i/6*6.283*2+k*Math.PI/6;const x=Math.cos(a)*150,y=Math.sin(a)*150;i?g.lineTo(x,y):g.moveTo(x,y)}g.stroke()}
 for(let i=0;i<8;i++){g.save();g.rotate(i/8*6.283);g.beginPath();g.arc(0,-123,14,0,6.283);g.stroke();g.restore()}
 const t=new THREE.CanvasTexture(c);return texCache.ci=t}
export function makeSpectacle(color,opts={}){const col=new THREE.Color(color);const G=new THREE.Group();const sc=opts.scale||1;
 const cm=new THREE.MeshBasicMaterial({map:circleTex(),color:col.clone().multiplyScalar(1.6),transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,toneMapped:false});
 const ci=new THREE.Mesh(new THREE.PlaneGeometry(3.2*sc,3.2*sc),cm);ci.rotation.x=-Math.PI/2;ci.position.y=.02;G.add(ci);
 const ci2=new THREE.Mesh(new THREE.PlaneGeometry(1.8*sc,1.8*sc),cm.clone());ci2.rotation.x=-Math.PI/2;ci2.position.y=.03;G.add(ci2);
 const pU={uT:{value:0},uC:{value:col.clone().multiplyScalar(opts.dim||1)}};
 const pillar=new THREE.Mesh(new THREE.CylinderGeometry(.7*sc,.9*sc,7,40,1,true),new THREE.ShaderMaterial({uniforms:pU,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,
  vertexShader:`varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`uniform float uT;uniform vec3 uC;varying vec2 vUv;void main(){float v=vUv.y;float a=pow(1.-v,2.2)*(.35+.25*sin(vUv.x*40.+uT*3.)+.25*sin(vUv.x*13.-uT*2.+v*8.));gl_FragColor=vec4(uC*0.9*a,a*.7);}`}));
 pillar.position.y=3.5;G.add(pillar);
 const rings=[];for(let i=0;i<3;i++){const r=new THREE.Mesh(new THREE.RingGeometry(.9,1,64),new THREE.MeshBasicMaterial({color:col.clone().multiplyScalar(2),transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,toneMapped:false,side:THREE.DoubleSide}));r.rotation.x=-Math.PI/2;r.position.y=.04;G.add(r);rings.push(r)}
 const N=140;const geo=new THREE.BufferGeometry();const pos=new Float32Array(N*3);geo.setAttribute('position',new THREE.BufferAttribute(pos,3));const P=new THREE.Points(geo,new THREE.PointsMaterial({size:.06,map:dotTex(),color:col.clone().multiplyScalar(2),transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));P.frustumCulled=false;G.add(P);
 const v=Array.from({length:N},()=>({a:Math.random()*6.28,r:.3+Math.random()*1.2*sc,y:Math.random()*5,s:.4+Math.random()*1.2}));
 G.userData.update=t=>{ci.rotation.z=t*.25;ci2.rotation.z=-t*.4;cm.opacity=.7+.3*Math.sin(t*2);pU.uT.value=t;if(opts.shift){const h=(t*.12)%1;cm.color.setHSL(h,1,.6);pU.uC.value.setHSL(h,1,.6)}
  rings.forEach((r,i)=>{const p=((t*.45+i/3)%1);r.scale.setScalar(.3+p*2.6*sc);r.material.opacity=(1-p)*.9});
  for(let i=0;i<N;i++){const q=v[i];const y=(q.y+t*q.s)%5;const a=q.a+t*.6;pos[i*3]=Math.cos(a)*q.r*(1-y/8);pos[i*3+1]=y;pos[i*3+2]=Math.sin(a)*q.r*(1-y/8)}geo.attributes.position.needsUpdate=true};
 return G}

// ---------- construction ----------
// ================= FORMES SIGNATURES : UNIQUES & MYTHIQUES =================
const GM=(col,op=1,k=1.8)=>new THREE.MeshBasicMaterial({color:new THREE.Color(col).multiplyScalar(k),toneMapped:false,transparent:true,opacity:op,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide});
const PM=(col,rough=.4,metal=.9,o={})=>new THREE.MeshPhysicalMaterial(Object.assign({color:col,roughness:rough,metalness:metal,map:grimeTex()},o));
const BONE=()=>new THREE.MeshStandardMaterial({color:0xcbbf9e,roughness:.7,map:grimeTex()});
const EMI=(col,i=1.5)=>new THREE.MeshStandardMaterial({color:col,emissive:col,emissiveIntensity:i,roughness:.3});
function shp(pts){const s=new THREE.Shape();s.moveTo(pts[0][0],pts[0][1]);for(let i=1;i<pts.length;i++)s.lineTo(pts[i][0],pts[i][1]);s.closePath();return s}
function plate(s,depth,mat,bev=.01){return M(extrude(s instanceof THREE.Shape?s:shp(s),depth,bev),mat)}
function tube(pts,r0,r1,mat,seg=40,rad=8){return M(taperTube(pts,r0,r1,seg,rad),mat)}
function eyeball(r,iris=0xb01020){const g=new THREE.Group();g.add(M(new THREE.SphereGeometry(r,14,10),new THREE.MeshStandardMaterial({color:0xe8dcc8,roughness:.25})));const ir=new THREE.Mesh(new THREE.CircleGeometry(r*.55,16),EMI(iris,1.2));ir.position.z=r*.98;g.add(ir);const pu=new THREE.Mesh(new THREE.CircleGeometry(r*.22,12),new THREE.MeshBasicMaterial({color:0x000000}));pu.scale.x=.45;pu.position.z=r*1.0;g.add(pu);return g}
function feather(len,w,mat){const s=new THREE.Shape();s.moveTo(0,0);s.quadraticCurveTo(w,len*.35,w*.4,len*.95);s.lineTo(0,len);s.lineTo(-w*.4,len*.95);s.quadraticCurveTo(-w,len*.35,0,0);return plate(s,.012,mat,.004)}
function wingPair(span,mat,n=6,glow=null){const g=new THREE.Group();for(const sx of[-1,1]){for(let i=0;i<n;i++){const u=i/(n-1);const f=feather(span*(.45+.55*Math.sin(u*Math.PI*.5+.4)),span*.12,mat);f.position.set(sx*span*.08*i/n,0,0);f.rotation.z=-sx*(.35+u*1.15);g.add(f);if(glow&&i%2===0){const gf=feather(span*.5,span*.1,glow);gf.position.copy(f.position);gf.rotation.copy(f.rotation);gf.position.z=.01;g.add(gf)}}}return g}
function bob(anim,o,amp=.04,sp=1.4,ph=0){const y0=o.position.y;anim.push(t=>{o.position.y=y0+Math.sin(t*sp+ph)*amp})}
function spin(anim,o,ax='y',sp=1){anim.push(t=>{o.rotation[ax]=t*sp})}
function wrapBands(g,y0,y1,r,mat,n=8){for(let i=0;i<n;i++){const b=M(new THREE.TorusGeometry(r,r*.22,5,16),mat);b.rotation.x=Math.PI/2+(i%2?.25:-.25);b.position.y=y0+(y1-y0)*(i+.5)/n;g.add(b)}}

const UNIQ={
// ---------- Croc bleu : croc de dragon de givre ----------
dague({g,m,anim}){const crys=PM(0xa8dcff,.04,0,{transparent:true,opacity:.88,emissive:0x2a6ab0,emissiveIntensity:.7,clearcoat:1,map:null});
 const s=new THREE.Shape();s.moveTo(-.085,.04);s.quadraticCurveTo(-.11,.45,.16,.86);s.quadraticCurveTo(.05,.5,.085,.04);s.closePath();const b=plate(s,.06,crys,.02);g.add(b);
 for(let i=0;i<6;i++){const u=i/6;const o=M(new THREE.OctahedronGeometry(.03+.02*(1-u)),crys);o.scale.set(.6,1.8,.6);o.position.set(-.09-.02*Math.sin(u*3)+u*.12,.12+u*.55,0);o.rotation.z=.6;g.add(o)}
 const sc=PM(0x2a3442,.35,.8);const jaw=M(new THREE.CylinderGeometry(.11,.08,.1,10),sc);jaw.position.y=.01;g.add(jaw);
 for(let i=0;i<10;i++){const a=i/10*6.283;const t2=M(new THREE.ConeGeometry(.016,.11,5),BONE());t2.position.set(Math.cos(a)*.095,.09,Math.sin(a)*.05);t2.rotation.set(Math.sin(a)*.4,0,-Math.cos(a)*.4);g.add(t2)}
 for(const sx of[-1,1])g.add(tube([V(sx*.08,.02,0),V(sx*.22,-.02,-.02),V(sx*.3,-.14,-.03),V(sx*.27,-.26,0)],.03,.004,sc));
 const gr=grip(m,.3,.04);g.add(gr);for(let i=0;i<7;i++){const sk=M(new THREE.SphereGeometry(.03,6,4),sc);sk.scale.set(1.6,.5,1.6);sk.position.y=-.03-i*.04;g.add(sk)}
 const orb=M(new THREE.SphereGeometry(.05,16,12),crys);orb.position.y=-.38;g.add(orb);for(let i=0;i<4;i++){const a=i/4*6.283;g.add(tube([V(Math.cos(a)*.02,-.32,Math.sin(a)*.02),V(Math.cos(a)*.07,-.36,Math.sin(a)*.07),V(Math.cos(a)*.04,-.43,Math.sin(a)*.04)],.012,.002,BONE(),12,5))}
 return '1h'},
// ---------- Dernier Soupir : lame noire au fil rouge ----------
epee_courte({g,m}){const black=PM(0x0a0a0d,.22,1,{clearcoat:.6,map:null});const red=GM(0xff1020,1,2.2);
 const pts=[[-.075,.04],[-.08,.7],[-.07,.98],[.05,1.12],[.085,.9],[.075,.04]];const b=plate(pts,.035,black,.006);g.add(b);
 const e=plate(pts,.004,red,.0);e.scale.set(1.12,1.025,1);g.add(e);
 const gd=new THREE.Group();g.add(gd);const s2=new THREE.Shape();s2.moveTo(-.2,0);s2.quadraticCurveTo(-.24,.14,-.13,.22);s2.lineTo(-.1,.05);s2.lineTo(.1,.05);s2.lineTo(.13,.22);s2.quadraticCurveTo(.24,.14,.2,0);s2.lineTo(.08,-.05);s2.lineTo(-.08,-.05);s2.closePath();gd.add(plate(s2,.05,black,.008));
 const gr=grip(m,.34,.04);gr.traverse(o=>{if(o.isMesh)o.material=PM(0x111114,.7,.2,{map:null})});g.add(gr);
 for(let i=0;i<6;i++){const d=M(new THREE.BoxGeometry(.06,.06,.1),new THREE.MeshStandardMaterial({color:0xd8d0c4,roughness:.9}));d.rotation.z=Math.PI/4;d.scale.set(.6,.6,1);d.position.set(0,-.04-i*.055,0);g.add(d)}
 const pm=M(new THREE.TorusGeometry(.04,.012,6,14),black);pm.position.y=-.4;g.add(pm);
 for(let i=0;i<9;i++){const l=M(new THREE.TorusGeometry(.03,.009,6,10),black);l.scale.y=1.4;l.position.set(Math.sin(i*.5)*.04,-.46-i*.06,Math.cos(i*.4)*.02);l.rotation.y=i%2?Math.PI/2:0;g.add(l)}
 return '1h'},
// ---------- Larme d'Yggdrasil : lame de jade, racines ----------
epee_longue({g,m,anim}){const jade=PM(0x2f8a58,.12,.1,{transparent:true,opacity:.92,emissive:0x0c4a24,emissiveIntensity:.8,clearcoat:1,map:null});const wood=new THREE.MeshStandardMaterial({color:0x3a2614,roughness:.85,map:grainTex()});const leafM=new THREE.MeshStandardMaterial({color:0x3f8a2a,roughness:.6,side:THREE.DoubleSide});
 const s=new THREE.Shape();s.moveTo(-.09,.06);s.quadraticCurveTo(-.17,.8,-.06,1.55);s.lineTo(0,1.72);s.lineTo(.06,1.55);s.quadraticCurveTo(.17,.8,.09,.06);s.closePath();g.add(plate(s,.04,jade,.012));
 const vein=new THREE.Line(new THREE.BufferGeometry().setFromPoints(Array.from({length:30},(_,i)=>V(Math.sin(i*.7)*.03,.1+i*.053,.03))),new THREE.LineBasicMaterial({color:0x9dffb0}));g.add(vein);const v2=vein.clone();v2.position.z=-.06;g.add(v2);
 for(let k=0;k<7;k++){const a=k/7*6.283;const pts=[V(0,.02,0),V(Math.cos(a)*.12,.06,Math.sin(a)*.06),V(Math.cos(a)*.24,-.02,Math.sin(a)*.1),V(Math.cos(a)*.26,-.12+.06*Math.sin(k),Math.sin(a)*.08)];g.add(tube(pts,.035,.006,wood,16,6))}
 for(const sz of[1,-1]){const pts=[];for(let i=0;i<14;i++){const u=i/13;pts.push(V(Math.sin(u*9)*.08*(1-u*.4),.04+u*.62,sz*.03))}g.add(tube(pts,.018,.005,wood,40,5));for(let i=2;i<13;i+=3){const lf=feather(.09,.05,leafM);lf.position.copy(pts[i]);lf.rotation.z=(i%2?1:-1)*1.1;g.add(lf)}}
 const tear=M(new THREE.SphereGeometry(.055,16,12),EMI(0x5aff8a,1.6));tear.scale.set(1,1.5,.6);tear.position.set(0,0,.05);g.add(tear);
 const gr=M(taperTube(Array.from({length:8},(_,i)=>V(Math.sin(i)*.01,-i*.06,Math.cos(i)*.01)),.05,.045,30,8),wood);g.add(gr);
 for(let i=0;i<5;i++){const a=i/5*6.283;g.add(tube([V(0,-.4,0),V(Math.cos(a)*.08,-.48,Math.sin(a)*.08),V(Math.cos(a)*.05,-.58,Math.sin(a)*.05)],.02,.004,wood,10,5))}
 const seed=M(new THREE.SphereGeometry(.04,12,10),jade);seed.position.y=-.5;g.add(seed);
 return '1h'},
// ---------- Croissant écarlate : lame aux yeux, branches ----------
sabre({g,m,anim}){const flesh=PM(0x5a0f22,.32,.75);const L=1.55,cv=.12;
 const s=new THREE.Shape();const n=24;const R1=[],L1=[];for(let i=0;i<=n;i++){const u=i/n;const w=.11*(1+.25*Math.sin(u*Math.PI))*(u>.85?(1-u)/.15:1);R1.push([w,u*L]);L1.push([-w*.75,u*L])}s.moveTo(L1[0][0],0);L1.forEach(p=>s.lineTo(p[0],p[1]));for(let i=n;i>=0;i--)s.lineTo(R1[i][0],R1[i][1]);
 const geo=extrude(s,.04,.01);bend(geo,L,cv);const b=M(geo,flesh);b.position.y=.04;g.add(b);
 const off=u=>cv*L*u*u;
 for(let i=0;i<7;i++){const u=.12+i*.11;const e=eyeball(.035,i%2?0xc81030:0xe0a020);e.position.set(off(u)+.01,.04+u*L,.03);g.add(e);const e2=eyeball(.035,0xc81030);e2.position.set(off(u)+.01,.04+u*L,-.03);e2.rotation.y=Math.PI;g.add(e2)}
 for(let k=0;k<3;k++){const u=.25+k*.22;const bs=new THREE.Shape();bs.moveTo(0,0);bs.quadraticCurveTo(-.02,.18,-.12,.34);bs.quadraticCurveTo(.02,.16,.06,-.02);bs.closePath();const br=plate(bs,.025,flesh,.006);br.position.set(off(u)-.08,.04+u*L,0);br.rotation.z=.5;br.scale.setScalar(1-k*.15);g.add(br)}
 const veinM=EMI(0xff2040,1.2);for(const sz of[1,-1]){const pts=[];for(let i=0;i<16;i++){const u=i/15*.9;pts.push(V(off(u)+Math.sin(i*1.3)*.03,.06+u*L,sz*.026))}g.add(tube(pts,.007,.003,veinM,40,4))}
 const ts=M(new THREE.CylinderGeometry(.15,.15,.04,6),PM(0x1a0a12,.4,.8));ts.position.y=.02;g.add(ts);for(let i=0;i<6;i++){const a=i/6*6.283;const e=eyeball(.025);e.position.set(Math.cos(a)*.1,.02,Math.sin(a)*.1);e.rotation.y=-a+Math.PI/2;g.add(e)}
 const gr=grip(m,.42,.042);gr.traverse(o=>{if(o.isMesh)o.material=PM(0x2a0a2a,.8,.1,{map:null})});g.add(gr);const pm=eyeball(.04,0xe0a020);pm.position.y=-.46;pm.rotation.x=Math.PI/2;g.add(pm);
 return '1h'},
// ---------- Aiguille de la Fileuse : aiguille et fils d'or ----------
rapiere({g,m,anim}){const silver=PM(0xdfe3ea,.12,1,{map:null});const gold=PM(0xe0b860,.2,1,{map:null});
 const bl=M(new THREE.ConeGeometry(.018,1.75,10),silver);bl.position.y=.95;g.add(bl);
 const eye=M(new THREE.TorusGeometry(.03,.01,6,16),gold);eye.scale.y=2.2;eye.position.y=.2;g.add(eye);
 const thread=GM(0xffd27a,.9,2);for(let k=0;k<3;k++){const ln=new THREE.Line(new THREE.BufferGeometry().setFromPoints(Array.from({length:30},()=>V(0,0,0))),new THREE.LineBasicMaterial({color:new THREE.Color(2,1.6,.8),toneMapped:false,transparent:true,blending:THREE.AdditiveBlending}));g.add(ln);anim.push(t=>{const pa=ln.geometry.attributes.position;for(let i=0;i<30;i++){const u=i/29;pa.setXYZ(i,Math.sin(u*8+t*2+k*2)*.06*u+(k-1)*.03*u,.2+u*1.7,Math.cos(u*6+t*1.6+k)*.08*u)}pa.needsUpdate=true})}
 for(let k=0;k<7;k++){const a=(k/6-.5)*2.2;const pts=[V(0,.02,0),V(Math.sin(a)*.16,-.05,Math.cos(a)*.14),V(Math.sin(a)*.2,-.22,Math.cos(a)*.17),V(Math.sin(a)*.08,-.38,Math.cos(a)*.08),V(0,-.42,0)];g.add(tube(pts,.009,.009,k%2?gold:silver,30,5))}
 const cup=M(new THREE.SphereGeometry(.12,20,10,0,6.3,0,1.2),silver);cup.material=silver.clone();cup.material.side=THREE.DoubleSide;cup.rotation.x=Math.PI;cup.position.y=.06;g.add(cup);
 const gr=grip(m,.34,.035);g.add(gr);wrapBands(g,-.34,0,.048,gold,10);
 const sp=new THREE.Group();sp.position.y=-.5;g.add(sp);sp.add(M(new THREE.CylinderGeometry(.02,.02,.2,8),gold));for(let i=0;i<6;i++){const t2=M(new THREE.TorusGeometry(.03+.008*Math.sin(i),.012,6,16),EMI(0xffd27a,.8));t2.rotation.x=Math.PI/2;t2.position.y=-.06+i*.022;sp.add(t2)}spin(anim,sp,'y',1.2);
 return '1h'},
// ---------- Fendeuse de Montagnes : hache naine de pierre et de magma ----------
hache({g,m,anim}){const stone=PM(0x3a342e,.75,.3);const iron=PM(0x2a2a2e,.4,.9);const gold=PM(0xc8963c,.3,1);const lava=GM(0xff7a20,1,2);
 g.add(M(new THREE.CylinderGeometry(.05,.06,1.3,12),new THREE.MeshStandardMaterial({color:0x2c1c10,roughness:.8,map:grainTex()})).translateY(.35));wrapBands(g,-.25,.3,.065,iron,5);
 const hd=new THREE.Group();hd.position.y=.82;g.add(hd);
 const s=new THREE.Shape();s.moveTo(.05,.15);s.lineTo(.22,.2);s.quadraticCurveTo(.48,.42,.62,.34);s.quadraticCurveTo(.72,.0,.6,-.42);s.quadraticCurveTo(.4,-.38,.3,-.52);s.lineTo(.22,-.3);s.quadraticCurveTo(.2,-.12,.05,-.12);s.closePath();const hole=new THREE.Path();hole.absarc(.3,.0,.06,0,6.283,true);s.holes.push(hole);hd.add(plate(s,.09,stone,.02));
 const edge=new THREE.Shape();edge.moveTo(.6,.36);edge.quadraticCurveTo(.76,0,.62,-.44);edge.lineTo(.56,-.4);edge.quadraticCurveTo(.68,0,.55,.33);edge.closePath();hd.add(plate(edge,.05,iron,.008));
 for(const sz of[1,-1]){const cr=new THREE.Line(new THREE.BufferGeometry().setFromPoints([V(.1,.05,0),V(.2,.0,0),V(.25,.12,0),V(.38,.08,0),V(.45,.2,0),V(.5,-.1,0),V(.42,-.25,0)]),new THREE.LineBasicMaterial({color:new THREE.Color(3,1.4,.3),toneMapped:false}));cr.position.z=sz*.066;hd.add(cr)}
 hd.add(M(new THREE.BoxGeometry(.16,.34,.18),iron));for(let i=0;i<3;i++){const c=M(new THREE.ConeGeometry(.06+i*.02,.16+i*.07,5),stone);c.rotation.z=Math.PI/2;c.position.set(-.12-i*.03,(i-1)*.11,0);hd.add(c)}
 const pk=M(new THREE.ConeGeometry(.07,.28,5),stone);pk.position.y=.28;hd.add(pk);
 for(const y of[.17,-.17]){const b=M(new THREE.TorusGeometry(.1,.02,6,4),gold);b.rotation.x=Math.PI/2;b.position.y=y;hd.add(b)}
 const core=M(new THREE.SphereGeometry(.05,12,10),lava);core.position.set(.3,0,0);hd.add(core);anim.push(t=>{core.scale.setScalar(1+.2*Math.sin(t*3))});
 const pm=M(new THREE.DodecahedronGeometry(.08),stone);pm.position.y=-.33;g.add(pm);
 return '1h'},
// ---------- Jugement de l'Aube : masse-soleil ----------
masse({g,m,anim}){const gold=PM(0xe8c070,.2,1,{map:null});const white=PM(0xf4efe4,.25,.8);
 g.add(M(new THREE.CylinderGeometry(.04,.05,1.0,12),white).translateY(.25));wrapBands(g,-.2,.2,.055,gold,6);
 const hd=new THREE.Group();hd.position.y=.88;g.add(hd);const core=M(new THREE.SphereGeometry(.1,20,16),EMI(0xfff0b0,2.5));hd.add(core);
 const cage=new THREE.Group();hd.add(cage);for(let i=0;i<3;i++){const t2=M(new THREE.TorusGeometry(.14,.012,6,30),gold);t2.rotation.set(i*1.05,i*.5,0);cage.add(t2)}
 const rays=new THREE.Group();hd.add(rays);const N=14;for(let i=0;i<N;i++){const phi=Math.acos(1-2*(i+.5)/N),th=i*2.4;const dir=V(Math.sin(phi)*Math.cos(th),Math.cos(phi),Math.sin(phi)*Math.sin(th));const r2=new THREE.Group();const f=plate([[-.035,0],[0,.22],[.035,0]],.02,gold,.004);f.position.y=.12;r2.add(f);r2.quaternion.setFromUnitVectors(V(0,1,0),dir);rays.add(r2)}
 spin(anim,rays,'y',.6);spin(anim,cage,'x',.9);
 const halo=M(new THREE.TorusGeometry(.42,.012,8,64),GM(0xffe8a0,.8));hd.add(halo);anim.push(t=>{halo.rotation.z=t*.5;halo.scale.setScalar(1+.04*Math.sin(t*2))});
 const pm=M(new THREE.OctahedronGeometry(.06),gold);pm.position.y=-.3;g.add(pm);
 return '1h'},
// ---------- Glas des Neuf Cercles : cloche de feu ----------
fleau({g,m,anim}){const iron=PM(0x26201e,.55,.85);const fire=GM(0xff5a10,1,2.2);
 const gr=grip(m,.5,.045);g.add(gr);g.add(pommel(m,-.54));const cap=M(new THREE.CylinderGeometry(.06,.05,.12,10),iron);cap.position.y=.06;g.add(cap);
 const arc=[];for(let i=0;i<=12;i++){const u=i/12;arc.push(V(Math.sin(u*1.4)*.42,.12+Math.sin(u*Math.PI*.55)*.75,0))}
 for(let i=0;i<12;i++){const p=arc[i];const l=M(new THREE.TorusGeometry(.03,.01,6,12),iron);l.scale.y=1.4;l.position.copy(p);l.rotation.y=i%2?Math.PI/2:0;l.lookAt(arc[i+1]);g.add(l);if(i<9&&i%1===0){const rr=M(new THREE.TorusGeometry(.045,.006,5,14),EMI(0xff6a20,.9));rr.position.copy(p);rr.rotation.x=Math.PI/2;if(i>1)g.add(rr)}}
 const bell=new THREE.Group();const end=arc[12];bell.position.copy(end);g.add(bell);
 const prof=[];for(let i=0;i<=14;i++){const u=i/14;prof.push(new THREE.Vector2(.06+.18*Math.pow(u,1.6)+(u>.9?.03:0),-u*.34))}const bg=new THREE.LatheGeometry(prof,20);const bm=M(bg,iron);bm.material=iron.clone();bm.material.side=THREE.DoubleSide;bell.add(bm);
 for(let i=0;i<10;i++){const a=i/10*6.283;const sp=M(new THREE.ConeGeometry(.025,.13,5),iron);sp.position.set(Math.cos(a)*.17,-.22,Math.sin(a)*.17);sp.lookAt(Math.cos(a)*2,-.22,Math.sin(a)*2);sp.rotateX(Math.PI/2);bell.add(sp)}
 const inner=M(new THREE.SphereGeometry(.12,12,10),fire);inner.position.y=-.24;inner.scale.y=.7;bell.add(inner);const sk=skull(m,.06);sk.position.y=-.34;bell.add(sk);
 const top=M(new THREE.TorusGeometry(.04,.012,6,12),iron);top.position.y=.02;bell.add(top);
 anim.push(t=>{bell.rotation.z=Math.sin(t*1.8)*.18;bell.rotation.x=Math.cos(t*1.3)*.1;inner.material.opacity=.7+.3*Math.sin(t*7)});
 return '1h'},
// ---------- Moisson d'Hel : kusarigama d'os ----------
faucille({g,m,anim}){const bone=BONE();const steel=PM(0xbfc8c0,.3,.7,{emissive:0x1a3a2a,emissiveIntensity:.5});
 g.add(tube([V(0,-.42,0),V(.01,-.2,0),V(-.01,0,0),V(0,.12,0)],.04,.03,bone,20,8));for(const y of[-.42,.1]){const k=M(new THREE.SphereGeometry(.05,10,8),bone);k.position.y=y;k.scale.set(1.3,.8,1);g.add(k)}
 for(let f=0;f<4;f++){const x=-.04+f*.027;g.add(tube([V(x,.12,.02),V(x,.2,.05),V(x-.02,.27,.02),V(x-.03,.27,-.02)],.012,.007,bone,10,5))}g.add(tube([V(.04,.12,0),V(.07,.18,-.03),V(.05,.25,-.04)],.013,.007,bone,8,5));
 const s=new THREE.Shape();s.moveTo(-.04,.18);s.quadraticCurveTo(-.1,.62,-.62,.66);s.quadraticCurveTo(-.86,.6,-.95,.42);s.quadraticCurveTo(-.7,.52,-.48,.5);s.quadraticCurveTo(-.12,.45,.04,.2);s.closePath();const bl=plate(s,.025,steel,.006);g.add(bl);
 for(let i=0;i<6;i++){const u=i/6;const rib=tube([V(-.08-u*.7,.36+Math.sin(u*2.8)*.2,0),V(-.12-u*.72,.27+Math.sin(u*2.8)*.2,0)],.012,.004,bone,6,4);g.add(rib)}
 const edge=new THREE.Line(new THREE.BufferGeometry().setFromPoints(new THREE.QuadraticBezierCurve(new THREE.Vector2(-.95,.42),new THREE.Vector2(-.7,.52),new THREE.Vector2(-.48,.5)).getPoints(12).map(p=>V(p.x,p.y,0))),new THREE.LineBasicMaterial({color:new THREE.Color(.6,2.4,1.2),toneMapped:false}));g.add(edge);
 const chain=[];for(let i=0;i<16;i++){const u=i/15;chain.push(V(Math.sin(u*3)*.15,-.48-u*.75,Math.cos(u*2)*.06))}chain.forEach((p,i)=>{const l=M(new THREE.TorusGeometry(.026,.008,6,10),PM(0x3a3a3a,.5,.9));l.scale.y=1.4;l.position.copy(p);l.rotation.y=i%2?Math.PI/2:0;g.add(l)});
 const sk=skull(m,.07);sk.position.copy(chain[15]).add(V(0,-.08,0));g.add(sk);const ey=GM(0x7affb0,1,2);for(const sx of[-1,1]){const e=new THREE.Mesh(new THREE.SphereGeometry(.015,6,6),ey);e.position.copy(sk.position).add(V(sx*.026,0,.07));g.add(e)}
 return '1h'},
// ---------- Langue de l'Orage : épée-serpent segmentée ----------
fouet({g,m,anim}){const scale=PM(0x2a6a6a,.25,.9);const gold=PM(0xd8a848,.25,1);const bolt=GM(0x9fd8ff,1,2.4);
 const gr=grip(m,.42,.04);g.add(gr);g.add(pommel(m,-.46,.9));
 const dh=new THREE.Group();dh.position.y=.04;g.add(dh);dh.add(M(new THREE.ConeGeometry(.08,.2,6),scale).translateY(.06));for(const sx of[-1,1]){dh.add(tube([V(sx*.05,.05,0),V(sx*.14,-.02,-.04),V(sx*.2,-.12,-.08)],.025,.003,gold,12,5))}
 const pts=[];for(let i=0;i<=40;i++){const u=i/40;pts.push(V(Math.sin(u*5.5)*.32*u,.12+u*1.75,Math.cos(u*4)*.14*u))}const curve=new THREE.CatmullRomCurve3(pts);
 const cab=M(new THREE.TubeGeometry(curve,120,.008,5,false),bolt);g.add(cab);
 const segs=[];for(let i=0;i<14;i++){const u=.02+i*.07;const p=curve.getPointAt(u),tg=curve.getTangentAt(u);const sg=new THREE.Group();const sc=1-i*.025;const s2=shp([[-.07*sc,0],[-.1*sc,.06],[-.055*sc,.1],[0,.16*sc],[.055*sc,.1],[.12*sc,.05],[.07*sc,0],[0,.03]]);sg.add(plate(s2,.025,i%3===0?gold:scale,.006));sg.position.copy(p);sg.quaternion.setFromUnitVectors(V(0,1,0),tg);g.add(sg);segs.push(sg)}
 const tip=plate([[-.06,0],[0,.26],[.06,0],[0,.04]],.03,gold,.006);const pE=curve.getPointAt(1),tE=curve.getTangentAt(1);tip.position.copy(pE);tip.quaternion.setFromUnitVectors(V(0,1,0),tE);g.add(tip);
 anim.push(t=>{cab.material.opacity=.5+.5*Math.abs(Math.sin(t*11)*Math.sin(t*3.7));segs.forEach((s3,i)=>{s3.rotation.z+=Math.sin(t*2+i)*.002})});
 return '1h'},
// ---------- Brindille de Circé : baguette au serpent et gemme changeante ----------
baguette({g,m,anim}){const ebony=new THREE.MeshStandardMaterial({color:0x14100e,roughness:.35});const gold=PM(0xd8b050,.2,1,{map:null});
 const pts=[];for(let i=0;i<=20;i++){const u=i/20;pts.push(V(Math.sin(u*14)*.012,-.35+u*.9,Math.cos(u*14)*.012))}g.add(tube(pts,.03,.012,ebony,60,8));
 const sn=[];for(let i=0;i<=60;i++){const u=i/60;const a=u*6.283*3.2;sn.push(V(Math.cos(a)*(.035-.01*u),-.28+u*.78,Math.sin(a)*(.035-.01*u)))}g.add(tube(sn,.008,.014,gold,120,6));const hd=M(new THREE.SphereGeometry(.022,10,8),gold);hd.scale.set(1,.7,1.6);hd.position.copy(sn[60]);g.add(hd);
 const cr=new THREE.Shape();cr.absarc(0,0,.09,-.3,Math.PI+.3,false);cr.absarc(0,.025,.075,Math.PI+.2,-.2,true);const c=plate(cr,.01,gold,.004);c.position.y=.62;g.add(c);
 const gemM=PM(0xffffff,.05,0,{emissive:0xff40ff,emissiveIntensity:1.4,map:null,transparent:true,opacity:.95});const gems=[new THREE.OctahedronGeometry(.045),new THREE.IcosahedronGeometry(.045),new THREE.TetrahedronGeometry(.055),new THREE.BoxGeometry(.06,.06,.06),new THREE.TorusKnotGeometry(.03,.01,40,6)].map(gg=>{const o=M(gg,gemM);o.position.y=.66;g.add(o);return o});
 anim.push(t=>{const k=Math.floor(t*.9)%gems.length;const f=(t*.9)%1;gems.forEach((o,i)=>{o.visible=i===k;o.scale.setScalar(f<.15?f/.15:f>.85?(1-f)/.15:1);o.rotation.set(t,t*1.3,0)});gemM.emissive.setHSL((t*.2)%1,1,.5)});
 return '1h'},
// ---------- Égide de Méduse : bouclier-miroir à la gorgone ----------
bouclier({g,m,anim}){const mirror=PM(0xe8eef4,.03,1,{map:null,clearcoat:1});const bronze=PM(0x8a6a3a,.35,1);const eyeM=GM(0x40ff80,1,2.4);
 const disc=M(new THREE.CylinderGeometry(.68,.66,.06,64),mirror);disc.rotation.x=Math.PI/2;g.add(disc);const rim=M(new THREE.TorusGeometry(.68,.04,10,64),bronze);g.add(rim);
 for(let i=0;i<16;i++){const a=i/16*6.283;const sh=M(new THREE.SphereGeometry(.035,8,6),bronze);sh.scale.set(1,1.4,.7);sh.position.set(Math.cos(a)*.7,Math.sin(a)*.7,.03);sh.rotation.z=a-Math.PI/2;g.add(sh)}
 const face=M(new THREE.SphereGeometry(.17,24,16,0,6.3,0,1.5),bronze);face.rotation.x=Math.PI/2;face.scale.set(1,1.15,.7);face.position.z=.03;g.add(face);
 const eyes=[];for(const sx of[-1,1]){const e=new THREE.Mesh(new THREE.SphereGeometry(.028,10,8),eyeM);e.position.set(sx*.06,.04,.14);g.add(e);eyes.push(e)}const mo=M(new THREE.BoxGeometry(.1,.02,.03),new THREE.MeshBasicMaterial({color:0x000}));mo.position.set(0,-.08,.13);g.add(mo);
 const snakes=[];for(let k=0;k<14;k++){const a=k/14*6.283+.1;const pts=[];for(let i=0;i<12;i++){const u=i/11;const r2=.14+u*.42;const w=Math.sin(u*9+k)*.08;pts.push(V(Math.cos(a)*r2-Math.sin(a)*w,Math.sin(a)*r2+Math.cos(a)*w,.05+.05*Math.sin(u*Math.PI)))}const sn=tube(pts,.022,.012,bronze,30,6);g.add(sn);const h=M(new THREE.SphereGeometry(.026,8,6),bronze);h.scale.set(1,1.5,.8);h.position.copy(pts[11]);h.rotation.z=a-Math.PI/2;g.add(h);const ey=new THREE.Mesh(new THREE.SphereGeometry(.007,4,4),eyeM);ey.position.copy(pts[11]).add(V(0,0,.02));g.add(ey);snakes.push(sn)}
 anim.push(t=>{eyeM.opacity=.6+.4*Math.sin(t*2.5)});
 g.scale.setScalar(1.2);return 'shield'},
// ---------- Tranche-Démon : la Dragon Slayer ----------
espadon({g,m,anim}){const iron=new THREE.MeshPhysicalMaterial({color:0x5a5a62,roughness:.58,metalness:.9,map:grimeTex(),roughnessMap:grainTex(),bumpMap:grainTex(),bumpScale:.04});
 const L=2.75,W=.25;const s=new THREE.Shape();const R2=[],L2=[];const n=28;for(let i=0;i<=n;i++){const u=i/n;const y=.06+u*(L-.42);let wr=W,wl=W;if(i>1&&i<n&&rnd()<.35)wr-=R(.008,.03);if(i>1&&i<n&&rnd()<.3)wl-=R(.008,.03);R2.push([wr,y]);L2.push([-wl,y])}
 s.moveTo(L2[0][0],L2[0][1]);L2.forEach(p=>s.lineTo(p[0],p[1]));s.lineTo(-W*.62,L-.2);s.lineTo(-W*.08,L);s.lineTo(W*.12,L-.02);s.lineTo(W*.7,L-.2);for(let i=n;i>=0;i--)s.lineTo(R2[i][0],R2[i][1]);
 const geo=new THREE.ExtrudeGeometry(s,{depth:.05,bevelEnabled:true,bevelThickness:.035,bevelSize:.028,bevelSegments:3,curveSegments:4});geo.translate(0,0,-.025);const b=M(geo,iron);g.add(b);
 g.add(bloodDecal(L*.9,W*1.9,.065));const bd2=bloodDecal(L*.7,W*1.6,.065);bd2.position.y=.5;g.add(bd2);
 const gd=M(new THREE.BoxGeometry(.74,.11,.16),iron);gd.position.y=.0;g.add(gd);for(const sx of[-1,1]){const e=M(new THREE.BoxGeometry(.06,.15,.19),iron);e.position.x=sx*.38;g.add(e)}
 const col=M(new THREE.BoxGeometry(.2,.07,.13),iron);col.position.y=-.08;g.add(col);
 const gl=.62;const core=M(new THREE.CylinderGeometry(.055,.058,gl,12),new THREE.MeshStandardMaterial({color:0x1c1714,roughness:.9}));core.position.y=-.11-gl/2;g.add(core);
 const wrapM=new THREE.MeshStandardMaterial({color:0x2e241c,roughness:.95,map:grainTex()});for(let i=0;i<11;i++){const w2=M(new THREE.TorusGeometry(.06,.016,5,16),wrapM);w2.rotation.x=Math.PI/2+(i%2?.3:-.3);w2.position.y=-.14-i*gl/11;g.add(w2)}
 const pm=M(new THREE.CylinderGeometry(.075,.075,.07,14),iron);pm.position.y=-.14-gl;g.add(pm);const pm2=M(new THREE.SphereGeometry(.06,12,8,0,6.3,0,1.6),iron);pm2.rotation.x=Math.PI;pm2.position.y=-.17-gl;g.add(pm2);
 const bnd=bandage(m,.12,.12);bnd.position.y=-.3;g.add(bnd);
 return '2h'},
// ---------- Murasame des Brumes : nodachi de l'eau ----------
katana({g,m,anim}){const steel=PM(0x1a2232,.18,1,{map:null,clearcoat:.8});const gold=PM(0xc8a050,.25,1);const L=2.05,cv=.07;
 const s=new THREE.Shape();s.moveTo(-.045,0);s.lineTo(-.045,L*.93);s.quadraticCurveTo(-.03,L,.02,L*1.01);s.quadraticCurveTo(.05,L*.95,.05,L*.88);s.lineTo(.05,0);s.closePath();const geo=extrude(s,.026,.006);bend(geo,L,cv);const b=M(geo,steel);b.position.y=.07;g.add(b);
 const hm=[];for(let i=0;i<=60;i++){const u=i/60*.9;hm.push(V(cv*L*u*u+.018+.012*Math.sin(u*40),.07+u*L,0))}for(const sz of[1,-1]){const hamon=tube(hm.map(p=>V(p.x,p.y,sz*.02)),.006,.004,GM(0x5ac8ff,.9,2.4),120,4);g.add(hamon)}
 const hb=M(new THREE.BoxGeometry(.11,.08,.06),gold);hb.position.y=.07;g.add(hb);
 const ts=new THREE.Shape();for(let i=0;i<=48;i++){const a=i/48*6.283;const r2=.15+.025*Math.sin(a*8)+(Math.sin(a*8)>.7?.02:0);const x=Math.cos(a)*r2,y=Math.sin(a)*r2*.85;i?ts.lineTo(x,y):ts.moveTo(x,y)}const tsu=plate(ts,.03,PM(0x101826,.4,.9),.006);tsu.rotation.x=Math.PI/2;tsu.position.y=.02;g.add(tsu);
 const gl=.6;const core=M(new THREE.CylinderGeometry(.045,.045,gl,10),new THREE.MeshStandardMaterial({color:0x0e1626,roughness:.8}));core.position.y=-gl/2;g.add(core);for(let i=0;i<9;i++){const d=M(new THREE.BoxGeometry(.05,.05,.1),new THREE.MeshStandardMaterial({color:0x2a5a9a,roughness:.7}));d.rotation.z=Math.PI/4;d.scale.set(.7,.7,1);d.position.y=-.04-i*.065;g.add(d)}
 const ks=M(new THREE.CylinderGeometry(.05,.045,.05,10),gold);ks.position.y=-gl;g.add(ks);const ts2=ribbon(m,.5);ts2.traverse(o=>{if(o.isMesh)o.material=new THREE.MeshStandardMaterial({color:0x1a4a8a,roughness:.9,side:THREE.DoubleSide})});ts2.position.y=-gl-.02;g.add(ts2);
 const drops=[];const dm=PM(0xbfe6ff,.02,0,{map:null,transparent:true,opacity:.8,emissive:0x2a7ab0,emissiveIntensity:.6});for(let i=0;i<6;i++){const d=M(new THREE.SphereGeometry(.018,8,6),dm);d.scale.y=1.6;g.add(d);drops.push({d,ph:i/6})}
 anim.push(t=>{drops.forEach(o=>{const f=(t*.5+o.ph)%1;const u=.3+o.ph*.6;o.d.position.set(cv*L*u*u+.05,.07+u*L-f*.9,0);o.d.material.opacity=.8*(1-f)})});
 return '2h'},
// ---------- Couperet de Vif-Argent : grande hache de métal liquide ----------
grande_hache({g,m,anim}){const chrome=PM(0xeaf0f6,.03,1,{map:null,clearcoat:1});const dark=PM(0x1e1e24,.4,.9);
 g.add(M(new THREE.CylinderGeometry(.055,.062,2.4,14),dark).translateY(.55));for(let i=0;i<6;i++){const r2=M(new THREE.TorusGeometry(.066,.014,6,18),chrome);r2.rotation.x=Math.PI/2;r2.position.y=-.5+i*.38;g.add(r2)}
 const hd=new THREE.Group();hd.position.y=1.55;g.add(hd);const heads=[];for(const sx of[1,-1]){const s=new THREE.Shape();s.moveTo(.06,.18);s.quadraticCurveTo(.35,.22,.62,.52);s.quadraticCurveTo(.86,.05,.66,-.56);s.quadraticCurveTo(.35,-.24,.06,-.2);s.closePath();const h=plate(s,.07,chrome,.025);h.scale.x=sx*(sx>0?1:.75);hd.add(h);heads.push(h)}
 hd.add(M(new THREE.SphereGeometry(.13,20,16),chrome));const tip=M(new THREE.ConeGeometry(.06,.42,12),chrome);tip.position.y=.32;hd.add(tip);
 const drips=[];for(let i=0;i<7;i++){const d=M(new THREE.SphereGeometry(.03,12,10),chrome);const sx=i<4?1:-.75;d.position.set(sx*(.3+i%4*.1),-.32-(i%3)*.05,0);hd.add(d);drips.push({d,y0:d.position.y,ph:i})}
 const orb=[];for(let i=0;i<10;i++){const d=M(new THREE.SphereGeometry(.02+.02*Math.random(),12,10),chrome);hd.add(d);orb.push({d,a:i/10*6.283,r:.5+.2*Math.random(),y:(Math.random()-.5)*.8})}
 anim.push(t=>{heads.forEach((h,i)=>{h.scale.y=1+.04*Math.sin(t*2.2+i);h.position.x=.01*Math.sin(t*3+i)});drips.forEach(o=>{const f=(t*.35+o.ph*.17)%1;o.d.scale.set(1-f*.3,1+f*2.2,1-f*.3);o.d.position.y=o.y0-f*.18});orb.forEach(o=>{const a=o.a+t*.7;o.d.position.set(Math.cos(a)*o.r,o.y+Math.sin(t*1.5+o.a)*.06,Math.sin(a)*o.r*.5)})});
 const pm=M(new THREE.SphereGeometry(.08,14,10),chrome);pm.position.y=-.68;g.add(pm);
 return '2h'},
// ---------- Poing d'Ymir : marteau-poing de géant gelé ----------
marteau({g,m,anim}){const bone=BONE();const stone=PM(0x8a9cae,.55,.15);const ice=PM(0xc8eaff,.03,0,{map:null,transparent:true,opacity:.75,emissive:0x2a6aa0,emissiveIntensity:.5,clearcoat:1});const iron=PM(0x2e3036,.4,.9);
 g.add(tube([V(0,-.6,0),V(.02,.3,0),V(-.01,1.2,0),V(0,1.55,0)],.06,.05,bone,30,10));for(const y of[-.55,.4,1.1]){const k=M(new THREE.SphereGeometry(.08,10,8),bone);k.scale.set(1.2,.7,1.1);k.position.y=y;g.add(k)}wrapBands(g,-.4,.2,.07,new THREE.MeshStandardMaterial({color:0x3a2a1c,roughness:.95}),7);
 const fist=new THREE.Group();fist.position.y=1.82;g.add(fist);const cuff=M(new THREE.CylinderGeometry(.22,.26,.22,8),iron);cuff.position.y=-.26;fist.add(cuff);
 const palm=M(new THREE.BoxGeometry(.48,.42,.42),stone);fist.add(palm);
 for(let i=0;i<4;i++){const y=.15-i*.105;const f=M(new THREE.CapsuleGeometry(.055,.3,4,10),stone);f.rotation.z=Math.PI/2;f.position.set(.08,y,.2);fist.add(f);const kn=M(new THREE.SphereGeometry(.06,10,8),stone);kn.position.set(.26,y,.17);fist.add(kn)}
 const th=M(new THREE.CapsuleGeometry(.06,.26,4,10),stone);th.position.set(.06,-.18,.26);th.rotation.z=Math.PI/2.4;fist.add(th);
 for(let i=0;i<14;i++){const c=M(new THREE.OctahedronGeometry(.05+Math.random()*.06),ice);c.scale.y=2+Math.random()*1.5;c.position.set((Math.random()-.5)*.5,(Math.random()-.3)*.45,(Math.random()-.5)*.45);c.position.setLength(.3);c.lookAt(c.position.clone().multiplyScalar(2));c.rotateX(Math.PI/2);fist.add(c)}
 for(let i=0;i<5;i++){const r=M(new THREE.TorusGeometry(.27,.01,4,24),GM(0x8ad8ff,.7));r.rotation.x=Math.PI/2;r.position.y=-.26+i*.002;r.scale.setScalar(.95+i*.04);if(i===0)fist.add(r)}
 const pm=M(new THREE.DodecahedronGeometry(.1),ice);pm.position.y=-.68;g.add(pm);
 return '2h'},
// ---------- Lance du Ciel Fendu : lance en double hélice ----------
lance({g,m,anim}){const gold=PM(0xe8d090,.18,1,{map:null});const dark=PM(0x2a2430,.4,.9);const H0=-.6,H1=1.9,T=2.9;
 for(let k=0;k<2;k++){const pts=[];for(let i=0;i<=80;i++){const u=i/80;const y=H0+u*(T-H0);let r2=.035,a=u*6.283*9+k*Math.PI;if(y>H1){const v=(y-H1)/(T-H1);r2=.035+Math.sin(v*Math.PI*.8)*.16;a=6.283*9*((H1-H0)/(T-H0))+k*Math.PI}pts.push(V(Math.cos(a)*r2,y,Math.sin(a)*r2*.4))}g.add(tube(pts,.035,.006,gold,200,8))}
 g.add(M(new THREE.CylinderGeometry(.02,.02,H1-H0,8),dark).translateY((H0+H1)/2));
 const col=M(new THREE.CylinderGeometry(.08,.06,.16,10),dark);col.position.y=H1-.05;g.add(col);for(const sx of[-1,1]){const w=wingPair(.4,gold,4);w.scale.set(.5,.6,1);w.position.set(0,H1-.05,0);if(sx<0)w.rotation.y=Math.PI/2;g.add(w)}
 const arcs=[];for(let k=0;k<3;k++){const ln=new THREE.Line(new THREE.BufferGeometry().setFromPoints(Array.from({length:8},()=>V(0,0,0))),new THREE.LineBasicMaterial({color:new THREE.Color(2.4,2.2,1),toneMapped:false}));g.add(ln);arcs.push(ln)}
 anim.push(t=>{arcs.forEach((ln,k)=>{const on=Math.sin(t*15+k*2)>.2;ln.visible=on;if(!on)return;const pa=ln.geometry.attributes.position;const y=H1+.2+Math.random()*.6;for(let i=0;i<8;i++){const u=i/7;pa.setXYZ(i,-.14+u*.28,y+(Math.random()-.5)*.08,(Math.random()-.5)*.05)}pa.needsUpdate=true})});
 const pm=M(new THREE.ConeGeometry(.05,.25,8),gold);pm.rotation.x=Math.PI;pm.position.y=H0-.1;g.add(pm);
 return '2h'},
// ---------- Garde des Mille Portes : hallebarde aux clés et aux épines ----------
hallebarde({g,m,anim}){const iron=PM(0x2c3030,.45,.9);const vine=new THREE.MeshStandardMaterial({color:0x1e2a14,roughness:.8});const bronze=PM(0x9a7a40,.3,1);const thornM=new THREE.MeshStandardMaterial({color:0x3a2a1a,roughness:.6});
 g.add(M(new THREE.CylinderGeometry(.045,.05,2.9,10),iron).translateY(.75));
 const vp=[];for(let i=0;i<=120;i++){const u=i/120;const a=u*6.283*10;vp.push(V(Math.cos(a)*.06,-.6+u*2.6,Math.sin(a)*.06))}g.add(tube(vp,.016,.01,vine,300,5));for(let i=0;i<40;i++){const p=vp[3*i];const th=M(new THREE.ConeGeometry(.012,.07,4),thornM);th.position.copy(p).multiplyScalar(1);th.position.x*=1.4;th.position.z*=1.4;th.lookAt(V(p.x*3,p.y,p.z*3));th.rotateX(Math.PI/2);g.add(th)}
 const hd=new THREE.Group();hd.position.y=2.15;g.add(hd);
 const s=new THREE.Shape();s.moveTo(.04,.22);s.quadraticCurveTo(.3,.3,.52,.48);s.quadraticCurveTo(.66,.0,.52,-.48);s.quadraticCurveTo(.3,-.2,.04,-.2);s.closePath();const kh=new THREE.Path();kh.absarc(.3,.06,.06,0,6.283,true);s.holes.push(kh);const kh2=new THREE.Path();kh2.moveTo(.28,.0);kh2.lineTo(.26,-.14);kh2.lineTo(.34,-.14);kh2.lineTo(.32,0);kh2.closePath();s.holes.push(kh2);hd.add(plate(s,.05,iron,.01));
 const fr=new THREE.Line(new THREE.BufferGeometry().setFromPoints([V(.3,.18,.04),V(.42,.18,.04),V(.42,-.2,.04),V(.18,-.2,.04),V(.18,.18,.04),V(.3,.18,.04)]),new THREE.LineBasicMaterial({color:0xb89a50}));hd.add(fr);
 const sp=plate([[-.05,0],[0,.6],[.05,0]],.04,iron,.01);sp.position.y=.18;hd.add(sp);const hk=tube([V(0,0,0),V(-.2,.05,0),V(-.32,.2,0),V(-.3,.28,0)],.04,.005,iron,16,6);hd.add(hk);
 for(let i=0;i<10;i++){const th=M(new THREE.ConeGeometry(.015,.09,4),thornM);const a=-1+i*.2;th.position.set(.55+.06*Math.cos(a*1.5),a*.45,0);th.rotation.z=-Math.PI/2+a*.3;hd.add(th)}
 const mkKey=()=>{const k=new THREE.Group();k.add(M(new THREE.TorusGeometry(.04,.01,6,14),bronze));const sh=M(new THREE.CylinderGeometry(.008,.008,.16,6),bronze);sh.position.y=-.12;k.add(sh);const bit=M(new THREE.BoxGeometry(.04,.03,.01),bronze);bit.position.set(.02,-.18,0);k.add(bit);return k};
 const keys=[];for(let i=0;i<4;i++){const c=chainDangle(m,.12+i*.05,3);c.position.set(-.05+i*.03,1.95,.05);g.add(c);const k=mkKey();k.position.set(-.05+i*.03,1.95-.17-i*.05,.05);g.add(k);keys.push(k)}
 anim.push(t=>{keys.forEach((k,i)=>{k.rotation.y=t*.8+i;k.rotation.z=Math.sin(t*1.5+i)*.15})});
 return '2h'},
// ---------- Faucheuse d'Étoiles : faux à trois lames rouges ----------
faux({g,m,anim}){const red=PM(0x8c0d10,.22,.85,{clearcoat:.7});const pole=PM(0x2a2a30,.35,.95,{map:null});const steel=PM(0x8a8e96,.3,1);
 const P0=-.75,P1=2.25;g.add(M(new THREE.CylinderGeometry(.045,.05,P1-P0,14),pole).translateY((P0+P1)/2));for(const y of[P0+.05,.2,.9,1.6]){const b=M(new THREE.CylinderGeometry(.06,.06,.08,12),steel);b.position.y=y;g.add(b)}
 const hub=M(new THREE.CylinderGeometry(.08,.08,.8,12),steel);hub.position.y=P1-.27;g.add(hub);const cap=M(new THREE.SphereGeometry(.08,12,8,0,6.3,0,1.6),steel);cap.position.y=P1+.13;g.add(cap);
 const mkB=(sc,y)=>{const s=new THREE.Shape();s.moveTo(0,.1);s.lineTo(.18,.15);s.quadraticCurveTo(.95,.32,1.42,-.28);s.quadraticCurveTo(1.48,-.48,1.36,-.6);s.quadraticCurveTo(1.15,-.22,.6,-.11);s.quadraticCurveTo(.3,-.1,.18,-.13);s.lineTo(0,-.1);s.closePath();const b=plate(s,.035,red,.01);b.scale.set(sc,sc,1);b.position.set(.04,y,0);g.add(b);
  const ed=new THREE.QuadraticBezierCurve(new THREE.Vector2(1.36,-.6),new THREE.Vector2(1.15,-.22),new THREE.Vector2(.6,-.11)).getPoints(12).map(p=>V(.04+p.x*sc,y+p.y*sc,0));const ln=tube(ed,.008,.004,PM(0xd8d8e0,.15,1,{map:null}),20,4);g.add(ln);return b};
 mkB(1.0,P1-.0);mkB(.86,P1-.3);mkB(.72,P1-.58);
 for(const y of[P1-.0,P1-.3,P1-.58]){const c=M(new THREE.CylinderGeometry(.09,.09,.05,12),steel);c.position.y=y;g.add(c)}
 const cp=[];for(let i=0;i<=24;i++){const u=i/24;cp.push(V(Math.sin(u*4)*.25*u-.02,P0-.05-u*.55+Math.sin(u*3)*.1*u,Math.cos(u*3)*.12*u))}g.add(tube(cp,.012,.012,steel,60,6));const ring=M(new THREE.TorusGeometry(.05,.012,6,14),steel);ring.position.y=P0-.05;g.add(ring);
 g.add(bloodDecal(.6,.4,.04).translateX(.6).translateY(P1-.55));
 const stars=[];for(let i=0;i<20;i++){const st2=new THREE.Mesh(new THREE.SphereGeometry(.008,4,4),GM(0xffd0ff,1,2.5));const sc=[1,.86,.72][i%3];st2.position.set(.04+(.25+Math.random()*.9)*sc,P1-[0,.3,.58][i%3]+(Math.random()*.1-.02)*sc,(Math.random()<.5?1:-1)*.03);g.add(st2);stars.push(st2)}
 anim.push(t=>{stars.forEach((s3,i)=>{s3.material.opacity=.3+.7*Math.max(0,Math.sin(t*3+i*1.7))})});
 return '2h'},
// ---------- Œil du Cyclone : bâton à l'œil et au vortex ----------
baton({g,m,anim}){const wood=new THREE.MeshStandardMaterial({color:0xd8ccb4,roughness:.6,map:grainTex()});const silver=PM(0xcfd8e0,.2,1,{map:null});const wind=GM(0xb8f0e8,.7,2);
 const pts=[];for(let i=0;i<=20;i++){const u=i/20;pts.push(V(Math.sin(u*9)*.03,-.9+u*2.6,Math.cos(u*7)*.03))}g.add(tube(pts,.05,.035,wood,60,10));
 const top=1.95;const fork=[];for(let k=0;k<3;k++){const a=k/3*6.283;g.add(tube([V(0,top-.25,0),V(Math.cos(a)*.15,top-.05,Math.sin(a)*.15),V(Math.cos(a)*.2,top+.25,Math.sin(a)*.2),V(Math.cos(a)*.08,top+.45,Math.sin(a)*.08)],.03,.006,silver,20,6))}
 const eye=eyeball(.12,0x2ad8c0);eye.position.y=top+.2;g.add(eye);anim.push(t=>{eye.rotation.y=Math.sin(t*.7)*.6;eye.rotation.x=Math.sin(t*.5)*.3});
 const rings=[];for(let k=0;k<3;k++){const rg=new THREE.Group();rg.position.y=top+.2;g.add(rg);const n=6+k*2;for(let i=0;i<n;i++){const a=i/n*6.283;const bs=new THREE.Shape();bs.moveTo(0,0);bs.quadraticCurveTo(.05,.04,.12,0);bs.quadraticCurveTo(.05,.015,0,0);const b=plate(bs,.005,silver,.002);b.position.set(Math.cos(a)*(.28+k*.1),0,Math.sin(a)*(.28+k*.1));b.rotation.y=-a;rg.add(b)}rg.rotation.x=(k-1)*.35;rings.push(rg)}
 const vp=[];for(let i=0;i<=80;i++){const u=i/80;const a=u*6.283*4;vp.push(V(Math.cos(a)*(.05+u*.45),top-.4+u*1.1,Math.sin(a)*(.05+u*.45)))}const vx=tube(vp,.004,.012,wind,200,4);g.add(vx);
 anim.push(t=>{rings.forEach((r,k)=>{r.rotation.y=t*(1.6-k*.4)*(k%2?-1:1)});vx.rotation.y=t*2});
 for(let i=0;i<3;i++){const f=feather(.22,.05,new THREE.MeshStandardMaterial({color:0xe8e0d0,side:THREE.DoubleSide}));f.rotation.z=Math.PI+(i-1)*.25;f.position.set((i-1)*.04,top-.3,.04);g.add(f)}
 return 'staff'},
// ---------- Corde de l'Aurore : arc aux ailes d'or ----------
arc({g,m,anim}){const gold=PM(0xe8c070,.2,1,{map:null});const white=PM(0xf8f2e6,.35,.3,{map:null});const H2=1.25;const lim=[];
 for(let i=0;i<=30;i++){const u=i/30*2-1;const au=Math.abs(u);let x=-.2*(1-u*u)+(au>.8?(au-.8)*.8:0);lim.push(V(x,u*H2,0))}g.add(tube(lim,.04,.04,gold,90,8));
 for(let s2 of[-1,1])for(let i=0;i<9;i++){const u=.2+i*.09;const p=lim[Math.round(15+s2*u*15)];const f=feather(.3+.15*Math.sin(u*Math.PI),.07,i%2?white:gold);f.position.copy(p);f.rotation.z=Math.PI/2+s2*(.4+u*.9);f.position.z=-.01;g.add(f)}
 const sun=new THREE.Group();sun.position.set(-.22,0,0);g.add(sun);sun.add(M(new THREE.TorusGeometry(.11,.02,8,32),gold));sun.add(M(new THREE.SphereGeometry(.06,14,10),EMI(0xffe8a0,2.4)));for(let i=0;i<12;i++){const a=i/12*6.283;const r2=plate([[-.015,0],[0,.08+(i%2)*.05],[.015,0]],.01,gold,.003);r2.position.set(Math.cos(a)*.12,Math.sin(a)*.12,0);r2.rotation.z=a-Math.PI/2;sun.add(r2)}spin(anim,sun,'z',.4);
 const tA=lim[0],tB=lim[30];const str=M(new THREE.CylinderGeometry(.006,.006,tB.y-tA.y,6),GM(0xffe0a0,1,2.6));str.position.set(tA.x,0,0);g.add(str);
 const ar=M(new THREE.CylinderGeometry(.01,.01,1.1,6),GM(0xfff0c0,.9,2.4));ar.rotation.z=Math.PI/2;ar.position.set(-.5,0,0);g.add(ar);const ah=M(new THREE.ConeGeometry(.04,.12,6),GM(0xfff0c0,1,2.6));ah.rotation.z=Math.PI/2;ah.position.set(-1.08,0,0);g.add(ah);
 const gp=grip(m,.26,.05);gp.position.set(-.2,.13,0);g.add(gp);
 g.rotation.y=Math.PI;return 'bow'},
// ---------- Gueule de Wyrm : arbalète-dragon ----------
arbalete({g,m,anim}){const scale=PM(0x3a1a14,.4,.6);const bone=BONE();const mem=new THREE.MeshStandardMaterial({color:0x5a1410,roughness:.7,side:THREE.DoubleSide,transparent:true,opacity:.9});const fire=GM(0xff6a10,1,2.4);
 const neck=[];for(let i=0;i<=10;i++){const u=i/10;neck.push(V(0,-.45+u*1.15,Math.sin(u*3)*.04))}g.add(tube(neck,.09,.07,scale,30,8));for(let i=0;i<9;i++){const sp=M(new THREE.ConeGeometry(.025,.09,4),bone);sp.position.copy(neck[i+1]).add(V(0,0,-.08));sp.rotation.x=-Math.PI/2.3;g.add(sp)}
 const butt=M(new THREE.BoxGeometry(.14,.3,.2),scale);butt.position.set(0,-.55,-.04);butt.rotation.x=.3;g.add(butt);
 const hd=new THREE.Group();hd.position.y=.72;g.add(hd);const up=M(new THREE.ConeGeometry(.1,.32,6),scale);up.position.set(0,.16,.05);up.rotation.x=-.35;hd.add(up);const lo=M(new THREE.ConeGeometry(.08,.28,6),scale);lo.position.set(0,.13,-.06);lo.rotation.x=.4;hd.add(lo);
 for(let i=0;i<8;i++){const s3=i%2?1:-1;const t2=M(new THREE.ConeGeometry(.01,.05,4),bone);t2.position.set(s3*.04,.06+i*.025,.0+(i<4?.03:-.01));t2.rotation.x=i<4?Math.PI:0;hd.add(t2)}
 for(const sx of[-1,1]){hd.add(tube([V(sx*.06,.02,-.02),V(sx*.14,-.05,-.1),V(sx*.18,-.18,-.08)],.025,.003,bone,12,5));const ey=new THREE.Mesh(new THREE.SphereGeometry(.018,6,6),fire);ey.position.set(sx*.06,.08,.07);hd.add(ey)}
 const throat=M(new THREE.SphereGeometry(.05,10,8),fire);throat.position.set(0,.12,0);hd.add(throat);
 for(const sx of[-1,1]){const wg=new THREE.Group();wg.position.set(sx*.05,.55,0);g.add(wg);const arm=[V(0,0,0),V(sx*.35,.12,0),V(sx*.78,.02,0)];wg.add(tube(arm,.03,.018,bone,16,6));const tips=[V(sx*.78,.02,0),V(sx*.7,-.18,0),V(sx*.55,-.24,0),V(sx*.35,-.2,0)];tips.slice(1).forEach(p=>wg.add(tube([V(sx*.6,.05,0),p],.012,.004,bone,6,4)));const ms=new THREE.Shape();ms.moveTo(0,0);[V(sx*.35,.12,0),V(sx*.78,.02,0),...tips.slice(1),V(.0,-.06,0)].forEach(p=>ms.lineTo(p.x,p.y));const mm=new THREE.Mesh(new THREE.ShapeGeometry(ms),mem);wg.add(mm);const cl=M(new THREE.ConeGeometry(.02,.1,5),bone);cl.position.set(sx*.8,.06,0);cl.rotation.z=-sx*.6;wg.add(cl)}
 const str=new THREE.Line(new THREE.BufferGeometry().setFromPoints([V(-.83,.57,0),V(0,.38,.02),V(.83,.57,0)]),new THREE.LineBasicMaterial({color:0xd8c0a0}));g.add(str);
 const bolt=M(new THREE.CylinderGeometry(.013,.013,.6,6),PM(0x2a1a10,.6,.2));bolt.position.set(0,.6,.06);g.add(bolt);const bh=M(new THREE.ConeGeometry(.03,.1,6),fire);bh.position.set(0,.93,.06);g.add(bh);
 anim.push(t=>{const k=.8+.3*Math.sin(t*9)*Math.sin(t*3.1);throat.scale.setScalar(k);bh.scale.setScalar(.9+.3*Math.sin(t*12))});
 return 'xbow'}
};

// ---------------- MYTHIQUES : menace maximale ----------------
function menace(g,m,k=1){g.updateMatrixWorld(true);const inv=g.matrixWorld.clone().invert();const pts=[];
 g.traverse(o=>{if(o.isMesh&&o.geometry&&o.geometry.attributes.position&&!(o.material&&o.material.transparent)){const p=o.geometry.attributes.position;const st=Math.max(1,Math.floor(p.count/80));for(let i=0;i<p.count;i+=st)pts.push(V(p.getX(i),p.getY(i),p.getZ(i)).applyMatrix4(o.matrixWorld).applyMatrix4(inv))}});
 if(!pts.length)return;let mx=0,y0=1e9,y1=-1e9;pts.forEach(v=>{mx=Math.max(mx,Math.abs(v.x));y0=Math.min(y0,v.y);y1=Math.max(y1,v.y)});const H=y1-y0;
 const edge=pts.filter(v=>Math.abs(v.x)>mx*.55&&v.y>y0+H*.25);for(let i=edge.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[edge[i],edge[j]]=[edge[j],edge[i]]}
 const bone=new THREE.MeshStandardMaterial({color:0xb8ab8c,roughness:.65,map:grimeTex()});const N=Math.round((5+Math.floor(rnd()*4))*k);const used=[];const kindS=rnd();
 for(const v of edge){if(used.length>=N)break;if(used.some(u=>u.distanceTo(v)<H*.07))continue;used.push(v);const sx=Math.sign(v.x)||1;
  const len=R(.1,.3)*Math.max(.7,H*.18);let o;
  if(kindS<.4){o=M(new THREE.ConeGeometry(R(.02,.04),len,5),rnd()<.5?bone:m.accent)}
  else if(kindS<.7){o=M(taperTube([V(0,0,0),V(0,len*.5,0),V(-sx*len*.25,len,0)],.035,.003,10,5),bone)}
  else{const sh=new THREE.Shape();sh.moveTo(-.03,0);sh.lineTo(.0,len);sh.lineTo(.035,0);o=M(extrude(sh,.02,.004),m.blade)}
  const d=V(sx,R(-.1,.7),0).normalize();o.quaternion.setFromUnitVectors(V(0,1,0),d);o.position.copy(v).add(d.clone().multiplyScalar(-.01));g.add(o)}
 for(let k=0;k<(rnd()<.5?1:0);k++){const v=edge[Math.floor(rnd()*edge.length)];if(!v)break;const c=chainDangle(m,R(.2,.45),6+Math.floor(rnd()*4));c.position.copy(v);g.add(c)}
}
// ================= MYTHIQUES : d'après les croquis de Théo =================
let _dia={};function diaTex(bg,ln){const k=bg+ln;if(_dia[k])return _dia[k];const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d');x.fillStyle=bg;x.fillRect(0,0,64,64);x.strokeStyle=ln;x.lineWidth=5;for(let i=-64;i<128;i+=21){x.beginPath();x.moveTo(i,0);x.lineTo(i+64,64);x.stroke();x.beginPath();x.moveTo(i+64,0);x.lineTo(i,64);x.stroke()}const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.colorSpace=THREE.SRGBColorSpace;return _dia[k]=t}
function skPal(){const P=[
 {acc:0x8a0e14,core:0x1e3a7a,gem:0x5ab8ff,trim:0xc8963c,wrap:'#1a2038',wl:'#3a4a7a',rib:0xa8101a,orb:0x8a8aff},
 {acc:0x3a1a6a,core:0x2a1a5a,gem:0xc87aff,trim:0xc8963c,wrap:'#1a1424',wl:'#4a3a6a',rib:0x5a2a9a,orb:0xc87aff},
 {acc:0x0e4a32,core:0x15483a,gem:0x5affb0,trim:0xb8a070,wrap:'#14241c',wl:'#2a5a42',rib:0x1a6a44,orb:0x5affc8},
 {acc:0x14161c,core:0x101418,gem:0xff3a2a,trim:0xa8aeb8,wrap:'#101014',wl:'#3a3a44',rib:0x1a1a20,orb:0xff5a3a},
 {acc:0x7a4a10,core:0x5a0c10,gem:0xffd04a,trim:0xd8b060,wrap:'#2a1010',wl:'#6a3a2a',rib:0xd8b060,orb:0xffc84a}];
 return rnd()<.45?P[0]:P[Math.floor(rnd()*P.length)]}
function skMats(){const p=skPal();const wt=diaTex(p.wrap,p.wl).clone();wt.needsUpdate=true;wt.repeat.set(2,6);
 return{p,steel:PM(0xeef2f6,.24,.62,{map:null,clearcoat:.6,emissive:0x23262c}),dark:PM(0x1c1a20,.32,.85,{map:null}),gold:PM(p.trim,.26,1,{map:null}),acc:PM(p.acc,.32,.55,{map:null,clearcoat:.7}),core:PM(p.core,.22,.85,{map:null,clearcoat:.5}),
  gem:new THREE.MeshPhysicalMaterial({color:p.gem,emissive:p.gem,emissiveIntensity:.9,roughness:.05,clearcoat:1}),wrap:new THREE.MeshStandardMaterial({color:0xffffff,roughness:.7,map:wt}),wood:new THREE.MeshStandardMaterial({color:0x4a2c18,roughness:.6,map:grainTex()}),bronze:PM(0x4a3422,.35,.9,{map:null}),rib:new THREE.MeshStandardMaterial({color:p.rib,roughness:.8,side:THREE.DoubleSide})}}
function skBlade(pts,depth,K,coreMat,cs=.5,cy=.9,y0=0,mat=null){const g=new THREE.Group();const geo=new THREE.ExtrudeGeometry(shp(pts),{depth,bevelEnabled:true,bevelThickness:depth*.5,bevelSize:.012,bevelSegments:2,curveSegments:8});geo.translate(0,0,-depth/2);g.add(M(geo,mat||K.steel));
 if(coreMat){const cg=new THREE.ExtrudeGeometry(shp(pts.map(([x,y])=>[x*cs,y0+(y-y0)*cy])),{depth:depth*1.6,bevelEnabled:true,bevelThickness:depth*.4,bevelSize:.004,bevelSegments:1});cg.translate(0,0,-depth*.8);g.add(M(cg,coreMat))}return g}
function shapePts(s,n=24){return s.getPoints(n).map(p=>[p.x,p.y])}
function scaleAbout(pts,cx,cy,k){return pts.map(([x,y])=>[cx+(x-cx)*k,cy+(y-cy)*k])}
function skGrip(g,K,y0,y1,r,mat){const c=M(new THREE.CylinderGeometry(r,r,Math.abs(y1-y0),14),mat||K.wrap);c.position.y=(y0+y1)/2;g.add(c);return c}
function skRing(g,K,y,r,h=.03,mat){const c=M(new THREE.CylinderGeometry(r,r,h,16),mat||K.gold);c.position.y=y;g.add(c);return c}
function skRibbon(g,anim,K,p0,len,w,ph=0,lean=.15,mat=null){const seg=16;const geo=new THREE.PlaneGeometry(w,len,1,seg);const ms=new THREE.Mesh(geo,mat||K.rib);g.add(ms);const base=Float32Array.from(geo.attributes.position.array);
 const upd=t=>{const pa=geo.attributes.position;for(let i=0;i<pa.count;i++){const x=base[i*3],y=base[i*3+1];const u=(len/2-y)/len;pa.setXYZ(i,p0.x+x+lean*u+Math.sin(t*2.2+u*6+ph)*.05*u,p0.y-u*len,p0.z+Math.cos(t*1.7+u*5+ph)*.09*u+x*.3)}pa.needsUpdate=true;geo.computeVertexNormals()};upd(0);anim.push(upd);return ms}
function skSpikes(g,c,r,n,len,mat,rad=.03){for(let i=0;i<n;i++){const phi=Math.acos(1-2*(i+.5)/n),th=i*2.399;const d=V(Math.sin(phi)*Math.cos(th),Math.cos(phi),Math.sin(phi)*Math.sin(th));const s=M(new THREE.ConeGeometry(rad,len,6),mat);s.quaternion.setFromUnitVectors(V(0,1,0),d);s.position.copy(c).add(d.clone().multiplyScalar(r+len*.35));g.add(s)}}
function skChain(g,pts,mat,r=.035){pts.forEach((p,i)=>{if(i===pts.length-1)return;const l=M(new THREE.TorusGeometry(r,r*.28,6,12),mat);l.scale.y=1.5;l.position.copy(p).lerp(pts[i+1],.5);l.quaternion.setFromUnitVectors(V(0,1,0),pts[i+1].clone().sub(p).normalize());if(i%2)l.rotateY(Math.PI/2);g.add(l)})}
function skDiamond(g,K,pos,s=1,mat=null){const d=plate([[0,-.07*s],[.055*s,0],[0,.08*s],[-.055*s,0]],.035*s,mat||K.dark,.006);d.position.copy(pos);g.add(d);const f=plate([[0,-.085*s],[.068*s,0],[0,.096*s],[-.068*s,0]],.022*s,K.gold,.004);f.position.copy(pos);g.add(f);const gm=M(new THREE.OctahedronGeometry(.032*s),K.gem);gm.scale.set(.8,1.1,.55);gm.position.copy(pos);g.add(gm);return d}
function skPommel(g,K,y,s=1,mat=null){const p=M(new THREE.OctahedronGeometry(.045*s),mat||K.gold);p.scale.y=1.7;p.position.y=y;g.add(p);return p}
// contour façon dessin
const OUTM=new THREE.ShaderMaterial({uniforms:{k:{value:.007}},vertexShader:'uniform float k;void main(){vec3 p=position+normalize(normal)*k;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}',fragmentShader:'void main(){gl_FragColor=vec4(.03,.02,.03,1.);}',side:THREE.BackSide});
function outline(g){const ms=[];g.traverse(o=>{if(o.isMesh&&o.geometry.attributes.normal&&!(o.material.transparent||o.material.blending===THREE.AdditiveBlending)&&o.material.side!==THREE.DoubleSide)ms.push(o)});ms.forEach(o=>{const l=new THREE.Mesh(o.geometry,OUTM);l.renderOrder=-1;l.userData.outline=true;o.add(l)})}

const MYTH={
dague({g,anim}){const K=skMats();const L=.62;
 g.add(skBlade([[-.075,.06],[-.085,.22],[-.035,L*.8],[0,L+.08],[.055,L*.74],[.09,.22],[.07,.06]],.02,K,K.dark,.5,.88,.06));
 const rim=plate([[0,-.08],[.12,.0],[0,.13],[-.12,0]],.03,K.gold,.006);rim.position.y=.04;g.add(rim);const gd=plate([[0,-.065],[.095,0],[0,.105],[-.095,0]],.045,K.acc,.008);gd.position.y=.04;g.add(gd);
 for(const sx of[-1,1]){g.add(tube([V(sx*.08,.04,0),V(sx*.17,.08,0),V(sx*.21,.17,0),V(sx*.16,.22,0)],.03,.004,K.acc,16,6));g.add(tube([V(sx*.07,.0,0),V(sx*.15,-.05,0),V(sx*.14,-.12,0)],.024,.004,K.dark,12,6));const tp=M(new THREE.SphereGeometry(.018,8,6),K.gold);tp.position.set(sx*.205,.16,0);g.add(tp)}
 for(const z of[.03,-.03]){const gm=M(new THREE.SphereGeometry(.028,12,10),K.gem);gm.scale.z=.5;gm.position.set(0,.05,z);g.add(gm)}
 skGrip(g,K,-.02,-.27,.03,K.acc);[-.02,-.14,-.27].forEach(y=>skRing(g,K,y,.038,.025));skPommel(g,K,-.33,1,K.acc);skRing(g,K,-.3,.03,.02);return '1h'},
epee_courte({g}){const K=skMats();
 g.add(skBlade([[-.1,.06],[-.115,.5],[-.08,.74],[0,.98],[.08,.74],[.115,.5],[.1,.06]],.024,K,K.core,.45,.9,.06));
 const gd=plate([[-.25,.02],[-.2,.06],[-.09,.06],[-.05,.1],[0,.14],[.05,.1],[.09,.06],[.2,.06],[.25,.02],[.2,.0],[.08,-.03],[0,-.07],[-.08,-.03],[-.2,0]],.05,K.gold,.008);g.add(gd);
 for(const sx of[-1,1]){g.add(tube([V(sx*.24,.03,0),V(sx*.29,.08,0),V(sx*.27,.13,0)],.022,.006,K.gold,10,6));g.add(tube([V(sx*.06,-.02,0),V(sx*.1,-.08,0),V(sx*.08,-.12,0)],.018,.004,K.gold,10,5))}
 skDiamond(g,K,V(0,.03,0),1.1);skGrip(g,K,-.02,-.3,.034);[-.04,-.17,-.3].forEach(y=>skRing(g,K,y,.042,.025));const pm=M(new THREE.CylinderGeometry(.05,.04,.06,12),K.gold);pm.position.y=-.34;g.add(pm);skPommel(g,K,-.39,.7);return '1h'},
epee_longue({g}){const K=skMats();
 g.add(skBlade([[-.075,.06],[-.075,1.1],[-.04,1.32],[0,1.45],[.04,1.32],[.075,1.1],[.075,.06]],.022,K,K.core,.38,.93,.06));
 const bar=M(new THREE.BoxGeometry(.48,.045,.055),K.dark);bar.position.y=.02;g.add(bar);for(const sx of[-1,1]){const t=M(new THREE.OctahedronGeometry(.04),K.gold);t.scale.set(1.4,.9,.9);t.position.set(sx*.27,.02,0);g.add(t);const b=M(new THREE.BoxGeometry(.06,.052,.062),K.gold);b.position.set(sx*.12,.02,0);g.add(b)}
 skDiamond(g,K,V(0,.03,0),1.15);skRing(g,K,.07,.05,.03);skGrip(g,K,-.01,-.42,.033);[-.02,-.21,-.42].forEach(y=>skRing(g,K,y,.04,.024));skPommel(g,K,-.49,1.05);return '1h'},
sabre({g,anim}){const K=skMats();const L=1.25,cv=.16;const s=new THREE.Shape();s.moveTo(-.045,.06);s.lineTo(-.045,L*.86);s.quadraticCurveTo(-.03,L*.98,.02,L);s.quadraticCurveTo(.07,L*.93,.075,L*.8);s.lineTo(.06,.06);s.closePath();
 const geo=new THREE.ExtrudeGeometry(s,{depth:.018,bevelEnabled:true,bevelThickness:.01,bevelSize:.012,bevelSegments:2,curveSegments:10});geo.translate(0,0,-.009);bend(geo,L,cv);g.add(M(geo,K.steel));
 const col=plate([[-.06,0],[-.07,.07],[0,.12],[.09,.08],[.08,0]],.05,K.gold,.008);col.position.y=.0;g.add(col);const sh=M(new THREE.SphereGeometry(.09,16,8,0,6.3,0,1.2),K.gold);sh.scale.set(1,.35,.8);sh.position.y=-.02;g.add(sh);
 const kb=tube([V(.08,-.01,0),V(.15,-.08,0),V(.15,-.24,0),V(.07,-.34,0)],.016,.012,K.gold,20,6);g.add(kb);
 const gr=tube([V(0,-.02,0),V(-.01,-.18,0),V(-.03,-.34,0)],.032,.03,K.dark,16,10);g.add(gr);const pm=M(new THREE.SphereGeometry(.04,10,8),K.gold);pm.scale.y=1.4;pm.position.set(-.035,-.37,0);g.add(pm);for(const y of[-.08,-.22])skRing(g,K,y,.036,.02).position.x=-.01;
 skRibbon(g,anim,K,V(.1,-.03,.02),.75,.06,0,.12);skRibbon(g,anim,K,V(.12,-.05,-.02),.6,.05,1.7,.2);return '1h'},
rapiere({g}){const K=skMats();const sil=PM(0xd8dde4,.18,1,{map:null});const bl=M(new THREE.ConeGeometry(.016,1.3,8),sil);bl.position.y=.7;g.add(bl);
 const q=M(new THREE.CylinderGeometry(.012,.012,.36,8),sil);q.rotation.z=Math.PI/2;q.position.y=.02;g.add(q);for(const sx of[-1,1]){const c=M(new THREE.TorusGeometry(.03,.009,6,12,4.5),sil);c.position.set(sx*.19,.04,0);g.add(c)}
 const r1=M(new THREE.TorusGeometry(.12,.011,8,40),sil);r1.position.set(0,.06,0);g.add(r1);const r2=M(new THREE.TorusGeometry(.1,.011,8,40),sil);r2.rotation.y=Math.PI/2;r2.position.set(0,.08,0);g.add(r2);const r3=M(new THREE.TorusGeometry(.14,.011,8,40),sil);r3.rotation.set(.6,.4,0);r3.position.set(0,-.02,0);g.add(r3);const r4=M(new THREE.TorusGeometry(.08,.011,8,30),sil);r4.rotation.x=Math.PI/2;r4.position.y=.1;g.add(r4);
 g.add(tube([V(.0,.02,0),V(.13,-.08,.02),V(.12,-.25,.01),V(.02,-.33,0)],.012,.012,sil,20,6));
 skGrip(g,K,0,-.3,.028);skRing(g,K,-.3,.035,.02,sil);const pm=M(new THREE.SphereGeometry(.04,12,10),sil);pm.position.y=-.35;g.add(pm);const sp=M(new THREE.ConeGeometry(.02,.1,8),sil);sp.rotation.x=Math.PI;sp.position.y=-.43;g.add(sp);return '1h'},
hache({g}){const K=skMats();const dred=PM(new THREE.Color(K.p.acc).multiplyScalar(.6),.4,.5,{map:null});skGrip(g,K,-.62,.62,.038,dred);[-.6,-.4,.1,.3,.5].forEach(y=>skRing(g,K,y,.046,.03));const bt=M(new THREE.ConeGeometry(.05,.14,6),K.gold);bt.rotation.x=Math.PI;bt.position.y=-.7;g.add(bt);
 const hd=new THREE.Group();hd.position.y=.42;g.add(hd);const s=new THREE.Shape();s.moveTo(.05,.17);s.quadraticCurveTo(.24,.2,.4,.4);s.quadraticCurveTo(.58,.04,.47,-.33);s.quadraticCurveTo(.28,-.14,.05,-.12);s.closePath();const pts=shapePts(s);
 hd.add(skBlade(pts,.03,K,null));const core=plate(scaleAbout(pts,.05,.02,.72),.045,K.dark,.006);hd.add(core);
 const orn=new THREE.Group();hd.add(orn);for(const[a,l]of[[.5,.26],[0,.3],[-.5,.24]]){const sp=plate([[0,-.04],[-l,Math.sin(a)*.15],[0,.04]],.04,K.acc,.006);sp.position.set(-.03,a*.18,0);orn.add(sp)}const dm=plate([[0,-.12],[.08,0],[0,.12],[-.08,0]],.06,K.acc,.008);hd.add(dm);const dmr=plate([[0,-.14],[.1,0],[0,.14],[-.1,0]],.04,K.gold,.006);hd.add(dmr);
 const top=M(new THREE.ConeGeometry(.045,.22,6),K.acc);top.position.y=.85;g.add(top);skRing(g,K,.72,.05,.04);return '1h'},
masse({g}){const K=skMats();skGrip(g,K,-.55,.55,.035,K.wood);[-.55,-.45,-.2,.4].forEach(y=>skRing(g,K,y,.042,.03));const pm=M(new THREE.SphereGeometry(.05,12,10),K.gold);pm.position.y=-.6;g.add(pm);const pr=M(new THREE.ConeGeometry(.03,.08,6),K.acc);pr.rotation.x=Math.PI;pr.position.y=-.67;g.add(pr);
 const c=V(0,.7,0);const h=M(new THREE.SphereGeometry(.14,24,18),K.bronze);h.position.copy(c);g.add(h);skSpikes(g,c,.12,14,.13,K.gold,.035);const fl=M(new THREE.CylinderGeometry(.08,.05,.1,8),K.gold);fl.position.y=.55;g.add(fl);return '1h'},
fleau({g}){const K=skMats();skGrip(g,K,-.45,0,.042);for(const y of[0,-.45]){const c=M(new THREE.CylinderGeometry(.052,.052,.06,10),K.gold);c.position.y=y;g.add(c)}const bt=M(new THREE.ConeGeometry(.045,.1,8),K.gold);bt.rotation.x=Math.PI;bt.position.y=-.52;g.add(bt);skRing(g,K,-.22,.047,.02);
 const pts=[];for(let i=0;i<=16;i++){const u=i/16;const a=u*Math.PI*1.05;pts.push(V(.22-Math.cos(a)*.22+u*.12,.06+Math.sin(a)*.62-(u>.5?(u-.5)*.6:0),0))}skChain(g,pts,PM(0x6a6a72,.4,.9,{map:null}),.03);
 const end=pts[pts.length-1].clone().add(V(0,-.13,0));const b=M(new THREE.SphereGeometry(.11,20,14),K.bronze);b.position.copy(end);g.add(b);skSpikes(g,end,.09,12,.1,K.gold,.028);return '1h'},
faucille({g,anim}){const K=skMats();skGrip(g,K,-.5,.08,.035,K.acc);[-.5,-.3,-.1,.08].forEach(y=>skRing(g,K,y,.043,.028));const bt=M(new THREE.ConeGeometry(.04,.1,6),K.gold);bt.rotation.x=Math.PI;bt.position.y=-.56;g.add(bt);
 const col=plate([[-.06,0],[-.05,.12],[0,.17],[.06,.12],[.05,0]],.06,K.gold,.008);col.position.y=.08;g.add(col);
 const s=new THREE.Shape();s.moveTo(.04,.2);s.quadraticCurveTo(.05,.52,-.3,.57);s.quadraticCurveTo(-.6,.58,-.78,.38);s.quadraticCurveTo(-.48,.46,-.26,.42);s.quadraticCurveTo(-.08,.36,-.04,.18);s.closePath();const pts=shapePts(s,30);g.add(skBlade(pts,.022,K,null));
 const bk=new THREE.Shape();bk.moveTo(.04,.2);bk.quadraticCurveTo(.05,.52,-.3,.57);bk.quadraticCurveTo(-.5,.58,-.62,.5);bk.quadraticCurveTo(-.3,.52,-.1,.42);bk.quadraticCurveTo(-.03,.32,-.02,.2);bk.closePath();g.add(plate(shapePts(bk,24),.036,K.gold,.004));
 const nv=new THREE.MeshStandardMaterial({color:0x1a2038,roughness:.8,side:THREE.DoubleSide});skRibbon(g,anim,K,V(.04,.06,.03),.55,.055,0,.1,nv);skRibbon(g,anim,K,V(.05,.05,-.02),.45,.05,2,.18,nv);return '1h'},
fouet({g}){const K=skMats();skGrip(g,K,-.45,0,.038,K.dark);[0,-.15,-.3,-.45].forEach(y=>skRing(g,K,y,.044,.03));const pm=M(new THREE.SphereGeometry(.055,12,10),K.gold);pm.scale.y=.8;pm.position.y=-.5;g.add(pm);
 const leather=new THREE.MeshStandardMaterial({color:0xffffff,roughness:.6,map:(()=>{const t=diaTex('#7a1410','#3a0806').clone();t.needsUpdate=true;t.repeat.set(1,40);return t})()});
 const pts=[];for(let i=0;i<=60;i++){const u=i/60;let p;if(u<.25){p=V(0,.02+u*2.4,0)}else{const a=(u-.25)/.75*Math.PI*1.75;p=V(-.32+Math.cos(a)*.32,.62+Math.sin(a)*.42,Math.sin(a*.5)*.05)}pts.push(p)}g.add(tube(pts,.024,.005,leather,160,8));return '1h'},
baguette({g}){const K=skMats();const br=PM(new THREE.Color(K.p.trim).multiplyScalar(.75),.4,.8,{map:null});const pts=[];for(let i=0;i<=16;i++){const u=i/16;pts.push(V(Math.sin(u*9)*.012,-.42+u*.86,Math.cos(u*7)*.01))}g.add(tube(pts,.026,.016,br,40,8));
 for(let i=0;i<7;i++){const p=pts[2+i*2];const sx=i%2?1:-1;g.add(tube([p,p.clone().add(V(sx*.05,.05,0)),p.clone().add(V(sx*.07,.1,.01))],.012,.002,br,8,5))}
 const top=V(0,.47,0);for(let k=0;k<4;k++){const a=k/4*6.283;g.add(tube([top.clone().add(V(Math.cos(a)*.02,-.04,Math.sin(a)*.02)),top.clone().add(V(Math.cos(a)*.07,.03,Math.sin(a)*.07)),top.clone().add(V(Math.cos(a)*.05,.12,Math.sin(a)*.05))],.014,.003,br,12,5))}
 const orb=M(new THREE.SphereGeometry(.065,20,16),new THREE.MeshPhysicalMaterial({color:K.p.orb,emissive:K.p.orb,emissiveIntensity:.8,roughness:.05,clearcoat:1,transparent:true,opacity:.92}));orb.position.copy(top).add(V(0,.06,0));g.add(orb);return '1h'},
bouclier({g}){const K=skMats();const navy=PM(new THREE.Color(K.p.wrap),.4,.6,{map:null});
 const out=new THREE.Shape();out.moveTo(-.52,.5);out.quadraticCurveTo(0,.62,.52,.5);out.quadraticCurveTo(.54,-.15,0,-.72);out.quadraticCurveTo(-.54,-.15,-.52,.5);
 const pts=shapePts(out,40);const bend2=geo=>{const p=geo.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i);p.setZ(i,p.getZ(i)-x*x*.3)}geo.computeVertexNormals();return geo};
 const field=M(bend2(extrude(shp(pts),.06,.01)),navy);g.add(field);const rimS=shp(pts.map(([x,y])=>[x*1.07,y*1.06+.005]));const hole=new THREE.Path();scaleAbout(pts,0,0,.9).forEach(([x,y],i)=>i?hole.lineTo(x,y):hole.moveTo(x,y));rimS.holes.push(hole);const rim=M(bend2(extrude(rimS,.1,.012)),K.gold);g.add(rim);
 for(let i=0;i<pts.length;i+=4){const[x,y]=pts[i];const r=M(new THREE.SphereGeometry(.018,8,6),K.gold);r.position.set(x*.985,y*.985,.06-x*x*.3);g.add(r)}
 const L=new THREE.Group();L.position.set(0,-.02,.05);g.add(L);const gM=K.gold;const add=(geo,x,y,rz=0,sx=1,sy=1)=>{const o=M(geo,gM);o.position.set(x,y,0);o.rotation.z=rz;o.scale.set(sx,sy,1);L.add(o)};
 add(extrude(shp(shapePts((()=>{const s=new THREE.Shape();s.absellipse(0,0,.13,.22,0,6.3);return s})(),20)),.03,.006),.0,-.02,-.35);
 add(extrude(shp(shapePts((()=>{const s=new THREE.Shape();for(let i=0;i<=16;i++){const a=i/16*6.283;const r=i%2?.07:.1;i?s.lineTo(Math.cos(a)*r,Math.sin(a)*r):s.moveTo(Math.cos(a)*r,Math.sin(a)*r)}return s})(),16)),.035,.006),-.08,.2);
 for(const[x0,y0,x1,y1]of[[-.08,.06,-.24,.2],[-.06,0,-.24,.06],[.0,-.16,-.12,-.36],[.07,-.14,.16,-.36]]){L.add(M(taperTube([V(x0,y0,0),V((x0+x1)/2,(y0+y1)/2+.02,0),V(x1,y1,0)],.05,.03,10,6),gM));const cw=M(new THREE.SphereGeometry(.04,8,6),gM);cw.position.set(x1,y1,0);L.add(cw)}
 L.add(M(taperTube([V(.08,-.12,0),V(.22,-.05,0),V(.2,.15,0),V(.12,.24,0)],.02,.012,16,6),gM));const tf=M(new THREE.SphereGeometry(.035,8,6),gM);tf.position.set(.12,.26,0);L.add(tf);
 g.scale.setScalar(1.15);return 'shield'},
espadon({g}){const K=skMats();const L=2.3;g.add(skBlade([[-.19,.1],[-.2,1.5],[-.13,2.0],[0,L],[.13,2.0],[.2,1.5],[.19,.1]],.04,K,K.dark,.78,.92,.1));
 const vein=PM(K.p.acc,.3,.5,{map:null,emissive:K.p.acc,emissiveIntensity:.4});for(const sx of[-1,1]){for(const z of[.045,-.045]){g.add(tube([V(sx*.06,.12,z),V(sx*.1,.35,z),V(sx*.05,.6,z),V(sx*.08,.85,z)],.012,.003,vein,20,4))}}
 for(const sx of[-1,1]){const fl=plate([[0,-.04],[.3,.02],[.44,.16],[.32,.12],[.3,.32],[.2,.16],[.14,.42],[.07,.14],[0,.1]].map(([x,y])=>[x*sx,y]),.07,K.acc,.008);fl.position.y=.04;g.add(fl);const fd=plate([[0,-.06],[.33,.0],[.47,.17],[.34,.1],[.31,.35],[.2,.13],[.14,.45],[.06,.12],[0,.08]].map(([x,y])=>[x*sx,y]),.05,K.dark,.006);fd.position.y=.04;g.add(fd)}
 skDiamond(g,K,V(0,.08,0),1.3);skGrip(g,K,-.02,-.55,.04,PM(new THREE.Color(K.p.acc).multiplyScalar(.5),.6,.3,{map:null}));[-.04,-.28,-.55].forEach(y=>skRing(g,K,y,.05,.03));const pm=M(new THREE.OctahedronGeometry(.06),K.acc);pm.scale.y=1.8;pm.position.y=-.66;g.add(pm);skRing(g,K,-.58,.04,.03);return '2h'},
katana({g}){const K=skMats();const L=1.45,cv=.07;const s=new THREE.Shape();s.moveTo(-.036,0);s.lineTo(-.036,L*.94);s.quadraticCurveTo(-.02,L*1.0,.025,L*1.01);s.quadraticCurveTo(.045,L*.96,.04,L*.88);s.lineTo(.04,0);s.closePath();const geo=new THREE.ExtrudeGeometry(s,{depth:.016,bevelEnabled:true,bevelThickness:.008,bevelSize:.01,bevelSegments:2,curveSegments:10});geo.translate(0,0,-.008);bend(geo,L,cv);const b=M(geo,K.steel);b.position.y=.06;g.add(b);
 const hb=M(new THREE.BoxGeometry(.085,.06,.04),K.gold);hb.position.y=.06;g.add(hb);const ts=M(new THREE.CylinderGeometry(.075,.075,.018,24),PM(0xa8683a,.3,1,{map:null}));ts.position.y=.025;g.add(ts);
 const wt=diaTex('#24142e','#d8d0e0').clone();wt.needsUpdate=true;wt.repeat.set(2,9);skGrip(g,K,0,-.45,.03,new THREE.MeshStandardMaterial({map:wt,roughness:.7}));const ks=M(new THREE.CylinderGeometry(.033,.03,.04,12),K.dark);ks.position.y=-.47;g.add(ks);return '2h'},
grande_hache({g}){const K=skMats();skGrip(g,K,-.7,1.5,.04,K.wood);[-.7,-.5,-.1,.5,1.0].forEach(y=>skRing(g,K,y,.048,.03));const bt=M(new THREE.ConeGeometry(.045,.18,6),K.gold);bt.rotation.x=Math.PI;bt.position.y=-.8;g.add(bt);
 const hd=new THREE.Group();hd.position.y=1.28;g.add(hd);const s=new THREE.Shape();s.moveTo(.06,.3);s.quadraticCurveTo(.34,.36,.58,.6);s.quadraticCurveTo(.8,0,.6,-.56);s.quadraticCurveTo(.34,-.3,.06,-.26);s.closePath();const pts=shapePts(s,30);hd.add(skBlade(pts,.035,K,null));hd.add(plate(scaleAbout(pts,.06,.02,.7),.05,K.dark,.006));
 const sk=plate([[-.08,-.32],[.1,-.3],[.12,.0],[.1,.3],[-.08,.32],[-.12,.0]],.08,K.gold,.01);hd.add(sk);skDiamond(hd,K,V(0,0,0),.8);const sp=M(new THREE.ConeGeometry(.05,.3,6),K.gold);sp.position.y=.48;hd.add(sp);const fin=plate([[0,-.06],[-.18,.0],[0,.06]],.04,K.gold,.006);fin.position.x=-.08;hd.add(fin);return '2h'},
marteau({g}){const K=skMats();skGrip(g,K,-.6,1.05,.045,K.wood);[-.6,-.45,-.1,.4,.9].forEach(y=>skRing(g,K,y,.054,.035));const pm=M(new THREE.CylinderGeometry(.06,.07,.1,8),K.gold);pm.position.y=-.65;g.add(pm);
 const hd=new THREE.Group();hd.position.y=1.2;g.add(hd);hd.add(M(new THREE.BoxGeometry(.24,.34,.28),K.gold));for(const z of[.145,-.145]){const d=skDiamond(hd,K,V(0,0,z),1.1)}for(const sx of[-1,1]){const blk=M(new THREE.BoxGeometry(.26,.36,.32),K.bronze);blk.position.x=sx*.25;hd.add(blk);const bd=M(new THREE.BoxGeometry(.04,.38,.34),K.gold);bd.position.x=sx*.14;hd.add(bd);const cap=M(new THREE.BoxGeometry(.04,.3,.26),K.dark);cap.position.x=sx*.4;hd.add(cap)}return '2h'},
lance({g,anim}){const K=skMats();skGrip(g,K,-.8,1.8,.03,K.wood);[-.8,-.5,0,.5,1.2,1.8].forEach(y=>skRing(g,K,y,.036,.028));const bt=M(new THREE.ConeGeometry(.035,.16,6),K.gold);bt.rotation.x=Math.PI;bt.position.y=-.88;g.add(bt);
 const hd=new THREE.Group();hd.position.y=1.9;g.add(hd);hd.add(skBlade([[-.06,0],[-.09,.16],[-.03,.5],[0,.66],[.03,.5],[.09,.16],[.06,0]],.022,K,K.dark,.25,.9,0));const col=plate([[-.05,-.12],[-.11,-.02],[-.05,.03],[0,.08],[.05,.03],[.11,-.02],[.05,-.12]],.05,K.gold,.008);hd.add(col);const gm=M(new THREE.OctahedronGeometry(.025),K.gem);gm.position.set(0,-.03,.03);hd.add(gm);for(const sx of[-1,1])hd.add(tube([V(sx*.1,-.02,0),V(sx*.16,.02,0),V(sx*.17,.08,0)],.014,.003,K.gold,8,5));
 skRibbon(g,anim,K,V(.02,1.78,.02),.7,.05,0,.08);skRibbon(g,anim,K,V(.03,1.78,-.02),.55,.045,1.9,.15);return '2h'},
hallebarde({g}){const K=skMats();const sh=PM(new THREE.Color(K.p.trim).multiplyScalar(.55),.4,.8,{map:null});skGrip(g,K,-.8,2.0,.03,sh);[-.8,-.3,.4,1.2,1.85].forEach(y=>skRing(g,K,y,.037,.03));const bt=M(new THREE.ConeGeometry(.035,.16,6),K.dark);bt.rotation.x=Math.PI;bt.position.y=-.88;g.add(bt);
 const hd=new THREE.Group();hd.position.y=2.05;g.add(hd);hd.add(skBlade([[-.05,0],[-.035,.35],[0,.62],[.035,.35],[.05,0]],.022,K,null).translateY(.1));
 for(const[sx,k]of[[1,1],[-1,.75]]){const s=new THREE.Shape();s.moveTo(.04,.1);s.quadraticCurveTo(.25,.12,.34,.3);s.quadraticCurveTo(.46,-.02,.36,-.36);s.quadraticCurveTo(.24,-.16,.04,-.12);s.closePath();const pts=shapePts(s,26).map(([x,y])=>[x*sx*k,y*k]);hd.add(skBlade(pts,.026,K,null));hd.add(plate(scaleAbout(pts,0,0,.62),.04,K.dark,.005))}
 const o=plate([[0,-.2],[.06,-.05],[.16,0],[.06,.05],[0,.2],[-.06,.05],[-.16,0],[-.06,-.05]],.06,K.gold,.008);hd.add(o);skDiamond(hd,K,V(0,0,0),.6);return '2h'},
faux({g,anim}){const K=skMats();skGrip(g,K,-.8,2.0,.035,K.wood);for(let i=0;i<7;i++){const y=-.75+i*.42;const n=M(new THREE.SphereGeometry(.045,10,8),K.gold);n.scale.y=.6;n.position.y=y;g.add(n)}const bt=M(new THREE.CylinderGeometry(.05,.045,.08,10),K.gold);bt.position.y=-.84;g.add(bt);
 const hd=new THREE.Group();hd.position.y=2.0;g.add(hd);const s=new THREE.Shape();s.moveTo(.05,.1);s.quadraticCurveTo(-.6,.4,-1.4,-.08);s.quadraticCurveTo(-.7,.12,-.04,-.08);s.closePath();const pts=shapePts(s,32);hd.add(skBlade(pts,.026,K,null));const bk=new THREE.Shape();bk.moveTo(.05,.1);bk.quadraticCurveTo(-.6,.4,-1.25,-.02);bk.quadraticCurveTo(-.6,.26,-.02,.0);bk.closePath();hd.add(plate(shapePts(bk,28),.04,K.dark,.004));
 const col=plate([[-.06,-.12],[-.07,.08],[0,.16],[.07,.08],[.06,-.12]],.07,K.gold,.008);hd.add(col);const sp=M(new THREE.ConeGeometry(.03,.14,6),K.gold);sp.position.y=.2;hd.add(sp);
 const cl=new THREE.MeshStandardMaterial({color:0x3a2a24,roughness:.9,side:THREE.DoubleSide});for(let i=0;i<3;i++)skRibbon(g,anim,K,V(-.05-i*.1,1.98-i*.03,(i-1)*.02),.9-i*.15,.09-i*.015,i*1.3,.15,cl);return '2h'},
baton({g}){const K=skMats();for(let i=0;i<8;i++){const y0=-.85+i*.3;const seg=M(new THREE.CylinderGeometry(.03,.032,.3,10),i%2?K.dark:K.gold);seg.position.y=y0+.15;g.add(seg);skRing(g,K,y0,.04,.025)}const bt=M(new THREE.ConeGeometry(.035,.18,6),K.dark);bt.rotation.x=Math.PI;bt.position.y=-.94;g.add(bt);
 const top=V(0,1.6,0);skRing(g,K,1.58,.06,.08);const cg=new THREE.Group();g.add(cg);const gm=M(new THREE.OctahedronGeometry(.035),new THREE.MeshPhysicalMaterial({color:0x2aa86a,emissive:0x1a6a3a,emissiveIntensity:.6,clearcoat:1}));gm.scale.y=1.5;gm.position.set(0,1.68,.0);g.add(gm);
 for(const sx of[-1,1]){const p=[];for(let i=0;i<=20;i++){const u=i/20;const a=u*Math.PI*1.35;p.push(V(sx*(.05+Math.sin(a)*.24),1.66+u*.44+Math.sin(a*.5)*.06,0))}g.add(tube(p,.032,.01,K.gold,40,6));g.add(tube([V(sx*.05,1.7,0),V(sx*.2,1.72,0),V(sx*.22,1.82,0),V(sx*.16,1.84,0)],.014,.004,K.gold,12,5))}
 const orb=M(new THREE.SphereGeometry(.1,24,18),new THREE.MeshPhysicalMaterial({color:K.p.gem,emissive:K.p.gem,emissiveIntensity:.7,roughness:.05,clearcoat:1,transparent:true,opacity:.92}));orb.scale.setScalar(1.35);orb.position.set(0,1.9,0);g.add(orb);return 'staff'},
arc({g}){const K=skMats();const H2=1.15;const lim=[];for(let i=0;i<=40;i++){const u=i/40*2-1;const au=Math.abs(u);lim.push(V(-.22*(1-u*u)+(au>.82?(au-.82)*.9:0),u*H2,0))}const wd=PM(new THREE.Color(K.p.trim).lerp(new THREE.Color(0x5a3a1a),.4),.45,.6,{map:null});g.add(tube(lim,.032,.032,wd,120,8));
 const leaf=new THREE.MeshStandardMaterial({color:0x7a9a3a,roughness:.6,side:THREE.DoubleSide});for(let i=2;i<39;i+=3){const p=lim[i];const sx=i%2?1:-1;g.add(tube([p,p.clone().add(V(-.05,sx*.04,0)),p.clone().add(V(-.09,sx*.07,.01))],.012,.002,wd,6,4));if(i%2){const f=feather(.08,.03,leaf);f.position.copy(p).add(V(-.05,0,0));f.rotation.z=Math.PI/2+sx*.5;g.add(f)}}
 for(const sy of[-1,1]){const tp=M(new THREE.ConeGeometry(.02,.12,5),K.gold);tp.position.copy(lim[sy>0?40:0]);tp.rotation.z=sy>0?-.6:Math.PI+.6;g.add(tp)}
 const str=new THREE.Line(new THREE.BufferGeometry().setFromPoints([lim[1],lim[39]]),new THREE.LineBasicMaterial({color:0x222222}));g.add(str);const gp=M(new THREE.CylinderGeometry(.045,.045,.24,10),K.wrap);gp.position.set(-.22,0,0);g.add(gp);
 g.rotation.y=Math.PI;return 'bow'},
arbalete({g}){const K=skMats();const wd=PM(0x5a3418,.45,.4,{map:grainTex()});const st=plate([[-.05,-.5],[-.06,.6],[0,.8],[.06,.6],[.05,-.5],[0,-.62]],.08,wd,.01);g.add(st);const tr=plate([[-.035,-.45],[-.04,.6],[0,.75],[.04,.6],[.035,-.45]],.1,K.gold,.004);tr.scale.set(.5,1,1);g.add(tr);
 const tail=plate([[0,-.6],[.09,-.78],[0,-1.0],[-.09,-.78]],.07,wd,.008);g.add(tail);skDiamond(g,K,V(0,-.8,0),.6,K.acc);const tip=plate([[0,.75],[.05,.82],[0,.92],[-.05,.82]],.06,K.gold,.006);g.add(tip);
 const arcP=[];for(let i=0;i<=24;i++){const u=i/24*2-1;arcP.push(V(u*.62,.5+(1-u*u)*.14,0))}g.add(tube(arcP,.03,.03,wd,60,8));for(const sx of[-1,1]){const cap=M(new THREE.BoxGeometry(.08,.08,.08),PM(0x8a6a3a,.4,.7,{map:null}));cap.position.set(sx*.63,.5,0);g.add(cap)}
 const cross=plate([[-.36,.33],[.36,.33],[.3,.4],[-.3,.4]],.06,wd,.008);g.add(cross);for(const sx of[-1,1]){const c2=M(new THREE.BoxGeometry(.07,.07,.07),PM(0x8a6a3a,.4,.7,{map:null}));c2.position.set(sx*.37,.365,0);g.add(c2)}
 const str=new THREE.Line(new THREE.BufferGeometry().setFromPoints([V(-.6,.5,0),V(0,.22,.05),V(.6,.5,0)]),new THREE.LineBasicMaterial({color:0x222222}));g.add(str);const bolt=M(new THREE.CylinderGeometry(.012,.012,.62,6),PM(0x5a7aaa,.3,.9,{map:null}));bolt.position.set(0,.5,.06);g.add(bolt);const bh=M(new THREE.ConeGeometry(.025,.08,6),K.steel);bh.position.set(0,.84,.06);g.add(bh);return 'xbow'}
};
// ================= UNIQUES : inspirées d'armes cultes (films, animés) =================
function txtTex(txt,col='#9fd8ff'){const c=document.createElement('canvas');c.width=64;c.height=512;const x=c.getContext('2d');x.fillStyle='rgba(0,0,0,0)';x.fillRect(0,0,64,512);x.fillStyle=col;x.font='bold 54px serif';x.textAlign='center';[...txt].forEach((ch,i)=>x.fillText(ch,32,70+i*110));const t=new THREE.CanvasTexture(c);return t}
function bright(col,r=.25,mt=.65,o={}){return PM(col,r,mt,Object.assign({map:null,clearcoat:.5,emissive:0x202328},o))}
Object.assign(UNIQ,{
// Croc bleu — Dard (Sting, Le Seigneur des Anneaux) : lame elfique qui luit en bleu
dague({g,anim}){const st=bright(0xe6eef6);const pts=[[-.06,.05],[-.078,.3],[-.052,.62],[0,.84],[.052,.62],[.078,.3],[.06,.05]];
 const geo=new THREE.ExtrudeGeometry(shp(pts),{depth:.016,bevelEnabled:true,bevelThickness:.01,bevelSize:.014,bevelSegments:2});geo.translate(0,0,-.008);g.add(M(geo,st));
 const glow=new THREE.Mesh(new THREE.ShapeGeometry(shp(pts.map(([x,y])=>[x*1.25,y*1.03]))),GM(0x5ab4ff,.35,2.2));glow.position.z=.02;g.add(glow);const glow2=glow.clone();glow2.position.z=-.02;g.add(glow2);anim.push(t=>{glow.material.opacity=.25+.2*Math.sin(t*2.4)});
 g.add(tube([V(0,.06,.02),V(0,.6,.02)],.006,.004,st,6,4));g.add(tube([V(0,.06,-.02),V(0,.6,-.02)],.006,.004,st,6,4));
 const rn=new THREE.Mesh(new THREE.PlaneGeometry(.035,.4),new THREE.MeshBasicMaterial({map:runeTex(4),color:new THREE.Color(.6,1.4,2.6),transparent:true,toneMapped:false,blending:THREE.AdditiveBlending,depthWrite:false}));rn.position.set(0,.32,.022);g.add(rn);
 for(const sx of[-1,1])g.add(tube([V(sx*.02,.03,0),V(sx*.1,.03,0),V(sx*.14,.09,0),V(sx*.11,.18,0)],.02,.006,st,16,6));
 const gr=M(new THREE.CylinderGeometry(.026,.03,.22,12),new THREE.MeshStandardMaterial({color:0xffffff,roughness:.7,map:(()=>{const t=diaTex('#5a3a22','#8a6a4a').clone();t.needsUpdate=true;t.repeat.set(2,5);return t})()}));gr.position.y=-.1;g.add(gr);
 const pm=M(new THREE.SphereGeometry(.04,14,10),st);pm.scale.set(1,1.5,1);pm.position.y=-.25;g.add(pm);return '1h'},
// Larme d'Yggdrasil — Andúril (Le Seigneur des Anneaux), runes vertes façon Excalibur
epee_longue({g,anim}){const st=bright(0xe8edf2);const L=1.5;const pts=[[-.052,.06],[-.052,1.3],[0,L],[.052,1.3],[.052,.06]];const geo=new THREE.ExtrudeGeometry(shp(pts),{depth:.016,bevelEnabled:true,bevelThickness:.01,bevelSize:.013,bevelSegments:2});geo.translate(0,0,-.008);g.add(M(geo,st));
 for(const z of[.019,-.019]){const fu=M(new THREE.PlaneGeometry(.022,1.05),bright(0x9aa4ae,.3,.9));fu.position.set(0,.62,z);if(z<0)fu.rotation.y=Math.PI;g.add(fu);const rn=new THREE.Mesh(new THREE.PlaneGeometry(.02,.9),new THREE.MeshBasicMaterial({map:runeTex(11),color:new THREE.Color(.8,2.6,1.2),transparent:true,toneMapped:false,blending:THREE.AdditiveBlending,depthWrite:false}));rn.position.set(0,.6,z*1.12);if(z<0)rn.rotation.y=Math.PI;g.add(rn);anim.push(t=>{rn.material.opacity=.6+.4*Math.sin(t*1.6)})}
 for(const[y,k]of[[.12,0],[.2,1]]){const o=k?M(new THREE.TorusGeometry(.022,.005,6,16,Math.PI*1.3),st):M(new THREE.CircleGeometry(.02,12),bright(0xd8b060,.3,1));o.position.set(0,y,.022);g.add(o)}
 g.add(tube([V(-.26,.11,0),V(-.16,.02,0),V(0,.0,0),V(.16,.02,0),V(.26,.11,0)],.02,.02,st,30,8));for(const sx of[-1,1]){const k=M(new THREE.SphereGeometry(.03,10,8),st);k.position.set(sx*.27,.12,0);g.add(k);g.add(tube([V(sx*.12,.03,0),V(sx*.17,.1,0),V(sx*.13,.14,0)],.008,.004,st,8,4))}
 const gr=M(new THREE.CylinderGeometry(.03,.032,.42,12),new THREE.MeshStandardMaterial({color:0x2a1c14,roughness:.85,map:grainTex()}));gr.position.y=-.21;g.add(gr);for(const y of[-.02,-.42])g.add(M(new THREE.CylinderGeometry(.036,.036,.03,12),st).translateY(y));
 const pm=M(new THREE.DodecahedronGeometry(.055),st);pm.scale.y=1.3;pm.position.y=-.49;g.add(pm);return '1h'},
// Aiguille de la Fileuse — Aiguille (Needle, Game of Thrones)
rapiere({g,anim}){const st=bright(0xe8edf2);const bl=M(new THREE.CylinderGeometry(.004,.016,1.15,6),st);bl.position.y=.62;g.add(bl);
 const q=M(new THREE.CylinderGeometry(.01,.01,.24,8),st);q.rotation.z=Math.PI/2;q.position.y=.03;g.add(q);for(const sx of[-1,1]){const c=M(new THREE.SphereGeometry(.016,8,6),st);c.position.set(sx*.12,.03,0);g.add(c)}const rg=M(new THREE.TorusGeometry(.045,.008,6,20),st);rg.position.set(0,.06,.0);rg.rotation.y=Math.PI/2;g.add(rg);
 const sp=[];for(let i=0;i<=80;i++){const u=i/80;const a=u*6.283*12;sp.push(V(Math.cos(a)*.03,-u*.28,Math.sin(a)*.03))}g.add(M(new THREE.CylinderGeometry(.027,.027,.28,10),new THREE.MeshStandardMaterial({color:0x2a2a30})).translateY(-.14));g.add(tube(sp,.006,.006,st,400,4));
 const pm=M(new THREE.CylinderGeometry(.045,.045,.03,18),st);pm.position.y=-.31;g.add(pm);
 for(let k=0;k<3;k++){const ln=new THREE.Line(new THREE.BufferGeometry().setFromPoints(Array.from({length:30},()=>V(0,0,0))),new THREE.LineBasicMaterial({color:new THREE.Color(2,1.6,.8),toneMapped:false,transparent:true,blending:THREE.AdditiveBlending}));g.add(ln);anim.push(t=>{const pa=ln.geometry.attributes.position;for(let i=0;i<30;i++){const u=i/29;pa.setXYZ(i,Math.sin(u*8+t*2+k*2)*.05*u+(k-1)*.025*u,.1+u*1.1,Math.cos(u*6+t*1.6+k)*.07*u)}pa.needsUpdate=true})}
 return '1h'},
// Fendeuse de Montagnes — la hache de Gimli (Le Seigneur des Anneaux)
hache({g,anim}){const st=bright(0xc8ccd2,.3,.8);const iron=PM(0x3a3a40,.4,.9,{map:null});const brz=PM(0xb08a48,.3,1,{map:null});const wood=new THREE.MeshStandardMaterial({color:0x3a2414,roughness:.8,map:grainTex()});
 g.add(M(new THREE.CylinderGeometry(.04,.046,1.25,12),wood).translateY(.25));[-.3,-.1,.4,.62].forEach(y=>g.add(M(new THREE.CylinderGeometry(.05,.05,.04,12),brz).translateY(y)));const sp=M(new THREE.ConeGeometry(.045,.16,6),iron);sp.rotation.x=Math.PI;sp.position.y=-.45;g.add(sp);
 const hd=new THREE.Group();hd.position.y=.82;g.add(hd);for(const sx of[-1,1]){const s=new THREE.Shape();s.moveTo(.06,.12);s.quadraticCurveTo(.2,.14,.32,.3);s.quadraticCurveTo(.44,.02,.36,-.36);s.quadraticCurveTo(.28,-.3,.22,-.42);s.lineTo(.18,-.22);s.quadraticCurveTo(.12,-.1,.06,-.1);s.closePath();const p=shapePts(s,28).map(([x,y])=>[x*sx,y]);const b=new THREE.ExtrudeGeometry(shp(p),{depth:.03,bevelEnabled:true,bevelThickness:.012,bevelSize:.016,bevelSegments:2});b.translate(0,0,-.015);hd.add(M(b,st));
  const inner=plate(scaleAbout(p,sx*.06,0,.62),.045,iron,.006);hd.add(inner);for(const z of[.03,-.03]){const kn=new THREE.Mesh(new THREE.PlaneGeometry(.12,.12),new THREE.MeshBasicMaterial({map:runeTex(6),color:new THREE.Color(2.4,1.4,.5),transparent:true,toneMapped:false,blending:THREE.AdditiveBlending,depthWrite:false}));kn.position.set(sx*.2,.0,z);if(z<0)kn.rotation.y=Math.PI;hd.add(kn)}}
 hd.add(M(new THREE.BoxGeometry(.13,.3,.12),iron));for(const y of[.16,-.16])hd.add(M(new THREE.BoxGeometry(.15,.03,.14),brz).translateY(y));const tp=M(new THREE.ConeGeometry(.04,.18,4),iron);tp.position.y=.25;hd.add(tp);return '1h'},
// Jugement de l'Aube — la masse de Sauron (Le Seigneur des Anneaux), éclats d'aube dans le fer noir
masse({g,anim}){const blk=PM(0x18161a,.35,.9,{map:null});const lt=GM(0xffe0a0,.9,2.4);
 g.add(M(new THREE.CylinderGeometry(.04,.05,1.3,10),blk).translateY(.15));for(let i=0;i<6;i++){const b=M(new THREE.TorusGeometry(.05,.012,6,6),blk);b.rotation.x=Math.PI/2;b.position.y=-.4+i*.08;g.add(b)}const pm=M(new THREE.ConeGeometry(.06,.18,5),blk);pm.rotation.x=Math.PI;pm.position.y=-.6;g.add(pm);
 const hd=new THREE.Group();hd.position.y=.95;hd.scale.setScalar(1.5);g.add(hd);hd.add(M(new THREE.CylinderGeometry(.09,.06,.3,6),blk));for(let i=0;i<7;i++){const a=i/7*6.283;const f=plate([[-.04,0],[-.02,.3],[0,.48],[.03,.28],[.05,0]],.03,blk,.006);f.position.set(Math.sin(a)*.07,-.05,Math.cos(a)*.07);f.rotation.y=a;f.rotateX(-.35);hd.add(f);const cr=M(new THREE.PlaneGeometry(.012,.22),lt);cr.position.set(Math.sin(a)*.1,.1,Math.cos(a)*.1);cr.rotation.y=a;cr.rotateX(-.35);hd.add(cr)}
 const core=M(new THREE.SphereGeometry(.07,12,10),lt);core.position.y=.12;hd.add(core);anim.push(t=>{core.scale.setScalar(1+.2*Math.sin(t*2))});return '1h'},
// Moisson d'Hel — Kazeshini (Bleach) : deux faucilles-moulinets reliées par une chaîne
faucille({g,anim}){const blk=PM(0x121216,.25,.9,{map:null,clearcoat:.6});const edge=bright(0xd8dde2);const ch=PM(0x3a3a40,.45,.9,{map:null});
 const piece=()=>{const p=new THREE.Group();p.add(M(new THREE.CylinderGeometry(.035,.035,.32,10),new THREE.MeshStandardMaterial({color:0x2a1a1a,roughness:.8})).translateY(-.16));p.add(M(new THREE.TorusGeometry(.06,.02,8,20),blk));
  for(const k of[0,1]){const s=new THREE.Shape();s.moveTo(.04,-.02);s.quadraticCurveTo(.3,.0,.42,.28);s.quadraticCurveTo(.3,.14,.08,.08);s.closePath();const b=plate(shapePts(s,20),.025,blk,.006);b.rotation.z=k*Math.PI;p.add(b);const e=new THREE.QuadraticBezierCurve(new THREE.Vector2(.04,-.02),new THREE.Vector2(.3,0),new THREE.Vector2(.42,.28)).getPoints(10).map(q=>V(q.x,q.y,0).applyAxisAngle(V(0,0,1),k*Math.PI));p.add(tube(e,.007,.003,edge,12,4))}return p};
 const a=piece();g.add(a);const b=piece();b.position.set(.45,-.9,.1);b.rotation.set(.3,0,2.6);g.add(b);
 const pts=[];for(let i=0;i<=18;i++){const u=i/18;pts.push(V(u*.45+Math.sin(u*3)*.12,-.32-u*.55-Math.sin(u*Math.PI)*.12,u*.1))}skChain(g,pts,ch,.025);anim.push(t=>{a.rotation.z=Math.sin(t*.8)*.05;b.rotation.z=2.6+Math.sin(t*1.3)*.15});return '1h'},
// Glas des Neuf Cercles — chaîne en flammes façon Ghost Rider
fleau:(()=>{const old=UNIQ.fleau;return ctx=>{const k=old(ctx);const fl=[];for(let i=0;i<=12;i++){const u2=i/12;const p=V(Math.sin(u2*1.4)*.42,.12+Math.sin(u2*Math.PI*.55)*.75,0);for(let j=0;j<2;j++){const f=new THREE.Mesh(new THREE.ConeGeometry(.035,.14,6),GM(j?0xffc040:0xff4a10,.8,2.4));f.position.copy(p);ctx.g.add(f);fl.push({f,ph:i+j*.5,p})}}ctx.anim.push(t=>{fl.forEach(o=>{const s=.7+.5*Math.abs(Math.sin(t*9+o.ph*2.3));o.f.scale.set(s,s*1.4,s);o.f.position.y=o.p.y+.05*s})});return k}})(),
// Brindille de Circé — la Baguette de Sureau (Harry Potter)
baguette({g}){const wd=new THREE.MeshStandardMaterial({color:0x6e6458,roughness:.75,map:grainTex()});const pts=[];for(let i=0;i<=24;i++){const u=i/24;pts.push(V(Math.sin(u*7)*.006,-.3+u*.78,0))}g.add(tube(pts,.026,.012,wd,60,8));
 for(let i=0;i<7;i++){const y=-.22+i*.09;const r=.03-i*.002;const k=M(new THREE.SphereGeometry(r,10,8),wd);k.scale.set(1.15,.55,1.15);k.position.y=y;g.add(k)}for(let i=0;i<5;i++){const r=M(new THREE.TorusGeometry(.03,.007,6,14),wd);r.rotation.x=Math.PI/2;r.position.y=-.3+i*.035;g.add(r)}const end=M(new THREE.SphereGeometry(.03,10,8),wd);end.position.y=-.33;g.add(end);return '1h'},
// Murasame des Brumes — le sabre du Pilier de l'Eau (Demon Slayer) : lame bleue gravée
katana({g,anim}){const L=2.0,cv=.07;const s=new THREE.Shape();s.moveTo(-.04,0);s.lineTo(-.04,L*.94);s.quadraticCurveTo(-.025,L,.025,L*1.01);s.quadraticCurveTo(.048,L*.96,.044,L*.88);s.lineTo(.044,0);s.closePath();const geo=new THREE.ExtrudeGeometry(s,{depth:.018,bevelEnabled:true,bevelThickness:.009,bevelSize:.01,bevelSegments:2,curveSegments:10});geo.translate(0,0,-.009);bend(geo,L,cv);const bl=M(geo,PM(0x1a4ab8,.18,.85,{map:null,clearcoat:.8,emissive:0x0a1a40}));bl.position.y=.07;g.add(bl);
 const hm=[];for(let i=0;i<=50;i++){const u=i/50*.92;hm.push(V(cv*L*u*u+.03,.07+u*L,0))}for(const sz of[1,-1])g.add(tube(hm.map(p=>V(p.x,p.y,sz*.021)),.012,.008,bright(0xdfe8f2),100,4));
 for(const sz of[1,-1]){const k=new THREE.Mesh(new THREE.PlaneGeometry(.04,.32),new THREE.MeshBasicMaterial({map:txtTex('悪鬼滅殺','#e8f0ff'),transparent:true,depthWrite:false}));k.position.set(-.008,.32,sz*.0215);if(sz<0)k.rotation.y=Math.PI;g.add(k)}
 const hb=M(new THREE.BoxGeometry(.1,.08,.05),PM(0xc8a050,.25,1,{map:null}));hb.position.y=.07;g.add(hb);const ts=M(new THREE.CylinderGeometry(.1,.1,.025,6),PM(0x101418,.35,.8,{map:null}));ts.position.y=.025;g.add(ts);const tr=M(new THREE.TorusGeometry(.1,.008,4,6),PM(0xc8a050,.25,1,{map:null}));tr.rotation.x=Math.PI/2;tr.rotation.z=Math.PI/6;tr.position.y=.025;g.add(tr);
 const wt=diaTex('#101a3a','#e8e8f0').clone();wt.needsUpdate=true;wt.repeat.set(2,11);const gp=M(new THREE.CylinderGeometry(.034,.034,.58,12),new THREE.MeshStandardMaterial({map:wt,roughness:.7}));gp.position.y=-.29;g.add(gp);g.add(M(new THREE.CylinderGeometry(.037,.034,.05,12),PM(0x101418,.4,.8,{map:null})).translateY(-.6));
 const drops=[];const dm=PM(0xbfe6ff,.02,0,{map:null,transparent:true,opacity:.8,emissive:0x2a7ab0,emissiveIntensity:.6});for(let i=0;i<6;i++){const d=M(new THREE.SphereGeometry(.018,8,6),dm);d.scale.y=1.6;g.add(d);drops.push({d,ph:i/6})}anim.push(t=>{drops.forEach(o=>{const f=(t*.5+o.ph)%1;const u=.3+o.ph*.6;o.d.position.set(cv*L*u*u+.05,.07+u*L-f*.9,0);o.d.material.opacity=.8*(1-f)})});return '2h'},
// Couperet de Vif-Argent — Stormbreaker (Avengers) : hache-marteau au manche de bois vivant
grande_hache({g,anim}){const uru=PM(0xc8ced6,.1,1,{map:null,clearcoat:1});const dark=PM(0x3a3e44,.35,.95,{map:null});const bark=new THREE.MeshStandardMaterial({color:0x5a3e26,roughness:.95,map:grainTex()});
 const hp=[];for(let i=0;i<=14;i++){const u=i/14;hp.push(V(Math.sin(u*9)*.012,-.65+u*2.2,Math.cos(u*7)*.01))}g.add(tube(hp,.05,.045,bark,40,8));for(let i=0;i<4;i++){const r=M(new THREE.TorusGeometry(.055,.012,6,16),new THREE.MeshStandardMaterial({color:0x2a1a10,roughness:.9}));r.rotation.x=Math.PI/2+.4;r.position.y=-.5+i*.07;g.add(r)}
 const hd=new THREE.Group();hd.position.y=1.4;g.add(hd);const s=new THREE.Shape();s.moveTo(.08,.2);s.quadraticCurveTo(.3,.26,.52,.5);s.lineTo(.56,.34);s.quadraticCurveTo(.66,0,.58,-.42);s.quadraticCurveTo(.34,-.24,.08,-.2);s.closePath();const p=shapePts(s,30);const b=new THREE.ExtrudeGeometry(shp(p),{depth:.04,bevelEnabled:true,bevelThickness:.014,bevelSize:.02,bevelSegments:2});b.translate(0,0,-.02);hd.add(M(b,uru));hd.add(plate(scaleAbout(p,.08,0,.55),.06,dark,.008));
 hd.add(M(new THREE.BoxGeometry(.18,.42,.2),dark));const hm=M(new THREE.BoxGeometry(.22,.2,.2),uru);hm.position.x=-.18;hd.add(hm);for(const y of[.06,-.06]){const pr=M(new THREE.ConeGeometry(.03,.12,4),uru);pr.rotation.z=Math.PI/2;pr.position.set(-.34,y,0);hd.add(pr)}
 for(const z of[.105,-.105]){const rn=new THREE.Mesh(new THREE.PlaneGeometry(.14,.34),new THREE.MeshBasicMaterial({map:runeTex(14),color:new THREE.Color(1.6,2.2,3),transparent:true,toneMapped:false,blending:THREE.AdditiveBlending,depthWrite:false}));rn.position.z=z;if(z<0)rn.rotation.y=Math.PI;hd.add(rn);anim.push(t=>{rn.material.opacity=.5+.5*Math.abs(Math.sin(t*1.7))})}return '2h'},
// Poing d'Ymir — Mjöllnir (Thor), givré
marteau({g,anim}){const st=bright(0xb8c0c8,.3,.9);const lth=new THREE.MeshStandardMaterial({color:0x4a2e1c,roughness:.85,map:grainTex()});
 const hd=M(new THREE.BoxGeometry(.42,.26,.26),st);hd.position.y=.62;g.add(hd);for(const sx of[-1,1]){const f=M(new THREE.TorusKnotGeometry(.06,.012,60,6,2,3),st);f.position.set(sx*.215,.62,0);f.rotation.y=sx*Math.PI/2;f.scale.z=.3;g.add(f);for(const y of[.1,-.1]){const b=M(new THREE.BoxGeometry(.02,.03,.27),st);b.position.set(sx*.2,.62+y,0);g.add(b)}}
 const lb=M(new THREE.CylinderGeometry(.042,.04,.1,12),st);lb.position.y=.46;g.add(lb);const gr=M(new THREE.CylinderGeometry(.034,.034,.45,10),lth);gr.position.y=.2;g.add(gr);for(let i=0;i<9;i++){const w=M(new THREE.TorusGeometry(.037,.008,5,12),lth);w.rotation.x=Math.PI/2+(i%2?.3:-.3);w.position.y=.0+i*.045;g.add(w)}const pm=M(new THREE.CylinderGeometry(.045,.04,.05,12),st);pm.position.y=-.04;g.add(pm);
 g.add(tube([V(0,-.07,0),V(.05,-.16,0),V(0,-.26,0),V(-.05,-.16,0),V(0,-.07,0)],.012,.012,lth,30,4));
 const ice=PM(0xcff0ff,.04,0,{map:null,transparent:true,opacity:.75,emissive:0x2a7ab0,emissiveIntensity:.5,clearcoat:1});for(let i=0;i<10;i++){const c=M(new THREE.OctahedronGeometry(.025+Math.random()*.03),ice);c.scale.y=2;c.position.set((Math.random()-.5)*.44,.62+(Math.random()-.5)*.26,(Math.random()<.5?1:-1)*.13);c.rotation.z=Math.random();g.add(c)}return '1h'},
// Garde des Mille Portes — la lame du Dragon Vert (guandao de Guan Yu)
hallebarde({g,anim}){const st=bright(0xe2e8ee);const gold=PM(0xd0a048,.25,1,{map:null});const red=PM(0x7a0c0c,.35,.4,{map:null,clearcoat:.8});
 g.add(M(new THREE.CylinderGeometry(.035,.04,2.7,10),red).translateY(.55));[-.75,1.85].forEach(y=>g.add(M(new THREE.CylinderGeometry(.045,.045,.06,10),gold).translateY(y)));const sp=M(new THREE.ConeGeometry(.04,.22,6),gold);sp.rotation.x=Math.PI;sp.position.y=-.9;g.add(sp);
 const hd=new THREE.Group();hd.position.y=1.95;g.add(hd);const s=new THREE.Shape();s.moveTo(-.05,0);s.lineTo(.07,0);s.quadraticCurveTo(.26,.25,.22,.62);s.quadraticCurveTo(.16,.85,.02,.98);s.quadraticCurveTo(.02,.8,-.06,.7);s.lineTo(-.12,.74);s.lineTo(-.08,.6);s.quadraticCurveTo(-.06,.3,-.05,0);s.closePath();const p=shapePts(s,30);const b=new THREE.ExtrudeGeometry(shp(p),{depth:.02,bevelEnabled:true,bevelThickness:.01,bevelSize:.014,bevelSegments:2});b.translate(0,0,-.01);hd.add(M(b,st));
 const dh=new THREE.Group();dh.position.set(0,.04,0);hd.add(dh);dh.add(M(new THREE.ConeGeometry(.09,.24,6),gold).translateY(-.02));const jw=M(new THREE.ConeGeometry(.06,.18,6),gold);jw.rotation.z=-.5;jw.position.set(.06,.12,0);dh.add(jw);for(const sz of[1,-1]){const e=M(new THREE.SphereGeometry(.018,6,6),GM(0xff3020,1,2.4));e.position.set(.04,.08,sz*.05);dh.add(e);dh.add(tube([V(-.02,.06,sz*.04),V(-.1,.14,sz*.05),V(-.12,.26,sz*.04)],.018,.003,gold,10,5))}
 for(let i=0;i<14;i++){const f=M(new THREE.CylinderGeometry(.008,.003,.3,4),PM(0xb01010,.8,0,{map:null}));f.position.set(Math.cos(i)*.04,-.18,Math.sin(i)*.04);f.rotation.set(Math.sin(i)*.3,0,Math.cos(i)*.3);hd.add(f);anim.push(t=>{f.rotation.z=Math.cos(i)*.3+Math.sin(t*2+i)*.1})}return '2h'},
// Œil du Cyclone — le bâton de Gandalf (Le Seigneur des Anneaux)
baton({g,anim}){const wd=new THREE.MeshStandardMaterial({color:0x5a4a3a,roughness:.9,map:grainTex()});const pts=[];for(let i=0;i<=30;i++){const u=i/30;pts.push(V(Math.sin(u*11)*.015+Math.sin(u*3)*.02,-.95+u*2.75,Math.cos(u*9)*.012))}g.add(tube(pts,.042,.034,wd,90,8));
 for(let i=0;i<6;i++){const k=M(new THREE.SphereGeometry(.045,8,6),wd);k.scale.set(1,.6,1);k.position.copy(pts[4+i*4]);g.add(k)}
 const top=pts[30];for(let k=0;k<5;k++){const a=k/5*6.283;const p=[];for(let i=0;i<=14;i++){const u=i/14;const r=.07+Math.sin(u*Math.PI)*.18;const ang=a+u*2.2;p.push(top.clone().add(V(Math.cos(ang)*r+u*.08,u*.52,Math.sin(ang)*r)))}g.add(tube(p,.03,.007,wd,30,6))}
 const hook=[];for(let i=0;i<=20;i++){const u=i/20;const a=u*Math.PI*1.4;hook.push(top.clone().add(V(Math.sin(a)*.28,.45+(1-Math.cos(a))*.16,0)))}g.add(tube(hook,.04,.01,wd,40,6));
 const cr=M(new THREE.OctahedronGeometry(.06),PM(0xe8f4ff,.02,0,{map:null,emissive:0xbfe8ff,emissiveIntensity:1.6,transparent:true,opacity:.95}));cr.scale.y=1.5;cr.position.copy(top).add(V(.03,.28,0));g.add(cr);anim.push(t=>{cr.rotation.y=t;cr.scale.setScalar(1+.1*Math.sin(t*2));cr.scale.y*=1.5});return 'staff'},
// Corde de l'Aurore — l'arc de Legolas (Le Seigneur des Anneaux)
arc({g,anim}){const wd=PM(0x3a2418,.4,.3,{map:grainTex()});const gold=PM(0xd8b060,.25,1,{map:null});const H2=1.3;const lim=[];for(let i=0;i<=40;i++){const u=i/40*2-1;const au=Math.abs(u);lim.push(V(-.18*(1-u*u)+(au>.85?(au-.85)*1.4:0),u*H2,0))}g.add(tube(lim,.03,.03,wd,120,8));
 for(let i=0;i<=40;i+=2){if(Math.abs(i-20)<4)continue;const p=lim[i];const lf=feather(.06,.025,gold);lf.position.copy(p).add(V(-.03,0,.0));lf.rotation.z=Math.PI/2+(i<20?-.4:.4);g.add(lf);const lf2=lf.clone();lf2.rotation.z=-Math.PI/2+(i<20?.4:-.4);lf2.position.x+=.06;g.add(lf2)}
 for(const sy of[-1,1]){const tp=tube([lim[sy>0?40:0],lim[sy>0?40:0].clone().add(V(.06,sy*.06,0)),lim[sy>0?40:0].clone().add(V(.08,sy*.02,0))],.02,.004,gold,10,5);g.add(tp)}
 const str=M(new THREE.CylinderGeometry(.004,.004,(lim[39].y-lim[1].y),4),GM(0xffe8b0,.9,2));str.position.set(lim[1].x,0,0);g.add(str);const gp=M(new THREE.CylinderGeometry(.045,.045,.26,10),new THREE.MeshStandardMaterial({color:0x2a4a2a,roughness:.8}));gp.position.set(-.18,0,0);g.add(gp);g.rotation.y=Math.PI;return 'bow'},
// Gueule de Wyrm — la grande arbalète de Bard et la Flèche Noire (Le Hobbit)
arbalete({g,anim}){const wd=new THREE.MeshStandardMaterial({color:0x4a2e1a,roughness:.8,map:grainTex()});const iron=PM(0x18181c,.35,.9,{map:null});const brz=PM(0x8a6a3a,.35,1,{map:null});
 const st=M(new THREE.BoxGeometry(.13,1.25,.11),wd);st.position.y=.12;g.add(st);for(const y of[-.35,.1,.55])g.add(M(new THREE.BoxGeometry(.15,.04,.13),iron).translateY(y));
 const wh=new THREE.Group();wh.position.set(.0,-.42,-.1);g.add(wh);wh.add(M(new THREE.TorusGeometry(.12,.015,6,24),iron).rotateY(Math.PI/2));for(let i=0;i<6;i++){const sp=M(new THREE.CylinderGeometry(.008,.008,.24,4),iron);sp.rotation.x=i/6*Math.PI;sp.rotateZ(Math.PI/2);wh.add(sp)}anim.push(t=>{wh.rotation.x=t*.5});
 const arcP=[];for(let i=0;i<=30;i++){const u=i/30*2-1;arcP.push(V(u*.82,.62+(1-u*u)*.2,0))}g.add(tube(arcP,.045,.03,iron,80,8));g.add(tube(arcP.map(p=>p.clone().add(V(0,-.03,.03))),.03,.02,wd,80,6));for(const sx of[-1,1]){const c=M(new THREE.BoxGeometry(.06,.1,.06),brz);c.position.set(sx*.82,.62,0);g.add(c)}
 const str=new THREE.Line(new THREE.BufferGeometry().setFromPoints([V(-.8,.6,0),V(0,.3,.06),V(.8,.6,0)]),new THREE.LineBasicMaterial({color:0x111111}));g.add(str);
 const ar=M(new THREE.CylinderGeometry(.02,.02,1.3,8),iron);ar.position.set(0,.6,.08);g.add(ar);const ah=plate([[-.07,0],[0,.22],[.07,0],[.03,.04],[0,-.02],[-.03,.04]],.03,iron,.006);ah.position.set(0,1.24,.08);g.add(ah);const em=M(new THREE.SphereGeometry(.05,8,6),GM(0xff6a10,.8,2.4));em.position.set(0,1.32,.08);g.add(em);anim.push(t=>{em.scale.setScalar(.8+.3*Math.sin(t*7))});return 'xbow'}
});

function sFury(g,m,type,anim){g.updateMatrixWorld(true);const inv=g.matrixWorld.clone().invert();const pts=[];g.traverse(o=>{if(o.isMesh&&o.geometry.attributes.position&&!(o.material&&o.material.transparent)){const p=o.geometry.attributes.position;const st=Math.max(1,Math.floor(p.count/60));for(let i=0;i<p.count;i+=st)pts.push(V(p.getX(i),p.getY(i),p.getZ(i)).applyMatrix4(o.matrixWorld).applyMatrix4(inv))}});if(!pts.length)return;
 const box=new THREE.Box3().setFromPoints(pts);const H=box.max.y-box.min.y;const SW=['dague','epee_courte','epee_longue','sabre','rapiere','katana','espadon'].includes(type);
 const horn=new THREE.MeshStandardMaterial({color:0x1a0e0e,roughness:.45,metalness:.3});const eyeM=new THREE.MeshBasicMaterial({color:new THREE.Color(m.gem.color).multiplyScalar(3),toneMapped:false});
 let c;if(SW){c=V(0,.02,0)}else if(type==='bouclier'){c=V(0,(box.max.y+box.min.y)/2,box.max.z)}else{let best=null;pts.forEach(p=>{if(p.y>box.min.y+H*.55&&(!best||Math.abs(p.x)>Math.abs(best.x)))best=p});c=V(0,best?best.y:box.max.y-H*.2,0)}
 if(type!=='arc'&&type!=='arbalete'&&type!=='fouet'){const hs=SW?Math.max(.18,H*.09):Math.max(.14,H*.07);for(const sx of[-1,1]){g.add(M(taperTube([c.clone().add(V(sx*.05,0,0)),c.clone().add(V(sx*hs*.9,hs*.2,-.02)),c.clone().add(V(sx*hs*1.15,hs*.85,-.05)),c.clone().add(V(sx*hs*.8,hs*1.4,-.08))],.032+hs*.08,.003,20,8),horn))}
  for(const z of[.045,-.045]){const e=M(new THREE.SphereGeometry(.03,12,10),eyeM);e.scale.set(1.4,.6,.5);e.position.copy(c).add(V(0,.01,z*(SW?1:1.6)));g.add(e);const pu=M(new THREE.SphereGeometry(.012,6,6),new THREE.MeshBasicMaterial({color:0}));pu.scale.set(.4,1.3,.5);pu.position.copy(e.position).add(V(0,0,z>0?.012:-.012));g.add(pu)}}
 const hi=pts.filter(p=>p.y>box.min.y+H*.45);const drops=[];const bm=new THREE.MeshPhysicalMaterial({color:0x8a0008,roughness:.1,clearcoat:1,emissive:0x3a0000});for(let i=0;i<7&&hi.length;i++){const p=hi[Math.floor(rnd()*hi.length)];const d=M(new THREE.SphereGeometry(.014,8,6),bm);g.add(d);drops.push({d,p,ph:rnd(),sp:.4+rnd()*.4})}
 anim.push(t=>{drops.forEach(o=>{const f=(t*o.sp+o.ph)%1;const fall=f<.4?0:(f-.4)/.6;o.d.position.set(o.p.x,o.p.y-fall*fall*1.2,o.p.z);o.d.scale.set(1,1+(f<.4?f*2:1.6),1);o.d.visible=fall<.95})})}

export function buildWeapon(type,st,r,seed=1,nature=null){{let h=2166136261;for(const ch of type+'|'+r+'|'+seed+'|'+st){h^=ch.charCodeAt(0);h=Math.imul(h,16777619)>>>0}SEED=h%2147483646+1;for(let i=0;i<5;i++)rnd()}const m=mats(st,r);const g=new THREE.Group();const S=m.S;let kind='1h';const runeMats=[];
 const addR=o=>{o.traverse(x=>{if(x.userData&&x.userData.rune)runeMats.push(x.userData.rune)})};
 const sword=(L,w,gw,gl,opt={})=>{const AR=[[1.22,.72,.85,1.05],[.84,1.5,1.25,.9],[1,1,1,1],[1.12,1.3,1.35,1.2],[.95,.85,.8,.85],[1.05,1.15,.7,1.3]][Math.floor(rnd()*6)];L*=AR[0]*R(.94,1.06);w*=AR[1]*R(.92,1.08);gw*=AR[2];gl*=AR[3]*R(.95,1.05);const b=blade(m,L,w,opt);b.position.y=.05;g.add(b);addR(b);const gd=guard(m,gw);gd.position.y=.03;g.add(gd);const hd=grip(m,gl);g.add(hd);g.add(pommel(m,-gl-.04,(opt.pom||1)*R(.85,1.25)));decorate(g,m,{pom:V(0,-gl-.08,0),grd:V(0,.03,0),gw:gw})};

 const anim=[];const ctx={g,m,anim,addR,nature};
 if(r==='U'&&UNIQ[type]){kind=UNIQ[type](ctx)}else if(r==='M'&&MYTH[type]){kind=MYTH[type](ctx)}else{
 switch(type){
 case 'dague':sword(.66,.15,.3,.3,{tip:.28});break;
 case 'epee_courte':sword(1.0,.19,.4,.32);break;
 case 'epee_longue':sword(1.55,.2,.5,.38,{pom:1.15});break;
 case 'sabre':sword(1.3,.2,.36,.36,{curve:.13,tip:.12});break;
 case 'rapiere':{sword(1.5,.06,.22,.34,{tip:.05,noFuller:true});const bk=M(new THREE.SphereGeometry(.16,16,10,0,6.3,0,1.3),m.accent);bk.material=m.accent.clone();bk.material.side=THREE.DoubleSide;bk.material.wireframe=m.ri<4;bk.rotation.x=Math.PI;bk.position.y=.12;g.add(bk);break}
 case 'espadon':{if(r==='U'&&nature==='Anti-magie'){m.blade.color.set(0x3a3a40);m.blade.roughness=.55;sword(3.0,.5,.55,.85,{pom:1.6,tip:.07,noFuller:true,variant:'slab',noHoles:true});kind='2h';break}const big=rnd()<.5||m.ri>=4;sword(big?2.9:2.55,big?.48:.34,big?.6:.8,.8,{pom:1.5,tip:.07,noFuller:true,hero:['slab','slab','cleaver','notched','sawback']});kind='2h';break}kind='2h';break;
 case 'katana':{const nod=rnd()<.5;const b=blade(m,nod?2.3:1.85,nod?.14:.12,{curve:.07,tip:.08,noFuller:true,vars:['straight','straight','ricasso','notched'],hero:['straight','notched','broken']});if(m.ri>=2&&rnd()<.7){const rb=ribbon(m,R(.5,.9));rb.position.y=-.3;g.add(rb)}b.position.y=.06;g.add(b);addR(b);const ts=M(new THREE.CylinderGeometry(.13,.13,.035,m.ri>=2?8:24),m.accent);ts.position.y=.04;g.add(ts);const hd=grip(m,.62,.045);g.add(hd);g.add(pommel(m,-.65));kind='2h';break}
 case 'hache':{const h=haft(m,1.05*R(.9,1.15),.045);g.add(h);const ah=axeHead(m,.42);ah.position.y=.72;g.add(ah);addR(ah);decorate(g,m,{pom:V(0,-.25,0),grd:V(0,.55,0),gw:.2});break}
 case 'grande_hache':{const h=haft(m,2.2*R(.9,1.12),.055);g.add(h);decorate(g,m,{pom:V(0,-.45,0),grd:V(0,1.2,0),gw:.25});const ah=axeHead(m,.78,true);ah.position.y=1.55;g.add(ah);addR(ah);if(m.ri>=2){const t=M(new THREE.ConeGeometry(.05,.3,8),m.blade);t.position.y=1.95;g.add(t)}kind='2h';break}
 case 'masse':{const h=haft(m,.95,.045,m.ri>=2);g.add(h);const hd=new THREE.Group();hd.position.y=.8;const core=M(new THREE.SphereGeometry(.11,14,10),m.accent);hd.add(core);const n=m.ri>=2?8:6;for(let i=0;i<n;i++){const a=i/n*6.283;const fs=new THREE.Shape();fs.moveTo(0,-.14);fs.lineTo(.13,-.06);fs.lineTo(.15,.08);fs.lineTo(0,.16);fs.closePath();const f=M(extrude(fs,.025,.006),m.blade);f.rotation.y=a;hd.add(f)}if(m.ri>=3)hd.add(spikesRing(m,.15,6,.1,0));const tp=M(new THREE.ConeGeometry(.04,.14,8),m.blade);tp.position.y=.2;hd.add(tp);g.add(hd);break}
 case 'marteau':{const h=haft(m,2.1,.055,m.ri>=3);g.add(h);const hd=new THREE.Group();hd.position.y=1.6;const mono=rnd()<.45;const bx=M(new THREE.BoxGeometry(mono?.55:.8,mono?.7:.42,mono?.55:.42),S.guard==='block'?m.accent:m.blade);if(mono)bx.position.y=.12;hd.add(bx);for(const s of[-1,1]){const f=M(new THREE.BoxGeometry(.08,.5,.5),m.accent);f.position.x=s*.4;hd.add(f)}if(m.ri>=2){const sp=M(new THREE.ConeGeometry(.07,.3,8),m.blade);sp.rotation.z=Math.PI/2;sp.position.x=-.46;hd.add(sp)}if(m.ri>=4){const rs=runeStrip(m,.24,.4,-.12,5,.152);rs.rotation.z=Math.PI/2;rs.children.forEach(c=>c.geometry=new THREE.PlaneGeometry(.24,.42));rs.position.set(.0,0,0);hd.add(rs);runeMats.push(rs.userData.rune)}g.add(hd);kind='2h';break}
 case 'fleau':{const h=grip(m,.5,.045);g.add(h);g.add(pommel(m,-.54));const cap=M(new THREE.CylinderGeometry(.06,.05,.12,10),m.accent);cap.position.y=.06;g.add(cap);const ch=new THREE.Group();g.add(ch);const pts=[];for(let i=0;i<7;i++){const l=M(new THREE.TorusGeometry(.035,.011,6,12),m.blade);l.position.set(i*.012,.15+i*.07,0);l.rotation.y=i%2?Math.PI/2:0;ch.add(l)}const ball=M(new THREE.SphereGeometry(.13,16,12),m.blade);ball.position.set(.09,.72,0);ch.add(ball);ball.add(spikesRing(m,.13,8,.1,0));const sr2=spikesRing(m,.1,5,.09,.08);ball.add(sr2);break}
 case 'faucille':{const h=grip(m,.42,.04);g.add(h);g.add(pommel(m,-.46,.8));const sh=new THREE.Shape();sh.absarc(0,0,.38,0,Math.PI*.95,false);sh.absarc(.04,-.02,.3,Math.PI*.9,0,true);const b=M(extrude(sh,.02,.008),m.blade);b.position.set(-.3,.1,0);g.add(b);break}
 case 'fouet':{const h=grip(m,.4,.04);g.add(h);g.add(pommel(m,-.44,.8));const pts=[];for(let i=0;i<30;i++){const u=i/29;pts.push(V(Math.sin(u*5)*.25*u,.05+u*1.4,Math.cos(u*4)*.12*u))}g.add(M(taperTube(pts,.03,.006,80,8),m.ri>=2?m.leather:m.wood));if(m.ri>=4){const sp=M(taperTube(pts,.036,.008,80,6),m.glow);g.add(sp)}break}
 case 'baguette':{g.add(M(taperTube([V(0,-.35,0),V(.01,0,0),V(-.01,.3,0),V(0,.5,0)],.028,.012,20,8),m.wood));if(m.ri>=1){const b=M(new THREE.CylinderGeometry(.035,.035,.08,10),m.accent);b.position.y=-.05;g.add(b)}const c=M(new THREE.OctahedronGeometry(.05),m.gem);c.scale.y=1.6;c.position.y=.56;g.add(c);break}
 case 'baton':{const L=R(2.2,2.8);const shaftK=['straight','gnarled','twist','segment'][Math.floor(rnd()*4)];const pts=[];for(let i=0;i<=12;i++){const u=i/12;let x=0,z=0;if(shaftK==='gnarled'){x=R(-.06,.06);z=R(-.06,.06)}pts.push(V(x,-.9+u*L,z))}
   const shaft=M(taperTube(pts,.055,.035,40,10),m.wood);g.add(shaft);
   if(shaftK==='twist'){const tw=[];for(let i=0;i<=80;i++){const u=i/80;const a=u*6.28*5;tw.push(V(Math.cos(a)*.05,-.9+u*L,Math.sin(a)*.05))}g.add(M(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(tw),160,.018,5),m.accent))}
   if(shaftK==='segment')for(let i=0;i<5;i++){const r=M(new THREE.CylinderGeometry(.065,.065,.06,10),m.accent);r.position.y=-.6+i*L*.17;g.add(r)}
   const top=-.9+L;const hd=new THREE.Group();hd.position.y=top;g.add(hd);const orb=M(new THREE.SphereGeometry(R(.08,.14),20,16),m.gem);
   const HK=['cage','claw','crescent','skull','cluster','branches','lantern','spikes','tome'];const hk=HK[Math.floor(rnd()*HK.length)];g.userData.head=hk;
   if(hk==='cage'){for(let i=0;i<(m.ri>=2?3:2);i++){const t=M(new THREE.TorusGeometry(.17,.02,8,32),m.accent);t.rotation.set(i*1.0,i*.6,0);t.position.y=.16;hd.add(t)}orb.position.y=.16;hd.add(orb)}
   else if(hk==='claw'){for(let i=0;i<4;i++){const a=i/4*6.283;hd.add(M(taperTube([V(0,0,0),V(Math.cos(a)*.14,.1,Math.sin(a)*.14),V(Math.cos(a)*.13,.26,Math.sin(a)*.13),V(Math.cos(a)*.05,.36,Math.sin(a)*.05)],.03,.006,16,6),m.accent))}orb.position.y=.2;hd.add(orb)}
   else if(hk==='crescent'){const sh=new THREE.Shape();sh.absarc(0,0,.3,Math.PI*.15,Math.PI*.85,false);sh.absarc(0,.07,.24,Math.PI*.8,Math.PI*.2,true);const cr=M(extrude(sh,.03,.01),m.blade);cr.rotation.z=Math.PI;cr.position.y=.32;hd.add(cr);orb.position.y=.18;hd.add(orb)}
   else if(hk==='skull'){const sk=skull(m,.13);sk.position.y=.12;hd.add(sk);orb.scale.setScalar(.5);orb.position.y=.32;hd.add(orb)}
   else if(hk==='cluster'){for(let i=0;i<7;i++){const c=M(new THREE.OctahedronGeometry(R(.04,.09)),m.gem);c.scale.y=2.4;c.position.set(R(-.08,.08),.12+R(0,.12),R(-.08,.08));c.rotation.set(R(-.5,.5),0,R(-.5,.5));hd.add(c)}}
   else if(hk==='branches'){for(let i=0;i<6;i++){const a=i/6*6.283;hd.add(M(taperTube([V(0,-.1,0),V(Math.cos(a)*.12,.08,Math.sin(a)*.12),V(Math.cos(a+.8)*.2,.3,Math.sin(a+.8)*.2)],.025,.004,14,6),m.wood))}orb.position.y=.1;hd.add(orb)}
   else if(hk==='lantern'){const hook=M(taperTube([V(0,0,0),V(.1,.18,0),V(.22,.18,0),V(.24,.08,0)],.02,.015,12,6),m.accent);hd.add(hook);const lan=M(new THREE.CylinderGeometry(.07,.09,.18,6,1,true),m.accent);lan.material=m.accent.clone();lan.material.wireframe=true;lan.position.set(.24,-.05,0);hd.add(lan);orb.position.set(.24,-.05,0);orb.scale.setScalar(.6);hd.add(orb)}
   else if(hk==='spikes'){for(let i=0;i<5;i++){const a=i/5*6.283;const sp=M(new THREE.ConeGeometry(.03,.35,6),m.blade);sp.position.set(Math.cos(a)*.08,.2,Math.sin(a)*.08);sp.rotation.set(Math.sin(a)*.3,0,-Math.cos(a)*.3);hd.add(sp)}orb.position.y=.12;hd.add(orb)}
   else if(hk==='tome'){const bk=M(new THREE.BoxGeometry(.24,.32,.06),m.leather);bk.position.y=.35;hd.add(bk);const pg=M(new THREE.BoxGeometry(.2,.3,.05),new THREE.MeshStandardMaterial({color:0xd8ccaa}));pg.position.set(.02,.35,0);hd.add(pg);const hold=M(new THREE.TorusGeometry(.1,.015,6,20,Math.PI),m.accent);hold.position.y=.12;hd.add(hold);orb.scale.setScalar(.5);orb.position.y=.12;hd.add(orb)}
   if(m.ri>=2&&rnd()<.6){const rb=ribbon(m,R(.3,.6));rb.position.y=top-.15;g.add(rb)}if(m.ri>=1&&rnd()<.4){const ch=chainDangle(m,.25,5);ch.position.set(.06,top-.05,0);g.add(ch)}
   kind='staff';break}
 case 'lance':{const h=haft(m,2.6,.045);g.add(h);const b=blade(m,.55,.2,{tip:.35,leaf:true,noRunes:m.ri<4});b.position.y=2.15;g.add(b);addR(b);const col=M(new THREE.CylinderGeometry(.06,.05,.14,10),m.accent);col.position.y=2.12;g.add(col);if(m.ri>=2){const gd=guard(m,.22);gd.position.y=2.15;gd.scale.setScalar(.6);g.add(gd)}kind='2h';break}
 case 'hallebarde':{const h=haft(m,2.6,.05);g.add(h);const ah=axeHead(m,.46);ah.position.y=2.05;g.add(ah);addR(ah);const sp=blade(m,.5,.13,{tip:.4,noFuller:true,noRunes:true});sp.position.y=2.22;g.add(sp);const hk=M(taperTube([V(0,0,0),V(-.2,.04,0),V(-.3,.16,0)],.035,.005,12,6),m.blade);hk.position.y=2.05;g.add(hk);kind='2h';break}
 case 'faux':{const h=M(taperTube([V(0,-.5,0),V(.06,.6,0),V(-.02,1.6,0),V(.04,2.2,0)],.045,.04,30,8),m.wood);g.add(h);const sh=new THREE.Shape();sh.moveTo(0,.06);sh.quadraticCurveTo(.55,.5,1.3,.02);sh.quadraticCurveTo(.6,.18,0,-.24);sh.closePath();const b=M(extrude(sh,.035,.01),m.blade);b.position.set(.03,2.12,0);b.rotation.z=-.15;g.add(b);if(m.ri>=3&&rnd()<.6){const b2=b.clone();b2.scale.set(-.75,.75,1);b2.position.y=1.95;b2.rotation.z=.2;g.add(b2)}if(rnd()<.6){const ch=chainDangle(m,.45,7);ch.position.set(0,2.05,0);g.add(ch)}if(m.ri>=4){const rs=new THREE.Mesh(new THREE.ShapeGeometry(sh),m.glow.clone());rs.material.opacity=.25;rs.position.copy(b.position);rs.rotation.z=-.15;rs.position.z=.02;g.add(rs)}const gr=grip(m,.3,.05);gr.position.y=.9;g.add(gr);kind='2h';break}
 case 'arc':{const BK=['long','recurve','reflex','bone','wing','blade'];const bk=BK[Math.floor(rnd()*BK.length)];g.userData.bow=bk;const H2=bk==='long'?1.35:R(1.0,1.2);const lim=[];
   for(let i=0;i<=24;i++){const u=i/24*2-1;const au=Math.abs(u);let x=-.18*(1-u*u);if(bk==='recurve'&&au>.75)x+=(au-.75)*.9;if(bk==='reflex'){x=-.12*(1-u*u)+(au>.6?(au-.6)*.5:0);if(au<.15)x-=.06}if(bk==='wing')x=-.25*(1-u*u)+(au>.8?(au-.8)*1.2:0);lim.push(V(x,u*H2,0))}
   const limbM=bk==='bone'?new THREE.MeshStandardMaterial({color:0xcbbf9e,roughness:.7,map:grimeTex()}):(bk==='blade'?m.blade:(m.ri>=5&&m.st==='Draconique'?m.blade:m.wood));
   g.add(M(taperTube(lim,bk==='reflex'?.055:.045,bk==='reflex'?.055:.045,80,8),limbM));
   const tipA=lim[0],tipB=lim[lim.length-1];const str=new THREE.Line(new THREE.BufferGeometry().setFromPoints([tipB,tipA]),new THREE.LineBasicMaterial({color:m.ri>=4?m.S.glow:0xd8d0c0}));g.add(str);
   const gp=grip(m,.26,.05);gp.position.set(-.18,.13,0);g.add(gp);
   if(bk==='bone'){for(let i=0;i<8;i++){const p=lim[2+Math.floor(rnd()*20)];const sp=M(new THREE.ConeGeometry(.02,.12,5),limbM);sp.position.copy(p);sp.position.x-=.04;sp.rotation.z=Math.PI/2;g.add(sp)}}
   if(bk==='wing'){for(let i=0;i<14;i++){const u=i/13;for(const s2 of[1,-1]){const sh=new THREE.Shape();sh.moveTo(0,0);sh.quadraticCurveTo(-.08,.04,-.22,0);sh.quadraticCurveTo(-.08,-.03,0,0);const f=M(extrude(sh,.006,.002),m.accent);const p=lim[Math.round(12+s2*u*11)];f.position.copy(p);f.rotation.z=s2*(.2+u*.5);g.add(f)}}}
   if(bk==='blade'){for(const s2 of[1,-1]){const bl=blade(m,.55,.12,{tip:.4,noFuller:true,noRunes:true,variant:'straight',noHoles:true});bl.position.copy(lim[s2>0?22:2]);bl.rotation.z=s2>0?-2.6:-.5;g.add(bl)}}
   if(m.ri>=2)for(const p of[tipA,tipB]){const t=M(new THREE.ConeGeometry(.04,.12,8),m.accent);t.position.copy(p);if(p.y<0)t.rotation.x=Math.PI;g.add(t)}
   if(m.ri>=2&&rnd()<.6){const rb=ribbon(m,R(.25,.45));rb.position.set(-.2,0,0);g.add(rb)}
   g.rotation.y=Math.PI;kind='bow';break}
 case 'arbalete':{const XK=['light','heavy','repeater','double','skull','windlass'];const xk=XK[Math.floor(rnd()*XK.length)];g.userData.xbow=xk;const big=xk==='heavy'||xk==='windlass';
   const stock=M(new THREE.BoxGeometry(big?.16:.12,big?1.2:1.0,big?.14:.1),m.wood);stock.position.y=.1;g.add(stock);const butt=M(new THREE.BoxGeometry(.14,.3,.2),m.wood);butt.position.set(0,-.45,-.04);butt.rotation.x=.3;g.add(butt);
   const span=big?.8:R(.45,.6);const curveK=rnd()<.5;const mkLimb=(y)=>{const lim=[];for(let i=0;i<=16;i++){const u=i/16*2-1;const au=Math.abs(u);lim.push(V(u*span,-.12*u*u+(curveK&&au>.7?(au-.7)*.4:0),0))}const l=M(taperTube(lim,big?.05:.035,big?.05:.035,40,8),m.blade);l.position.y=y;g.add(l);return lim};
   const l1=mkLimb(.6);if(xk==='double')mkLimb(.48);
   const str=new THREE.Line(new THREE.BufferGeometry().setFromPoints([V(-span,.48+(curveK?.12:0),0),V(0,.32,0),V(span,.48+(curveK?.12:0),0)]),new THREE.LineBasicMaterial({color:0xd8d0c0}));g.add(str);
   const bolt=M(new THREE.CylinderGeometry(.012,.012,.6,6),m.wood);bolt.position.set(0,.45,.06);g.add(bolt);const bh=M(new THREE.ConeGeometry(.025,.08,6),m.blade);bh.position.set(0,.78,.06);g.add(bh);
   if(xk==='repeater'){const mag=M(new THREE.BoxGeometry(.16,.5,.14),m.accent);mag.position.set(0,.35,.14);g.add(mag);const lev=M(new THREE.BoxGeometry(.04,.6,.04),m.blade);lev.position.set(.1,.15,.16);lev.rotation.x=.5;g.add(lev)}
   if(xk==='skull'){const sk=skull(m,.09);sk.position.set(0,.68,.04);g.add(sk)}
   if(xk==='windlass'){const w=M(new THREE.CylinderGeometry(.08,.08,.22,12),m.accent);w.rotation.z=Math.PI/2;w.position.y=-.2;g.add(w);for(const s2 of[-1,1]){const hnd=M(new THREE.BoxGeometry(.03,.2,.03),m.blade);hnd.position.set(s2*.13,-.25,.05);g.add(hnd)}}
   if(xk==='heavy'){const plate=M(new THREE.BoxGeometry(.3,.24,.18),m.blade);plate.position.y=.62;g.add(plate);for(const s2 of[-1,1]){const sp=M(new THREE.ConeGeometry(.03,.2,6),m.accent);sp.position.set(s2*span,.6,0);sp.rotation.z=-s2*Math.PI/2;g.add(sp)}}
   if(m.ri>=3){const s3=M(new THREE.BoxGeometry(.16,.2,.14),m.accent);s3.position.y=-.3;g.add(s3)}
   if(m.ri>=1&&rnd()<.5){const ch=chainDangle(m,.25,5);ch.position.set(span*.6,.55,0);g.add(ch)}
   kind='xbow';break}
 case 'bouclier':{const VK=['tour','pavois','rond','ecu','demon','plaques'];const vk=VK[Math.floor(rnd()*VK.length)];g.userData.shield=vk;const sh=new THREE.Shape();const W2=R(.5,.62),H2=vk==='tour'||vk==='pavois'?R(.85,1.05):R(.6,.75);
   if(vk==='tour'){sh.moveTo(-W2,H2);sh.lineTo(W2,H2);sh.lineTo(W2,-H2*.8);sh.lineTo(0,-H2);sh.lineTo(-W2,-H2*.8);sh.closePath()}
   else if(vk==='pavois'){sh.moveTo(-W2*.9,H2);sh.lineTo(-W2*.3,H2*1.08);sh.lineTo(W2*.3,H2*1.08);sh.lineTo(W2*.9,H2);sh.lineTo(W2,-H2);sh.lineTo(-W2,-H2);sh.closePath()}
   else if(vk==='rond'){for(let i=0;i<=40;i++){const a2=i/40*6.283;const rr=W2*1.1+(i%5===0&&m.ri>=2?.0:0);const x=Math.cos(a2)*rr,y=Math.sin(a2)*rr;i?sh.lineTo(x,y):sh.moveTo(x,y)}}
   else if(vk==='ecu'){sh.moveTo(-W2,H2);sh.quadraticCurveTo(0,H2*1.25,W2,H2);sh.quadraticCurveTo(W2*1.05,-H2*.2,0,-H2*1.3);sh.quadraticCurveTo(-W2*1.05,-H2*.2,-W2,H2)}
   else if(vk==='demon'){const n2=14;for(let i=0;i<=n2;i++){const a2=Math.PI/2+i/n2*6.283;const rr=(i%2?.75:1.08)*W2*1.1*(1+Math.abs(Math.sin(a2))*.25);const x=Math.cos(a2)*rr,y=Math.sin(a2)*rr;i?sh.lineTo(x,y):sh.moveTo(x,y)}}
   else{sh.moveTo(-W2,H2*.9);sh.lineTo(-W2*.6,H2*1.1);sh.lineTo(W2*.6,H2*1.1);sh.lineTo(W2,H2*.9);sh.lineTo(W2*.9,-H2*.6);sh.lineTo(0,-H2*1.15);sh.lineTo(-W2*.9,-H2*.6);sh.closePath()}
   const bodyG=extrude(sh,.12,.04);const pa=bodyG.attributes.position;for(let i=0;i<pa.count;i++){const x=pa.getX(i),y=pa.getY(i);pa.setZ(i,pa.getZ(i)-(x*x)*.35-(y*y)*.08)}pa.needsUpdate=true;bodyG.computeVertexNormals();
   const bodyMat=(S.guard==='vine'&&m.ri<4)||m.ri<=1?m.wood:m.blade;const body=M(bodyG,bodyMat);g.add(body);
   const rimG=extrude(sh,.04,.05);const rp=rimG.attributes.position;for(let i=0;i<rp.count;i++){const x=rp.getX(i),y=rp.getY(i);rp.setZ(i,rp.getZ(i)-(x*x)*.35-(y*y)*.08)}rp.needsUpdate=true;rimG.computeVertexNormals();const rim=new THREE.Mesh(rimG,m.accent);rim.scale.set(1.05,1.05,1);rim.position.z=-.03;g.add(rim);
   const pts=sh.getPoints(40);
   if(m.ri>=1){for(let i=0;i<pts.length;i+=3){const p=pts[i];const rv=M(new THREE.SphereGeometry(.022,8,6),m.accent);rv.position.set(p.x*.9,p.y*.9,.07-(p.x*p.x)*.35*.9);g.add(rv)}}
   if(m.ri>=2&&(vk==='rond'||vk==='demon'||rnd()<.5)){for(let i=0;i<pts.length;i+=Math.max(2,Math.floor(pts.length/10))){const p=pts[i];const dir=new THREE.Vector2(p.x,p.y).normalize();const sp=M(new THREE.ConeGeometry(.035,R(.14,.26),6),m.blade);sp.position.set(p.x*1.04,p.y*1.04,-.02);sp.rotation.z=Math.atan2(dir.y,dir.x)-Math.PI/2;g.add(sp)}}
   if(vk==='plaques'||vk==='tour'){for(let i=-2;i<=2;i++){const bar=M(new THREE.BoxGeometry(W2*2,.05,.04),m.accent);bar.position.set(0,i*H2*.38,.06);g.add(bar)}}
   const boss=new THREE.Group();boss.position.z=.08;g.add(boss);const bk=['spike','skull','face','gem'][Math.floor(rnd()*4)];
   if(bk==='spike'||m.ri<2){const bs=M(new THREE.SphereGeometry(.13,16,12,0,6.3,0,1.4),m.accent);bs.rotation.x=Math.PI/2;boss.add(bs);if(m.ri>=1){const sp=M(new THREE.ConeGeometry(.07,R(.25,.45),8),m.blade);sp.rotation.x=Math.PI/2;sp.position.z=.2;boss.add(sp)}}
   else if(bk==='skull'){const sk=skull(m,.17);sk.position.z=.06;boss.add(sk);for(const s2 of[-1,1]){const h=M(taperTube([V(0,0,0),V(s2*.15,.14,.05),V(s2*.2,.34,.1)],.05,.004,14,8),m.accent);h.position.set(s2*.1,.12,.05);boss.add(h)}}
   else if(bk==='face'){const fc=M(new THREE.SphereGeometry(.22,20,14,0,6.3,0,1.3),m.blade);fc.rotation.x=Math.PI/2;fc.scale.set(1,1.2,.6);boss.add(fc);const dk=new THREE.MeshBasicMaterial({color:0x050203});for(const s2 of[-1,1]){const e=new THREE.Mesh(new THREE.SphereGeometry(.035,8,6),m.ri>=4?m.glow:dk);e.position.set(s2*.08,.05,.13);boss.add(e)}const mo=M(new THREE.BoxGeometry(.16,.03,.05),dk);mo.position.set(0,-.1,.12);boss.add(mo);for(let i=0;i<5;i++){const tt=M(new THREE.ConeGeometry(.012,.05,4),m.accent);tt.position.set(-.06+i*.03,-.085,.13);tt.rotation.x=Math.PI;boss.add(tt)}}
   else{const gm=M(new THREE.OctahedronGeometry(.1),m.gem);gm.scale.z=.5;boss.add(gm);boss.add(M(new THREE.TorusGeometry(.13,.025,8,24),m.accent))}
   if(rnd()<.5){g.add(bloodDecal(H2*1.6,W2*1.6,.1))}
   if(rnd()<.4){for(let i=0;i<1+Math.floor(rnd()*3);i++){const ar=new THREE.Group();const sf=M(new THREE.CylinderGeometry(.01,.01,.5,5),m.wood);sf.rotation.x=Math.PI/2;sf.position.z=.25;ar.add(sf);const fl=M(new THREE.PlaneGeometry(.06,.1),new THREE.MeshStandardMaterial({color:0x2a2020,side:THREE.DoubleSide}));fl.position.z=.48;ar.add(fl);ar.position.set(R(-W2*.6,W2*.6),R(-H2*.5,H2*.6),.05);ar.rotation.set(R(-.4,.4),R(-.4,.4),0);g.add(ar)}}
   if(m.ri>=1&&rnd()<.5){const ch=chainDangle(m,.3,6);ch.position.set(W2*.7,-H2*.3,.05);g.add(ch)}
   if(m.ri>=4){const em=new THREE.Mesh(new THREE.CircleGeometry(.3,32),m.glow.clone());em.material.map=runeTex(21);em.position.z=.09;em.material.opacity=.5;g.add(em);runeMats.push(em.material)}
   g.scale.setScalar(R(1.1,1.35));kind='shield';break}
 }}
 if(m.ri===5&&r!=='U'){menace(g,m,1);sFury(g,m,type,anim)}if(r!=='U')g.scale.multiplyScalar([.9,.93,.96,1,1.04,1.16,1.18][m.ri]);
 // effets par rareté
 const fx=new THREE.Group();g.add(fx);const box=new THREE.Box3().setFromObject(g);const c=box.getCenter(V());const sz=box.getSize(V());
 if(m.ri>=7){for(let i=0;i<9;i++){const sh=M(new THREE.OctahedronGeometry(.035+rnd()*.03),m.gem);sh.userData.o={a:rnd()*6.28,r:Math.max(sz.x,sz.z)*.5+.15+rnd()*.15,y:box.min.y+rnd()*sz.y,s:.6+rnd()};fx.add(sh)}}
 const au=(r==='U'&&nature)?null:auraSys(g,m);const nau=(r==='U'&&nature)?natureAura(g,m,nature):null;if(nau)fx.clear();if(r==='M'||r==='S')outline(g);
 g.userData={kind,mats:m,runeMats,fx,box,update(t){if(au)au(t);if(nau)nau(t);anim.forEach(f=>f(t));runeMats.forEach((mt,i)=>{mt.opacity=m.ri>=5?.65+Math.sin(t*3+i)*.35:mt.opacity});if(m.ri>=7){const h=(t*.15)%1;runeMats.forEach(mt=>{if(mt.color)mt.color.setHSL(h,1,.65)});m.gem.emissive.setHSL((h+.3)%1,1,.5)}fx.children.forEach(s=>{const o=s.userData.o;const a=o.a+t*o.s;s.position.set(c.x+Math.cos(a)*o.r,o.y+Math.sin(t*1.3+o.a)*.05,c.z+Math.sin(a)*o.r);s.rotation.y=t*2})}};
 return g}

export function setSeed(str){let h=2166136261;for(const ch of str){h^=ch.charCodeAt(0);h=Math.imul(h,16777619)>>>0}SEED=h%2147483646+1;for(let i=0;i<5;i++)rnd()}
export {mats,auraSys,natureAura,M,V,R,rnd,extrude,taperTube,skull,chainDangle,ribbon,bloodDecal,bandage,grimeTex,grainTex,scaleTex,damasTex,crackTex,runeTex,feather,menace,GM,PM,BONE,EMI,eyeball,tube,plate,shp,wingPair,wrapBands,outline};
