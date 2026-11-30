// Heroes · moteur : état du joueur, tirages, clés, rangs. Sauvegarde locale (mode démo) ; Firebase arrive en phase 6.
import * as D from './data.js';
const KEY='heroes_save_v1';
let R=Math.random;export const setRandom=f=>{R=f};
const pick=a=>a[Math.floor(R()*a.length)];
const wpick=list=>{const tot=list.reduce((s,x)=>s+x[1],0);let x=R()*tot;for(const it of list){if((x-=it[1])<0)return it[0]}return list[list.length-1][0]};
const rint=(a,b)=>a+Math.floor(R()*(b-a+1));
const uid=()=>Math.random().toString(36).slice(2,10)+Date.now().toString(36).slice(-4);

// ---------- rangs et paliers ----------
export function rankOf(power){let r='E';for(const[k,v]of D.RANKS)if(power>=v)r=k;return r}
// palier caché (1..19) et position (0..1)
export function scoreOf(power){const i=D.RANKS.findIndex(([k])=>k===rankOf(power));const lo=D.RANKS[i][1],hi=i+1<D.RANKS.length?D.RANKS[i+1][1]:30000;
 if(i<=4){const L=D.RANKS[i][0];const P=D.POWER[L];const b=[lo,5*P[1][0],5*P[2][0],hi];const sub=power>=b[2]?2:power>=b[1]?1:0;const pos=Math.min(1,(power-b[sub])/(b[sub+1]-b[sub]));return{palier:i*3+sub+1,pos,score:i*3+sub+1+pos}}
 const pal=16+(i-5);const pos=Math.min(1,(power-lo)/(hi-lo));return{palier:pal,pos,score:pal+pos}}
export function rankProgress(power){const i=D.RANKS.findIndex(([k])=>k===rankOf(power));const lo=D.RANKS[i][1],hi=i+1<D.RANKS.length?D.RANKS[i+1][1]:null;return{rank:D.RANKS[i][0],next:hi?D.RANKS[i+1][0]:null,lo,hi,frac:hi?(power-lo)/(hi-lo):1}}
export function portalNumber(letter,variant){const i=D.LETTERS.indexOf(letter);if(i<=4)return i*3+({'-':0,'':1,'+':2}[variant])+1;return 16+(i-5)}
export function successChance(power,portalNo,bonus=0,neant=false){let g=scoreOf(power).score-portalNo;if(neant&&g<0)g=Math.min(0,g+1);let base;const T=D.SUCCESS;
 if(g>=T[0][0])base=T[0][1];else if(g<=T[T.length-1][0])base=T[T.length-1][1];else{for(let k=0;k<T.length-1;k++){const[a,pa]=T[k],[b,pb]=T[k+1];if(g<=a&&g>=b){base=pb+(pa-pb)*(g-b)/(a-b);break}}}
 if(g>=5)return 100;return Math.max(1,Math.min(99,base+Math.min(20,bonus)))}

// ---------- objets ----------
const LIDX=l=>D.LETTERS.indexOf(l);const RI=r=>D.RARS.indexOf(r);
export function itemName(it){if(it.rar==='U')return(it.kind==='arme'?D.UNIQ_W:D.UNIQ_A)[it.type];if(it.rar==='M')return(it.kind==='arme'?D.MYTH_W:D.MYTH_A)[it.type];const[n,c]=D.LEX[it.style];return pick(n)+' '+pick(c)}
export const typeLabel=it=>{const t=(it.kind==='arme'||it.kind==='plan_arme'?D.WEAPONS:D.ARMORS).find(x=>x[0]===it.type);return t?t[1]:''};
export const isTwoHand=it=>it.kind==='arme'&&D.WEAPONS.find(x=>x[0]===it.type)[2]==='2h';
export const slotOf=it=>it.kind==='armure'?D.ARMORS.find(x=>x[0]===it.type)[2]:'main';
function rollTier(variant){return wpick([[1,D.TIER_W[variant][0]],[2,D.TIER_W[variant][1]],[3,D.TIER_W[variant][2]]])}
function rollPower(rar,tier,two){const[a,b]=D.POWER[rar][tier-1];return rint(a,b)*(two?2:1)}
export function makeGear(kind,rar,tier,origin,forceType){const it={id:uid(),kind,rar,tier:rar==='U'?0:tier,origin};const list=kind==='arme'?D.WEAPONS:D.ARMORS;it.type=forceType||pick(list)[0];
 it.style=rar==='U'?null:pick(D.STYLES);it.power=rollPower(rar,tier||1,isTwoHand(it));it.name=itemName(it);it.slots=rar==='U'?0:({E:1,D:1,C:2,B:2,A:3,S:3,M:4}[rar])*(isTwoHand(it)?2:1);it.ench=[];return it}
function rollRarity(letter){return wpick(D.RAR_TABLE[letter])}
function rollJackpot(letter){const li=LIDX(letter);const base=Math.min(li,5);if(R()<D.JACKPOT_U)return'U';for(let k=D.JACKPOT.length-1;k>=0;k--){const[g,p]=D.JACKPOT[k];if(R()<p){const ri=Math.min(6,base+g);if(ri>base)return D.RARS[ri]}}return null}
// un objet du butin
export function rollItem(letter,variant,origin,famE=null){const fam_=famE;if(R()<D.U_FLAT){const it=makeGear(R()<1/3?'arme':'armure','U',0,origin);it.uflat=true;return it}const jp=rollJackpot(letter);
 if(jp){const kind=R()<1/3?'arme':'armure';const it=makeGear(kind,jp,jp==='U'?0:rollTier(variant),origin);it.jackpot=true;return it}
 let TW=D.TYPE_W;if(fam_&&fam_.family==='Fureteur'){const t=fam_.target;TW=TW.map(([k,w])=>[k,k===t?w*(1+2*fam_.v):w])}
 const type=wpick(TW);
 if(type==='oeuf')return{id:uid(),kind:'oeuf',rar:wpick(D.EGG_T),hidden:true,name:'Œuf mystère',origin};
 let rar=rollRarity(letter);if(rar==='U')rar='M';
 if(type==='mat'){const fam=pick(Object.keys(D.MATS));const[a,b]=D.MAT_QTY[letter];const q=rint(a,b);return{kind:'mat',fam,rar,qty:fam_&&fam_.family==='Glaneur'?Math.round(q*(1+fam_.v)):q,name:D.MATS[fam][D.RARS.indexOf(rar)],origin}}
 if(type==='arme'||type==='armure'){let tier=rollTier(variant);if(fam_&&fam_.family==='Porte-bonheur'&&R()<fam_.v&&tier<3)tier++;return makeGear(type,rar,tier,origin)}
 if(type==='plan_arme'||type==='plan_armure'){const list=type==='plan_arme'?D.WEAPONS:D.ARMORS;const t=pick(list);return{id:uid(),kind:type,rar,type:t[0],name:'Plan : '+t[1],origin}}
 if(type==='parchemin'){const f=R()<.5;return{id:uid(),kind:'parchemin',sub:f?'forgeron':'enchanteur',rar,name:'Parchemin '+(f?'de forgeron':"d'enchanteur"),origin}}
 if(type==='grimoire'){const nat=wpick(D.GRIM_NAT);return{id:uid(),kind:'grimoire',rar,nature:nat,name:'Grimoire '+(/^[AEIOUÉÈ]/.test(nat)?"d'":'de ')+nat,origin}}
 if(type==='relique'){const g=pick(D.GODS);const n=g[2][D.RARS.indexOf(rar)];return{id:uid(),kind:'relique',rar,god:g[0],name:n+' '+(/^[AEIOUÉÈ]/.test(g[0])?"d'":'de ')+g[0],origin}}}
// la nature du prochain portail de chaque lettre est connue d'avance (décision du 29/11 : visible sur la clé)
export function peekPortal(st,letter){st.nextP=st.nextP||{};if(!st.nextP[letter])st.nextP[letter]=portalName();return st.nextP[letter]}
function takePortal(st,letter){const p=peekPortal(st,letter);st.nextP[letter]=portalName();return p}
export function portalName(){const nat=pick(Object.keys(D.PLACE_TYPES));const[t,g]=pick(D.PLACE_TYPES[nat]);const nat2=pick(Object.keys(D.PLACES));return{name:t+' '+pick(D.PLACES[nat2]),nature:nat,aura:nat2,g}}

// ---------- état ----------
export function newState(name='Kaelen'){const o={portal:'Dotation de la guilde',date:Date.now()};const st={v:1,name,guild:Math.floor(Math.random()*9),created:Date.now(),gold:150,keys:{E:5},lastKeyCheck:Date.now(),day:{d:today(),n:0},inv:[],mats:{},equip:{},stats:{portals:0,success:0},seen:{}};
 const g=[makeGear('arme','E',1,o,'epee_courte'),makeGear('arme','E',1,o,'bouclier'),makeGear('armure','E',1,o,'capuche'),makeGear('armure','E',1,o,'gilet'),makeGear('armure','E',1,o,'pantalon')];
 st.equip={main1:g[0].id,main2:g[1].id,tete:g[2].id,torse:g[3].id,jambes:g[4].id};st.inv.push(...g);return st}
export const today=(t=Date.now())=>{const d=new Date(t);return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()};
export function load(){try{const s=JSON.parse(localStorage.getItem(KEY));if(s&&s.v===1){if(s.guild==null)s.guild=Math.floor(Math.random()*9);return s}}catch(e){}return null}
export function save(st){try{localStorage.setItem(KEY,JSON.stringify(st))}catch(e){}}
export function reset(){try{localStorage.removeItem(KEY)}catch(e){}}
export const byId=(st,id)=>st.inv.find(i=>i.id===id);
export function power(st){let p=0;for(const s of['tete','torse','jambes','main1','main2']){const it=byId(st,st.equip[s]);if(it&&!(s==='main2'&&st.equip.main2===st.equip.main1))p+=it.power}return p}
// clés distribuées par le corbeau aux heures fixes, de la lettre du rang
export function claimKeys(st,now=Date.now()){const letter=rankOf(power(st));let n=0;const t0=new Date(st.lastKeyCheck);const days=Math.min(30,Math.ceil((now-st.lastKeyCheck)/864e5)+1);
 for(let d=0;d<days;d++){const base=new Date(t0.getFullYear(),t0.getMonth(),t0.getDate()+d);for(const[h,m]of D.KEY_HOURS){const t=new Date(base.getFullYear(),base.getMonth(),base.getDate(),h,m).getTime();if(t>st.lastKeyCheck&&t<=now)n++}}
 if(n){st.keys[letter]=(st.keys[letter]||0)+n}st.lastKeyCheck=now;if(st.day.d!==today(now))st.day={d:today(now),n:0};return n}
export function nextKeyTime(now=Date.now()){const d=new Date(now);for(let k=0;k<2;k++)for(const[h,m]of D.KEY_HOURS){const t=new Date(d.getFullYear(),d.getMonth(),d.getDate()+k,h,m).getTime();if(t>now)return t}return now}
// ouvrir un portail
export function openPortal(st,letter,now=Date.now(),mods={}){if(!(st.keys[letter]>0))return{error:'Pas de clé '+letter};if(st.day.d!==today(now))st.day={d:today(now),n:0};if(!mods.tuto&&st.day.n>=D.DAILY_MAX)return{error:'Tu as déjà ouvert 5 portails aujourd\'hui.'};
 // mods.tuto : la clé offerte du tutoriel, réussite garantie, hors limite du jour (à valider côté serveur en phase 6, une seule fois par joueur)
 st.keys[letter]--;if(!mods.tuto)st.day.n++;st.stats.portals++;const variant=LIDX(letter)<=4?pick(['-','','+']):'';const no=portalNumber(letter,variant);const pw=power(st);const pn=takePortal(st,letter);const bo=mods.bonus?mods.bonus({letter,nature:pn.nature,aura:pn.aura}):{total:0,lines:[]};const chance=successChance(pw,no,bo.total,bo.neant);
 const res={letter,variant,label:letter+(variant==='-'?'−':variant),no,chance,bonus:bo,...pn,success:mods.tuto?true:R()*100<chance,items:[],keys:[]};if(mods.tuto)res.chance=100;
 // portail béni : annoncé à l'ouverture, réussite assurée, un objet de la lettre au-dessus
 if(!mods.tuto&&R()<D.BLESSED){res.blessed=true;res.success=true}
 if(!res.success&&mods.kaalU&&st.kaalDay!==today(now)){st.kaalDay=today(now);res.kaalRelaunch=true;res.success=R()*100<chance}
 if(!res.success){st.failStreak=(st.failStreak||0)+1;if(mods.kaal&&R()<mods.kaal){st.keys[letter]=(st.keys[letter]||0)+1;res.keptKey=true}}else st.failStreak=0;
 if(res.success){st.stats.success++;const origin={portal:pn.name,date:now,nature:pn.nature,g:pn.g};
  // page cachée des Mythiques : on compte les portails réussis avec l'objet équipé
  for(const id of new Set(Object.values(st.equip))){const e=byId(st,id);if(e)e.wins=(e.wins||0)+1}const fam=mods.fam||null;const n=5+(fam&&fam.family==='Sixième sens'&&R()<fam.v?1:0);res.sixth=n>5;for(let i=0;i<n;i++)res.items.push(rollItem(letter,variant,origin,fam));
  if(res.blessed){const ri=Math.min(LIDX(letter)+1,6);const it=makeGear(R()<1/3?'arme':'armure',D.RARS[ri],rollTier(variant),origin);it.blessed=true;res.items[0]=it}
  for(const[g,p0]of D.SUPKEY){const p=p0*(fam&&fam.family==="Clé d'ombre"?fam.v:1);if(R()<p){const L=D.LETTERS[Math.min(8,LIDX(letter)+g)];res.keys.push(L);st.keys[L]=(st.keys[L]||0)+1}}
  for(const it of res.items){if(it.rar==='U'&&it.id)it.chron=[{who:st.name,date:now,how:'trouvé dans '+pn.name}];if(it.kind==='mat'){const k=it.fam+':'+it.rar;st.mats[k]=(st.mats[k]||0)+it.qty}else st.inv.push(it);st.seen[it.rar]=1}}
 res.maxRar=res.items.reduce((m,i)=>Math.max(m,D.RARS.indexOf(i.rar)),0);return res}
// équiper
export function reqRank(it){return D.LETTERS[Math.max(0,Math.min(RI(it.rar)-2,5))]}
export function canEquip(st,it){return LIDX(rankOf(power(st)))>=LIDX(reqRank(it))}
export function equip(st,id){const it=byId(st,id);if(!it||(it.kind!=='arme'&&it.kind!=='armure'))return;if(st.inv&&st.equip&&!canEquip(st,it))return false;
 if(it.kind==='armure'){st.equip[slotOf(it)]=id;return}
 if(isTwoHand(it)){st.equip.main1=id;st.equip.main2=id;return}
 const m1=byId(st,st.equip.main1),m2=byId(st,st.equip.main2);if(m1&&isTwoHand(m1)){st.equip.main1=id;st.equip.main2=null;return}
 if(!m1){st.equip.main1=id;return}if(!m2){st.equip.main2=id;return}
 if(m2.power<=m1.power)st.equip.main2=id;else st.equip.main1=id}
export function equippedIn(st,id){return Object.entries(st.equip).filter(([s,v])=>v===id).map(([s])=>s)}
// quel serait le gain si on équipait cet objet ?
export function gainIf(st,id){const it0=byId(st,id);if(it0&&!canEquip(st,it0))return 0;const copy={inv:st.inv,equip:{...st.equip}};equip(copy,id);return power(copy)-power(st)}
// équiper automatiquement le meilleur (pour la simulation)
export function autoEquip(st){st.inv=st.inv.filter(it=>!((it.kind==='arme'||it.kind==='armure')&&!equippedIn(st,it.id).length&&gainIf(st,it.id)<=0&&it.rar!=='U'&&it.rar!=='M'));let improved=true;while(improved){improved=false;let best=null,bg=0;for(const it of st.inv){if((it.kind==='arme'||it.kind==='armure')&&!equippedIn(st,it.id).length){const g=gainIf(st,it.id);if(g>bg){bg=g;best=it}}}if(best){equip(st,best.id);improved=true}}}
