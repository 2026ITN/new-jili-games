/* New JILI local comfort system: service-worker cache, saved preferences
   (language, bet amounts, last game), offline screen, skeleton hide,
   lazy images, idle/hover prefetch. No code injection, no payout logic. */
(function(){
"use strict";
var VER="20261221ce";
function lsGet(k,d){try{var v=localStorage.getItem(k);return v==null?d:JSON.parse(v);}catch(e){return d;}}
function lsSet(k,v){try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}}
var prefs=lsGet("ng_prefs",{})||{};
function savePrefs(){lsSet("ng_prefs",prefs);}
function bn(){return (document.documentElement.lang||"").indexOf("bn")===0;}

/* ---------- service worker (asset cache + offline lobby) ---------- */
if("serviceWorker" in navigator && /^https?:$/.test(location.protocol)){
  window.addEventListener("load",function(){
    navigator.serviceWorker.register("sw.js?v="+VER).catch(function(){});
  });
}

/* ---------- styles: skeleton, offline, continue chip ---------- */
var st=document.createElement("style");st.id="ngLocalStyle";
st.textContent=
"#ngSkeleton{position:fixed;inset:0;z-index:260;background:#04102e;padding:18px;box-sizing:border-box;transition:opacity .35s}"
+"#ngSkeleton.hide{opacity:0;pointer-events:none}"
+"#ngSkeleton .sk-head{height:54px;border-radius:14px;margin-bottom:16px}"
+"#ngSkeleton .sk-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:12px}"
+"@media(min-width:900px){#ngSkeleton .sk-grid{grid-template-columns:repeat(6,1fr)}}"
+"#ngSkeleton .sk-tile{aspect-ratio:3/4;border-radius:16px}"
+"#ngSkeleton .sk{background:linear-gradient(100deg,#0a1c44 40%,#16306e 50%,#0a1c44 60%);background-size:200% 100%;animation:ngSk 1.2s linear infinite}"
+"@keyframes ngSk{to{background-position:-200% 0}}"
+"#ngOffline{position:fixed;inset:0;z-index:300;display:none;place-items:center;background:rgba(2,8,23,.94);padding:20px;box-sizing:border-box;text-align:center;color:#eef3ff;font-family:Barlow,system-ui,sans-serif}"
+"#ngOffline.open{display:grid}"
+"#ngOffline .off-card{max-width:380px}"
+"#ngOffline .off-ic{font-size:54px;line-height:1.1}"
+"#ngOffline h2{margin:10px 0 6px;font-size:22px;color:#ffe94d}"
+"#ngOffline p{margin:0 0 18px;color:#b9c8e8;font-size:15px;line-height:1.5}"
+"#ngOffline button{border:1px solid #fff3a3;background:linear-gradient(180deg,#ffe94d,#f5c400);color:#141414;border-radius:12px;padding:13px 26px;font-weight:900;font-size:15px;cursor:pointer}"
+"#ngContinue{display:flex;align-items:center;gap:10px;width:100%;box-sizing:border-box;margin:10px 0;padding:13px 16px;border-radius:14px;border:1px solid rgba(255,211,77,.5);background:linear-gradient(120deg,rgba(18,38,77,.95),rgba(4,16,46,.95));color:#ffe94d;font-weight:800;font-size:15px;cursor:pointer;text-align:left}"
+"#ngContinue .ng-cont-sub{color:#9fb3d9;font-weight:600;font-size:13px}"
+"@media(prefers-reduced-motion:reduce){#ngSkeleton .sk{animation:none}#ngSkeleton{transition:none}}";
document.head.appendChild(st);

/* ---------- skeleton: instant lobby feel, hide when ready ---------- */
function hideSkeleton(){
  var sk=document.getElementById("ngSkeleton");
  if(!sk||sk.classList.contains("hide"))return;
  sk.classList.add("hide");
  setTimeout(function(){if(sk.parentNode)sk.parentNode.removeChild(sk);},400);
}
if(document.readyState==="complete")setTimeout(hideSkeleton,120);
else window.addEventListener("load",function(){setTimeout(hideSkeleton,120);});
setTimeout(hideSkeleton,2500); /* never stuck */

/* ---------- offline fallback EN|বাংলা ---------- */
var off=document.createElement("div");off.id="ngOffline";off.setAttribute("role","alertdialog");
function renderOffline(){
  var b=bn();
  off.innerHTML='<div class="off-card"><div class="off-ic">📡</div><h2>'
    +(b?"ইন্টারনেট সংযোগ নেই":"No internet connection")+"</h2><p>"
    +(b?"সংযোগ ফিরলেই গেম আবার চলবে। আপনার পছন্দ ও সেটিংস এই ফোনেই সেভ আছে।"
       :"Games will continue as soon as you are back online. Your preferences are saved on this device.")
    +'</p><button type="button" id="ngOfflineRetry">'+(b?"আবার চেষ্টা করুন":"Try again")+"</button></div>";
  var r=document.getElementById("ngOfflineRetry");
  if(r)r.addEventListener("click",function(){location.reload();});
}
document.body.appendChild(off);
function syncOffline(){renderOffline();off.classList.toggle("open",!navigator.onLine);}
window.addEventListener("offline",syncOffline);
window.addEventListener("online",syncOffline);
if(!navigator.onLine)syncOffline();

/* ---------- language preference (was reset to EN every load) ---------- */
document.addEventListener("click",function(e){
  var t=e.target.closest?e.target.closest(".lang-en-btn,.lang-bn-btn,#langEn,#langBn"):null;
  if(!t)return;
  prefs.lang=(t.classList.contains("lang-bn-btn")||t.id==="langBn")?"bn":"en";
  savePrefs();
  setTimeout(renderOffline,60);
},true);
if(prefs.lang==="bn"){
  setTimeout(function(){
    var b=document.getElementById("langBn");
    if(b)b.click();
    if(window.__setLang)window.__setLang("bn");
    renderOffline();
  },30);
}

/* ---------- bet amounts remembered per input ---------- */
var betInputs=[];
function isBetInput(el){
  if(!el||el.tagName!=="INPUT")return false;
  var id=(el.id||"")+" "+(el.name||"");
  return /bet|stake/i.test(id)&&!/search|promo|code|user|pass|amount.*(dep|with)|dep|with/i.test(id);
}
function wireBetInputs(){
  document.querySelectorAll("input").forEach(function(el){
    if(!isBetInput(el)||betInputs.indexOf(el)>-1)return;
    betInputs.push(el);
    var key=el.id||el.name;
    if(prefs.bets&&prefs.bets[key]!=null&&el.value!==String(prefs.bets[key])){
      el.value=prefs.bets[key];
      el.dispatchEvent(new Event("input",{bubbles:true}));
    }
    el.addEventListener("input",function(){
      prefs.bets=prefs.bets||{};prefs.bets[key]=el.value;savePrefs();
    });
  });
}
wireBetInputs();
setTimeout(wireBetInputs,800);
setTimeout(wireBetInputs,2500);

/* ---------- last game + Continue chip ---------- */
function cardTitle(card){
  var n=card.querySelector(".gc-name");
  return n?n.textContent.trim():"";
}
document.addEventListener("click",function(e){
  var card=e.target.closest?e.target.closest(".game-card[data-goto]"):null;
  if(!card||e.target.closest(".px-fav"))return;
  prefs.lastGame={engine:card.getAttribute("data-goto"),title:cardTitle(card)};
  savePrefs();
},true);
function showContinue(){
  if(!prefs.lastGame||document.getElementById("ngContinue"))return;
  var rail=document.getElementById("pxRail");
  if(!rail||!rail.parentNode)return;
  var target=null;
  document.querySelectorAll(".game-card[data-goto]").forEach(function(c){
    if(!target&&c.getAttribute("data-goto")===prefs.lastGame.engine
       &&cardTitle(c)===prefs.lastGame.title)target=c;
  });
  if(!target)return;
  var b=document.createElement("button");b.type="button";b.id="ngContinue";
  var title=prefs.lastGame.title.replace(/[<>&"]/g,"");
  b.innerHTML="<span>▶</span><span>"+title
    +'</span><span class="ng-cont-sub" data-en="Continue playing" data-bn="খেলা চালিয়ে যান">'
    +(bn()?"খেলা চালিয়ে যান":"Continue playing")+"</span>";
  b.addEventListener("click",function(){target.click();});
  rail.parentNode.insertBefore(b,rail);
}
setTimeout(showContinue,600);

/* ---------- lazy images + async decode ---------- */
document.querySelectorAll("img").forEach(function(img){
  if(!img.getAttribute("loading"))img.setAttribute("loading","lazy");
  img.setAttribute("decoding","async");
});

/* ---------- prefetch: idle art sheets, hover/touch game art ---------- */
var prefetched={};
function prefetch(url){
  if(prefetched[url])return;prefetched[url]=1;
  var l=document.createElement("link");l.rel="prefetch";l.as="image";l.href=url;
  document.head.appendChild(l);
}
function idlePrefetch(){
  for(var i=1;i<=8;i++)prefetch("art/sheet"+i+".webp");
  prefetch("art/loading-hero.webp");
}
if(window.requestIdleCallback)requestIdleCallback(idlePrefetch,{timeout:4000});
else setTimeout(idlePrefetch,3000);
document.addEventListener("pointerover",function(e){
  var card=e.target.closest?e.target.closest(".game-card[data-goto]"):null;
  if(card)prefetch("art/loading-hero.webp");
},{passive:true});
document.addEventListener("touchstart",function(e){
  var card=e.target.closest?e.target.closest(".game-card[data-goto]"):null;
  if(card)prefetch("art/loading-hero.webp");
},{passive:true});

/* ---------- less reload flicker: keep lobby scroll position ---------- */
var scrollKey="ng_lobby_scroll";
window.addEventListener("beforeunload",function(){
  try{sessionStorage.setItem(scrollKey,String(window.scrollY||0));}catch(e){}
});
try{
  var sy=parseInt(sessionStorage.getItem(scrollKey)||"0",10);
  if(sy>0)setTimeout(function(){window.scrollTo(0,sy);},350);
}catch(e){}
})();
