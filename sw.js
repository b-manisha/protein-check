const C='packpro-v3';
const F=['./','./index.html','./manifest.json','./icon.svg','./icon-180.png','./icon-192.png','./icon-512.png','./icon-maskable-512.png','./fonts/nunito.woff2','./ocr/tesseract.min.js','./ocr/worker.min.js','./ocr/tesseract-core-simd-lstm.wasm.js','./ocr/tesseract-core-lstm.wasm.js','./ocr/eng.traineddata.gz'];
/* fetch fresh copies (skip the browser's 10-minute cache) when saving for offline */
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  const q=e.request;if(q.method!=='GET')return;
  const u=new URL(q.url),page=q.mode==='navigate'||/\/(index\.html|manifest\.json)?$/.test(u.pathname)||u.pathname.endsWith('manifest.json');
  if(page){
    /* the page itself: newest from the internet when online, saved copy when offline */
    e.respondWith(fetch(q,{cache:'no-cache'}).then(r=>{if(r.ok){const c=r.clone();caches.open(C).then(x=>x.put(q.mode==='navigate'?'./index.html':q,c))}return r})
      .catch(()=>caches.match(q,{ignoreSearch:true}).then(r=>r||caches.match('./index.html'))));
    return}
  /* everything else (scanner, font, icons): saved copy first, it is large and rarely changes */
  e.respondWith(caches.match(q,{ignoreSearch:true}).then(r=>r||fetch(q)));
});
