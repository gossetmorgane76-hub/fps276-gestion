// V9.0.1 : fonctions déterministes, partagées entre PWA et fonction Edge.
export const reserves901=Object.freeze({'AR-KIND':'Armoire de réarmement · Kindarena','TR-CT-DPS':'Tour de réarmement · Container DPS'});
export const uuid901=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export const euros901=n=>new Intl.NumberFormat('fr-FR',{style:'currency',currency:'EUR'}).format(n/100);
export function centimes901(value){
 if(value==null||value==='')return null;
 const s=String(value);if(!/^\d+(\.\d{1,2})?$/.test(s))throw Error('Montant invalide');
 const [e,c='']=s.split('.');const n=Number(e)*100+Number(c.padEnd(2,'0'));if(!Number.isSafeInteger(n))throw Error('Montant hors limite');return n;
}
export function expenses901(rows,year){
 if(!Array.isArray(rows))throw Error('Dépenses non disponibles.');
 const out=new Map();
 for(const r of rows){
  if(r.statut!=='terminee'||!r.date_fin)continue;
  const d=new Date(r.date_fin);if(Number.isNaN(+d))throw Error('Date de clôture invalide.');
  const y=new Intl.DateTimeFormat('fr-FR',{year:'numeric',timeZone:'Europe/Paris'}).format(d);
  if(year&&y!==String(year))continue;
  if(!out.has(r.vehicule_id))out.set(r.vehicule_id,{total:0,connus:0,manquants:0,lignes:[]});
  const v=out.get(r.vehicule_id),n=centimes901(r.cout);if(n===null)v.manquants++;else{v.total+=n;v.connus++;if(!Number.isSafeInteger(v.total))throw Error('Total hors limite');}
  v.lignes.push(r);
 }
 return out;
}
export function sortiePayload901(id,reference,destination,nomDps,motif,lines,stock){
 if(!uuid901.test(id)||!Object.hasOwn(reserves901,reference))throw Error('Réserve ou identifiant invalide.');
 const d=String(destination).trim(),nom=String(nomDps).trim(),m=String(motif).trim();
 if(!d||d.length>250||nom.length>120||!m||m.length>1000)throw Error('Destination et motif obligatoires ; vérifie les longueurs.');
 if(!Array.isArray(lines)||lines.length<1||lines.length>50)throw Error('Entre 1 et 50 lignes.');
 const seen=new Set(),p_lignes=lines.map(r=>{
  const id=r.article_id,n=String(r.quantite),a=stock.find(x=>x.article_id===id);
  if(!uuid901.test(id)||seen.has(id)||!a||a.initialise!==true||a.utilisable==null||!Number.isFinite(Number(a.utilisable))||!/^\d+$/.test(n)||Number(n)<1||Number(n)>1000000||Number(n)>Number(a.utilisable))throw Error('Quantité invalide, stock insuffisant/non compté ou référence en double.');
  seen.add(id);return {article_id:id,quantite:Number(n)};
 });
 return {p_id:id,p_reference:reference,p_destination:d,p_nom_dps:nom||null,p_motif:m,p_lignes};
}
export function assertSortie901(r){
 if(!r||!uuid901.test(r.id)||!Object.hasOwn(reserves901,r.reference_reserve)||!r.auteur||!r.destination||!r.motif||!r.date_sortie||Number.isNaN(+new Date(r.date_sortie))||!Array.isArray(r.lignes)||!r.lignes.length||r.lignes.length>50||r.lignes.some(x=>!uuid901.test(x.article_id)||!uuid901.test(x.mouvement_id)||!x.nom||!Number.isInteger(x.quantite)||x.quantite<1||x.quantite>1000000))throw Error('Bon de sortie non confirmé.');
 return r;
}
export const sortieFilename901=r=>'FPS276-Sortie-consommables-'+assertSortie901(r).id+'.pdf';
const asciiPdf=s=>{
 let result='';
 for(const ch of String(s??'').normalize('NFC')){
  let n=ch.codePointAt(0);
  if(n<32)n=32;
  if(n===0x2019)n=39;
  if(n===0x2013||n===0x2014)n=45;
  if(n===0x20ac)n=128;
  if(n>255){const t=ch.normalize('NFD').replace(/[\u0300-\u036f]/g,'');n=t.length===1&&t.charCodeAt(0)<256?t.charCodeAt(0):63;}
  result+=n===40||n===41||n===92||n>126?'\\'+n.toString(8).padStart(3,'0'):String.fromCharCode(n);
 }
 return '('+result+')';
};
function wrap901(s,size=72){
 const items=String(s).replace(/\s+/g,' ').split(' '),rows=[];let line='';
 for(const item of items)for(const w of item.match(new RegExp('.{1,'+size+'}','gu'))||['']){
  if(line&&line.length+w.length+1>size){rows.push(line);line='';}
  line+=(line?' ':'')+w;
 }
 if(line)rows.push(line);return rows;
}
export function buildSortiePdf901(r){
 assertSortie901(r);
 const pages=[];let cmds=[],y;
 function paint(x,yy,s,size=11,bold=false,color='0.12 0.16 0.25'){cmds.push(`BT /${bold?'F2':'F1'} ${size} Tf ${color} rg 1 0 0 1 ${x} ${yy} Tm ${asciiPdf(s)} Tj ET`)}
 function start(){cmds=['0.08 0.106 0.24 rg 0 752 595 90 re f','0.78 0.12 0.17 rg 0 752 595 5 re f'];paint(36,809,'FPS 276  |  LOGISTIQUE',13,true,'1 1 1');paint(36,781,'SORTIE CONSOMMABLES',23,true,'1 1 1');y=728;}
 function ensure(n=1){if(y-16*n<64){pages.push(cmds);start();}}
 function line(s,bold=false,size=11){for(const t of wrap901(s,size>=13?57:81)){ensure();paint(36,y,t,size,bold);y-=16;}}
 function space(){ensure();y-=8;}
 start();
 line(reserves901[r.reference_reserve],true,13);
 line('Enregistrée le '+new Intl.DateTimeFormat('fr-FR',{dateStyle:'short',timeStyle:'short',timeZone:'Europe/Paris'}).format(new Date(r.date_sortie)));
 line('Auteur : '+r.auteur);line('Bon : '+r.id,false,9);space();
 line('Destination : '+r.destination,true);if(r.nom_dps)line('DPS : '+r.nom_dps);line('Motif : '+r.motif);space();
 line('ARTICLES SORTIS',true,13);
 for(const l of r.lignes){ensure(4);line(l.quantite+' × '+l.nom,true);line('Mouvement : '+l.mouvement_id,false,9);}
 space();line(r.lignes.length+' référence(s) enregistrée(s).',true);
 pages.push(cmds);
 const objs=['<< /Type /Catalog /Pages 2 0 R >>','','<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>','<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>'],kids=[];
 pages.forEach((p,i)=>{
  const pg=objs.length+1,stream=pg+1;kids.push(pg+' 0 R');
  const footer='BT /F1 9 Tf 0.3 0.35 0.43 rg 1 0 0 1 36 34 Tm '+asciiPdf('FPS 276 · Bon de sortie · Page '+(i+1)+' / '+pages.length)+' Tj ET';
  const content=p.concat('0.78 0.8 0.84 RG 36 47 m 559 47 l S',footer).join('\n')+'\n';
  objs.push(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ${stream} 0 R >>`);
  objs.push('<< /Length '+content.length+' >>\nstream\n'+content+'endstream');
 });
 objs[1]='<< /Type /Pages /Count '+pages.length+' /Kids ['+kids.join(' ')+'] >>';
 let pdf='%PDF-1.4\n';const offsets=[0];objs.forEach((o,i)=>{offsets.push(pdf.length);pdf+=(i+1)+' 0 obj\n'+o+'\nendobj\n'});
 const xref=pdf.length;pdf+='xref\n0 '+offsets.length+'\n0000000000 65535 f \n'+offsets.slice(1).map(o=>String(o).padStart(10,'0')+' 00000 n \n').join('')+'trailer\n<< /Size '+offsets.length+' /Root 1 0 R >>\nstartxref\n'+xref+'\n%%EOF\n';
 return new TextEncoder().encode(pdf);
}
