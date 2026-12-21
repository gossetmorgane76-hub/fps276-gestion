import {motif50} from './admin-rc50.mjs';
export const modules55=Object.freeze({vehicule:'Véhicule',sac:'Sac de secours',unite:'Unité logistique'});
const uuid=/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i;
export const isId55=s=>typeof s==='string'&&uuid.test(s);
function text55(x,max){const s=String(x??'').trim();if(!s||s.length>max)throw Error('Champ obligatoire ou trop long.');return s;}
export function creation55(kind,fields,options,request){
 if(!Object.hasOwn(modules55,kind)||!isId55(request))throw Error('Module ou identifiant invalide.');
 const ref=text55(fields.reference,40).toUpperCase();
 if(!/^[A-Z0-9][A-Z0-9 _-]{1,39}$/.test(ref))throw Error('Référence : 2 à 40 caractères, lettres, chiffres, espaces, tirets.');
 if(!Array.isArray(options?.types)||!options.types.includes(fields.type))throw Error('Type non reconnu par le serveur.');
 const p={p_module:kind,p_demande:request,p_reference:ref,p_type:fields.type,p_nom:null,p_marque:null,p_modele:null,p_immatriculation:null,p_emplacement:null,p_motif:motif50(fields.motif)};
 if(kind==='vehicule'){p.p_marque=text55(fields.marque,100);p.p_modele=text55(fields.modele,100);p.p_immatriculation=text55(fields.immatriculation,30).toUpperCase();}
 else {p.p_nom=text55(fields.nom,160);if(kind==='unite'){
  if(!isId55(fields.emplacement)||!options.emplacements?.some(x=>x.id===fields.emplacement))throw Error('Emplacement non reconnu.');p.p_emplacement=fields.emplacement;
 }}
 return p;
}
export function created55(response,p){
 if(response?.succes!==true||!isId55(response.id)||response.module!==p.p_module||response.reference!==p.p_reference||response.statut_operationnel!=='a_confirmer')throw Error('Création non confirmée. Recharge la liste avant une nouvelle demande.');
 return response;
}
export function eligibleLine55(row){
 return isId55(row?.id)&&row.application==='applicable'&&row.alternative==null&&row.o2===false&&typeof row.indispensable==='boolean'&&Number.isSafeInteger(row.quantite)&&row.quantite>=0&&Number.isSafeInteger(row.minimum)&&row.minimum>=0;
}
export function increase55(vehicule,dotation,row,qty,minimum,motif){
 if(!isId55(vehicule)||!isId55(dotation)||!eligibleLine55(row))throw Error('Article non modifiable.');
 const q=String(qty).trim(),m=String(minimum).trim();if(!/^\d+$/.test(q)||!/^\d+$/.test(m))throw Error('Quantités entières obligatoires.');
 const a=Number(q),b=Number(m);
 if(!Number.isSafeInteger(a)||!Number.isSafeInteger(b)||a>100000||a<row.quantite||b<row.minimum||b>a||(row.indispensable&&a!==b)||(a===row.quantite&&b===row.minimum))throw Error('Augmentation uniquement ; le minimum ne dépasse pas la quantité et le matériel indispensable doit être complet.');
 return {p_vehicule:vehicule,p_dotation:dotation,p_article:row.id,p_quantite_avant:row.quantite,p_minimum_avant:row.minimum,p_quantite:a,p_minimum:b,p_motif:motif50(motif)};
}
