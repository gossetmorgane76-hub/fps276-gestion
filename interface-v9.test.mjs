// Exerce les fonctions réellement présentes dans app.html dans un DOM simulé.
// Ne lance ni navigateur ni Supabase ; les réponses sont exclusivement fictives.
import {readFileSync} from 'node:fs';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import * as op9 from '../operationnel-v9.mjs';
const source=readFileSync(new URL('../app.html',import.meta.url),'utf8');
const take=(start,end)=>source.slice(source.indexOf(start),source.indexOf(end,source.indexOf(start)));
class Node {
 constructor(tag,txt=''){this.tag=tag;this.textContent=txt??'';this.children=[];this.value='';this.dataset={};this.events={};this.required=false;this.disabled=false;this.checked=false;}
 append(x){this.children.push(x);x.parent=this;}
 remove(){if(this.parent)this.parent.children=this.parent.children.filter(x=>x!==this);}
 addEventListener(name,fn){this.events[name]=fn;}
 setAttribute(){}
 all(){return [this,...this.children.flatMap(n=>n.all())];}
 querySelector(selector){if(selector==='[data-reload-v9]')return this.all().find(n=>n.dataset.reloadV9);return null;}
 reportValidity(){return this.all().every(x=>!x.required||(x.type==='checkbox'?x.checked:String(x.value).trim()!==''));}
}
const id=n=>'12345678-1234-1234-1234-'+String(n).padStart(12,'0');
const car={id:id(1),reference:'VTP 023',type:'VTP'};
const radio={mouvement_id:id(2),materiel_id:id(3),reference:'M005',nom:'Radio Motorola R7',points_controle:['presence','batterie']};
const g2={mouvement_id:id(4),materiel_id:id(5),reference:'G2-006',nom:'Schiller G2',points_controle:['presence','autotest']};
const el=(tag,txt,p)=>{const n=new Node(tag,txt);p?.append(n);return n;};
const control=(p,k,l,type,v='',opts)=>{const label=el('label',l,p);const n=el(opts?'select':type==='textarea'?'textarea':'input','',label);n.name=k;n.value=v??'';n.type=type;n.options=opts;return n;};
const sectionCard=(p,t)=>el('section',t,p);
const button=(p,t,f)=>{const n=el('button',t,p);n.onclick=f;n.type='button';return n;};
function harness({items=[radio,g2],role='administrateur',mode='ok'}={}){
 const h={data:new Node('data'),generation:0,calls:[],errors:[],items,role,mode,revision:'a'.repeat(64),result:null};
 const managed=()=>['administrateur','logisticien'].includes(h.role);
 const checked=()=>managed()||['chef_poste','chef_equipe'].includes(h.role);
 const ctx={
  op9,currentUser:{id:id(9)},canCheck:checked,canEdit:managed,
  $:()=>h.data,view:()=>{h.data=new Node('data');return ++h.generation;},active84:g=>g===h.generation,
  navState84:()=>{},back84:()=>{},vehicle84:()=>{},navigate84:f=>f(),
  el,sectionCard,button,control,required84:x=>(x.required=true,x),select817:(f,k,l,o,v='')=>control(f,k,l,'text',v,o),
  message84:(p,t)=>el('p',t,p),status84:()=>{},human84:x=>String(x),label817:x=>x,value817:(p,l,v)=>el('p',l+': '+v,p),
  trailer84:c=>c.reference.startsWith('REM'),km84:x=>x,fuelLabel861:x=>x,levelOptions84:[['','Choisir'],['0','Vide'],['25','¼'],['50','½'],['75','¾'],['100','Plein']],levelValue84:x=>String(x).replace('%',''),
  confirm:()=>true,freshVehicle86:async()=>car,vehicleCheck84:null,writing84:false,
  operationalError86:(e,feedback,send)=>{feedback.textContent=e.message;if(e.refreshRequired||!e.code)send.dataset.uncertain='true';},
  error:(e)=>h.errors.push(e.message),vehicleResult818:(_,r)=>{h.result=r;},checkHistory84:()=>{},
  rpc817:async(name,p)=>{
   h.calls.push({name,p});
   if(name==='preparer_verification_vehicule_v8114')return {vehicule_id:car.id,kilometrage_applicable:true,carburant_applicable:true,kilometrage_avant_dps:10000,carburant_avant_dps:'75%',statut_operationnel:'a_confirmer'};
   if(name==='preparer_verification_complementaire_v9')return {vehicule_id:car.id,revision:h.revision,materiels:h.items,nombre_materiels:h.items.length,reponse_par_defaut:null,observation_si_non:true,controle_periodique:false,remise_en_service_autorisee:false};
   if(h.mode==='lock')throw {code:'55P03',message:'Affectation ou controle en cours : recharger.'};
   if(h.mode==='stale')throw {code:'P0001',message:'Checklist obsolete : recharger.'};
   const n=p.p_materiels?.length||0,non=p.p_materiels?.filter(m=>Object.values(m.reponses).some(v=>v===false)).length||0;
   return {vehicule_id:car.id,type_verification:p.p_type_verification,verification_id:id(8),resultat:non?'non_conforme':'conforme',materiels_controles:n,checklist_obligatoire:n>0,materiels_immobilises_par_signalement:non,materiels_non_operationnels:non,remise_en_service_materiel:false};
  }
 };
 vm.createContext(ctx);
 vm.runInContext(take('function save817(','function materialAction817(')+'\n'+take('const typesVeh818=','vehicleCheck84=vehicleCheck818;'),ctx);
 h.open=async type=>{await ctx.vehicleCheck818(car,type);return h.data.all().find(n=>n.tag==='form');};
 h.fill=(form,non=false)=>{for(const x of form.all()){
  if(x.name==='kilometrage')x.value='10000';
  else if(x.name==='niveau_carburant')x.value='75%';
  else if(x.name==='confirmation_visuelle')x.checked=true;
  else if(x.tag==='select')x.value=x.name.startsWith('proprete_')?'propre':non&&x.name.endsWith('_autotest')?'false':'true';
  x.events.change?.();
 }};
 h.send=async form=>form.onsubmit({preventDefault(){}});
 return h;
}
test('interface : deux matériels et réponses sans valeur par défaut',async()=>{const h=harness();const form=await h.open('avant_mission');assert.ok(form);assert.deepEqual(form.all().filter(n=>n.name?.startsWith('materiel_')).map(n=>n.value),['','','','']);assert.deepEqual(h.errors,[]);});
test('interface : NON sans observation ne contacte pas la RPC de validation',async()=>{const h=harness();const f=await h.open('avant_mission');h.fill(f,true);await h.send(f);assert.equal(h.calls.filter(c=>c.name.startsWith('enregistrer_')).length,0);});
test('interface : envoie booleens, revision et observation via RPC complète',async()=>{const h=harness();const f=await h.open('avant_mission');h.fill(f,true);f.all().find(n=>n.name==='obs_'+g2.mouvement_id).value='Autotest en défaut';await h.send(f);const c=h.calls.at(-1);assert.equal(c.name,'enregistrer_verification_vehicule_complete_v9');assert.equal(c.p.p_materiels[1].reponses.autotest,false);assert.equal(c.p.p_revision,h.revision);assert.equal(h.result.resultat,'non_conforme');});
test('interface : 55P03 désactive le bouton et propose le rechargement',async()=>{const h=harness({mode:'lock'});const f=await h.open('avant_mission');h.fill(f);await h.send(f);assert.equal(h.result,null);assert.ok(f.all().find(n=>n.type==='submit').disabled);assert.ok(f.querySelector('[data-reload-v9]'));h.mode='ok';await f.querySelector('[data-reload-v9]').onclick();await new Promise(r=>setImmediate(r));assert.equal(h.data.all().filter(n=>n.name?.startsWith('materiel_')).every(n=>n.value===''),true);});
test('interface : révision obsolète exige un rechargement',async()=>{const h=harness({mode:'stale'});const f=await h.open('avant_mission');h.fill(f);await h.send(f);assert.equal(h.result,null);assert.ok(f.querySelector('[data-reload-v9]'));});
test('interface : contrôle périodique inchangé et sans checklist rapide',async()=>{const h=harness();const f=await h.open('periodique');h.fill(f);await h.send(f);assert.equal(h.calls.at(-1).name,'enregistrer_verification_vehicule_v812');assert.equal(h.calls.some(c=>c.name==='preparer_verification_complementaire_v9'),false);});
test('interface : après mission sans affectation envoie une liste vide',async()=>{const h=harness({items:[]});const f=await h.open('apres_mission');h.fill(f);await h.send(f);assert.equal(h.calls.at(-1).name,'enregistrer_verification_vehicule_complete_v9');assert.equal(h.calls.at(-1).p.p_materiels.length,0);});
test('interface : périodique interdit au chef, vérification refusée au bénévole',async()=>{const h=harness({role:'chef_equipe'});await h.open('periodique');assert.equal(h.calls.length,0);const v=harness({role:'benevole'});await v.open('avant_mission');assert.equal(v.calls.length,0);});
function qrHarness(role='administrateur'){
 const h={data:new Node('data'),generation:0,calls:[],errors:[],role,print:0,opened:null};
 const code='FPS276:1:'+id(6);
 const manager=()=>['administrateur','logisticien'].includes(role);
 const check=()=>manager()||['chef_poste','chef_equipe'].includes(role);
 const row={type_objet:'vehicule',objet_id:car.id,reference:car.reference,qr_id:id(6),contenu_qr:code,actions:{verification_rapide:check(),controle_periodique:manager()},statut_operationnel:'a_confirmer'};
 h.code=code;h.row=row;
 const ctx={op9,currentUser:{id:id(9)},validRole8241:()=>role==='desactive'?null:role,canCheck:check,canEdit:manager,writing84:false,
  stopQrCamera9:()=>{},navState84:()=>{},view:()=>{h.data=new Node('data');return ++h.generation;},$ :()=>h.data,active84:g=>g===h.generation,back84:()=>{},
  el,sectionCard,button,primary84:button,result822:(p,t)=>el('p',t,p),message84:(p,t)=>el('p',t,p),status84:()=>{},
  qrAccess824:()=>{},vehicle84:x=>h.opened=x,sacDetail86:()=>{},material817:()=>{},logisticsUnit89:()=>{},navigate84:f=>f(),freshVehicle86:async()=>car,vehicleCheck818:()=>{},error:e=>h.errors.push(e.message),
  rpc817:async(n,p)=>{h.calls.push({name:n,p});if(h.error)throw h.error;return {...row,scan_valide:true,lecture_seule:true,verification_enregistree:false,remise_en_service:false};}
 };
 vm.createContext(ctx);vm.runInContext(take('async function qrOpen824(','async function startQrCamera9('),ctx);
 h.scan=raw=>ctx.qrOpen824(raw);
 return h;
}
test('interface QR : passe exclusivement par scanner_qr_v9, puis fiche sur action explicite',async()=>{const h=qrHarness();await h.scan(h.code);assert.equal(h.calls[0].name,'scanner_qr_v9');assert.equal(h.calls[0].p.p_code,h.code);assert.equal(h.opened,null);h.data.all().find(n=>n.textContent==='Ouvrir la fiche').onclick();assert.equal(h.opened,car.id);});
test('interface QR : le bénévole ne voit aucun bouton de vérification',async()=>{const h=qrHarness('benevole');await h.scan(h.code);assert.ok(h.data.all().some(n=>n.textContent==='Ouvrir la fiche'));assert.equal(h.data.all().some(n=>n.textContent==='Vérifier avant DPS'),false);});
test('interface QR : refus SQL n’ouvre aucune fiche',async()=>{const h=qrHarness('benevole');h.error={code:'42501',message:'Acces interdit'};await h.scan(h.code);assert.equal(h.opened,null);assert.equal(h.data.all().some(n=>n.textContent==='Ouvrir la fiche'),false);});
test('interface QR : code V8 et compte désactivé ne déclenchent aucun appel',async()=>{const h=qrHarness();await h.scan('vehicule.'+car.id);assert.equal(h.calls.length,0);const d=qrHarness('desactive');await d.scan(d.code);assert.equal(d.calls.length,0);});
test('V9.0.1 : nom du DPS saisi dans le contrôle conducteur et envoyé dans les observations authentifiées',async()=>{
 const h=harness();const f=await h.open('avant_mission');h.fill(f);f.all().find(n=>n.name==='nom_dps').value='Match au Kindarena';await h.send(f);
 const call=h.calls.at(-1);assert.equal(call.name,'enregistrer_verification_vehicule_complete_v9');assert.match(call.p.p_controles.observations,/^DPS : Match au Kindarena/);
 assert.equal(call.p.p_materiels.length,2);
});
