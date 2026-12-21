import {mode50,validateAtomic50} from './ligne-rc50.mjs';
// AES-GCM + PBKDF2; IndexedDB holds ciphertext only, no Supabase token.
export const DB='fps276-releves-v825', STORE='brouillons', CACHE='fps276-offline-v850';
export const TYPES=['vehicule','sac','unite'];
export const STATES=['bon_etat','deteriore','hors_service','manquant'];
export const STATUS={pending:'À synchroniser',manual:'À compléter en ligne',synced:'Enregistré / identique',conflict:'Conflit — à vérifier',uncertain:'Résultat non confirmé — à vérifier'};
const encoder=new TextEncoder(),decoder=new TextDecoder();
const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i,revision=/^[0-9a-f]{64}$/;
const LIMIT=8, MAXAGE=72*3600*1000;
const RAND=n=>crypto.getRandomValues(new Uint8Array(n));
const HEX=a=>Array.from(new Uint8Array(a),x=>x.toString(16).padStart(2,'0')).join('');
export const expired=d=>!Number.isFinite(Date.parse(d.prepared))||Date.now()-Date.parse(d.prepared)>MAXAGE||Date.parse(d.prepared)>Date.now()+5*60000;
export function canPrepare(s,uid,manager){return !!uid&&s?.auteur_id===uid&&s.statut==='en_cours'&&(['avant_mission','apres_mission'].includes(s.type_verification)||manager&&s.type_verification==='periodique');}
export function lineMode(kind,l){
 if(l.verrouille)return 'locked';
 if(l.atomique===true&&['sac','vehicule'].includes(kind))return mode50(l);
 if(!l.suivi)return 'simple';
 const mat=l.serie||l.fonctionnel||l.batterie||l.accessoires;
 if(kind!=='unite'||l.autre_suivi||l.oxygene||l.lot&&mat||!l.lot&&!mat)return 'manual';
 return l.lot?'lots':'equipment';
}
export function draftFrom(snapshot,owner,reference){
 if(!TYPES.includes(snapshot?.type)||!uuid.test(snapshot?.session??'')||!uuid.test(snapshot?.objet_id??'')||!uuid.test(owner??'')||snapshot.auteur!==owner
 ||!Array.isArray(snapshot.lignes)||snapshot.lignes.length<1||snapshot.lignes.length>500
 ||snapshot.lignes.some(l=>!uuid.test(l.id??'')||!revision.test(l.revision??'')||typeof l.nom!=='string')||
 new Set(snapshot.lignes.map(l=>l.id)).size!==snapshot.lignes.length)throw Error('Snapshot serveur non reconnu.');
 const d={schema:1,id:crypto.randomUUID(),owner,kind:snapshot.type,session:snapshot.session,object:snapshot.objet_id,reference:String(reference||'Inventaire').slice(0,160),
 type:snapshot.type_verification,prepared:snapshot.prepare_le,lines:snapshot.lignes.map(l=>({...l,mode:lineMode(snapshot.type,l),entry:null,status:null}))};
 if(expired(d))throw Error('Date de préparation invalide. Vérifie l’heure du téléphone.');return d;
}
function integer(v,min=0,max=1000000){if(!/^[0-9]+$/.test(String(v))||!Number.isSafeInteger(Number(v))||Number(v)<min||Number(v)>max)throw Error('Quantité entière invalide.');return Number(v);}
function date(v,required=false){
 if(!v&&!required)return null;
 if(!/^\d{4}-\d{2}-\d{2}$/.test(v||'')||!Number.isFinite(Date.parse(v+'T00:00:00Z'))||new Date(v+'T00:00:00Z').toISOString().slice(0,10)!==v)throw Error('Date invalide.');
 return v;
}
const trim=(v,max=160)=>{const s=String(v??'').trim();if(s.length>max)throw Error('Texte trop long.');return s||null};
function flag(v,required){if(!required)return null;if(v===true||v==='true')return true;if(v===false||v==='false')return false;throw Error('Contrôle obligatoire.');}
export function validateEntry(l,x){
 if(l.mode==='locked')throw Error('Ligne verrouillée.');
 if(l.atomique===true)return validateAtomic50(l,x);
 const quantite=integer(x.quantite),etat=x.etat,observations=trim(x.observations,2000);
 if(!STATES.includes(etat)||(quantite===0)!==(etat==='manquant'))throw Error('Quantité et état incohérents.');
 let utilisable=null,lots=[],equipements=[];
 if(l.mode==='simple'){
  utilisable=integer(x.utilisable,0,quantite);
  if(etat==='bon_etat'&&utilisable!==quantite||etat==='deteriore'&&utilisable>=quantite||['hors_service','manquant'].includes(etat)&&utilisable!==0)throw Error('Quantité utilisable incompatible avec l’état.');
 }else if(l.mode==='lots'){
  if(!Array.isArray(x.lots)||x.lots.length>500)throw Error('Lots invalides.');
  lots=x.lots.map(a=>{if(!['bon_etat','deteriore','emballage_endommage'].includes(a.etat))throw Error('État du lot obligatoire.');return {quantite:integer(a.quantite,1),numero_lot:trim(a.numero_lot),date_peremption:date(a.date_peremption,true),etat:a.etat}});
  if(lots.reduce((s,a)=>s+a.quantite,0)!==quantite)throw Error('Total des lots différent du constat.');
 }else if(l.mode==='equipment'){
  if(!Array.isArray(x.equipements)||x.equipements.length>500)throw Error('Équipements invalides.');
  equipements=x.equipements.map(a=>{const numero_serie=trim(a.numero_serie),reference_interne=trim(a.reference_interne);
   if(l.serie&&!numero_serie||!numero_serie&&!reference_interne||!STATES.slice(0,3).includes(a.etat))throw Error('Identification et état obligatoires.');
   return {numero_serie,reference_interne,etat:a.etat,test_fonctionnel:flag(a.test_fonctionnel,l.fonctionnel),batterie_conforme:flag(a.batterie_conforme,l.batterie),accessoires_conformes:flag(a.accessoires_conformes,l.accessoires),prochaine_maintenance:date(a.prochaine_maintenance),prochaine_verification:date(a.prochaine_verification)}});
  if(equipements.length!==quantite)throw Error('Nombre d’équipements différent du constat.');
  const ids=equipements.map(a=>a.numero_serie?'s:'+a.numero_serie:'r:'+a.reference_interne);
  if(new Set(ids).size!==ids.length)throw Error('Équipement identifié plusieurs fois.');
 }else if(l.mode==='manual'){
  if(!observations)throw Error('Renseigne les détails à reprendre en ligne (lots, péremptions, équipement ou O₂).');
 }else throw Error('Mode inconnu.');
 return {quantite,utilisable,etat,observations,lots,equipements};
}
export function pending(d){return d.lines.filter(l=>l.status==='pending'&&l.entry&&l.mode!=='manual'&&l.mode!=='locked');}
export function summary(d){const s={pending:0,manual:0,synced:0,conflict:0,uncertain:0,remaining:0};for(const l of d.lines)if(l.mode!=='locked'){if(l.status&&l.status in s)s[l.status]++;else s.remaining++;}return s;}
export function checkOwner(d,owner){return d?.schema===1&&d.owner===owner&&TYPES.includes(d.kind)&&uuid.test(d.session??'')&&uuid.test(d.object??'');}
export async function tagFor(owner,kind,session){return HEX(await crypto.subtle.digest('SHA-256',encoder.encode('fps276-v825:'+owner+':'+kind+':'+session)));}
async function derive(pass,salt){
 if(typeof pass!=='string'||pass.length<10||pass.length>128)throw Error('Phrase secrète : 10 à 128 caractères.');
 const material=await crypto.subtle.importKey('raw',encoder.encode(pass),'PBKDF2',false,['deriveKey']);
 return crypto.subtle.deriveKey({name:'PBKDF2',hash:'SHA-256',salt,iterations:600000},material,{name:'AES-GCM',length:256},false,['encrypt','decrypt']);
}
export async function encryptDraft(d,key,salt,tag,rev){
 const iv=RAND(12);const buf=encoder.encode(JSON.stringify(d));
 if(buf.byteLength>5_000_000)throw Error('Brouillon volumineux : réduire les détails.');
 const cipher=await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:encoder.encode(d.id+':'+rev+':'+tag)},key,buf);
 return {id:d.id,created:d.prepared,salt,iv,cipher,tag,rev};
}
export async function decryptDraft(record,pass){
 const key=await derive(pass,record.salt);
 let d;try{const plain=await crypto.subtle.decrypt({name:'AES-GCM',iv:record.iv,additionalData:encoder.encode(record.id+':'+record.rev+':'+record.tag)},key,record.cipher);d=JSON.parse(decoder.decode(plain));}catch{throw Error('Phrase secrète incorrecte ou brouillon endommagé.');}
 if(d?.schema!==1||d.id!==record.id||!Array.isArray(d.lines)||d.lines.length>500||await tagFor(d.owner,d.kind,d.session)!==record.tag)throw Error('Brouillon invalide.');
 return {d,key,record};
}
function db(){
 if(!globalThis.indexedDB||!globalThis.crypto?.subtle)throw Error('Stockage local sécurisé indisponible.');
 return new Promise((resolve,reject)=>{const r=indexedDB.open(DB,1);r.onupgradeneeded=()=>{r.result.createObjectStore(STORE,{keyPath:'id'});};r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(Error('Stockage local indisponible.'));r.onblocked=()=>reject(Error('Ferme les autres onglets FPS 276.'));});
}
async function trans(mode,fn){
 const d=await db();try{return await new Promise((resolve,reject)=>{
  const t=d.transaction(STORE,mode),s=t.objectStore(STORE);let value,reason;
  t.oncomplete=()=>resolve(value);t.onerror=t.onabort=()=>reject(reason||t.error||Error('Enregistrement local non confirmé.'));
  try{fn(s,v=>{value=v},e=>{reason=e;t.abort()})}catch(e){reason=e;t.abort();}
 });}finally{d.close();}
}
export async function listDrafts(){return trans('readonly',(s,done)=>{const r=s.getAll();r.onsuccess=()=>done(r.result.sort((a,b)=>String(b.created).localeCompare(String(a.created))));});}
export async function findDraft(id){return trans('readonly',(s,done)=>{const r=s.get(id);r.onsuccess=()=>done(r.result||null);});}
export async function hasDraft(owner,kind,session){const tag=await tagFor(owner,kind,session);return (await listDrafts()).some(r=>r.tag===tag)}
export async function createLocal(d,pass){
 const tag=await tagFor(d.owner,d.kind,d.session),salt=RAND(16),key=await derive(pass,salt),record=await encryptDraft(d,key,salt,tag,0);
 await trans('readwrite',(s,done,fail)=>{const r=s.getAll();r.onsuccess=()=>{if(r.result.length>=LIMIT){fail(Error('Limite de 8 brouillons sur cet appareil.'));return;}if(r.result.some(x=>x.tag===tag)){fail(Error('Un brouillon existe déjà pour cet inventaire.'));return;}s.add(record);done(true)}});
 return {d,key,record};
}
export async function saveLocal(v){
 const old=v.record,next=await encryptDraft(v.d,v.key,old.salt,old.tag,old.rev+1);
 await trans('readwrite',(s,done,fail)=>{const r=s.get(old.id);r.onsuccess=()=>{if(r.result?.rev!==old.rev){fail(Error('Brouillon modifié ou supprimé dans un autre onglet. Rouvre-le.'));return;}s.put(next);done(true);}});
 v.record=next;
}
export async function deleteLocal(v){
 await trans('readwrite',(s,done,fail)=>{const r=s.get(v.record.id);r.onsuccess=()=>{if(r.result?.rev!==v.record.rev){fail(Error('Brouillon modifié dans un autre onglet. Rouvre-le.'));return;}s.delete(v.record.id);done(true);}});
}
export async function offlineReady(){
 if(!navigator.serviceWorker||!globalThis.caches||!globalThis.crypto?.subtle)return false;
 const c=await caches.open(CACHE);
 return !!(await c.match(new URL('./ligne-rc50.mjs',location.href)))&&!!(await c.match(new URL('./hors-ligne.html',location.href)))&&!!(await c.match(new URL('./brouillons-v825.mjs',location.href)))&&!!(await c.match(new URL('./hors-ligne-v825.mjs',location.href)))&&!!navigator.serviceWorker.controller;
}
