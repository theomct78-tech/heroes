// Serveur de Heroes : une seule porte d'entrée, « act ».
// Chaque action est rejouée ici, dans une transaction Firestore, avec l'horloge et le hasard du serveur.
// Le client ne peut rien écrire directement (voir firestore.rules).
import {onCall,HttpsError} from 'firebase-functions/v2/https';
import {setGlobalOptions} from 'firebase-functions/v2';
import {initializeApp} from 'firebase-admin/app';
import {getFirestore,FieldValue} from 'firebase-admin/firestore';
import {run,initState,publicView,UserError} from './shared/actions.js';
import {ALLOW,ADMINS} from './allow.js';
import * as SH from './shared/shop.js';
import * as E from './shared/engine.js';
setGlobalOptions({region:'europe-west1',maxInstances:4,memory:'256MiB'});
initializeApp();const db=getFirestore();
const RN=n=>Math.floor(Math.random()*n);
// la partie est rangée en JSON : Firestore refuse certaines formes (tableaux imbriqués, undefined)
const pack=st=>({s:JSON.stringify(st),v:(st.v||0)});
const unpack=d=>JSON.parse(d.s);

export const act=onCall({cors:true,enforceAppCheck:false},async req=>{
 if(!req.auth)throw new HttpsError('unauthenticated','Connecte-toi pour jouer.');
 const uid=req.auth.uid;const type=(req.data||{}).type;const args=(req.data&&typeof req.data.args==='object'&&req.data.args)||{};if(typeof type!=='string')throw new HttpsError('invalid-argument','Action manquante.');
 const email=String(req.auth.token.email||'').toLowerCase();if(!req.auth.token.email_verified||!ALLOW.includes(email))throw new HttpsError('permission-denied','Ce compte n\'est pas invité dans le Hall.');
 const admin=ADMINS.includes(email);
 // espace admin : voir les héros, remettre une partie (ou toutes) à zéro ; la guilde redevient libre et sera tirée à nouveau
 if(type==='adminList'){if(!admin)throw new HttpsError('permission-denied','Réservé à l\'administrateur.');const q=await db.collection('public').get();return{r:{players:q.docs.map(d=>({uid:d.id,...d.data(),me:d.id===uid}))}}}
 if(type==='adminReset'){if(!admin)throw new HttpsError('permission-denied','Réservé à l\'administrateur.');const all=!!(args&&args.all);const target=args&&args.uid;
  return db.runTransaction(async tx=>{const gref=db.doc('meta/guilds');const g=await tx.get(gref);const taken={...((g.exists&&g.data().taken)||{})};let uids;
   if(all){const q=await tx.get(db.collection('players'));uids=q.docs.map(d=>d.id)}else{if(typeof target!=='string')throw new HttpsError('invalid-argument','Joueur manquant.');uids=[target]}
   const open=await tx.get(db.collection('market').where('status','==','open'));open.docs.forEach(d=>{if(all||uids.includes(d.data().seller))tx.update(d.ref,{status:'annule',end:Date.now()})});
   for(const u of uids){tx.delete(db.doc('players/'+u));tx.delete(db.doc('public/'+u));for(const k of Object.keys(taken))if(taken[k]===u)delete taken[k]}
   tx.set(gref,{taken});return{r:{n:uids.length}}})}
 const ref=db.doc('players/'+uid);
 // première connexion : la guilde est tirée parmi celles qui restent libres (9 joueurs au plus)
 if(type==='init')return db.runTransaction(async tx=>{const snap=await tx.get(ref);if(snap.exists)return{st:unpack(snap.data()),r:{admin}};
  const gref=db.doc('meta/guilds');const g=await tx.get(gref);const taken=(g.exists&&g.data().taken)||{};const free=[...Array(9).keys()].filter(i=>!taken[i]);
  if(!free.length)throw new HttpsError('resource-exhausted','Les neuf guildes sont complètes.');const gi=free[RN(free.length)];const now=Date.now();
  const st=initState(req.auth.token.name||'',gi,now);tx.set(gref,{taken:{...taken,[gi]:uid}},{merge:true});tx.set(ref,pack(st));tx.set(db.doc('public/'+uid),publicView(st));return{st,r:{admin}}});
 // ---------- multijoueur ----------
 if(type==='players'){const q=await db.collection('public').get();return{r:{players:q.docs.map(d=>({...d.data(),me:d.id===uid}))}}}
 if(type==='marketList'){const q=await db.collection('market').where('status','==','open').get();const now=Date.now();
  return{r:{list:q.docs.map(d=>({lid:d.id,...d.data(),mine:d.data().seller===uid})).filter(x=>x.mine||now-x.at<SH.MARKET.life).sort((a,b)=>b.at-a.at)}}}
 if(type==='marketSell')return db.runTransaction(async tx=>{const snap=await tx.get(ref);if(!snap.exists)return{error:'Partie introuvable.'};const st=unpack(snap.data());const mine=await tx.get(db.collection('market').where('seller','==',uid).where('status','==','open'));
  const id=args&&args.id;const it=E.byId(st,id);if(!SH.marketSellable(st,it))return{error:'Cet objet ne peut pas être mis en vente.'};if(mine.size>=SH.MARKET.maxListings)return{error:`${SH.MARKET.maxListings} ventes au plus en même temps.`};
  const ref0=SH.price(it);const p=Math.round(+args.price||0);if(!(p>=Math.ceil(ref0*SH.MARKET.min)&&p<=Math.floor(ref0*SH.MARKET.max)))return{error:'Prix hors des limites du marché.'};
  st.inv=st.inv.filter(x=>x.id!==id);const now=Date.now();const lref=db.collection('market').doc();tx.set(lref,{seller:uid,sellerName:st.name,guild:st.guild,item:JSON.parse(JSON.stringify(it)),price:p,ref:ref0,at:now,status:'open'});
  tx.set(ref,pack(st));tx.set(db.doc('public/'+uid),publicView(st));return{st,r:{lid:lref.id,price:p}}});
 if(type==='marketCancel')return db.runTransaction(async tx=>{const lref=db.doc('market/'+String(args&&args.lid));const L=await tx.get(lref);const snap=await tx.get(ref);
  if(!snap.exists||!L.exists||L.data().seller!==uid||L.data().status!=='open')return{error:'Cette vente n\'existe plus.'};const st=unpack(snap.data());st.inv.push(L.data().item);tx.update(lref,{status:'retire',end:Date.now()});tx.set(ref,pack(st));return{st,r:{}}});
 if(type==='marketBuy')return db.runTransaction(async tx=>{const lref=db.doc('market/'+String(args&&args.lid));const L=await tx.get(lref);const snap=await tx.get(ref);
  if(!snap.exists)return{error:'Partie introuvable.'};if(!L.exists||L.data().status!=='open')return{error:'Trop tard : cet objet est parti.'};const l=L.data();if(l.seller===uid)return{error:'C\'est ta propre vente.'};const now=Date.now();if(now-l.at>=SH.MARKET.life)return{error:'Cette vente est terminée.'};
  const sref=db.doc('players/'+l.seller);const S=await tx.get(sref);const st=unpack(snap.data());
  if(!SH.canBuyRar(st,l.item.rar))return{error:`Ton rang ne permet pas encore d'acheter un objet ${l.item.rar}.`};if((st.gold||0)<l.price)return{error:`Il te manque ${(l.price-(st.gold||0)).toLocaleString('fr-FR')} or.`};
  st.gold-=l.price;const it={...l.item,origin:{portal:'le marché ('+l.sellerName+')',date:now},bought:true};st.inv.push(it);tx.set(ref,pack(st));tx.set(db.doc('public/'+uid),publicView(st));
  if(S.exists){const ss=unpack(S.data());const net=Math.round(l.price*(1-SH.MARKET.tax));ss.gold=(ss.gold||0)+net;(ss.news=ss.news||[]).push({k:'vente',name:l.item.name,gold:net,who:st.name,at:now});tx.set(sref,pack(ss))}
  tx.update(lref,{status:'vendu',buyer:uid,buyerName:st.name,end:now});return{st,r:{it}}});
 // ventes de plus de 24 h : le jeu les rachète à 60 % (traité à la prochaine action du vendeur)
 const settle=async(tx,st)=>{const q=await tx.get(db.collection('market').where('seller','==',uid).where('status','==','open'));const now=Date.now();const done=[];
  q.docs.forEach(d=>{const l=d.data();if(now-l.at>=SH.MARKET.life){const g=Math.round(l.ref*SH.MARKET.buyback);st.gold=(st.gold||0)+g;(st.news=st.news||[]).push({k:'rachat',name:l.item.name,gold:g,at:now});done.push(d.ref)}});return done};
 return db.runTransaction(async tx=>{const snap=await tx.get(ref);if(!snap.exists)throw new HttpsError('failed-precondition','Partie introuvable.');
  const st=unpack(snap.data());const now=Date.now();let r;const settled=await settle(tx,st);
  try{r=run(st,type,args,now)}catch(e){if(e instanceof UserError||e.user)return{error:e.message};console.error(type,e);throw new HttpsError('internal','Le serveur a trébuché. Réessaie.')}
  settled.forEach(d=>tx.update(d,{status:'rachete',end:now}));if(st.news&&st.news.length){r.news=st.news;st.news=[]}
  tx.set(ref,pack(st));tx.set(db.doc('public/'+uid),publicView(st));
  // 29A : la comète — tout le monde voit passer un Unique
  if(type==='portal'&&r&&r.items)for(const it of r.items)if(it.rar==='U')tx.set(db.collection('feed').doc(),{kind:'unique',who:st.name,guild:st.guild,item:it.name,type:it.type,at:now});
  return{st,r:JSON.parse(JSON.stringify(r))}})});
