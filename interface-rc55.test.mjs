import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import * as adm55 from '../admin-rc55.mjs';
import * as adm50 from '../admin-rc50.mjs';
import * as op9 from '../operationnel-v9.mjs';
const src=readFileSync(new URL('../app.html',import.meta.url),'utf8');
const code=src.slice(src.indexOf('async function createAsset55('),src.indexOf('async function configAssets50('));
const id=n=>'12345678-1234-1234-1234-'+String(n).padStart(12,'0');
class N {
 constructor(tag,t){this.tag=tag;this.textContent=t??'';this.children=[];this.value='';}
 append(n){n.parent=this;this.children.push(n)}
 remove(){if(this.parent)this.parent.children=this.parent.children.filter(x=>x!==this)}
 replaceChildren(){this.children=[]}
 all(){return [this,...this.children.flatMap(n=>n.all())]}
 querySelector(tag){return this.all().find(n=>n.tag===tag)}
}
function harness(admin=true){
 const h={data:new N('root'),g:0,calls:[],errors:[],refreshed:[],created:null};
 const el=(tag,t,p)=>{const n=new N(tag,t);p?.append(n);return n};
 const button=(p,t,fn)=>{const n=el('button',t,p);n.onclick=fn;return n};
 const ctx={adm55,adm50,op9,crypto:{randomUUID:()=>id(9)},isAdmin50:()=>admin,view:()=>{h.data=new N('root');return ++h.g},
 $:()=>h.data,active84:g=>h.g===g,back84:()=>{},navigate84:f=>f(),el,button,sectionCard:(p,t)=>el('section',t,p),message84:(p,t)=>el('p',t,p),
 line822:(p,l,v)=>el('p',l+': '+v,p),human84:s=>s,confirm:()=>true,error:e=>h.errors.push(e.message),
 formField822:(p,l,t,o)=>{const n=el(t,null,p);n.name=l;n.value=o.value??o.options?.[0]?.[0]??'';return n},
 formSubmit822:(f,t,cb,guard)=>{const n=button(f,t,async()=>{if(guard())await cb()});return n},
 configAssets50:async k=>{h.refreshed.push(k);h.data=new N('root');++h.g},administration8241:()=>{},
 rpc817:async(n,p)=>{h.calls.push([n,p]);
  if(n==='options_creation_rc55')return {types:['VPSP','abordage','tour_soins'],emplacements:[{id:id(2),label:'Local'}]};
  if(n==='creer_objet_rc55'){h.created=p;return {succes:true,module:p.p_module,id:id(1),reference:p.p_reference,statut_operationnel:'a_confirmer'}}
  if(n==='diagnostic_oxygene_rc55')return {verrou_migration:true,controle_o2:true,remise_en_service_automatique:false,vehicules:[{id:id(1),reference:'VPSP TEST',statut:'a_confirmer',etat_moteur:'bloque',motif:'Sac absent'}]};
  if(n==='dotation_vehicule_rc55')return h.cfg;
  if(n==='attribuer_dotation_vehicule_rc55'){h.cfg={...h.cfg,dotation_id:id(4),modifiable:false};return {succes:true,id:id(4)}}
  if(n==='archiver_fiche_neuve_rc55')return {succes:true,id:p.p_id,actif:false};
  throw Error('RPC inconnue '+n);
 }};
 vm.createContext(ctx);vm.runInContext(code,ctx);
 h.ctx=ctx;h.button=t=>h.data.all().find(x=>x.tag==='button'&&x.textContent===t);h.field=t=>h.data.all().find(x=>x.name===t);
 return h;
}
test('Interface RC55 : formulaire véhicule connecté réellement au RPC de création',async()=>{
 const h=harness();await h.ctx.createAsset55('vehicule');assert.deepEqual(h.errors,[]);
 for(const [k,v] of [['Référence','TEST-01'],['Type','VPSP'],['Marque','Test'],['Modèle','Test'],['Immatriculation','AA-123-BB'],['Motif de création','Recette véhicule']])h.field(k).value=v;
 await h.button('Créer la fiche').onclick();assert.equal(h.created.p_demande,id(9));assert.equal(h.created.p_reference,'TEST-01');assert.equal(h.created.p_module,'vehicule');assert.deepEqual(h.refreshed,['vehicule']);
});
test('Interface RC55 : écran création, dotation et O2 inaccessibles hors admin',async()=>{
 const h=harness(false);await h.ctx.createAsset55('sac');await h.ctx.dotationAdmin55('vehicule',{id:id(1)});await h.ctx.diagnosticO255();assert.deepEqual(h.calls,[]);
});
test('Interface RC55 : première attribution utilise le modèle catalogue',async()=>{
 const h=harness();h.cfg={statut:'a_confirmer',dotation_id:null,modeles:[{id:id(2),nom:'Modèle Test',code:'TEST',version:1}],articles:[],modifiable:true};
 await h.ctx.dotationAdmin55('vehicule',{id:id(1),reference:'TEST'});h.field('Modèle compatible').value=id(2);h.field('Motif').value='Dotation initiale';
 await h.button('Attribuer le modèle').onclick();assert.equal(h.calls.find(x=>x[0]==='attribuer_dotation_vehicule_rc55')[1].p_modele,id(2));
});
test('Interface RC55 : audit O2 affiche les blocages, sans action de remise en service',async()=>{
 const h=harness();await h.ctx.diagnosticO255();assert.ok(h.data.all().some(x=>x.textContent==='Sac absent'));assert.equal(h.data.all().filter(x=>x.tag==='button').length,0);assert.equal(h.calls.length,1);
});
test('Interface RC55 : archivage exige une action explicite et un motif',async()=>{
 const h=harness();h.ctx.archiveAsset55(h.data,'sac',{id:id(1),reference:'SAC TEST'},0);h.field('Motif d’archivage').value='Fiche créée par erreur';await h.button('Confirmer l’archivage').onclick();assert.equal(h.calls[0][0],'archiver_fiche_neuve_rc55');assert.equal(h.calls[0][1].p_id,id(1));assert.deepEqual(h.refreshed,['sac']);
});
