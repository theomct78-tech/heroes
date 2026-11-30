// Boutique de la guilde et comptoir de vente.
// Règles (décisions du 30/11) : ouverte dès le rang E ; propre à chaque guilde ; 6 articles renouvelés toutes les 12 h ;
// raretés surtout sous ton rang (deux crans au plus) ; Mythique très rare à partir du rang S ; jamais d'Unique ; prix à 130 % de la référence.
// La vente passe par le marché entre joueurs (phase 6, animation 27B du comptoir).
// Phase 6 : le tirage des articles, l'achat et la vente passeront par le serveur (opérations atomiques).
import * as E from './engine.js';
import * as D from './data.js';
export const PRICE={E:20,D:120,C:700,B:3500,A:15000,S:60000,M:250000,U:1000000};
export function price(it){const b=PRICE[it.rar]||20;if(it.kind==='arme'||it.kind==='armure'){const f=(it.ench||[]).reduce((a,e)=>a+(e.f||0),0);return Math.round(b*[1,1,1.3,1.7][it.tier||1]*(1+.1*f))}if(it.kind&&it.kind.startsWith('plan'))return Math.round(b*.4);if(it.kind==='mat')return Math.round(b*.05*(it.qty||1));if(it.kind==='oeuf')return 200;return b*2}
const PERIOD=12*36e5,N=6;
// [rareté, poids] selon ton rang
const TABLE={E:[['E',100]],D:[['D',5],['E',95]],C:[['C',5],['D',45],['E',50]],B:[['B',5],['C',45],['D',50]],A:[['A',5],['B',45],['C',50]],
 S:[['M',.1],['S',4.9],['A',45],['B',50]],NAT:[['M',.1],['S',45],['A',54.9]],CNT:[['M',.2],['S',50],['A',49.8]],MDE:[['M',.3],['S',55],['A',44.7]]};
function rng(seed){let s=seed>>>0||1;return()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296}}
const wp=(R,l)=>{const t=l.reduce((a,x)=>a+x[1],0);let x=R()*t;for(const[k,w]of l){if((x-=w)<0)return k}return l[l.length-1][0]};
// rang le plus haut atteint : retirer son équipement ne doit pas permettre de relancer la boutique
export function peak(st){const ord=D.RANKS.map(r=>r[0]);const r=E.rankOf(E.power(st));if(!st.peakRank||ord.indexOf(r)>ord.indexOf(st.peakRank))st.peakRank=r;return st.peakRank}
export function windowOf(now){return Math.floor(now/PERIOD)}
export function nextRenew(now){return(windowOf(now)+1)*PERIOD}
export function shop(st,now=Date.now()){const w=windowOf(now);const rank=peak(st);
 if(!st.shop||st.shop.w!==w||st.shop.rank!==rank||st.shop.v!==2){const prev=st.shop&&st.shop.w;const R=rng(w*7919+(st.guild||0)*104729+(st.name||'').length*31);const items=[];
  for(let i=0;i<N;i++){const rar=wp(R,TABLE[rank]||TABLE.E);if(R()<.15&&rar!=='M'){const fam=Object.keys(D.MATS)[Math.floor(R()*Object.keys(D.MATS).length)];const[qa,qb]=D.MAT_QTY[rank]||D.MAT_QTY.E;const q=qa+Math.floor(R()*(qb-qa+1));/* jamais plus que ce qu'un coffre de ton rang peut donner */items.push({kind:'mat',fam,rar,qty:q,name:D.MATS[fam][D.RARS.indexOf(rar)],id:'shop'+w+'_'+i})}
   else{const kind=R()<1/3?'arme':'armure';const tier=wp(R,[[1,60],[2,30],[3,10]]);const list=kind==='arme'?D.WEAPONS:D.ARMORS;const type=list[Math.floor(R()*list.length)][0];const it=E.makeGear(kind,rar,tier,{portal:'la boutique de la guilde',date:now},type);it.id='shop'+w+'_'+i+'_'+Math.floor(R()*1e9).toString(36);items.push(it)}}
  st.shop={v:2,w,rank,items,sold:[],fresh:prev!==undefined&&prev!==w}}
 return st.shop}
export const shopPrice=it=>Math.round(price(it)*1.3);
export function buy(st,idx,now=Date.now()){const s=shop(st,now);const it=s.items[idx];if(!it||s.sold.includes(idx))return{error:'Cet article est déjà vendu.'};const p=shopPrice(it);if((st.gold||0)<p)return{error:'Il te manque '+(p-(st.gold||0)).toLocaleString('fr-FR')+' or.'};
 st.gold-=p;s.sold.push(idx);if(it.kind==='mat'){const k=it.fam+':'+it.rar;st.mats[k]=(st.mats[k]||0)+it.qty;return{it,p}}
 const own={...it,id:'b'+Date.now().toString(36)+Math.floor(Math.random()*1e6).toString(36),origin:{portal:'la boutique de la guilde',date:now},bought:true};st.inv.push(own);return{it:own,p}}
// Salaire de guilde quotidien (barème de l'Économie), versé une fois par jour calendaire au premier passage.
export const SALARY={E:150,D:350,C:800,B:2000,A:5000,S:12000,NAT:25000,CNT:40000,MDE:60000};
const dayKey=t=>{const d=new Date(t);return d.getFullYear()*10000+(d.getMonth()+1)*100+d.getDate()};
export function salaryDue(st,now=Date.now()){if(!st.onbDone)return 0;if(st.salaryDay===dayKey(now))return 0;const r=peak(st);let a=SALARY[r]||150;const rel=st.equip&&st.equip.relique&&E.byId(st,st.equip.relique);if(rel&&rel.god==='Orun'&&rel.rar==='U')a=Math.round(a*1.25);return a}
export function paySalary(st,now=Date.now()){const a=salaryDue(st,now);if(!a)return 0;st.salaryDay=dayKey(now);st.gold=(st.gold||0)+a;return a}

// ---------- Marché entre joueurs (règles du doc, appliquées par le serveur) ----------
export const MARKET={min:.7,max:1.5,tax:.05,buyback:.6,life:24*36e5,maxListings:8};
// garde-fou : on n'achète qu'une rareté au plus une lettre au-dessus de son rang (Unique à partir de CNT)
export const BUY_CAP={E:'D',D:'C',C:'B',B:'A',A:'S',S:'M',NAT:'M',CNT:'U',MDE:'U'};
export const canBuyRar=(st,rar)=>D.RARS.indexOf(rar)<=D.RARS.indexOf(BUY_CAP[peak(st)]||'D');
export const marketSellable=(st,it)=>!!it&&!['familier','grimoire','mat'].includes(it.kind)&&!E.equippedIn(st,it.id).length;
