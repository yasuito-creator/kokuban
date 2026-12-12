// オフライン用：一度開いたアプリと部品を端末に保存し、電波がなくても開けるようにする
const CACHE='kokuban-v1';
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(CACHE).then(c=>c.addAll(['./','./index.html','./manifest.webmanifest','./icon-192.png'])))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET')return;
  const own=new URL(r.url).origin===location.origin;
  // 自分のファイルは「まず最新を取りに行き、だめなら保存分」→ 更新がすぐ反映される
  // CDN（ZIP部品・フォント）は「保存分を優先」
  e.respondWith(own
    ? fetch(r).then(res=>{const c=res.clone();caches.open(CACHE).then(x=>x.put(r,c));return res}).catch(()=>caches.match(r).then(m=>m||caches.match('./index.html')))
    : caches.match(r).then(m=>m||fetch(r).then(res=>{const c=res.clone();caches.open(CACHE).then(x=>x.put(r,c));return res})));
});
