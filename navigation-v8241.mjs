// Politique d'affichage : ne confère aucun droit SQL.
// Un profil absent, inactif ou inconnu n'a aucun menu.
const roles=new Set(['administrateur','logisticien','chef_poste','chef_equipe','benevole']);
export function roleOf(profile,connected){
 return connected&&profile?.actif===true&&roles.has(profile.role)?profile.role:null;
}
export function manager(role){return role==='administrateur'||role==='logisticien'}
export function controller(role){return manager(role)||role==='chef_poste'||role==='chef_equipe'}
const entries=[
 ['vehicles','▣','Véhicules','Parc, contrôles et carburant',r=>!!r],
 ['bags','✚','Sacs de secours','Sacs et inventaires selon habilitation',r=>!!r],
 ['qr','▦','Scanner QR Code','Accéder à une fiche selon tes habilitations',r=>!!r],
 ['sorties','−','Sortie consommables','Kindarena et Container DPS',controller],
 ['inventories','▤','Inventaires','Inventaires et contrôles autorisés',controller],
 ['units','◇','Unités logistiques','Sites, dotations et contrôles',controller],
 ['anomalies','!','Anomalies','Déclarer et suivre',controller],
 ['moves','⇄','Mouvements','Départs, transferts, retours',controller],
 ['equipment','◈','Équipements','Radios, Schiller, porte-radios et gilets',controller],
 ['pilotage','◈','Pilotage opérationnel','Disponibilité, alertes et contrôles',manager],
 ['stock','▣','Stocks et réarmement','Seuils, lots et mouvements',manager],
 ['maintenance','◷','Maintenance et contrôles périodiques','Plans, interventions et échéances',manager],
 ['reports','▤','Rapports et exports','PDF, Excel et historique',manager],
 ['personal_reports','▤','Mes rapports','Mes rapports d’inventaire',r=>controller(r)&&!manager(r)],
 ['administration','⚙','Administration','Gestion des comptes et des autorisations',r=>r==='administrateur'],
 ['account','♙','Mon compte','E-mail et mot de passe',r=>!!r]
];
export function menusFor(profile,connected){
 const r=roleOf(profile,connected);if(!r)return [];
 return entries.filter(e=>e[4](r)).map(([id,icon,label,description])=>({id,icon,label,description}));
}
const tabs=[
 ['home','⌂','Accueil',r=>!!r],
 ['vehicles','▣','Véhicules',r=>!!r],
 ['bags','✚','Sacs',r=>!!r],
 ['inventories','▤','Inventaires',controller],
 ['menu','☰','Menu',r=>!!r],
 ['account','♙','Compte',r=>!!r]
];
export function tabsFor(profile,connected){
 const r=roleOf(profile,connected);if(!r)return [];
 return tabs.filter(e=>e[3](r)).map(([id,icon,label])=>({id,icon,label}));
}
export function routeAllowed(id,profile,connected){
 return [...menusFor(profile,connected),...tabsFor(profile,connected)].some(e=>e.id===id);
}
