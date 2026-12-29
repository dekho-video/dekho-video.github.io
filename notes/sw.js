/* Topper Notes — offline shell. Sirf app ke apne files cache hote hain. */
var V = "tn-v28";
var SHELL = ["./", "index.html", "app-main.js", "data.js", "market.js", "library.js",
  "creator.js", "shop.js", "sb.js", "email.js", "reset.js", "market-config.js", "qr.js", "fonts.css",
  "manifest.json", "icon-192.png", "icon-512.png"];

self.addEventListener("install", function(e){
  e.waitUntil(caches.open(V).then(function(c){ return c.addAll(SHELL); }).then(function(){ return self.skipWaiting(); }));
});
self.addEventListener("activate", function(e){
  e.waitUntil(caches.keys().then(function(ks){
    return Promise.all(ks.filter(function(k){ return k !== V; }).map(function(k){ return caches.delete(k); }));
  }).then(function(){ return self.clients.claim(); }));
});
self.addEventListener("fetch", function(e){
  var req = e.request;
  if (req.method !== "GET") return;
  var url = new URL(req.url);
  if (url.origin !== location.origin) return;              /* Supabase etc. — kabhi cache nahi */
  if (req.mode === "navigate"){
    e.respondWith(fetch(req).catch(function(){ return caches.match("index.html"); }));
    return;
  }
  e.respondWith(caches.match(req).then(function(hit){
    return hit || fetch(req).then(function(res){
      var copy = res.clone();
      caches.open(V).then(function(c){ c.put(req, copy); }).catch(function(){});
      return res;
    });
  }));
});
