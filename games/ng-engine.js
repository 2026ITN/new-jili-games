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
