import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import {menusFor,routeAllowed,tabsFor} from '../navigation-v8241.mjs';
import * as v901 from '../correctif-v901.mjs';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
const app=read('app.html');
const sql=read('sql/FPS276_V9.0.3_SORTIES_CHEFS.sql');
const old=read('sql/FPS276_V9.0.1_CORRECTIF.sql');
const rollback=read('sql/FPS276_V9.0.3_RETOUR_ARRIERE.sql');
const roles=['administrateur','logisticien','chef_poste','chef_equipe','benevole'];
const id=n=>'12345678-1234-1234-1234-'+String(n).padStart(12,'0');
const code=app.slice(app.indexOf('const pendingSortie901='),app.indexOf('async function maintenance822(){'));
const checks=app.slice(app.indexOf('const canEdit='),app.indexOf('let currentUser=null;'));
class N{
 constructor(tag,t){this.tag=tag;this.textContent=t??'';this.children=[];this.value='';this.dataset={};this.disabled=false;}
 append(n){n.parent=this;this.children.push(n)}
 remove(){if(this.parent)this.parent.children=this.parent.children.filter(x=>x!==this)}
 all(){return [this,...this.children.flatMap(n=>n.all())]}
 querySelectorAll(tag){return this.all().filter(n=>n.tag===tag)}
 setAttribute(){}
 reportValidity(){return true}
}
function harness(role='chef_poste',actif=true){
 const h={data:new N('root'),g:0,calls:[],errors:[],messages:[],back:[],pending:new Map(),saved:null};
 const el=(tag,t,p)=>{const n=new N(tag,t);p?.append(n);return n};
 const button=(p,t,fn)=>{const n=el('button',t,p);n.onclick=fn;return n};
 const stock=[{article_id:id(1),nom:'Compresse',initialise:true,utilisable:5},{article_id:id(2),nom:'Gants',initialise:true,utilisable:15},{article_id:id(5),nom:'Non compté',initialise:false,utilisable:0}];
 const ctx={currentUser:{id:id(8)},profile:{role,actif},writing84:false,v901,
  view:t=>{h.data=new N('root',t);return ++h.g},$:()=>h.data,active84:g=>h.g===g&&ctx.profile?.actif===true,
  navState84:()=>{},back84:(p,l,fn)=>{h.back.push(l);return button(p,l,fn)},stock822:()=>{},
  el,button,primary84:button,sectionCard:(p,t)=>el('section',t,p),
  message84:(p,t)=>{h.messages.push(t);return el('p',t,p)},
  control:(p,name,label,type,value,opts)=>{const n=el(type,null,p);n.name=name;n.value=value;n.opts=opts;return n},
  required84:x=>x,error:e=>h.errors.push(e.message),value817:(p,l,v)=>el('p',l+': '+v,p),date84:d=>d,
  confirm:()=>true,crypto:{randomUUID:()=>id(3)},pending84:k=>h.pending.get(k),
  storePending84:(k,v)=>(h.pending.set(k,v),true),dropPending84:k=>h.pending.delete(k),
  definite84:()=>true,operationalError86:e=>h.errors.push(e.message),
  rpc817:async(n,p)=>{h.calls.push([n,p]);
   if(n==='articles_sortie_v903')return stock;
   if(n==='sortir_consommables_v901'){
    h.saved={id:p.p_id,reference_reserve:p.p_reference,destination:p.p_destination,nom_dps:p.p_nom_dps,motif:p.p_motif,auteur:'Chef recette',date_sortie:'2026-12-22T13:00:00Z',etat_mail:'non_envoye',lignes:p.p_lignes.map((x,i)=>({...x,nom:stock.find(s=>s.article_id===x.article_id).nom,mouvement_id:id(10+i)}))};return h.saved;
   }
   if(n==='lire_sortie_consommables_v901')return h.saved;
   if(n==='historique_sorties_consommables_v901')return h.saved?[h.saved]:[];
   throw Error('RPC inattendue');
  },
  client:{functions:{invoke:async(n,{body})=>{h.calls.push([n,body]);h.saved.etat_mail='envoye';return {data:{etat:'envoye',id:body.id},error:null}}}}
 };
 vm.createContext(ctx);vm.runInContext(checks+'\n'+code,ctx);
 h.ctx=ctx;h.button=t=>h.data.all().find(n=>n.tag==='button'&&n.textContent===t);h.field=n=>h.data.all().find(x=>x.name===n);return h;
}
test('V903 : raccourci en tête du menu des quatre rôles habilités, stock global réservé aux managers',()=>{
 for(const r of roles){
  const p={role:r,actif:true},m=menusFor(p,true),allowed=r!=='benevole';
  assert.equal(routeAllowed('sorties',p,true),allowed,r);
  assert.equal(m.some(x=>x.id==='stock'),['administrateur','logisticien'].includes(r),r);
  if(allowed)assert.equal(m.findIndex(x=>x.id==='sorties'),3);
  assert.equal(routeAllowed('sorties',{...p,actif:false},true),false);
  assert.equal(routeAllowed('sorties',p,false),false);
  assert.ok(!tabsFor(p,true).some(x=>x.id==='sorties'));
 }
 assert.match(app,/sorties:\(\)=>sortiesMenu901\(\)/);
});
for(const role of ['chef_poste','chef_equipe'])test('V903 : '+role+' ouvre les deux réserves et ses bons, sans lien stock global',()=>{
 const h=harness(role);h.ctx.sortiesMenu901();
 assert.equal(h.data.querySelectorAll('button').filter(n=>n.textContent==='Nouvelle sortie').length,2);
 assert.equal(h.data.querySelectorAll('button').filter(n=>n.textContent==='Mes bons PDF').length,2);
 assert.deepEqual(h.back,[]);assert.deepEqual(h.calls,[]);
});
for(const role of ['chef_poste','chef_equipe'])test('V903 : '+role+' enregistre une sortie, puis retrouve le bon et le transmet',async()=>{
 const h=harness(role),ref=role==='chef_poste'?'AR-KIND':'TR-CT-DPS';
 await h.ctx.sortieForm901(ref);
 assert.equal(h.calls[0][0],'articles_sortie_v903');
 assert.equal(h.calls[0][1].p_reference,ref);
 assert.ok(!h.field('article').opts.some(o=>o[0]===id(5)));
 h.field('destination').value='VPSP';h.field('nom_dps').value='DPS recette';h.field('motif').value='Réarmement';
 h.field('article').value=id(1);h.field('quantite').value='2';
 await h.data.all().find(n=>n.tag==='form').onsubmit({preventDefault(){}});
 assert.deepEqual(h.errors,[]);
 assert.equal(h.saved.nom_dps,'DPS recette');assert.equal(h.saved.lignes[0].quantite,2);
 assert.equal(h.pending.size,0);assert.ok(h.button('Télécharger le PDF'));
 await h.button('Envoyer le PDF à la logistique').onclick();
 assert.equal(h.saved.etat_mail,'envoye');
 assert.ok(h.calls.some(([n])=>n==='envoyer-sortie-v901'));
 await h.ctx.sortieHistory901(ref);assert.ok(h.button('Ouvrir le bon PDF'));
 assert.equal(h.calls.at(-1)[0],'historique_sorties_consommables_v901');
});
test('V903 : bénévole, compte désactivé et référence non autorisée : aucun chargement ni mouvement',async()=>{
 for(const h of [harness('benevole'),harness('chef_equipe',false)]){
  h.ctx.sortiesMenu901();await h.ctx.sortieForm901('AR-KIND');await h.ctx.sortieHistory901('AR-KIND');await h.ctx.sortieDetail901(id(3),'AR-KIND');assert.deepEqual(h.calls,[]);
 }
 const h=harness();await h.ctx.sortieForm901('AUTRE');await h.ctx.sortieHistory901('AUTRE');await h.ctx.sortieDetail901(id(3),'AUTRE');assert.deepEqual(h.calls,[]);
});
test('V903 : logistique conserve son lien stock et son historique complet',()=>{
 for(const role of ['administrateur','logisticien']){
  const h=harness(role);h.ctx.sortiesMenu901();assert.ok(h.button('Stocks et réarmement'));assert.equal(h.data.querySelectorAll('button').filter(n=>n.textContent==='Historique des bons PDF').length,2);
 }
});
test('V903 : même moteur, garde et transaction groupée ; seules les lectures changent',()=>{
 const select=s=>s.slice(s.indexOf('CREATE OR REPLACE FUNCTION public.sortir_consommables_v901('),s.indexOf('CREATE OR REPLACE FUNCTION public.lire_sortie_consommables_v901(')).trim().replace(/--[^\n]*/g,'').trim();
 assert.equal(select(sql),select(old).replace('public.articles_appro_reserve_v9(p_reference)','public.articles_sortie_v903(p_reference)'));
 assert.match(sql,/BEGIN;/);assert.match(sql,/COMMIT;/);
 assert.match(sql,/exiger_permission_v9\('stock.sortie'\)/);
 assert.match(sql,/public\.est_chef\(\)/);
 assert.match(sql,/role IN \('administrateur','logisticien','chef_poste','chef_equipe'\)/);
 assert.doesNotMatch(sql,/CREATE OR REPLACE FUNCTION public\.(?:droit_suivi_v826|enregistrer_mouvement_reserve_v9)\(/);
 assert.doesNotMatch(sql,/(?:INSERT INTO|UPDATE|DELETE FROM) public\.(?:permissions_roles_v9|vehicules|sacs|stock_armoire_lots|profils)\b/i);
});
test('V903 : lecture limitée, accès bon par propriétaire, filtrage avant pagination et droits SQL minimaux',()=>{
 const catalog=sql.slice(sql.indexOf('CREATE OR REPLACE FUNCTION public.articles_sortie_v903'),sql.indexOf('CREATE OR REPLACE FUNCTION public.sortir_consommables_v901'));
 assert.match(catalog,/PERFORM public.exiger_sorties_v901\(\)/);
 assert.match(catalog,/NOT IN \('AR-KIND','TR-CT-DPS'\)/);
 assert.match(catalog,/WHERE reference=p_reference AND actif IS TRUE/);
 assert.doesNotMatch(catalog,/s\.(?:seuil_min|cible|physique)|stock_armoire_lots/);
 const detail=sql.slice(sql.indexOf('CREATE OR REPLACE FUNCTION public.lire_sortie_consommables_v901'),sql.indexOf('CREATE OR REPLACE FUNCTION public.historique_sorties_consommables_v901'));
 const hist=sql.slice(sql.indexOf('CREATE OR REPLACE FUNCTION public.historique_sorties_consommables_v901'));
 for(const f of [detail,hist]){assert.match(f,/PERFORM public.exiger_sorties_v901\(\)/);assert.match(f,/auteur_id=auth.uid\(\) OR public.role_actif_v9\(\) IN \('administrateur','logisticien'\)/);}
 assert.ok(hist.indexOf('auteur_id=auth.uid()')<hist.indexOf('LIMIT 26'));
 assert.match(sql,/FROM PUBLIC,anon,authenticated/);
 assert.match(sql,/TO authenticated/);
 const edge=read('supabase/functions/envoyer-sortie-v901/index.ts');
 assert.match(edge,/caller.rpc\("lire_sortie_consommables_v901"/);
});
test('V903 : retour arrière limité aux fonctions, sans effacer bons ni mouvements',()=>{
 assert.match(rollback,/DROP FUNCTION public.articles_sortie_v903\(text\)/);
 assert.match(rollback,/NOT IN \('administrateur','logisticien'\)/);
 assert.doesNotMatch(rollback,/DROP TABLE|DELETE FROM|TRUNCATE/i);
});
