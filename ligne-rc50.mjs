// Validation du formulaire et des relevés atomiques. Le serveur décide de la conformité.
export const STATES50=['bon_etat','deteriore','hors_service','manquant'];
export const LOTSTATES50=['bon_etat','deteriore','emballage_endommage'];
export const EQSTATES50=STATES50.slice(0,3);
export const EQUIPMENT_FIELDS50=[
 ['fabricant','Fabricant','text'],['modele','Modèle','text'],['numero_serie','Numéro de série','text'],['reference_interne','Référence interne','text'],
 ['date_derniere_maintenance','Dernière maintenance','date'],['prochaine_maintenance','Prochaine maintenance','date'],
 ['date_derniere_verification','Dernière vérification','date'],['prochaine_verification','Prochaine vérification','date'],['observations','Observations','text']
];
export const CHECKS50=[['fonctionnel','test_fonctionnel','Test fonctionnel'],['batterie','batterie_conforme','Batterie'],['accessoires','accessoires_conformes','Accessoires']];
export const OXYGEN50=[['manodetendeur_conforme','Manodétendeur conforme'],['etancheite_conforme','Étanchéité conforme']];
const allowed=new Set(['suivi_peremption','suivi_numero_serie','controle_fonctionnel_requis','controle_batterie_requis','controle_accessoires_requis','suivi_pression_oxygene']);
export function flags50(l,kind){
 const f={lot:l.suivi_peremption===true,serie:l.suivi_numero_serie===true,oxygene:l.suivi_pression_oxygene===true,fonctionnel:l.controle_fonctionnel_requis===true,batterie:l.controle_batterie_requis===true,accessoires:l.controle_accessoires_requis===true};
 f.supported=!Object.entries(l).some(([k,v])=>v===true&&(/^(suivi_|controle_.*_requis$)/.test(k))&&!allowed.has(k))&&!(kind!=='sac'&&f.oxygene)&&!( !f.serie&&(f.oxygene||f.fonctionnel||f.batterie||f.accessoires));
 return f;
}
export function mode50(l){
 if(l.oxygene||l.lot&&l.serie)return 'atomic';
 if(l.serie)return 'equipment';
 if(l.lot)return 'lots';
 return 'simple';
}
function integer(v,min=0,max=1000000){
 if(v==null||!/^\d+$/.test(String(v))||!Number.isSafeInteger(Number(v))||Number(v)<min||Number(v)>max)throw Error('Quantité entière invalide.');
 return Number(v);
}
function str(v,max=160){const x=String(v??'').trim();if(x.length>max)throw Error('Texte trop long.');return x||null;}
function day(v,required=false){
 if(!v&&!required)return null;
 if(!/^\d{4}-\d{2}-\d{2}$/.test(v||'')||!Number.isFinite(Date.parse(v+'T00:00:00Z'))||new Date(v+'T00:00:00Z').toISOString().slice(0,10)!==v)throw Error('Date obligatoire ou invalide.');
 return v;
}
function bool(v,required=false){
 if(v===true||v==='true')return true;
 if(v===false||v==='false')return false;
 if(required)throw Error('Tous les contrôles requis doivent être renseignés.');
 return null;
}
export function validateAtomic50(l,x){
 const quantite=integer(x.quantite),etat=x.etat,observations=str(x.observations,2000),motif=str(x.motif,1000);
 if(!STATES50.includes(etat)||(quantite===0)!==(etat==='manquant'))throw Error('Quantité et état incohérents.');
 if(l.details_existants&&!motif)throw Error('Motif de correction obligatoire pour remplacer les détails existants.');
 const tracked=l.lot||l.serie;
 let utilisable=null,lots=[],equipements=[];
 if(!tracked){utilisable=integer(x.utilisable,0,quantite);
  if(etat==='bon_etat'&&utilisable!==quantite||etat==='deteriore'&&utilisable>=quantite||['hors_service','manquant'].includes(etat)&&utilisable!==0)throw Error('Quantité utilisable incompatible avec l’état.');
 }
 if(!Array.isArray(x.lots??[])||!Array.isArray(x.equipements??[])||(x.lots??[]).length>500||(x.equipements??[]).length>500)throw Error('Détails invalides.');
 if(l.lot&&!l.oxygene){
  lots=(x.lots||[]).map(a=>{if(!LOTSTATES50.includes(a.etat))throw Error('État du lot obligatoire.');return {quantite:integer(a.quantite,1),numero_lot:str(a.numero_lot),date_peremption:day(a.date_peremption,true),etat:a.etat,observations:str(a.observations,2000)};});
  if(lots.reduce((a,b)=>a+b.quantite,0)!==quantite)throw Error('Le total des lots doit correspondre à la quantité constatée.');
 }else if(x.lots?.length)throw Error('Lots non applicables.');
 if(l.serie){
  equipements=(x.equipements||[]).map(a=>{
   const e={};for(const [k,,type] of EQUIPMENT_FIELDS50)e[k]=type==='date'?day(a[k]):str(a[k],k==='observations'?2000:160);
   if(!e.numero_serie||!EQSTATES50.includes(a.etat))throw Error('Numéro de série et état obligatoires.');
   e.etat=a.etat;
   for(const [flag,k] of CHECKS50)e[k]=bool(a[k],l[flag]===true);
   if(l.oxygene){
    if(a.pression_constatee_bars==null||String(a.pression_constatee_bars).trim()===''||!/^\d+(?:\.\d{1,2})?$/.test(String(a.pression_constatee_bars))||Number(a.pression_constatee_bars)>9999.99)throw Error('Pression constatée invalide.');
    e.pression_constatee_bars=Number(a.pression_constatee_bars);e.date_peremption_oxygene=day(a.date_peremption_oxygene,true);
    for(const [k] of OXYGEN50)e[k]=bool(a[k],true);
   }
   return e;
  });
  const ids=equipements.map(e=>e.numero_serie.toLowerCase());
  if(equipements.length!==quantite||new Set(ids).size!==ids.length)throw Error('Nombre ou identification des équipements incohérents.');
 }else if(x.equipements?.length)throw Error('Équipements non applicables.');
 return {quantite,utilisable,etat,observations,lots,equipements,motif};
}
export function payload50(id,rev,x){return {p_ligne_id:id,p_revision:rev,p_quantite:x.quantite,p_utilisable:x.utilisable,p_etat:x.etat,p_observations:x.observations,p_lots:x.lots,p_equipements:x.equipements,p_motif:x.motif};}
export function validatedSnapshot50(x,line,session){if(!x||x.id!==line||x.session_id!==session||!/^[a-f0-9]{64}$/.test(x.revision)||x.donnees?.ligne?.id!==line||!Array.isArray(x.donnees.lots)||!Array.isArray(x.donnees.equipements))throw Error('Préparation de la ligne non confirmée.');return x;}
export function confirmedLine50(r,id){return r?.id===id&&r.enregistre===true&&r.etat==='enregistre';}
