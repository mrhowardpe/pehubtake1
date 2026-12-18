const CACHE="pe-hub-v16";
const ASSETS=["./","./index.html","./styles.css","./app.js","./manifest.webmanifest","./pe-whistle-logo.png","./scoreboard/index.html","./scoreboard/airhorn.wav","./scoreboard/beep.wav","./scoreboard/bell.wav","./scoreboard/buzzer.wav","./scoreboard/whistle.wav"];
self.addEventListener("install",e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS))));
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==CACHE).map(k=>caches.delete(k))))));
self.addEventListener("fetch",e=>{if(e.request.method!=="GET")return;e.respondWith(caches.match(e.request).then(cached=>cached||fetch(e.request).then(response=>{const copy=response.clone();caches.open(CACHE).then(c=>c.put(e.request,copy));return response}).catch(()=>caches.match("./index.html"))))});
