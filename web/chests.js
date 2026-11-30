// Les 8 coffres (E à U), la mue et le geyser d'ouverture.
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
const at=(o,x=0,y=0,z=0)=>{o.position.set(x,y,z);return o};
import {V,C,particles,glow,shards,fire} from './fx.js';
export const CRAR=['E','D','C','B','A','S','M','U'];
export const CCOL={E:0x9a9aa2,D:0x3ac25a,C:0x3a8aff,B:0xa05aff,A:0xff8a1a,S:0xff2a1a,M:0xffd040,U:0xffffff};
const W=1.6,D=1.0,H=.82,R=D/2;

function planks(base,dark,n=5,knots=true){const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');const b=C(base),d=C(dark);
 for(let i=0;i<n;i++){const y0=i*256/n;const k=.85+Math.random()*.3;x.fillStyle=`rgb(${b.r*255*k|0},${b.g*255*k|0},${b.b*255*k|0})`;x.fillRect(0,y0,256,256/n);
  for(let j=0;j<40;j++){x.strokeStyle=`rgba(${d.r*255|0},${d.g*255|0},${d.b*255|0},${.08+Math.random()*.15})`;x.lineWidth=1+Math.random()*1.5;x.beginPath();const yy=y0+Math.random()*256/n;x.moveTo(0,yy);for(let s=0;s<=8;s++)x.lineTo(s*32,yy+Math.sin(s+j)*2);x.stroke()}
  if(knots&&Math.random()<.6){x.fillStyle=`rgba(${d.r*255|0},${d.g*255|0},${d.b*255|0},.5)`;x.beginPath();x.ellipse(Math.random()*256,y0+256/n/2,6,3,0,0,7);x.fill()}
  x.fillStyle='rgba(0,0,0,.55)';x.fillRect(0,y0,256,2)}
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;return t}
function runeCanvas(col,dens=10){const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');x.fillStyle='#000';x.fillRect(0,0,256,256);x.strokeStyle=col;x.lineWidth=3;x.shadowColor=col;x.shadowBlur=6;
 for(let i=0;i<dens;i++){const cx=20+Math.random()*216,cy=20+Math.random()*216,s=8+Math.random()*10;x.beginPath();x.moveTo(cx,cy-s);x.lineTo(cx,cy+s);const k=Math.random()*3|0;if(k===0){x.moveTo(cx,cy-s);x.lineTo(cx+s*.7,cy-s*.3);x.moveTo(cx,cy);x.lineTo(cx+s*.7,cy+s*.4)}else if(k===1){x.moveTo(cx-s*.6,cy-s*.5);x.lineTo(cx+s*.6,cy+s*.5)}else{x.moveTo(cx,cy-s*.2);x.lineTo(cx-s*.6,cy+s*.4);x.moveTo(cx,cy-s*.2);x.lineTo(cx+s*.6,cy+s*.4)}x.stroke()}
 const t=new THREE.CanvasTexture(c);return t}
function crackCanvas(col){const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');x.fillStyle='#000';x.fillRect(0,0,256,256);x.strokeStyle=col;x.shadowColor=col;x.shadowBlur=8;
 for(let i=0;i<9;i++){let px=Math.random()*256,py=Math.random()*256;x.lineWidth=1+Math.random()*2.5;x.beginPath();x.moveTo(px,py);for(let s=0;s<9;s++){px+=(Math.random()-.5)*50;py+=(Math.random()-.5)*50;x.lineTo(px,py)}x.stroke()}return new THREE.CanvasTexture(c)}

// Forme de base : caisse arrondie + couvercle bombé articulé à l'arrière
function shell(bodyM,lidM){const g=new THREE.Group();const body=new THREE.Mesh(new RoundedBoxGeometry(W,H,D,4,.06),bodyM);body.position.y=H/2;g.add(body);
 const lidP=new THREE.Group();lidP.position.set(0,H,-D/2);g.add(lidP);const lg=new THREE.CylinderGeometry(R,R,W,28,1,false,0,Math.PI);lg.rotateZ(Math.PI/2);const lid=new THREE.Mesh(lg,lidM);lid.position.z=R;lidP.add(lid);
 const capM=lidM.clone();capM.side=THREE.DoubleSide;const capG=new THREE.CircleGeometry(R,28,0,Math.PI);capG.rotateY(Math.PI/2);for(const sx of[-1,1]){const cp=new THREE.Mesh(capG,capM);cp.position.set(sx*W/2,0,R);lidP.add(cp)}
 const inner=new THREE.Mesh(new THREE.PlaneGeometry(W*.94,D*.94),new THREE.MeshBasicMaterial({color:0x050404}));inner.rotation.x=-Math.PI/2;inner.position.y=H+.001;g.add(inner);
 return {g,body,lidP,lid}}
// bandes de métal : autour de la caisse et en arc sur le couvercle
function bands(s,m,xs,w=.09){for(const x of xs){const b=new THREE.Mesh(new RoundedBoxGeometry(w,H+.03,D+.04,2,.015),m);b.position.set(x,H/2,0);s.g.add(b);const ag=new THREE.CylinderGeometry(R+.022,R+.022,w,28,1,false,0,Math.PI);ag.rotateZ(Math.PI/2);const a=new THREE.Mesh(ag,m);a.position.set(x,0,R);s.lidP.add(a)}}
function lock(s,m,gemM,o={}){const p=new THREE.Mesh(new RoundedBoxGeometry(.24,.3,.06,3,.02),m);p.position.set(0,H-.08,D/2+.03);s.g.add(p);const k=new THREE.Mesh(new THREE.CylinderGeometry(.03,.03,.05,12),new THREE.MeshStandardMaterial({color:0x050505}));k.rotation.x=Math.PI/2;k.position.set(0,H-.12,D/2+.065);s.g.add(k);
 const hasp=new THREE.Mesh(new RoundedBoxGeometry(.14,.18,.04,2,.015),m);hasp.position.set(0,.02,2*R+.02);hasp.rotation.x=0;s.lidP.add(hasp);hasp.position.set(0,-.02,D+.035);
 if(gemM){const gm=new THREE.Mesh(new THREE.OctahedronGeometry(.05,1),gemM);gm.position.set(0,H-.02,D/2+.075);gm.scale.z=.6;s.g.add(gm);return gm}return p}
function corners(s,m){for(const sx of[-1,1])for(const sz of[-1,1])for(const sy of[0,1]){const c=new THREE.Mesh(new RoundedBoxGeometry(.16,.16,.16,2,.03),m);c.position.set(sx*(W/2-.05),sy?H-.05:.05,sz*(D/2-.05));c.scale.setScalar(1.05);s.g.add(c)}}
function studs(s,m,n=6){const sg=new THREE.SphereGeometry(.022,8,6);for(const sz of[1])for(let i=0;i<n;i++)for(const y of[.12,H-.2]){const st=new THREE.Mesh(sg,m);st.position.set(-W/2+.2+i*(W-.4)/(n-1),y,sz*(D/2+.02));s.g.add(st)}}

export function buildChest(rar){const ri=CRAR.indexOf(rar);const anim=[];let s,gem=null;const root=new THREE.Group();const col=C(CCOL[rar]);
 const iron=new THREE.MeshStandardMaterial({color:0x3a3632,metalness:.85,roughness:.55});
 if(rar==='E'){const wd=new THREE.MeshStandardMaterial({map:planks(0x6a4a2e,0x2a1a10),roughness:.88});const rust=new THREE.MeshStandardMaterial({color:0x4a3428,metalness:.6,roughness:.85});s=shell(wd,wd);bands(s,rust,[-.55,.55]);lock(s,rust);
  // abîmé : planche fendue, bosse
  s.body.geometry=s.body.geometry.clone();{const p=s.body.geometry.attributes.position;for(let i=0;i<p.count;i++){p.setX(i,p.getX(i)+(Math.random()-.5)*.012);p.setY(i,p.getY(i)+(Math.random()-.5)*.012)}s.body.geometry.computeVertexNormals()}}
 else if(rar==='D'){const wd=new THREE.MeshStandardMaterial({map:planks(0x7a5434,0x2a1a10),roughness:.85});s=shell(wd,wd);bands(s,iron,[-.68,-.22,.22,.68],.08);corners(s,iron);lock(s,iron);studs(s,iron,7);
  // mousse et lierre
  const moss=new THREE.MeshStandardMaterial({color:0x3a6a22,roughness:1,flatShading:true});for(let i=0;i<14;i++){const m=new THREE.Mesh(new THREE.IcosahedronGeometry(.07+Math.random()*.06,0),moss);const sx=Math.random()<.5?-1:1;m.position.set((Math.random()-.5)*W*.9,Math.random()<.5?.04:H+.02,(Math.random()<.5?-1:1)*D*.48);m.scale.y=.45;s.g.add(m)}
  const leaf=new THREE.MeshStandardMaterial({color:0x2e7a2a,roughness:.8,side:THREE.DoubleSide});const stem=new THREE.MeshStandardMaterial({color:0x2a3a18});for(const sx of[-1,1]){const pts=[];for(let i=0;i<=10;i++){const u=i/10;pts.push(V(sx*(W/2+.03),u*H*1.05,D*.3-u*.5+Math.sin(u*9)*.08))}const tb=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),30,.012,5),stem);s.g.add(tb);for(let i=1;i<10;i++){const l=new THREE.Mesh(new THREE.CircleGeometry(.05,5),leaf);l.position.copy(pts[i]).add(V(sx*.02,0,0));l.rotation.set(Math.random(),sx*Math.PI/2,Math.random()*3);s.g.add(l)}}}
 else if(rar==='C'){const fe=new THREE.MeshStandardMaterial({color:0x4a4e56,metalness:.9,roughness:.45,flatShading:true,emissive:col,emissiveMap:runeCanvas('#7ac0ff',12),emissiveIntensity:1.6});const fe2=new THREE.MeshStandardMaterial({color:0x2a2c32,metalness:.9,roughness:.35});s=shell(fe,fe);bands(s,fe2,[-.7,0,.7],.1);corners(s,fe2);gem=lock(s,fe2,new THREE.MeshStandardMaterial({color:0x3a8aff,emissive:0x3a8aff,emissiveIntensity:2}));
  const L=new THREE.PointLight(0x3a8aff,2.5,3);L.position.set(0,H*.6,D);root.add(L);anim.push(t=>{fe.emissiveIntensity=1.2+.6*Math.sin(t*2)})}
 else if(rar==='B'){const eb=new THREE.MeshStandardMaterial({map:planks(0x1a1416,0x050304,6,false),roughness:.35,metalness:.1});const ag=new THREE.MeshStandardMaterial({color:0xa8acb4,metalness:1,roughness:.42});s=shell(eb,eb);bands(s,ag,[-.62,.62],.07);corners(s,ag);
  // filigrane d'argent en volutes
  for(const sx of[-1,1]){const pts=[];for(let i=0;i<=24;i++){const u=i/24,a=u*Math.PI*2.4;pts.push(V(sx*(.12+u*.4)+Math.cos(a)*.05*sx,H*.5+Math.sin(a)*.18*(1-u*.5),D/2+.012))}s.g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),60,.008,5),ag))}
  gem=lock(s,ag,new THREE.MeshStandardMaterial({color:0xb05aff,emissive:0xa05aff,emissiveIntensity:3,roughness:.1}));const L=new THREE.PointLight(0xa05aff,3,3);L.position.set(0,H*.8,D*.9);root.add(L);anim.push(t=>{L.intensity=2.4+1.2*Math.sin(t*2.6);gem.material.emissiveIntensity=2.5+1.5*Math.sin(t*2.6)})}
 else if(rar==='A'){const au=new THREE.MeshStandardMaterial({color:0xb07a22,metalness:1,roughness:.45,bumpMap:runeCanvas('#fff',26),bumpScale:2});const au2=new THREE.MeshStandardMaterial({color:0x7a5010,metalness:1,roughness:.5});s=shell(au,au);bands(s,au2,[-.66,.66],.08);corners(s,au2);gem=lock(s,au2,new THREE.MeshStandardMaterial({color:0xff6a10,emissive:0xff6a10,emissiveIntensity:2.5}));
  // braises sous le couvercle : liseré incandescent + étincelles
  const seam=new THREE.Mesh(new THREE.BoxGeometry(W*.98,.02,D*.98),new THREE.MeshBasicMaterial({color:C(0xff7a20).multiplyScalar(3),toneMapped:false}));seam.position.y=H+.005;s.g.add(seam);
  const em=particles({n:40,c1:0xffc060,c2:0xff3a00,size:.04,life:1.6,gain:2,shrink:.2,spawn:()=>[(Math.random()-.5)*W,H+.02,(Math.random()<.5?-1:1)*D*.5],vel:()=>[(Math.random()-.5)*.2,.4+Math.random()*.5,(Math.random()-.5)*.2],wobble:.2});root.add(em);anim.push((t,dt)=>em.userData.update(t,dt));
  const L=new THREE.PointLight(0xff7a20,2,3.5);L.position.set(0,H+.2,.3);root.add(L);anim.push(t=>{L.intensity=1.6+.6*Math.sin(t*9)*Math.sin(t*3.3)})}
 else if(rar==='S'){const ob=new THREE.MeshStandardMaterial({color:0x0c0a0e,metalness:.3,roughness:.12,flatShading:true,emissive:0xff1a0a,emissiveMap:crackCanvas('#ff3a1a'),emissiveIntensity:1.8});s=shell(ob,ob);
  s.body.geometry=new THREE.BoxGeometry(W,H,D,3,2,2);s.body.geometry.translate(0,0,0);{const p=s.body.geometry.attributes.position;for(let i=0;i<p.count;i++){p.setX(i,p.getX(i)*(1+(Math.random()-.5)*.04));p.setZ(i,p.getZ(i)*(1+(Math.random()-.5)*.06))}s.body.geometry.computeVertexNormals()}
  const sp=new THREE.MeshStandardMaterial({color:0x1a1416,metalness:.6,roughness:.3});for(const sx of[-1,1])for(const sz of[-1,1]){const c=new THREE.Mesh(new THREE.ConeGeometry(.07,.34,5),sp);c.position.set(sx*W/2,H+.08,sz*D/2);c.rotation.set(sz*.5,0,-sx*.5);s.g.add(c)}
  // chaînes rouges en croix
  const chM=new THREE.MeshStandardMaterial({color:0x5a0a08,metalness:.7,roughness:.35,emissive:0xff1a08,emissiveIntensity:.9});const link=new THREE.TorusGeometry(.055,.018,6,12);const chains=new THREE.Group();root.add(chains);
  for(const d of[-1,1]){const pts=[];const x0=-d*W*.42,x1=d*W*.42;const e=.045;for(let i=0;i<=40;i++){const u=i/40;let y,z;if(u<.2){y=.12+(H-.12)*(u/.2);z=D/2+e}else if(u<.8){const v=(u-.2)/.6;z=(D/2)*(1-2*v);y=H+Math.sqrt(Math.max(0,R*R-z*z))+e;z=z>0?Math.min(z,D/2+e):z}else{y=H-(H-.12)*((u-.8)/.2);z=-D/2-e}pts.push(V(x0+(x1-x0)*u,y,z))}
   const cv=new THREE.CatmullRomCurve3(pts);const L=cv.getLength();const n=Math.floor(L/.085);for(let i=0;i<n;i++){const u=i/n;const p=cv.getPointAt(u),tg=cv.getTangentAt(u);const l=new THREE.Mesh(link,chM);l.position.copy(p);l.lookAt(p.clone().add(tg));if(i%2)l.rotateZ(Math.PI/2);l.rotateY(Math.PI/2);chains.add(l)}}
  gem=lock(s,sp,new THREE.MeshStandardMaterial({color:0xff1a0a,emissive:0xff1a0a,emissiveIntensity:3}));const L=new THREE.PointLight(0xff2a10,3.5,4);L.position.set(0,H,D*.7);root.add(L);anim.push(t=>{const b=Math.pow(Math.max(0,Math.sin(t*2.2)),6);ob.emissiveIntensity=1.4+b*2.2;L.intensity=2.8+b*3});root.userData.chains=chains}
 else if(rar==='M'){const gd=new THREE.MeshStandardMaterial({color:0xc8b48a,metalness:1,roughness:.4,emissive:0xffd890,emissiveMap:runeCanvas('#ffe8a0',16),emissiveIntensity:.7});const gd2=new THREE.MeshStandardMaterial({color:0xa88030,metalness:1,roughness:.4});s=shell(gd,gd);bands(s,gd2,[-.62,.62],.07);corners(s,gd2);gem=lock(s,gd2,new THREE.MeshStandardMaterial({color:0xffffff,emissive:0xffe8a0,emissiveIntensity:3}));
  const rings=[];for(let i=0;i<3;i++){const rg=new THREE.Mesh(new THREE.TorusGeometry(1.25+i*.22,.012,6,96),new THREE.MeshBasicMaterial({color:C(0xffd870).multiplyScalar(2.2),toneMapped:false,transparent:true,opacity:.85,blending:THREE.AdditiveBlending,depthWrite:false}));rg.position.y=H*.6;root.add(rg);rings.push(rg)}
  const motes=particles({n:50,c1:0xfff0c0,c2:0xffc040,size:.035,life:3,gain:2,shrink:.2,spawn:()=>{const a=Math.random()*6.28;return[Math.cos(a)*1.2,Math.random()*.4,Math.sin(a)*1.2]},vel:()=>[0,.25+Math.random()*.3,0],wobble:.1});root.add(motes);
  const L=new THREE.PointLight(0xffd890,2.2,5);L.position.set(0,H+.9,.4);root.add(L);root.add(at(glow(0xffe0a0,3.2,.22),0,H*.6,-.6));
  anim.push((t,dt)=>{s.g.position.y=.45+Math.sin(t*1.4)*.08;rings.forEach((r,i)=>{r.rotation.set(Math.PI/2+Math.sin(t*.5+i)*.5,t*(.3+i*.15)*(i%2?-1:1),Math.cos(t*.4+i*2)*.4)});motes.userData.update(t,dt)})}
 else{// cristal prismatique opaque, facetté, aux reflets arc-en-ciel
  const cr=new THREE.MeshPhysicalMaterial({color:0xffffff,vertexColors:true,metalness:.3,roughness:.1,iridescence:.8,iridescenceIOR:1.7,iridescenceThicknessRange:[250,800],clearcoat:1,flatShading:true,emissive:0x2a2440,emissiveIntensity:.25});
  const hsh=(x,y,z)=>{const v=Math.sin(x*127.1+y*311.7+z*74.7)*43758.5;return v-Math.floor(v)};
  const rainbow=(geo,k=1,jit=0)=>{if(jit){const p=geo.attributes.position;for(let i=0;i<p.count;i++){const x=+p.getX(i).toFixed(3),y=+p.getY(i).toFixed(3),z=+p.getZ(i).toFixed(3);const h=hsh(x,y,z),h2=hsh(y,z,x),h3=hsh(z,x,y);p.setXYZ(i,x+(h-.5)*jit,y+(h2-.5)*jit,z+(h3-.5)*jit)}}
   geo=geo.index?geo.toNonIndexed():geo;geo.computeVertexNormals();const p=geo.attributes.position,n=geo.attributes.normal;const cc=new Float32Array(p.count*3);const tc=new THREE.Color();
   for(let i=0;i<p.count;i+=3){const nx=n.getX(i),ny=n.getY(i),nz=n.getZ(i);const cx=(p.getX(i)+p.getX(i+1)+p.getX(i+2))/3;tc.setHSL(((Math.atan2(nz,nx)/6.283+ny*.35+cx*.25*k)+5)%1,.75,.5);for(let j=0;j<3;j++)cc.set([tc.r,tc.g,tc.b],(i+j)*3)}geo.setAttribute('color',new THREE.BufferAttribute(cc,3));return geo};
  s=shell(cr,cr);s.body.geometry=rainbow(new THREE.BoxGeometry(W,H,D,6,3,4),1,.07);
  s.lid.geometry=rainbow(new THREE.CylinderGeometry(R,R,W,8,6,false,0,Math.PI).rotateZ(Math.PI/2),1.3,.05);s.lidP.children.forEach(ch=>{if(ch!==s.lid&&ch.geometry&&ch.geometry.type==='CircleGeometry'){ch.geometry=rainbow(new THREE.CircleGeometry(R,8,0,Math.PI).rotateY(Math.PI/2));ch.material=cr}});
  // grappes de cristaux aux coins et sur le couvercle
  const xm=new THREE.MeshPhysicalMaterial({color:0xffffff,vertexColors:true,metalness:.1,roughness:.1,iridescence:.8,flatShading:true,emissive:0x3a3060,emissiveIntensity:.35});
  const prism=(h,r)=>{const g2=new THREE.Group();const b=new THREE.Mesh(rainbow(new THREE.CylinderGeometry(r,r,h,6),2),xm);b.position.y=h/2;g2.add(b);const tp=new THREE.Mesh(rainbow(new THREE.ConeGeometry(r,r*2.2,6),2),xm);tp.position.y=h+r*1.1;g2.add(tp);return g2};
  for(const sx of[-1,1])for(const sz of[-1,1]){const cl=new THREE.Group();cl.position.set(sx*(W/2-.02),0,sz*(D/2-.02));for(let k=0;k<4;k++){const pr=prism(.25+Math.random()*.4,.05+Math.random()*.04);pr.rotation.set((Math.random()-.5)*.8+sz*.3,0,(Math.random()-.5)*.8-sx*.35);cl.add(pr)}s.g.add(cl)}
  for(let k=0;k<5;k++){const pr=prism(.15+Math.random()*.25,.035+Math.random()*.03);pr.position.set((Math.random()-.5)*W*.7,R*.85,R+(Math.random()-.5)*.3);pr.rotation.set((Math.random()-.5)*.7,0,(Math.random()-.5)*.7);s.lidP.add(pr)}
  // lumière arc-en-ciel qui filtre sous le couvercle entrouvert
  const seam=new THREE.Mesh(new THREE.BoxGeometry(W*.96,.025,D*.96),new THREE.MeshBasicMaterial({color:0xffffff,toneMapped:false}));seam.position.y=H+.01;s.g.add(seam);
  const edgeM=new THREE.LineBasicMaterial({color:0xffffff,transparent:true,opacity:.35,blending:THREE.AdditiveBlending,toneMapped:false});const e1=new THREE.LineSegments(new THREE.EdgesGeometry(s.body.geometry,25),edgeM);e1.position.copy(s.body.position);s.g.add(e1);
  const L=new THREE.PointLight(0xffffff,1.4,4);L.position.set(0,H+.5,.9);root.add(L);const fl=[];for(let i=0;i<8;i++){const sh=new THREE.Mesh(rainbow(new THREE.OctahedronGeometry(.06+Math.random()*.05,0),3),xm);root.add(sh);fl.push([sh,Math.random()*6.28,1+Math.random()*.5,Math.random()*1.2])}
  const lightCol=new THREE.Color();
  anim.push(t=>{const h=(t*.15)%1;lightCol.setHSL(h,1,.6);L.color.copy(lightCol);seam.material.color.copy(lightCol).multiplyScalar(2.5);cr.emissive.setHSL((h+.5)%1,.7,.12);fl.forEach(([m,a,r,y],i)=>{m.position.set(Math.cos(a+t*.4)*r,.3+y+Math.sin(t+i)*.1,Math.sin(a+t*.4)*r);m.rotation.set(t+i,t*.7,0)});if(!root.userData.opening)s.lidP.rotation.x=-(.07+.05*Math.sin(t*1.8))})}
 root.add(s.g);s.g.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true}});
 root.userData={chains:root.userData.chains,rar,lidP:s.lidP,body:s.g,gem,col,anim,update(t,dt){anim.forEach(f=>f(t,dt))}};return root}

// Séquence : mue (11A) de E jusqu'à la rareté cible, puis geyser (12A) au toucher.
export function chestSequence(scene,target,onStage){const st={stage:'idle',i:0,t:0,chest:null,fx:[],done:false};const ti=CRAR.indexOf(target);
 const place=r=>{if(st.chest)scene.remove(st.chest);st.chest=buildChest(r);scene.add(st.chest);onStage&&onStage(r)};place('E');
 const flash=(col)=>{const f=glow(col,.1,1);f.position.y=.6;scene.add(f);const sh=shards({mat:new THREE.MeshStandardMaterial({color:col,emissive:col,emissiveIntensity:.6,roughness:.5}),w:1.6,h:.9,d:1,n:30});scene.add(sh);let a=0;st.fx.push((t,dt)=>{a+=dt;f.scale.setScalar(.1+a*14);f.material.opacity=Math.max(0,1-a*1.6);sh.userData.update(t,dt);if(a>2.6){scene.remove(f);scene.remove(sh);return true}})};
 st.evolve=()=>{if(st.stage!=='idle'||st.i>=ti)return;st.stage='shake';st.t=0};
 st.open=()=>{if(st.stage!=='idle'||st.opened)return;st.opened=true;st.chest.userData.opening=true;st.stage='open';st.t=0};
 st.update=(t,dt)=>{st.t+=dt;const c=st.chest;c.userData.update(t,dt);st.fx=st.fx.filter(f=>!f(t,dt));
  if(st.stage==='shake'){const k=Math.min(1,st.t/1.3);const a=.02+k*k*.1;c.userData.body.rotation.z=Math.sin(t*60)*a*.4;c.userData.body.position.x=Math.sin(t*47)*a*.25;if(st.t>1.3){c.userData.body.rotation.z=0;c.userData.body.position.x=0;st.i++;const r=CRAR[st.i];flash(CCOL[r]);place(r);st.stage='pause';st.t=0}}
  else if(st.stage==='pause'){if(st.t>.55){st.stage=st.i<ti?'shake':'idle';st.t=0}}
  else if(st.stage==='open'){const k=Math.min(1,st.t/.5);const lp=c.userData.lidP;
   if(st.t<.5){c.userData.body.rotation.z=Math.sin(t*70)*.02*k}else{c.userData.body.rotation.z=0;if(!st.lidV){st.lidV=V(0,7,-2.5);st.lidW=-6;const chs=c.userData.chains;if(chs){const links=[...chs.children];links.forEach(l=>{const v=l.position.clone().setY(0).normalize().multiplyScalar(2+Math.random()*3).setY(2+Math.random()*3);st.fx.push((t,dt)=>{v.y-=9*dt;l.position.addScaledVector(v,dt);l.rotation.x+=dt*8;if(l.position.y<.05){l.position.y=.05;v.multiplyScalar(.3);v.y=Math.abs(v.y)*.3}return false})})}scene.attach(lp);geyser(scene,CCOL[CRAR[st.i]],st)}lp.position.addScaledVector(st.lidV,dt);st.lidV.y-=12*dt;lp.rotation.x+=st.lidW*dt;if(lp.position.y<0){lp.position.y=0;st.lidV.set(0,0,0);st.lidW=0}}}};
 st.next=()=>st.i<ti;return st}
function geyser(scene,col,st){const c=C(col);const g=new THREE.Group();scene.add(g);
 const colG=new THREE.CylinderGeometry(.45,.6,14,32,1,true);colG.translate(0,7,0);const cm=new THREE.ShaderMaterial({uniforms:{c:{value:c.clone().multiplyScalar(col===0xffffff?1:1.4)},t:{value:0},k:{value:0}},transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,
  vertexShader:'varying vec2 vUv;varying vec3 vN;varying vec3 vV;void main(){vUv=uv;vN=normalize(normalMatrix*normal);vec4 mv=modelViewMatrix*vec4(position,1.);vV=normalize(-mv.xyz);gl_Position=projectionMatrix*mv;}',
  fragmentShader:'uniform vec3 c;uniform float t;uniform float k;varying vec2 vUv;varying vec3 vN;varying vec3 vV;void main(){float e=pow(abs(dot(vN,vV)),1.2);float s=.6+.4*sin(vUv.y*30.-t*14.+sin(vUv.x*25.)*2.);float top=smoothstep(1.,.2,vUv.y);gl_FragColor=vec4(c*e*s*top*k*1.8,1.);}'});
 const colm=new THREE.Mesh(colG,cm);colm.position.y=.7;g.add(colm);const core=new THREE.Mesh(new THREE.CylinderGeometry(.18,.25,14,16,1,true).translate(0,7,0),new THREE.MeshBasicMaterial({color:c.clone().lerp(C(0xffffff),.6).multiplyScalar(2),toneMapped:false,transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false}));core.position.y=.7;g.add(core);
 const up=particles({n:160,c1:0xffffff,c2:col,size:.07,life:1.4,gain:2,shrink:.3,spawn:()=>{const a=Math.random()*6.28,r=Math.random()*.45;return[Math.cos(a)*r,.8,Math.sin(a)*r]},vel:()=>[(Math.random()-.5)*.8,5+Math.random()*5,(Math.random()-.5)*.8],wobble:.2});g.add(up);
 // brume colorée qui se répand au sol : d'où sortiront les objets
 const ring=new THREE.Mesh(new THREE.RingGeometry(.2,1,64),new THREE.MeshBasicMaterial({color:c.clone().multiplyScalar(1.2),transparent:true,opacity:.0,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}));ring.rotation.x=-Math.PI/2;ring.position.y=.03;g.add(ring);
 const fog=particles({n:90,c1:col,c2:col,size:.8,life:4,gain:.22,shrink:-.6,spawn:()=>{const a=Math.random()*6.28;return[Math.cos(a)*.6,.15,Math.sin(a)*.6]},vel:()=>{const a=Math.random()*6.28,v=.6+Math.random()*1.2;return[Math.cos(a)*v,.02,Math.sin(a)*v]}});g.add(fog);
 const L=new THREE.PointLight(col,0,12,1.2);L.position.y=2;g.add(L);let a=0;
 st.fx.push((t,dt)=>{a+=dt;const k=Math.min(1,a*3)*(a<3?1:Math.max(.35,1-(a-3)*.3));cm.uniforms.t.value=t;cm.uniforms.k.value=k;core.material.opacity=k*.8;L.intensity=k*16;up.userData.setRate(a<3.2?1:.15);up.userData.update(t,dt);fog.userData.update(t,dt);ring.scale.setScalar(1+a*2.2);ring.material.opacity=Math.max(0,.5-a*.12);return false})}
