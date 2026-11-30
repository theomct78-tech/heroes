// Heroes · Lot 2 · Armures — pièces procédurales posées sur le squelette KayKit (pose de repos en T)
import * as THREE from 'three';
import {mats,auraSys,natureAura,M,V,R,rnd,extrude,taperTube,skull,chainDangle,grimeTex,grainTex,scaleTex,crackTex,runeTex,feather,GM,PM,BONE,EMI,tube,plate,shp,setSeed,RAR,outline} from './weapons.js';

export const FORMS=[
 ['heaume','Heaume','tete'],['cornes','Casque à cornes','tete'],['capuche','Capuche','tete'],['couronne','Couronne','tete'],['masque','Masque','tete'],['diademe','Diadème','tete'],
 ['cuirasse','Cuirasse','torse'],['maille','Cotte de mailles','torse'],['brigandine','Brigandine','torse'],['robe','Robe','torse'],['manteau','Manteau long','torse'],['gilet','Gilet de cuir','torse'],
 ['jambieres','Jambières de plaques','jambes'],['greves','Grèves','jambes'],['pantalon','Pantalon de cuir','jambes'],['chausses','Chausses de mailles','jambes'],['bottes','Bottes hautes à tassettes','jambes'],['jupe','Jupe d\'armes','jambes']];
export const UNIA={heaume:['Heaume du Roi Sans Visage','Spectral','Ténèbres',"Celui qui le porte n'a plus de visage. Ses ennemis y voient le leur."],cornes:['Cornes de Béhémoth','Nain','Terre',"Arrachées au crâne d'une bête qui portait une montagne sur son dos."],capuche:['Capuche du Vent Errant','Elfique','Vent',"Le vent l'a portée mille ans avant de la poser sur une tête."],couronne:['Couronne des Sept Soleils','Céleste','Lumière',"Sept soleils captifs tournent autour du front du roi."],masque:['Masque aux Mille Visages','Démoniaque','Transformation',"Il change de visage à chaque battement de cœur. Aucun n'est le tien."],diademe:['Diadème de Givrelune','Elfique','Glace',"Taillé dans un éclat de lune tombé dans un lac gelé."],
 cuirasse:['Cuirasse du Dragon-Roi','Draconique','Feu',"Forgée dans les écailles du premier roi des dragons. Elle brûle encore."],maille:['Maille de Mithril Noir','Nain','Mercure',"Chaque anneau coule comme du métal en fusion et se referme sur la lame."],brigandine:['Brigandine du Bourreau','Démoniaque','Sang',"Elle a vu tomber mille têtes. Elle en garde le compte."],robe:["Robe de l'Archimage",'Runique','Espace',"Le ciel nocturne est cousu dans ses plis. Les étoiles y bougent."],manteau:['Manteau du Passeur','Spectral','Mort',"Le passeur des morts l'a perdu sur la rive. Les âmes le suivent encore."],gilet:['Écorce du Vieux Saule','Sylvestre','Végétal',"Le plus vieil arbre du monde a donné son écorce. Elle pousse toujours."],
 jambieres:['Jambières de Tonnerre-Noir','Runique','Foudre',"Chaque pas fait gronder l'orage sous la terre."],greves:["Grèves de l'Écume",'Elfique','Eau',"Elles marchent sur les vagues sans jamais se mouiller."],pantalon:['Braies des Ronces','Sylvestre','Épines',"Les ronces s'y sont tissées seules. Elles ne lâchent jamais leur proie."],chausses:["Chausses de la Toile d'Argent",'Elfique','Fil',"Tissées par l'araignée qui file le destin des rois."],bottes:['Bottes du Reflet','Elfique','Miroir',"Qui les regarde voit ses pas avant de les faire."],jupe:['Jupe du Gladiateur Écarlate','Draconique','Sang',"Portée par le champion de cent arènes. Le sable en garde la couleur."]};

// ---------- repères du corps (pose de repos, en mètres du modèle) ----------
const HC=V(0,1.765,.025);const HR=.56;
const TORSO=[[.36,.4],[.42,.5],[.44,.68],[.43,.9],[.4,1.08],[.33,1.2],[.22,1.29]];
const ARM={l:{sh:V(.26,1.11,0),el:V(.454,1.107,-.014),wr:V(.713,1.107,0)},r:{sh:V(-.26,1.11,0),el:V(-.454,1.107,-.014),wr:V(-.713,1.107,0)}};
const LEG={l:{hip:V(.171,.519,0),kn:V(.171,.292,.008),an:V(.171,.145,-.019),toe:V(.171,.026,.096)},r:{hip:V(-.171,.519,0),kn:V(-.171,.292,.008),an:V(-.171,.145,-.019),toe:V(-.171,.026,.096)}};

// ---------- matières ----------
const CLOTH={Elfique:0x2f4a3a,Nain:0x5a3420,Démoniaque:0x3a0c10,Céleste:0xd8d0bc,Draconique:0x4a1410,Sylvestre:0x3a4420,Runique:0x1e2a40,Spectral:0x2e3c3c};
const CLOTHP=[0x18181c,0x3a1010,0x2a3020,0x1e2438,0x4a3a2a,0x5a5248,0x2a1a2a,0x6a5a3a];
let _mail=null;function mailTex(){if(_mail)return _mail;const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');g.fillStyle='#202020';g.fillRect(0,0,128,128);g.lineWidth=2.4;for(let y=0;y<9;y++)for(let x=0;x<9;x++){const cx=x*16+(y%2)*8,cy=y*14;g.strokeStyle='#d8d8d8';g.beginPath();g.ellipse(cx,cy,7,6,0,0,6.3);g.stroke();g.strokeStyle='#606060';g.beginPath();g.ellipse(cx+1,cy+1.5,5,4,0,0,3.1);g.stroke()}const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(7,5);return _mail=t}
let _stars=null;function starTex(){if(_stars)return _stars;const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');const gr=g.createLinearGradient(0,0,0,256);gr.addColorStop(0,'#120a2a');gr.addColorStop(1,'#05040c');g.fillStyle=gr;g.fillRect(0,0,256,256);for(let i=0;i<220;i++){const r=Math.random()*1.4+.2;g.fillStyle=`rgba(${200+Math.random()*55|0},${200+Math.random()*55|0},255,${.4+Math.random()*.6})`;g.beginPath();g.arc(Math.random()*256,Math.random()*256,r,0,6.3);g.fill()}for(let k=0;k<3;k++){g.fillStyle='rgba(140,90,255,.08)';g.beginPath();g.ellipse(Math.random()*256,Math.random()*256,60,20,Math.random()*3,0,6.3);g.fill()}const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.colorSpace=THREE.SRGBColorSpace;return _stars=t}
function armorMats(st,r){const m=mats(st,r);const ri=m.ri;
 const cc=rnd()<.55?CLOTH[st]:CLOTHP[Math.floor(rnd()*CLOTHP.length)];
 m.cloth=new THREE.MeshStandardMaterial({color:cc,roughness:.92,map:grainTex(),side:THREE.DoubleSide});
 m.mail=new THREE.MeshStandardMaterial({color:new THREE.Color(m.blade.color).lerp(new THREE.Color(0x6a6c74),ri>=5?.2:.5).multiplyScalar(.75),metalness:.85,roughness:.55,map:mailTex(),bumpMap:mailTex(),bumpScale:.6});
 m.plate=m.blade;m.fur=new THREE.MeshStandardMaterial({color:[0x3a2a1e,0x1a1614,0x6a5a48,0xb8b0a0][Math.floor(rnd()*4)],roughness:1,map:grainTex()});
 m.black=new THREE.MeshBasicMaterial({color:0x020103});return m}

// ---------- primitives ----------
function lathe(prof,mat,ps=0,pl=Math.PI*2,seg=40,sz=1){const g=new THREE.LatheGeometry(prof.map(([r,y])=>new THREE.Vector2(r,y)),seg,ps,pl);g.scale(1,1,sz);g.computeVertexNormals();return M(g,mat)}
function off(prof,d,y0=-1e9,y1=1e9){return prof.filter(p=>p[1]>=y0&&p[1]<=y1).map(([r,y])=>[r+d,y])}
function cyl(a,b,r0,r1,mat,seg=16,open=false){const d=b.clone().sub(a);const L=d.length();const o=M(new THREE.CylinderGeometry(r1,r0,L,seg,1,open),mat);o.position.copy(a).add(b).multiplyScalar(.5);o.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());return o}
function ringY(y,r,t,mat,sz=1,cx=0,cz=0){const o=M(new THREE.TorusGeometry(r,t,8,48),mat);o.rotation.x=Math.PI/2;o.scale.set(1,sz,1);o.position.set(cx,y,cz);return o}
function rivetsOn(g,pts,mat,r=.014){pts.forEach(p=>{const s=M(new THREE.SphereGeometry(r,6,5),mat);s.position.copy(p);g.add(s)})}
function onEllipse(y,rx,rz,n,a0=0,a1=Math.PI*2,cz=0){const o=[];for(let i=0;i<n;i++){const a=a0+(a1-a0)*(i+.5)/n;o.push(V(Math.sin(a)*rx,y,Math.cos(a)*rz+cz))}return o}
function spikeOut(g,p,dir,len,r,mat){const s=M(new THREE.ConeGeometry(r,len,6),mat);s.quaternion.setFromUnitVectors(V(0,1,0),dir.clone().normalize());s.position.copy(p).add(dir.clone().normalize().multiplyScalar(len*.4));g.add(s);return s}
function glowLine(pts,col,w=.006){return tube(pts,w,w,GM(col,.95,2.2),Math.max(8,pts.length*4),4)}
function torsoR(y){for(let i=1;i<TORSO.length;i++){if(y<=TORSO[i][1]){const[a,ya]=TORSO[i-1],[b,yb]=TORSO[i];return a+(b-a)*(y-ya)/(yb-ya)}}return TORSO[TORSO.length-1][0]}

// ---------- TÊTE ----------
function helmShell(m,r=.615,thetaLen=Math.PI,mat=m.plate){const o=M(new THREE.SphereGeometry(r,40,28,0,Math.PI*2,0,thetaLen),mat);o.material=mat;o.scale.set(1,1.02,.97);o.position.copy(HC);return o}
const HEAD={
 heaume(P,m){const g=P.head;const v=['great','bascinet','barbute','sallet','closed'][Math.floor(rnd()*5)];const ri=m.ri;
  if(v==='great'){const c=lathe([[.5,-.55],[.62,-.4],[.64,-.05],[.62,.25],[.55,.42],[.36,.55],[0,.6]].map(([r,y])=>[r,HC.y+y]),m.plate,0,Math.PI*2,40);g.add(c);for(const y of[-.42,.2])g.add(ringY(HC.y+y,y<0?.625:.64,.02,m.accent));const cr=M(new THREE.BoxGeometry(.06,.62,.04),m.accent);cr.position.copy(HC).add(V(0,.0,.64));g.add(cr);const cb=M(new THREE.BoxGeometry(.62,.06,.04),m.accent);cb.position.copy(HC).add(V(0,.13,.62));g.add(cb);
   for(const y of[.06])for(const sx of[-1,1]){const sl=M(new THREE.BoxGeometry(.24,.05,.1),m.black);sl.position.copy(HC).add(V(sx*.17,y,.6));g.add(sl)}
   for(let i=0;i<10;i++){const h=M(new THREE.CircleGeometry(.014,6),m.black);h.position.copy(HC).add(V(.12+(i%3)*.06,-.2-Math.floor(i/3)*.07,.632));g.add(h)}}
  else{g.add(helmShell(m,.62,Math.PI*.92));const brow=M(new THREE.TorusGeometry(.6,.05,8,40,2.4),m.plate);brow.rotation.set(Math.PI/2,0,Math.PI/2-1.2);brow.position.copy(HC).add(V(0,.1,0));brow.scale.set(1,.97,1);g.add(brow);
   const fp=M(new THREE.SphereGeometry(.66,30,12,Math.PI/2-.8+Math.PI,1.6,1.55,.75),m.plate);fp.rotation.y=Math.PI;fp.position.copy(HC).add(V(0,0,.02));g.add(fp);for(const sx of[-1,1]){const ck=plate([[0,0],[.18,-.05],[.22,-.32],[0,-.4]],.03,m.plate,.008);ck.position.copy(HC).add(V(sx*.5,-.1,.25));ck.rotation.y=sx*.9;ck.scale.x=sx;g.add(ck)}
   if(v==='barbute'){const t1=M(new THREE.BoxGeometry(.5,.07,.1),m.black);t1.position.copy(HC).add(V(0,.03,.58));g.add(t1);const t2=M(new THREE.BoxGeometry(.13,.36,.1),m.black);t2.position.copy(HC).add(V(0,-.15,.59));g.add(t2)}
   else{const sl=M(new THREE.BoxGeometry(.62,.055,.12),m.black);sl.position.copy(HC).add(V(0,.03,.57));g.add(sl);const vz=M(new THREE.SphereGeometry(.64,36,10,Math.PI/2-1.1+Math.PI,2.2,1.35,.5),m.plate);vz.position.copy(HC);vz.rotation.y=Math.PI;g.add(vz)}
   if(v==='bascinet'){const cn=M(new THREE.ConeGeometry(.32,.5,24),m.plate);cn.position.copy(HC).add(V(0,.62,-.08));cn.rotation.x=-.35;g.add(cn);const sn=M(new THREE.ConeGeometry(.2,.4,16),m.plate);sn.rotation.x=Math.PI/2;sn.position.copy(HC).add(V(0,-.18,.64));g.add(sn);for(let i=0;i<8;i++){const h=M(new THREE.CircleGeometry(.012,6),m.black);h.position.copy(HC).add(V(((i%4)-1.5)*.04,-.2+Math.floor(i/4)*.05,.84-Math.floor(i/4)*.04));g.add(h)}}
   if(v==='sallet'){const tail=M(new THREE.SphereGeometry(.7,30,8,Math.PI*1.5-(Math.PI-1.2)/2,Math.PI-1.2,1.6,.5),m.plate);tail.position.copy(HC);g.add(tail);}
  }
  const gor=lathe([[.3,1.12],[.34,1.2],[.36,1.27],[.33,1.3]],m.plate);g.add(gor);
  if(ri>=2){const crest=M(new THREE.TorusGeometry(.63,.03,6,40,Math.PI),m.accent);crest.rotation.y=Math.PI/2;crest.position.copy(HC);g.add(crest)}
  if(ri>=1)rivetsOn(g,onEllipse(HC.y-.3,.6,.58,14),m.accent);
  if(ri>=4){g.add(glowLine(onEllipse(HC.y+.16,.625,.6,30,-1.2,1.2).map(p=>p),m.S.glow))}
  if(ri>=5||rnd()<.25){const n=ri>=5?7:3;for(let i=0;i<n;i++){const a=-.9+i*1.8/(n-1);const p=V(0,HC.y+.62*Math.cos(a),HC.z+.62*Math.sin(a));spikeOut(g,p,V(0,Math.cos(a),Math.sin(a)),ri>=5?.22:.1,.035,m.plate)}}
  if(ri>=5){for(const sx of[-1,1])g.add(tube([HC.clone().add(V(sx*.5,.25,0)),HC.clone().add(V(sx*.8,.4,-.05)),HC.clone().add(V(sx*.85,.75,-.1))],.07,.006,BONE(),20,8))}
  if(rnd()<.3&&ri>=2){const pl=[];for(let i=0;i<10;i++){const u=i/9;pl.push(HC.clone().add(V(Math.sin(u*3)*.03,.66-u*.4,-u*.75)))}g.add(tube(pl,.06,.01,m.cloth,30,8))}
 },
 cornes(P,m){const g=P.head;const ri=m.ri;g.add(helmShell(m,.62,1.25));const br=ringY(HC.y+.62*Math.cos(1.25),.62*Math.sin(1.25),.035,m.accent,1,0,HC.z);g.add(br);
  const nas=M(new THREE.BoxGeometry(.07,.32,.05),m.plate);nas.position.copy(HC).add(V(0,.08,.6));g.add(nas);
  for(const sx of[-1,1]){const ch=M(new THREE.SphereGeometry(.64,16,10,sx>0?-.3:Math.PI-.95,1.25,1.2,.75),m.plate);ch.position.copy(HC);g.add(ch)}
  const hv=['taureau','bélier','démon','bois','licorne'][Math.floor(rnd()*5)];const sc=.8+ri*.08;const hm=rnd()<.6?BONE():m.dark;
  if(hv==='licorne'){const c=M(new THREE.ConeGeometry(.06,.55*sc,10),hm);c.position.copy(HC).add(V(0,.75,.3));c.rotation.x=.5;g.add(c);for(const sx of[-1,1])g.add(tube([HC.clone().add(V(sx*.5,.3,0)),HC.clone().add(V(sx*.65,.42,-.1))],.05,.005,hm,10,6))}
  else for(const sx of[-1,1]){const b=HC.clone().add(V(sx*.5,.35,0));let pts;
   if(hv==='taureau')pts=[b,b.clone().add(V(sx*.3*sc,.05,.05)),b.clone().add(V(sx*.5*sc,.25*sc,.2)),b.clone().add(V(sx*.45*sc,.45*sc,.35))];
   else if(hv==='bélier'){pts=[];for(let i=0;i<=16;i++){const u=i/16;const a=u*5;pts.push(b.clone().add(V(sx*(.08+u*.12)*sc,Math.sin(a)*.22*sc*(.4+u),Math.cos(a)*.22*sc*(.4+u)-.1)))}}
   else if(hv==='démon')pts=[b,b.clone().add(V(sx*.12,.25*sc,-.05)),b.clone().add(V(sx*.1,.55*sc,-.2)),b.clone().add(V(sx*.02,.8*sc,-.4))];
   else{pts=[b,b.clone().add(V(sx*.2,.3*sc,0)),b.clone().add(V(sx*.35,.6*sc,-.05))];for(let k=0;k<3;k++){const q=pts[1].clone().lerp(pts[2],k/3);g.add(tube([q,q.clone().add(V(sx*.15,.15+k*.05,.08))],.025,.004,hm,8,5))}}
   g.add(tube(pts,hv==='bélier'?.085:.08,.006,hm,40,10));if(ri>=3){const band=M(new THREE.TorusGeometry(.085,.018,6,16),m.accent);band.position.copy(pts[1]);band.lookAt(pts[2]);g.add(band)}}
  if(ri>=1)rivetsOn(g,onEllipse(HC.y+.2,.62,.6,12),m.accent);if(ri>=4)g.add(glowLine(onEllipse(HC.y+.35,.56,.54,24,-1,1),m.S.glow));
  if(ri>=5){for(let i=0;i<5;i++){const a=-.7+i*.35;spikeOut(g,V(Math.sin(a)*.55,HC.y+.38,HC.z+Math.cos(a)*.52*0-.0+Math.cos(a)*.5),V(Math.sin(a),.8,Math.cos(a)*.3),.18,.03,m.plate)}}
 },
 capuche(P,m){const g0=P.head;const g=new THREE.Group();g0.add(g);const ri=m.ri;const gap=1.0+rnd()*.25;const hd=M(new THREE.SphereGeometry(.67,40,28,Math.PI/2+gap/2,Math.PI*2-gap,1.05,1.3),m.cloth);hd.material=m.cloth;hd.position.copy(HC).add(V(0,.03,-.03));g.add(hd);const cap=M(new THREE.SphereGeometry(.67,40,14,0,Math.PI*2,0,1.06),m.cloth);cap.material=m.cloth;cap.position.copy(hd.position);g.add(cap);for(const o of[hd,cap]){o.scale.set(1.06,1.08,1.14);o.position.z-=.06;const pa=o.geometry.attributes.position;for(let i=0;i<pa.count;i++){const x=pa.getX(i),y=pa.getY(i),z=pa.getZ(i);const n=Math.sin(Math.atan2(x,z)*9)*.018*(1-y/.7)+(z<0?-y*.05:0);const k=1+n/.67;pa.setXYZ(i,x*k,y+(y<-.2?Math.abs(x)*.05:0),z*k)}o.geometry.computeVertexNormals()}const brim=new THREE.Object3D();brim.rotation.set(Math.PI/2,0,0);const bp=new THREE.Group();bp.position.copy(hd.position).add(V(0,.67*Math.cos(1.05),0));g.add(bp);
  const inner=M(new THREE.SphereGeometry(.645,24,16,Math.PI/2+gap/2,Math.PI*2-gap,1.05,1.3),new THREE.MeshStandardMaterial({color:0x050404,roughness:1,side:THREE.BackSide}));inner.position.copy(hd.position);g.add(inner);
  const v=Math.floor(rnd()*4);if(v===0||v===2){const tip=tube([HC.clone().add(V(0,.5,-.35)),HC.clone().add(V(0,.62,-.65)),HC.clone().add(V(0,.4,-.95))],.22,.01,m.cloth,20,12);g.add(tip)}
  const mant=lathe([[.36,1.3],[.5,1.2],[.66,1.0],[.72,.9]],m.cloth,0,Math.PI*2,40);g.add(mant);
  if(v===1){g.add(ringY(1.27,.4,.08,m.fur))}
  if(v===3||ri>=5){const mk=M(new THREE.SphereGeometry(.585,30,10,Math.PI/2-.9,1.8,1.75,.55),m.cloth);mk.material=new THREE.MeshStandardMaterial({color:new THREE.Color(m.cloth.color).multiplyScalar(.5),roughness:.9,side:THREE.DoubleSide});mk.position.copy(HC);mk.rotation.y=Math.PI;g.add(mk)}
  if(ri>=2){g.add(ringY(.9,.72,.02,m.accent))}
  if(ri>=3){const br=M(new THREE.CylinderGeometry(.07,.07,.03,ri>=4?6:16),m.accent);br.rotation.x=Math.PI/2;br.position.set(0,1.22,.5);g.add(br);const gm=M(new THREE.OctahedronGeometry(.04),m.gem);gm.position.set(0,1.22,.53);g.add(gm)}
  if(ri>=4){g.add(glowLine(onEllipse(1.05,.7,.7,30,-2.6,2.6),m.S.glow))}
  if(ri>=5){for(const sx of[-1,1])g.add(tube([HC.clone().add(V(sx*.35,.45,-.1)),HC.clone().add(V(sx*.55,.75,-.2)),HC.clone().add(V(sx*.5,1.0,-.45))],.07,.005,BONE(),16,8))}
  for(let i=0;i<14;i++){const a=i/14*6.283;const f=M(new THREE.ConeGeometry(.06,.14,4),m.cloth);f.position.set(Math.sin(a)*.71,.86,Math.cos(a)*.71);f.rotation.x=Math.PI;g0.add(f)}
  [hd,cap,inner,bp].forEach(o=>{o.position.sub(HC);o.parent.remove(o);const pv=new THREE.Group();pv.position.copy(HC);pv.rotation.x=.32;pv.add(o);g0.add(pv)})
 },
 couronne(P,m){const g=P.head;const ri=m.ri;const y=2.25,r=.36;const v=['pointes','epines','fleurs','bois','brisee','halo'][Math.floor(rnd()*6)];const band=M(new THREE.CylinderGeometry(r,r*1.06,.16,40,1,true),m.accent);band.material=m.accent.clone();band.material.side=THREE.DoubleSide;band.position.y=y;band.rotation.z=.06;g.add(band);
  const n=v==='brisee'?7:9;for(let i=0;i<n;i++){const a=i/n*6.283;const p=V(Math.sin(a)*r,y+.06,Math.cos(a)*r);let o;const h=(.18+ri*.035)*(v==='brisee'?R(.3,1.4):1)*(i%2?.7:1);
   if(v==='pointes'||v==='brisee'){o=plate([[-.06,0],[0,h],[.06,0]],.02,m.accent,.004)}
   else if(v==='fleurs'){o=new THREE.Group();o.add(plate([[-.05,0],[-.07,h*.6],[0,h],[.07,h*.6],[.05,0]],.02,m.accent,.004))}
   else if(v==='epines'){o=tube([V(0,0,0),V(.03,h*.5,0),V(-.02,h*1.2,0)],.02,.003,m.dark,10,5)}
   else if(v==='bois'){o=tube([V(0,0,0),V(.02,h,0),V(.08,h*1.6,0)],.025,.004,BONE(),10,5);o.add(tube([V(.01,h*.7,0),V(-.07,h*1.1,0)],.015,.003,BONE(),6,4))}
   else{o=new THREE.Group()}
   o.position.copy(p);o.rotation.y=a;g.add(o);if(ri>=2&&i%3===0){const gm=M(new THREE.OctahedronGeometry(.028),m.gem);gm.position.copy(p).add(V(Math.sin(a)*.015,-.02,Math.cos(a)*.015));g.add(gm)}}
  if(v==='halo'||ri>=6){const h=M(new THREE.TorusGeometry(.32,.012,8,40),GM(m.S.glow,.9,2));h.rotation.x=Math.PI/2;h.position.y=2.45;g.add(h);P.anim.push(t=>{h.position.y=2.45+Math.sin(t*1.5)*.03;h.rotation.z=t*.4})}
  if(ri>=1)rivetsOn(g,onEllipse(y,r*1.03,r*1.03,16),m.blade,.012);if(ri>=4)g.add(glowLine(onEllipse(y-.03,r*1.05,r*1.05,40),m.S.glow,.005));
  if(ri>=5){for(let i=0;i<5;i++){const a=i/5*6.283+.3;spikeOut(g,V(Math.sin(a)*r,y+.05,Math.cos(a)*r),V(Math.sin(a)*.4,1,Math.cos(a)*.4),.3,.025,m.plate)}}
 },
 masque(P,m){const g=P.head;const ri=m.ri;const v=['oni','crane','bec','porcelaine','grille','demi'][Math.floor(rnd()*6)];
  const mat=v==='crane'?BONE():v==='porcelaine'?new THREE.MeshPhysicalMaterial({color:0xece6dc,roughness:.25,clearcoat:1}):v==='oni'?new THREE.MeshPhysicalMaterial({color:[0x8a0e10,0x101012,0x2a1a3a][Math.floor(rnd()*3)],roughness:.3,clearcoat:1}):m.plate;
  const th1=v==='demi'?1.45:1.95;const fc=M(new THREE.SphereGeometry(.6,36,20,Math.PI/2-1.05+Math.PI,2.1,.7,th1-.7),mat);fc.material=mat;fc.rotation.y=Math.PI;fc.position.copy(HC);fc.scale.set(1,1,.98);g.add(fc);
  if(v!=='grille')for(const sx of[-1,1]){const e=M(new THREE.CircleGeometry(.075,16),m.black);e.scale.set(1.3,.75,1);e.position.copy(HC).add(V(sx*.19,.02,.57));e.lookAt(HC.clone().add(V(sx*.19*4,.08,2)));g.add(e)}
  if(v==='oni'){for(const sx of[-1,1]){g.add(tube([HC.clone().add(V(sx*.25,.35,.45)),HC.clone().add(V(sx*.38,.6,.4)),HC.clone().add(V(sx*.3,.85,.28))],.06,.005,BONE(),14,8));const br=M(new THREE.BoxGeometry(.2,.04,.05),mat);br.position.copy(HC).add(V(sx*.17,.13,.6));br.rotation.z=-sx*.35;g.add(br)}const mo=M(new THREE.BoxGeometry(.36,.07,.06),m.black);mo.position.copy(HC).add(V(0,-.26,.56));g.add(mo);for(let i=0;i<6;i++){const t2=M(new THREE.ConeGeometry(.018,.07,4),BONE());t2.position.copy(HC).add(V(-.15+i*.06,-.22,.585));t2.rotation.x=Math.PI;g.add(t2)}for(const sx of[-1,1]){const f=M(new THREE.ConeGeometry(.025,.12,5),BONE());f.position.copy(HC).add(V(sx*.15,-.31,.58));g.add(f)}}
  if(v==='crane'){const no=M(new THREE.ConeGeometry(.05,.09,3),m.black);no.position.copy(HC).add(V(0,-.08,.6));no.rotation.x=Math.PI;g.add(no);for(let i=0;i<8;i++){const t2=M(new THREE.BoxGeometry(.035,.06,.02),BONE());t2.position.copy(HC).add(V(-.14+i*.04,-.27,.56));g.add(t2)}}
  if(v==='bec'){const b=M(new THREE.ConeGeometry(.16,.65,20),new THREE.MeshStandardMaterial({color:0x2a1e16,roughness:.7}));b.rotation.x=Math.PI/2-.35;b.position.copy(HC).add(V(0,-.22,.88));g.add(b);for(const sx of[-1,1]){const l=M(new THREE.TorusGeometry(.09,.02,8,20),m.accent);l.position.copy(HC).add(V(sx*.19,.02,.58));g.add(l);const gl=M(new THREE.CircleGeometry(.075,16),new THREE.MeshPhysicalMaterial({color:0x1a2a1a,roughness:.05,metalness:.2,clearcoat:1}));gl.position.copy(l.position).add(V(0,0,.01));g.add(gl)}}
  if(v==='porcelaine'){g.add(glowLine([HC.clone().add(V(.19,-.05,.585)),HC.clone().add(V(.2,-.2,.57)),HC.clone().add(V(.17,-.35,.52))],0x4a0a0a,.008))}
  if(v==='grille'){for(let i=0;i<7;i++){const x=-.24+i*.08;g.add(tube([HC.clone().add(V(x,.2,.56)),HC.clone().add(V(x*1.05,-.05,.62)),HC.clone().add(V(x*.9,-.32,.52))],.014,.014,m.plate,12,6))}for(const y of[.2,-.06,-.3])g.add(ringY(HC.y+y,.55,.016,m.plate,1,0,HC.z).translateZ(0))}
  g.add(ringY(HC.y+.05,.57,.02,m.leather,1,0,HC.z));
  if(ri>=2&&v!=='porcelaine'){for(const sx of[-1,1]){const rv=M(new THREE.SphereGeometry(.02,6,5),m.accent);rv.position.copy(HC).add(V(sx*.42,.05,.4));g.add(rv)}}
  if(ri>=4){for(const sx of[-1,1]){const e=M(new THREE.SphereGeometry(.025,8,6),GM(m.ri>=5?0xff2010:m.S.glow,1,2.6));e.position.copy(HC).add(V(sx*.19,.02,.56));g.add(e)}}
  if(ri>=5&&v!=='oni'){for(const sx of[-1,1])g.add(tube([HC.clone().add(V(sx*.3,.35,.4)),HC.clone().add(V(sx*.5,.7,.3)),HC.clone().add(V(sx*.4,1.0,.05))],.06,.005,BONE(),14,8))}
 },
 diademe(P,m){const g=P.head;const ri=m.ri;const v=['gemme','ailes','feuilles','cornes','chaines','lune'][Math.floor(rnd()*6)];const y=1.98;
  const c=M(new THREE.TorusGeometry(.535,.018,8,64),m.accent);c.rotation.x=Math.PI/2-.12;c.position.set(0,y,HC.z-.02);g.add(c);
  const F=V(0,y+.01,.55);const gm=M(new THREE.OctahedronGeometry(.055+ri*.006),m.gem);gm.scale.set(.8,1.3,.5);gm.position.copy(F).add(V(0,.02,.02));g.add(gm);const set=M(new THREE.TorusGeometry(.07,.014,6,20),m.accent);set.position.copy(F).add(V(0,.02,0));g.add(set);
  if(v==='ailes')for(const sx of[-1,1])for(let i=0;i<4;i++){const f=feather(.14+i*.03,.035,m.accent);f.position.copy(F).add(V(sx*.07,.02,-.02));f.rotation.set(0,sx*.4,-sx*(.6+i*.25));g.add(f)}
  if(v==='feuilles')for(let i=0;i<10;i++){const a=(i/9-.5)*1.6;const f=feather(.09,.035,new THREE.MeshStandardMaterial({color:0x5a8a3a,metalness:.5,roughness:.4}));f.position.set(Math.sin(a)*.54,y+.01,Math.cos(a)*.54+HC.z);f.rotation.set(0,a,-.3*Math.sign(a));g.add(f)}
  if(v==='cornes')for(const sx of[-1,1])g.add(tube([F.clone().add(V(sx*.08,.02,-.02)),F.clone().add(V(sx*.18,.12,-.06)),F.clone().add(V(sx*.2,.28,-.15))],.025,.003,m.accent,12,6));
  if(v==='chaines'){for(let k=0;k<5;k++){const a=(k/4-.5)*1.4;const p=V(Math.sin(a)*.54,y-.01,Math.cos(a)*.54+HC.z);for(let i=0;i<4;i++){const l=M(new THREE.TorusGeometry(.012,.004,4,8),m.accent);l.position.copy(p).add(V(0,-i*.025,.01));g.add(l)}const d=M(new THREE.OctahedronGeometry(.02),m.gem);d.position.copy(p).add(V(0,-.11,.01));g.add(d)}}
  if(v==='lune'){const s=new THREE.Shape();s.absarc(0,0,.11,-.4,Math.PI+.4,false);s.absarc(0,.035,.09,Math.PI+.3,-.3,true);const mo=plate(s,.015,m.accent,.004);mo.position.copy(F).add(V(0,.07,.0));g.add(mo)}
  if(v!=='chaines'){const dr=M(new THREE.OctahedronGeometry(.022),m.gem);dr.scale.y=1.6;dr.position.copy(F).add(V(0,-.12,.01));g.add(dr);g.add(tube([F.clone().add(V(0,-.04,.005)),F.clone().add(V(0,-.1,.01))],.004,.004,m.accent,4,4))}
  if(ri>=4){const h=M(new THREE.SphereGeometry(.03,8,6),GM(m.S.glow,1,2.6));h.position.copy(gm.position);g.add(h)}
  if(ri>=5){for(let i=0;i<5;i++){const a=(i/4-.5)*1.1;spikeOut(g,V(Math.sin(a)*.54,y+.02,Math.cos(a)*.54+HC.z),V(Math.sin(a)*.3,1,Math.cos(a)*.2),.16+(i===2?.08:0),.018,m.accent)}}
 }
};

// ---------- TORSE ----------
function pauldron(P,side,m,kind,size){const g=P[side==='l'?'uarmL':'uarmR'];const sx=side==='l'?1:-1;const c=V(sx*.33,1.17,0);const ri=m.ri;const s=size;
 const dome=M(new THREE.SphereGeometry(.2*s,24,14,0,Math.PI*2,0,1.45),m.plate);dome.position.copy(c);dome.rotation.z=-sx*.55;dome.scale.set(1.05,.8,1.12);g.add(dome);
 if(kind!=='round'){for(let i=1;i<=(kind==='layered'?3:2);i++){const l=M(new THREE.SphereGeometry(.2*s+.012*i,24,6,0,Math.PI*2,1.2+i*.08,.14),m.plate);l.position.copy(c).add(V(sx*.04*i,-.05*i,0));l.rotation.z=-sx*.55;l.scale.set(1.05,.8,1.12);g.add(l)}}
 if(kind==='gothic'){const w=plate([[-.16,0],[-.12,.24],[0,.3],[.12,.24],[.16,0]],.025,m.plate,.006);w.position.copy(c).add(V(-sx*.12,.08,0));w.rotation.y=Math.PI/2;w.rotation.x=0;g.add(w)}
 if(kind==='fur'){const f=M(new THREE.SphereGeometry(.17*s,14,10),m.fur);f.position.copy(c).add(V(-sx*.08,.05,0));f.scale.set(1.3,.7,1.3);g.add(f)}
 if(kind==='skull'||ri>=5&&rnd()<.5){const sk=skull(m,.09*s);sk.position.copy(c).add(V(sx*.1,.06,.12));sk.rotation.y=sx*.6;g.add(sk)}
 if(ri>=1)rivetsOn(g,[0,1,2,3,4].map(i=>c.clone().add(V(sx*(.05+i*.035),.12-i*.035,.16))),m.accent);
 if(ri>=2){const tr=M(new THREE.TorusGeometry(.2*s,.016,6,30,Math.PI),m.accent);tr.position.copy(c).add(V(sx*.03,-.02,0));tr.rotation.set(0,Math.PI/2,-sx*.55+Math.PI/2*sx*0);g.add(tr)}
 if(kind==='spiked'||ri>=5){const n=ri>=5?4:3;for(let i=0;i<n;i++){const a=(i/(n-1)-.5)*1.6;const dir=V(sx*.7,.8,Math.sin(a)*.6);spikeOut(g,c.clone().add(V(sx*.05,.1,Math.sin(a)*.12)),dir,.16+ri*.02,.032,m.plate)}}
 if(ri>=4){g.add(glowLine([c.clone().add(V(-sx*.05,.13,-.12)),c.clone().add(V(sx*.05,.16,0)),c.clone().add(V(-sx*.05,.13,.12))],m.S.glow,.005))}
}
function bracer(P,side,m,mat,ri){const g=P[side==='l'?'larmL':'larmR'];const a=ARM[side];const sx=side==='l'?1:-1;g.add(cyl(a.el.clone().add(V(sx*.04,0,0)),a.wr.clone().add(V(-sx*.02,0,0)),.095,.085,mat,16));if(ri>=2){g.add(cyl(a.wr.clone().add(V(-sx*.05,0,0)),a.wr.clone().add(V(-sx*.02,0,0)),.1,.1,m.accent,16))}
 if(ri>=1){const cop=M(new THREE.SphereGeometry(.08,12,10),m.plate);cop.position.copy(a.el).add(V(0,0,-.05));g.add(cop)}if(ri>=5){spikeOut(g,a.el.clone().add(V(0,0,-.1)),V(0,0,-1),.14,.025,m.plate)}}
function belt(g,m,y=.46,r=.445){g.add(ringY(y,r,.035,m.leather,1,0,0));const b=M(new THREE.BoxGeometry(.1,.08,.03),m.accent);b.position.set(0,y,r+.02);g.add(b)}
const TORSE={
 cuirasse(P,m){const ri=m.ri;const g=P.chest;const v=['lisse','arete','muscle','gothique','ecailles'][Math.floor(rnd()*5)];const mat=v==='ecailles'?(()=>{const t=m.plate.clone();t.bumpMap=scaleTex();t.bumpScale=1.5;return t})():m.plate;
  g.add(lathe(off(TORSO,.045,.5),mat));
  if(v==='arete'||v==='gothique'){g.add(tube([V(0,.56,.49),V(0,.85,.5),V(0,1.12,.45),V(0,1.24,.36)],.018,.012,m.plate,20,6))}
  if(v==='gothique'){for(let k=-3;k<=3;k++){if(!k)continue;const a=k*.16;g.add(tube([V(Math.sin(a)*.48,.56,Math.cos(a)*.48),V(Math.sin(a*1.6)*.47,.9,Math.cos(a*1.6)*.47),V(Math.sin(a*2.2)*.42,1.15,Math.cos(a*2.2)*.42)],.01,.008,m.plate,16,5))}}
  if(v==='muscle'){for(const sx of[-1,1]){const p=M(new THREE.SphereGeometry(.17,16,12),m.plate);p.scale.set(1,.65,.4);p.position.set(sx*.15,1.0,.4);g.add(p)}for(let i=0;i<3;i++)for(const sx of[-1,1]){const a=M(new THREE.SphereGeometry(.07,10,8),m.plate);a.scale.set(1,.7,.4);a.position.set(sx*.07,.82-i*.1,.47);g.add(a)}}
  g.add(lathe([[.24,1.24],[.3,1.28],[.31,1.34],[.27,1.37]],m.plate));
  const hip=P.hips;for(let i=0;i<(ri>=2?3:2);i++)hip.add(lathe([[.48+i*.02,.5-i*.07],[.5+i*.025,.43-i*.07]],m.plate));
  const pk=['round','layered','spiked','gothic','skull','fur'][Math.floor(rnd()*6)];const ps=1+ri*.06+(pk==='layered'?.1:0);pauldron(P,'l',m,pk,ps);pauldron(P,'r',m,pk,ps);
  bracer(P,'l',m,m.plate,ri);bracer(P,'r',m,m.plate,ri);
  if(ri>=1)rivetsOn(g,onEllipse(.56,.475,.475,14),m.accent);if(ri>=2){g.add(ringY(1.13,.43,.016,m.accent));g.add(ringY(.56,.475,.018,m.accent))}if(ri>=3)belt(hip,m,.5,.49);
  if(ri>=4){g.add(glowLine([V(-.2,1.08,.43),V(0,.98,.48),V(.2,1.08,.43)],m.S.glow));g.add(glowLine([V(0,.95,.49),V(0,.62,.5)],m.S.glow))}
  if(ri>=5){const sk=skull(m,.08);sk.position.set(0,1.02,.5);g.add(sk);for(let i=0;i<4;i++){const a=(i-1.5)*.35;spikeOut(g,V(Math.sin(a)*.44,1.2,Math.cos(a)*.3-.25),V(Math.sin(a)*.3,.6,-1),.2,.03,m.plate)}}
  if(rnd()<.35&&ri>=2){const cp=lathe([[.3,1.25],[.46,1.05],[.5,.55],[.55,.1]],m.cloth,Math.PI-.9,1.8);hip.add(cp)}
 },
 maille(P,m){const ri=m.ri;const g=P.chest;const hip=P.hips;g.add(lathe(off(TORSO,.03,.5),m.mail));const sk=[[.45,.55],[.49,.42],[.52,.26]];const sk2=M(new THREE.LatheGeometry(sk.map(([r,y])=>new THREE.Vector2(r,y)),40),m.mail);sk2.material=m.mail.clone();sk2.material.side=THREE.DoubleSide;hip.add(sk2);
  for(const s of['l','r']){const a=ARM[s];const sx=s==='l'?1:-1;P[s==='l'?'uarmL':'uarmR'].add(cyl(a.sh.clone().add(V(-sx*.03,0,0)),a.el.clone().add(V(-sx*.04,0,0)),.14,.12,m.mail,16,true))}
  g.add(lathe([[.24,1.24],[.3,1.28],[.32,1.36]],m.mail));belt(hip,m,.5,.47);
  const v=Math.floor(rnd()*3);if(v===0||ri>=3){const tb=plate([[-.2,0],[.2,0],[.22,-.55],[0,-.68],[-.22,-.55]],.01,m.cloth,.004);tb.position.set(0,1.2,.48);g.add(tb);const tbb=tb.clone();tbb.position.z=-.48;g.add(tbb);
   if(ri>=2){const em=M(new THREE.CircleGeometry(.08,ri>=4?6:24),m.accent);em.position.set(0,.95,.495);g.add(em)}if(ri>=4){const sg=M(new THREE.PlaneGeometry(.12,.12),GM(m.S.glow,.9,2));sg.material.map=runeTex(5);sg.position.set(0,.95,.5);g.add(sg)}}
  if(v===1){for(const s of['l','r'])pauldron(P,s,m,'round',.9)}
  if(ri>=2){g.add(ringY(1.13,.43,.015,m.accent))}
  if(ri>=5){for(const s of['l','r'])pauldron(P,s,m,'spiked',1.1)}
  bracer(P,'l',m,m.leather,Math.min(ri,1));bracer(P,'r',m,m.leather,Math.min(ri,1));
 },
 brigandine(P,m){const ri=m.ri;const g=P.chest;const hip=P.hips;const base=rnd()<.5?m.leather:m.cloth;g.add(lathe(off(TORSO,.04,.46),base));
  const rv=new THREE.InstancedMesh(new THREE.SphereGeometry(.013,6,4),m.accent,400);let k=0;const dm=new THREE.Object3D();for(let y=.52;y<1.17;y+=.055)for(let a=-3.0;a<3.0;a+=.14){if(Math.abs(a)<.06&&rnd()<.0)continue;const r=torsoR(y)+.045;dm.position.set(Math.sin(a)*r,y,Math.cos(a)*r);dm.updateMatrix();if(k<400)rv.setMatrixAt(k++,dm.matrix)}rv.count=k;g.add(rv);
  if(rnd()<.5){for(let i=-2;i<=2;i++){const a=i*.28;const s=cyl(V(Math.sin(a)*.49,.55,Math.cos(a)*.49),V(Math.sin(a)*.43,1.1,Math.cos(a)*.43),.012,.012,m.plate,6);s.scale.set(4,1,1);g.add(s)}}
  g.add(lathe([[.25,1.22],[.31,1.3],[.33,1.4]],base));belt(hip,m,.5,.47);for(const s of['l','r'])pauldron(P,s,m,ri>=5?'spiked':'round',.8);
  if(ri>=2){g.add(ringY(.5,.465,.016,m.accent));g.add(ringY(1.16,.42,.016,m.accent))}
  if(ri>=3){g.add(cyl(V(-.35,1.1,.32),V(.3,.55,.42),.025,.025,m.leather,6));const pouch=M(new THREE.BoxGeometry(.1,.1,.06),m.leather);pouch.position.set(.3,.42,.43);hip.add(pouch)}
  if(ri>=4)g.add(glowLine(onEllipse(.85,.495,.495,20,-.6,.6),m.S.glow));if(ri>=5){const ch=chainDangle(m,.3,7);ch.position.set(-.3,.48,.42);hip.add(ch);const sk=skull(m,.06);sk.position.set(.15,.44,.48);hip.add(sk)}
  bracer(P,'l',m,m.leather,ri);bracer(P,'r',m,m.leather,ri);
 },
 robe(P,m){const ri=m.ri;const g=P.chest;const hip=P.hips;g.add(lathe(off(TORSO,.03,.48),m.cloth));
  const len=R(.02,.12);const sk=M(new THREE.LatheGeometry([[.45,.55],[.5,.4],[.6,.2],[.68,len]].map(([r,y])=>new THREE.Vector2(r,y)),48),m.cloth);hip.add(sk);
  if(rnd()<.5){const sp=M(new THREE.PlaneGeometry(.2,.5),new THREE.MeshStandardMaterial({color:new THREE.Color(m.cloth.color).multiplyScalar(.5),side:THREE.DoubleSide}));sp.position.set(0,.3,.6);sp.rotation.x=-.25;hip.add(sp)}
  for(const s of['l','r']){const a=ARM[s];const sx=s==='l'?1:-1;P[s==='l'?'uarmL':'uarmR'].add(cyl(a.sh.clone().add(V(-sx*.03,0,0)),a.el,.13,.15,m.cloth,16,true));const sl=cyl(a.el,a.wr.clone().add(V(-sx*.02,0,0)),.15,.24,m.cloth,20,true);sl.material=m.cloth;P[s==='l'?'larmL':'larmR'].add(sl);if(ri>=2)P[s==='l'?'larmL':'larmR'].add(cyl(a.wr.clone().add(V(-sx*.03,0,0)),a.wr.clone().add(V(-sx*.01,0,0)),.245,.245,m.accent,20,true))}
  const col=lathe([[.28,1.22],[.36,1.34],[.42,1.5]],m.cloth,Math.PI-1.3,2.6);g.add(col);
  hip.add(ringY(.52,.47,.04,new THREE.MeshStandardMaterial({color:new THREE.Color(m.cloth.color).offsetHSL(.5,0,0),roughness:.9})));if(rnd()<.6){const t=M(new THREE.BoxGeometry(.08,.35,.01),m.cloth);t.position.set(.2,.32,.5);hip.add(t)}
  if(ri>=1)hip.add(ringY(len+.03,.68,.018,m.accent));if(ri>=2){g.add(tube([V(-.16,1.3,.3),V(-.1,.9,.45),V(-.06,.55,.47)],.016,.016,m.accent,16,5));g.add(tube([V(.16,1.3,.3),V(.1,.9,.45),V(.06,.55,.47)],.016,.016,m.accent,16,5))}
  if(ri>=3){const mn=lathe([[.3,1.3],[.46,1.18],[.56,1.0]],m.cloth,0,Math.PI*2);mn.material=new THREE.MeshStandardMaterial({color:new THREE.Color(m.cloth.color).multiplyScalar(.6),roughness:.9,side:THREE.DoubleSide});g.add(mn)}
  if(ri>=4){for(let k=0;k<2;k++){const st=M(new THREE.PlaneGeometry(.06,.42),GM(m.S.glow,.9,2));st.material.map=runeTex(9+k);st.position.set(k?.1:-.1,.3,.6);st.rotation.x=-.25;hip.add(st)}}
  if(ri>=5){for(const s of['l','r'])pauldron(P,s,m,'spiked',.85)}
 },
 manteau(P,m){const ri=m.ri;const g=P.chest;const hip=P.hips;const mat=rnd()<.5?m.leather:m.cloth;g.add(lathe(off(TORSO,.04,.48),mat));
  const tails=M(new THREE.LatheGeometry([[.46,.55],[.52,.4],[.6,.2],[.66,.06]].map(([r,y])=>new THREE.Vector2(r,y)),40,.45,Math.PI*2-.9),mat);tails.material=mat.clone();tails.material.side=THREE.DoubleSide;hip.add(tails);
  if(rnd()<.5){const pa=tails.geometry.attributes.position;for(let i=0;i<pa.count;i++){if(pa.getY(i)<.1)pa.setY(i,pa.getY(i)+Math.random()*.08)}tails.geometry.computeVertexNormals()}
  const v=Math.floor(rnd()*3);if(v===0){g.add(lathe([[.3,1.22],[.42,1.36],[.5,1.55]],mat,Math.PI-1.4,2.8))}else if(v===1){g.add(ringY(1.25,.36,.09,m.fur))}else{const cp=lathe([[.3,1.3],[.5,1.15],[.64,.92]],m.cloth,0,Math.PI*2);g.add(cp)}
  for(let i=0;i<4;i++){const b=M(new THREE.SphereGeometry(.018,8,6),m.accent);b.position.set(.06,.6+i*.15,torsoR(.6+i*.15)+.05);g.add(b)}
  for(const s of['l','r']){const a=ARM[s];const sx=s==='l'?1:-1;P[s==='l'?'uarmL':'uarmR'].add(cyl(a.sh.clone().add(V(-sx*.03,0,0)),a.el,.13,.12,mat,16,true));P[s==='l'?'larmL':'larmR'].add(cyl(a.el,a.wr.clone().add(V(-sx*.04,0,0)),.12,.11,mat,16,true));const cf=cyl(a.wr.clone().add(V(-sx*.09,0,0)),a.wr.clone().add(V(-sx*.03,0,0)),.12,.13,mat,16);P[s==='l'?'larmL':'larmR'].add(cf)}
  g.add(cyl(V(-.38,1.12,.3),V(.36,.55,.43),.02,.02,m.leather,6));g.add(cyl(V(.38,1.12,.3),V(-.36,.55,.43),.02,.02,m.leather,6));belt(hip,m,.52,.48);
  if(ri>=2){hip.add(ringY(.07,.66,.014,m.accent))}if(ri>=3)for(const s of['l','r'])pauldron(P,s,m,'layered',.85);
  if(ri>=4){g.add(glowLine([V(-.1,1.2,.38),V(-.15,.9,.47),V(-.1,.6,.48)],m.S.glow))}if(ri>=5){const ch=chainDangle(m,.4,8);ch.position.set(.3,.5,.45);hip.add(ch)}
 },
 gilet(P,m){const ri=m.ri;const g=P.chest;const hip=P.hips;const gap=.35+rnd()*.3;const vest=M(new THREE.LatheGeometry(off(TORSO,.045,.48).map(([r,y])=>new THREE.Vector2(r,y)),40,gap/2,Math.PI*2-gap),m.leather);vest.material=m.leather.clone();vest.material.side=THREE.DoubleSide;g.add(vest);P._vest=vest.material;
  const shirt=lathe(off(TORSO,.02,.5),m.cloth);g.add(shirt);
  for(let i=0;i<4;i++){const y=.6+i*.15;for(const sx of[-1,1]){const r=torsoR(y)+.05;const p=V(sx*Math.sin(gap/2)*r,y,Math.cos(gap/2)*r);const h=M(new THREE.TorusGeometry(.015,.005,4,8),m.accent);h.position.copy(p);g.add(h)}g.add(cyl(V(-Math.sin(gap/2)*.47,y,Math.cos(gap/2)*.47),V(Math.sin(gap/2)*.47,y+.05,Math.cos(gap/2)*.47),.006,.006,m.leather,4))}
  belt(hip,m,.5,.465);const np=1+Math.floor(rnd()*3);for(let i=0;i<np;i++){const a=.8+i*.5;const b=M(new THREE.BoxGeometry(.1,.11,.07),m.leather);b.position.set(Math.sin(a)*.48,.44,Math.cos(a)*.48);b.rotation.y=a;hip.add(b)}
  if(rnd()<.5||ri>=3)g.add(ringY(1.24,.33,.08,m.fur));
  if(ri>=1)for(const s of['l','r']){const a=ARM[s];const sx=s==='l'?1:-1;const sp=M(new THREE.SphereGeometry(.16,16,10,0,Math.PI*2,0,1.2),m.leather);sp.position.copy(a.sh).add(V(sx*.05,.05,0));sp.rotation.z=-sx*.5;P[s==='l'?'uarmL':'uarmR'].add(sp)}
  bracer(P,'l',m,m.leather,ri);bracer(P,'r',m,m.leather,ri);
  if(ri>=2){g.add(cyl(V(-.4,1.15,0),V(.35,.55,.4),.022,.022,m.leather,6));for(let i=0;i<4;i++){const kn=M(new THREE.CylinderGeometry(.012,.012,.1,6),m.plate);kn.position.set(-.3+i*.17,1.06-i*.13,.36+i*.02);kn.rotation.z=.9;g.add(kn)}}
  if(ri>=4)g.add(glowLine([V(-.25,1.0,.4),V(-.3,.8,.43),V(-.28,.6,.44)],m.S.glow));if(ri>=5)for(const s of['l','r'])pauldron(P,s,m,'skull',.8);
 }
};

// ---------- JAMBES ----------
function legPart(P,s,which){return P[(which==='u'?'uleg':which==='l'?'lleg':'foot')+(s==='l'?'L':'R')]}
function boot(P,s,m,mat,h=.3,cuff=false){const L=LEG[s];const f=legPart(P,s,'f');const sh=M(new THREE.BoxGeometry(.2,.13,.3),mat);sh.position.set(L.an.x,.065,.06);f.add(sh);const toe=M(new THREE.SphereGeometry(.1,12,8,0,Math.PI*2,0,Math.PI/2),mat);toe.scale.set(1,.7,1.1);toe.position.set(L.an.x,.06,.2);f.add(toe);
 legPart(P,s,'l').add(cyl(V(L.an.x,.1,-.01),V(L.an.x,Math.min(h,.3),0),.115,.12,mat,16));if(cuff){legPart(P,s,'l').add(cyl(V(L.an.x,h-.02,0),V(L.an.x,h+.04,0),.14,.15,mat,16))}
 const so=M(new THREE.BoxGeometry(.21,.025,.32),new THREE.MeshStandardMaterial({color:0x14100c,roughness:.9}));so.position.set(L.an.x,.012,.06);f.add(so)}
function knee(P,s,m,ri){const L=LEG[s];const k=M(new THREE.SphereGeometry(.09,14,10),m.plate);k.position.copy(L.kn).add(V(0,0,.1));k.scale.z=.7;legPart(P,s,'l').add(k);if(ri>=2){const w=M(new THREE.SphereGeometry(.1,14,8,0,Math.PI,0,Math.PI),m.plate);w.position.copy(L.kn).add(V(0,0,.08));w.scale.set(1,.7,.5);legPart(P,s,'l').add(w)}if(ri>=5)spikeOut(legPart(P,s,'l'),L.kn.clone().add(V(0,0,.15)),V(0,.3,1),.15,.025,m.plate)}
const JAMBES={
 jambieres(P,m){const ri=m.ri;for(const s of['l','r']){const L=LEG[s];legPart(P,s,'u').add(cyl(L.kn.clone().add(V(0,.03,0)),L.hip.clone().add(V(0,-.02,0)),.15,.17,m.plate,18));legPart(P,s,'l').add(cyl(L.an.clone().add(V(0,.0,.02)),L.kn.clone().add(V(0,-.02,0)),.135,.15,m.plate,18));knee(P,s,m,Math.max(ri,2));
   const f=legPart(P,s,'f');for(let i=0;i<4;i++){const l=M(new THREE.BoxGeometry(.2,.1-i*.012,.09),m.plate);l.position.set(L.an.x,.06,-.05+i*.08);f.add(l)}const tp=M(new THREE.ConeGeometry(.08,.16,4),m.plate);tp.rotation.x=Math.PI/2;tp.rotation.y=Math.PI/4;tp.position.set(L.an.x,.05,.3);f.add(tp);
   if(ri>=1)rivetsOn(legPart(P,s,'u'),[V(L.hip.x+.0,.46,.145),V(L.hip.x,.38,.145)],m.accent);if(ri>=2){legPart(P,s,'l').add(cyl(L.kn.clone().add(V(0,-.05,0)),L.kn.clone().add(V(0,-.03,0)),.13,.13,m.accent,18))}
   if(ri>=4)legPart(P,s,'l').add(glowLine([L.an.clone().add(V(0,.04,.125)),L.kn.clone().add(V(0,-.06,.13))],m.S.glow,.005));if(ri>=5)spikeOut(legPart(P,s,'l'),L.an.clone().add(V(Math.sign(L.hip.x)*.12,.08,0)),V(Math.sign(L.hip.x),.2,0),.12,.02,m.plate)}
  const h=P.hips;for(let i=0;i<2;i++)h.add(lathe([[.46+i*.02,.53-i*.06],[.48+i*.025,.47-i*.06]],m.plate));belt(h,m,.53,.465)},
 greves(P,m){const ri=m.ri;for(const s of['l','r']){const L=LEG[s];legPart(P,s,'u').add(cyl(L.kn,L.hip,.13,.14,m.cloth,16));legPart(P,s,'l').add(cyl(L.an.clone().add(V(0,.04,.03)),L.kn.clone().add(V(0,-.02,.02)),.12,.13,m.plate,18,true));knee(P,s,m,ri);boot(P,s,m,m.leather,.16);
   if(ri>=2)for(const y of[.18,.26])legPart(P,s,'l').add(ringY(y,.13,.012,m.accent,1,L.an.x,.02));if(rnd()<.5){const fin=plate([[0,0],[.0,.14],[.06,.04]],.01,m.plate,.003);fin.position.set(L.an.x+Math.sign(L.hip.x)*.12,.16,0);fin.rotation.y=Math.PI/2;legPart(P,s,'l').add(fin)}
   if(ri>=4)legPart(P,s,'l').add(glowLine([L.an.clone().add(V(0,.06,.14)),L.kn.clone().add(V(0,-.05,.15))],m.S.glow,.005))}belt(P.hips,m,.5,.46)},
 pantalon(P,m){const ri=m.ri;for(const s of['l','r']){const L=LEG[s];legPart(P,s,'u').add(cyl(L.kn,L.hip.clone().add(V(0,.02,0)),.14,.155,m.leather,16));legPart(P,s,'l').add(cyl(L.an.clone().add(V(0,.06,0)),L.kn,.13,.14,m.leather,16));
   const kp=M(new THREE.SphereGeometry(.08,12,10),m.leather);kp.position.copy(L.kn).add(V(0,0,.1));kp.scale.z=.6;legPart(P,s,'l').add(kp);boot(P,s,m,m.leather,.2,true);
   legPart(P,s,'u').add(tube([L.hip.clone().add(V(Math.sign(L.hip.x)*.155,0,0)),L.kn.clone().add(V(Math.sign(L.hip.x)*.14,0,0))],.006,.006,m.accent,6,4));if(ri>=2){legPart(P,s,'u').add(ringY(.4,.16,.012,m.leather,1,L.hip.x,0));const pk=M(new THREE.BoxGeometry(.05,.09,.08),m.leather);pk.position.set(L.hip.x+Math.sign(L.hip.x)*.16,.42,.02);legPart(P,s,'u').add(pk)}
   if(ri>=4)legPart(P,s,'u').add(glowLine([L.hip.clone().add(V(0,-.02,.155)),L.kn.clone().add(V(0,.04,.145))],m.S.glow,.004));if(ri>=5){for(let i=0;i<3;i++)spikeOut(legPart(P,s,'l'),L.kn.clone().add(V(0,-.03-i*.04,.13)),V(0,0,1),.07,.015,m.plate)}}
  belt(P.hips,m,.52,.47);if(ri>=3){const bk=M(new THREE.TorusGeometry(.05,.015,6,16),m.accent);bk.position.set(0,.52,.5);P.hips.add(bk)}},
 chausses(P,m){const ri=m.ri;for(const s of['l','r']){const L=LEG[s];legPart(P,s,'u').add(cyl(L.kn,L.hip.clone().add(V(0,.02,0)),.135,.145,m.mail,16));legPart(P,s,'l').add(cyl(L.an.clone().add(V(0,.02,0)),L.kn,.12,.13,m.mail,16));knee(P,s,m,ri);boot(P,s,m,ri>=3?m.plate:m.leather,.13);
   if(ri>=2)legPart(P,s,'u').add(ringY(.46,.145,.014,m.leather,1,L.hip.x,0));if(ri>=4)legPart(P,s,'l').add(glowLine([L.an.clone().add(V(0,.05,.13)),L.kn.clone().add(V(0,-.04,.14))],m.S.glow,.004))}
  const sk=M(new THREE.LatheGeometry([[.45,.55],[.47,.45],[.49,.38]].map(([r,y])=>new THREE.Vector2(r,y)),40),m.mail);sk.material=m.mail.clone();sk.material.side=THREE.DoubleSide;P.hips.add(sk);belt(P.hips,m,.53,.465)},
 bottes(P,m){const ri=m.ri;const bm=rnd()<.5?m.leather:m.plate;for(const s of['l','r']){const L=LEG[s];legPart(P,s,'u').add(cyl(L.kn,L.hip,.125,.135,m.cloth,16));boot(P,s,m,bm,.3,true);const cuff=M(new THREE.CylinderGeometry(.17,.13,.09,16,1,true),bm);cuff.material=bm.clone();cuff.material.side=THREE.DoubleSide;cuff.position.set(L.an.x,.33,.0);legPart(P,s,'l').add(cuff);
   if(ri>=2){for(const y of[.12,.22])legPart(P,s,'l').add(ringY(y,.125,.012,m.accent,1,L.an.x,0))}if(ri>=5)spikeOut(legPart(P,s,'l'),V(L.an.x,.25,.13),V(0,.2,1),.12,.02,m.plate)}
  const h=P.hips;belt(h,m,.53,.465);const nT=2+Math.floor(rnd()*2);for(const sx of[-1,1])for(let i=0;i<nT;i++){const t=M(new THREE.BoxGeometry(.2,.09,.025),m.plate);t.position.set(sx*.2,.47-i*.075,.47+i*.008);t.rotation.set(-.15,sx*.35,0);h.add(t);if(ri>=1){const r2=M(new THREE.SphereGeometry(.011,6,5),m.accent);r2.position.copy(t.position).add(V(sx*.07,0,.015));h.add(r2)}}
  if(ri>=4)h.add(glowLine([V(-.28,.42,.5),V(-.12,.42,.52)],m.S.glow,.004))},
 jupe(P,m){const ri=m.ri;const h=P.hips;const n=14;const len=R(.25,.38);const mats=[m.plate,rnd()<.5?m.leather:m.cloth];for(let i=0;i<n;i++){const a=i/n*Math.PI*2;const mat=mats[i%2&&rnd()<.6?1:0];const p=M(new THREE.BoxGeometry(.2,len,.025),mat);p.position.set(Math.sin(a)*.5,.52-len/2,Math.cos(a)*.5);p.rotation.y=a;p.rotation.x=0;const piv=new THREE.Group();piv.add(p);p.position.set(0,-len/2,.0);piv.position.set(Math.sin(a)*.47,.52,Math.cos(a)*.47);piv.rotation.set(0,a,0);piv.rotateX(.22);h.add(piv);if(ri>=1){const rv=M(new THREE.SphereGeometry(.012,6,5),m.accent);rv.position.set(0,-.05,.015);piv.add(rv)}if(ri>=2){const tp=M(new THREE.BoxGeometry(.2,.02,.03),m.accent);tp.position.set(0,-len+.01,0);piv.add(tp)}}
  belt(h,m,.53,.475);if(ri>=3){const fr=plate([[-.12,0],[.12,0],[.1,-.36],[0,-.42],[-.1,-.36]],.012,m.cloth,.003);fr.position.set(0,.5,.55);fr.rotation.x=.2;h.add(fr)}
  for(const s of['l','r']){boot(P,s,m,m.leather,.22,true);knee(P,s,m,ri)}if(ri>=4)h.add(glowLine(onEllipse(.5,.51,.51,30,-1,1),m.S.glow,.005));if(ri>=5){const sk=skull(m,.07);sk.position.set(0,.5,.56);h.add(sk)}}
};

// ---------- UNIQUES : signatures ----------
const UNIQ={
 heaume(P,m){const g=P.head;const v=M(new THREE.CircleGeometry(.26,32),new THREE.MeshBasicMaterial({color:0x000000}));v.scale.y=1.3;v.position.copy(HC).add(V(0,-.05,.63));g.add(v);for(const sx of[-1,1]){const e=M(new THREE.SphereGeometry(.018,8,6),GM(0xc8b8ff,1,3));e.position.copy(HC).add(V(sx*.09,.02,.64));g.add(e)}
  const cr=new THREE.Group();cr.position.copy(HC).add(V(0,.75,0));g.add(cr);for(let i=0;i<9;i++){const a=i/9*6.283;const p=plate([[-.04,0],[0,.18+(i%2)*.1],[.04,0]],.012,GM(0x9a7aff,.7,1.6),.003);p.position.set(Math.sin(a)*.32,0,Math.cos(a)*.32);p.rotation.y=a;cr.add(p)}P.anim.push(t=>{cr.rotation.y=t*.3;cr.position.y=HC.y+.75+Math.sin(t)*.04})},
 cornes(P,m){const g=P.head;const st=new THREE.MeshStandardMaterial({color:0x4a3c30,roughness:.9,emissiveMap:crackTex(3),emissive:0xff7a20,emissiveIntensity:1.2});for(const sx of[-1,1]){const pts=[];for(let i=0;i<=20;i++){const u=i/20;pts.push(HC.clone().add(V(sx*(.5+u*.7),.3+Math.sin(u*2.6)*.45,.1-u*.1+Math.sin(u*3)*.2)))}g.add(tube(pts,.16,.02,st,60,12));for(let i=0;i<4;i++){const r2=M(new THREE.TorusGeometry(.13-i*.02,.02,6,16),m.accent);r2.position.copy(pts[3+i*3]);r2.lookAt(pts[4+i*3]);g.add(r2)}}},
 capuche(P,m){const g=P.head;const sc=[];for(const sx of[-1,1]){const ln=[];for(let i=0;i<16;i++)ln.push(V(0,0,0));const o=tube(ln.map((_,i)=>V(sx*.2,1.25-i*.02,-.4-i*.08)),.08,.04,m.cloth,40,6);g.add(o);sc.push({o,sx})}
  P.anim.push(t=>{sc.forEach(({o,sx})=>{const pts=[];for(let i=0;i<16;i++){const u=i/15;pts.push(V(sx*.2+Math.sin(t*2+u*4)*.12*u,1.25-u*.35+Math.sin(t*3+u*5)*.06*u,-.4-u*1.1))}o.geometry.dispose();o.geometry=taperTube(pts,.08,.03,40,6)})});
  for(let i=0;i<5;i++){const f=feather(.22,.05,new THREE.MeshStandardMaterial({color:0xe8f4f0,side:THREE.DoubleSide}));f.position.copy(HC).add(V(.45,.3-i*.04,-.2));f.rotation.set(0,0,-.6-i*.2);g.add(f)}},
 couronne(P,m){const g=P.head;const suns=[];for(let i=0;i<7;i++){const s=M(new THREE.SphereGeometry(.06,16,12),EMI(0xffd060,3));const h=M(new THREE.SphereGeometry(.1,12,10),GM(0xffe8a0,.35,2));s.add(h);g.add(s);suns.push(s)}P.anim.push(t=>{suns.forEach((s,i)=>{const a=t*.6+i/7*6.283;s.position.set(Math.sin(a)*.62,2.32+Math.sin(t*2+i)*.05,Math.cos(a)*.62)})})},
 masque(P,m){const g=P.head;const faces=[];const cols=[0x8a0e10,0xece6dc,0x101012,0xcbbf9e];cols.forEach((c,i)=>{const f=M(new THREE.SphereGeometry(.605,30,16,Math.PI/2-1.05+Math.PI,2.1,.7,1.25),new THREE.MeshPhysicalMaterial({color:c,roughness:.3,clearcoat:1,transparent:true}));f.rotation.y=Math.PI;f.position.copy(HC);g.add(f);faces.push(f)});
  P.anim.push(t=>{const k=Math.floor(t*.8)%faces.length;const fr=(t*.8)%1;faces.forEach((f,i)=>{f.visible=i===k;f.material.opacity=fr<.1?fr/.1:fr>.9?(1-fr)/.1:1;f.scale.setScalar(1+(fr>.9?(fr-.9)*.3:0))})})},
 diademe(P,m){const g=P.head;const ice=new THREE.MeshPhysicalMaterial({color:0xcff0ff,roughness:.05,transparent:true,opacity:.85,emissive:0x2a7ab0,emissiveIntensity:.6,clearcoat:1});const s=new THREE.Shape();s.absarc(0,0,.2,-.5,Math.PI+.5,false);s.absarc(0,.07,.16,Math.PI+.35,-.35,true);const mo=plate(s,.03,ice,.01);mo.position.set(0,2.12,.56);g.add(mo);for(let i=0;i<12;i++){const a=(i/11-.5)*2.4;const ic=M(new THREE.ConeGeometry(.018,.08+Math.random()*.1,5),ice);ic.rotation.x=Math.PI;ic.position.set(Math.sin(a)*.54,1.92,Math.cos(a)*.54+HC.z);g.add(ic)}},
 cuirasse(P,m){for(const s of['l','r']){const sx=s==='l'?1:-1;const g=P[s==='l'?'uarmL':'uarmR'];const c=V(sx*.42,1.28,.05);const hd=new THREE.Group();hd.position.copy(c);g.add(hd);const sn=M(new THREE.ConeGeometry(.12,.38,8),m.plate);sn.rotation.x=Math.PI/2;sn.position.z=.12;hd.add(sn);const jaw=M(new THREE.ConeGeometry(.08,.28,8),m.plate);jaw.rotation.x=Math.PI/2+.4;jaw.position.set(0,-.08,.08);hd.add(jaw);const fire=M(new THREE.SphereGeometry(.06,10,8),GM(0xff6a10,1,2.6));fire.position.set(0,-.04,.2);hd.add(fire);for(const k of[-1,1])hd.add(tube([V(k*.06,.06,-.05),V(k*.12,.15,-.2),V(k*.1,.25,-.35)],.035,.004,BONE(),12,6));P.anim.push(t=>{fire.scale.setScalar(.8+.3*Math.sin(t*8+sx))})}
  const g=P.chest;for(const sx of[-1,1]){for(let i=0;i<4;i++){const f=plate([[0,0],[.06,.35-i*.05],[-.04,.3-i*.05]],.015,m.plate,.004);f.position.set(sx*(.12+i*.07),1.1-i*.05,-.46);f.rotation.set(-.3,0,-sx*(.3+i*.2));g.add(f)}}},
 maille(P,m){const chrome=new THREE.MeshPhysicalMaterial({color:0xdfe6ee,metalness:1,roughness:.08,map:mailTex(),clearcoat:1});P.chest.traverse(o=>{if(o.isMesh&&o.material===m.mail)o.material=chrome});P.hips.traverse(o=>{if(o.isMesh&&o.material&&o.material.map===mailTex())o.material=chrome});const dr=[];for(let i=0;i<8;i++){const d=M(new THREE.SphereGeometry(.025,10,8),chrome);P.hips.add(d);dr.push({d,a:i/8*6.283,ph:i*.3})}P.anim.push(t=>{dr.forEach(o=>{const f=(t*.4+o.ph)%1;o.d.position.set(Math.sin(o.a)*.53,.26-f*.25,Math.cos(o.a)*.53);o.d.scale.set(1,1+f*2,1)})})},
 brigandine(P,m){const g=P.chest;const blood=new THREE.MeshPhysicalMaterial({color:0x4a0408,roughness:.15,clearcoat:1,transparent:true,opacity:.9});const ov=lathe(off(TORSO,.05,.6,1.05),blood,-.8,1.6);g.add(ov);for(let i=0;i<5;i++){const h=tube([V(-.3+i*.15,.5,.5),V(-.3+i*.15,.38,.52),V(-.28+i*.15,.32,.48)],.012,.004,m.plate,10,5);P.hips.add(h)}
  const ax=new THREE.Shape();ax.moveTo(0,0);ax.quadraticCurveTo(.25,.05,.3,.25);ax.quadraticCurveTo(.15,.2,0,.12);const a=plate(ax,.02,m.plate,.005);a.position.set(.32,1.32,0);a.rotation.y=Math.PI/2;P.uarmL.add(a);const ch=chainDangle(m,.5,10);ch.position.set(-.2,.5,.45);P.hips.add(ch)},
 robe(P,m){const sm=new THREE.MeshStandardMaterial({map:starTex(),emissiveMap:starTex(),emissive:0xffffff,emissiveIntensity:.8,roughness:.8,side:THREE.DoubleSide});[P.chest,P.hips,P.uarmL,P.uarmR,P.larmL,P.larmR].forEach(g=>g.traverse(o=>{if(o.isMesh&&o.material===m.cloth)o.material=sm}));const rings=[];for(let k=0;k<3;k++){const r=M(new THREE.TorusGeometry(.75+k*.12,.008,6,64),GM(0xb88aff,.8,2));r.position.y=.6+k*.3;P.hips.add(r);rings.push(r)}P.anim.push(t=>{sm.map.offset.x=t*.01;rings.forEach((r,k)=>{r.rotation.x=Math.PI/2+Math.sin(t*.5+k)*.3;r.rotation.z=t*(.3+k*.1)})})},
 manteau(P,m){const lan=new THREE.Group();lan.position.set(.38,.42,.2);P.hips.add(lan);lan.add(M(new THREE.CylinderGeometry(.05,.06,.12,6,1,true),m.dark));const fl=M(new THREE.SphereGeometry(.045,10,8),GM(0x9affc8,1,2.8));lan.add(fl);const hk=tube([V(0,.06,0),V(0,.12,0),V(-.05,.14,0)],.008,.008,m.dark,6,4);lan.add(hk);P.anim.push(t=>{lan.rotation.z=Math.sin(t*1.5)*.15;fl.scale.setScalar(.8+.2*Math.sin(t*4))});
  P.hips.traverse(o=>{if(o.isMesh&&o.geometry.type==='LatheGeometry'&&o.material.side===THREE.DoubleSide){const pa=o.geometry.attributes.position;for(let i=0;i<pa.count;i++){if(pa.getY(i)<.25)pa.setY(i,pa.getY(i)+Math.random()*.15)}o.geometry.computeVertexNormals()}})},
 gilet(P,m){const bark=new THREE.MeshStandardMaterial({color:0x4a3220,roughness:1,map:grainTex(),bumpMap:crackTex(7),bumpScale:3});P.chest.traverse(o=>{if(o.isMesh&&o.material&&o.material.color&&o.material===P._vest)o.material=bark});const leaf=new THREE.MeshStandardMaterial({color:0x5a9a3a,side:THREE.DoubleSide,emissive:0x1a3a0a});for(let i=0;i<16;i++){const a=Math.random()*6.283;const y=.6+Math.random()*.6;const f=feather(.12,.05,leaf);f.position.set(Math.sin(a)*(torsoR(y)+.06),y,Math.cos(a)*(torsoR(y)+.06));f.rotation.set(Math.random(),a,Math.random()*2);P.chest.add(f)}for(const sx of[-1,1])P.chest.add(tube([V(sx*.3,1.15,-.3),V(sx*.45,1.45,-.35),V(sx*.4,1.75,-.45)],.035,.004,bark,16,6));const moss=M(new THREE.SphereGeometry(.2,10,8),new THREE.MeshStandardMaterial({color:0x3a5a22,roughness:1}));moss.scale.set(1.8,.5,1.4);moss.position.set(0,1.27,-.1);P.chest.add(moss)},
 jambieres(P,m){for(const s of['l','r']){const L=LEG[s];const g=legPart(P,s,'l');const bolts=[];for(let k=0;k<2;k++){const ln=new THREE.Line(new THREE.BufferGeometry().setFromPoints(Array.from({length:8},()=>V(0,0,0))),new THREE.LineBasicMaterial({color:new THREE.Color(1.5,2,3),toneMapped:false}));g.add(ln);bolts.push(ln)}P.anim.push(t=>{bolts.forEach((ln,k)=>{const on=Math.sin(t*11+k*3+L.hip.x*20)>.3;ln.visible=on;if(!on)return;const pa=ln.geometry.attributes.position;for(let i=0;i<8;i++){const u=i/7;pa.setXYZ(i,L.an.x+(Math.random()-.5)*.2,.1+u*.42,(Math.random()-.5)*.25)}pa.needsUpdate=true})})}},
 greves(P,m){const nac=new THREE.MeshPhysicalMaterial({color:0xe8f4ff,metalness:.3,roughness:.1,iridescence:1,iridescenceIOR:1.6,clearcoat:1});for(const s of['l','r']){const L=LEG[s];const sx=Math.sign(L.hip.x);legPart(P,s,'l').traverse(o=>{if(o.isMesh&&o.material===m.plate)o.material=nac});for(let i=0;i<3;i++){const f=plate([[0,0],[.0,.18-i*.03],[.12,.02]],.008,nac,.003);f.position.set(L.an.x+sx*.12,.12+i*.06,-.02);f.rotation.y=sx*Math.PI/2;legPart(P,s,'l').add(f)}}},
 pantalon(P,m){const th=new THREE.MeshStandardMaterial({color:0x1a0a0c,roughness:.6});const vine=new THREE.MeshStandardMaterial({color:0x2a3a18,roughness:.8});for(const s of['l','r']){const L=LEG[s];for(const part of['u','l']){const g=legPart(P,s,part);const y0=part==='u'?.3:.12,y1=part==='u'?.52:.3;const pts=[];for(let i=0;i<=30;i++){const u=i/30;const a=u*6.283*2.5;pts.push(V(L.hip.x+Math.cos(a)*.16,y0+u*(y1-y0),Math.sin(a)*.16))}g.add(tube(pts,.016,.012,vine,80,5));for(let i=0;i<10;i++){const p=pts[i*3];spikeOut(g,p,V(p.x-L.hip.x,0,p.z),.05,.01,th)}}}},
 chausses(P,m){const silk=new THREE.MeshPhysicalMaterial({color:0xe8eaf0,metalness:.6,roughness:.25,sheen:1,map:mailTex()});for(const s of['l','r']){['u','l'].forEach(p=>legPart(P,s,p).traverse(o=>{if(o.isMesh&&o.material===m.mail)o.material=silk}));const L=LEG[s];const ln=[];for(let i=0;i<6;i++){const a=i/6*6.283;ln.push(tube([V(L.hip.x+Math.cos(a)*.15,.5,Math.sin(a)*.15),V(L.hip.x+Math.cos(a+1)*.14,.3,Math.sin(a+1)*.14),V(L.hip.x+Math.cos(a+2)*.13,.12,Math.sin(a+2)*.13)],.003,.003,GM(0xffffff,.9,2),20,3))}ln.forEach(o=>legPart(P,s,'u').add(o))}},
 bottes(P,m){const mir=new THREE.MeshPhysicalMaterial({color:0xf0f4f8,metalness:1,roughness:.02,clearcoat:1});for(const s of['l','r']){['l','f'].forEach(p=>legPart(P,s,p).traverse(o=>{if(o.isMesh&&o.material!==m.cloth&&o.material.type!=='MeshBasicMaterial')o.material=mir}))}},
 jupe(P,m){const red=new THREE.MeshStandardMaterial({color:0x8a1010,roughness:.6});const gold=PM(0xd8a848,.25,1);P.hips.traverse(o=>{if(o.isMesh&&o.geometry.type==='BoxGeometry'&&o.material===m.leather)o.material=red;else if(o.isMesh&&o.geometry.type==='BoxGeometry'&&o.material===m.plate)o.material=gold});const lh=new THREE.Group();lh.position.set(0,.53,.52);P.hips.add(lh);lh.add(M(new THREE.CylinderGeometry(.08,.08,.03,16),gold).rotateX(Math.PI/2));const hd=M(new THREE.SphereGeometry(.05,12,10),gold);hd.position.z=.03;lh.add(hd);for(const k of[-1,1])lh.add(tube([V(k*.03,.03,.04),V(k*.07,.08,.02),V(k*.08,.12,-.02)],.012,.002,gold,8,5))}
};

// ---------- assemblage ----------
// ---------- UNIQUES : armures cultes (films, animés) ----------
const pm=(c,r=.3,mt=.9,o={})=>PM(c,r,mt,Object.assign({map:null},o));
const clothM=(c,o={})=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.9,map:grainTex(),side:THREE.DoubleSide},o));
function tatter(o,yCut,amp=.12){const pa=o.geometry.attributes.position;for(let i=0;i<pa.count;i++){if(pa.getY(i)<yCut){const x=pa.getX(i),z=pa.getZ(i);const a=Math.atan2(x,z);pa.setY(i,pa.getY(i)+Math.abs(Math.sin(a*7)+Math.sin(a*13)*.5)*amp)}}o.geometry.computeVertexNormals();return o}
const UNIQ2={
// Heaume du Roi Sans Visage — le casque de Sauron
heaume(P,m){const g=P.head;const blk=pm(0x16141a,.32,.95);g.add(helmShell(m,.62,Math.PI*.92,blk));
 const fp=M(new THREE.SphereGeometry(.66,30,12,Math.PI/2-.85+Math.PI,1.7,1.2,1.1),blk);fp.rotation.y=Math.PI;fp.position.copy(HC);g.add(fp);
 const sl=M(new THREE.BoxGeometry(.5,.035,.12),new THREE.MeshBasicMaterial({color:new THREE.Color(1.6,.5,.15),toneMapped:false}));sl.position.copy(HC).add(V(0,.04,.62));g.add(sl);const sv=M(new THREE.BoxGeometry(.035,.3,.12),m.black);sv.position.copy(HC).add(V(0,-.12,.64));g.add(sv);
 for(let i=0;i<11;i++){const a=(i/10-.5)*Math.PI*1.5;const h=.45+(1-Math.abs(i/10-.5)*2)*.4;const sp=plate([[-.05,0],[-.02,h*.6],[0,h],[.03,h*.55],[.05,0]],.03,blk,.006);sp.position.set(Math.sin(a)*.44,HC.y+.32,Math.cos(a)*.44+HC.z-.04);sp.rotation.y=a;sp.rotateX(-.25);g.add(sp)}
 for(const sx of[-1,1]){const ck=plate([[0,0],[.16,-.04],[.2,-.4],[.02,-.5]],.035,blk,.008);ck.position.copy(HC).add(V(sx*.48,-.05,.3));ck.rotation.y=sx*.8;ck.scale.x=sx;g.add(ck)}
 g.add(lathe([[.3,1.12],[.36,1.2],[.38,1.28],[.33,1.31]],blk))},
// Cornes de Béhémoth — le casque de Loki
cornes(P,m){const g=P.head;const gold=pm(0xd8a840,.2,1);const grn=pm(0x1e5a30,.3,.6,{clearcoat:.8});g.add(helmShell(m,.62,1.3,gold));g.add(ringY(HC.y+.62*Math.cos(1.3),.62*Math.sin(1.3),.04,grn,1,0,HC.z));
 for(const sx of[-1,1]){const ch=plate([[0,0],[.14,-.02],[.16,-.36],[.02,-.46],[-.04,-.2]],.04,gold,.01);ch.position.copy(HC).add(V(sx*.5,.12,.28));ch.rotation.y=sx*.9;ch.scale.x=sx;g.add(ch);
  const pts=[];for(let i=0;i<=24;i++){const u=i/24;pts.push(HC.clone().add(V(sx*(.38+u*.25),.5+u*u*1.1,-.05-u*.75+u*u*.35)))}g.add(tube(pts,.11,.015,gold,60,12))}
 const nz=plate([[-.05,0],[.05,0],[0,-.3]],.04,gold,.01);nz.position.copy(HC).add(V(0,.25,.62));g.add(nz)},
// Capuche du Vent Errant — la capuche des Assassins
capuche(P,m){m.cloth=clothM(0xe8e2d6);HEAD.capuche(P,m);const g=P.head;const red=clothM(0x8a1010);
 const bk=M(new THREE.ConeGeometry(.16,.34,4),m.cloth);bk.rotation.x=Math.PI/2+.5;bk.position.copy(HC).add(V(0,.42,.52));g.add(bk);
 const band=ringY(1.2,.5,.05,red);g.add(band);const em=plate([[0,-.06],[.05,.02],[0,.06],[-.05,.02]],.02,pm(0xc8c8d0,.2,1),.004);em.position.set(0,1.18,.55);g.add(em)},
// Couronne des Sept Soleils — la couronne du Roi du Gondor
couronne(P,m){const g=P.head;const sil=pm(0xe8ecf2,.18,1,{clearcoat:.6});g.add(helmShell(m,.62,1.35,sil));g.add(ringY(HC.y+.62*Math.cos(1.35),.6,.035,sil,1,0,HC.z));
 const cr=M(new THREE.ConeGeometry(.2,.7,24),sil);cr.position.copy(HC).add(V(0,.82,-.05));cr.scale.z=.6;g.add(cr);
 for(const sx of[-1,1])for(let i=0;i<6;i++){const f=feather(.5-i*.05,.1,sil);f.position.copy(HC).add(V(sx*.5,.25,-.05));f.rotation.set(-.2-i*.12,0,-sx*(.25+i*.07));g.add(f)}
 for(let i=0;i<7;i++){const a=(i/6-.5)*1.5;const gm=M(new THREE.OctahedronGeometry(.035),new THREE.MeshPhysicalMaterial({color:0xffffff,emissive:0xfff0c0,emissiveIntensity:1.6,clearcoat:1}));gm.position.set(Math.sin(a)*.6,HC.y+.18,Math.cos(a)*.58+HC.z);g.add(gm)}},
// Masque aux Mille Visages — le masque d'Hollow (Bleach)
masque(P,m){const g=P.head;const bone=new THREE.MeshPhysicalMaterial({color:0xf2eee6,roughness:.35,clearcoat:.8});const red=new THREE.MeshStandardMaterial({color:0xb01010,roughness:.5});
 const fc=M(new THREE.SphereGeometry(.605,40,24,Math.PI/2-1.15+Math.PI,2.3,.55,1.5),bone);fc.rotation.y=Math.PI;fc.position.copy(HC);g.add(fc);
 for(const sx of[-1,1]){const e=M(new THREE.CircleGeometry(.09,16),m.black);e.scale.set(1.5,.6,1);e.position.copy(HC).add(V(sx*.19,.05,.58));e.rotation.z=sx*.25;e.lookAt(HC.clone().add(V(sx*.8,.2,3)));g.add(e);const ir=M(new THREE.SphereGeometry(.022,8,6),new THREE.MeshBasicMaterial({color:new THREE.Color(2.4,2,.3),toneMapped:false}));ir.position.copy(e.position).add(V(0,0,.01));g.add(ir)}
 for(let k=0;k<3;k++){const x=.12+k*.07;g.add(tube([HC.clone().add(V(x,.35-k*.02,.5-k*.04)),HC.clone().add(V(x+.02,.08,.58-k*.05)),HC.clone().add(V(x+.04,-.25,.52-k*.06))],.022,.012,red,16,5))}
 for(let i=0;i<11;i++){const t=M(new THREE.BoxGeometry(.035,.09,.02),bone);t.position.copy(HC).add(V(-.2+i*.04,-.27,.56-Math.abs(i-5)*.008));g.add(t);const t2=M(new THREE.BoxGeometry(.03,.012,.03),m.black);t2.position.copy(t.position).add(V(0,0,.0));if(i<10){t2.scale.set(.2,7,1);t2.position.x+=.02;g.add(t2)}}
 for(const sx of[-1,1])g.add(tube([HC.clone().add(V(sx*.35,.4,.25)),HC.clone().add(V(sx*.55,.6,.1)),HC.clone().add(V(sx*.6,.9,-.1))],.06,.006,bone,16,8))},
// Diadème de Givrelune — le diadème de Galadriel
diademe(P,m){const g=P.head;const sil=pm(0xeef2f8,.12,1,{clearcoat:1});const c=M(new THREE.TorusGeometry(.535,.012,8,64),sil);c.rotation.x=Math.PI/2-.12;c.position.set(0,1.98,HC.z-.02);g.add(c);
 for(const sx of[-1,1])for(let i=0;i<5;i++){const f=feather(.07,.022,sil);f.position.set(sx*(.06+i*.05),2.0+i*.012,.53-i*.025);f.rotation.set(0,sx*.3*i,sx*(1.3-i*.1));g.add(f)}
 const st=new THREE.Shape();for(let i=0;i<16;i++){const a=i/16*6.283+Math.PI/2;const r=i%2?.022:.06;i?st.lineTo(Math.cos(a)*r,Math.sin(a)*r):st.moveTo(Math.cos(a)*r,Math.sin(a)*r)}st.closePath();const star=plate(st,.01,new THREE.MeshPhysicalMaterial({color:0xffffff,emissive:0xbfe8ff,emissiveIntensity:2,clearcoat:1}),.003);star.position.set(0,2.0,.56);g.add(star);P.anim.push(t=>{star.rotation.z=Math.sin(t)*.1;star.scale.setScalar(1+.08*Math.sin(t*2))})},
// Cuirasse du Dragon-Roi — l'Armure du Berserker (Berserk)
cuirasse(P,m){const g=P.chest;const blk=pm(0x2a2c32,.4,.95,{map:grimeTex()});g.add(lathe(off(TORSO,.05,.5),blk));
 for(let i=0;i<6;i++){const y=.58+i*.11;const r=torsoR(y)+.07;g.add(lathe([[r-.02,y+.08],[r,y+.02],[r+.035,y-.04]],blk))}
 g.add(tube([V(0,.55,.52),V(0,.9,.53),V(0,1.2,.45)],.03,.015,blk,20,6));g.add(lathe([[.26,1.22],[.34,1.3],[.4,1.45],[.36,1.5]],blk,Math.PI-1.6,3.2));
 for(const s of['l','r']){const sx=s==='l'?1:-1;const pg=P[s==='l'?'uarmL':'uarmR'];const c=V(sx*.35,1.2,0);for(let i=0;i<4;i++){const l=M(new THREE.SphereGeometry(.25+i*.025,24,10,0,Math.PI*2,.3+i*.3,.35),blk);l.position.copy(c).add(V(sx*.03*i,-.04*i,0));l.rotation.z=-sx*.6;l.scale.set(1.1,.85,1.15);pg.add(l)}
  for(let i=0;i<5;i++){const a=(i/4-.5)*1.8;spikeOut(pg,c.clone().add(V(sx*.12,.1,Math.sin(a)*.15)),V(sx*.9,.6,Math.sin(a)*.5),.22,.035,blk)}bracer(P,s,m,blk,5)}
 for(let i=0;i<3;i++)P.hips.add(lathe([[.48+i*.02,.52-i*.07],[.52+i*.025,.44-i*.07]],blk))},
// Maille de Mithril Noir — la cotte de mithril (Le Seigneur des Anneaux)
maille(P,m){const mt=mailTex().clone();mt.needsUpdate=true;mt.repeat.set(12,8);const mith=new THREE.MeshPhysicalMaterial({color:0xdfe6f0,metalness:1,roughness:.12,map:mt,bumpMap:mt,bumpScale:.5,clearcoat:1,sheen:.5});
 P.chest.add(lathe(off(TORSO,.03,.5),mith));const sk=M(new THREE.LatheGeometry([[.45,.55],[.48,.42],[.5,.32]].map(([r,y])=>new THREE.Vector2(r,y)),40),mith);sk.material=mith.clone();sk.material.side=THREE.DoubleSide;P.hips.add(sk);
 for(const s of['l','r']){const a=ARM[s];const sx=s==='l'?1:-1;P[s==='l'?'uarmL':'uarmR'].add(cyl(a.sh.clone().add(V(-sx*.03,0,0)),a.el.clone().add(V(-sx*.08,0,0)),.14,.13,mith,16,true))}
 P.chest.add(ringY(1.28,.3,.03,pm(0xeef2f8,.1,1)));const sp=[];for(let i=0;i<20;i++){const s2=M(new THREE.OctahedronGeometry(.012),GM(0xffffff,1,3));const y=.4+Math.random()*.85;const a=Math.random()*6.283;s2.position.set(Math.sin(a)*(torsoR(y)+.04),y,Math.cos(a)*(torsoR(y)+.04));P.chest.add(s2);sp.push(s2)}P.anim.push(t=>{sp.forEach((s2,i)=>s2.scale.setScalar(Math.max(0,Math.sin(t*3+i*1.7))))})},
// Brigandine du Bourreau — le tablier du Bourreau (Silent Hill)
brigandine(P,m){const lth=new THREE.MeshStandardMaterial({color:0x3a2a1e,roughness:.85,map:grainTex()});const blood=new THREE.MeshPhysicalMaterial({color:0x4a0406,roughness:.2,clearcoat:1});
 P.chest.add(lathe(off(TORSO,.02,.5),clothM(0x5a5048)));const ap=M(new THREE.LatheGeometry([[.47,1.0],[.5,.6],[.55,.3],[.6,.08]].map(([r,y])=>new THREE.Vector2(r,y)),24,-1.0,2.0),lth);ap.material=lth.clone();ap.material.side=THREE.DoubleSide;P.hips.add(ap);
 const st=M(new THREE.LatheGeometry([[.48,.8],[.53,.4],[.58,.12]].map(([r,y])=>new THREE.Vector2(r,y)),16,-.6,1.0),blood);P.hips.add(st);for(const sx of[-1,1])P.chest.add(cyl(V(sx*.18,.95,.48),V(sx*.12,1.3,.1),.02,.02,lth,6));
 for(let i=0;i<4;i++){const h=tube([V(-.3+i*.2,.5,.6),V(-.3+i*.2,.38,.62),V(-.28+i*.2,.3,.57)],.012,.004,pm(0x6a6a70),10,5);P.hips.add(h)}const ch=chainDangle(m,.5,10);ch.position.set(.3,.5,.5);P.hips.add(ch)},
// Robe de l'Archimage — la tenue et la Cape de Lévitation du Docteur Strange
robe(P,m){const nv=clothM(0x1a2440);const red=clothM(0x9a1414);const gold=pm(0xd0a048,.25,1);P.chest.add(lathe(off(TORSO,.03,.46),nv));
 const sk=M(new THREE.LatheGeometry([[.45,.55],[.5,.38],[.56,.15]].map(([r,y])=>new THREE.Vector2(r,y)),40),nv);P.hips.add(sk);P.hips.add(ringY(.52,.48,.06,clothM(0x3a2a1e)));for(const sx of[-1,1])P.chest.add(cyl(V(sx*.4,1.15,0),V(-sx*.1,.55,.45),.03,.03,clothM(0x3a2a1e),6));
 const cape=M(new THREE.LatheGeometry([[.38,1.28],[.5,1.1],[.58,.7],[.7,.1],[.75,.02]].map(([r,y])=>new THREE.Vector2(r,y)),40,Math.PI-1.5,3.0),red);P.chest.add(cape);const col=M(new THREE.LatheGeometry([[.36,1.28],[.48,1.5],[.62,1.75]].map(([r,y])=>new THREE.Vector2(r,y)),30,Math.PI-1.6,3.2),red);P.chest.add(col);
 P.chest.add(tube(Array.from({length:30},(_,i)=>{const a=Math.PI-1.5+i/29*3.0;return V(Math.sin(a)*.76,.03,Math.cos(a)*.76)}),.012,.012,gold,60,4));
 const am=new THREE.Group();am.position.set(0,1.05,.47);P.chest.add(am);am.add(M(new THREE.CylinderGeometry(.08,.08,.03,20),gold).rotateX(Math.PI/2));const ey=M(new THREE.SphereGeometry(.04,12,10),new THREE.MeshBasicMaterial({color:new THREE.Color(.4,2.4,.8),toneMapped:false}));ey.scale.set(1.4,.6,.5);ey.position.z=.02;am.add(ey);for(const sx of[-1,1])am.add(tube([V(sx*.08,0,0),V(sx*.13,.05,0),V(sx*.1,.1,0)],.012,.004,gold,8,4));P.anim.push(t=>{ey.scale.y=.6*(Math.sin(t*.7)>.95?.1:1)});
 for(const s of['l','r']){const a=ARM[s];const sx=s==='l'?1:-1;P[s==='l'?'uarmL':'uarmR'].add(cyl(a.sh.clone().add(V(-sx*.03,0,0)),a.el,.13,.13,nv,16,true));P[s==='l'?'larmL':'larmR'].add(cyl(a.el,a.wr.clone().add(V(-sx*.03,0,0)),.12,.12,clothM(0x3a2a1e),16))}},
// Manteau du Passeur — la robe des Nazgûl (Le Seigneur des Anneaux)
manteau(P,m){const blk=clothM(0x0c0b0e,{roughness:1});const steel=pm(0x2a2a30,.35,.95);P.chest.add(lathe(off(TORSO,.05,.46),blk));
 const sk=M(new THREE.LatheGeometry([[.46,.6],[.54,.4],[.64,.15],[.72,.0]].map(([r,y])=>new THREE.Vector2(r,y)),48),blk);tatter(sk,.2,.16);P.hips.add(sk);
 const sh=M(new THREE.LatheGeometry([[.3,1.32],[.55,1.15],[.7,.85]].map(([r,y])=>new THREE.Vector2(r,y)),40),blk);tatter(sh,1.0,.12);P.chest.add(sh);
 for(const s of['l','r']){const a=ARM[s];const sx=s==='l'?1:-1;const sl=cyl(a.el,a.wr.clone().add(V(-sx*.02,0,0)),.15,.26,blk,20,true);P[s==='l'?'larmL':'larmR'].add(sl);P[s==='l'?'uarmL':'uarmR'].add(cyl(a.sh,a.el,.14,.15,blk,16,true));const gt=cyl(a.wr.clone().add(V(-sx*.1,0,0)),a.wr.clone().add(V(sx*.04,0,0)),.09,.08,steel,12);P[s==='l'?'larmL':'larmR'].add(gt);for(let i=0;i<3;i++)spikeOut(P[s==='l'?'larmL':'larmR'],a.wr.clone().add(V(-sx*.05+i*sx*.04,.08,0)),V(0,1,-.3),.08,.015,steel)}
 const ch=lathe(off(TORSO,.06,.95,1.2),pm(0x3a3a40,.5,.9,{map:mailTex()}),-.5,1.0);P.chest.add(ch)},
// Écorce du Vieux Saule — l'écorce de Groot (Les Gardiens de la Galaxie)
gilet(P,m){const bark=new THREE.MeshStandardMaterial({color:0x5a3e26,roughness:1,map:grainTex(),bumpMap:crackTex(7),bumpScale:3});P.chest.add(lathe(off(TORSO,.05,.45),bark));
 for(let i=0;i<22;i++){const a=i/22*6.283;const pts=[];for(let k=0;k<=8;k++){const y=.46+k*.1;const r=torsoR(Math.min(y,1.25))+.06;const aa=a+Math.sin(k*.9+i)*.08;pts.push(V(Math.sin(aa)*r,Math.min(y,1.26),Math.cos(aa)*r))}P.chest.add(tube(pts,.02,.012,bark,24,5))}
 for(const sx of[-1,1]){P.chest.add(tube([V(sx*.32,1.18,-.1),V(sx*.5,1.45,-.15),V(sx*.55,1.75,-.25),V(sx*.45,1.95,-.3)],.05,.008,bark,20,6));P.chest.add(tube([V(sx*.45,1.5,-.15),V(sx*.65,1.65,-.1)],.025,.004,bark,8,5))}
 const leaf=new THREE.MeshStandardMaterial({color:0x6ab03a,side:THREE.DoubleSide,emissive:0x1a3a0a});for(let i=0;i<20;i++){const a=Math.random()*6.283;const y=.6+Math.random()*.6;const f=feather(.1,.05,leaf);f.position.set(Math.sin(a)*(torsoR(y)+.07),y,Math.cos(a)*(torsoR(y)+.07));f.rotation.set(Math.random(),a,Math.random()*2);P.chest.add(f)}
 for(let i=0;i<5;i++){const fl=M(new THREE.SphereGeometry(.025,8,6),new THREE.MeshStandardMaterial({color:[0xff7ab0,0xffe04a,0xffffff][i%3]}));fl.position.set(Math.sin(i*1.3)*.47,.7+i*.1,Math.cos(i*1.3)*.47);P.chest.add(fl)}},
// Jambières de Tonnerre-Noir — les jambières d'or du Lion (Saint Seiya)
jambieres(P,m){const gold=pm(0xf0c050,.12,1,{clearcoat:1});for(const s of['l','r']){const L=LEG[s];const sx=Math.sign(L.hip.x);legPart(P,s,'u').add(cyl(L.kn.clone().add(V(0,.03,0)),L.hip.clone().add(V(0,-.02,0)),.15,.17,gold,18));legPart(P,s,'l').add(cyl(L.an.clone().add(V(0,0,.02)),L.kn.clone().add(V(0,-.02,0)),.13,.15,gold,18));
  const kn=M(new THREE.SphereGeometry(.1,14,10),gold);kn.position.copy(L.kn).add(V(0,0,.1));kn.scale.z=.6;legPart(P,s,'l').add(kn);const kf=plate([[0,0],[.06,.12],[0,.2],[-.06,.12]],.03,gold,.006);kf.position.copy(L.kn).add(V(0,.02,.15));legPart(P,s,'l').add(kf);
  for(let i=0;i<3;i++){const w=plate([[0,0],[.16-i*.03,.08],[.12-i*.03,-.02]],.02,gold,.004);w.position.set(L.an.x+sx*.12,.18-i*.03,-.02);w.rotation.y=sx>0?0:Math.PI;w.rotation.z=.3;legPart(P,s,'l').add(w)}
  boot(P,s,m,gold,.14);legPart(P,s,'l').add(glowLine([L.an.clone().add(V(0,.03,.14)),L.kn.clone().add(V(.02,-.06,.155)),L.kn.clone().add(V(-.02,-.03,.16))],0x7ab8ff,.006))}
 const h=P.hips;for(const sx of[-1,1]){const t=plate([[0,0],[.22,.02],[.2,-.2],[.02,-.16]],.03,gold,.006);t.position.set(sx*.1,.54,.47);t.scale.x=sx;t.rotation.x=.2;h.add(t)}belt(h,m,.55,.47)},
// Grèves de l'Écume — les grèves d'écailles d'Aquaman
greves(P,m){const sc=scaleTex();const org=new THREE.MeshPhysicalMaterial({color:0xd87a20,metalness:.8,roughness:.25,bumpMap:sc,bumpScale:1.5,map:sc,clearcoat:1});const grn=new THREE.MeshPhysicalMaterial({color:0x2a7a4a,metalness:.7,roughness:.3,bumpMap:sc,bumpScale:1.5,clearcoat:1});
 for(const s of['l','r']){const L=LEG[s];const sx=Math.sign(L.hip.x);legPart(P,s,'u').add(cyl(L.kn,L.hip,.14,.15,grn,16));legPart(P,s,'l').add(cyl(L.an.clone().add(V(0,0,.02)),L.kn,.13,.14,org,18));boot(P,s,m,org,.14);
  for(let i=0;i<3;i++){const f=plate([[0,0],[0,.18-i*.04],[.14,.03]],.008,org,.003);f.position.set(L.an.x+sx*.13,.14+i*.05,-.02);f.rotation.y=sx*Math.PI/2;legPart(P,s,'l').add(f)}}belt(P.hips,m,.52,.465)},
// Braies des Ronces — le cuir noir et les ronces de Maléfique
pantalon(P,m){const blk=new THREE.MeshStandardMaterial({color:0x121014,roughness:.55,map:grainTex()});const th=new THREE.MeshStandardMaterial({color:0x101208,roughness:.6});const vine=new THREE.MeshStandardMaterial({color:0x1a2a10,roughness:.7,emissive:0x0a3a0a,emissiveIntensity:.5});
 for(const s of['l','r']){const L=LEG[s];legPart(P,s,'u').add(cyl(L.kn,L.hip.clone().add(V(0,.02,0)),.145,.155,blk,16));legPart(P,s,'l').add(cyl(L.an.clone().add(V(0,.05,0)),L.kn,.13,.14,blk,16));boot(P,s,m,blk,.22,true);
  for(const part of['u','l']){const g=legPart(P,s,part);const y0=part==='u'?.3:.1,y1=part==='u'?.52:.3;const pts=[];for(let i=0;i<=30;i++){const u=i/30;const a=u*6.283*2.5;pts.push(V(L.hip.x+Math.cos(a)*.165,y0+u*(y1-y0),Math.sin(a)*.165))}g.add(tube(pts,.016,.012,vine,80,5));for(let i=0;i<10;i++){const p=pts[i*3];spikeOut(g,p,V(p.x-L.hip.x,.2,p.z),.06,.011,th)}}}
 belt(P.hips,m,.52,.47)},
// Chausses de la Toile d'Argent — les jambes de Spider-Man
chausses(P,m){const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');x.fillStyle='#b01818';x.fillRect(0,0,256,256);x.strokeStyle='#1a0a0a';x.lineWidth=2;for(let i=0;i<=16;i++){x.beginPath();x.moveTo(i*16,0);x.lineTo(i*16,256);x.stroke()}for(let j=0;j<10;j++){x.beginPath();for(let i=0;i<=16;i++){const xx=i*16,yy=j*28+Math.sin(i*Math.PI)*0+6*(i%2);i?x.quadraticCurveTo(xx-8,yy+8,xx,yy):x.moveTo(xx,yy)}x.stroke()}const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(2,1);t.colorSpace=THREE.SRGBColorSpace;
 const red=new THREE.MeshStandardMaterial({map:t,roughness:.6});const blu=new THREE.MeshStandardMaterial({color:0x1a3a9a,roughness:.6});
 for(const s of['l','r']){const L=LEG[s];const sx=Math.sign(L.hip.x);legPart(P,s,'u').add(cyl(L.kn,L.hip.clone().add(V(0,.02,0)),.14,.15,blu,16));legPart(P,s,'l').add(cyl(L.an.clone().add(V(0,.02,0)),L.kn,.13,.14,red,16));boot(P,s,m,red,.13);
  const fr=lathe([[.152,.3],[.155,.4],[.158,.5]].map(([r,y])=>[r,y]),red,-1.2,2.4);fr.position.x=L.hip.x;legPart(P,s,'u').add(fr)}
 P.hips.add(ringY(.52,.47,.05,red))},
// Bottes du Reflet — les sandales ailées d'Hermès
bottes(P,m){const mir=new THREE.MeshPhysicalMaterial({color:0xf0f4f8,metalness:1,roughness:.03,clearcoat:1});const wing=new THREE.MeshStandardMaterial({color:0xffffff,roughness:.5,side:THREE.DoubleSide});const gold=pm(0xd8b060,.2,1);
 for(const s of['l','r']){const L=LEG[s];const sx=Math.sign(L.hip.x);legPart(P,s,'u').add(cyl(L.kn,L.hip,.125,.135,clothM(0xe8e2d6),16));boot(P,s,m,mir,.3,true);
  for(let i=0;i<5;i++){const f=feather(.16-i*.015,.04,wing);f.position.set(L.an.x+sx*.13,.18,-.03);f.rotation.set(0,sx*Math.PI/2,-(.4+i*.22));legPart(P,s,'l').add(f)}legPart(P,s,'l').add(ringY(.2,.135,.015,gold,1,L.an.x,0))}belt(P.hips,m,.53,.465);
 const bf=[];for(const s of['l','r'])legPart(P,s,'l').children.forEach(o=>{if(o.geometry&&o.material===wing)bf.push(o)});P.anim.push(t=>bf.forEach((f,i)=>{f.rotation.x=Math.sin(t*6+i*.3)*.15}))},
// Jupe du Gladiateur Écarlate — les ptéruges de Maximus (Gladiator)
jupe(P,m){const lth=new THREE.MeshStandardMaterial({color:0x5a3018,roughness:.7,map:grainTex()});const red=clothM(0x8a1010);const brz=pm(0xb08040,.3,1);const h=P.hips;
 h.add(M(new THREE.LatheGeometry([[.46,.55],[.5,.38],[.54,.28]].map(([r,y])=>new THREE.Vector2(r,y)),40),red));const n=18;for(let i=0;i<n;i++){const a=i/n*Math.PI*2;const piv=new THREE.Group();piv.position.set(Math.sin(a)*.48,.5,Math.cos(a)*.48);piv.rotation.set(0,a,0);piv.rotateX(.15);h.add(piv);const st=M(new THREE.BoxGeometry(.075,.32,.015),lth);st.position.y=-.16;piv.add(st);for(const y of[-.06,-.18,-.29]){const r=M(new THREE.SphereGeometry(.012,6,5),brz);r.position.set(0,y,.012);piv.add(r)}}
 belt(h,m,.53,.49);for(let k=0;k<4;k++){const piv=new THREE.Group();piv.position.set(-.12+k*.08,.5,.54);h.add(piv);const st=M(new THREE.BoxGeometry(.04,.3,.012),lth);st.position.y=-.15;piv.add(st);const tp=M(new THREE.SphereGeometry(.018,6,5),brz);tp.position.y=-.31;piv.add(tp)}
 for(const s of['l','r'])boot(P,s,m,lth,.22,true)}
};
// mythiques : direction artistique des croquis (acier clair, or, couleur d'accent, gemmes)
const MPAL=[{acc:0x8a0e14,gem:0x5ab8ff,trim:0xc8963c,cloth:0x1a2038},{acc:0x3a1a6a,gem:0xc87aff,trim:0xc8963c,cloth:0x1a1424},{acc:0x0e4a32,gem:0x5affb0,trim:0xb8a070,cloth:0x14241c},{acc:0x14161c,gem:0xff3a2a,trim:0xa8aeb8,cloth:0x101014},{acc:0x7a4a10,gem:0xffd04a,trim:0xd8b060,cloth:0x2a1010}];
function mythArmor(m){const p=rnd()<.45?MPAL[0]:MPAL[Math.floor(rnd()*MPAL.length)];m.plate=PM(0xdfe4ea,.24,.7,{map:null,clearcoat:.6,emissive:0x202328});m.blade=m.plate;m.accent=PM(p.trim,.26,1,{map:null});m.leather=PM(p.acc,.35,.5,{map:null,clearcoat:.6});m.cloth=new THREE.MeshStandardMaterial({color:p.cloth,roughness:.85,side:THREE.DoubleSide});m.gem=new THREE.MeshPhysicalMaterial({color:p.gem,emissive:p.gem,emissiveIntensity:1,clearcoat:1});m.dark=PM(0x1c1a20,.32,.85,{map:null})}

export function buildArmor(form,st,r,seed=1){const def=FORMS.find(f=>f[0]===form);const slot=def[2];const isU=r==='U';const st0=isU?UNIA[form][1]:st;setSeed(form+'|'+r+'|'+seed+'|'+st0);
 const m=armorMats(st0,isU?'S':r);if(isU){m.ri=5}
 const P={anim:[]};['head','chest','hips','uarmL','uarmR','larmL','larmR','ulegL','ulegR','llegL','llegR','footL','footR'].forEach(k=>P[k]=new THREE.Group());
 if(r==='M')mythArmor(m);
 if(isU&&UNIQ2[form])UNIQ2[form](P,m);else{(slot==='tete'?HEAD:slot==='torse'?TORSE:JAMBES)[form](P,m);if(isU&&UNIQ[form])UNIQ[form](P,m)}
 const BONES={head:'head',chest:'chest',hips:'hips',uarmL:'upperarml',uarmR:'upperarmr',larmL:'lowerarml',larmR:'lowerarmr',ulegL:'upperlegl',ulegR:'upperlegr',llegL:'lowerlegl',llegR:'lowerlegr',footL:'footl',footR:'footr'};
 const parts=Object.keys(BONES).filter(k=>P[k].children.length).map(k=>({bone:BONES[k],obj:P[k]}));
 parts.forEach(p=>p.obj.traverse(o=>{if(o.isMesh){o.castShadow=true}}));
 if(r==='S'||r==='M')parts.forEach(p=>outline(p.obj));
 return {parts,slot,mats:m,anim:P.anim,nature:isU?UNIA[form][2]:null,ri:RAR.indexOf(r)}}
// auras : la pièce « dominante » garde particules et effets, les autres seulement le liseré
export function armorAura(a,lite){const ups=[];if(a.nature){const big=a.parts.reduce((b,p)=>{const n=new THREE.Box3().setFromObject(p.obj).getSize(V()).length();return n>b.n?{n,p}:b},{n:0,p:null}).p;a.parts.forEach(p=>{if(p===big&&!lite){const u=natureAura(p.obj,a.mats,a.nature,true);if(u)ups.push(u)}else{const mm=Object.assign({},a.mats,{ri:5});const u=auraSys(p.obj,mm,true);if(u)ups.push(u)}})}
 else if(a.ri>=3){a.parts.forEach((p,i)=>{const u=auraSys(p.obj,a.mats,lite||i>0&&a.parts.length>2&&!['chest','head','hips'].includes(p.bone));if(u)ups.push(u)})}
 return t=>{ups.forEach(u=>u(t));a.anim.forEach(f=>f(t))}}
