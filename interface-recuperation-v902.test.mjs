import {test} from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
import * as recovery from '../recuperation-v902.mjs';
const html=readFileSync(new URL('../reinitialisation.html',import.meta.url),'utf8');
const script=html.match(/<script type="module">([\s\S]*?)<\/script>/)[1]
 .replace(/^\s*import \{.*?\} from .*?;\s*/, 'const {makeRecovery902,legacyParams902,clearOrdinarySession902}=modules;\n')
 .replace(/await import\('https:\/\/cdn\.jsdelivr\.net\/npm\/@supabase\/supabase-js@2\/\+esm'\)/,'await Promise.resolve({createClient:()=>mockClient})');
function node(){return {hidden:false,value:'',textContent:'',disabled:false,children:[],classList:{toggle(){}},setAttribute(){},reportValidity(){return true;},focus(){this.focused=true;}}}
const wait=()=>new Promise(resolve=>setImmediate(resolve));
async function boot({hash='',error=false,inactive=false}={}){
 const byId=Object.fromEntries([...html.matchAll(/\bid="([^"]+)"/g)].map(m=>[m[1],node()]));
 byId.steps.children=[node(),node(),node()];const calls=[];
 let session=null;const user={id:'u-recette',email:'recette@example.test',email_confirmed_at:'confirmed'};
 const client={auth:{
  resetPasswordForEmail:async(email,opts)=>{calls.push(['request',email,opts]);return {error:null};},
  verifyOtp:async(params)=>{calls.push(['verify',params]);if(error||params.token&&params.token!=='012345')return {error:{code:'otp_expired'}};session=user;return {data:{session:{user},user},error:null};},
  setSession:async()=>{session=user;return {data:{session:{user},user},error:null};},
  getUser:async()=>({data:{user:session},error:null}),
  updateUser:async(payload)=>{calls.push(['password',payload]);return {data:{user:session},error:null};},
  signOut:async(p)=>{calls.push(['signout',p]);session=null;return {error:null};}
 },rpc:async()=>({data:{id:user.id,actif:!inactive,email_confirme:true,email:user.email}})};
 const url=new URL('https://app.example.test/reinitialisation.html'+hash),location={href:url.href,hash:url.hash,search:url.search,pathname:url.pathname,assign:x=>calls.push(['navigate',x])};
 const ctx={document:{getElementById:id=>byId[id]},modules:recovery,mockClient:client,URL,location,history:{replaceState(a,b,p){calls.push(['clean',p]);location.href=new URL(p,url).href;location.hash='';location.search='';}},localStorage:{getItem:()=>null},setInterval:()=>1,clearInterval:()=>{},Promise,console};
 vm.createContext(ctx);await vm.runInContext('(async()=>{'+script+'})()',ctx);
 return {byId,calls,submit:async id=>{byId[id].onsubmit({preventDefault(){}});await wait();}};
}
test('DOM simulé : écrans e-mail → code → nouveau mot de passe → confirmation',async()=>{
 const h=await boot(),n=h.byId;
 assert.equal(n.request.hidden,false);assert.equal(n.recovery.hidden,true);assert.equal(n.send.disabled,false);
 n.mail.value='recette@example.test';await h.submit('request');
 assert.equal(n.verification.hidden,false);assert.equal(n.recovery.hidden,true);assert.match(n.recipient.textContent,/recette@example.test/);assert.equal(n.resend.disabled,true);
 n.code.value='012345';await h.submit('verification');
 assert.equal(n.recovery.hidden,false);assert.equal(n.verification.hidden,true);assert.equal(n.code.value,'');
 n.pw.value=n.confirm.value='MotDePasseTest_2026';await h.submit('recovery');
 assert.equal(n.success.hidden,false);assert.equal(n.pw.value,'');assert.equal(n.confirm.value,'');assert.equal(n.recovery.hidden,true);
 assert.match(n.heading.textContent,/modifié/);assert.equal(h.calls.filter(c=>c[0]==='password').length,1);
});
test('DOM simulé : code refusé ; mot de passe reste masqué',async()=>{
 const h=await boot({error:true}),n=h.byId;n.mail.value='recette@example.test';await h.submit('request');n.code.value='012345';await h.submit('verification');
 assert.equal(n.verification.hidden,false);assert.equal(n.recovery.hidden,true);assert.match(n.notice.textContent,/invalide/);assert.equal(n.verify.disabled,true);
});
test('DOM simulé : lien ancien ; URL nettoyée avant accès à la page de mot de passe',async()=>{
 const h=await boot({hash:'#type=recovery&access_token=fictif&refresh_token=fictif2'});assert.deepEqual(h.calls[0],['clean','/reinitialisation.html']);assert.equal(h.byId.recovery.hidden,false);
});
