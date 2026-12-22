import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as m from '../correctif-v901.mjs';
import {rapportMail901} from '../supabase/functions/_shared/mail-fps276.mjs';
const id=n=>'12345678-1234-1234-1234-'+String(n).padStart(12,'0');
const stock=[{article_id:id(1),initialise:true,utilisable:5},{article_id:id(2),initialise:false,utilisable:9}];
const payload=(lines,reference='TR-CT-DPS')=>m.sortiePayload901(id(3),reference,'DPS','Match','Réarmement',lines,stock);
const line={article_id:id(1),quantite:2};
const r={id:id(3),reference_reserve:'TR-CT-DPS',auteur:'Auteur fictif',date_sortie:'2026-12-22T09:00:00Z',destination:'DPS',nom_dps:'Match',motif:'Réarmement',lignes:[{article_id:id(1),nom:'Compresse stérile',quantite:2,mouvement_id:id(4)}]};
test('sortie : deux réserves permises et nom du DPS conservé',()=>{for(const ref of Object.keys(m.reserves901)){const p=payload([line],ref);assert.equal(p.p_reference,ref);assert.equal(p.p_nom_dps,'Match');assert.deepEqual(p.p_lignes,[line]);}});
test('sortie : stock insuffisant, non compté, quantité invalide ou doublon refusés',()=>{
 for(const bad of [[{...line,quantite:6}],[{...line,quantite:-1}],[{...line,quantite:1.5}],[{article_id:id(2),quantite:1}],[line,line],[]])assert.throws(()=>payload(bad));
 assert.throws(()=>payload([line],'AUTRE'));
 assert.throws(()=>m.sortiePayload901(id(3),'AR-KIND','DPS','','motif',[line],[{...stock[0],utilisable:null}]));
});
test('dépenses : centimes exacts et coûts inconnus distingués des zéros',()=>{
 const rows=[{vehicule_id:id(1),statut:'terminee',date_fin:'2026-01-01T10:00:00Z',cout:'0.10'},{vehicule_id:id(1),statut:'terminee',date_fin:'2026-05-01',cout:'0.20'},{vehicule_id:id(1),statut:'terminee',date_fin:'2026-05-01',cout:null},{vehicule_id:id(1),statut:'terminee',date_fin:'2026-05-01',cout:0},{vehicule_id:id(1),statut:'planifiee',date_fin:'2026-05-01',cout:999},{vehicule_id:id(1),statut:'terminee',date_fin:'2025-03-01',cout:999}];
 const x=m.expenses901(rows,'2026').get(id(1));assert.equal(x.total,30);assert.equal(x.connus,3);assert.equal(x.manquants,1);assert.throws(()=>m.centimes901('-1'));
});
test('PDF : archive réelle exigée, plusieurs pages, nom DPS, pas de données non confirmées',()=>{
 assert.throws(()=>m.buildSortiePdf901({...r,lignes:[]}));assert.throws(()=>m.buildSortiePdf901({...r,lignes:[{...r.lignes[0],mouvement_id:''}]}));
 const pdf=new TextDecoder().decode(m.buildSortiePdf901({...r,lignes:Array.from({length:50},(_,i)=>({...r.lignes[0],nom:'Matériel '+i,mouvement_id:id(10+i)}))}));
 assert.match(pdf,/^%PDF-1\.4/);assert.match(pdf,/SORTIE CONSOMMABLES/);assert.match(pdf,/DPS : Match/);assert.match(pdf,/Count [2-9]/);assert.match(pdf,/%%EOF/);
});
test('mail PDF/Excel : échappe les champs et indique la pièce jointe',()=>{for(const format of ['PDF','Excel']){const h=rapportMail901({titre:'Test <script>',details:['<img>'],format});assert.match(h,/&lt;script&gt;/);assert.match(h,/&lt;img&gt;/);assert.ok(h.includes('document '+format));assert.doesNotMatch(h,/<script>/);}});
test('SQL : sortie groupée protégée, verrou de doublon et vérification de chaque mouvement',()=>{
 const s=readFileSync(new URL('../sql/FPS276_V9.0.1_CORRECTIF.sql',import.meta.url),'utf8');
 assert.match(s,/BEGIN;/);assert.match(s,/COMMIT;/);assert.match(s,/pg_advisory_xact_lock/);assert.match(s,/public\.enregistrer_mouvement_reserve_v9\(p_reference,v_mouvement/);assert.match(s,/m\.quantite=rec\.quantite AND m\.auteur_id=auth\.uid\(\)/);assert.match(s,/ALTER TABLE public\.sorties_consommables_v901 ENABLE ROW LEVEL SECURITY/);assert.match(s,/GRANT EXECUTE ON FUNCTION public\.reserver_mail_sortie_v901.*TO service_role/);assert.doesNotMatch(s,/UPDATE public\.(vehicules|sacs|stock_armoire_lots)\b/i);
});
test('exports : aucune utilisation automatique des adresses tous inventaires',()=>{
 const s=readFileSync(new URL('../sql/FPS276_V9.0.1_CORRECTIF.sql',import.meta.url),'utf8');
 const body=s.slice(s.indexOf('CREATE OR REPLACE FUNCTION public.etat_envois_export_v901'));
 assert.match(body,/WHERE actif AND type=v_type/);assert.match(body,/d\.type=v_rapport\.type/);assert.doesNotMatch(body,/type IN \('tous',v_/);
});
test('interface : sombre, DPS, sorties et dépenses ; pas de suppression de sécurité O2',()=>{
 const s=readFileSync(new URL('../app.html',import.meta.url),'utf8');assert.doesNotMatch(s,/id="(?:dashTheme|theme)"/);assert.match(s,/navIcon901\(b,x.id\)/);assert.match(s,/Nom du DPS \(facultatif\)/);assert.match(s,/creer_inventaire_dps_v901/);assert.match(s,/Dépenses par véhicule/);assert.match(s,/enregistrer_verification_vehicule_complete_v9/);assert.match(s,/verrou O₂/);assert.match(s,/envoyer-rapport-v901/);
});
test('création inventaire : le nom DPS sélectionne la RPC additive et la phase réelle',async()=>{
 const source=readFileSync(new URL('../app.html',import.meta.url),'utf8'),code=source.slice(source.indexOf('async function creerInventaireDps901('),source.indexOf('async function nomsDps901('));
 const {default:vm}=await import('node:vm');const calls=[];
 const ctx={invQuery:x=>x,client:{rpc:async(n,p)=>{calls.push({n,p});return {id:id(2),enregistre:true};}}};
 vm.createContext(ctx);vm.runInContext(code,ctx);
 await ctx.creerInventaireDps901('sac',id(1),'apres_mission','Match');await ctx.creerInventaireDps901('vehicule',id(1),'periodique','');
 assert.equal(calls[0].n,'creer_inventaire_dps_v901');assert.equal(calls[0].p.p_nom_dps,'Match');assert.equal(calls[0].p.p_type,'apres_mission');
 assert.equal(calls[1].n,'creer_inventaire_v9');await assert.rejects(ctx.creerInventaireDps901('sac',id(1),'periodique','Match'));assert.equal(calls.length,2);
});
