// Identité des neuf guildes : devise, capitaine, couleurs, mot du jour. Sert à l'immersion partout dans le jeu.
export const GUILD=[
 {n:'Taureaux Noirs',c:'#c3352b',d:'#1a1416',m:'On ne recule pas. Jamais.',cap:'Garran le Balafré',hall:'une planque en désordre, des tables cassées et un feu qui fume'},
 {n:'Aube Dorée',c:'#e2b54a',d:'#3a2c10',m:'La lumière se mérite.',cap:'Dame Aurélie de Vaux',hall:'un palais de pierre blonde, où un arbre immense perce la voûte'},
 {n:'Lions Écarlates',c:'#e0452f',d:'#3a0c0c',m:'Rugir d\'abord. Saigner ensuite.',cap:'Sire Corvan Dorecœur',hall:'un tapis rouge entre des colonnes de flammes'},
 {n:"Aigles d'Argent",c:'#c9d2dc',d:'#20262e',m:'Voir loin, frapper juste.',cap:'Ysolde Plumargent',hall:'une salle froide, d\'argent et de mercure'},
 {n:'Roses Bleues',c:'#6f97ff',d:'#0e1a3a',m:'Toute épine a sa raison.',cap:'Mélisende Givrerose',hall:'une cour de manoir, sa fontaine et ses ronces bleues'},
 {n:'Mantes Vertes',c:'#5fc06f',d:'#0e2a14',m:'Attendre. Puis ne pas manquer.',cap:'Taren le Silencieux',hall:'une salle d\'armes balafrée de coups de lame'},
 {n:'Paons de Corail',c:'#ef7d66',d:'#3a1612',m:'Briller, même dans le noir.',cap:'Lysandre aux Mille Yeux',hall:'une salle de rêve, où rien ne tient tout à fait en place'},
 {n:'Orques Pourpres',c:'#b88cf0',d:'#22103a',m:'La marée revient toujours.',cap:'Bram le Noyeur',hall:'un port englouti, de l\'eau jusqu\'aux chevilles'},
 {n:'Cerfs Aquatiques',c:'#6fd6d0',d:'#0c2a2c',m:'Courir avec la source.',cap:'Elwen Bois-Clair',hall:'un atelier de lumière et de couleurs'}];
const WORDS=[
 'Le brasier des {g} brûle encore. Fais en sorte que ça dure.',
 'Ramène quelque chose qui fasse parler les huit autres bannières.',
 '{m} Tu connais la devise. Applique-la.',
 'Les autres guildes comptent leurs morts. Nous, on compte nos portails.',
 'Une clé posée, c\'est une promesse faite au Hall. Tiens-la.',
 'J\'ai vu ta bannière flotter plus haut ce matin. Continue.',
 'Personne ne se souvient des héros prudents, {h}.',
 'Le Hall est plus calme quand tu es dehors. Plus fier quand tu reviens.',
 'Si tu reviens les mains vides, reviens quand même. On a besoin de toi entier.',
 'Ce soir, on boira à ta santé. Donne-nous une raison.'];
export function captainWord(gi,name,day){const g=GUILD[gi]||GUILD[0];const w=WORDS[(day+gi*3)%WORDS.length];return w.replace('{g}',g.n).replace('{m}',g.m).replace('{h}',name)}
export const CHEERS=['Pour les {g} !','Les {g} t\'acclament.','Une victoire de plus pour les {g}.','Le brasier des {g} flambe plus haut ce soir.'];
