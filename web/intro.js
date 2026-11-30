// Ouverture du jeu : le logo à chaque lancement, puis au premier lancement le prologue, le nom, l'apparence, la clé offerte et le mot d'adieu.
// Tout passe par l'API Web Animations (opacité, transformation, flou) : pas de saut, pas de transition « diapositive ».
const EASE='cubic-bezier(.22,.7,.12,1)',SOFT='cubic-bezier(.45,0,.2,1)';
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const anim=(el,kf,o)=>el.animate(kf,{fill:'both',easing:EASE,...o}).finished.catch(()=>{});
// braises qui montent lentement dans le noir
function embers(host){const cv=document.createElement('canvas');cv.className='in-embers';host.appendChild(cv);const g=cv.getContext('2d');let W=0,H=0,alive=true,k=1;const dpr=Math.min(2,devicePixelRatio||1);
 const size=()=>{W=cv.clientWidth;H=cv.clientHeight;cv.width=W*dpr;cv.height=H*dpr;g.setTransform(dpr,0,0,dpr,0,0)};size();addEventListener('resize',size);
 const P=[...Array(70)].map(()=>({x:Math.random(),y:Math.random(),v:.012+Math.random()*.03,s:.6+Math.random()*1.8,a:Math.random()*6.28,w:.3+Math.random()*.8,l:Math.random()}));let t0=performance.now();
 const loop=t=>{if(!alive)return;requestAnimationFrame(loop);const dt=Math.min(.05,(t-t0)/1000);t0=t;g.clearRect(0,0,W,H);
  for(const p of P){p.y-=p.v*dt;p.a+=dt*p.w;p.l+=dt*.15;if(p.y<-.05){p.y=1.05;p.x=Math.random()}const x=(p.x+Math.sin(p.a)*.012)*W,y=p.y*H;const f=Math.sin(p.l*3.14)*.5+.5;const al=(.15+.55*f)*Math.min(1,(1-p.y)*3)*k;
   const r=g.createRadialGradient(x,y,0,x,y,p.s*4);r.addColorStop(0,`rgba(255,196,120,${al})`);r.addColorStop(.35,`rgba(255,120,40,${al*.4})`);r.addColorStop(1,'rgba(255,90,20,0)');g.fillStyle=r;g.beginPath();g.arc(x,y,p.s*4,0,7);g.fill()}};requestAnimationFrame(loop);
 return{set level(v){k=v},stop(){alive=false;removeEventListener('resize',size);cv.remove()}}}
function stage(app){const d=document.createElement('div');d.className='intro';app.appendChild(d);return d}
// ---------- le logo (à chaque lancement) ----------
export async function logo(app){const d=stage(app);const em=embers(d);em.level=0;
 d.insertAdjacentHTML('beforeend',`<div class="in-logo"><div class="in-word">${[...'HEROES'].map(c=>`<span>${c}</span>`).join('')}</div><i class="in-line"></i><div class="in-sub">Le Hall des Neuf Bannières</div></div>`);
 const word=d.querySelector('.in-word'),L=[...word.children],line=d.querySelector('.in-line'),sub=d.querySelector('.in-sub'),box=d.querySelector('.in-logo');
 let skip=false;d.onclick=()=>{skip=true};
 const ramp=t0=>{const f=()=>{const u=Math.min(1,(performance.now()-t0)/2200);em.level=u;if(u<1)requestAnimationFrame(f)};f()};ramp(performance.now());
 anim(word,[{letterSpacing:'.62em',filter:'blur(2px)'},{letterSpacing:'.3em',filter:'blur(0)'}],{duration:2600});
 L.forEach((s,i)=>anim(s,[{opacity:0,transform:'translateY(14px) scale(1.06)',filter:'blur(14px)'},{opacity:1,transform:'none',filter:'blur(0)'}],{duration:1500,delay:180+i*95}));
 L.forEach((s,i)=>anim(s,[{backgroundPosition:'220% 0, 0 0'},{backgroundPosition:'-120% 0, 0 0'}],{duration:1300,delay:1200+i*130,easing:SOFT}));
 anim(line,[{transform:'scaleX(0)',opacity:0},{transform:'scaleX(1)',opacity:1}],{duration:1400,delay:1000});
 await anim(sub,[{opacity:0,transform:'translateY(6px)',filter:'blur(6px)'},{opacity:1,transform:'none',filter:'blur(0)'}],{duration:1200,delay:1500});
 for(let i=0;i<10&&!skip;i++)await wait(80);
 const out=()=>{const t0=performance.now();const f=()=>{const u=Math.min(1,(performance.now()-t0)/1100);em.level=1-u;if(u<1)requestAnimationFrame(f)};f()};out();
 await anim(box,[{opacity:1,transform:'translateY(-50%) scale(1)',filter:'blur(0)'},{opacity:0,transform:'translateY(-50%) scale(1.045)',filter:'blur(12px)'}],{duration:1100,easing:SOFT});
 em.stop();box.remove();return d}
// ---------- texte sur fond noir, page par page ----------
async function pages(d,list,{last}={}){const em=embers(d);em.level=.55;const wrap=document.createElement('div');wrap.className='in-pages';d.appendChild(wrap);
 const hint=document.createElement('div');hint.className='in-hint';hint.textContent='Touche pour continuer';d.appendChild(hint);let tap=null;d.onclick=()=>tap&&tap();
 let hintShown=false;
 for(let p=0;p<list.length;p++){const pg=document.createElement('div');pg.className='in-page';pg.innerHTML=list[p].map(l=>`<p class="${l.cls||''}">${l.t}</p>`).join('');wrap.appendChild(pg);const P=[...pg.children];
  let fast=false;tap=()=>{fast=true};
  for(let i=0;i<P.length;i++){const dur=fast?250:1500;anim(P[i],[{opacity:0,transform:'translateY(10px)',filter:'blur(9px)'},{opacity:1,transform:'none',filter:'blur(0)'}],{duration:dur});
   const read=fast?120:Math.min(3400,900+P[i].textContent.length*42);await new Promise(r=>{const to=setTimeout(r,read);const prev=tap;tap=()=>{fast=true;clearTimeout(to);r()}})}
  if(!hintShown){hintShown=true;anim(hint,[{opacity:0},{opacity:.55}],{duration:900})}
  await new Promise(r=>{const to=setTimeout(r,fast?2600:3800);tap=()=>{clearTimeout(to);r()}});tap=null;
  if(p<list.length-1||!last)await anim(pg,[{opacity:1,filter:'blur(0)',transform:'none'},{opacity:0,filter:'blur(10px)',transform:'translateY(-8px)'}],{duration:900,easing:SOFT});
  pg.remove()}
 anim(hint,[{opacity:.55},{opacity:0}],{duration:500});d.onclick=null;
 const t0=performance.now();const f=()=>{const u=Math.min(1,(performance.now()-t0)/900);em.level=.55*(1-u);if(u<1)requestAnimationFrame(f);else em.stop()};f();await wait(900);wrap.remove();hint.remove()}
// ---------- encadré qui monte doucement ----------
async function panel(d,html){const p=document.createElement('div');p.className='in-panel';p.innerHTML=html;d.appendChild(p);d.scrollLeft=0;d.scrollTop=0;await anim(p,[{opacity:0,transform:'translateY(22px) scale(.985)',filter:'blur(8px)'},{opacity:1,transform:'none',filter:'blur(0)'}],{duration:1100});return p}
const close=p=>anim(p,[{opacity:1,transform:'none',filter:'blur(0)'},{opacity:0,transform:'translateY(-14px) scale(.99)',filter:'blur(8px)'}],{duration:700,easing:SOFT}).then(()=>p.remove());
export const PROLOGUE=[
 [{t:'Avant les portails, il n\'y avait qu\'un monde.'},{t:'Il s\'appelait Aëndor.'}],
 [{t:'Une nuit, quelque chose s\'est réveillé sous ses racines.'},{t:'On l\'appelle l\'Abîme.'}],
 [{t:'Pour lui échapper, sept dieux ont brisé le monde en mille éclats.'},{t:'Chaque éclat est devenu un portail.'}],
 [{t:'Une âme née d\'Aëndor y est dévorée en un souffle.'},{t:'Seules les âmes venues d\'ailleurs en reviennent.'}],
 [{t:'Alors les dieux sont allés en chercher une.'},{t:'La tienne.',cls:'gold'}]];
// ---------- le premier lancement, étape par étape (reprend où l'on s'était arrêté) ----------
export async function onboarding(app,api){const{st,persist}=api;let d=document.querySelector('.intro')||stage(app);d.style.opacity=1;
 const step=v=>api.act('onb',{step:v});
 if(!st.onb||st.onb<1){await pages(d,PROLOGUE);await step(1)}
 if(st.onb<2){const p=await panel(d,`<div class="in-k">Le registre du Hall</div><h3>Quel est ton nom ?</h3><p>Les guildes inscrivent chaque héros au registre. Ce nom te suivra jusqu'au bout.</p><input id="in-name" maxlength="16" placeholder="Ton nom de héros" autocomplete="off" spellcheck="false"><div class="in-err"></div><button class="in-btn" id="in-ok">Inscrire mon nom</button>`);
  const inp=p.querySelector('#in-name');setTimeout(()=>inp.focus(),50);
  await new Promise(res=>{let sending=false;const go=async()=>{if(sending)return;const v=inp.value.trim().replace(/[<>&"]/g,'').replace(/\s+/g,' ').slice(0,16);if(v.length<2){const e=p.querySelector('.in-err');e.textContent='Deux lettres au moins.';anim(inp,[{transform:'translateX(0)'},{transform:'translateX(-6px)'},{transform:'translateX(5px)'},{transform:'translateX(0)'}],{duration:320,easing:'ease-out'});return}sending=true;const r=await api.act('name',{name:v});sending=false;if(r&&r.error&&!st.named){p.querySelector('.in-err').textContent=r.error;return}res()};
   p.querySelector('#in-ok').onclick=go;inp.onkeydown=e=>{if(e.key==='Enter'){inp.blur();go()}}});
  await close(p);await step(2)}
 if(st.onb<3){await api.appearance(d);await step(3)}
 if(st.onb<3.5){d=document.querySelector('.intro')||stage(app);try{const M=await import('./ceremony.js');await M.ceremony(d,st,{sfx:api.sfx||(()=>{}),speech:async G=>{const p=await panel(d,`<div class="in-k">${G.cap} · capitaine</div><img class="cer-crest" src="${api.crest||''}" alt=""><h3>Bienvenue chez les ${G.n}, ${st.name}.</h3><p class="cer-motto">« ${G.m} »</p><p>Ton grimoire porte nos armes, désormais. Ici, on t'apprendra à ouvrir les portails. Et surtout à en revenir.</p><button class="in-btn" id="in-ok">Rejoindre les ${G.n}</button>`);p.classList.add('cer-panel');await new Promise(r=>p.querySelector('#in-ok').onclick=r);await close(p)}})}catch(e){console.warn(e)}await step(3.5)}
 if(st.onb<4){await api.tutorial(d);await step(4)}
 if(st.onb<5){d=document.querySelector('.intro')||stage(app);await pages(d,[[{t:'Ce butin est à toi.'},{t:'Le reste, il faudra le mériter.'}],[{t:'Chaque jour, le corbeau de ta guilde t\'apportera des clés.'},{t:'Équipe-toi. Monte de rang. Reviens vivant.'}],[{t:'Bonne chance, '+st.name+'.',cls:'gold big'}]],{last:true});await step(5)}
 await anim(d,[{opacity:1},{opacity:0}],{duration:900,easing:SOFT});d.remove()}
export {panel,close,pages,stage,anim,embers};
