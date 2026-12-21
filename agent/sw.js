/* New JILI Agent local cache. API never cached. */
var VER="20261221co", CORE="ng-agent-"+VER;
var PRECACHE=["./","index.html?v="+VER,"ng-i18n.js?v="+VER,"ng-connect.js?v="+VER,"ng-m3.css?v="+VER,"rich.css?v="+VER];
self.addEventListener("install",function(e){e.waitUntil(caches.open(CORE).then(function(c){return c.addAll(PRECACHE);}).then(function(){return self.skipWaiting();}).catch(function(){return self.skipWaiting();}));});
self.addEventListener("activate",function(e){e.waitUntil(caches.keys().then(function(ks){return Promise.all(ks.filter(function(k){return k.indexOf("ng-agent-")===0&&k!==CORE;}).map(function(k){return caches.delete(k);}));}).then(function(){return self.clients.claim();}));});
self.addEventListener("fetch",function(e){
  var req=e.request; if(req.method!=="GET")return;
  var u; try{u=new URL(req.url);}catch(err){return;}
  if(u.pathname.indexOf("/api")>-1)return;
  if(req.mode==="navigate"){
    e.respondWith(fetch(req).catch(function(){return caches.match("index.html?v="+VER);}));
    return;
  }
  e.respondWith(caches.open(CORE).then(function(c){
    return c.match(req).then(function(hit){
      var net=fetch(req).then(function(res){if(res&&res.ok)c.put(req,res.clone());return res;}).catch(function(){return hit;});
      return hit||net;
    });
  }));
});
