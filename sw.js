// Service Worker: macht die App offlinefaehig. Version 1797172200
var V="tagesrechner-1797172200";
self.addEventListener("install",function(e){self.skipWaiting();e.waitUntil(caches.open(V).then(function(c){return c.addAll(["./","./index.html","./manifest.webmanifest","./icons/icon-192.png"])}))});
self.addEventListener("activate",function(e){e.waitUntil(caches.keys().then(function(ks){return Promise.all(ks.filter(function(k){return k!==V}).map(function(k){return caches.delete(k)}))}).then(function(){return self.clients.claim()}))});
self.addEventListener("fetch",function(e){
  var r=e.request;if(r.method!=="GET")return;var u=new URL(r.url);if(u.origin!==location.origin)return;
  var page=r.mode==="navigate"||u.pathname.endsWith("/index.html");
  if(page){ // Seite: erst Netz (damit Updates ankommen), sonst Speicher
    e.respondWith(fetch(r).then(function(x){var k=x.clone();caches.open(V).then(function(c){c.put(r,k)});return x}).catch(function(){return caches.match(r).then(function(m){return m||caches.match("./index.html")})}));
  }else{ // Bilder, Daten: erst Speicher, sonst Netz und merken
    e.respondWith(caches.match(r).then(function(m){return m||fetch(r).then(function(x){if(x.ok){var k=x.clone();caches.open(V).then(function(c){c.put(r,k)})}return x})}));
  }
});
