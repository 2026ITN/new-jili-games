/* New JILI Games local cache: cache-first versioned assets, SWR art,
   network-first navigation with cached fallback. API never cached. */
var VER="20261221dc", CORE="ng-core-"+VER, ART="ng-art-"+VER;
var PRECACHE=["./","index.html?v="+VER,
"markup0.js","markup1.js","markup2.js","markup3.js","asset4.js","asset5.js","asset6.js","asset7.js","asset8.js","asset9.js","asset11.js","asset12.js","asset14.js","asset15.js","asset17.js","asset18.js","asset26.js","asset20.js","asset23.js","ng-connect.js","ng-local.js","vibe3.js","rich.js","ng-perf.js","ng-engine.js","symbols.js",
"asset0.css","asset1.css","asset2.css","asset3.css","asset10.css","asset13.css","asset16.css","asset19.css","asset21.css","asset22.css","asset24.css","asset25.css","vibe1.css","vibe2.css","vibe3.css","rich.css","perf.css","ng-engine.css","symbols.css"
].map(function(p){return p.indexOf("?")>-1?p:p+"?v="+VER;});
var ART_FILES=["art/sheet1.webp","art/sheet2.webp","art/sheet3.webp","art/sheet4.webp","art/sheet5.webp","art/sheet6.webp","art/sheet7.webp","art/sheet8.webp","art/loading-hero.webp","art/aviator-sky.webp","art/royal-ace-stage.webp","art/sym1.webp","art/sym2.webp","art/sym3.webp","art/sym4.webp","art/plane.webp","qr.jpg"];
self.addEventListener("install",function(e){
  e.waitUntil(Promise.all([
    caches.open(CORE).then(function(c){return c.addAll(PRECACHE);}).catch(function(){}),
    caches.open(ART).then(function(c){return Promise.all(ART_FILES.map(function(f){return c.add(f).catch(function(){});}));}).catch(function(){})
  ]).then(function(){return self.skipWaiting();}));
});
self.addEventListener("activate",function(e){
  e.waitUntil(caches.keys().then(function(ks){
    return Promise.all(ks.filter(function(k){return k!==CORE&&k!==ART;}).map(function(k){return caches.delete(k);}));
  }).then(function(){return self.clients.claim();}));
});
function swr(req,cacheName){
  return caches.open(cacheName).then(function(c){
    return c.match(req).then(function(hit){
      var net=fetch(req).then(function(res){
        if(res&&(res.ok||res.type==="opaque"))c.put(req,res.clone());
        return res;
      }).catch(function(){return hit;});
      return hit||net;
    });
  });
}
self.addEventListener("fetch",function(e){
  var req=e.request; if(req.method!=="GET")return;
  var u; try{u=new URL(req.url);}catch(err){return;}
  if(u.pathname.indexOf("/api")>-1)return; /* money/auth: network only */
  if(req.mode==="navigate"){
    e.respondWith(Promise.race([fetch(req),new Promise(function(_,rej){setTimeout(rej,1200);})]).then(function(res){
      var copy=res.clone();
      caches.open(CORE).then(function(c){c.put("index.html?v="+VER,copy);});
      return res;
    }).catch(function(){
      return caches.match("index.html?v="+VER).then(function(hit){
        return hit||caches.match("./");
      });
    }));
    return;
  }
  if(/\.(webp|jpg|png|svg|ico)$/i.test(u.pathname)){e.respondWith(swr(req,ART));return;}
  if(u.origin!==self.location.origin){e.respondWith(swr(req,ART));return;}
  /* versioned js/css: cache-first, background refresh */
  e.respondWith(swr(req,CORE));
});
