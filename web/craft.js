// Phase 4 · l'atelier : forge, enchantement, recyclage, couveuse ; effets des grimoires, familiers et reliques.
// Toutes les valeurs viennent du document de conception (onglets Forge, Enchantement, Grimoires, Œufs et familiers, Reliques, Économie).
import * as D from './data.js';
import * as E from './engine.js';
const RI=r=>D.RARS.indexOf(r);const lerp=(a,b,t)=>a+(b-a)*t;const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
const uid=()=>Math.random().toString(36).slice(2,10)+Date.now().toString(36).slice(-4);
const H=36e5,MIN=6e4;
// ---------- familiers (onglet Familiers) ----------
export const FAMS=[['Lapin de garenne','E','Porte-bonheur',null,'Terre'],['Chiot des rues','E','Glaneur',null,'Terre'],['Renard roux','E','Fureteur','arme','Feu'],
 ['Husky des neiges','D',"Clé d'ombre",null,'Glace'],['Biche des bois','D','Porte-bonheur',null,'Végétal'],['Jackalope','D','Sixième sens',null,'Terre'],
 ['Loup gris','C','Fureteur','armure','Vent'],['Cheval de trait','C','Glaneur',null,'Terre'],['Renard argenté','C',"Clé d'ombre",null,'Glace'],
 ['Cerf des forêts','B','Fureteur','grimoire','Végétal'],['Loup noir','B','Fureteur','oeuf','Ténèbres'],['Kitsune à trois queues','B','Porte-bonheur',null,'Transformation'],
 ['Griffon des falaises','A','Sixième sens',null,'Vent'],['Cauchemar','A',"Clé d'ombre",null,'Ténèbres'],['Chien des enfers','A','Fureteur','arme','Feu'],
 ['Loup sanguinaire','S','Fureteur','arme','Sang'],['Licorne','S','Porte-bonheur',null,'Lumière'],['Péryton','S','Sixième sens',null,'Vent'],
 ['Pégase','M','Porte-bonheur',null,'Lumière'],['Dragon ancestral','M','Fureteur','grimoire','Feu'],['Kirin','M','Glaneur',null,'Foudre'],
 ['Fenrir, loup-roi des neiges','U',"Clé d'ombre",null,'Glace'],['Kyūbi, renard à neuf queues','U','Fureteur','choix','Feu'],['Destrier spectral','U','Sixième sens',null,'Mort']];
// force des familles : E, C, A, S, M, U du document ; D et B entre les colonnes voisines
const FAMV={'Fureteur':[.10,.15,.20,.25,.30,.40,.50,.60],'Porte-bonheur':[.01,.0175,.025,.0325,.04,.06,.09,.12],'Glaneur':[.05,.085,.12,.16,.20,.30,.40,.50],"Clé d'ombre":[1.1,1.175,1.25,1.325,1.4,1.6,1.8,2],'Sixième sens':[.02,.035,.05,.07,.09,.14,.19,.25]};
export function famEffect(f){const v=FAMV[f.family][RI(f.rar)];const tgt={arme:'armes',armure:'armures',grimoire:'grimoires',oeuf:'œufs',choix:'un type au choix chaque jour'}[f.target]||'';
 return{v,txt:f.family==='Fureteur'?`Tu trouves ${Math.round(v*200)} % plus souvent des ${tgt}`:f.family==='Porte-bonheur'?`Chaque objet trouvé a ${(v*100).toLocaleString('fr-FR')} % de chances de monter d'un tier`:f.family==='Glaneur'?`Tu ramènes ${Math.round(v*100)} % de matériaux en plus`:f.family==="Clé d'ombre"?`Tes chances de clé supérieure augmentent de ${Math.round((v-1)*100)} %`:`${(Math.round(v*1000)/10).toLocaleString('fr-FR')} % de chances qu'un 6e objet tombe du coffre`}}
// ---------- reliques (Les Sept et leurs effets) ----------
const RELV={Vaelor:[-.03,-.06,-.10,-.14,-.19,-.25,-.32,-.40],Isyra:[-.05,-.08,-.12,-.16,-.20,-.25,-.32,-.40],Myrr:[.05,.10,.15,.22,.30,.38,.48,.60],Orun:[.03,.05,.08,.11,.15,.19,.24,.30],Neyra:[-.05,-.10,-.15,-.20,-.27,-.34,-.42,-.50],Kaal:[.02,.04,.06,.09,.12,.16,.22,.30],Thessa:[.05,.10,.15,.20,.27,.34,.42,.50]};
const RELT={Vaelor:v=>`Tes forges durent ${Math.round(Math.abs(v)*100)} % moins longtemps`,Isyra:v=>`Tes enchantements coûtent ${Math.round(Math.abs(v)*100)} % de cristaux en moins`,Myrr:v=>`Tu gagnes ${Math.round(Math.abs(v)*100)} % d'XP en plus à la forge et à l'enchantement`,Orun:v=>`Tes ventes rapportent ${Math.round(Math.abs(v)*100)} % d'or en plus`,Neyra:v=>`Tes œufs mettent ${Math.round(Math.abs(v)*100)} % moins de temps à éclore`,Kaal:v=>`Après un échec, ${Math.round(Math.abs(v)*100)} % de chances de garder ta clé`,Thessa:v=>`Le recyclage te rend ${Math.round(Math.abs(v)*100)} % de matériaux en plus`};
const RELU={Vaelor:'+5 % de chances de forger en T3',Isyra:'1 enchantement sur 10 sort directement en force V',Myrr:'Chaque parchemin trouvé compte double',Orun:'Salaire de guilde +25 %',Neyra:"1 œuf sur 5 donne des jumeaux",Kaal:"1 fois par jour, un échec ne compte pas et le portail est relancé",Thessa:'Recycler un objet forgé rend autant qu’un objet trouvé'};
export function relEffect(r){const v=RELV[r.god][RI(r.rar)];return{v,txt:RELT[r.god](v)+(r.rar==='U'?' · '+RELU[r.god]:'')}}
const eqd=(st,slot)=>E.byId(st,st.equip[slot]);
const rel=(st,god)=>{const r=eqd(st,'relique');return r&&r.god===god?RELV[god][RI(r.rar)]:0};
const relU=(st,god)=>{const r=eqd(st,'relique');return!!(r&&r.god===god&&r.rar==='U')};
// ---------- recettes ----------
export function recipe(type,kind){const w=kind==='arme'||kind==='plan_arme';const two=w&&D.WEAPONS.find(x=>x[0]===type)[2]==='2h';const wood=['arc','baton','arbalete','baguette'].includes(type);
 if(w){const[a,b]=two?[10,4]:[6,2];return wood?{bois:a,metal:b}:{metal:a,bois:b}}const slot=D.ARMORS.find(x=>x[0]===type)[2];return slot==='tete'?{metal:4,cuir:2}:slot==='torse'?{metal:5,cuir:5}:{metal:3,cuir:5}}
export const have=(st,fam,rar)=>st.mats[fam+':'+rar]||0;
export function canForge(st,plan){const r=recipe(plan.type,plan.kind);return Object.entries(r).every(([f,q])=>have(st,f,plan.rar)>=q)}
// ---------- forge ----------
const BASE_T={E:5*MIN,D:15*MIN,C:45*MIN,B:2*H,A:5*H,S:10*H,M:24*H,U:48*H};
const XP={E:10,D:25,C:60,B:150,A:400,S:1000,M:2500,U:6000};
export const xpNeed=l=>Math.round(2.5*Math.pow(l,1.5));
export function skill(st,k){st[k]=st[k]||{lvl:1,xp:0,jobs:[]};if(!st[k].jobs)st[k].jobs=[];return st[k]}
function gainXP(st,k,xp){const s=skill(st,k);xp=Math.round(xp*(1+rel(st,'Myrr')));s.xp+=xp;let ups=0;while(s.lvl<100&&s.xp>=xpNeed(s.lvl)){s.xp-=xpNeed(s.lvl);s.lvl++;ups++}return{xp,ups,lvl:s.lvl}}
export const forgeSlots=l=>l>=80?3:l>=40?2:1;
export function forgeTime(st,rar){const l=skill(st,'forge').lvl;const mult=lerp(2,.25,(l-1)/99);return Math.round(BASE_T[rar]*mult*(1+rel(st,'Vaelor')))}
export function startForge(st,planId,now){const f=skill(st,'forge');if(f.jobs.length>=forgeSlots(f.lvl))return{error:'Tous tes emplacements de forge sont occupés.'};const plan=E.byId(st,planId);if(!plan||!plan.kind.startsWith('plan'))return{error:'Plan introuvable.'};
 if(!canForge(st,plan))return{error:'Il te manque des matériaux.'};for(const[fm,q]of Object.entries(recipe(plan.type,plan.kind))){st.mats[fm+':'+plan.rar]-=q}
 st.inv=st.inv.filter(i=>i.id!==planId);const job={id:uid(),kind:plan.kind==='plan_arme'?'arme':'armure',type:plan.type,rar:plan.rar,name:plan.name.replace('Plan : ',''),start:now,end:now+forgeTime(st,plan.rar)};f.jobs.push(job);return{job}}
export function finishForge(st,jobId,now){const f=skill(st,'forge');const j=f.jobs.find(x=>x.id===jobId);if(!j||now<j.end)return null;f.jobs=f.jobs.filter(x=>x!==j);
 const k=(f.lvl-1)/99;let w=[lerp(70,40,k),lerp(25,40,k),lerp(5,20,k)];if(relU(st,'Vaelor')){w[2]+=5;w[0]-=5}let x=Math.random()*100,tier=1;if(x>=w[0])tier=x<w[0]+w[1]?2:3;
 const it=E.makeGear(j.kind,j.rar,j.rar==='U'?0:tier,{forged:true,date:now,portal:'ta forge'},j.type);st.inv.push(it);const g=gainXP(st,'forge',XP[j.rar]);return{it,...g}}
export const speedUp=(st,jobId,now)=>{const j=skill(st,'forge').jobs.find(x=>x.id===jobId);if(j)j.end=now}
// ---------- parchemins ----------
export function readScroll(st,id){const it=E.byId(st,id);if(!it||it.kind!=='parchemin')return null;st.inv=st.inv.filter(i=>i!==it);const k=it.sub==='forgeron'?'forge':'ench';return{k,...gainXP(st,k,5*XP[it.rar]*(relU(st,'Myrr')?2:1))}}
// ---------- enchantement ----------
export function slotsOf(it){if(it.rar==='U')return 0;const b={E:1,D:1,C:2,B:2,A:3,S:3,M:4}[it.rar];return E.isTwoHand(it)?b*2:b}
const CRY={E:2,D:3,C:4,B:5,A:6,S:8,M:10};
export function enchCost(st,it){return{cry:Math.max(1,Math.round(CRY[it.rar]*(1+rel(st,'Isyra')))),gold:Math.round(({E:20,D:60,C:180,B:550,A:1600,S:5000,M:15000})[it.rar]*.1)}}
const ELEM=['Feu','Eau','Vent','Terre','Foudre'];const ADV=['Glace','Végétal','Épines','Fil','Mercure','Sang','Miroir','Transformation','Lumière','Ténèbres','Mort','Espace'];
export const DOM={Feu:['Végétal','Glace','Fil'],Eau:['Feu','Terre'],Vent:['Épines','Sang'],Terre:['Foudre','Mercure'],Foudre:['Eau','Vent'],Glace:['Eau','Vent'],Végétal:['Terre','Eau'],Épines:['Transformation','Végétal'],Fil:['Transformation','Miroir'],Mercure:['Feu','Épines'],Lumière:['Ténèbres','Mort'],Ténèbres:['Lumière','Espace'],Espace:['Miroir','Terre'],Miroir:['Lumière','Foudre'],Transformation:['Fil','Sang'],Sang:['Végétal','Mort'],Mort:['Végétal','Sang']};
const SIG={Espace:['Brèche','sur les portails 1 ou 2 rangs au-dessus du tien',3,8],Ténèbres:['Néant','ton écart compte +1 quand il est négatif',1,1],Lumière:['Éclat','sur tous les portails',1,3],Miroir:['Reflet','copie ta meilleure Affinité sur une deuxième nature',1,3],'Anti-magie':['Rupture','sur les portails S et plus',5,10]};
// catalogue : [clé, nom, cible (arme/armure/both), niveau, min, max, besoin de nature, description]
const BASEC=[['aff','Affûtage','arme',1,.5,1.5,0,'sur tous les portails'],['rob','Robustesse','armure',10,.5,1.5,0,'sur tous les portails'],['ael','Affinité élémentaire','both',20,1,3,ELEM,'si le portail a cette nature'],['aud','Audace','arme',35,1,4,0,'sur les portails d’un rang supérieur au tien'],['per','Persévérance','armure',50,1,3,0,'après un échec, sur le portail suivant (cumul max 3 échecs)'],['aav','Affinité avancée','both',65,1,3,ADV,'si le portail a cette nature'],['mai','Maîtrise','both',80,1,3,0,'sur tous les portails'],['tra','Transcendance','arme',100,2,5,0,'sur tous les portails, un seul par héros']];
const GRIM_MAXF={E:3,D:3,C:3,B:3,A:4,S:4,M:5,U:5};
export function catalogue(st,it){const l=skill(st,'ench').lvl;const kind=it.kind;const out=[];
 for(const[k,n,t,lv,a,b,nat,d]of BASEC){if(t!=='both'&&t!==kind)continue;let lock=l<lv?`Niveau ${lv}`:'';if(k==='tra'&&heroHas(st,'tra'))lock='Déjà sur un objet';out.push({k,n,a,b,nat,d,lock,src:'base'})}
 const g=eqd(st,'grimoire');if(g){const N=g.nature;out.push({k:'sce',n:'Sceau de '+N,a:2,b:6,nat:[N],fix:N,d:'dans les portails de cette nature',src:'grim',maxF:GRIM_MAXF[g.rar]});
  const dom=N==='Anti-magie'?D.NATURES:DOM[N]||[];out.push({k:'asc',n:'Ascendant ('+N+')',a:1,b:4,fix:N,d:'dans les portails des natures que '+N.toLowerCase()+' domine : '+dom.join(', '),src:'grim',maxF:GRIM_MAXF[g.rar]});
  if(RI(g.rar)>=5&&SIG[N]){const[sn,sd,a,b]=SIG[N];out.push({k:'sig',n:sn+' ('+N+')',a,b,fix:N,d:sd,src:'grim',maxF:GRIM_MAXF[g.rar]})}}
 return out}
function heroHas(st,k){return Object.values(st.equip).some(id=>{const e=E.byId(st,id);return e&&(e.ench||[]).some(x=>x.k===k)})||st.inv.some(e=>(e.ench||[]).some(x=>x.k===k))}
const FORCE=[[50,30,15,5,0],[30,30,25,12,3],[15,25,30,20,10],[5,15,30,30,20]];
// qualité maximale débloquée par le niveau d'enchantement (décision du 30/11) : II au niv. 10, III au 25, IV au 50, V au 75
export const FORCE_LVL=[1,10,25,50,75];
export const maxForce=l=>FORCE_LVL.filter(x=>l>=x).length;
export function enchant(st,itemId,key,nature){const it=E.byId(st,itemId);if(!it)return{error:'Objet introuvable.'};if((it.ench||[]).length>=slotsOf(it))return{error:'Tous les emplacements sont pris.'};
 const c=catalogue(st,it).find(x=>x.k===key);if(!c||c.lock)return{error:'Enchantement indisponible.'};const cost=enchCost(st,it);if(have(st,'cristal',it.rar)<cost.cry)return{error:'Il te manque des cristaux.'};if(st.gold<cost.gold)return{error:"Il te manque de l'or."};
 st.mats['cristal:'+it.rar]-=cost.cry;st.gold-=cost.gold;const l=skill(st,'ench').lvl;const row0=FORCE[Math.min(3,Math.floor((l-1)/25))];const mf=maxForce(l);const row=row0.map((p,i)=>i<mf?p:0);const tot=row.reduce((a,b)=>a+b,0)||1;let x=Math.random()*tot,f=1;for(let i=0;i<5;i++){if(x<row[i]){f=i+1;break}x-=row[i]}
 if(it.rar==='M'||(relU(st,'Isyra')&&Math.random()<.1))f=5;if(c.maxF)f=Math.min(f,c.maxF);const v=Math.round(lerp(c.a,c.b,(f-1)/4)*10)/10;const nat=c.fix||nature||null;
 it.ench=it.ench||[];it.ench.push({k:key,n:c.n.replace(/ \(.*\)$/,'')+(nat&&!c.fix?' : '+nat:''),f,v,nat,cry:cost.cry});const g=gainXP(st,'ench',XP[it.rar]);return{f,v,name:c.n,...g}}
const ROMAN=['','I','II','III','IV','V'];export const roman=f=>ROMAN[f];
// ---------- bonus de réussite d'un portail (plafond +20) ----------
const NATRAR={Feu:0,Eau:0,Vent:0,Terre:0,Foudre:1,Glace:1,Végétal:1,Épines:1,Fil:1,Mercure:2,Sang:2,Miroir:2,Transformation:2,Lumière:3,Ténèbres:3,Mort:3,Espace:4,'Anti-magie':4};
const TREFLE={E:2,D:3,C:4,B:5,A:6,S:8,M:10,U:12};
export function portalBonus(st,portal){const nats=new Set([portal.nature,portal.aura].filter(Boolean));const hero=D.LETTERS.indexOf(E.rankOf(E.power(st)));const pl=D.LETTERS.indexOf(portal.letter);const lines=[];let tot=0;let neant=false;
 const add=(v,why)=>{if(v>0){tot+=v;lines.push([why,v])}};
 const gear=['tete','torse','jambes','main1','main2'].map(s=>st.equip[s]).filter((v,i,a)=>v&&a.indexOf(v)===i).map(id=>E.byId(st,id)).filter(Boolean);
 const g=eqd(st,'grimoire');let bestAff=null;
 for(const it of gear){for(const e of it.ench||[]){let v=0;
  if(['aff','rob','mai','tra'].includes(e.k))v=e.v;else if((e.k==='ael'||e.k==='aav'||e.k==='sce')&&nats.has(e.nat)){v=e.v}else if(e.k==='aud'&&pl>hero)v=e.v;else if(e.k==='per')v=e.v*Math.min(3,st.failStreak||0);
  else if(e.k==='asc'){const dom=e.nat==='Anti-magie'?D.NATURES:DOM[e.nat]||[];if([...nats].some(n=>dom.includes(n)))v=e.nat==='Anti-magie'?e.v/2:e.v}
  else if(e.k==='sig'){if(e.nat==='Espace'&&pl-hero>=1&&pl-hero<=2)v=e.v;if(e.nat==='Lumière')v=e.v;if(e.nat==='Anti-magie'&&pl>=5)v=e.v;if(e.nat==='Ténèbres')neant=true;if(e.nat==='Miroir')v=0}
  if((e.k==='ael'||e.k==='aav')&&(!bestAff||e.v>bestAff.v))bestAff=e;add(v,e.n+' '+roman(e.f))}
  if(it.rar==='U'&&it.nature&&nats.has(it.nature))add(4,'Bénédiction de '+it.name)}
 if(bestAff&&gear.some(it=>(it.ench||[]).some(e=>e.k==='sig'&&e.nat==='Miroir'))&&!nats.has(bestAff.nat)&&nats.size)add(bestAff.v,'Reflet');
 if(g&&nats.has(g.nature))add(TREFLE[g.rar]+(NATRAR[g.nature]||0),'Résonance du grimoire de '+g.nature);
 return{total:Math.min(20,Math.round(tot*10)/10),raw:tot,lines,neant}}
// bonus connu avant l'ouverture (sans nature)
export function knownBonus(st,letter){return portalBonus(st,{letter,nature:null,aura:null})}
// ---------- recyclage ----------
export function recycleYield(st,it){if(it.kind!=='arme'&&it.kind!=='armure')return null;const r=recipe(it.type,it.kind);const forged=it.origin&&it.origin.forged&&!relU(st,'Thessa');const k=(forged?.3:.6)*(1+rel(st,'Thessa'));
 const out={};for(const[f,q]of Object.entries(r))out[f]=Math.max(1,Math.round(q*k));const cry=Math.floor((it.ench||[]).reduce((s,e)=>s+(e.cry||0),0)*.5);if(cry)out.cristal=cry;return out}
export function recycle(st,id){const it=E.byId(st,id);if(!it||E.equippedIn(st,id).length)return null;const y=recycleYield(st,it);if(!y)return null;st.inv=st.inv.filter(i=>i!==it);for(const[f,q]of Object.entries(y))st.mats[f+':'+it.rar]=(st.mats[f+':'+it.rar]||0)+q;return{rar:it.rar,y}}
// ---------- couveuse ----------
export function incubSlots(st){const l=D.LETTERS.indexOf(E.rankOf(E.power(st)));return l>=5?4:l>=4?3:l>=2?2:1}
export function incubate(st,eggId,now){st.incub=st.incub||[];if(st.incub.length>=incubSlots(st))return{error:'La couveuse est pleine.'};const egg=E.byId(st,eggId);if(!egg||egg.kind!=='oeuf')return{error:'Œuf introuvable.'};
 st.inv=st.inv.filter(i=>i!==egg);const dur=(12+Math.random()*60)*H*(1+rel(st,'Neyra'));const slot={id:uid(),egg,start:now,end:now+dur};st.incub.push(slot);return{slot}}
export function hatch(st,slotId,now){st.incub=st.incub||[];const s=st.incub.find(x=>x.id===slotId);if(!s||now<s.end)return null;st.incub=st.incub.filter(x=>x!==s);
 const pool=FAMS.filter(f=>f[1]===s.egg.rar);const f=pool[Math.floor(Math.random()*pool.length)];const mk=()=>({id:uid(),kind:'familier',rar:f[1],name:f[0],family:f[2],target:f[3],nature:f[4],origin:{portal:'ta couveuse',date:now}});
 const out=[mk()];if(relU(st,'Neyra')&&Math.random()<.2)out.push(mk());st.inv.push(...out);return{fams:out}}
// ---------- équiper grimoire, familier, relique ----------
export function equipSpecial(st,id){const it=E.byId(st,id);if(!it)return;const slot={grimoire:'grimoire',familier:'familier',relique:'relique'}[it.kind];if(slot)st.equip[slot]=id;return slot}
// ---------- inventaire ----------
export const capacity=st=>30+10*D.LETTERS.indexOf(E.rankOf(E.power(st)));
// les matériaux ne prennent pas de place (décision du 29/11) : ils sont dans la réserve de la forge
// familiers (pension) et grimoires (bibliothèque) ne prennent pas de place dans le sac
export function used(st){const eq=new Set(Object.values(st.equip));return st.inv.filter(i=>!eq.has(i.id)&&i.kind!=='familier'&&i.kind!=='grimoire').length}
