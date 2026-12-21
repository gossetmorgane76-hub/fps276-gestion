import {readFileSync} from 'node:fs';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import * as adm50 from '../admin-rc50.mjs';
import * as line50 from '../ligne-rc50.mjs';
import * as op9 from '../operationnel-v9.mjs';
const source=readFileSync(new URL('../app.html',import.meta.url),'utf8');
const take=(start,end)=>source.slice(source.indexOf(start),source.indexOf(end,source.indexOf(start)));
class Node {
 constructor(tag,txt=''){this.tag=tag;this.textContent=txt??'';this.children=[];this.value='';this.dataset={};this.events={};this.required=false;this.disabled=false;this.checked=false;}
 append(x){this.children.push(x);x.parent=this;}
 remove(){if(this.parent)this.parent.children=this.parent.children.filter(x=>x!==this);}
 replaceChildren(){this.children=[];}
 addEventListener(name,fn){this.events[name]=fn;}
 setAttribute(){}
 all(){return [this,...this.children.flatMap(n=>n.all())];}
 querySelector(selector){return this.all().find(n=>n.tag===selector)||null;}
 reportValidity(){return this.all().every(x=>!x.required||x.disabled||String(x.value).trim()!=='');}
}
const el=(tag,txt,p)=>{const n=new Node(tag,txt);p?.append(n);return n;};
const button=(p,t,f)=>{const n=el('button',t,p);n.onclick=f;n.type='button';return n;};
const sectionCard=(p,t)=>el('section',t,p);
const id=n=>'12345678-1234-1234-1234-'+String(n).padStart(12,'0');
const row={id:id(2),nom:'TEST',prenom:'Bénévole',role:'benevole',actif:true,matricule:'T002',habilitations_actives:0};
function harness(role='administrateur'){
 const h={data:new Node('data'),generation:0,calls:[],errors:[],role,accounts:[{id:id(1),nom:'Admin',prenom:'Test',role:'administrateur',actif:true}, {...row}],matricules:[],mat:null,conflict:false};
 const ctx={adm50,line50,op9,profile:{role,actif:true},currentUser:{id:id(1)},writing84:false,
 view:()=>{h.data=new Node('data');return ++h.generation},$:()=>h.data,active84:g=>g===h.generation,navState84:()=>{},back84:()=>{},dashboard84:()=>{},navigate84:f=>f(),el,button,sectionCard,
 message84:(p,t)=>el('p',t,p),line822:(p,l,v)=>el('p',l+': '+v,p),stat822:()=>{},human84:x=>x,date84:x=>x,
 formField822:(p,label,type,opts={})=>{const lab=el('label',label,p),x=el(type==='select'?'select':'input',null,lab);x.value=opts.value??(opts.options?.[0]?.[0]??'');x.required=!!opts.required;x.name=label;return x},
 confirm:()=>true,error:e=>h.errors.push(e.message),freshNavigationProfile8241:async()=>true,
 formSubmit822:(f,title,fn,guard)=>{const b=button(f,title,async()=>{if(guard())await fn()});f.onsubmit=async ev=>{ev.preventDefault();if(guard())await fn();};return b},
 canCheck:()=>role!=='benevole',canEdit:()=>role==='administrateur'||role==='logisticien',
 inventorySession:async()=>{h.reopen=true},sacInventorySession:async()=>{h.reopen=true},
 rpc817:async(n,p={})=>{h.calls.push({name:n,p});if(n==='lister_comptes_v9')return h.accounts;
  if(n==='modifier_compte_v9'){const r=h.accounts.find(x=>x.id===p.p_profil_id);r.role=p.p_role;r.actif=p.p_actif;return {succes:true,profil_id:r.id,role:r.role,actif:r.actif};}
  if(n==='lister_matricules_v9')return h.matricules;
  if(n==='autoriser_matricule_v9'){h.matricules.push({matricule:p.p_matricule,nom:p.p_nom,prenom:p.p_prenom,actif:true,inscrit:false});return {succes:true,matricule:p.p_matricule};}
  if(n==='lister_habilitations_v9')return [];
  if(n==='catalogue_habilitations_rc50')return ['stock.read'];
  if(n==='modifier_habilitation_v9')return {resultat:'OK',profil:p.p_profil,permission:p.p_permission,actif:p.p_actif};
  if(n==='preparer_ligne_sac_v9'||n==='preparer_ligne_vehicule_rc50')return {id:h.line.id,session_id:h.session.id,revision:'a'.repeat(64),donnees:{ligne:h.line,lots:[],equipements:[]}};
  if(n==='saisir_ligne_sac_v9'||n==='saisir_ligne_vehicule_rc50')return {id:h.line.id,etat:h.conflict?'conflit':'enregistre',enregistre:!h.conflict};
  throw Error('RPC inconnue '+n);
 }};
 vm.createContext(ctx);
 vm.runInContext(take('const isAdmin50=','// Relire le profil en base')+'\n'+take('async function atomicInventory50(','async function inventoryLine('),ctx);
 h.open=tab=>ctx.administration8241(tab);
 h.btn=t=>h.data.all().find(x=>x.tag==='button'&&x.textContent===t);
 h.field=t=>h.data.all().find(x=>x.name===t);
 h.form=()=>h.data.all().find(x=>x.tag==='form');
 h.atomic=async(kind,flags={})=>{h.session={id:id(3),statut:'en_cours'};h.line={id:id(4),nom_article:'Article test',categorie:'Test',quantite_attendue:1,minimum_operationnel:1,...flags};await ctx.atomicInventory50(kind,{id:id(5),reference:'TEST'},h.session,h.line);};
 return h;
}
test('écran admin : lister via RPC, protéger son compte, modifier autre compte',async()=>{const h=harness();await h.open('comptes');assert.equal(h.calls[0].name,'lister_comptes_v9');assert.equal(h.data.all().filter(x=>x.textContent==='Modifier le compte').length,1);h.btn('Modifier le compte').onclick();h.field('Nouveau rôle').value='chef_equipe';h.field('Motif de la modification').value='Promotion test';await h.btn('Enregistrer').onclick();assert.equal(h.calls.find(x=>x.name==='modifier_compte_v9').p.p_role,'chef_equipe');assert.equal(h.accounts[1].role,'chef_equipe');});
test('écran admin : aucun appel pour autres rôles',async()=>{for(const r of ['logisticien','chef_poste','chef_equipe','benevole']){const h=harness(r);await h.open('comptes');assert.equal(h.calls.length,0);}});
test('écran matricule : normalisation et sauvegarde',async()=>{const h=harness();await h.open('matricules');h.field('Matricule').value=' T003 ';h.field('Nom').value='test';h.field('Prénom').value='Claire';await h.btn('Autoriser le matricule').onclick();assert.equal(h.calls.find(x=>x.name==='autoriser_matricule_v9').p.p_matricule,'T003');});
test('écran habilitation : catalogue serveur et formulaire réel',async()=>{const h=harness();await h.open('habilitations');h.field('Compte').value=id(2);h.field('Permission délégable').value='stock.read';h.field('Motif de la modification').value='Recette test';await h.btn('Enregistrer l’habilitation').onclick();assert.equal(h.calls.find(x=>x.name==='modifier_habilitation_v9').p.p_permission,'stock.read');});
test('interface ligne sac : transaction atomique et révision exacte',async()=>{const h=harness();await h.atomic('sac');h.field('Quantité constatée').value='1';h.field('Quantité utilisable').value='1';h.field('État général').value='bon_etat';await h.form().onsubmit({preventDefault(){}});const c=h.calls.find(x=>x.name==='saisir_ligne_sac_v9');assert.equal(c.p.p_revision,'a'.repeat(64));assert.equal(c.p.p_quantite,1);assert.equal(h.reopen,true);});
test('interface véhicule : conflit empêche confirmation et nouvel envoi',async()=>{const h=harness();h.conflict=true;await h.atomic('vehicule');h.field('Quantité constatée').value='1';h.field('Quantité utilisable').value='1';h.field('État général').value='bon_etat';await h.form().onsubmit({preventDefault(){}});assert.equal(h.reopen,undefined);assert.ok(h.btn('Recharger le relevé serveur'));await h.form().onsubmit({preventDefault(){}});assert.equal(h.calls.filter(x=>x.name==='saisir_ligne_vehicule_rc50').length,1);});
test('interface inventaire : un bénévole ne charge pas de préparation',async()=>{const h=harness('benevole');await h.atomic('sac');assert.equal(h.calls.length,0);});
