// Connexion au serveur Firebase (projet heroes-b1e11).
// En ligne (site Netlify), chaque action part au serveur, qui renvoie la partie à jour.
// Partout ailleurs (aperçu, tests), le jeu tourne en local avec les mêmes règles (actions.js).
const CFG={apiKey:'AIzaSyALrUW3K18CghinjuWhBGn3iYNHyJkO-X4',authDomain:'heroes-b1e11.firebaseapp.com',projectId:'heroes-b1e11',storageBucket:'heroes-b1e11.firebasestorage.app',messagingSenderId:'524556496022',appId:'1:524556496022:web:22d036c1b9bb49b2fa26b7'};
const qs=new URLSearchParams(location.search);
export const ONLINE=!qs.has('local')&&(location.hostname.endsWith('.netlify.app')||location.hostname==='heroes.local'||qs.has('online')||(()=>{try{return localStorage.getItem('heroes_online')==='1'}catch(e){return false}})());
// sur le site, la connexion passe par le même domaine (proxy Netlify vers /__/auth) : indispensable pour Safari et l'appli installée
if(location.hostname.endsWith('.netlify.app'))CFG.authDomain=location.host;
const V='10.14.1',B=`https://www.gstatic.com/firebasejs/${V}/`;
let F=null;
async function sdk(){if(F)return F;const[app,auth,fn,fs]=await Promise.all([import(B+'firebase-app.js'),import(B+'firebase-auth.js'),import(B+'firebase-functions.js'),import(B+'firebase-firestore.js')]);
 const a=app.initializeApp(CFG);const au=auth.initializeAuth(a,{persistence:[auth.indexedDBLocalPersistence,auth.browserLocalPersistence],popupRedirectResolver:auth.browserPopupRedirectResolver});
 const f=fn.getFunctions(a,'europe-west1');const db=fs.getFirestore(a);F={auth,au,fs,db,call:fn.httpsCallable(f,'act',{timeout:25000})};return F}
// joueur déjà connecté ? (attend aussi le retour d'une connexion par redirection)
export async function currentUser(){const S=await sdk();try{await S.auth.getRedirectResult(S.au)}catch(e){console.warn(e)}return new Promise(r=>{const off=S.auth.onAuthStateChanged(S.au,u=>{off();r(u)})})}
export async function signIn(){const S=await sdk();const p=new S.auth.GoogleAuthProvider();p.setCustomParameters({prompt:'select_account'});
 const standalone=matchMedia('(display-mode: standalone)').matches||navigator.standalone;if(standalone){await S.auth.signInWithRedirect(S.au,p);return null}
 try{const r=await S.auth.signInWithPopup(S.au,p);return r.user}catch(e){if(/popup-blocked|operation-not-supported/.test(e.code||'')){await S.auth.signInWithRedirect(S.au,p);return null}throw e}}
export async function signOut(){const S=await sdk();await S.auth.signOut(S.au)}
// une action : { type, args } → { st, r } ou { error }
export async function call(type,args){const S=await sdk();const res=await S.call({type,args});return res.data||{}}
// 29A : annonces vues par tous (un Unique a été trouvé)
export async function onFeed(cb){const S=await sdk();const q=S.fs.query(S.fs.collection(S.db,'feed'),S.fs.orderBy('at','desc'),S.fs.limit(5));let first=true;
 return S.fs.onSnapshot(q,snap=>{if(first){first=false;return}snap.docChanges().forEach(c=>{if(c.type==='added')cb(c.doc.data())})},e=>console.warn(e))}
