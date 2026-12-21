
/* ===== Provider-suite enhancement: lobby art/fav/recent, full-screen game
   chrome, bet quick controls, auto-bet/turbo, history, win FX, sound ===== */
(function(){
"use strict";
var PX=window.PX; if(!PX) return;
try{window.__pxMuted=localStorage.getItem("ng_sound")==="off";window.__bgmOff=localStorage.getItem("ng_music")==="off";}catch(e){}
window.__pxScale=function(base){return (1-PX.houseEdge())/base;}; /* bet-time snapshot via PX.houseEdge */
function $(id){return document.getElementById(id)}
function fmt(n){return PX.fmt(n)}
var ENG={
 crash:{name:"New Aviator",hue:348,rules:"Bet during the countdown, then cash out before the plane flies away. Two panels can run at once, each with its own auto cash-out and auto-bet. Crash point is committed by hash before takeoff (provably fair panel below)."},
 jetx:{name:"New Jet",hue:24,rules:"Launch the jet and cash out before it crashes. Set an auto cash-out multiplier and it exits for you at that point."},
 mines:{name:"New Mines",hue:190,rules:"25 tiles, hidden bombs. Every gem raises your multiplier — the next-tile value and cash-out value are shown live. Cash out any time before hitting a bomb."},
 dice:{name:"New Dice",hue:150,rules:"Slide the target: lower target = lower win chance but bigger payout. Roll under the target to win. Payout already includes the admin house edge."},
 slots:{name:"New JILI Super Ace",hue:45,rules:"5x4 ways-pay cards. Golden cards turn WILD after a win, combo multiplier climbs x1 x2 x3 x5, and 3+ scatter coins award free spins."},
 olympus:{name:"New JILI Super Elements",hue:265,rules:"Spin the sky-temple reels. Three of a kind pays big and can trigger a random orb multiplier on top. Any pair returns your stake."},
 roulette:{name:"New Roulette",hue:0,rules:"Pick Red, Green or Black, then spin. Red/Black pay 2x total return, Green (0) pays 14x. Return = stake back + profit."},
 baccarat:{name:"New Baccarat",hue:160,rules:"Bet Player, Banker or Tie — multipliers are shown on the buttons. Closest to 9 wins; a tie refunds Player/Banker bets."},
 andar:{name:"New JILI Andar Bahar",hue:200,rules:"A joker card is shown, then cards deal alternately to Andar and Bahar. First side to match the joker rank wins."},
 hilo:{name:"New Hi-Lo",hue:320,rules:"Guess whether the next card is higher or lower. Each correct guess multiplies your payout — cash out before a wrong guess."},
 teenpatti:{name:"New JILI Teen Patti",hue:120,rules:"You vs dealer, 3 cards each. Trio > pure sequence > sequence > colour > pair > high card. Win pays ~1.95x, tie refunds."},
 fishing:{name:"New JILI Fishing War",hue:195,rules:"Set your shot cost, then tap a fish to shoot. Bigger fish pay more but escape more often. Every shot is one bet."},
 wheel:{name:"New Big Wheel",hue:280,rules:"Spin the wheel and land on a multiplier segment. 1x returns your stake, 0x loses, up to 10x pays big."},
 sicbo:{name:"New Sic Bo",hue:15,rules:"Bet Small (total 4-10) or Big (11-17) on three dice. Pays 2x. Any triple is a house win."},
 plinko:{name:"New Plinko",hue:230,rules:"Drop the ball through the pegs. Edge buckets pay the most, centre buckets the least. Rows and risk change the paytable; admin edge is baked into bucket values."},
 scratch:{name:"New Scratch Card",hue:55,rules:"Buy a card and scratch the foil with your finger or mouse. Match 3 symbols to win that prize multiplier, or reveal all at once."}
};
var BET_INPUTS={crash:["betInput1","betInput2"],mines:["minesBet"],roulette:["rouletteBet"],dice:["diceBet"],slots:["slotsBet"],hilo:["hiloBet"],baccarat:["baccBet"],jetx:["jetxBet"],olympus:["olyBet"],andar:["andarBet"],fishing:["fishBet"],wheel:["wheelBet"],sicbo:["sicBet"],teenpatti:["tpBet"],plinko:["plinkoBet"],scratch:["scratchBet"]};
var PRIMARY={mines:"minesBtn",roulette:"rouletteBtn",dice:"diceBtn",slots:"slotsBtn",hilo:"hiloBtn",baccarat:"baccBtn",jetx:"jetxBtn",olympus:"olyBtn",andar:"andarBtn",wheel:"wheelBtn",sicbo:"sicBtn",teenpatti:"tpBtn",plinko:"plinkoBtn",scratch:"scratchBtn"};
var AUTO_OK={slots:1,olympus:1,dice:1,roulette:1,wheel:1,sicbo:1,baccarat:1,teenpatti:1,plinko:1};
var TURBO_OK={slots:1,olympus:1,dice:1,roulette:1,wheel:1};

/* ---------- sound + haptics ---------- */
var actx=null;
function tone(){ if(!window.__pxMuted&&PX.sfx)PX.sfx("ui","tap"); }
function buzz(ms){ try{ if(navigator.vibrate) navigator.vibrate(ms); }catch(e){} }
function winFx(big){ buzz(big?[40,40,80]:50); if(big) confetti(); }
function loseFx(){ buzz(70); }

/* ---------- lobby: quick bar, fav/recent rail ---------- */
var lobby=$("view-lobby"), promo=$("promoSlider");
var quick=document.createElement("div"); quick.className="px-quickbar";
quick.innerHTML=
 '<button type="button" id="pxLedgerBtn"><span data-en="Wallet Ledger" data-bn="ওয়ালেট লেজার">Wallet Ledger</span></button>'+
 '<button type="button" id="pxRpBtn"><span data-en="Responsible Play" data-bn="দায়িত্বশীল খেলা">Responsible Play</span></button>'+
 '<button type="button" id="pxSoundBtn">Sound ON</button>'+
 '<button type="button" id="pxMusicBtn">Music ON</button>';
var rp0=$("rpPanel"); if(rp0&&rp0.parentNode) rp0.parentNode.insertBefore(quick,rp0); else if(lobby) lobby.appendChild(quick);
$("pxLedgerBtn").addEventListener("click",function(){ if(window.showView)window.showView("ledger"); });
$("pxRpBtn").addEventListener("click",function(){ var o=$("rpPanel"); if(o)o.scrollIntoView({behavior:"smooth"}); });

var rail=document.createElement("section"); rail.className="px-rail"; rail.id="pxRail";
rail.innerHTML='<h3><span data-en="Favorites & Recent Games" data-bn="পছন্দের ও সাম্প্রতিক গেম">Favorites & Recent Games</span></h3><div class="px-rail-row" id="pxRailRow"><span class="px-rail-empty" data-en="Tap the star on a tile to add it to favorites; games you play appear here as recent." data-bn="টাইলের তারকা চাপলে পছন্দে যোগ হবে, খেলা গেম এখানে সাম্প্রতিক হিসেবে থাকবে।">Tap the star on a tile to add it to favorites; games you play appear here as recent.</span></div>';
var rp=$("rpPanel");
if(rp&&rp.parentNode) rp.parentNode.insertBefore(rail,rp.nextSibling);

var favs={}, recent=[];
function pxSaveFavRecent(){
  try{
    var all=Array.prototype.slice.call(document.querySelectorAll(".game-card[data-goto]"));
    localStorage.setItem("ng_fav_recent",JSON.stringify({
      fav:Object.keys(favs).map(function(k){return all.indexOf(favs[k]);}).filter(function(i){return i>-1;}),
      recent:recent.map(function(c){return all.indexOf(c);}).filter(function(i){return i>-1;})
    }));
  }catch(e){}
}
function pxRestoreFavRecent(){
  try{
    var d=JSON.parse(localStorage.getItem("ng_fav_recent")||"{}");
    var all=Array.prototype.slice.call(document.querySelectorAll(".game-card[data-goto]"));
    (d.fav||[]).forEach(function(i){
      var card=all[i]; if(!card)return;
      favs[cardKey(card)]=card;
      var star=card.querySelector(".px-fav");
      if(star){star.textContent="★";star.classList.add("on");}
    });
    recent=(d.recent||[]).map(function(i){return all[i];}).filter(Boolean).slice(0,12);
    if(Object.keys(favs).length||recent.length)renderRail();
  }catch(e){}
}
function cardKey(card){ var n=card.querySelector(".gc-name"); return (card.getAttribute("data-goto")||"")+"|"+(n?n.textContent.trim():""); }
function renderRail(){
  var row=$("pxRailRow"); if(!row) return;
  var items=[];
  Object.keys(favs).forEach(function(k){ items.push({card:favs[k],tag:"⭐"}); });
  recent.forEach(function(c){ if(!favs[cardKey(c)]) items.push({card:c,tag:"🕘"}); });
  if(!items.length){ row.innerHTML='<span class="px-rail-empty" data-en="Tap the star on a tile to add it to favorites; games you play appear here as recent." data-bn="টাইলের তারকা চাপলে পছন্দে যোগ হবে, খেলা গেম এখানে সাম্প্রতিক হিসেবে থাকবে।">Tap the star on a tile to add it to favorites; games you play appear here as recent.</span>'; return; }
  row.innerHTML="";
  items.slice(0,12).forEach(function(it){
    var b=document.createElement("button"); b.type="button"; b.className="bn";
    var n=it.card.querySelector(".gc-name");
    b.textContent=it.tag+" "+(n?n.textContent.trim():"Game");
    b.addEventListener("click",function(){ it.card.click(); });
    row.appendChild(b);
  });
}

/* ---------- decorate tiles ---------- */
function rtpText(){ var e=$("edgeRange"); return "RTP ~"+(e?(100-parseFloat(e.value)).toFixed(1):"95.0")+"%"; }
var cards=Array.prototype.slice.call(document.querySelectorAll(".game-card[data-goto]"));
cards.forEach(function(card,idx){
  var engine=card.getAttribute("data-goto");
  var meta=ENG[engine]||{name:engine,hue:220};
  card.setAttribute("data-engine",engine);
  var nameEl=card.querySelector(".gc-name");
  var hash=0, nm=nameEl?nameEl.textContent:"";
  for(var i=0;i<nm.length;i++) hash=(hash*31+nm.charCodeAt(i))%360;
  card.style.setProperty("--hue",String((meta.hue+hash)%360));
  var thumb=card.querySelector(".thumb");
  if(thumb){
    var badge=document.createElement("span"); badge.className="px-rtp"; badge.textContent=rtpText();
    thumb.appendChild(badge);
    var fav=document.createElement("span"); fav.className="px-fav"; fav.textContent="☆";
    fav.setAttribute("role","button"); fav.setAttribute("tabindex","0");
    fav.setAttribute("aria-label","Toggle favorite");
    function toggleFav(ev){
      ev.preventDefault(); ev.stopPropagation();
      var k=cardKey(card);
      if(favs[k]){ delete favs[k]; fav.textContent="☆"; fav.classList.remove("on"); }
      else{ favs[k]=card; fav.textContent="★"; fav.classList.add("on"); tone(1047,.12,"triangle"); }
      renderRail(); pxSaveFavRecent();
    }
    fav.addEventListener("click",toggleFav);
    fav.addEventListener("keydown",function(ev){ if(ev.key==="Enter"||ev.key===" "){ toggleFav(ev); } });
    thumb.appendChild(fav);
  }
  if(nameEl){
    var tag=document.createElement("span"); tag.className="px-eng";
    var CATS={slots:"Slots",olympus:"Slots",fishing:"Fishing",teenpatti:"Cards",andar:"Cards",crash:"Crash",jetx:"Crash",mines:"Originals",dice:"Originals",hilo:"Originals",plinko:"Originals",scratch:"Originals",roulette:"Live Table",baccarat:"Live Table",wheel:"Live Table",sicbo:"Live Table"};
    tag.textContent=CATS[engine]||"Games";
    nameEl.parentNode.insertBefore(tag,nameEl.nextSibling);
  }
});
var edgeEl=$("edgeRange");
if(edgeEl) edgeEl.addEventListener("input",function(){
  document.querySelectorAll(".px-rtp").forEach(function(b){ b.textContent=rtpText(); });
});

/* favorites / recent category chips */
var pxFilter=null;
var catBar=$("catBar");
if(catBar){
  [["fav","⭐ পছন্দের"],["recent","🕘 সাম্প্রতিক"]].forEach(function(pair){
    var b=document.createElement("button"); b.className="cat bn"; b.setAttribute("data-cat",pair[0]); b.textContent=pair[1];
    catBar.appendChild(b);
  });
}
function applyPxFilter(){
  if(!pxFilter) return;
  var q=($("gameSearch")?$("gameSearch").value:"").toLowerCase().trim();
  var visible=0;
  document.querySelectorAll("#lobbyGrid .game-card, #hotGrid .game-card").forEach(function(card){
    var inSet=pxFilter==="fav"?!!favs[cardKey(card)]:recent.indexOf(card)>-1;
    var name=((card.getAttribute("data-name")||"")+" "+(card.textContent||"")).toLowerCase();
    var show=inSet&&(!q||name.indexOf(q)>-1);
    card.style.display=show?"":"none"; if(show)visible++;
  });
  var ng=$("noGamesMsg"); if(ng) ng.style.display=visible?"none":"block";
  var lbl=$("gameCountLabel"); if(lbl) lbl.textContent=visible+" games";
}
document.querySelectorAll("#catBar .cat").forEach(function(c){
  c.addEventListener("click",function(){
    var cat=c.getAttribute("data-cat");
    if(cat==="fav"||cat==="recent"){ pxFilter=cat; applyPxFilter(); }
    else pxFilter=null;
  });
});
var searchEl=$("gameSearch");
if(searchEl) searchEl.addEventListener("input",function(){ if(pxFilter) applyPxFilter(); });

/* ---------- game views: head tools, history, notes ---------- */
/* ONE menu popup ever: singleton, hidden by default, inline critical style
   so it can never render as grey repeated rows even if CSS is stale. */
var pxMenuPop=null, pxMenuEngine=null, pxMenuBtn=null;
function pxEnsureMenuPop(){
  document.querySelectorAll(".px-menu-pop").forEach(function(x){ if(x!==pxMenuPop) x.remove(); });
  if(pxMenuPop && document.body.contains(pxMenuPop)) return pxMenuPop;
  if(!document.getElementById("pxMenuPopStyle")){
    var st=document.createElement("style"); st.id="pxMenuPopStyle";
    st.textContent=".px-menu-pop{position:fixed!important;z-index:150!important;width:224px;max-width:calc(100vw - 16px);background:linear-gradient(180deg,rgba(10,32,84,.98),rgba(3,10,32,.98));border:1px solid rgba(255,211,77,.45);border-radius:6px;padding:0;overflow:hidden;box-shadow:0 18px 40px rgba(0,0,0,.65)}"
    +".px-menu-pop .px-menu-row{display:flex!important;align-items:center;gap:10px;width:100%!important;min-height:52px;padding:10px 14px;background:transparent!important;border:0!important;color:#eef3ff;font-size:15px;font-weight:700;cursor:pointer;text-align:left;box-sizing:border-box}"
    +".px-menu-pop .px-menu-row+.px-menu-row{border-top:1px solid rgba(255,255,255,.08)!important}"
    +".px-menu-pop .px-menu-ic{width:26px;text-align:center;font-size:19px;flex:none}"
    +".px-menu-pop .px-menu-lb{flex:1;min-width:0}"
    +".px-menu-pop .px-menu-state{flex:none;font-size:12px;font-weight:800;color:#7dffb8}"
    +".px-menu-pop .px-menu-state.off{color:#ffa3ad}";
    document.head.appendChild(st);
  }
  pxMenuPop=document.createElement("div");
  pxMenuPop.className="px-menu-pop"; pxMenuPop.id="pxMenuPop"; pxMenuPop.setAttribute("role","menu");
  pxMenuPop.style.display="none";
  pxMenuPop.innerHTML=
   '<button type="button" class="px-menu-row px-menu-sound"><span class="px-menu-ic">🔊</span><span class="px-menu-lb">Sound</span><span class="px-menu-state">ON</span></button>'+
   '<button type="button" class="px-menu-row px-menu-music"><span class="px-menu-ic">🎵</span><span class="px-menu-lb">Music</span><span class="px-menu-state">ON</span></button>'+
   '<button type="button" class="px-menu-row px-menu-full"><span class="px-menu-ic">⛶</span><span class="px-menu-lb">Fullscreen</span><span class="px-menu-state">›</span></button>'+
   '<button type="button" class="px-menu-row px-menu-info"><span class="px-menu-ic">ⓘ</span><span class="px-menu-lb">How to play</span><span class="px-menu-state">›</span></button>';
  document.body.appendChild(pxMenuPop);
  pxMenuPop.addEventListener("click",function(ev){ev.stopPropagation();});
  pxMenuPop.querySelector(".px-menu-music").addEventListener("click",function(){toggleMusic();syncMenuRows();});
  pxMenuPop.querySelector(".px-menu-sound").addEventListener("click",function(){toggleSound();syncMenuRows();});
  pxMenuPop.querySelector(".px-menu-full").addEventListener("click",function(){
    pxCloseMenuPop();
    try{
      if(document.fullscreenElement) document.exitFullscreen();
      else if(document.documentElement.requestFullscreen) document.documentElement.requestFullscreen();
    }catch(e){}
  });
  pxMenuPop.querySelector(".px-menu-info").addEventListener("click",function(){ pxCloseMenuPop(); openInfo(pxMenuEngine); });
  document.addEventListener("click",pxCloseMenuPop);
  window.addEventListener("resize",pxCloseMenuPop);
  window.addEventListener("popstate",pxCloseMenuPop);
  new MutationObserver(function(){pxCloseMenuPop();}).observe(document.body,{attributes:true,subtree:false,attributeFilter:["class"]});
  return pxMenuPop;
}
function pxCloseMenuPop(){
  if(pxMenuPop){pxMenuPop.classList.remove("open");pxMenuPop.style.display="none";}
  if(pxMenuBtn)pxMenuBtn.setAttribute("aria-expanded","false");
  document.querySelectorAll(".px-head-tools.open").forEach(function(x){x.classList.remove("open")});
}

var origHead={};
Object.keys(ENG).concat(["ledger"]).forEach(function(engine){
  var view=$("view-"+engine); if(!view) return;
  var head=view.querySelector(".game-head"); if(!head) return;
  var h1=head.querySelector("h1"), p=head.querySelector("p");
  origHead[engine]={h1:h1?h1.textContent:"",p:p?p.textContent:""};
  var meta=ENG[engine];
  if(meta) view.style.setProperty("--hue",String(meta.hue));
  var tools=document.createElement("div"); tools.className="px-head-tools";
  tools.innerHTML='<button type="button" class="px-tool px-menu" aria-label="Menu" aria-haspopup="true" aria-expanded="false">☰</button><span class="px-bal mono"><small>BALANCE</small><span class="px-bal-val">৳1,000.00</span></span>';
  head.appendChild(tools);
  var menuBtn=tools.querySelector(".px-menu");
  menuBtn.addEventListener("click",function(ev){
    ev.stopPropagation();ev.preventDefault();
    var pop=pxEnsureMenuPop(); syncMenuRows();
    var was=pop.classList.contains("open") && pxMenuBtn===menuBtn;
    pxCloseMenuPop();
    if(was) return;
    pxMenuEngine=engine; pxMenuBtn=menuBtn;
    var r=menuBtn.getBoundingClientRect();
    pop.style.top=Math.round(r.bottom+6)+"px";
    pop.style.right=Math.max(8,Math.round(window.innerWidth-r.right))+"px";
    pop.style.left="auto";
    pop.style.display="block";
    pop.classList.add("open");tools.classList.add("open");
    menuBtn.setAttribute("aria-expanded","true");
  });
  var hist=document.createElement("div"); hist.className="px-history"; hist.id="pxHist-"+engine;
  hist.innerHTML='';
  head.parentNode.insertBefore(hist,head.nextSibling);
  if(engine!=="crash"&&engine!=="ledger"){
    var note=document.createElement("p"); note.className="px-note bn";
    note.textContent="";
    hist.parentNode.insertBefore(note,hist.nextSibling);
  }
});
function syncMenuRows(){
  var bn=(document.documentElement.lang||"").indexOf("bn")===0;
  document.querySelectorAll(".px-menu-sound").forEach(function(r){
    r.querySelector(".px-menu-ic").textContent=window.__pxMuted?"🔇":"🔊";
    r.querySelector(".px-menu-lb").textContent=bn?"সাউন্ড":"Sound";
    var st=r.querySelector(".px-menu-state"); st.textContent=window.__pxMuted?"OFF":"ON"; st.classList.toggle("off",!!window.__pxMuted);
  });
  document.querySelectorAll(".px-menu-music").forEach(function(r){
    r.querySelector(".px-menu-ic").textContent="🎵";
    r.querySelector(".px-menu-lb").textContent=bn?"মিউজিক":"Music";
    var st=r.querySelector(".px-menu-state"); st.textContent=window.__bgmOff?"OFF":"ON"; st.classList.toggle("off",!!window.__bgmOff);
    r.style.opacity=window.__bgmOff?"0.55":"1";
  });
  document.querySelectorAll(".px-menu-full .px-menu-lb").forEach(function(el){el.textContent=bn?"ফুল স্ক্রিন":"Fullscreen";});
  document.querySelectorAll(".px-menu-info .px-menu-lb").forEach(function(el){el.textContent=bn?"কীভাবে খেলবেন":"How to play";});
}
function toggleSound(){
  window.__pxMuted=!window.__pxMuted;try{localStorage.setItem("ng_sound",window.__pxMuted?"off":"on");}catch(e){}
  document.querySelectorAll(".px-sound").forEach(function(b){ b.textContent=window.__pxMuted?"🔇":"🔊"; });
  var sb=$("pxSoundBtn"); if(sb) sb.textContent=window.__pxMuted?"🔇 Sound OFF":"🔊 Sound ON";
  if(window.__pxMuted&&window.__sfxStopLoops)window.__sfxStopLoops();
  if(!window.__pxMuted) tone(880,.12,"triangle");
  PX.toast(window.__pxMuted?"🔇 Sound muted":"🔊 Sound on");
}
$("pxSoundBtn").addEventListener("click",toggleSound);
function toggleMusic(){
  window.__bgmOff=!window.__bgmOff;try{localStorage.setItem("ng_music",window.__bgmOff?"off":"on");}catch(e){}
  document.querySelectorAll(".px-music").forEach(function(b){ b.style.opacity=window.__bgmOff?"0.35":"1"; b.style.filter=window.__bgmOff?"grayscale(1)":""; });
  var mb=$("pxMusicBtn"); if(mb) mb.textContent=window.__bgmOff?"🎵 Music OFF":"🎵 Music ON";
  if(window.__bgmRefresh)window.__bgmRefresh();
  PX.toast(window.__bgmOff?"🎵 Background music off":"🎵 Background music on");
}
var pxMusicBtnEl=$("pxMusicBtn"); if(pxMusicBtnEl)pxMusicBtnEl.addEventListener("click",toggleMusic);
(function(){pxEnsureMenuPop();pxCloseMenuPop();var sb=$("pxSoundBtn");if(sb)sb.textContent=window.__pxMuted?"🔇 Sound OFF":"🔊 Sound ON";var mb=$("pxMusicBtn");if(mb)mb.textContent=window.__bgmOff?"🎵 Music OFF":"🎵 Music ON";syncMenuRows();})();

/* info modal */
var modal=document.createElement("div"); modal.className="px-modal"; modal.id="pxModal";
modal.innerHTML='<div class="px-modal-card"><h3 id="pxModalTitle"></h3><p id="pxModalBody"></p>'+
 '<p style="color:#ffd97a;font-weight:700">🎮 Balance দিয়ে খেলুন। Deposit ও Withdraw এজেন্টের মাধ্যমে। </p>'+
 '<button type="button" class="btn btn-green" id="pxModalClose" style="width:100%;min-height:48px">Got it — play</button></div>';
document.body.appendChild(modal);
function openInfo(engine){
  var meta=ENG[engine];
  $("pxModalTitle").textContent=meta?meta.name:"Wallet Ledger";
  $("pxModalBody").textContent=meta?meta.rules:"Every bet (DEBIT) and payout (CREDIT) with its transaction UUID, balance after, and the debit it references.";
  modal.classList.add("open");
}
$("pxModalClose").addEventListener("click",function(){ modal.classList.remove("open"); });
modal.addEventListener("click",function(e){ if(e.target===modal) modal.classList.remove("open"); });

/* win pop + confetti */
var winpop=document.createElement("div"); winpop.className="px-winpop";
winpop.innerHTML='<div class="px-winpop-in"><span>🎉 BIG WIN</span><b id="pxWinAmt">+৳0</b><span id="pxWinSub"></span></div>';
document.body.appendChild(winpop);
var winTimer=null;
function showWin(profit,returned,stake){
  $("pxWinAmt").textContent="+"+fmt(profit)+" profit";
  $("pxWinSub").textContent="🏆 Winning "+fmt(returned);
  winpop.classList.add("show");
  clearTimeout(winTimer);
  winTimer=setTimeout(function(){ winpop.classList.remove("show"); },1900);
}
function confetti(){
  var colors=["#2bf598","#ffd900","#ff3b5c","#2fd3f2","#8b6cff"];
  for(var i=0;i<42;i++){
    var d=document.createElement("div"); d.className="px-confetti";
    d.style.left=(Math.random()*100)+"vw";
    d.style.background=colors[i%colors.length];
    d.style.animationDuration=(1.4+Math.random()*1.4)+"s";
    d.style.transform="rotate("+(Math.random()*360)+"deg)";
    document.body.appendChild(d);
    (function(el){ setTimeout(function(){ el.remove(); },3200); })(d);
  }
}

/* ---------- history + feedback from wallet transactions ---------- */
var debitByUuid={}, lastDebit={};
function addChip(engine,cls,text){
  var hist=$("pxHist-"+engine); if(!hist) return;
  var empty=hist.querySelector(".px-chip:not(.win):not(.lose):not(.back)");
  if(empty&&empty.textContent==="No rounds yet") empty.remove();
  var chip=document.createElement("span");
  var style=(engine==="crash"||engine==="jetx")?"hist-bar":(["slots","baccarat","teenpatti","andar","hilo"].indexOf(engine)>-1?"hist-row":"hist-chip");
  chip.className="px-chip "+cls+" "+style; chip.textContent=text;
  var lbl=hist.querySelector(".lbl");
  hist.insertBefore(chip,lbl?lbl.nextSibling:hist.firstChild);
  var chips=hist.querySelectorAll(".px-chip");
  for(var i=30;i<chips.length;i++) chips[i].remove();
}
var prevOnTx=window.__onWalletTx;
window.__onWalletTx=function(e){
  if(prevOnTx) prevOnTx(e);
  if(e.type==="DEBIT"&&e.amount<0){ debitByUuid[e.uuid]=Math.abs(e.amount); lastDebit[e.game]=Math.abs(e.amount); }
  if(e.type==="CREDIT"&&e.amount>0){
    var stake=(e.ref&&debitByUuid[e.ref])||lastDebit[e.game]||0;
    var profit=e.amount-stake;
    if(profit>0.004){
      addChip(e.game,"win","WIN +"+fmt(profit));
      var big=stake>0&&e.amount>=stake*2;
      winFx(big);
      if(big) showWin(profit,e.amount,stake);
    }else{
      addChip(e.game,"back","STAKE BACK "+fmt(e.amount));
      tone(660,.12,"triangle");
    }
  }
};
/* losses: result banners + crash stage */
var bannerGame={minesBanner:"mines",rouletteBanner:"roulette",diceBanner:"dice",slotsBanner:"slots",hiloBanner:"hilo",baccBanner:"baccarat",jetxBanner:"jetx",olyBanner:"olympus",andarBanner:"andar",fishBanner:"fishing",wheelBanner:"wheel",sicBanner:"sicbo",tpBanner:"teenpatti",plinkoBanner:"plinko",scratchBanner:"scratch"};
Object.keys(bannerGame).forEach(function(id){
  var el=$(id); if(!el) return;
  var lastText="";
  new MutationObserver(function(){
    var txt=el.textContent||"";
    if(el.classList.contains("lose")&&txt&&txt!==lastText){
      lastText=txt;
      var g=bannerGame[id];
      addChip(g,"lose","LOST −"+fmt(lastDebit[g]||0));
      loseFx();
    }
    if(!el.classList.contains("lose")) lastText="";
  }).observe(el,{attributes:true,attributeFilter:["class"],childList:true,subtree:true});
});
var stageSub=$("stageSub");
if(stageSub){
  var lastCrash="";
  new MutationObserver(function(){
    var txt=stageSub.textContent||"";
    if(stageSub.classList.contains("lose")&&txt.indexOf("YOU LOST")>-1&&txt!==lastCrash){
      lastCrash=txt;
      addChip("crash","lose","LOST −"+fmt(lastDebit.crash||0));
      loseFx();
    }
  }).observe(stageSub,{attributes:true,attributeFilter:["class"],childList:true,subtree:true});
}
/* crash live-bets players label */
document.querySelectorAll("#view-crash .card-h h2").forEach(function(h){
  if(h.textContent.indexOf("LIVE BETS")>-1&&h.textContent.indexOf("PLAYERS")<0)
    h.innerHTML=h.innerHTML+' <span style="font-size:11px;color:#ffd97a">(PLAYERS)</span>';
});

/* ---------- bet quick controls 1/2, 2x, MIN, MAX ---------- */
Object.keys(BET_INPUTS).forEach(function(engine){
  BET_INPUTS[engine].forEach(function(inputId){
    var input=$(inputId); if(!input) return;
    var row=document.createElement("div"); row.className="px-betquick";
    [["−","minus"],["+","plus"],["½","half"],["2×","double"],["MIN","min"],["MAX","max"]].forEach(function(pair){
      var b=document.createElement("button"); b.type="button"; b.textContent=pair[0];
      b.setAttribute("aria-label","Bet "+pair[1]);
      b.addEventListener("click",function(){
        var cfg=window.__gameConfig&&window.__gameConfig[engine];
        var min=Math.max(window.__ngMinBet||10,(cfg&&parseFloat(cfg.min))||0), max=20000;
        var v=parseFloat(input.value)||min;
        if(pair[1]==="minus") v=Math.max(min,v-10);
        if(pair[1]==="plus") v=Math.min(max,v+10);
        if(pair[1]==="half") v=Math.max(min,Math.floor(v/2*100)/100);
        if(pair[1]==="double") v=Math.min(max,v*2);
        if(pair[1]==="min") v=min;
        if(pair[1]==="max") v=Math.min(max,Math.max(min,Math.floor(PX.getBalance())));
        input.value=v;
        input.dispatchEvent(new Event("input",{bubbles:true}));
        tone(587,.08,"triangle");
      });
      row.appendChild(b);
    });
    var anchor=input.closest(".input-row")||input;
    var chipRow=anchor.parentNode?anchor.parentNode.querySelector(".chip-row"):null;
    if(chipRow&&chipRow.parentNode===anchor.parentNode) chipRow.parentNode.insertBefore(row,chipRow.nextSibling);
    else if(anchor.parentNode) anchor.parentNode.insertBefore(row,anchor.nextSibling);
  });
});

/* ---------- auto-bet + turbo ---------- */
var autoState={};
Object.keys(AUTO_OK).forEach(function(engine){
  var btn=$(PRIMARY[engine]); if(!btn||!btn.parentNode) return;
  var row=document.createElement("div"); row.className="px-autorow";
  var sel=document.createElement("select"); sel.setAttribute("aria-label","Auto bet rounds");
  [10,25,50,100].forEach(function(n){ var o=document.createElement("option"); o.value=n; o.textContent=n+" rounds"; sel.appendChild(o); });
  var autoBtn=document.createElement("button"); autoBtn.type="button"; autoBtn.textContent="▶ AUTO-BET";
  row.appendChild(sel); row.appendChild(autoBtn);
  if(TURBO_OK[engine]){
    var turboBtn=document.createElement("button"); turboBtn.type="button"; turboBtn.textContent="⚡ TURBO";
    turboBtn.addEventListener("click",function(){
      window.__pxTurbo=!window.__pxTurbo;
      document.body.classList.toggle("px-turbo",!!window.__pxTurbo);
      document.querySelectorAll(".px-turbo-btn").forEach(function(b){ b.classList.toggle("on",!!window.__pxTurbo); });
      PX.toast(window.__pxTurbo?"⚡ Turbo ON — faster spins":"Turbo OFF");
    });
    turboBtn.className="px-turbo-btn";
    row.appendChild(turboBtn);
  }
  btn.parentNode.insertBefore(row,btn.nextSibling);
  autoState[engine]={left:0,timer:null,btn:autoBtn};
  function stopAuto(msg){
    var st=autoState[engine];
    st.left=0; if(st.timer)clearInterval(st.timer); st.timer=null;
    autoBtn.textContent="▶ AUTO-BET"; autoBtn.classList.remove("on");
    if(msg) PX.toast(msg);
  }
  autoBtn.addEventListener("click",function(){
    var st=autoState[engine];
    if(st.timer){ stopAuto("Auto-bet stopped"); return; }
    st.left=parseInt(sel.value,10)||10;
    autoBtn.classList.add("on");
    autoBtn.textContent="⏸ AUTO ("+st.left+" left)";
    st.timer=setInterval(function(){
      var view=$("view-"+engine);
      if(!view||!view.classList.contains("active")){ stopAuto(); return; }
      if(btn.disabled) return;
      var input=$(BET_INPUTS[engine][0]);
      var amt=input?parseFloat(input.value):0;
      if(!amt||amt>PX.getBalance()){ stopAuto("Auto-bet stopped — not enough balance"); return; }
      btn.click();
      st.left--;
      if(st.left<=0){ stopAuto("Auto-bet finished"); }
      else autoBtn.textContent="⏸ AUTO ("+st.left+" left)";
    },750);
  });
});

/* dice slider win-zone gradient */
var diceTarget=$("diceTarget");
function paintDice(){
  if(!diceTarget) return;
  var min=parseFloat(diceTarget.min||0),max=parseFloat(diceTarget.max||100),v=parseFloat(diceTarget.value);
  var pct=((v-min)/(max-min)*100).toFixed(1);
  diceTarget.style.background="linear-gradient(90deg,#12c978 0 "+pct+"%,#e4053c "+pct+"% 100%)";
  diceTarget.style.borderRadius="999px"; diceTarget.style.height="14px"; diceTarget.style.webkitAppearance="none"; diceTarget.style.appearance="none";
}
if(diceTarget){ diceTarget.addEventListener("input",paintDice); paintDice(); }

/* mines next-multiplier readout */
var minesBtn=$("minesBtn");
if(minesBtn&&minesBtn.parentNode){
  var mline=document.createElement("p"); mline.className="px-note mono"; mline.id="pxMinesLine";
  mline.textContent="Next tile multiplier appears here during a game.";
  minesBtn.parentNode.insertBefore(mline,minesBtn.nextSibling);
  setInterval(function(){
    var view=$("view-mines"); if(!view||!view.classList.contains("active")) return;
    var bet=parseFloat(($("minesBet")||{}).value)||0;
    var next=parseFloat((($("minesNext")||{}).textContent||"").replace(/[^0-9.]/g,""))||0;
    var cash=(($("minesCash")||{}).textContent||"৳0.00");
    if(bet>0&&next>0) mline.textContent="Next gem → "+fmt(next)+" ("+(next/bet).toFixed(2)+"×) • Cash out now → "+cash;
  },600);
}

/* ---------- alias titles + recent ---------- */
cards.forEach(function(card){
  card.addEventListener("click",function(){
    tone(520,.09,"triangle"); buzz(12);
    var engine=card.getAttribute("data-goto");
    var nameEl=card.querySelector(".gc-name");
    var title=nameEl?nameEl.textContent.trim():"";
    recent=recent.filter(function(c){ return c!==card; });
    recent.unshift(card); if(recent.length>12)recent.pop();
    renderRail(); pxSaveFavRecent();
    setTimeout(function(){
      var view=$("view-"+engine); if(!view) return;
      var head=view.querySelector(".game-head"); if(!head) return;
      var h1=head.querySelector("h1"), p=head.querySelector("p");
      var meta=ENG[engine];
      if(h1&&title) h1.textContent=title;
      if(p&&title) p.textContent=title;
      if(meta) view.style.setProperty("--hue",String((meta.hue+title.length*13)%360));
      document.title=title+" — New JILI Games";
    },40);
  });
});
pxRestoreFavRecent();
document.querySelectorAll("[data-goto]:not(.game-card)").forEach(function(el){
  el.addEventListener("click",function(){
    var engine=el.getAttribute("data-goto");
    if(engine==="lobby") document.title="New JILI Games";
  });
});

/* ---------- full-screen mode sync + balance mirrors ---------- */
function syncMode(){
  var active=document.querySelector(".view.active");
  var id=active?active.id.replace("view-",""):"lobby";
  document.body.classList.toggle("px-in-game",["lobby","deposit","withdraw","profile","agent","admin"].indexOf(id)<0);
  var bal=$("balanceEl")?$("balanceEl").textContent:"";
  document.querySelectorAll(".px-bal-val").forEach(function(el){ if(el.textContent!==bal)el.textContent=bal; });
}
document.querySelectorAll(".view").forEach(function(v){
  new MutationObserver(syncMode).observe(v,{attributes:true,attributeFilter:["class"]});
});
setInterval(syncMode,2000);
syncMode();

/* ---------- owner panel: long-term RTP explanation ---------- */
var owner=$("ownerPanel");
if(owner){
  var note=document.createElement("div"); note.className="px-owner-note bn";
  note.innerHTML="<b>মার্জিন কীভাবে কাজ করে:</b> House edge % হলো <b>দীর্ঘমেয়াদি RTP</b> — যেমন edge 5% মানে হাজারো বেটে মোট ওয়েজারের প্রায় 95% প্লেয়ারদের কাছে ফেরত যায়, 5% হাউস রাখে। <b>প্রতি রাউন্ডে লাভ গ্যারান্টি নয়</b> — কোনো রাউন্ডে প্লেয়ার বড় জিততেই পারে, আবার কোনো রাউন্ডে হাউস বেশি রাখে। Edge, max cap, per-game min/max ও enable/disable নিচে থেকে লাইভ বদলানো যায়, সব গেমের গণিতে সঙ্গে সঙ্গে প্রয়োগ হয়।<br><span style='color:#cbbd8a'>House edge = long-term RTP, not a per-round guarantee. Volume is what makes the margin real — run the simulation below to see it.</span>";
  var head=owner.querySelector(".owner-head");
  if(head&&head.nextSibling) owner.insertBefore(note,head.nextSibling);
  else owner.appendChild(note);
}

/* live bet-option labels follow the admin edge */
function pxLabels(){
  var sc=window.__pxScale;
  function set(id,txt){ var el=$(id); if(el) el.textContent=txt; }
  set("roptRed","🔴 RED PAYS "+(2*sc(0.9333)).toFixed(2)+"×");
  set("roptGreen","🟢 GREEN PAYS "+(14*sc(0.9333)).toFixed(2)+"×");
  set("roptBlack","⚫ BLACK PAYS "+(2*sc(0.9333)).toFixed(2)+"×");
  set("baccPickPlayer","PLAYER "+(2*sc(0.989)).toFixed(2)+"×");
  set("baccPickBanker","BANKER "+(1.95*sc(0.989)).toFixed(2)+"×");
  set("baccPickTie","TIE "+(8*sc(0.989)).toFixed(2)+"×");
  set("andarPickA","ANDAR "+(1.9*sc(0.98)).toFixed(2)+"×");
  set("andarPickB","BAHAR "+(2*sc(0.98)).toFixed(2)+"×");
  set("sicSmall","SMALL 4–10 "+(2*sc(0.9815)).toFixed(2)+"×");
  set("sicBig","BIG 11–17 "+(2*sc(0.9815)).toFixed(2)+"×");
  function pay(id,base,items){
    var el=$(id); if(!el) return;
    el.innerHTML="<b>Paytable:</b> "+items.map(function(it){
      return it[0]+" → <b>"+(it[1]*sc(base)).toFixed(1)+"×</b>";
    }).join(" · ");
  }
  pay("slotsPay",0.725,[["7 7 7",40],["★★★",20],["◆◆◆",12],["♥♥♥",8],["♣♣♣",5],["●●●",3],["Any pair",1]]);
  pay("scratchPay",1.51,[["💎",20],["7️⃣",15],["🔔",8],["⭐",5],["🍒",3],["🍋",2]]);
  document.querySelectorAll(".fish").forEach(function(f){
    var mult=parseFloat(f.getAttribute("data-mult")),ch=parseFloat(f.getAttribute("data-chance"));
    var name=f.getAttribute("data-fishname");
    if(!name){ name=f.textContent.replace(/[0-9.]+×/g,"").trim(); f.setAttribute("data-fishname",name); }
    f.textContent=name+" "+(mult*sc(ch*mult)).toFixed(2)+"×";
  });
  var mw=$("moneyWheelSvg");
  if(mw){
    var vals=[0,1,2,1,3,1,2,1,5,1,2,1,10,1,2,1];
    mw.querySelectorAll("text").forEach(function(t,i){
      if(i<vals.length) t.textContent=(vals[i]*sc(2.125)).toFixed(1)+"×";
    });
  }

  var rw=$("wheelSvg"); if(rw){ var rt=rw.querySelectorAll("text"); if(rt.length) rt[rt.length-1].textContent="GREEN PAYS "+(14*sc(0.9333)).toFixed(2)+"×"; }
  var olyPay=$("olyPay");
  if(olyPay) olyPay.textContent="Paytable: ⚡⚡⚡ "+(50*sc(1.669)).toFixed(1)+"× • 👑👑👑 "+(25*sc(1.669)).toFixed(1)+"× • 💎💎💎 "+(15*sc(1.669)).toFixed(1)+"× • 🏆🏆🏆 "+(10*sc(1.669)).toFixed(1)+"× • ⌛⌛⌛ "+(6*sc(1.669)).toFixed(1)+"× • Pair = "+sc(1.669).toFixed(2)+"× • Win-এ 2×–5× orb chance";
  var wheelSeg=$("wheelSeg");
  if(wheelSeg) wheelSeg.textContent="Segments: "+[0,1,2,3,5,10].map(function(v){return (v*sc(2.125)).toFixed(2)+"×";}).join(", ")+" — 0 segment-এ থামলে bet হারবে।";
  var tpFoot=$("tpFoot");
  if(tpFoot) tpFoot.textContent="জিতলে "+(1.95*sc(0.977)).toFixed(2)+"× ফেরত (stake + profit), tie হলে scaled bet ফেরত।";
  var tp=document.querySelector("#view-teenpatti .game-head p");
  if(tp) tp.textContent="আপনার 3 card vs Dealer — Trio > Pure Seq > Seq > Color > Pair > High • Win pays "+(1.95*sc(0.977)).toFixed(2)+"×";
  var oly=document.querySelector("#view-olympus .game-head p");
  if(oly) oly.textContent="Temple slot — 3 মিললেই বড় জয় (⚡ "+(50*sc(1.669)).toFixed(1)+"× পর্যন্ত), জয়ে random multiplier orb!";
}
pxLabels();
if(edgeEl) edgeEl.addEventListener("input",pxLabels);
renderRail();
})();

/* short bet-panel labels: no wrap, clean columns */
(function(){function shortLabels(){document.querySelectorAll('.betpanel label,.controls label').forEach(function(l){
  var t=l.textContent.trim();
  if(/^BET AMOUNT/i.test(t))l.textContent='Amount (\u09f3)';
  else if(/^AUTO CASH OUT/i.test(t))l.textContent='Auto cash-out';
});document.querySelectorAll('.betpanel .switch-row span,.controls .switch-row span').forEach(function(sp){
  if(/^Auto-bet every round$/i.test(sp.textContent.trim()))sp.textContent='Auto-bet';
});}shortLabels();var _slN=0,_sl=setInterval(function(){shortLabels();if(++_slN>=6)clearInterval(_sl);},1500);})();
