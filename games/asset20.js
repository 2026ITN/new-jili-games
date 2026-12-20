
/* Responsive enhancement: desktop sidebar categories + sticky-header offset.
   Sidebar buttons proxy-click the existing category bar, so filtering,
   search and EN|বাংলা behaviour stay exactly as before. */
(function(){
"use strict";
function syncHeaderH(){
  var t=document.querySelector(".topbar");
  if(t) document.documentElement.style.setProperty("--header-h", t.offsetHeight+"px");
}
syncHeaderH();
window.addEventListener("resize",syncHeaderH);
window.addEventListener("orientationchange",function(){ setTimeout(syncHeaderH,120); });

var lobby=document.getElementById("view-lobby");
if(!lobby || lobby.querySelector(".lobby-shell")) return;
var cats=[
 ["all","🏠","Home","হোম"],["hot","🔥","Hot Games","হট গেমস"],
 ["fav","❤️","Favorites","পছন্দের"],["recent","🕘","Recent","সাম্প্রতিক"],
 ["slots","🎰","Slots","স্লটস"],
 ["live","🃏","Live Casino","লাইভ ক্যাসিনো"],["fishing","🎣","Fishing","ফিশিং"],
 ["arcade","👾","Arcade / Poker","আর্কেড / পোকার"],["crash","✈️","Crash","ক্র্যাশ"],
 ["sports","⚽","Sports","স্পোর্টস"],["lottery","🎱","Lottery","লটারি"],
 ["esports","🎮","E-Sports","ই-স্পোর্টস"],["originals","⭐","Originals","অরিজিনালস"]
];
var shell=document.createElement("div"); shell.className="lobby-shell";
var side=document.createElement("aside"); side.className="side-nav"; side.setAttribute("aria-label","Game categories");
var html='<h3 data-en="CATEGORIES" data-bn="ক্যাটাগরি">CATEGORIES</h3>';
cats.forEach(function(c){
  html+='<button type="button" data-sidecat="'+c[0]+'"'+(c[0]==="all"?' class="on"':'')+'><span class="sic">'+c[1]+'</span><span data-en="'+c[2]+'" data-bn="'+c[3]+'">'+c[2]+'</span></button>';
});
html+='<div class="side-sep"></div>'
 +'<button type="button" id="sideWallet"><span class="sic">💳</span><span data-en="Wallet" data-bn="ওয়ালেট">Wallet</span></button>'
 +'<button type="button" id="sideLedger"><span class="sic">📋</span><span data-en="Wallet Ledger" data-bn="ওয়ালেট লেজার">Wallet Ledger</span></button>'
 +'<button type="button" id="sideSearch"><span class="sic">🔍</span><span data-en="Search Games" data-bn="গেম খুঁজুন">Search Games</span></button>';
side.innerHTML=html;
var main=document.createElement("div"); main.className="lobby-main";
while(lobby.firstChild) main.appendChild(lobby.firstChild);
shell.appendChild(side); shell.appendChild(main);
lobby.appendChild(shell);

function markSide(cat){
  side.querySelectorAll("[data-sidecat]").forEach(function(b){
    b.classList.toggle("on", b.getAttribute("data-sidecat")===cat);
  });
}
side.addEventListener("click",function(e){
  var b=e.target.closest?e.target.closest("button"):null; if(!b) return;
  var cat=b.getAttribute("data-sidecat");
  if(cat){
    var target=document.querySelector('#catBar .cat[data-cat="'+cat+'"]');
    if(target) target.click();
    markSide(cat);
    var grid=document.getElementById("lobbyGrid");
    if(grid && cat!=="all") grid.scrollIntoView({behavior:"smooth",block:"start"});
    return;
  }
  if(b.id==="sideWallet"){ var w=document.getElementById("bnavWallet"); if(w) w.click(); }
  if(b.id==="sideLedger"){ var l=document.getElementById("pxLedgerBtn"); if(l) l.click(); else if(window.showView) window.showView("ledger"); }
  if(b.id==="sideSearch"){ var s=document.getElementById("gameSearch"); if(s){ s.scrollIntoView({behavior:"smooth",block:"center"}); setTimeout(function(){ s.focus(); },350); } }
});
var catBar=document.getElementById("catBar");
if(catBar) catBar.addEventListener("click",function(e){
  var c=e.target.closest?e.target.closest(".cat"):null;
  if(c) markSide(c.getAttribute("data-cat"));
});
syncHeaderH();
})();
