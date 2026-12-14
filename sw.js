// Service Worker: macht die App offlinefaehig. Version 1797249062
var V="tagesrechner-1797249062";
self.addEventListener("install",function(e){self.skipWaiting();e.waitUntil(caches.open(V).then(function(c){return c.addAll(["./","./index.html","./manifest.webmanifest","./icons/icon-192.png","./fonts/fonts.css"])}))});
self.addEventListener("activate",function(e){e.waitUntil(caches.keys().then(function(ks){return Promise.all(ks.filter(function(k){return k!==V}).map(function(k){return caches.delete(k)}))}).then(function(){return self.clients.claim()}))});
self.addEventListener("fetch",function(e){
  var r=e.request;if(r.method!=="GET")return;var u=new URL(r.url);if(u.origin!==location.origin)return;
  var page=r.mode==="navigate"||u.pathname.endsWith("/index.html");
  if(page){ // Seite: erst Netz (damit Updates ankommen), sonst Speicher
    var key=new Request(u.origin+u.pathname); // Suchteil (z. B. ?code=... bei der Anmeldung) nie zwischenspeichern
    e.respondWith(fetch(r).then(function(x){if(x.ok){var k=x.clone();caches.open(V).then(function(c){c.put(key,k)})}return x}).catch(function(){return caches.match(key).then(function(m){return m||caches.match("./index.html")})}));
  }else{ // Bilder, Daten: erst Speicher, sonst Netz und merken
    e.respondWith(caches.match(r).then(function(m){return m||fetch(r).then(function(x){if(x.ok){var k=x.clone();caches.open(V).then(function(c){c.put(r,k)})}return x})}));
  }
});
