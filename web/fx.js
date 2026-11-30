// Effets communs du décor : feu, cendres, brume, rayons, poussière, éclats, flash.
import * as THREE from 'three';
export const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
export const C=c=>new THREE.Color(c);
let _dot=null;export const dotTex=()=>{if(_dot)return _dot;const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d');const g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.35,'rgba(255,255,255,.55)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,64,64);return _dot=new THREE.CanvasTexture(c)};
let _noise=null;export const noiseTex=()=>{if(_noise)return _noise;const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');x.fillStyle='#000';x.fillRect(0,0,256,256);
 for(let i=0;i<70;i++){const px=Math.random()*256,py=Math.random()*256,r=20+Math.random()*60;for(const ox of[-256,0,256])for(const oy of[-256,0,256]){const g=x.createRadialGradient(px+ox,py+oy,0,px+ox,py+oy,r);g.addColorStop(0,'rgba(255,255,255,.22)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(px+ox-r,py+oy-r,r*2,r*2)}}
 const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;return _noise=t};

// Particules génériques (shader, taille et fondu selon la vie)
export function particles(o){const N=o.n;const pos=new Float32Array(N*3),life=new Float32Array(N),sz=new Float32Array(N),vel=new Float32Array(N*3),seed=new Float32Array(N);
 const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(pos,3));geo.setAttribute('aLife',new THREE.BufferAttribute(life,1));geo.setAttribute('aSz',new THREE.BufferAttribute(sz,1));
 const mat=new THREE.ShaderMaterial({uniforms:{c1:{value:C(o.c1)},c2:{value:C(o.c2??o.c1)},gain:{value:o.gain??1.6},fade:{value:o.fade??1}},transparent:true,depthWrite:false,blending:o.normal?THREE.NormalBlending:THREE.AdditiveBlending,
  vertexShader:'attribute float aLife;attribute float aSz;varying float vL;void main(){vL=aLife;vec4 mv=modelViewMatrix*vec4(position,1.);gl_PointSize=aSz*(1.-vL*'+(o.shrink??.5).toFixed(2)+')*600./-mv.z;gl_Position=projectionMatrix*mv;}',
  fragmentShader:'uniform vec3 c1;uniform vec3 c2;uniform float gain;uniform float fade;varying float vL;void main(){float d=length(gl_PointCoord-.5);if(d>.5)discard;float a=smoothstep(.5,.0,d)*smoothstep(1.,.55,vL)*smoothstep(0.,.08,vL)*fade;gl_FragColor=vec4(mix(c1,c2,vL)*a*gain,a);}'});
 const pts=new THREE.Points(geo,mat);pts.frustumCulled=false;
 const spawn=i=>{const p=o.spawn(i);pos[i*3]=p[0];pos[i*3+1]=p[1];pos[i*3+2]=p[2];const v=o.vel(i);vel[i*3]=v[0];vel[i*3+1]=v[1];vel[i*3+2]=v[2];sz[i]=o.size*(.5+Math.random())};
 for(let i=0;i<N;i++){spawn(i);life[i]=Math.random();const a=life[i]*o.life;pos[i*3]+=vel[i*3]*a;pos[i*3+1]+=vel[i*3+1]*a;pos[i*3+2]+=vel[i*3+2]*a;seed[i]=Math.random()*10}
 let rate=1;pts.userData={mat,setRate:r=>rate=r,update(t,dt){for(let i=0;i<N;i++){life[i]+=dt/o.life;if(life[i]>=1){if(Math.random()<rate){life[i]=0;spawn(i)}else{life[i]=.999;sz[i]=0}}const w=o.wobble||0;pos[i*3]+=(vel[i*3]+(w?Math.sin(t*1.7+seed[i])*w:0))*dt;pos[i*3+1]+=vel[i*3+1]*dt;pos[i*3+2]+=(vel[i*3+2]+(w?Math.cos(t*1.3+seed[i])*w:0))*dt;if(o.grav)vel[i*3+1]-=o.grav*dt}
  geo.attributes.position.needsUpdate=geo.attributes.aLife.needsUpdate=geo.attributes.aSz.needsUpdate=true}};return pts}

// Feu : flammes, braises qui montent, lumière qui vacille
export function fire(o={}){const g=new THREE.Group();const r=o.r??.25,h=o.h??.9,c1=o.c1??0xffd070,c2=o.c2??0xff3a00;
 const fl=particles({n:o.n??70,c1,c2,size:o.size??r*.9,life:.7,gain:1.5,shrink:.75,spawn:()=>{const a=Math.random()*6.28,rr=Math.sqrt(Math.random())*r;return[Math.cos(a)*rr,0,Math.sin(a)*rr]},vel:()=>[(Math.random()-.5)*.15,h*(1+Math.random()*.6),(Math.random()-.5)*.15],wobble:.12});g.add(fl);
 const em=particles({n:o.embers??18,c1:0xffb050,c2:c2,size:.035,life:2.2,gain:2,shrink:.2,spawn:()=>[(Math.random()-.5)*r,h*.3,(Math.random()-.5)*r],vel:()=>[(Math.random()-.5)*.3,.6+Math.random()*.8,(Math.random()-.5)*.3],wobble:.25});g.add(em);
 let L=null;if(o.light!==false){L=new THREE.PointLight(o.lc??c2,o.li??6,o.ld??7,1.6);L.position.y=h*.6;if(o.shadow){L.castShadow=true;L.shadow.mapSize.set(512,512);L.shadow.bias=-.002}g.add(L)}
 const base=o.li??6;g.userData={light:L,flames:fl,update(t,dt){fl.userData.update(t,dt);em.userData.update(t,dt);if(L)L.intensity=base*(.82+.18*Math.sin(t*13+Math.sin(t*7)*2)+.08*Math.sin(t*31))}};return g}

// Cendres ou braises qui tombent dans une zone
export function ashFall(o){return particles({n:o.n??120,c1:o.c1??0xffa860,c2:o.c2??0xff5a20,size:o.size??.05,life:o.life??7,gain:o.gain??1.8,shrink:.1,spawn:()=>[o.x0+(Math.random())*(o.x1-o.x0),o.top,o.z0+Math.random()*(o.z1-o.z0)],vel:()=>[(Math.random()-.5)*.2,-(o.speed??.6)*(.6+Math.random()*.8),(Math.random()-.5)*.2],wobble:o.wobble??.3})}
// Poussière en suspension
export function dust(o){return particles({n:o.n??80,c1:o.c??0xd8c8b0,size:o.size??.03,life:9,gain:o.gain??.9,shrink:0,spawn:()=>[o.x0+Math.random()*(o.x1-o.x0),o.y0+Math.random()*(o.y1-o.y0),o.z0+Math.random()*(o.z1-o.z0)],vel:()=>[(Math.random()-.5)*.05,(Math.random()-.4)*.05,(Math.random()-.5)*.05],wobble:.05})}

// Brume au sol : plans superposés qui dérivent
export function mist(o){const g=new THREE.Group();const tex=noiseTex();const mats=[];for(let i=0;i<(o.layers??4);i++){const m=new THREE.MeshBasicMaterial({map:tex.clone(),color:C(o.c??0x8a8090),transparent:true,opacity:o.op??.35,depthWrite:false,blending:o.add?THREE.AdditiveBlending:THREE.NormalBlending,fog:true});m.map.wrapS=m.map.wrapT=THREE.RepeatWrapping;m.map.repeat.set(o.rep??2,o.rep??2);m.map.needsUpdate=true;
  const p=new THREE.Mesh(new THREE.PlaneGeometry(o.w,o.d),m);p.rotation.x=-Math.PI/2;p.position.y=(o.y??.15)+i*(o.dy??.25);p.renderOrder=2;g.add(p);mats.push([m,i])}
 g.userData={mats,update(t){mats.forEach(([m,i])=>{m.map.offset.set(t*.012*(i%2?1:-1)+i*.3,t*.008*(i%2?-1:1)+i*.17)})}};return g}

// Rayon de lumière volumétrique (cône ouvert, fondu)
export function shaft(o){const geo=new THREE.CylinderGeometry(o.r0,o.r1,o.h,32,8,true);geo.translate(0,-o.h/2,0);const mat=new THREE.ShaderMaterial({uniforms:{c:{value:C(o.c??0xffe0b0)},op:{value:o.op??.25},t:{value:0}},transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,
 vertexShader:'varying vec2 vUv;varying vec3 vN;varying vec3 vV;void main(){vUv=uv;vN=normalize(normalMatrix*normal);vec4 mv=modelViewMatrix*vec4(position,1.);vV=normalize(-mv.xyz);gl_Position=projectionMatrix*mv;}',
 fragmentShader:'uniform vec3 c;uniform float op;uniform float t;varying vec2 vUv;varying vec3 vN;varying vec3 vV;void main(){float e=pow(abs(dot(vN,vV)),1.5);float v=smoothstep(0.,.6,vUv.y)*smoothstep(1.,.85,vUv.y);float s=.75+.25*sin(vUv.x*40.+t*.6)*sin(vUv.x*17.-t*.4);gl_FragColor=vec4(c*e*v*s*op,1.);}'});
 const m=new THREE.Mesh(geo,mat);m.userData.update=t=>{mat.uniforms.t.value=t};return m}

// Halo (sprite plan additif)
export function glow(c,s,op=.6){const m=new THREE.Sprite(new THREE.SpriteMaterial({map:dotTex(),color:C(c),transparent:true,opacity:op,blending:THREE.AdditiveBlending,depthWrite:false}));m.scale.setScalar(s);return m}

// Éclats projetés (pour la mue et les chaînes qui se brisent)
export function shards(o){const g=new THREE.Group();const list=[];const geo=new THREE.TetrahedronGeometry(1,0);for(let i=0;i<(o.n??26);i++){const m=new THREE.Mesh(geo,o.mat);const s=(o.s??.08)*(.5+Math.random());m.scale.set(s,s*.6,s*1.4);m.position.set((Math.random()-.5)*o.w,Math.random()*o.h,(Math.random()-.5)*o.d);const v=m.position.clone().setY(0).normalize().multiplyScalar(1.5+Math.random()*2.5).setY(1.5+Math.random()*3);list.push([m,v,V(Math.random()*8,Math.random()*8,0)]);g.add(m)}
 let age=0;g.userData.update=(t,dt)=>{age+=dt;list.forEach(([m,v,w])=>{v.y-=9*dt;m.position.addScaledVector(v,dt);if(m.position.y<0){m.position.y=0;v.multiplyScalar(.4);v.y*=-.3}m.rotation.x+=w.x*dt;m.rotation.y+=w.y*dt});g.visible=age<2.6;if(age>1.6)list.forEach(([m])=>m.scale.multiplyScalar(.96))};return g}
