// FPS 276 V8.23 - génération déterministe de documents, sans dépendance externe.
// Utilisée dans la PWA et dans la fonction Edge. Aucun réseau ni secret.
const utf8=new TextEncoder();
const num=v=>typeof v==='number'&&Number.isFinite(v);
const text=v=>v==null||v===''?'Non renseigné':v===true?'Oui':v===false?'Non':String(v);
const human=v=>text(v).replaceAll('_',' ');
const fmt=v=>{if(!v)return 'Non renseigné';const d=new Date(v);return Number.isNaN(d.getTime())?String(v):new Intl.DateTimeFormat('fr-FR',{dateStyle:'short',timeStyle:'short',timeZone:'Europe/Paris'}).format(d)};
const day=v=>v&&/^\d{4}-\d{2}-\d{2}$/.test(v)?v.slice(8,10)+'/'+v.slice(5,7)+'/'+v.slice(0,4):text(v);
const str=v=>v==null?'':typeof v==='boolean'?(v?'Oui':'Non'):String(v);
const clean=s=>String(s??'').replace(/[\x00-\x08\x0b\x0c\x0e-\x1f\x7f\ufffe\uffff]/g,'').normalize('NFC');
const invTypes=['vehicule','sac','unite'];
function validate(r){if(!r||!r.id||!r.contenu||r.contenu.schema!==1)throw Error('Rapport non reconnu.');}
export function reportFilename(r,ext){validate(r);return 'FPS276-'+String(r.titre||r.type).normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-zA-Z0-9-]+/g,'-').replace(/-+/g,'-').replace(/^-|-$/g,'').slice(0,80)+'-'+String(r.id).slice(0,8)+'.'+ext}
// Les valeurs françaises et caractères typographiques courants sont encodés en WinAnsi.
// Les glyphes Unicode hors de WinAnsi sont translittérés (ou représentés par ?).
const winAnsi=new Map([[0x20ac,128],[0x201a,130],[0x0192,131],[0x201e,132],[0x2026,133],[0x2020,134],[0x2021,135],[0x02c6,136],[0x2030,137],[0x0160,138],[0x2039,139],[0x0152,140],[0x017d,142],[0x2018,145],[0x2019,146],[0x201c,147],[0x201d,148],[0x2022,149],[0x2013,150],[0x2014,151],[0x02dc,152],[0x2122,153],[0x0161,154],[0x203a,155],[0x0153,156],[0x017e,158],[0x0178,159]]);
function pdfLiteral(s){
 let out='';for(const ch of clean(s)){const code=ch.codePointAt(0);let b=winAnsi.get(code)??(code>=32&&code<=126||code>=160&&code<=255?code:null);
  if(b===null){const normalized=ch.normalize('NFD').replace(/[\u0300-\u036f]/g,'');b=normalized.length===1&&normalized.charCodeAt(0)>=32&&normalized.charCodeAt(0)<=126?normalized.charCodeAt(0):63}
  out+=b===40||b===41||b===92||b>126?'\\'+b.toString(8).padStart(3,'0'):String.fromCharCode(b);
 }return '('+out+')';
}
function wrap(s,width=91){
 const result=[];for(const line of clean(s).split(/\r?\n/)){let cur='';for(const word of line.split(/\s+/)){const chunks=word.match(new RegExp('.{1,'+width+'}','gu'))||[''];for(const w of chunks){if(cur&&cur.length+1+w.length>width){result.push(cur);cur=''}cur+=(cur?' ':'')+w;}}result.push(cur)}return result;
}
export function buildInventoryPdf(r){
 validate(r);if(!invTypes.includes(r.type)||!Array.isArray(r.contenu.lignes)||!r.contenu.lignes.length)throw Error('Aucun inventaire final à imprimer.');
 const c=r.contenu,s=c.session;if(s?.statut!=='terminee'||!['conforme','non_conforme'].includes(s.resultat))throw Error('Inventaire non validé.');
 const pages=[];let cmds=[],y=0;
 const paint=(x,yy,value,size=10,bold=false,color='0.14 0.18 0.27')=>cmds.push(`BT /${bold?'F2':'F1'} ${size} Tf ${color} rg 1 0 0 1 ${x} ${yy} Tm ${pdfLiteral(value)} Tj ET`);
 const start=()=>{cmds=[];cmds.push('0.07 0.105 0.22 rg 0 754 595 88 re f');paint(40,807,'FPS 276  |  GESTION OPÉRATIONNELLE',13,true,'1 1 1');paint(40,782,'RAPPORT D’INVENTAIRE · '+text(c.reference).slice(0,27),17,true,'1 1 1');y=730;};
 const finish=()=>{pages.push(cmds);};
 const ensure=(n=1)=>{if(y-15*n<55){finish();start()}};
 const line=(value,{bold=false,size=10,indent=0,color='0.14 0.18 0.27',width=88}={})=>{const safeWidth=Math.min(width,Math.floor((515-indent)/(size*0.99)));for(const t of wrap(value,safeWidth)){ensure();paint(40+indent,y,t,size,bold,color);y-=15;}};
 const space=()=>{ensure();y-=6;};
 start();
 line('Résultat validé : '+human(s.resultat).toUpperCase(),{bold:true,size:12,color:s.resultat==='conforme'?'0.04 0.38 0.25':'0.65 0.11 0.12'});
 line('Matériel : '+text(c.nom)+' · '+human(r.type)+' · '+text(c.reference));
 line('Contrôle : '+human(s.type_verification)+' · Mode : '+human(s.mode_verification)+' · Dotation : '+text(s.version_dotation));
 line('Début : '+fmt(s.date_debut)+' · Fin : '+fmt(s.date_fin));
 line('Auteur : '+text(c.auteur)+' · Validé par : '+text(c.validateur));
 line('Rapport : '+text(r.id)+' · Généré : '+fmt(r.date_creation),{size:9});
 line('Session : '+text(s.id),{size:9});
 const nc=c.lignes.filter(l=>l.resultat_final==='non_conforme').length;
 line(c.lignes.length+' article(s) validé(s) · '+nc+' non conforme(s) · '+c.lignes.filter(l=>l.anomalie_bloquante_finale===true).length+' bloquant(s)',{bold:true});
 if(s.observations)line('Observations finales : '+s.observations);
 space();let cat='';
 for(const l of c.lignes){
  if(l.categorie!==cat){cat=l.categorie;ensure(3);space();line(human(cat).toUpperCase(),{bold:true,size:11,color:'0.08 0.22 0.48'});}
  ensure(3);line(text(l.nom_article)+' · '+human(l.resultat_final)+(l.anomalie_bloquante_finale?' · BLOQUANT':''),{bold:true});
  line('Attendu : '+text(l.quantite_attendue)+' | Minimum : '+text(l.minimum_operationnel)+' | Présent : '+text(l.quantite_constatee)+' | Utilisable validé : '+text(l.quantite_utilisable_finale)+' '+text(l.unite),{indent:9,width:86});
  line('À réapprovisionner : '+text(l.quantite_reapprovisionnement_finale)+' | État : '+human(l.etat)+(l.emplacement?' | Lieu : '+l.emplacement:''),{indent:9,width:86});
  if(l.quantite_utilisable_finale==null&&l.quantite_utilisable!=null)line('Quantité utilisable saisie : '+l.quantite_utilisable+' (quantité finale non renseignée)',{indent:9,width:84});
  if(l.suivi_pression_oxygene)line('Oxygène : capacité '+text(l.capacite_bouteille_litres)+' L · pression minimale '+text(l.pression_minimale_bars)+' bars',{indent:9,width:84});
  if(l.observations)line('Observation : '+l.observations,{indent:9,width:84});
  for(const a of l.lots||[])line('Lot '+text(a.numero_lot)+' · Qté '+text(a.quantite)+' · Péremption '+day(a.date_peremption)+' · '+human(a.etat)+(a.observations?' · '+a.observations:''),{indent:14,width:82});
  for(const e of l.equipements||[]){
   line('Équipement '+text(e.numero_serie||e.reference_interne)+' · '+[e.fabricant,e.modele].filter(Boolean).join(' ')+' · '+human(e.etat),{indent:14,width:82});
   line('Test : '+text(e.test_fonctionnel)+' · Batterie : '+text(e.batterie_conforme)+' · Accessoires : '+text(e.accessoires_conformes)+' · Maintenance : '+day(e.prochaine_maintenance)+' · Vérification : '+day(e.prochaine_verification),{indent:14,width:82});
   if(e.pression_bars!=null||e.pression_constatee_bars!=null)line('Pression : '+text(e.pression_bars??e.pression_constatee_bars)+' bars',{indent:14,width:82});
   if(e.date_peremption_oxygene||e.manodetendeur_conforme!=null||e.etancheite_conforme!=null)line('Oxygène : péremption '+day(e.date_peremption_oxygene)+' · Manodétendeur : '+text(e.manodetendeur_conforme)+' · Étanchéité : '+text(e.etancheite_conforme),{indent:14,width:82});
   if(e.observations)line('Observation équipement : '+e.observations,{indent:14,width:82});
  }
  space();
 }
 line('Données figées à la génération à partir des résultats validés. Ce rapport ne représente pas un stock en temps réel.',{size:9,width:95});
 finish();
 const objs=['<< /Type /Catalog /Pages 2 0 R >>','', '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>','<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>'];
 const kids=[];
 pages.forEach((p,i)=>{
  const pg=objs.length+1,stream=pg+1;kids.push(pg+' 0 R');
  const footer='BT /F1 9 Tf 0.3 0.35 0.43 rg 1 0 0 1 40 34 Tm '+pdfLiteral('FPS 276 · Rapport archivé · Page '+(i+1)+' / '+pages.length)+' Tj ET';
  const content=p.concat('0.78 0.8 0.84 RG 40 47 m 555 47 l S',footer).join('\n')+'\n';
  objs.push(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ${stream} 0 R >>`);
  objs.push('<< /Length '+content.length+' >>\nstream\n'+content+'endstream');
 });
 objs[1]='<< /Type /Pages /Count '+pages.length+' /Kids ['+kids.join(' ')+'] >>';
 let pdf='%PDF-1.4\n';const offsets=[0];objs.forEach((o,i)=>{offsets.push(pdf.length);pdf+=(i+1)+' 0 obj\n'+o+'\nendobj\n'});
 const xref=pdf.length;pdf+='xref\n0 '+offsets.length+'\n0000000000 65535 f \n'+offsets.slice(1).map(o=>String(o).padStart(10,'0')+' 00000 n \n').join('')+'trailer\n<< /Size '+offsets.length+' /Root 1 0 R >>\nstartxref\n'+xref+'\n%%EOF\n';
 return utf8.encode(pdf);
}
// OOXML et ZIP sans compression. Les chaînes sont inlineStr : aucune formule
// provenant d’une donnée, même si elle commence par =, +, - ou @.
const xml=x=>clean(x).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&apos;');
const colsName=n=>{let s='';for(n++;n;n=Math.floor((n-1)/26))s=String.fromCharCode(65+(n-1)%26)+s;return s};
const crcTable=Uint32Array.from({length:256},(_,i)=>{let c=i;for(let j=0;j<8;j++)c=c&1?0xedb88320^(c>>>1):c>>>1;return c>>>0});
function crc32(buf){let c=0xffffffff;for(const x of buf)c=crcTable[(c^x)&255]^(c>>>8);return (c^0xffffffff)>>>0}
function zipStore(files){
 const out=[],central=[];let off=0,cs=0;
 for(const [name,value] of files){const n=utf8.encode(name),b=utf8.encode(value),crc=crc32(b);const h=new Uint8Array(30+n.length),v=new DataView(h.buffer);v.setUint32(0,0x04034b50,true);v.setUint16(4,20,true);v.setUint16(6,0x800,true);v.setUint16(12,33,true);v.setUint32(14,crc,true);v.setUint32(18,b.length,true);v.setUint32(22,b.length,true);v.setUint16(26,n.length,true);h.set(n,30);out.push(h,b);
 const z=new Uint8Array(46+n.length),w=new DataView(z.buffer);w.setUint32(0,0x02014b50,true);w.setUint16(4,20,true);w.setUint16(6,20,true);w.setUint16(8,0x800,true);w.setUint16(14,33,true);w.setUint32(16,crc,true);w.setUint32(20,b.length,true);w.setUint32(24,b.length,true);w.setUint16(28,n.length,true);w.setUint32(42,off,true);z.set(n,46);central.push(z);cs+=z.length;off+=h.length+b.length;
 }
 const end=new Uint8Array(22),v=new DataView(end.buffer);v.setUint32(0,0x06054b50,true);v.setUint16(8,files.length,true);v.setUint16(10,files.length,true);v.setUint32(12,cs,true);v.setUint32(16,off,true);
 const bytes=new Uint8Array(off+cs+22);let p=0;for(const b of [...out,...central,end]){bytes.set(b,p);p+=b.length}return bytes;
}
function sheetXML(headers,rows){
 const cell=(x,i,j)=>{const a=colsName(j)+(i+1);return num(x)?`<c r="${a}"><v>${x}</v></c>`:`<c r="${a}" t="inlineStr"${i===0?' s="1"':''}><is><t xml:space="preserve">${xml(str(x))}</t></is></c>`};
 const all=[headers,...rows];const last=colsName(headers.length-1)+all.length;
 return '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><dimension ref="A1:'+last+'"/><sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews><cols>'+headers.map((h,i)=>`<col min="${i+1}" max="${i+1}" width="${Math.min(48,Math.max(14,h.length+4))}" customWidth="1"/>`).join('')+'</cols><sheetData>'+all.map((r,i)=>`<row r="${i+1}">${r.map((v,j)=>cell(v,i,j)).join('')}</row>`).join('')+'</sheetData><autoFilter ref="A1:'+last+'"/></worksheet>';
}
const tab=(name,cols,rows)=>{if(!Array.isArray(rows))throw Error('Export incomplet : '+name);return {name,headers:cols.map(x=>x[1]),rows:rows.map(r=>cols.map(x=>typeof x[0]==='function'?x[0](r):r[x[0]]))}};
export function buildReportXlsx(r){
 validate(r);const p=r.contenu;
 const sheets=[{name:'Informations',headers:['Information','Valeur'],rows:[['FPS 276',r.titre],['Identifiant',r.id],['Généré le',fmt(r.date_creation)],['Type',human(r.type)],['Données','Instantané archivé, pas un état en temps réel']]}];
 if(r.type==='stock'){
  sheets.push(tab('Stock complet',[['article','Article'],['categorie','Catégorie'],['unite','Unité'],['initialise','Compté'],['physique','Physique'],['disponible','Disponible'],['seuil','Seuil existant'],['cible','Cible']],p.stock_complet));
  sheets.push(tab('Seuils et commandes',[['nom','Article'],['physique','Physique'],['utilisable','Utilisable'],['seuil_min','Seuil minimum'],['cible','Cible'],['a_commander','À commander'],['alerte','Alerte']],p.articles_initialises));
  const names=new Map(p.articles_initialises.map(x=>[x.article_id,x.nom]));for(const x of p.stock_complet)if(x.article_id)names.set(x.article_id,x.article||x.nom);
  sheets.push(tab('Lots',[[x=>names.get(x.article_id)||x.article_id,'Article'],['numero_lot','Lot'],['date_peremption','Péremption'],['etat','État'],['quantite_restante','Quantité restante'],['alerte','Alerte']],p.lots));
  sheets.push(tab('Réarmement',[['reference','Référence'],['article','Article'],['unite','Unité'],['quantite_attendue','Attendu'],['quantite_a_reapprovisionner','À réapprovisionner'],['bloquante','Bloquant'],['date_inventaire','Date inventaire']],p.rearmement));
 }else if(r.type==='anomalies'){
  sheets.push(tab('Anomalies',[['id','Identifiant'],['titre','Titre'],['description','Description'],['priorite','Priorité'],['statut','Statut'],['vehicule','Véhicule'],['sac','Sac'],['unite','Unité'],['created_at','Création'],['code_anomalie','Code'],['quantite_manquante','Quantité manquante'],['date_constat_peremption','Péremption constatée'],['action_corrective','Action corrective'],['observations_traitement','Observations'],['date_resolution','Résolution'],['date_cloture','Clôture']],p.anomalies));
 }else throw Error('Format export non compatible.');
 const root='http://schemas.openxmlformats.org',rel=root+'/package/2006/relationships',office=root+'/officeDocument/2006/relationships';
 const files=[
 ['[Content_Types].xml',`<?xml version="1.0"?><Types xmlns="${root}/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>${sheets.map((_,i)=>`<Override PartName="/xl/worksheets/sheet${i+1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join('')}</Types>`],
 ['_rels/.rels',`<?xml version="1.0"?><Relationships xmlns="${rel}"><Relationship Id="rId1" Type="${office}/officeDocument" Target="xl/workbook.xml"/></Relationships>`],
 ['xl/workbook.xml',`<?xml version="1.0"?><workbook xmlns="${root}/spreadsheetml/2006/main" xmlns:r="${office}"><sheets>${sheets.map((s,i)=>`<sheet name="${xml(s.name)}" sheetId="${i+1}" r:id="rId${i+1}"/>`).join('')}</sheets></workbook>`],
 ['xl/_rels/workbook.xml.rels',`<?xml version="1.0"?><Relationships xmlns="${rel}">${sheets.map((_,i)=>`<Relationship Id="rId${i+1}" Type="${office}/worksheet" Target="worksheets/sheet${i+1}.xml"/>`).join('')}<Relationship Id="rId${sheets.length+1}" Type="${office}/styles" Target="styles.xml"/></Relationships>`],
 ['xl/styles.xml',`<?xml version="1.0"?><styleSheet xmlns="${root}/spreadsheetml/2006/main"><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><color rgb="FFFFFFFF"/><sz val="11"/><name val="Calibri"/></font></fonts><fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF18264A"/><bgColor indexed="64"/></patternFill></fill></fills><borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="2"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="2" borderId="0" xfId="0" applyFont="1" applyFill="1"/></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`]
 ];
 sheets.forEach((s,i)=>files.push(['xl/worksheets/sheet'+(i+1)+'.xml',sheetXML(s.headers,s.rows)]));return zipStore(files);
}
