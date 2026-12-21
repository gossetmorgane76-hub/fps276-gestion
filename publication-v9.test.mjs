import {readFileSync} from 'node:fs';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
const h=readFileSync(new URL('../app.html',import.meta.url),'utf8');
const body=h.slice(h.indexOf('async function dotationO2Final9(){'),h.indexOf('async function diagnosticO2Final9(){'));
async function scenario(applique){
 const cards=[],lines=[],messages=[],buttons=[],errors=[],calls=[];
 const snapshot={modele:{code:'SAC-OXYGENE-276',version:applique?2:1},sacs:Array.from({length:8},(_,i)=>({id:i,reference:'SO-'+i,statut:'a_confirmer',dotations_actives:[{}],inventaires_ouverts:0})),articles:Array.from({length:19},(_,i)=>({nom:i===0?'Couverture de survie':'Article '+i,categorie:'Pochettes frontales',actif:true,categorie_active:true,quantite_theorique:2,unite:'unité'}))};
 const ctx={isAdmin50:()=>true,view:()=>1,$:()=>({}),back84:()=>{},message84:(p,t)=>{messages.push(t);return{remove(){}}},rpc817:async(n)=>{calls.push(n);return{snapshot,cibles:[],applique}},active84:()=>true,sectionCard:(p,title)=>{cards.push(title);return {title}},line822:(p,label,v)=>lines.push([p.title,label,v]),button:(p,t)=>buttons.push(t),human84:s=>s,formField822:()=>({value:''}),el:()=>({}),formSubmit822:(p,t)=>buttons.push(t),error:e=>errors.push(String(e))};
 await vm.runInNewContext(body+'\ndotationO2Final9()',ctx);
 assert.equal(errors.length,0);
 assert.ok(cards.includes('Sacs concernés (8)'));
 assert.equal(cards.filter(t=>/^SO-/.test(t)).length,8);
 if(applique){
  assert.ok(!cards.includes('Référentiel commun'));
  assert.ok(cards.includes('Matériel de la dotation (19 lignes)'));
  assert.equal(lines.filter(l=>l[1]==='Quantité attendue').length,19);
  assert.equal(lines.filter(l=>l[1]==='Quantité proposée').length,0);
  assert.ok(!messages.some(x=>x.startsWith('Référence : fiche')));
  assert.ok(!buttons.includes('Valider la dotation des huit sacs'));
 }else{
  assert.ok(cards.includes('Référentiel commun'));
  assert.equal(lines.filter(l=>l[1]==='Quantité proposée').length,19);
  assert.ok(buttons.includes('Valider la dotation des huit sacs'));
 }
 assert.deepEqual(calls,['lire_dotation_oxygene_final_v9']);
}
test('O2 appliquée : affichage simplifié sans carte de référence',()=>scenario(true));
test('O2 non appliquée : comparaison et approbation conservées',()=>scenario(false));

test('Fonction O2 corrigée intégrée à la migration',()=>{const sql=readFileSync(new URL('../sql/FPS276_V9_INSTALLATION_FINALE.sql',import.meta.url),'utf8');const fn=sql.slice(sql.indexOf('CREATE OR REPLACE FUNCTION public.appliquer_dotation_oxygene_final_v9('));const body=fn.slice(0,fn.indexOf('END $f$;'));assert.match(body,/rec_categorie record; rec_article record;/);assert.doesNotMatch(body,/c record; a record;/);assert.match(body,/FOR rec_categorie IN/);assert.match(body,/FOR rec_article IN/);});
