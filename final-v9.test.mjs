import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {stripTypeScriptTypes} from 'node:module';
import vm from 'node:vm';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
const sql=read('sql/FPS276_V9_INSTALLATION_FINALE.sql'), app=read('app.html'), edge=read('supabase/functions/inviter-utilisateur-v9/index.ts'), act=read('activation-v9.html'),sw=read('fps276-sw.js');
test('O2 : huit références exactes et quatre tailles à quatre paires',()=>{
 for(const r of ['SO-018-212','SO-020-214','SO-021-118','SO-B4-105','SO-B8-213','SO-E03','SO-CAI01','SO-CAI02'])assert.ok(sql.includes(r));
 for(const size of ['S','M','L','XL'])assert.ok(sql.includes("'Gants taille "+size+"',4"));
 assert.ok(sql.includes("'Masque FFP2',2")&&sql.includes("'Filtre',1"));
 assert.match(sql,/couverture_n=0 AND p_couverture_peremption IS NULL/);
 assert.match(sql,/'Couverture de survie',2,'unite',true,p_couverture_peremption,2/);
});
test('migration : modèle révisé, contrôle de révision, aucune saisie inventée',()=>{
 assert.match(sql,/sha256\(convert_to\(snap::text/);
 assert.match(sql,/SAC-OXYGENE-276-ARCHIVE-V/);
 assert.match(sql,/INSERT INTO public\.dotations_sacs/);
 assert.doesNotMatch(sql,/INSERT INTO public\.(?:sessions_inventaires_sacs|lignes_inventaires_sacs|lots_inventaires_sacs|equipements_inventaires_sacs)\b/i);
 assert.doesNotMatch(sql,/UPDATE public\.(?:vehicules|sacs) SET statut_operationnel/i);
});
test('remise en service : contrôles existants et validation distincte',()=>{
 assert.match(sql,/pg_get_functiondef\('public\.evaluer_disponibilite_sac_o2\(uuid\)'/);
 assert.match(sql,/motif:=public\.evaluer_disponibilite_sac_o2/);
 assert.match(sql,/session_rec\.date_fin<rev\.applique_le/);
 assert.match(sql,/p_session IS NULL/);
 assert.match(sql,/pr->>'eligible' IS DISTINCT FROM 'true'/);
 assert.doesNotMatch(sql,/DROP TRIGGER|DISABLE TRIGGER/i);
 assert.match(app,/migration_o2_validee!==true/);
});
test('invitation : autorisation serveur et API service restreinte',()=>{
 assert.match(edge,/caller\.auth\.getUser\(token\)/);
 assert.match(edge,/await caller\.rpc\("preparer_invitation_final_v9"/);
 assert.match(edge,/backend\.auth\.admin\.inviteUserByEmail/);
 assert.match(sql,/email_confirmed_at IS NOT NULL/);
 assert.match(sql,/VALUES\(uid,reg\.matricule,reg\.nom,reg\.prenom,'benevole',true/);
 assert.match(sql,/REVOKE ALL ON FUNCTION public\.confirmer_envoi_invitation_final_v9\(uuid,uuid\),public\.marquer_invitation_incertaine_v9\(uuid\) FROM PUBLIC,anon,authenticated/);
 assert.doesNotMatch(act,/SUPABASE_SERVICE_ROLE_KEY/);
});
test('activation : lien isolé, URL nettoyée, cache interdit',()=>{
 assert.match(act,/history\.replaceState/);
 assert.match(act,/persistSession:false/);
 assert.match(act,/type!=='invite'/);
 assert.match(act,/auth\.updateUser\(\{password\}\)/);
 assert.match(sw,/name==='activation-v9.html'/);
 assert.match(sw,/cache:'no-store'/);
});
test('catalogue : proposition isolée et concurrence',()=>{
 assert.match(sql,/etat='brouillon' AND revision=p_revision/);
 assert.match(app,/Brouillon administratif isolé/);
 assert.match(sql,/ALTER TABLE public\.propositions_dotations_final_v9 ENABLE ROW LEVEL SECURITY/);
});
test('versions, transaction et syntaxe JS des nouvelles pages',()=>{
 assert.equal(JSON.parse(read('fps276-version.json')).version,'9.0.1');
 assert.match(sql,/BEGIN;/);assert.match(sql,/COMMIT;/);
 const es=stripTypeScriptTypes(edge).replace(/^import .*?;\n/m,'');new vm.Script(es);
 const activation=act.match(/<script type="module">([\s\S]*?)<\/script>/)[1];new vm.Script(activation);
});
