// vérification rapide avant déploiement : chaque action tourne sans erreur sur une partie neuve
import {run,initState} from './shared/actions.js';
const st=initState('Test',3,Date.now()-2*864e5);st.lastKeyCheck=Date.now()-2*864e5;
const r=run(st,'sync',{},Date.now());if(!r.keysArrived)throw new Error('aucune clé');
const p=run(st,'portal',{tuto:1},Date.now());if(!p.items)throw new Error('portail');
run(st,'name',{name:'Théo'},Date.now());run(st,'equipBest',{},Date.now());
try{run(st,'name',{name:'X'},Date.now());throw new Error('nom deux fois')}catch(e){if(!e.user)throw e}
JSON.stringify(st);console.log('ok',st.inv.length,'objets');
