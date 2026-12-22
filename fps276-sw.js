// FPS 276 V8.25 — cache de secours statique uniquement. Aucune réponse Supabase.
const OFFLINE_CACHE='fps276-offline-v901';
const STATIC=['hors-ligne.html','hors-ligne-v825.mjs','brouillons-v825.mjs','ligne-rc50.mjs'].map(x=>new URL(x,self.registration.scope).href);
const SCOPE=new URL(self.registration.scope);
const APP_PAGES=new Set(['app.html','index.html','recette-v7.html','recette-v8-3.html','recette-v8-4-1.html','recette-v8-4.html']);
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const c=await caches.open(OFFLINE_CACHE);
 await c.addAll(STATIC.map(url=>new Request(url,{cache:'reload',credentials:'omit'})));
 await self.skipWaiting();
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const key of await caches.keys())if(key.startsWith('fps276-offline-v')&&key!==OFFLINE_CACHE)await caches.delete(key);
 await self.clients.claim();
})()));
const unavailable=()=>new Response('<!doctype html><html lang="fr"><meta charset="utf-8"><title>FPS 276</title><p>Connexion nécessaire. Réessaie lorsque le réseau est disponible.</p><a href="./app.html">Réessayer</a></html>',{status:503,headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'}});
self.addEventListener('fetch',event=>{
 const req=event.request,u=new URL(req.url);
 if(req.method!=='GET'||u.origin!==SCOPE.origin||!u.pathname.startsWith(SCOPE.pathname))return;
 const name=u.pathname.slice(SCOPE.pathname.length);
 // Cache exact uniquement pour les trois ressources statiques préparées.
 if(STATIC.includes(u.href)&&req.mode!=='navigate'){
  event.respondWith(caches.open(OFFLINE_CACHE).then(c=>c.match(u.href)).then(r=>r||fetch(req,{cache:'no-store'})));return;
 }
 if(req.mode==='navigate'&&(APP_PAGES.has(name)||name===''||name==='hors-ligne.html'||name==='reinitialisation.html'||name==='activation-v9.html')){
  event.respondWith((async()=>{
   try{const res=await fetch(req,{cache:'no-store'});if(res.ok||res.status<500)return res;throw Error('offline');}
   catch{
    // Ni lien de récupération Auth, ni jeton, ni données métier mis en cache.
    if(name==='reinitialisation.html'||name==='activation-v9.html'||u.searchParams.get('type')==='recovery'||u.searchParams.get('type')==='invite')return unavailable();
    const c=await caches.open(OFFLINE_CACHE);return await c.match(STATIC[0])||unavailable();
   }
  })());return;
 }
 if(req.mode!=='navigate'&&name==='fps276-version.json')event.respondWith(fetch(req,{cache:'no-store'}));
});
