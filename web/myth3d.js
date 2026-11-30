// Créatures mythiques : vrais animaux animés + pièces sculptées fixées sur leurs os (ailes, cornes, queues, tête d'aigle, chaînes, flammes).
import * as THREE from 'three';
import {taperTube,V} from './weapons.js';
const FM=(c,o={})=>new THREE.MeshStandardMaterial({color:c,roughness:.7,metalness:0,flatShading:true,...o});
const Cc=c=>new THREE.Color(c);

// Os utiles par modèle
export const RIG={
 horse:{head:'Head',neck:['Neck1','Neck2','Neck3'],back:'Torso3',hip:'Back',tail:['Tail2','Tail3','Tail4','Tail5','Tail6','Tail7']},
 wolf:{head:'Head',neck:['Neck1','Neck2','Neck3'],back:'Torso3',hip:'Back',tail:['Tail2','Tail3','Tail4','Tail5','Tail6','Tail7','Tail8'],ears:['Ear1L','Ear1R']},
 stag:{head:'Head',neck:['Neck1','Neck2','Neck3'],back:'Torso3',hip:'Back',tail:['Tail2','Tail3']},
 deer:{head:'Head',neck:['Neck1','Neck2','Neck3'],back:'Torso3',hip:'Back',tail:['Tail2','Tail3']},
 fox:{head:'b_Head_05',neck:['b_Neck_04'],back:'b_Spine02_03',hip:'b_Hip_01',tail:['b_Tail01_012','b_Tail02_013','b_Tail03_014'],tailRoot:'b_Tail01_012'},
 rabbit:{head:'Head',neck:['Neck'],back:'Spine001',hip:'Hips',tail:['Tail']}};

// ---------- Plumes et ailes ----------
function featherGeo(L,W){const s=new THREE.Shape();const R=[[.5,.12],[.56,.42],[.48,.72],[.26,.93],[0,1]],Lf=[[-.18,.92],[-.36,.68],[-.4,.38],[-.3,.1]];
 s.moveTo(0,0);R.forEach(([v,u])=>s.lineTo(v*W,u*L));Lf.forEach(([v,u])=>s.lineTo(v*W,u*L));s.closePath();const g=new THREE.ShapeGeometry(s);g.rotateX(-Math.PI/2);return g}
export function featherWing(o){
 const mat=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.72,metalness:o.metal||0,side:THREE.DoubleSide,flatShading:true,emissive:Cc(o.glow||0),emissiveIntensity:o.glow?.35:0,transparent:!!o.ghost,opacity:o.ghost?.55:1,depthWrite:!o.ghost});
 const fea=(L,W,cb,ct,droop=.08)=>{const g=featherGeo(L,W);const p=g.attributes.position;const col=new Float32Array(p.count*3);const a=Cc(cb),b=Cc(ct);
  for(let i=0;i<p.count;i++){const u=Math.min(1,-p.getZ(i)/L);const c=a.clone().lerp(b,Math.pow(u,1.6));col.set([c.r,c.g,c.b],i*3);p.setY(i,p.getY(i)-u*u*L*droop)}
  g.setAttribute('color',new THREE.BufferAttribute(col,3));g.computeVertexNormals();return new THREE.Mesh(g,mat)};
 const A=.3,B=.42,C=.34;const root=new THREE.Group(),g0=new THREE.Group(),g1=new THREE.Group(),g2=new THREE.Group();root.add(g0);g0.add(g1);g1.position.x=A;g1.add(g2);g2.position.x=B;
 const bm=FM(o.cov,{metalness:o.metal||0,roughness:o.metal?.35:.7});const seg=(Lx,r0,r1)=>new THREE.Mesh(taperTube([V(0,0,0),V(Lx*.5,.01,.005),V(Lx,0,0)],r0,r1,6,6),bm);
 g0.add(seg(A,.05,.04));g1.add(seg(B,.04,.03));g2.add(seg(C,.03,.012));
 const c1=o.c1,c2=o.c2,cv=o.cov;
 for(let i=0;i<5;i++){const f=fea(.26+i*.035,.12,c1,c2);f.position.set(A*(.15+i*.2),-.004*i,-.01);f.rotation.y=.22-i*.05;g0.add(f)}
 const ns=10;for(let i=0;i<ns;i++){const f=fea(.47-(i%2)*.02,.12,c1,c2);f.position.set(B*i/(ns-1),-.004*(i%3),-.012);f.rotation.y=-.035*i;g1.add(f)}
 const np=10;for(let i=0;i<np;i++){const u=i/(np-1);const f=fea(.5+.32*Math.sin(u*Math.PI*.82),.13-.02*u,c1,c2,.12);f.position.set(C*u*.96,-.004*(i%3),-.01);f.rotation.y=-(.1+u*1.3);g2.add(f)}
 // couvertures : deux rangs, plus clairs, qui cachent la base
 for(let i=0;i<7;i++){const f=fea(.2,.1,cv,c1,.02);f.position.set(A*(.1+i*.14),.014,.02);f.rotation.y=.12-.02*i;g0.add(f)}
 for(let i=0;i<9;i++){const f=fea(.23,.1,cv,c1,.02);f.position.set(B*i/8,.014,.015);f.rotation.y=-.03*i;g1.add(f)}
 for(let i=0;i<7;i++){const u=i/6;const f=fea(.22+.05*u,.1,cv,c1,.03);f.position.set(C*u*.9,.014,.015);f.rotation.y=-(.1+u*1.1);g2.add(f)}
 for(const[gg,Lx,n]of[[g0,A,6],[g1,B,8],[g2,C*.8,5]])for(let i=0;i<n;i++){const f=fea(.11,.075,cv,cv,0);f.position.set(Lx*i/(n-1),.026,.03);f.rotation.y=.05;gg.add(f)}
 const raise=o.raise??.75,sweep=o.sweep??.45,amp=o.amp??.16,sp=o.speed??1.1;
 root.userData.pose=(t)=>{const w=Math.sin(t*sp);root.rotation.set(o.pitch??-.25,sweep,0);g0.rotation.z=raise+w*amp;g1.rotation.y=-.12;g1.rotation.z=-.08-w*amp*.25;g2.rotation.y=.3;g2.rotation.z=-.22-Math.sin(t*sp-.7)*amp*.6};root.userData.pose(0);return root}
export function wingPair(o){const g=new THREE.Group();const r=featherWing(o),l=featherWing(o);r.position.x=o.gap||.08;const lm=new THREE.Group();lm.scale.x=-1;l.position.x=o.gap||.08;lm.add(l);g.add(r,lm);g.userData.pose=t=>{r.userData.pose(t);l.userData.pose(t)};return g}

// ---------- Cornes, bois ----------
export function spiralHorn(L,R,col,glow){const g=new THREE.ConeGeometry(R,L,12,28,false);const p=g.attributes.position;
 for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i);const h=(y+L/2)/L;const a=Math.atan2(z,x);const r=Math.hypot(x,z);const rr=r*(1+.2*Math.sin(a*2+h*30)*(1-h*.5));p.setXYZ(i,Math.cos(a)*rr,y,Math.sin(a)*rr)}
 g.translate(0,L/2,0);g.computeVertexNormals();return new THREE.Mesh(g,new THREE.MeshStandardMaterial({color:col,roughness:.25,metalness:.25,emissive:Cc(glow||col),emissiveIntensity:glow?.6:.08}))}
export function curvedHorn(sx,col,tip,len=1){const m=FM(col,{roughness:.45,metalness:.2});const P=[V(0,0,0),V(sx*.05,.1,-.05),V(sx*.09,.19,-.17),V(sx*.08,.22,-.31),V(sx*.04,.17,-.41)].map(v=>v.multiplyScalar(len));
 const g=new THREE.Group();g.add(new THREE.Mesh(taperTube(P,.05*len,.008,18,7),m));if(tip){const t2=new THREE.Mesh(taperTube(P.slice(2),.026*len,.006,10,6),new THREE.MeshStandardMaterial({color:tip,emissive:Cc(tip),emissiveIntensity:1.6,flatShading:true}));t2.scale.setScalar(1.04);g.add(t2)}return g}
export function antler(sx,col,sc=1){const m=FM(col,{roughness:.6});const g=new THREE.Group();const main=[V(0,0,0),V(sx*.07,.14,-.02),V(sx*.17,.27,-.07),V(sx*.22,.4,-.14),V(sx*.24,.5,-.2)];
 g.add(new THREE.Mesh(taperTube(main,.032,.01,16,6),m));
 [[1,V(sx*.0,.1,.1)],[2,V(sx*.06,.12,.09)],[3,V(sx*.1,.1,.02)],[3,V(-sx*.02,.13,-.02)]].forEach(([k,d])=>{const p=main[k];g.add(new THREE.Mesh(taperTube([p,p.clone().add(d.clone().multiplyScalar(.5)).add(V(0,.02,0)),p.clone().add(d)],.018,.006,8,5),m))});g.scale.setScalar(sc);return g}

// ---------- Queues touffues (renard à plusieurs queues) ----------
export function bushyTail(o){const N=18,RAD=9;const pos=new Float32Array((N+1)*RAD*3+3),col=new Float32Array((N+1)*RAD*3+3);const idx=[];const c=Cc(o.c),tp=Cc(o.tip),base=[];
 const rf=u=>o.R*(u<.5?.5+.5*Math.sin(u/.5*Math.PI/2):Math.pow(Math.max(0,Math.cos((u-.5)/.5*Math.PI/2)),.55));
 for(let j=0;j<=N;j++){const u=j/N;for(let k=0;k<RAD;k++){const jit=1;base.push([u,k/RAD*Math.PI*2,rf(u)*jit]);const cc=c.clone().lerp(tp,THREE.MathUtils.smoothstep(u,o.tipAt??.74,(o.tipAt??.74)+.08));col.set([cc.r,cc.g,cc.b],(j*RAD+k)*3)}}
 col.set([tp.r,tp.g,tp.b],(N+1)*RAD*3);
 for(let j=0;j<N;j++)for(let k=0;k<RAD;k++){const a=j*RAD+k,b=j*RAD+(k+1)%RAD,c2=a+RAD,d=b+RAD;idx.push(a,c2,b,b,c2,d)}const tipI=(N+1)*RAD;for(let k=0;k<RAD;k++)idx.push(N*RAD+k,tipI,N*RAD+(k+1)%RAD);
 const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(pos,3));geo.setAttribute('color',new THREE.BufferAttribute(col,3));geo.setIndex(idx);
 const mesh=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.85,flatShading:true,emissive:Cc(o.glow||0),emissiveIntensity:o.glow?.5:0}));mesh.frustumCulled=false;
 const P=[],up=V(0,1,0),side=V(),n2=V(),dir=V();for(let j=0;j<=N;j++)P.push(V());const ds=o.L/N;
 mesh.userData.pose=t=>{let p=V();for(let j=0;j<=N;j++){const u=j/N;const th=o.th0+o.curl*u*u+.1*Math.sin(t*1.3+o.ph+u*2.2);const ph=o.yaw0+(.3*Math.sin(t*1.05+o.ph-u*2.6)+o.yawCurl*u)*Math.min(1,u*2);
   dir.set(Math.sin(ph)*Math.cos(th),Math.sin(th),-Math.cos(ph)*Math.cos(th));P[j].copy(p);p=p.clone().addScaledVector(dir,ds)}
  for(let j=0;j<=N;j++){const d0=P[Math.min(N,j+1)].clone().sub(P[Math.max(0,j-1)]).normalize();side.crossVectors(d0,up).normalize();n2.crossVectors(side,d0);for(let k=0;k<RAD;k++){const[u,a,r]=base[j*RAD+k];const q=P[j].clone().addScaledVector(side,Math.cos(a)*r).addScaledVector(n2,Math.sin(a)*r);pos.set([q.x,q.y,q.z],(j*RAD+k)*3)}}
  const e=P[N].clone().add(dir.clone().multiplyScalar(ds*.6));pos.set([e.x,e.y,e.z],tipI*3);geo.attributes.position.needsUpdate=true;geo.computeVertexNormals()};
 mesh.userData.pose(0);geo.computeVertexNormals();return mesh}

// ---------- Tête d'aigle (griffon) ----------
export function eagleHead(o){const g=new THREE.Group();const wh=FM(o.c),dk=FM(o.c2),bk=FM(o.beak,{roughness:.35}),ey=new THREE.MeshStandardMaterial({color:o.eye||0xffa020,emissive:Cc(o.eye||0xffa020),emissiveIntensity:o.eyeGlow||.15,roughness:.2});
 const sk=new THREE.Mesh(new THREE.IcosahedronGeometry(.16,1),wh);sk.scale.set(.92,.9,1.18);g.add(sk);
 const cheek=new THREE.Mesh(new THREE.IcosahedronGeometry(.11,1),wh);cheek.position.set(0,-.04,.1);cheek.scale.set(1.05,.9,1.1);g.add(cheek);
 const up=[V(0,.03,.14),V(0,.04,.24),V(0,.01,.32),V(0,-.06,.35),V(0,-.1,.32)];const ub=new THREE.Mesh(taperTube(up,.075,.008,18,8),bk);ub.scale.x=.72;g.add(ub);
 const lo=new THREE.Mesh(taperTube([V(0,-.05,.13),V(0,-.065,.22),V(0,-.07,.27)],.05,.01,10,7),bk);lo.scale.x=.65;g.add(lo);
 const cere=new THREE.Mesh(new THREE.CylinderGeometry(.062,.07,.05,10),FM(o.cere||o.beak));cere.rotation.x=Math.PI/2;cere.position.set(0,.03,.15);cere.scale.x=.8;g.add(cere);
 for(const sx of[-1,1]){const e=new THREE.Mesh(new THREE.SphereGeometry(.03,10,8),ey);e.position.set(sx*.105,.035,.075);g.add(e);const pu=new THREE.Mesh(new THREE.SphereGeometry(.016,8,6),FM(0x050505,{roughness:.2}));pu.position.set(sx*.128,.036,.085);g.add(pu);
  const br=new THREE.Mesh(new THREE.ConeGeometry(.045,.17,4),wh);br.rotation.set(Math.PI/2+.25,0,sx*.35);br.position.set(sx*.085,.085,.1);br.scale.set(1.3,1,.45);g.add(br)}
 // collerette de plumes vers l'arrière
 const rf=new THREE.Group();g.add(rf);for(let r=0;r<4;r++)for(let i=0;i<12;i++){const a=(i/12)*Math.PI*2+r*.26;const cn=new THREE.Mesh(new THREE.ConeGeometry(.06-.006*r,.22+.06*r,4),r<2?wh:dk);const rr=.12+.035*r;cn.position.set(Math.cos(a)*rr,Math.sin(a)*rr*.9-.02,-.08-r*.07);cn.rotation.x=-Math.PI/2-.35;cn.rotation.z=0;cn.lookAt(cn.position.clone().add(V(Math.cos(a)*.6,Math.sin(a)*.5,-1)));cn.rotateX(Math.PI/2);rf.add(cn)}
 return g}

// ---------- Chaînes brisées (Fenrir) ----------
export function chainCollar(R,col){const g=new THREE.Group();const m=new THREE.MeshStandardMaterial({color:col,metalness:.85,roughness:.35,flatShading:true});const lk=new THREE.TorusGeometry(.045,.014,5,10);const n=14;
 for(let i=0;i<n;i++){const a=i/n*Math.PI*2;const l=new THREE.Mesh(lk,m);l.position.set(Math.cos(a)*R,Math.sin(a)*R,0);l.rotation.z=a+Math.PI/2;l.rotation.x=i%2?Math.PI/2:0;g.add(l)}
 const dang=new THREE.Group();dang.position.set(0,-R,0);g.add(dang);const links=[];for(let i=0;i<6;i++){const l=new THREE.Mesh(i===5?new THREE.TorusGeometry(.045,.014,5,10,Math.PI*1.4):lk,m);l.position.set(0,-.07*i-.04,0);l.rotation.y=i%2?Math.PI/2:0;l.rotation.z=Math.PI/2;dang.add(l);links.push(l)}
 g.userData.pose=t=>{dang.rotation.x=.25+Math.sin(t*1.7)*.12;dang.rotation.z=Math.sin(t*1.3)*.1};return g}

// ---------- Particules attachées aux os (flammes, étincelles, givre…) ----------
export function boneEmitter(outer,sources,o){const N=o.n||90;const pos=new Float32Array(N*3),life=new Float32Array(N),sz=new Float32Array(N),vel=new Float32Array(N*3);
 const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(pos,3));geo.setAttribute('aLife',new THREE.BufferAttribute(life,1));geo.setAttribute('aSz',new THREE.BufferAttribute(sz,1));
 const mat=new THREE.ShaderMaterial({uniforms:{c1:{value:Cc(o.c1)},c2:{value:Cc(o.c2||o.c1)}},transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,
  vertexShader:'attribute float aLife;attribute float aSz;varying float vL;void main(){vL=aLife;vec4 mv=modelViewMatrix*vec4(position,1.);float sc=length(modelMatrix[0].xyz);gl_PointSize=aSz*sc*(1.-vL*.55)*520./-mv.z;gl_Position=projectionMatrix*mv;}',
  fragmentShader:'uniform vec3 c1;uniform vec3 c2;varying float vL;void main(){float d=length(gl_PointCoord-.5);if(d>.5)discard;float a=smoothstep(.5,.05,d)*smoothstep(1.,.55,vL)*smoothstep(0.,.1,vL);gl_FragColor=vec4(mix(c1,c2,vL)*a*'+(o.gain||1.5).toFixed(2)+',a);}'});
 const pts=new THREE.Points(geo,mat);pts.frustumCulled=false;outer.add(pts);const tmp=V(),tmp2=V();
 const spawn=i=>{const s=sources[Math.random()*sources.length|0];const b=s.b||s;b.getWorldPosition(tmp);if(s.to){s.to.getWorldPosition(tmp2);tmp.lerp(tmp2,Math.random())}outer.worldToLocal(tmp);if(o.off)tmp.add(o.off);const j=o.jit||.05;
  pos[i*3]=tmp.x+(Math.random()-.5)*j;pos[i*3+1]=tmp.y+(Math.random()-.5)*j;pos[i*3+2]=tmp.z+(Math.random()-.5)*j;const r=o.rise??.4,dr=o.drift??.06;vel[i*3]=(Math.random()-.5)*dr;vel[i*3+1]=r*(.6+Math.random()*.6);vel[i*3+2]=(Math.random()-.5)*dr-(o.back||0);sz[i]=o.size*(.6+Math.random()*.8)};
 for(let i=0;i<N;i++){life[i]=Math.random();sz[i]=0}const lt=o.life||1;let first=true;
 return dt=>{if(first){first=false;outer.updateMatrixWorld(true);for(let i=0;i<N;i++){spawn(i);const a=life[i]*lt;pos[i*3]+=vel[i*3]*a;pos[i*3+1]+=vel[i*3+1]*a;pos[i*3+2]+=vel[i*3+2]*a}}
  for(let i=0;i<N;i++){life[i]+=dt/lt;if(life[i]>=1){life[i]=0;spawn(i)}pos[i*3]+=vel[i*3]*dt;pos[i*3+1]+=vel[i*3+1]*dt;pos[i*3+2]+=vel[i*3+2]*dt}
  geo.attributes.position.needsUpdate=true;geo.attributes.aLife.needsUpdate=true;geo.attributes.aSz.needsUpdate=true}}

// ---------- Pose des pièces sur le squelette ----------
// off et tailles en fraction de la hauteur H ; le modèle regarde vers +Z.
export function addParts(outer,s,H,mdl,parts,anim,after){const rig=RIG[mdl]||{};const B=n=>s.getObjectByName(n);const W=n=>{const b=B(n);return b?b.getWorldPosition(V()):V()};outer.updateMatrixWorld(true);
 const put=(bone,obj,off=[0,0,0])=>{const b=B(bone);obj.position.add(W(bone).add(V(...off).multiplyScalar(H)));outer.add(obj);outer.updateMatrixWorld(true);(b||outer).attach(obj);return obj};
 for(const p of parts){
  if(p.t==='wings'){const w=wingPair(p);w.scale.setScalar(p.sc*H);put(rig.back,w,p.off);anim.push(t=>w.userData.pose(t))}
  else if(p.t==='horn'){const h=spiralHorn(p.L,p.R,p.c,p.glow);h.scale.setScalar(H);h.rotation.x=p.tilt??.85;put(rig.head,h,p.off)}
  else if(p.t==='horns'){for(const sx of[-1,1]){const h=curvedHorn(sx,p.c,p.tip,p.len);h.scale.setScalar(H*p.sc);h.rotation.x=p.tilt||0;h.position.x=sx*p.gap*H;put(rig.head,h,p.off)}}
  else if(p.t==='antlers'){for(const sx of[-1,1]){const h=antler(sx,p.c,p.sc);h.scale.multiplyScalar(H);h.rotation.x=p.tilt||0;h.position.x=sx*p.gap*H;put(rig.head,h,p.off)}}
  else if(p.t==='tails'){const n=p.n;for(let i=0;i<n;i++){const u=n>1?i/(n-1):.5;const tl=bushyTail({L:p.L*(1-Math.abs(u-.5)*.35),R:p.R,c:p.c,tip:p.tip,glow:p.glow,tipAt:p.tipAt,th0:p.th0+(n>2?Math.abs(u-.5)*-.4+(n>4?(i%2)*.18:0):0),curl:p.curl,yaw0:(u-.5)*p.fan,yawCurl:(u-.5)*p.fan*.6,ph:i*1.7});tl.scale.setScalar(H);tl.position.copy(W(rig.tailRoot||rig.tail[0])).add(V(...(p.off||[0,0,0])).multiplyScalar(H));tl.rotation.y=p.yaw||0;outer.add(tl);outer.updateMatrixWorld(true);B(rig.hip).attach(tl);anim.push(t=>tl.userData.pose(t))}
   if(p.hide){const tb=B(rig.tailRoot||rig.tail[0]);after.push(()=>tb.scale.setScalar(.001))}}
  else if(p.t==='eagle'){const e=eagleHead(p);e.scale.setScalar(p.sc*H);e.rotation.x=p.tilt||0;put(rig.neck[rig.neck.length-1],e,p.off);const hb=B(rig.head);after.push(()=>hb.scale.setScalar(.001))}
  else if(p.t==='chains'){const c=chainCollar(p.R,p.c);c.scale.setScalar(H);c.rotation.x=p.tilt||0;put(rig.neck[1]||rig.neck[0],c,p.off);anim.push(t=>c.userData.pose(t))}
  else if(p.t==='flames'){const src=[];(p.on||['neck']).forEach(k=>{const L=k==='neck'?[...rig.neck,rig.head]:k==='tail'?rig.tail:k==='back'?[rig.back,rig.hip]:[k];for(let i=0;i<L.length-1;i++)src.push({b:B(L[i]),to:B(L[i+1])});if(L.length===1)src.push(B(L[0]))});
   const off=V(...(p.off||[0,0,0])).multiplyScalar(H);
   const up=boneEmitter(outer,src.filter(x=>(x.b||x)),{n:p.n||90,c1:p.c1,c2:p.c2,size:p.size*H,rise:p.rise*H,drift:(p.drift||.05)*H,jit:(p.jit||.06)*H,life:p.life||.9,back:(p.back||0)*H,gain:p.gain,off});anim.push((t,dt)=>up(dt||1/60))}
 }}
