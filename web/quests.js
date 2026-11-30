// Quêtes de la guilde : toujours les mêmes, chaque jour et chaque semaine. Seule récompense : de l'or, versé par la guilde.
// Le montant suit ton rang. Remise à zéro à minuit (jour) et le lundi à minuit (semaine).
// Phase 6 : la progression et le versement passeront par le serveur (opération atomique), le client ne fait que l'afficher.
import * as E from './engine.js';
export const BASE={E:40,D:100,C:250,B:600,A:1500,S:3500,NAT:7000,CNT:12000,MDE:18000};
export const DAILY=[
 {id:'d_open',ev:'open',n:3,t:'Ouvrir 3 portails',m:1},
 {id:'d_win',ev:'win',n:2,t:'Réussir 2 portails',m:1},
 {id:'d_loot',ev:'loot',n:10,t:'Rapporter 10 objets',m:1},
 {id:'d_craft',ev:'craft',n:1,t:'Forger, enchanter ou recycler un objet',m:1}];
export const WEEKLY=[
 {id:'w_open',ev:'open',n:25,t:'Ouvrir 25 portails',m:5},
 {id:'w_win',ev:'win',n:15,t:'Réussir 15 portails',m:5},
 {id:'w_forge',ev:'forge',n:5,t:'Forger 5 objets',m:5},
 {id:'w_days',ev:'day',n:5,t:'Venir au Hall 5 jours différents',m:5}];
export const BONUS={d:2,w:10};// toutes les quêtes du jour (ou de la semaine) faites : prime de la guilde
const weekKey=t=>{const d=new Date(t);d.setHours(0,0,0,0);d.setDate(d.getDate()-((d.getDay()+6)%7));return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()};
export function sync(st,now){const dk=E.today(now),wk=weekKey(now);st.q=st.q||{};const q=st.q;
 if(q.w!==wk){q.w=wk;q.wp={};q.wc=[]}if(q.d!==dk){q.d=dk;q.dp={};q.dc=[];q.wp.day=(q.wp.day||0)+1}return q}
export function track(st,now,ev,n=1){const q=sync(st,now);q.dp[ev]=(q.dp[ev]||0)+n;q.wp[ev]=(q.wp[ev]||0)+n;if(ev==='forge'||ev==='ench'||ev==='recy'){q.dp.craft=(q.dp.craft||0)+n}}
export const reward=(st,qd)=>Math.round(qd.m*BASE[E.rankOf(E.power(st))]);
export function list(st,now){const q=sync(st,now);const mk=(L,p,c,kind)=>L.map(x=>({...x,kind,have:Math.min(x.n,p[x.ev]||0),done:(p[x.ev]||0)>=x.n,claimed:c.includes(x.id),gold:reward(st,x)}));
 const d=mk(DAILY,q.dp,q.dc,'d'),w=mk(WEEKLY,q.wp,q.wc,'w');
 const bd={id:'d_all',t:'Toutes les quêtes du jour',kind:'d',bonus:1,n:DAILY.length,have:d.filter(x=>x.claimed).length,done:d.every(x=>x.claimed),claimed:q.dc.includes('d_all'),gold:Math.round(BONUS.d*BASE[E.rankOf(E.power(st))])};
 const bw={id:'w_all',t:'Toutes les quêtes de la semaine',kind:'w',bonus:1,n:WEEKLY.length,have:w.filter(x=>x.claimed).length,done:w.every(x=>x.claimed),claimed:q.wc.includes('w_all'),gold:Math.round(BONUS.w*BASE[E.rankOf(E.power(st))])};
 return{d:[...d,bd],w:[...w,bw]}}
export function claim(st,now,id){const L=list(st,now);const x=[...L.d,...L.w].find(y=>y.id===id);if(!x||!x.done||x.claimed)return null;const q=st.q;(x.kind==='d'?q.dc:q.wc).push(id);st.gold=(st.gold||0)+x.gold;return x}
export const claimable=(st,now)=>{const L=list(st,now);return[...L.d,...L.w].filter(x=>x.done&&!x.claimed).length};
export function resetIn(now){const d=new Date(now);const m=new Date(d);m.setHours(24,0,0,0);const w=new Date(d);w.setHours(0,0,0,0);w.setDate(w.getDate()+(8-(w.getDay()||7)));return{d:m.getTime()-now,w:w.getTime()-now}}
