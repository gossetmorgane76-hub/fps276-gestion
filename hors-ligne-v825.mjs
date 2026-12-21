import {EQUIPMENT_FIELDS50,CHECKS50,OXYGEN50} from './ligne-rc50.mjs';
import {listDrafts,decryptDraft,saveLocal,deleteLocal,validateEntry,expired,summary,STATUS,STATES} from './brouillons-v825.mjs';
const root=document.getElementById('content'),status=document.getElementById('status');
let unlocked=null,busy=false,dirty=false;
const e=(tag,text,parent=root)=>{const a=document.createElement(tag);if(text!==null&&text!==undefined)a.textContent=text;parent.append(a);return a};
const button=(parent,text,fn,primary=false)=>{const a=e('button',text,parent);a.type='button';if(primary)a.className='primary';a.onclick=fn;return a};
const msg=(text,error=false)=>{status.textContent=text;status.className=error?'error':'notice';if(!text)status.className='';};
const field=(p,label,type,value='',opts=null)=>{const l=e('label',label,p),x=e(opts?'select':type==='textarea'?'textarea':'input',null,l);if(opts){for(const [v,t] of opts){const z=e('option',t,x);z.value=v;}}else if(type!=='textarea')x.type=type;x.value=value??'';return x;};
const states=[['','Choisir'],...STATES.map(x=>[x,({bon_etat:'Bon état',deteriore:'Détérioré',hors_service:'Hors service',manquant:'Manquant'})[x]])];
const labelMode={atomic:'Contrôles détaillés et O₂',simple:'Quantités et état',lots:'Contrôle détaillé des lots',equipment:'Contrôle des équipements',manual:'Relevé à compléter en ligne',locked:'Ligne déjà validée'};
const prettyDate=x=>new Date(x).toLocaleString('fr-FR');
function canLeave(){return !busy&&(!dirty||confirm('Quitter la saisie non enregistrée ?'))}
window.addEventListener('beforeunload',event=>{if(dirty||busy){event.preventDefault();event.returnValue='';}});
async function showList(){
 if(!canLeave())return;dirty=false;unlocked=null;root.replaceChildren();msg('');
 try{const rows=await listDrafts();if(!rows.length){e('p','Aucun brouillon local. Prépare un inventaire personnel en cours dans l’application, avant de perdre la connexion.');return;}
  e('h2','Brouillons protégés sur cet appareil');
  for(const [i,record] of rows.entries()){
   const c=e('section',null);c.className='card';e('h3','Brouillon '+(i+1),c);e('p','Préparé le '+prettyDate(record.created),c);
   const p=field(c,'Phrase secrète du brouillon','password');p.autocomplete='off';p.maxLength=128;
   const b=button(c,'Déverrouiller',async()=>{if(busy)return;busy=true;b.disabled=true;msg('Déchiffrement…');try{unlocked=await decryptDraft(record,p.value);p.value='';showDraft();}catch(err){msg(err.message,true)}finally{busy=false;b.disabled=false}},true);
  }
  e('p','La phrase secrète n’est pas récupérable. Ne l’utilise pas sur un appareil partagé. Le navigateur peut effacer ce stockage.').className='muted';
 }catch(err){msg(err.message,true)}
}
function showDraft(){
 if(!unlocked)return;dirty=false;root.replaceChildren();msg('');const d=unlocked.d,s=summary(d);
 const c=e('section',null);c.className='card';e('h2',d.reference,c);e('p',d.type.replaceAll('_',' ')+' · préparé le '+prettyDate(d.prepared),c);
 e('p',Object.entries(s).map(([k,v])=>({pending:'À synchroniser',manual:'Manuel',synced:'Enregistré',conflict:'Conflit',uncertain:'Non confirmé',remaining:'À relever'})[k]+' : '+v).join(' · '),c);
 if(expired(d))e('p','Brouillon de plus de 72 h ou date invalide : pas de synchronisation automatique. Recontrôle le matériel en ligne.',c).className='error';
 const actions=e('div',null,c);actions.className='row';button(actions,'Verrouiller',showList);button(actions,'Revenir en ligne',()=>location.assign('./app.html'));
 button(actions,'Supprimer le brouillon',async()=>{if(busy||!confirm('Supprimer définitivement ce brouillon local ? Les relevés non synchronisés seront perdus.'))return;busy=true;try{await deleteLocal(unlocked);unlocked=null;busy=false;await showList();}catch(err){msg(err.message,true)}finally{busy=false}});
 const search=field(root,'Rechercher un article','search');const filter=field(root,'Afficher','text','',[['','Tous'],['remaining','À relever'],['pending','À synchroniser'],['manual','À compléter en ligne'],['synced','Enregistrés'],['conflict','Conflits'],['uncertain','Non confirmés']]);
 const list=e('div',null);function render(){list.replaceChildren();const term=search.value.toLocaleLowerCase('fr-FR').trim();for(const l of d.lines){
  if(term&&!(l.nom+' '+(l.categorie||'')+' '+(l.emplacement||'')).toLocaleLowerCase('fr-FR').includes(term))continue;
  if(filter.value&&filter.value!==(l.status||'remaining'))continue;
  const r=e('div',null,list);r.className='record';const text=e('div',null,r);e('strong',l.nom,text);e('p','Attendu : '+(l.attendu??'—')+' '+(l.unite||'')+' · '+(l.categorie||''),text).className='compact';e('span',l.mode==='locked'?'Déjà validée':l.status?STATUS[l.status]:labelMode[l.mode],text).className='status';
  if(l.mode!=='locked')button(r,l.status&&['synced','conflict','uncertain'].includes(l.status)?'Voir':'Relever',()=>openLine(l));
 }}
 search.oninput=filter.onchange=render;render();
}
function openLine(l){
 if(!unlocked||busy)return;root.replaceChildren();dirty=false;msg('');const d=unlocked.d,x=l.entry||{};
 button(root,'← Liste des articles',()=>{if(canLeave())showDraft()});e('h2',l.nom);e('p','Attendu : '+(l.attendu??'—')+' '+(l.unite||'')+' · '+(l.emplacement||l.categorie||''));
 e('p',labelMode[l.mode]).className='status';
 if(['synced','conflict','uncertain'].includes(l.status)){
  e('p',STATUS[l.status]);e('pre',formatEntry(l.entry));e('p','Vérifie le relevé serveur avant toute nouvelle saisie. Cette ligne n’est pas renvoyée automatiquement.');return;
 }
 const f=e('form',null);const q=field(f,'Quantité réellement constatée','number',x.quantite);q.min=0;q.max=1000000;q.step=1;q.required=true;
 const state=field(f,'État général','text',x.etat||'',states);state.required=true;
 const util=l.mode==='simple'?field(f,'Quantité utilisable','number',x.utilisable):null;if(util){util.required=true;util.min=0;util.max=1000000;util.step=1;}
 if(l.mode==='manual')e('p','Note les lots, péremptions, identifiants et mesures réellement relevés. Cette ligne devra être saisie dans l’écran connecté : aucun contrôle sensible ancien n’est réutilisé. ',f).className='notice';
 const details=e('div',null,f),entries=[];
 function remove(a){if(busy)return;a.box.remove();entries.splice(entries.indexOf(a),1);dirty=true}
 function addLot(a={}){
  if(entries.length>=500)return;const box=e('section',null,details);box.className='card';e('strong','Lot constaté',box);
  const fields={quantite:field(box,'Quantité du lot','number',a.quantite),numero_lot:field(box,'Numéro de lot','text',a.numero_lot),date_peremption:field(box,'Péremption','date',a.date_peremption),etat:field(box,'État du lot','text',a.etat||'',[['','Choisir'],['bon_etat','Bon état'],['deteriore','Détérioré'],['emballage_endommage','Emballage endommagé']])};
  fields.quantite.min=1;fields.quantite.step=1;fields.quantite.required=fields.date_peremption.required=fields.etat.required=true;fields.numero_lot.maxLength=160;if(l.atomique)fields.observations=field(box,'Observations','text',a.observations);const item={box,fields,kind:'lot'};entries.push(item);button(box,'Retirer le lot',()=>remove(item));
 }
 function addEquipment(a={}){
  if(entries.length>=500)return;const box=e('section',null,details);box.className='card';e('strong','Équipement constaté',box);
  const fields={numero_serie:field(box,'Numéro de série','text',a.numero_serie),reference_interne:field(box,'Référence interne','text',a.reference_interne),etat:field(box,'État','text',a.etat||'',states.slice(0,4)),prochaine_maintenance:field(box,'Prochaine maintenance','date',a.prochaine_maintenance),prochaine_verification:field(box,'Prochaine vérification','date',a.prochaine_verification)};
  fields.numero_serie.required=!!l.serie;fields.numero_serie.maxLength=fields.reference_interne.maxLength=160;fields.etat.required=true;
  for(const [flag,key,label] of [['fonctionnel','test_fonctionnel','Test fonctionnel'],['batterie','batterie_conforme','Batterie'],['accessoires','accessoires_conformes','Accessoires']])if(l[flag]){
   fields[key]=field(box,label,'text',a[key]==null?'':String(a[key]),[['','Choisir'],['true','Conforme'],['false','Non conforme']]);fields[key].required=true;
  }
  if(l.atomique){for(const [key,label,type] of EQUIPMENT_FIELDS50)if(!fields[key])fields[key]=field(box,label,type,a[key]);
   if(l.oxygene){fields.pression_constatee_bars=field(box,'Pression constatée (bars)','number',a.pression_constatee_bars);fields.pression_constatee_bars.required=true;fields.pression_constatee_bars.step='0.01';fields.date_peremption_oxygene=field(box,'Péremption oxygène','date',a.date_peremption_oxygene);fields.date_peremption_oxygene.required=true;for(const [key,label] of OXYGEN50){fields[key]=field(box,label,'text',a[key]==null?'':String(a[key]),[['','Choisir'],['true','Conforme'],['false','Non conforme']]);fields[key].required=true;}}}
  const item={box,fields,kind:'equipment'};entries.push(item);button(box,'Retirer l’équipement',()=>remove(item));
 }
 if(l.mode==='lots'||l.mode==='atomic'&&l.lot&&!l.oxygene){(x.lots||[]).forEach(addLot);button(f,'Ajouter un lot',()=>{addLot();dirty=true});}
 if(l.mode==='equipment'||l.mode==='atomic'&&l.serie){(x.equipements||[]).forEach(addEquipment);button(f,'Ajouter un équipement',()=>{addEquipment();dirty=true});}
 const obs=field(f,l.mode==='manual'?'Détails à reprendre en ligne (obligatoires)':'Observations','textarea',x.observations);obs.maxLength=2000;obs.required=l.mode==='manual';
 const motif=l.atomique&&l.details_existants?field(f,'Motif de correction des détails existants','textarea',x.motif):null;if(motif){motif.maxLength=1000;motif.required=true;}
 function adjust(){if(q.value==='0'){state.value='manquant';if(util)util.value='0';}else if(state.value==='manquant'){state.value='';if(util)util.value='';}if(util){if(state.value==='bon_etat')util.value=q.value;else if(['manquant','hors_service'].includes(state.value))util.value='0';util.readOnly=['bon_etat','manquant','hors_service'].includes(state.value);}}
 q.oninput=state.onchange=adjust;f.addEventListener('input',()=>dirty=true);f.addEventListener('change',()=>dirty=true);
 const send=e('button','Enregistrer le relevé local',f);send.className='primary full';send.type='submit';
 f.onsubmit=async ev=>{ev.preventDefault();if(busy||!f.reportValidity())return;
  const old=l.entry,oldStatus=l.status;
  try{const data=kind=>entries.filter(a=>a.kind===kind).map(a=>Object.fromEntries(Object.entries(a.fields).map(([k,v])=>[k,v.value])));
   l.entry=validateEntry(l,{quantite:q.value,etat:state.value,utilisable:util?.value,observations:obs.value,motif:motif?.value,lots:data('lot'),equipements:data('equipment')});
   l.status=l.mode==='manual'?'manual':'pending';busy=true;send.disabled=true;await saveLocal(unlocked);dirty=false;busy=false;showDraft();msg('Relevé chiffré enregistré sur cet appareil.');
  }catch(err){l.entry=old;l.status=oldStatus;msg(err.message,true)}finally{busy=false;send.disabled=false;}
 };
}
function formatEntry(x){if(!x)return 'Aucun relevé';return 'Quantité : '+x.quantite+'\nUtilisable : '+(x.utilisable??'calcul serveur / manuel')+'\nÉtat : '+x.etat+'\nObservations : '+(x.observations??'—')+(x.lots?.length?'\nLots : '+x.lots.map(a=>[a.numero_lot||'sans numéro',a.date_peremption,a.quantite,a.etat].join(' · ')).join('\n'):'')+(x.equipements?.length?'\nÉquipements : '+x.equipements.map(a=>Object.entries(a).filter(([,v])=>v!==null).map(([k,v])=>k+' : '+v).join(' · ')).join('\n'):'');}
showList();
