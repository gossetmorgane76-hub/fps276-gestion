import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as a from '../admin-rc55.mjs';
const id=n=>'12345678-1234-1234-1234-'+String(n).padStart(12,'0');
const opt={types:['VPSP','abordage','tour_soins'],emplacements:[{id:id(2),label:'Local test'}]};
const f={reference:' test-01 ',type:'VPSP',marque:'Test',modele:'Modèle',immatriculation:' xx-123-yy ',motif:'Création recette'};
const valid=a.creation55('vehicule',f,opt,id(1));
test('Création véhicule : données limitées et normalisées, identifiant stable',()=>{
 assert.equal(valid.p_reference,'TEST-01');assert.equal(valid.p_immatriculation,'XX-123-YY');assert.equal(valid.p_demande,id(1));
 assert.equal(valid.p_nom,null);assert.equal(valid.p_emplacement,null);assert.ok(!('statut_operationnel' in valid));
 assert.deepEqual(a.creation55('vehicule',f,opt,id(1)),valid);
});
test('Création sac sans véhicule ni état opérationnel fourni par client',()=>{
 const p=a.creation55('sac',{...f,type:'abordage',nom:'Sac test'},opt,id(1));assert.equal(p.p_nom,'Sac test');assert.equal(p.p_marque,null);assert.equal(p.p_emplacement,null);
});
test('Création unité : emplacement autorisé uniquement',()=>{
 const p=a.creation55('unite',{...f,type:'tour_soins',nom:'Unité test',emplacement:id(2)},opt,id(1));assert.equal(p.p_emplacement,id(2));
 assert.throws(()=>a.creation55('unite',{...f,nom:'Test',emplacement:id(9)},opt,id(1)));
});
test('Création : refuse type arbitraire, référence vide ou invalide, motif absent',()=>{
 for(const patch of [{type:'inconnu'},{reference:''},{reference:'A#B'},{motif:''}])assert.throws(()=>a.creation55('vehicule',{...f,...patch},opt,id(1)));
 assert.throws(()=>a.creation55('unknown',f,opt,id(1)));assert.throws(()=>a.creation55('vehicule',f,opt,'bad'));
});
test('Confirmation stricte : refuse état opérationnel, autre référence et résultat sans id',()=>{
 const r={succes:true,module:'vehicule',id:id(5),reference:'TEST-01',statut_operationnel:'a_confirmer'};
 assert.equal(a.created55(r,valid),r);
 for(const patch of [{statut_operationnel:'operationnel'},{reference:'AUTRE'},{id:null},{succes:false},{module:'sac'}])assert.throws(()=>a.created55({...r,...patch},valid));
});
const line={id:id(3),application:'applicable',quantite:3,minimum:2,indispensable:false,alternative:null,o2:false};
test('Dotation : augmentation seulement et compare les valeurs attendues',()=>{
 const p=a.increase55(id(1),id(2),line,'4','3','Motif recette');assert.equal(p.p_quantite,4);assert.equal(p.p_minimum,3);assert.equal(p.p_quantite_avant,3);assert.equal(p.p_minimum_avant,2);
 for(const [q,m] of [['2','2'],['4','1'],['4','5'],['3','2'],['3.5','2'],['','2']])assert.throws(()=>a.increase55(id(1),id(2),line,q,m,'Motif recette'));
});
test('Dotation : non applicable, alternatif, O2 et champs inconnus bloqués',()=>{
 for(const patch of [{application:'a_configurer'},{alternative:'abc'},{o2:true},{o2:null},{minimum:null},{indispensable:null}])assert.equal(a.eligibleLine55({...line,...patch}),false);
});
test('Dotation : le matériel indispensable doit être complet',()=>{
 const r={...line,indispensable:true,minimum:3};
 assert.throws(()=>a.increase55(id(1),id(2),r,'4','3','Motif recette'));
 assert.equal(a.increase55(id(1),id(2),r,'4','4','Motif recette').p_minimum,4);
});
const sql=readFileSync(new URL('../sql/FPS276_RC55_INSTALLATION_RECETTE.sql',import.meta.url),'utf8');
const app=readFileSync(new URL('../app.html',import.meta.url),'utf8');
test('Migration transactionnelle sans changement de droits tables métier ni retrait du verrou O2',()=>{
 assert.match(sql,/BEGIN;[\s\S]*COMMIT;/);assert.match(sql,/verrou_provisoire_migration_o2/);
 assert.doesNotMatch(sql,/DROP\s+TRIGGER|DISABLE\s+TRIGGER|GRANT\s+(INSERT|UPDATE|DELETE)|UPDATE\s+public\.vehicules\s+SET\s+statut_operationnel\s*=\s*'operationnel'/i);
 assert.match(sql,/role_actif_v9\(\) IS DISTINCT FROM 'administrateur'/);
 assert.match(sql,/REVOKE ALL ON public\.creations_parc_rc55 FROM PUBLIC,anon,authenticated/);
});
test('Archivage limité et protégé contre relations ou QR existants',()=>{
 assert.match(sql,/Seules les fiches neuves RC55 jamais utilisees/);assert.match(sql,/pg_constraint/);assert.match(sql,/Etiquette QR deja emise/);
 assert.match(sql,/p_module NOT IN \('sac','unite'\)/);assert.doesNotMatch(sql,/DELETE FROM public\.(vehicules|sacs|unites_logistiques)/i);
});
test('Diagnostic O2 en lecture seule et aucun déblocage frontend',()=>{
 assert.match(sql,/diagnostic_oxygene_rc55\(\) RETURNS jsonb\s+LANGUAGE plpgsql STABLE/);
 assert.match(app,/const vpspLock86=c=>\/\^VPSP\/i\.test/);
 assert.match(app,/if\(vpspLock86\(car\)\)/);
 const diag=readFileSync(new URL('../sql/FPS276_RC55_DIAGNOSTIC_FINAL_LECTURE.sql',import.meta.url),'utf8');
 assert.match(diag,/BEGIN READ ONLY;/);assert.doesNotMatch(diag,/ALTER TABLE|UPDATE public\.|DELETE FROM public\.|INSERT INTO public\./i);
});
test('Attribution et personnalisation : première dotation et aucun inventaire existant',()=>{
 assert.match(sql,/Premiere attribution uniquement sur un vehicule jamais inventorie/);
 assert.match(sql,/Personnalisation reservee a la configuration initiale/);
 assert.match(sql,/p_quantite<d.quantite_attendue OR p_minimum<d.minimum_operationnel/);
 assert.match(sql,/d.suivi_pression_oxygene IS DISTINCT FROM false/);
});
test('QR : icône sans carré ajouté, scanner et RPC historiques conservés',()=>{
 assert.match(app,/fps-tile-visual svg\{width:clamp\(50px,16vw,84px\).*background:none/);
 assert.match(app,/qr-camera55/);assert.match(app,/scanner_qr_v9/);assert.match(app,/startQrCamera9/);
});
