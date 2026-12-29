import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
const app=read('app.html');
const code=[
 app.slice(app.indexOf('async function inventorySession('),app.indexOf('async function atomicInventory50(')),
 app.slice(app.indexOf('async function sacInventorySession('),app.indexOf('async function sacInventoryLine('))
].join('\n');
class N {
 constructor(tag,t){this.tag=tag;this.textContent=t??'';this.children=[];this.disabled=false;}
 append(x){this.children.push(x)}
 all(){return [this,...this.children.flatMap(n=>n.all())]}
}
function harness(kind,{duplicate=false,missing=false,draft=false,nonconforme=false}={}){
 const h={data:new N('root'),calls:[],errors:[],session:{statut:'en_cours',type_verification:'avant_mission',auteur_id:'u',resultat:'a_verifier',mode_verification:'complete'},lines:[{id:'a',categorie:'Matériel',nom_article:'A'},{id:'b',categorie:'Matériel',nom_article:'B'}]};
 const good=id=>({ligne_inventaire_id:id,saisie_valide:true,resultat_calcule:nonconforme?'non_conforme':'conforme'});
 const calc=[good('a'),...(missing?[]:[good('b')]),...(duplicate?[good('a')]:[])];
 const ctx={
  generation:0,writing84:false,currentUser:{id:'u'},canEdit:()=>true,canCheck:()=>true,
  view:()=>{h.data=new N('root');return ++ctx.generation},$:()=>h.data,
  el:(tag,t,p)=>{const n=new N(tag,t);p?.append(n);return n},
  nomsDps901:async()=>({}),inventoryReportButton823:()=>{},prepareButton825:()=>{},guardLocalDraft825:async()=>!draft,
  confirm:()=>true,error:e=>h.errors.push(e.message),inventoryHome:()=>{},sacInventoryHome:()=>{},
  invQuery:async q=>await q,
  client:{from:t=>{
    const q={select:()=>q,eq:()=>q,single:()=>q,order:()=>q,then:resolve=>resolve(t.startsWith('sessions_')?h.session:t.startsWith('conformite_')?calc:h.lines)};return q;
  },rpc:async(n,p)=>{h.calls.push([n,p]);h.session={...h.session,statut:'terminee',resultat:nonconforme?'non_conforme':'conforme'};return {resultat:h.session.resultat}}}
 };
 ctx.button=(p,t,fn)=>{const n=ctx.el('button',t,p);n.onclick=fn;return n};
 ctx.sectionCard=(p,t)=>ctx.el('section',t,p);
 vm.createContext(ctx);vm.runInContext(code,ctx);
 h.open=()=>ctx[kind==='sac'?'sacInventorySession':'inventorySession']({id:'asset',reference:'RECETTE'},'session');
 h.action=()=>h.data.all().find(n=>n.tag==='button'&&n.textContent===(kind==='sac'?'Valider l’inventaire':'Terminer et valider tout l’inventaire'));
 return h;
}
for(const kind of ['vehicule','sac']){
 test('V904 '+kind+' : ligne manquante non masquée par un doublon de conformité',async()=>{
  const h=harness(kind,{missing:true,duplicate:true});await h.open();
  assert.ok(h.action().disabled);await h.action().onclick();assert.deepEqual(h.calls,[]);assert.deepEqual(h.errors,[]);
 });
 test('V904 '+kind+' : inventaire complet transmis au finaliseur normal, aucune conformité forcée',async()=>{
  const h=harness(kind,{nonconforme:true});await h.open();
  assert.equal(h.action().disabled,false);await h.action().onclick();
  assert.equal(h.calls.length,1);assert.equal(h.calls[0][0],'finaliser_inventaire_v9');assert.equal(h.calls[0][1].p_module,kind);assert.equal(h.session.resultat,'non_conforme');assert.deepEqual(h.errors,[]);
 });
 test('V904 '+kind+' : brouillon local non synchronisé bloque la clôture',async()=>{
  const h=harness(kind,{draft:true});await h.open();await h.action().onclick();assert.deepEqual(h.calls,[]);
 });
}
test('V904 : suppression du vocabulaire de recette, messages de blocage maintenus',()=>{
 assert.doesNotMatch(app,/PREMIUM GOLD · ESPACE CONNECTÉ|Contrôles de recette uniquement|Installe la migration RC50 sur la base de recette|Référence : fiche VPSP 020/);
 assert.match(app,/Remise en service suspendue jusqu’à validation de la migration O₂/);
 assert.match(app,/Le comptage initial doit être effectué avant tout mouvement/);
 assert.match(app,/Clôturer définitivement cet inventaire/);
 assert.match(app,/guardLocalDraft825\('unite'/);
 assert.match(app,/p_module:'unite'/);
});
test('V904 : diagnostic SQL strictement en lecture, ne finalise pas et ne modifie aucun registre',()=>{
 const s=read('sql/FPS276_V9.0.4_DIAGNOSTIC_INVENTAIRES_LECTURE.sql').replace(/^--.*$/gm,'');
 assert.match(s,/WITH sessions AS/);
 assert.match(s,/candidat_a_verifier_et_finaliser/);
 assert.match(s,/aucune_validation_effectuee',true/);
 assert.doesNotMatch(s,/\b(UPDATE|DELETE|INSERT|CREATE|ALTER|DROP|TRUNCATE|CALL)\b/i);
 assert.doesNotMatch(s.replace(/'public\.finaliser_inventaire_v9\(text,uuid,text\)'/g,''),/public\.finaliser_inventaire_v9\s*\(/i);
});
