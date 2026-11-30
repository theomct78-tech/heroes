// Toutes les actions qui modifient une partie, en un seul endroit.
// Le même fichier tourne sur le serveur (Cloud Functions, autorité) et dans le navigateur en mode local (aperçu hors ligne).
// En ligne, le navigateur n'applique jamais une action lui-même : il envoie { type, args } et reçoit la partie à jour.
// Le serveur ne fait confiance à rien de ce que dit le client : identifiants vérifiés, horloge du serveur, tirages côté serveur.
import * as D from './data.js';
import * as E from './engine.js';
import * as K from './craft.js';
import * as Q from './quests.js';
import * as SH from './shop.js';
export class UserError extends Error{constructor(m){super(m);this.user=true}}
const no=m=>{throw new UserError(m)};
const isGear=it=>it&&(it.kind==='arme'||it.kind==='armure');
const own=(st,id)=>{const it=typeof id==='string'&&E.byId(st,id);if(!it)no("Cet objet n'est plus dans ton sac.");return it};
const L_=r=>D.LETTERS.indexOf(r);

// garde-robe : chaque arme et armure trouvée ou forgée y entre pour toujours
export function wardScan(st){st.ward=st.ward||{};let ch=false;for(const it of st.inv){if(!isGear(it)||it.rar==='U')continue;const L=st.ward[it.type]=st.ward[it.type]||[];if(!L.some(x=>x.id===it.id)){L.push({k:it.id,id:it.id,type:it.type,kind:it.kind,style:it.style,rar:it.rar,tier:it.tier,name:it.name});ch=true}}return ch}
export function portalMods(st){const f=E.byId(st,st.equip.familier);const r=E.byId(st,st.equip.relique);const mods={bonus:p=>K.portalBonus(st,p)};if(f){const fe=K.famEffect(f);mods.fam={family:f.family,v:fe.v,target:f.target==='choix'?(st.kyubiType||'arme'):f.target}}if(r&&r.god==='Kaal'){mods.kaal=K.relEffect(r).v;mods.kaalU=r.rar==='U'}return mods}
// montée de rang : l'investiture attend le joueur à la guilde
function rankWatch(st,fn){const r0=E.rankOf(E.power(st));const out=fn();const r1=E.rankOf(E.power(st));if(r1!==r0&&L_(r1)>L_(r0))st.pendingRank=r1;return out}
const gainOf=(st,it)=>isGear(it)&&!E.equippedIn(st,it.id).length?E.gainIf(st,it.id):0;
const LOOK={sex:['homme','femme'],face:8,cut:12,beard:8,skin:8,hair:12,eyes:8};
function cleanLook(o){if(!o||typeof o!=='object')no('Apparence invalide.');const r={};for(const[k,v]of Object.entries(LOOK)){if(Array.isArray(v)){r[k]=v.includes(o[k])?o[k]:v[0]}else{const n=Math.floor(+o[k]||0);r[k]=Math.max(0,Math.min(v-1,n))}}return r}
const cleanName=v=>String(v||'').trim().replace(/[<>&"]/g,'').replace(/\s+/g,' ').slice(0,16);

export const ACTIONS={
 // horloge : clés du corbeau, quêtes du jour
 sync(st,a,now){Q.sync&&Q.sync(st,now);return{}},
 name(st,{name},now){if(st.named)no('Ton nom est déjà inscrit au registre.');const v=cleanName(name);if(v.length<2)no('Deux lettres au moins.');st.name=v;st.named=1;return{}},
 look(st,{look}){st.look=cleanLook(look);return{}},
 onb(st,{step}){const s=+step;if(!(s>(st.onb||0)&&s<=5))return{};st.onb=s;if(s>=5){if(!st.tutoDone)no('Le tutoriel n\'est pas terminé.');st.onbDone=1}return{}},
 pref(st,{k,v}){const ok={hideHelm:x=>!!x,mute:x=>!!x,noHaptic:x=>!!x,no3d:x=>x?1:0,kyubiType:x=>x==='armure'?'armure':'arme',shopSeen:x=>Math.floor(+x)||0,raven:()=>null};if(!ok[k])no('Réglage inconnu.');st[k]=ok[k](v);return{}},
 // portails
 portal(st,{letter,tuto},now){let r;
  if(tuto){if(st.tutoDone)no('Le tutoriel est déjà fait.');const L=E.rankOf(E.power(st));st.keys[L]=(st.keys[L]||0)+1;r=E.openPortal(st,L,now,{...portalMods(st),tuto:1});st.tutoDone=1}
  else{if(!D.LETTERS.includes(letter))no('Clé inconnue.');r=E.openPortal(st,letter,now,portalMods(st))}
  if(r.error)no(r.error);Q.track(st,now,'open');if(r.success){Q.track(st,now,'win');Q.track(st,now,'loot',r.items.length)}return r},
 // héros
 equip(st,{id}){const it=own(st,id);if(!isGear(it))no('Cet objet ne se porte pas.');if(!E.canEquip(st,it))no(`Il faut le rang ${E.reqRank(it)} pour le porter.`);rankWatch(st,()=>E.equip(st,id));return{pendingRank:st.pendingRank||null}},
 equipBest(st){let n=0;const p0=E.power(st);rankWatch(st,()=>{for(let k=0;k<16;k++){let best=null,bg=0;for(const it of st.inv){const g=gainOf(st,it);if(g>bg){bg=g;best=it}}if(!best)break;E.equip(st,best.id);n++}});return{n,gain:E.power(st)-p0,pendingRank:st.pendingRank||null}},
 equipSpecial(st,{id}){const it=own(st,id);if(!['grimoire','familier','relique'].includes(it.kind))no('Cet objet ne s\'équipe pas ici.');return{slot:K.equipSpecial(st,id)}},
 unequip(st,{slot}){if(!['grimoire','familier','relique'].includes(slot))no('Emplacement inconnu.');st.equip[slot]=null;return{}},
 invest(st){st.pendingRank=null;return{}},
 skin(st,{id,skin}){const it=own(st,id);if(!isGear(it)||it.rar==='U')no('Cet objet garde son apparence.');if(!E.equippedIn(st,id).length)no('Équipe d\'abord cet objet.');
  if(!skin){delete it.skin;return{}}const W=st.ward||{};const slot=it.kind==='armure'?E.slotOf(it):null;
  const L=it.kind==='armure'?Object.values(W).flat().filter(x=>x.kind==='armure'&&E.slotOf({kind:'armure',type:x.type})===slot):(W[it.type]||[]);const o=L.find(x=>x.id===skin);if(!o)no('Tu n\'as jamais possédé cette apparence.');
  it.skin={k:o.k,id:o.id,type:o.type,style:o.style,rar:o.rar};return{}},
 // atelier
 forgeStart(st,{planId},now){own(st,planId);const r=K.startForge(st,planId,now);if(r.error)no(r.error);return r},
 forgeFinish(st,{jobId},now){const r=K.finishForge(st,jobId,now);if(!r)no('Cette forge n\'est pas terminée.');Q.track(st,now,'forge');return r},
 readScroll(st,{id}){own(st,id);const r=K.readScroll(st,id);if(!r)no('Ce parchemin ne se lit pas.');return r},
 enchant(st,{itemId,key,nature},now){own(st,itemId);const r=K.enchant(st,itemId,key,nature);if(r.error)no(r.error);Q.track(st,now,'ench');return r},
 recycle(st,{ids},now){if(!Array.isArray(ids)||!ids.length||ids.length>200)no('Rien à recycler.');const got={};let n=0;let last=null;
  for(const id of ids){const it=E.byId(st,id);if(!it||E.equippedIn(st,id).length)continue;const r=K.recycle(st,id);if(!r)continue;last=r;n++;for(const[f,q]of Object.entries(r.y)){const k=f+':'+r.rar;got[k]=(got[k]||0)+q}}
  if(!n)no('Rien à recycler.');Q.track(st,now,'recy',n);return{n,got,last}},
 incubate(st,{eggId},now){own(st,eggId);const r=K.incubate(st,eggId,now);if(r.error)no(r.error);return r},
 hatch(st,{slotId},now){const r=K.hatch(st,slotId,now);if(!r)no('Cet œuf n\'est pas prêt.');return r},
 // guilde
 questClaim(st,{id},now){const x=Q.claim(st,now,id);if(!x)no('Cet ordre n\'est pas terminé.');return{gold:x.gold}},
 questClaimAll(st,a,now){let tot=0,n=0;for(let k=0;k<12;k++){const L=Q.list(st,now);const x=[...L.d,...L.w].find(y=>y.done&&!y.claimed);if(!x)break;Q.claim(st,now,x.id);tot+=x.gold;n++}if(!n)no('Aucun ordre à encaisser.');return{tot,n}},
 shopBuy(st,{idx},now){const r=SH.buy(st,+idx,now);if(r.error)no(r.error);return r},
 salary(st,a,now){const got=SH.paySalary(st,now);if(!got)no('Le salaire du jour est déjà versé.');return{got}},
};
// exécute une action : horloge d'abord (clés), puis l'action, puis la garde-robe
export function run(st,type,args,now){const fn=ACTIONS[type];if(!fn)throw new UserError('Action inconnue.');const keys=E.claimKeys(st,now);const r=fn(st,args||{},now)||{};wardScan(st);for(const L of D.LETTERS)E.peekPortal(st,L);// le prochain portail de chaque lettre est tiré ici, pas dans le navigateur
 if(keys)r.keysArrived=(r.keysArrived||0)+keys;return r}
// partie neuve (le serveur choisit la guilde parmi celles qui restent libres)
export function initState(name,guild,now){const st=E.newState(cleanName(name)||'Héros');st.guild=guild;st.named=0;st.created=now;st.lastKeyCheck=now;return st}
// ce que les autres joueurs voient de toi
export function publicView(st){const p=E.power(st);return{name:st.name||'',guild:st.guild||0,rank:E.rankOf(p),power:p}}
