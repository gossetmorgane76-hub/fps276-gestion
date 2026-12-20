// FPS 276 — navigation en ligne, sans cache des données métier ni des justificatifs.
const APP_PAGES = new Set(['app.html','reinitialisation.html','index.html','recette-v7.html','recette-v8-3.html','recette-v8-4.html','recette-v8-4-1.html']);
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',event=>event.waitUntil(self.clients.claim()));
self.addEventListener('fetch',event=>{
 const req=event.request,u=new URL(req.url);
 // Ne jamais intercepter les appels à Supabase ou les fichiers photo.
 if(req.method!=='GET'||u.origin!==self.location.origin)return;
 const name=u.pathname.split('/').pop();
 if(req.mode==='navigate'&&APP_PAGES.has(name)){
  event.respondWith(fetch(req,{cache:'no-store'}).catch(()=>new Response(
   '<!doctype html><html lang="fr"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>FPS 276</title><body style="font:16px system-ui;background:#080d20;color:#fff;padding:24px"><h1>Connexion nécessaire</h1><p>Connecte-toi à Internet puis réessaie.</p><a href="./app.html" style="color:#f5d76e">Réessayer</a></body></html>',
   {status:503,headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'}}
  )));
 }
 if(req.mode!=='navigate'&&name==='fps276-version.json'){
  event.respondWith(fetch(req,{cache:'no-store'}));
 }
});
