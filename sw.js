// Apre i file cifrati: ogni richiesta sotto app/ viene presa da d/, decifrata con la chiave di questo dispositivo e consegnata alla pagina.
const base=new URL('./',self.location).pathname;let elenco=null;
self.addEventListener('install',()=>self.skipWaiting());self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
const chiave=()=>new Promise((s,n)=>{const r=indexedDB.open('libro',1);r.onupgradeneeded=()=>r.result.createObjectStore('k');r.onerror=()=>n(r.error);r.onsuccess=()=>{const q=r.result.transaction('k').objectStore('k').get('k');q.onsuccess=()=>{r.result.close();s(q.result)};q.onerror=()=>n(q.error)}});
async function apri(k,nome,opz){const r=await fetch(base+'d/'+nome,opz);if(!r.ok)throw Error(r.status);const b=new Uint8Array(await r.arrayBuffer());return crypto.subtle.decrypt({name:'AES-GCM',iv:b.subarray(0,12)},k,b.subarray(12))}
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(u.origin!==location.origin||!u.pathname.startsWith(base+'app/'))return;
  e.respondWith((async()=>{const porta=()=>e.request.mode==='navigate'?Response.redirect(base):new Response('',{status:403});
    const k=await chiave().catch(()=>null);if(!k)return porta();const nome=decodeURIComponent(u.pathname.slice((base+'app/').length))||'index.html';
    try{if(!elenco||nome==='index.html')elenco=JSON.parse(new TextDecoder().decode(await apri(k,'indice',{cache:'no-store'})));const v=elenco[nome];if(!v)return new Response('',{status:404});
      return new Response(await apri(k,v[0]),{headers:{'Content-Type':v[1],'Cache-Control':'no-store'}})}catch(x){elenco=null;return x.name==='OperationError'?porta():new Response('Rete assente',{status:503})}})())});
