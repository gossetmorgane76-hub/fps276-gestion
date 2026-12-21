// FPS 276 V9 RC41 — contrats des RPC validées RC37.9.5, RC38–RC40.
// Les contrôles clients ne remplacent ni les permissions ni la transaction Supabase.
export const UUID=/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i;
const QR=/^FPS276:1:[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/;
const HEX64=/^[0-9a-f]{64}$/;
export const QR_TYPES=Object.freeze({vehicule:'Véhicule',sac:'Sac de secours',unite_logistique:'Unité logistique',materiel:'Matériel individuel'});
const validId=x=>typeof x==='string'&&UUID.test(x);
const text=x=>typeof x==='string'&&x.trim().length>0;
const record=x=>!!x&&typeof x==='object'&&!Array.isArray(x);
const own=(x,k)=>Object.hasOwn(x,k);
export function quickVehicleType(type){return type==='avant_mission'||type==='apres_mission';}
export function validatePreparation(data,vehicleId){
 if(!record(data)||!validId(vehicleId)||data.vehicule_id!==vehicleId||typeof data.revision!=='string'||!HEX64.test(data.revision)
  ||!Array.isArray(data.materiels)||data.nombre_materiels!==data.materiels.length||data.reponse_par_defaut!==null
  ||data.observation_si_non!==true||data.controle_periodique!==false||data.remise_en_service_autorisee!==false)
  throw Error('Préparation de la checklist V9 non confirmée. Recharge la fiche ; aucun contrôle enregistré.');
 const movements=new Set(),materials=new Set();
 for(const m of data.materiels){
  if(!record(m)||!validId(m.mouvement_id)||!validId(m.materiel_id)||!text(m.reference)
   ||!Array.isArray(m.points_controle)||!m.points_controle.length||m.points_controle.some(k=>!text(k))
   ||new Set(m.points_controle).size!==m.points_controle.length||movements.has(m.mouvement_id)||materials.has(m.materiel_id))
   throw Error('Checklist du matériel affecté incohérente. Aucun contrôle enregistré.');
  movements.add(m.mouvement_id);materials.add(m.materiel_id);
 }
 return data;
}
export function completePayload(base,preparation,entries){
 if(!record(base)||!quickVehicleType(base.p_type_verification)||!record(base.p_controles))throw Error('Type de contrôle rapide invalide.');
 const pre=validatePreparation(preparation,base.p_vehicule_id);
 if(!Array.isArray(entries)||entries.length!==pre.materiels.length)throw Error('Checklist du matériel affecté incomplète.');
 const byMovement=new Map(entries.map(e=>[e?.mouvement_id,e]));
 if(byMovement.size!==entries.length)throw Error('Matériel saisi en double.');
 const p_materiels=pre.materiels.map(m=>{
  const e=byMovement.get(m.mouvement_id),r=e?.reponses;
  if(!record(r)||Object.keys(r).length!==m.points_controle.length||m.points_controle.some(k=>!own(r,k)||typeof r[k]!=='boolean'))
   throw Error(m.reference+' : réponds OUI ou NON à chaque point.');
  const observations=typeof e.observations==='string'?e.observations.trim():null;
  if(e.observations!=null&&typeof e.observations!=='string'||observations?.length>4000)throw Error(m.reference+' : observation invalide (4000 caractères maximum).');
  if(m.points_controle.some(k=>r[k]===false)&&!observations)throw Error(m.reference+' : observation obligatoire en cas de NON.');
  return {mouvement_id:m.mouvement_id,reponses:Object.fromEntries(m.points_controle.map(k=>[k,r[k]])),observations:observations||null};
 });
 return {...base,p_revision:pre.revision,p_materiels};
}
export function validCompleteResponse(response,payload){
 if(!record(response)||!Array.isArray(payload?.p_materiels))return false;
 const n=payload.p_materiels.length,non=payload.p_materiels.filter(m=>Object.values(m.reponses).some(v=>v===false)).length;
 return response.materiels_controles===n&&response.checklist_obligatoire===(n>0)
  &&response.materiels_immobilises_par_signalement===non
  &&Number.isInteger(response.materiels_non_operationnels)&&response.materiels_non_operationnels>=non&&response.materiels_non_operationnels<=n
  &&response.remise_en_service_materiel===false&&(!non||response.resultat==='non_conforme');
}
export function mustReload(e){return e?.code==='55P03'||(e?.code==='P0001'&&/checklist obsolete|checklist obsolète|affectation.*recharger/i.test(e.message||''));}
export function parseQr(raw){const code=typeof raw==='string'?raw.trim():'';return QR.test(code)?code:null;}
export function validQrTarget(r){return record(r)&&own(QR_TYPES,r.type_objet)&&validId(r.objet_id)&&text(r.reference)&&record(r.actions);}
export function validateScan(r,code){
 if(!parseQr(code)||!validQrTarget(r)||r.qr_id!==code.slice(9)||r.scan_valide!==true||r.lecture_seule!==true
  ||r.verification_enregistree!==false||r.remise_en_service!==false)throw Error('Résolution QR non confirmée.');
 return r;
}
export function validateRegistry(rows){
 if(!Array.isArray(rows))throw Error('Registre QR non reconnu.');
 const ids=new Set(),keys=new Set();
 for(const r of rows){
  const key=r?.type_objet+':'+r?.objet_id;
  if(!validQrTarget(r)||!parseQr(r.contenu_qr)||r.qr_id!==r.contenu_qr.slice(9)||ids.has(r.qr_id)||keys.has(key))
   throw Error('Registre QR incohérent. Aucune impression autorisée.');
  ids.add(r.qr_id);keys.add(key);
 }
 return rows;
}
export function registryKey(r){return r.type_objet+':'+r.objet_id;}
export function normalize(s){return String(s??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim().toLocaleLowerCase('fr-FR');}
export function filterRegistry(rows,type,query){const q=normalize(query);return rows.filter(r=>(!type||r.type_objet===type)&&(!q||normalize(r.reference+' '+(r.nom||'')).includes(q)));}
export function selectedRegistry(rows,selected){
 const current=new Map(rows.map(r=>[registryKey(r),r]));
 const result=[];
 for(const [key,qrId] of selected){
  const r=current.get(key);if(!r||r.qr_id!==qrId)throw Error('Une étiquette a changé ou a été révoquée. Recharge le registre avant toute impression.');
  result.push(r);
 }
 return result;
}
