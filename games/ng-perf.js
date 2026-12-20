/* New JILI local perf/comfort: idle art decode+prefetch, haptics,
   wake lock in game, viewport var, fullscreen orientation. Guarded,
   no payout logic, no code injection. */
(function(){"use strict";
var ART=["art/sheet1.webp","art/sheet2.webp","art/sheet3.webp","art/sheet4.webp",
"art/sheet5.webp","art/sheet6.webp","art/sheet7.webp","art/sheet8.webp",
"art/loading-hero.webp","art/aviator-sky.webp","art/royal-ace-stage.webp","art/sym1.webp","art/sym2.webp","art/sym3.webp","art/sym4.webp","qr.jpg"];
function idle(fn){if(window.requestIdleCallback)requestIdleCallback(fn,{timeout:5000});else setTimeout(fn,2500);}
idle(function(){var i=0;function step(){
  if(i>=ART.length)return;var im=new Image();im.src=ART[i++];
  if(im.decode)im.decode().then(step,step);else{im.onload=step;im.onerror=step;}
}step();});
/* haptics: bet/spin tap short, win pattern; pref ng_haptics default on */
function buzz(p){try{
  if(localStorage.getItem("ng_haptics")==="0")return;
  if(navigator.vibrate)navigator.vibrate(p);
}catch(e){}}
document.addEventListener("click",function(e){
  var t=e.target.closest?e.target.closest("button"):null;if(!t)return;
  var s=(t.className||"")+" "+(t.id||"")+" "+(t.textContent||"");
  if(/bet|spin|cash/i.test(s))buzz(15);
},{passive:true,capture:true});
if(window.MutationObserver){
  var lastWin=0;
  new MutationObserver(function(){
    var b=document.querySelector(".win-banner.show,.win-pop.show,.big-win.show");
    if(b&&Date.now()-lastWin>1500){lastWin=Date.now();buzz([30,40,60]);}
  }).observe(document.body,{subtree:true,attributes:true,attributeFilter:["class"]});
}
/* wake lock while a game view is open */
var wake=null,inGame=false;
function reqWake(){try{
  if(inGame&&navigator.wakeLock&&!wake&&document.visibilityState==="visible")
    navigator.wakeLock.request("screen").then(function(w){wake=w;
      w.addEventListener("release",function(){wake=null;});}).catch(function(){});
}catch(e){}}
document.addEventListener("click",function(e){
  if(e.target.closest&&e.target.closest(".game-card[data-goto]")){inGame=true;reqWake();}
  if(e.target.closest&&e.target.closest(".back-btn,.game-back,[data-back]"))inGame=false;
},{passive:true,capture:true});
document.addEventListener("visibilitychange",function(){if(document.visibilityState==="visible")reqWake();});
/* real viewport height var (mobile URL bar / keyboard) */
function vvh(){try{var h=window.visualViewport?visualViewport.height:innerHeight;
  document.documentElement.style.setProperty("--vvh",h+"px");}catch(e){}}
vvh();addEventListener("resize",vvh,{passive:true});
if(window.visualViewport)visualViewport.addEventListener("resize",vvh,{passive:true});
/* orientation: lock landscape only inside fullscreen, unlock on exit */
document.addEventListener("fullscreenchange",function(){try{
  if(document.fullscreenElement&&screen.orientation&&screen.orientation.lock)
    screen.orientation.lock("landscape").catch(function(){});
  else if(screen.orientation&&screen.orientation.unlock)screen.orientation.unlock();
}catch(e){}});
})();
