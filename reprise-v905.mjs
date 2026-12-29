// Matching strict: do not infer missing data or silently convert packaging.
export const normalise905=x=>String(x??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/œ/g,'oe').replace(/×/g,'x').replace(/[^a-z0-9]/g,'');
const unitMap905=new Map([['unite','unite'],['unites','unite'],['u','unite'],['piece','unite'],['pieces','unite'],['paire','paire'],['paires','paire'],['boite','boite'],['boites','boite'],['rouleau','rouleau'],['rouleaux','rouleau'],['flacon','flacon'],['flacons','flacon'],['bidon','bidon'],['bidons','bidon'],['bouteille','bouteille'],['bouteilles','bouteille'],['lot','lot'],['lots','lot'],['sac','sac'],['sacs','sac']]);
export const unit905=x=>unitMap905.get(normalise905(x))||normalise905(x);
const cat905=x=>normalise905(x).replace(/^tiroir/,'').replace(/pochettes?frontales?/,'pochefrontal').replace(/poches?laterales?/,'pochelateral');
export function proposal905(doc,line){
 if(!doc||!Array.isArray(doc.lignes)||!doc.scope||!line)return null;
 const n=normalise905(line.nom_article);if(!n)return null;
 const nameMatches=doc.lignes.filter(r=>Array.isArray(r.alias)&&r.alias.some(a=>normalise905(a)===n));
 const byCategory=nameMatches.filter(r=>cat905(r.categorie)===cat905(line.categorie));
 // Oxygen is pocket-specific; all ambiguous names also need a unique category.
 const matches=doc.scope==='o2_020'||nameMatches.length>1?byCategory:nameMatches;
 if(matches.length!==1)return null;
 const r=matches[0];
 const quantity=Number.isSafeInteger(r.quantite)&&r.quantite>=0&&r.quantite<=1000000?r.quantite:null;
 const copyable=quantity!==null&&!!r.unite&&unit905(r.unite)===unit905(line.unite)&&!r.note;
 return {nom:r.nom,categorie:r.categorie,quantite:quantity,unite:r.unite,note:r.note||null,copyable,source:doc.source||'Relevé initial'};
}
export function appliesTo905(doc,module,id){
 return !!doc&&doc.module===module&&doc.objet_id===id&&Array.isArray(doc.lignes);
}
export function copyQuantity905(proposal,field){
 if(!proposal?.copyable||!Number.isSafeInteger(proposal.quantite)||proposal.quantite<0||field?.value!=='')return false;
 field.value=String(proposal.quantite);
 return true;
}
export function totalLots905(values){
 let total=0;
 for(const v of values){
  const n=String(v??'').trim();
  if(!/^[0-9]{1,7}$/.test(n)||Number(n)<1||Number(n)>1000000)return null;
  total+=Number(n);if(total>1000000)return null;
 }
 return total;
}
