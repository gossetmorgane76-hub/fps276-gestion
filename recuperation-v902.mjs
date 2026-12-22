// FPS 276 V9.0.2 — récupération par OTP Auth, sans stockage persistant.
// Le serveur Supabase contrôle le code, son expiration et ses limites de tentatives.
export const resendDelay902=60_000;
const email902=v=>String(v??'').trim().toLowerCase();
const validEmail902=v=>v.length<=254&&/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
const err902=(message,code)=>Object.assign(new Error(message),{code});
const fail902=()=>err902('Code invalide, expiré ou compte indisponible. Vérifie le code ou demande-en un nouveau.','verification');
export function legacyParams902(hash='',search=''){
 const h=new URLSearchParams(hash.replace(/^#/,'')),q=new URLSearchParams(search.replace(/^\?/,''));
 const touched=['type','token_hash','access_token','refresh_token','error','error_code','code'].some(k=>h.has(k)||q.has(k));
 if(!touched)return null;
 if(h.has('error')||h.has('error_code')||q.has('error')||q.has('error_code')||(h.get('type')||q.get('type'))!=='recovery')return {invalid:true};
 const tokenHash=q.get('token_hash'),access=h.get('access_token'),refresh=h.get('refresh_token');
 if(tokenHash&&!access&&!refresh)return {tokenHash};
 if(!tokenHash&&access&&refresh)return {access,refresh};
 return {invalid:true};
}
export function clearOrdinarySession902(storage,uid){
 // Ne pas effacer une session ordinaire d'un autre compte sur un appareil partagé.
 try{const key='fps276-recette-session-v8',raw=storage.getItem(key);if(!raw)return false;
  const data=JSON.parse(raw);
  if(data?.user?.id===uid){storage.removeItem(key);return true;}
 }catch{}
 return false;
}
export function makeRecovery902(client,{redirectTo,now=()=>Date.now(),clearOrdinary=()=>{}}={}){
 let phase='email',email='',verified=null,busy=false,nextSend=0,nextVerify=0,attempts=0,revocationConfirmed=null;
 const state=()=>({phase,email,busy,resendSeconds:Math.max(0,Math.ceil((nextSend-now())/1000)),verifySeconds:Math.max(0,Math.ceil((nextVerify-now())/1000)),revocationConfirmed});
 async function run(work){
  if(busy)throw err902('Une demande est déjà en cours.','busy');
  busy=true;try{return await work();}finally{busy=false;}
 }
 async function dropRecovery(){
  try{await client.auth.signOut({scope:'local'});}catch{}
  verified=null;
 }
 async function activeAccount(expectedId,expectedEmail){
  const u=await client.auth.getUser();
  const actual=u?.data?.user;
  if(u?.error||!actual?.id||!actual.email_confirmed_at||actual.id!==expectedId||(expectedEmail&&email902(actual.email)!==expectedEmail))throw fail902();
  const profile=await client.rpc('mon_compte_v821');
  if(profile?.error||profile?.data?.actif!==true||profile.data.id!==actual.id||profile.data.email_confirme!==true||(expectedEmail&&email902(profile.data.email)!==expectedEmail))throw fail902();
  return actual.id;
 }
 async function requestCode(value=email){
  if(!['email','code'].includes(phase))throw err902('Reviens à la connexion pour une autre demande.','phase');
  const requested=email902(value);
  if(!validEmail902(requested))throw err902('Renseigne une adresse e-mail valide.','email');
  if(phase==='code'&&requested!==email)throw err902('Utilise Modifier l’adresse pour changer de compte.','email');
  if(nextSend>now())throw err902('Attends avant de demander un nouveau code.','delai');
  return run(async()=>{
   // Le réglage anti-abus serveur reste obligatoire ; ce délai n'est qu'une aide utilisateur.
   nextSend=now()+resendDelay902;
   try{
    const result=await client.auth.resetPasswordForEmail(requested,{redirectTo});
    if(result?.error)throw result.error;
   }catch{throw err902('Envoi non confirmé. Attends un instant puis réessaie.','envoi');}
   email=requested;phase='code';attempts=0;nextVerify=0;
   return state();
  });
 }
 function changeEmail(){
  if(busy||phase!=='code')return false;
  phase='email';email='';attempts=0;nextVerify=0;return true;
 }
 async function verifyCode(value){
  if(phase!=='code'||!email)throw err902('Demande d’abord un code.','phase');
  const token=String(value??'').trim();
  if(!/^[0-9]{6}$/.test(token))throw err902('Saisis les six chiffres du code.','format');
  if(nextVerify>now())throw err902('Attends avant de réessayer.','delai');
  return run(async()=>{
   let accepted=false;
   try{
    const r=await client.auth.verifyOtp({email,token,type:'recovery'});
    if(r?.error||!r?.data?.session)throw fail902();
    accepted=true;
    const user=r.data.session.user;
    if(!user?.id||email902(user.email)!==email||(r.data.user&&r.data.user.id!==user.id))throw fail902();
    verified=await activeAccount(user.id,email);attempts=0;nextVerify=0;phase='password';
    return state();
   }catch{
    if(accepted)await dropRecovery();
    attempts++;nextVerify=now()+(attempts%5===0?60_000:2000);
    throw fail902();
   }
  });
 }
 async function openLegacy(params){
  if(phase!=='email'||!params||params.invalid)throw err902('Ancien lien expiré ou invalide. Demande un nouveau code.','legacy');
  return run(async()=>{
   let accepted=false;
   try{
    const r=params.tokenHash?await client.auth.verifyOtp({token_hash:params.tokenHash,type:'recovery'}):await client.auth.setSession({access_token:params.access,refresh_token:params.refresh});
    if(r?.error||!r?.data?.session)throw fail902();
    accepted=true;const u=r.data.session.user;
    if(!u?.id||!validEmail902(email902(u.email)))throw fail902();
    const actualEmail=email902(u.email);verified=await activeAccount(u.id,actualEmail);
    email=actualEmail;phase='password';return state();
   }catch{
    if(accepted)await dropRecovery();
    throw err902('Ancien lien expiré ou invalide. Demande un nouveau code.','legacy');
   }
  });
 }
 async function setPassword(password,confirmation){
  if(phase!=='password'||!verified)throw err902('Vérifie d’abord ton code.','phase');
  if(typeof password!=='string'||password.length<12||password.length>128||password!==confirmation)throw err902('Choisis un mot de passe de 12 à 128 caractères et confirme-le à l’identique.','password');
  return run(async()=>{
   const uid=verified;
   try{await activeAccount(uid,email);}
   catch{await dropRecovery();phase='email';email='';throw err902('Session de récupération expirée ou compte indisponible. Demande un nouveau code.','session');}
   let response;
   try{response=await client.auth.updateUser({password});}
   catch{throw err902('Modification non confirmée. Essaie de te connecter avec le nouveau mot de passe avant de refaire une demande.','update');}
   if(response?.error)throw err902('Modification refusée. Vérifie ton mot de passe ou demande un nouveau code.','update');
   if(response?.data?.user?.id!==uid)throw err902('Modification non confirmée. Essaie de te connecter avec le nouveau mot de passe avant de refaire une demande.','update');
   // Une fois la modification confirmée, ne jamais répéter l'appel, même si la révocation échoue.
   phase='done';verified=null;email='';
   try{const result=await client.auth.signOut({scope:'global'});revocationConfirmed=!result?.error;}
   catch{revocationConfirmed=false;}
   if(!revocationConfirmed)await dropRecovery();
   try{clearOrdinary(uid);}catch{}
   return state();
  });
 }
 async function abandon(){
  if(busy)return false;
  if(verified)await run(dropRecovery);
  phase='email';email='';return true;
 }
 return Object.freeze({state,requestCode,changeEmail,verifyCode,openLegacy,setPassword,abandon});
}
