// Serveur de Heroes : une seule porte d'entrée, « act ».
// Chaque action est rejouée ici, dans une transaction Firestore, avec l'horloge et le hasard du serveur.
// Le client ne peut rien écrire directement (voir firestore.rules).
import {onCall,HttpsError} from 'firebase-functions/v2/https';
import {setGlobalOptions} from 'firebase-functions/v2';
import {initializeApp} from 'firebase-admin/app';
import {getFirestore,FieldValue} from 'firebase-admin/firestore';
import {run,initState,publicView,UserError} from './shared/actions.js';
setGlobalOptions({region:'europe-west1',maxInstances:4,memory:'256MiB'});
initializeApp();const db=getFirestore();
const RN=n=>Math.floor(Math.random()*n);
// la partie est rangée en JSON : Firestore refuse certaines formes (tableaux imbriqués, undefined)
const pack=st=>({s:JSON.stringify(st),v:(st.v||0)});
const unpack=d=>JSON.parse(d.s);

export const act=onCall({cors:true,enforceAppCheck:false},async req=>{
 if(!req.auth)throw new HttpsError('unauthenticated','Connecte-toi pour jouer.');
 const uid=req.auth.uid;const{type,args}=req.data||{};if(typeof type!=='string')throw new HttpsError('invalid-argument','Action manquante.');
 const ref=db.doc('players/'+uid);
 // première connexion : la guilde est tirée parmi celles qui restent libres (9 joueurs au plus)
 if(type==='init')return db.runTransaction(async tx=>{const snap=await tx.get(ref);if(snap.exists)return{st:unpack(snap.data()),r:{}};
  const gref=db.doc('meta/guilds');const g=await tx.get(gref);const taken=(g.exists&&g.data().taken)||{};const free=[...Array(9).keys()].filter(i=>!taken[i]);
  if(!free.length)throw new HttpsError('resource-exhausted','Les neuf guildes sont complètes.');const gi=free[RN(free.length)];const now=Date.now();
  const st=initState(req.auth.token.name||'',gi,now);tx.set(gref,{taken:{...taken,[gi]:uid}},{merge:true});tx.set(ref,pack(st));tx.set(db.doc('public/'+uid),publicView(st));return{st,r:{}}});
 return db.runTransaction(async tx=>{const snap=await tx.get(ref);if(!snap.exists)throw new HttpsError('failed-precondition','Partie introuvable.');
  const st=unpack(snap.data());const now=Date.now();let r;
  try{r=run(st,type,args,now)}catch(e){if(e instanceof UserError||e.user)return{error:e.message};console.error(type,e);throw new HttpsError('internal','Le serveur a trébuché. Réessaie.')}
  tx.set(ref,pack(st));tx.set(db.doc('public/'+uid),publicView(st));
  // 29A : la comète — tout le monde voit passer un Unique
  if(type==='portal'&&r&&r.items)for(const it of r.items)if(it.rar==='U')tx.set(db.collection('feed').doc(),{kind:'unique',who:st.name,guild:st.guild,item:it.name,type:it.type,at:now});
  return{st,r:JSON.parse(JSON.stringify(r))}})});
