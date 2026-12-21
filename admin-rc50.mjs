// Contrat des RPC vérifié dans le diagnostic du 21/12/2026, 13:43.
export const ROLES50=[['administrateur','Administrateur'],['logisticien','Logisticien'],['chef_poste','Chef de poste'],['chef_equipe','Chef d’équipe'],['benevole','Bénévole']];
export const admin50=p=>p?.actif===true&&p.role==='administrateur';
export const roleLabel50=r=>ROLES50.find(x=>x[0]===r)?.[1]||r;
const uuid=/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i;
export function motif50(x){const s=String(x??'').trim();if(s.length<5||s.length>1000)throw Error('Motif obligatoire (5 à 1000 caractères).');return s;}
export function accountPayload50(row,uid,role,actif,motif){
 if(!uuid.test(row?.id||'')||row.id===uid)throw Error('Modification de son propre compte interdite.');
 if(!ROLES50.some(x=>x[0]===role)||typeof actif!=='boolean')throw Error('Rôle ou état invalide.');
 if(role===row.role&&actif===row.actif)throw Error('Aucun changement.');
 return {p_profil_id:row.id,p_role:role,p_actif:actif,p_motif:motif50(motif)};
}
export function habilitationPayload50(row,uid,permission,actif,expiration,motif,catalogue){
 if(!uuid.test(row?.id||'')||row.id===uid||row.actif!==true||row.role==='administrateur')throw Error('Profil non éligible.');
 if(!catalogue.includes(permission)||typeof actif!=='boolean')throw Error('Permission non délégable.');
 let date=null;if(expiration&&actif){date=new Date(expiration);if(!Number.isFinite(date.getTime())||date.getTime()<=Date.now())throw Error('Expiration invalide.');date=date.toISOString();}
 return {p_profil:row.id,p_permission:permission,p_actif:actif,p_expiration:date,p_motif:motif50(motif)};
}
export function matriculePayload50(m,n,p){
 const matricule=String(m??'').trim().toUpperCase(),nom=String(n??'').trim().toUpperCase(),prenom=String(p??'').trim();
 if(!matricule||matricule.length>50||!nom||nom.length>100||!prenom||prenom.length>100)throw Error('Matricule, nom et prénom obligatoires.');
 return {p_matricule:matricule,p_nom:nom,p_prenom:prenom};
}
