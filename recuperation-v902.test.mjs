import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {makeRecovery902,legacyParams902,clearOrdinarySession902} from '../recuperation-v902.mjs';

const uid='12345678-1234-1234-1234-123456789012',other='12345678-1234-1234-1234-123456789099';
const email='recette@example.test',token='012345',password='MotDePasseTest_2026';
const redirectTo='https://app.example.test/reinitialisation.html';
function harness(options={}){
 let time=1000000,session=null;const calls=[],cleared=[],user={id:uid,email,email_confirmed_at:'2026-01-01T00:00:00Z'};
 const env={options,calls,cleared,tick:n=>time+=n};
 const client={
  auth:{
   async resetPasswordForEmail(mail,opts){calls.push(['request',mail,opts]);if(options.pending)await options.pending;return options.sendError?{error:{status:429}}:{data:{},error:null};},
   async verifyOtp(params){calls.push(['verify',params]);if(options.verifyError||params.token&&params.token!==token)return {error:{code:'otp_expired'}};const u=options.wrongUser?{...user,id:other,email:'autre@example.test'}:user;session=u;return {data:{session:{user:u},user:u},error:null};},
   async setSession(params){calls.push(['legacy',params]);if(options.legacyError)return {error:{code:'bad_jwt'}};session=user;return {data:{session:{user},user},error:null};},
   async getUser(){calls.push(['user']);return options.expired?{error:{code:'session_not_found'}}:{data:{user:options.changedUser?{...user,id:other}:session},error:null};},
   async updateUser(params){calls.push(['update',params]);if(options.updateError)return {error:{code:'weak_password'}};return {data:{user:options.unknownUpdate?null:session},error:null};},
   async signOut(params){calls.push(['logout',params]);if(options.globalError&&params.scope==='global')return {error:{status:503}};session=null;return {error:null};}
  },
  async rpc(name){calls.push(['rpc',name]);return options.rpcError?{error:{code:'42501'}}:{data:{id:options.badProfile?other:uid,actif:!options.inactive,email_confirme:!options.unconfirmed,email}};}
 };
 env.flow=makeRecovery902(client,{redirectTo,now:()=>time,clearOrdinary:id=>cleared.push(id)});
 return env;
}
async function verified(h){await h.flow.requestCode(email);await h.flow.verifyCode(token);}
const names=h=>h.calls.map(c=>c[0]);
test('V902 : parcours complet ; code avec zéro initial ; session de récupération seule',async()=>{
 const h=harness();await h.flow.requestCode('  RECETTE@example.test  ');
 assert.equal(h.flow.state().phase,'code');
 assert.deepEqual(h.calls[0],['request',email,{redirectTo}]);
 await h.flow.verifyCode(token);assert.equal(h.flow.state().phase,'password');
 assert.deepEqual(h.calls[1],['verify',{email,token,type:'recovery'}]);
 assert.deepEqual(h.calls[3],['rpc','mon_compte_v821']);
 await h.flow.setPassword(password,password);
 assert.equal(h.flow.state().phase,'done');assert.equal(h.flow.state().email,'');
 assert.deepEqual(h.calls.find(x=>x[0]==='update'),['update',{password}]);
 assert.deepEqual(h.calls.at(-1),['logout',{scope:'global'}]);assert.deepEqual(h.cleared,[uid]);
});
test('V902 : aucune modification avant vérification ou envoi de code incomplet',async()=>{
 const h=harness();await assert.rejects(h.flow.setPassword(password,password));
 await assert.rejects(h.flow.verifyCode(token));await assert.rejects(h.flow.requestCode('sans-arobase'));assert.deepEqual(h.calls,[]);
 await h.flow.requestCode(email);for(const code of ['12345','1234567','-12345','1e2345','１２３４５６'])await assert.rejects(h.flow.verifyCode(code));
 assert.deepEqual(names(h),['request']);await assert.rejects(h.flow.setPassword(password,password));
});
test('V902 : code invalide ou expiré ne donne jamais accès au mot de passe',async()=>{
 const h=harness({verifyError:true});await h.flow.requestCode(email);
 await assert.rejects(h.flow.verifyCode(token),/invalide/);assert.equal(h.flow.state().phase,'code');
 assert.equal(h.flow.state().verifySeconds,2);await assert.rejects(h.flow.verifyCode(token),/Attends/);
 assert.equal(names(h).filter(x=>x==='verify').length,1);await assert.rejects(h.flow.setPassword(password,password));assert.ok(!names(h).includes('update'));
});
test('V902 : après cinq refus, pause locale de 60 secondes ; le serveur contrôle ses propres limites',async()=>{
 const h=harness();await h.flow.requestCode(email);
 for(let i=0;i<5;i++){await assert.rejects(h.flow.verifyCode('999999'));if(i<4)h.tick(2000);}
 assert.equal(h.flow.state().verifySeconds,60);await assert.rejects(h.flow.verifyCode(token),/Attends/);
 h.tick(60000);await h.flow.verifyCode(token);assert.equal(h.flow.state().phase,'password');
});
test('V902 : renvoi temporisé, aucun double envoi',async()=>{
 const h=harness();await h.flow.requestCode(email);assert.equal(h.flow.state().resendSeconds,60);
 await assert.rejects(h.flow.requestCode(),/Attends/);h.tick(60000);await h.flow.requestCode();
 assert.equal(names(h).filter(x=>x==='request').length,2);
});
test('V902 : changement adresse invalide le contexte de code ; pas de contournement du délai',async()=>{
 const h=harness();await h.flow.requestCode(email);
 await assert.rejects(h.flow.requestCode('autre@example.test'),/Modifier/);assert.ok(h.flow.changeEmail());assert.equal(h.flow.state().phase,'email');
 await assert.rejects(h.flow.verifyCode(token));await assert.rejects(h.flow.requestCode('autre@example.test'),/Attends/);
});
test('V902 : double clic pendant l’envoi refusé même avant mise à jour visuelle',async()=>{
 let finish;const pending=new Promise(resolve=>finish=resolve),h=harness({pending});
 const first=h.flow.requestCode(email);assert.equal(h.flow.state().busy,true);
 await assert.rejects(h.flow.requestCode(email));finish();await first;assert.equal(names(h).filter(x=>x==='request').length,1);
});
test('V902 : échec service mail et anti-énumération : message générique',async()=>{
 const h=harness({sendError:true});await assert.rejects(h.flow.requestCode(email),/Envoi non confirmé/);assert.equal(h.flow.state().phase,'email');assert.equal(h.flow.state().resendSeconds,60);
});
for(const key of ['inactive','wrongUser','badProfile','unconfirmed','rpcError']){
 test('V902 : preuve refusée pour '+key+' ; récupération locale révoquée',async()=>{
  const h=harness({[key]:true});await h.flow.requestCode(email);
  await assert.rejects(h.flow.verifyCode(token));assert.equal(h.flow.state().phase,'code');
  assert.deepEqual(h.calls.at(-1),['logout',{scope:'local'}]);assert.ok(!names(h).includes('update'));
 });
}
test('V902 : recontrôle du compte juste avant la modification et expiration en cours de saisie',async()=>{
 const opts={},h=harness(opts);await verified(h);opts.changedUser=true;
 await assert.rejects(h.flow.setPassword(password,password),/Session de récupération/);
 assert.equal(h.flow.state().phase,'email');assert.ok(!names(h).includes('update'));assert.deepEqual(h.calls.at(-1),['logout',{scope:'local'}]);
});
test('V902 : mot de passe trop court ou confirmation différente, aucun appel updateUser',async()=>{
 const h=harness();await verified(h);await assert.rejects(h.flow.setPassword('123','123'));await assert.rejects(h.flow.setPassword(password,'autre'));
 assert.equal(h.flow.state().phase,'password');assert.ok(!names(h).includes('update'));
});
test('V902 : refus Supabase du mot de passe sans annoncer de succès',async()=>{
 const h=harness({updateError:true});await verified(h);await assert.rejects(h.flow.setPassword(password,password),/refusée/);
 assert.equal(h.flow.state().phase,'password');assert.ok(!names(h).includes('logout'));
});
test('V902 : succès modification mais révocation globale non confirmée ; pas de second update',async()=>{
 const h=harness({globalError:true});await verified(h);const s=await h.flow.setPassword(password,password);
 assert.equal(s.phase,'done');assert.equal(s.revocationConfirmed,false);assert.deepEqual(h.calls.at(-1),['logout',{scope:'local'}]);
 await assert.rejects(h.flow.setPassword(password,password));assert.equal(names(h).filter(x=>x==='update').length,1);
});
test('V902 : anciens liens Supabase avec paire de jetons et token_hash, pas de réutilisation d’une session normale',async()=>{
 const link=legacyParams902('#type=recovery&access_token=fictif&refresh_token=fictif2','');const h=harness();await h.flow.openLegacy(link);assert.equal(h.flow.state().phase,'password');
 const h2=harness();await h2.flow.openLegacy(legacyParams902('','?type=recovery&token_hash=hash-fictif'));
 assert.deepEqual(h2.calls[0],['verify',{token_hash:'hash-fictif',type:'recovery'}]);
 for(const malformed of [legacyParams902('#type=signup&access_token=fictif&refresh_token=fictif2'),legacyParams902('#error_code=otp_expired'),legacyParams902('#type=recovery&access_token=seul')]){
  const h3=harness();await assert.rejects(h3.flow.openLegacy(malformed));assert.equal(h3.flow.state().phase,'email');assert.deepEqual(h3.calls,[]);
 }assert.equal(legacyParams902('',''),null);
});
test('V902 : abandon après OTP révoque uniquement la session de récupération',async()=>{
 const h=harness();await verified(h);await h.flow.abandon();assert.equal(h.flow.state().phase,'email');assert.deepEqual(h.calls.at(-1),['logout',{scope:'local'}]);await assert.rejects(h.flow.setPassword(password,password));
});
test('V902 : la session ordinaire d’une autre personne reste intacte',()=>{
 const key='fps276-recette-session-v8',map=new Map([[key,JSON.stringify({user:{id:other}})]]),storage={getItem:k=>map.get(k),removeItem:k=>map.delete(k)};
 assert.equal(clearOrdinarySession902(storage,uid),false);assert.ok(map.has(key));map.set(key,JSON.stringify({user:{id:uid}}));assert.equal(clearOrdinarySession902(storage,uid),true);assert.ok(!map.has(key));
});
test('V902 : modèle Recovery à code uniquement et session mémoire isolée ; les autres liens Auth restent inchangés',()=>{
 const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8'),recovery=read('mails/01-reinitialisation-mot-de-passe.html'),page=read('reinitialisation.html'),app=read('app.html'),sw=read('fps276-sw.js');
 assert.match(recovery,/\{\{ \.Token \}\}/);assert.doesNotMatch(recovery,/ConfirmationURL|<a\b|https?:\/\//i);
 assert.match(read('mails/02-changement-adresse-confirmation.html'),/ConfirmationURL/);assert.match(read('mails/05-invitation.html'),/ConfirmationURL/);
 assert.match(page,/persistSession:false,autoRefreshToken:false,detectSessionInUrl:false/);assert.match(page,/autocomplete="one-time-code"/);assert.match(page,/history\.replaceState/);
 assert.match(app,/location\.assign\(new URL\('\.\/reinitialisation\.html',location\.href\)\.href\)/);assert.doesNotMatch(app,/resetPasswordForEmail/);
 assert.match(sw,/fps276-offline-v902/);assert.match(sw,/name==='reinitialisation.html'/);assert.doesNotMatch(sw,/STATIC=\[[^\]]*recuperation-v902/);
});
