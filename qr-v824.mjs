// QR labels only contain type + stable UUID, not stock, names or credentials.
export const APP='https://gossetmorgane76-hub.github.io/fps276-gestion/app.html';
export const TYPES=['vehicule','sac','unite','materiel'];
const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export function parseTarget(value){
 if(typeof value!=='string'||value.length>60)return null;
 const [type,id,...rest]=value.split('.');
 return !rest.length&&TYPES.includes(type)&&uuid.test(id||'')?{type,id:id.toLowerCase()}:null;
}
export function targetFor(row){return parseTarget(row?.type_objet+'.'+row?.objet_id);}
export function linkFor(row){
 const t=targetFor(row);if(!t)throw Error('Référence technique invalide.');
 return APP+'?equipement='+t.type+'.'+t.id;
}
export function parseLink(raw){
 try{const u=new URL(String(raw).trim());if(u.origin!==new URL(APP).origin||u.pathname!==new URL(APP).pathname||u.username||u.password||u.hash)return null;
  if([...u.searchParams.keys()].length!==1)return null;return parseTarget(u.searchParams.get('equipement'));
 }catch{return null;}
}
export function matchingRow(rows,t){return t&&Array.isArray(rows)?rows.find(r=>r.type_objet===t.type&&String(r.objet_id).toLowerCase()===t.id)||null:null;}
export function normalize(s){return String(s??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim().toLocaleLowerCase('fr-FR');}
export function filterRows(rows,type,query){const q=normalize(query);return rows.filter(r=>targetFor(r)&&(!type||r.type_objet===type)&&(!q||normalize([r.reference,r.nom,r.emplacement_actuel].filter(Boolean).join(' ')).includes(q)));}
export function renderQR(canvas,link,scale=6){
 const matrix=globalThis.FPS276QRCode824(link);const n=matrix.length,quiet=4;
 canvas.width=canvas.height=(n+quiet*2)*scale;const ctx=canvas.getContext('2d');
 if(!ctx)throw Error('Génération QR indisponible');
 ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.fillStyle='#000';
 for(let i=0;i<n;i++)for(let j=0;j<n;j++)if(matrix[i][j])ctx.fillRect((j+quiet)*scale,(i+quiet)*scale,scale,scale);
 return canvas;
}
