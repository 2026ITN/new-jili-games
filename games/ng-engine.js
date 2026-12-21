/* New JILI Smooth Engine (Dec 21 2026).
   Lightweight performance layer: FPS monitor + adaptive quality.
   Admin pushes perf_mode (auto|high|lite) via safe remote config
   (public_settings poll, predefined values only — NO code injection);
   it applies live in web AND installed app without an APK update.
   Native engine changes still need a rebuild; settings/UI/CSS web
   updates apply automatically after refresh/cache update.
   No payout/rule/balance/settings logic here. */
(function(){"use strict";
var mode="auto",lite=false,frames=[],last=performance.now(),lastCheck=0;
function apply(){
  var want = mode==="lite" ? true : mode==="high" ? false : lite;
  document.body.classList.toggle("ng-lite",!!want);
  window.__ngPerf={mode:mode,lite:!!want};
}
function setMode(m){
  if(m!=="auto"&&m!=="high"&&m!=="lite")return;
  if(m!==mode){mode=m;apply();}
}
window.__ngSetPerfMode=setMode;
/* read Admin-pushed perf_mode from remote config when it arrives */
setInterval(function(){
  var r=window.NG_REMOTE;
  if(r&&r.perf_mode)setMode(r.perf_mode);
},3000);
/* FPS monitor: sample only while a game view is active + tab visible.
   Two slow windows in a row -> lite; two fast windows -> back to full. */
var slowStreak=0,fastStreak=0;
function loop(now){
  requestAnimationFrame(loop);
  if(document.hidden){last=now;return;}
  var dt=now-last;last=now;
  if(dt>0&&dt<1000)frames.push(dt);
  if(now-lastCheck<2000)return;
  lastCheck=now;
  var active=document.querySelector(".view.active");
  var inGame=active&&["view-lobby","view-deposit","view-withdraw","view-profile"].indexOf(active.id)<0;
  if(!inGame||frames.length<30){frames=[];return;}
  var sorted=frames.slice().sort(function(a,b){return a-b});
  var p90=sorted[Math.floor(sorted.length*0.9)];
  frames=[];
  if(p90>34){slowStreak++;fastStreak=0;}else if(p90<20){fastStreak++;slowStreak=0;}
  else{slowStreak=0;fastStreak=0;}
  if(!lite&&slowStreak>=2){lite=true;apply();}
  else if(lite&&fastStreak>=3){lite=false;apply();}
}
requestAnimationFrame(loop);
apply();
})();
/* ---- Engine v2 ---- */
(function(){"use strict";
var isApp=/New JILI|NG_APP/.test(navigator.userAgent)||!!window.NG_APP_KEY||location.hostname==="appassets.androidplatform.net";
if(isApp)document.body.classList.add("ng-app");
document.addEventListener("visibilitychange",function(){
  document.body.classList.toggle("ng-hidden",document.hidden);});
/* single shared rAF scheduler + tiny object pool for game loops */
var cbs=[],rafOn=false;
function tick(t){rafOn=false;if(document.hidden)return;
  for(var i=cbs.length-1;i>=0;i--){try{cbs[i](t)}catch(e){}}
  if(cbs.length){rafOn=true;requestAnimationFrame(tick);}}
window.NG_Engine={isApp:isApp,dpr:Math.min(window.devicePixelRatio||1,1.5),
  onFrame:function(cb){if(cbs.indexOf(cb)<0)cbs.push(cb);
    if(!rafOn&&!document.hidden){rafOn=true;requestAnimationFrame(tick);}return cb;},
  offFrame:function(cb){var i=cbs.indexOf(cb);if(i>=0)cbs.splice(i,1);},
  pool:function(make){var free=[];return{get:function(){return free.pop()||make();},
    put:function(o){if(free.length<64)free.push(o);}};}};
/* DPR cap exposed via NG_Engine.dpr; existing canvases untouched (resize would clear/break coords) */
if("IntersectionObserver" in window){
  var io=new IntersectionObserver(function(es){es.forEach(function(e){
    e.target.classList.toggle("ng-offscreen",!e.isIntersecting);});},{rootMargin:"120px"});
  var seen=new WeakSet();
  setInterval(function(){document.querySelectorAll(".game-card").forEach(function(c){
    if(!seen.has(c)){seen.add(c);io.observe(c);}});},3000);}
function preload(){["art/sheet1.webp","art/sym1.webp","art/plane.webp"].forEach(function(u){
  var i=new Image();i.decoding="async";i.src=u;if(i.decode)i.decode().catch(function(){});});}
if("requestIdleCallback" in window)requestIdleCallback(preload,{timeout:4000});
else setTimeout(preload,2500);
})();
