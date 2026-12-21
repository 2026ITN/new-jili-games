
/* ===== Original-provider rework layer (original artwork/names only) =====
   Crash and the plane game are untouched. Every other engine gets the
   provider-style flow: tile badge + heart, bottom sheet (Play),
   loading screen with feature slides, bet-amount popup, history strips and
   win display showing stake back + profit separately. 
   all payouts scale with the admin house edge (fixed RTP for everyone). */
(function(){
"use strict";
var PX=window.PX; if(!PX) return;
function $(id){return document.getElementById(id)}
function fmt(n){return PX.fmt(n)}
function scale(base){return window.__pxScale?window.__pxScale(base):(1-PX.houseEdge())/base}
function settleGame(amt,pay,game){ if(PX.settleBet.length>=4) PX.settleBet(amt,pay,true,game); else PX.settleBet(amt,pay,true); }
function cloneBtn(id){var b=$(id);if(!b)return null;var c=b.cloneNode(true);b.parentNode.replaceChild(c,b);return c}
function winText(pay,amt){return fmt(pay)+" returned"}
/* vibe2 table/card visual layer (vibe2.css) — style only, no game logic */
(function vibe2Load(){
  if(document.getElementById("vibe2Css")) return;
  var l=document.createElement("link");
  l.id="vibe2Css"; l.rel="stylesheet"; l.href="vibe2.css?v=20261221cg";
  document.head.appendChild(l);
  document.body.classList.add("vibe2");
})();
function retText(pay,amt){return pay>amt?winText(pay,amt):(pay>0?fmt(pay)+" returned (net −"+fmt(amt-pay)+")":"lost "+fmt(amt))}
var JILI={slots:1,fishing:1,teenpatti:1,andar:1,olympus:1};
function prefix(engine){return JILI[engine]?"New JILI":"New"}
function provider(engine){return prefix(engine)}
function suitSym(suit){return NGSYM(1,{"\u2660":4,"\u2665":5,"\u2666":6,"\u2663":7}[suit]||4)}
var TITLES={crash:"New Aviator",jetx:"New Jet",mines:"New Mines",roulette:"New Roulette",dice:"New Dice",slots:"New JILI Super Ace",hilo:"New Hi-Lo",baccarat:"New Baccarat",olympus:"New JILI Super Elements",andar:"New JILI Andar Bahar",fishing:"New JILI Fishing War",wheel:"New Big Wheel",sicbo:"New Sic Bo",teenpatti:"New JILI Teen Patti",plinko:"New Plinko",scratch:"New Scratch Card"};
var FEATURES={
 slots:[["🃏","Golden cards on the middle reels turn into WILD after a win"],["✖️","Combo multipliers grow ×1 → ×2 → ×3 → ×5 on consecutive wins"],["🪙","3+ coin scatters win 10 free spins with ×2 ×4 ×6 ×10 combos"]],
 olympus:[["⚡","Symbols pay anywhere — 8 or more of a kind wins"],["🔮","Multiplier orbs can land on any winning tumble"],["👑","4+ crowns win 15 free spins with a growing global multiplier"]],
 fishing:[["🎣","Tap a fish to shoot — bigger fish pay more, escape more"],["💥","Coin bursts show every catch and its payout"],["🎯","Your shot cost is your bet — change it any time"]],
 baccarat:[["🃏","Player, Banker or Tie — closest to 9 wins"],["🔴","The bead road tracks every hand at the table"],["💎","Natural 8 or 9 ends the hand instantly"]],
 roulette:[["🎡","European wheel — 37 pockets, one green zero"],["🔴","Red/Black, Odd/Even, Dozens or a straight number"],["💎","Straight number pays 36× total return"]],
 jetx:[["🚀","Launch the rocket and cash out before it crashes"],["🎯","Set auto cash-out and it exits for you"],["📈","History shows the last crash points"]],
 teenpatti:[["🃏","Boot, see your cards, chaal to raise, then show"],["👑","Trio beats pure sequence beats sequence"],["🤝","Beat the dealer to win ~1.95×"]],
 andar:[["🂡","Match the joker rank — Andar or Bahar first?"],["🎴","Cards deal alternately to each side"],["💎","Andar pays a little less — it deals first"]],
 mines:[["💎","Every gem raises your multiplier"],["💣","Choose 1–24 bombs — more bombs, bigger jumps"],["💸","Cash out any time before a bomb"]],
 dice:[["🎲","Roll under or over your target to win"],["🎚️","You set the risk — the payout follows"],["💸","Profit on win is shown before you roll"]],
 hilo:[["🃏","Higher or lower than the card shown?"],["✖️","Every correct guess grows the multiplier"],["💸","Cash out before a wrong guess"]],
 wheel:[["🎡","Spin and land on a multiplier segment"],["💎","Top segment pays 10×"],["0️⃣","Land on 0× and the bet is lost"]],
 sicbo:[["🎲","Three dice — Small, Big, Odd, Even or Any Triple"],["👑","Any Triple pays 35× total return"],["💥","A triple beats Small/Big/Odd/Even bets"]],
 plinko:[["🔮","Drop the ball through the pegs"],["💎","Edge buckets pay the most"],["🎚️","Rows and risk change the paytable"]],
 scratch:[["🎟️","Scratch the foil with finger or mouse"],["💎","Match 3 symbols to win that prize"],["⚡","45% scratched auto-reveals the card"]],
 crash:[["✈️","Cash out before the plane flies away"],["🎯","Dual bet panels with auto cash-out"],["🔐","Provably-fair hash commitment every round"]]
};
var VOL={slots:3,olympus:4,fishing:2,baccarat:2,roulette:3,jetx:4,teenpatti:3,andar:2,mines:4,dice:3,hilo:3,wheel:3,sicbo:2,plinko:4,scratch:2,crash:4};

/* ---------- naming: New JILI / New prefixes, badges, hearts ---------- */
document.querySelectorAll(".game-card[data-goto]").forEach(function(card){
  var engine=card.getAttribute("data-goto"), pre=prefix(engine);
  var nameEl=card.querySelector(".gc-name");
  if(nameEl&&pre&&nameEl.textContent.indexOf(pre+" ")!==0){
    nameEl.textContent=pre+" "+nameEl.textContent.trim();
  }
  var dn=card.getAttribute("data-name")||"";
  if(pre&&dn.toLowerCase().indexOf(pre.toLowerCase())!==0) card.setAttribute("data-name",pre.toLowerCase()+" "+dn);
  var thumb=card.querySelector(".thumb");
  if(thumb&&!thumb.querySelector(".prov-badge")){
    var badge=document.createElement("span");
    badge.className="prov-badge"+(JILI[engine]?"":" newp");
    badge.textContent=provider(engine);
    thumb.appendChild(badge);
  }
  var eng=card.querySelector(".px-eng");
  if(eng&&pre) eng.textContent=pre+" • "+eng.textContent;
});
function heartSwap(){
  document.querySelectorAll(".px-fav").forEach(function(f){
    f.textContent=f.classList.contains("on")?"♥":"♡";
  });
}
heartSwap();
document.addEventListener("click",function(e){
  if(e.target.closest&&e.target.closest(".px-fav")) setTimeout(heartSwap,30);
},true);
Object.keys(TITLES).forEach(function(engine){
  var view=$("view-"+engine); if(!view) return;
  var h1=view.querySelector(".game-head h1");
  if(h1) h1.textContent=TITLES[engine];
});
/* Minimum bet floor comes from Admin (server public_settings -> __ngMinBet,
   default 10). Never lower a game config below it. */
if(window.__gameConfig){
  var __floor=window.__ngMinBet||10;
  Object.keys(window.__gameConfig).forEach(function(k){
    if(!(window.__gameConfig[k].min>=__floor)) window.__gameConfig[k].min=__floor;
  });
}

/* ---------- bottom sheet + loading flow ---------- */
var sheet=document.createElement("div"); sheet.className="sheet-wrap"; sheet.id="gameSheet";
sheet.innerHTML='<div class="sheet-card" style="position:relative"><button class="sheet-close" id="sheetClose" aria-label="Close">✕</button>'+
 '<div class="sheet-icon" id="sheetIcon">🎮</div><div class="sheet-prov" id="sheetProv">New</div>'+
 '<div class="sheet-name bn" id="sheetName">Game</div><div class="sheet-sub" id="sheetSub"></div>'+
 '<button class="sheet-play bn" id="sheetPlay">▶ Play</button></div>';
document.body.appendChild(sheet);
var load=document.createElement("div"); load.className="load-wrap"; load.id="gameLoad";
load.innerHTML='<div class="load-particles" id="loadParticles" aria-hidden="true"></div><div class="load-card">'+
 '<img class="load-hero" id="loadHero" src="art/loading-hero.webp?v=20261221cg" alt="" decoding="async">'+
 '<div class="load-logo nj-brand nj-brand-lg" id="loadLogo"><span class="nj-wordmark no-i18n" aria-label="New JILI"><svg class="nj-crown" viewBox="0 0 64 40" aria-hidden="true"><defs><linearGradient id="njCrownGS" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff6c9"/><stop offset=".45" stop-color="#ffd34d"/><stop offset="1" stop-color="#c47f02"/></linearGradient></defs><path d="M6 34 3 10l17 12L32 4l12 18 17-12-3 24Z" fill="url(#njCrownGS)" stroke="#8a5a00" stroke-width="2" stroke-linejoin="round"/><circle cx="3" cy="8" r="4" fill="#ffe94d"/><circle cx="32" cy="4" r="4.5" fill="#fff3a3"/><circle cx="61" cy="8" r="4" fill="#ffe94d"/><rect x="6" y="34" width="52" height="5" rx="2.5" fill="#f5b83d"/></svg><span class="nj-new">NEW</span><span class="nj-jili">JILI</span></span><small>ORIGINAL GAMES</small></div>'+
 '<div class="load-title bn" id="loadTitle">Game</div>'+
 '<div class="load-featline"><span id="loadFeatIc">🃏</span><span id="loadFeatTx"></span></div>'+
 '<div class="load-bar"><i id="loadBarFill"></i></div>'+
 '<div class="load-row"><span class="load-promo" id="loadPromo"></span><span class="load-pct mono" id="loadPct">0%</span></div>'+
 '<label class="load-skip"><input type="checkbox" id="loadDontShow"> <span data-en="Don\'t show next time" data-bn="পরের বার দেখাবেন না">Don\'t show next time</span></label>'+
 '<div class="load-hint" data-en="Tap anywhere to skip" data-bn="স্কিপ করতে যেকোনো জায়গায় ট্যাপ করুন">Tap anywhere to skip</div></div>';
(function(){var c=load.querySelector("#loadParticles");for(var i=0;i<12;i++){var s=document.createElement("i");s.className=i%3===0?"chip":"coin";s.style.left=(4+((i*83)%92))+"%";s.style.animationDuration=(2.4+(i%5)*0.55)+"s";s.style.animationDelay=(-(i*0.37)%3)+"s";c.appendChild(s);}})();
var PROMOS=["🔥 LIVE BETTING — Bet ৳10 to ৳20,000","💸 Instant cash-out, anytime","⚡ Fast deposit & withdraw via agent","🏆 159+ games — slots, crash, cards & more","🎯 Big multipliers on every game"];
(function(){var im=new Image();im.src="art/loading-hero.webp?v=20261221cg";var h=load.querySelector("#loadHero");h.addEventListener("error",function(){h.style.display="none"});})();
document.body.appendChild(load);
var skipLoading=false, pendingGame=null, loadRaf=null, loadHardTimer=null, loadFadeTimer=null, loadDone=false;
function openGame(engine,title,trial){
  var view=$("view-"+engine); if(!view) return;
  var head=view.querySelector(".game-head");
  if(head){
    var h1=head.querySelector("h1"); if(h1&&title) h1.textContent=title;
    var hp=head.querySelector("p");
    if(hp&&engine!=="crash"){
      var DESC={slots:"5×4 ways • golden cards turn WILD • combo ×1 ×2 ×3 ×5 • scatter free spins",olympus:"6×5 pay-anywhere tumble • multiplier orbs • scatter free spins",jetx:"Countdown, launch, cash out before the rocket crashes",baccarat:"Player / Banker / Tie • bead road • closest to 9 wins",roulette:"European 37-pocket wheel • outside bets, dozens, straight numbers",mines:"25 tiles, 1–24 bombs • every gem raises the payout",dice:"Roll under or over your target • profit shown before you roll",hilo:"Higher or lower? Every correct guess grows the multiplier",andar:"Match the joker rank — Andar or Bahar first?",fishing:"Tap a fish to shoot • bigger fish pay more",wheel:"Spin the wheel and land on a multiplier segment",sicbo:"Three dice • Small / Big / Odd / Even / Any Triple",teenpatti:"Boot, see, chaal, show — beat the dealer",plinko:"Drop the ball • edge buckets pay the most",scratch:"Scratch the foil • match 3 symbols to win"};
      if(DESC[engine]) hp.textContent=DESC[engine];
    }
    var chip=head.querySelector(".now-playing");
    if(!chip){ chip=document.createElement("div"); chip.className="now-playing bn"; head.appendChild(chip); }
    chip.textContent="▶ Now playing: "+title;
  }
  if(window.showView) window.showView(engine);
  document.title=title+" — New JILI Games";
  if(trial) PX.toast("🎮 Game opened — place your bet from your balance");
  if(window.__onGameOpen) window.__onGameOpen(engine,title);
}
function startLoading(engine,title,trial){
  if((engine==="crash"||engine==="slots")&&window.NewJILIApp&&NewJILIApp.openNative){
    try{NewJILIApp.openNative(engine,localStorage.getItem('ng_sess_user')||'',localStorage.getItem('ng_csrf_user')||'');return;}catch(e){}
  }
  if(skipLoading){ openGame(engine,title,trial); return; }
  pendingGame={engine:engine,title:title,trial:trial};
  $("loadTitle").textContent=title;
  var feats=FEATURES[engine]||FEATURES.slots;
  $("loadFeatIc").textContent=feats[0][0];
  $("loadFeatTx").textContent=feats[0][1];
  $("loadPromo").textContent=PROMOS[Math.floor(Math.random()*PROMOS.length)];
  loadDone=false;
  var fill=$("loadBarFill"), pctEl=$("loadPct"), lastPct=-1;
  fill.style.transform="scaleX(0)"; pctEl.textContent="0%";
  load.classList.remove("leaving");
  load.classList.add("open");
  if(loadRaf) cancelAnimationFrame(loadRaf);
  clearTimeout(loadHardTimer); clearTimeout(loadFadeTimer);
  /* hard guarantee: overlay can never stay stuck */
  loadHardTimer=setTimeout(finishLoading,2500);
  var reduced=window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var dur=reduced?250:1100, t0=performance.now();
  function step(now){
    if(loadDone) return;
    var t=Math.min(1,(now-t0)/dur);
    var eased=1-Math.pow(1-t,3);
    fill.style.transform="scaleX("+eased+")";
    var p=Math.floor(eased*100);
    if(p!==lastPct){ lastPct=p; pctEl.textContent=p+"%"; }
    if(t>=1){ finishLoading(); return; }
    loadRaf=requestAnimationFrame(step);
  }
  loadRaf=requestAnimationFrame(step);
}
function finishLoading(){
  if(loadDone) return; loadDone=true;
  if(loadRaf) cancelAnimationFrame(loadRaf);
  clearTimeout(loadHardTimer);
  try{ if($("loadDontShow").checked) skipLoading=true; }catch(e){}
  $("loadBarFill").style.transform="scaleX(1)"; $("loadPct").textContent="100%";
  var p=pendingGame; pendingGame=null;
  load.classList.add("leaving");
  clearTimeout(loadFadeTimer);
  loadFadeTimer=setTimeout(function(){ load.classList.remove("open"); load.classList.remove("leaving"); },320);
  if(p){ try{ openGame(p.engine,p.title,p.trial); }catch(e){ if(window.showView) window.showView(p.engine); } }
}
load.addEventListener("click",function(e){
  if(e.target.id==="loadDontShow"||e.target.closest(".load-skip")) return;
  finishLoading();
});
var sheetGame=null;
function openSheet(card){
  var engine=card.getAttribute("data-goto");
  var nameEl=card.querySelector(".gc-name");
  var title=nameEl?nameEl.textContent.trim():TITLES[engine]||engine;
  sheetGame={engine:engine,title:title};
  var thumb=card.querySelector(".thumb");
  var icon=$("sheetIcon");
  icon.innerHTML="";
  var emoji=card.querySelector(".tile-emoji");
  var tileArt=thumb?thumb.querySelector(".tile-art"):null;
  if(tileArt){ var cl=tileArt.cloneNode(false); cl.style.width="100%"; cl.style.height="100%"; icon.appendChild(cl); }
  else if(emoji) icon.textContent=emoji.textContent;
  else if(thumb&&thumb.querySelector("svg")) icon.innerHTML=thumb.querySelector("svg").outerHTML;
  else icon.textContent="🎮";
  if(thumb) icon.style.background=thumb.style.background||"#222";
  $("sheetProv").textContent=provider(engine).toUpperCase()+"  •  ORIGINAL ENGINE";
  $("sheetName").textContent=title;
  var edgeEl=$("edgeRange");
  
  sheet.classList.add("open");
}
$("sheetClose").addEventListener("click",function(){sheet.classList.remove("open")});
sheet.addEventListener("click",function(e){ if(e.target===sheet) sheet.classList.remove("open"); });
$("sheetPlay").addEventListener("click",function(){
  sheet.classList.remove("open");
  if(sheetGame) startLoading(sheetGame.engine,sheetGame.title,false);
});
document.addEventListener("click",function(e){
  var card=e.target.closest?e.target.closest(".game-card[data-goto]"):null;
  if(!card) return;
  if(e.target.closest(".px-fav")) return;
  e.preventDefault(); e.stopPropagation();
  openSheet(card);
},true);

/* ---------- bet-amount popup (provider grid) ---------- */
var BET_VALUES=[0.5,1,2,3,5,10,20,30,40,50,80,100,200,500,1000];
var betpop=document.createElement("div"); betpop.className="betpop-wrap"; betpop.id="betPop";
betpop.innerHTML='<div class="betpop-card"><h3 class="bn">💰 Bet Amount</h3>'+
 '<p class="bn">একটা amount বেছে নিন। জিতলে ফেরত = stake ফেরত + profit।</p>'+
 '<div class="betpop-grid" id="betPopGrid"></div>'+
 '<button class="sheet-close-btn" id="betPopClose" style="border-color:#2b8a6e;color:#a7d7c5">Close</button></div>';
document.body.appendChild(betpop);
var betTargetInput=null;
function openBetPop(input){
  betTargetInput=input;
  var grid=$("betPopGrid"); grid.innerHTML="";
  BET_VALUES.filter(function(v){return v>=(window.__ngMinBet||10)}).forEach(function(v){
    var b=document.createElement("button"); b.type="button";
    b.textContent="৳"+v;
    if(parseFloat(input.value)===v) b.className="on";
    b.addEventListener("click",function(){
      input.value=v;
      input.dispatchEvent(new Event("input",{bubbles:true}));
      input.dispatchEvent(new Event("change",{bubbles:true}));
      betpop.classList.remove("open");
      PX.beep(700,.08,"triangle");
      if(window.__onBetPicked) window.__onBetPicked(input,v);
    });
    grid.appendChild(b);
  });
  betpop.classList.add("open");
}
window.__openBetPop=openBetPop;
$("betPopClose").addEventListener("click",function(){betpop.classList.remove("open")});
betpop.addEventListener("click",function(e){ if(e.target===betpop) betpop.classList.remove("open"); });
var BET_INPUT_IDS=["minesBet","rouletteBet","diceBet","slotsBet","hiloBet","baccBet","jetxBet","olyBet","andarBet","fishBet","wheelBet","sicBet","tpBet","plinkoBet","scratchBet"];
BET_INPUT_IDS.forEach(function(id){
  var input=$(id); if(!input||!input.parentNode) return;
  var b=document.createElement("button"); b.type="button"; b.className="betpop-open bn";
  b.textContent="🎚️ Choose bet amount (৳"+(window.__ngMinBet||10)+" – ৳1,000)";
  b.addEventListener("click",function(){ openBetPop(input); });
  var anchor=input.closest(".input-row")||input;
  anchor.parentNode.insertBefore(b,anchor.nextSibling);
});

/* ---------- shared stage helpers ---------- */
function balLvlHTML(id){return '<div class="bal-lvl">BALANCE <b class="mono" id="'+id+'Bal">৳1,000.00</b><br><span class="lvl" id="'+id+'Lvl">Lv 1</span></div>'}
function syncBalLvl(id){
  var b=$(id+"Bal"),l=$(id+"Lvl"); if(!b) return;
  b.textContent=fmt(PX.getBalance());
  var w=PX.getStats?PX.getStats().wagered:0;
  if(l) l.textContent="Lv "+(1+Math.floor(w/500));
}
setInterval(function(){var a=document.querySelector(".view.active");var id=a?a.id:"";if(id==="view-slots")syncBalLvl("ace");else if(id==="view-olympus")syncBalLvl("oly");else if(id==="view-fishing")syncBalLvl("fish");},1500);
function stageSection(viewId){
  var view=$(viewId); if(!view) return null;
  return view.querySelector(".layout section.card");
}
function interceptBtn(id,fn){
  document.addEventListener("click",function(e){
    if(e.target&&e.target.id===id){
      e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation();
      fn($(id));
    }
  },true);
}
function delay(ms){return new Promise(function(r){setTimeout(r,window.__pxTurbo?Math.max(60,ms*0.45):ms)})}

/* ================================================================
   NEW JILI SUPER CARDS — 5x4 ways, golden cards -> wild, combo
   multipliers x1/x2/x3/x5 (FS x2/x4/x6/x10), coin scatter FS,
   buy bonus, jackpot counters, bet popup, gold spin button.
   Raw paytable RTP ~1.08 (simulated); payouts scaled by admin edge.
================================================================ */
var ACE_SYMS=[["A",16],["K",16],["Q",16],["J",16],["S",10],["H",9],["D",8],["C",7],["SCAT",1]];
var ACE_BAG=[]; ACE_SYMS.forEach(function(s){for(var i=0;i<s[1];i++)ACE_BAG.push(s[0])});
var ACE_PAY={A:[0.02,0.05,0.15],K:[0.02,0.05,0.15],Q:[0.015,0.04,0.12],J:[0.015,0.04,0.12],S:[0.03,0.08,0.25],H:[0.04,0.1,0.3],D:[0.05,0.12,0.4],C:[0.06,0.15,0.5]};
var ACE_COMBO=[1,2,3,5], ACE_COMBO_FS=[2,4,6,10];
var aceTheme="cards";
/* sprite map [sheet,cell]: cards / fruit / gem / wild-west themes,
   every symbol a distinct luxury 3D sprite (see symbols.js) */
var ACE_GLYPHS={
 cards:{A:[1,0],K:[1,1],Q:[1,2],J:[1,3],S:[1,4],H:[1,5],D:[1,6],C:[1,7]},
 fruit:{A:[2,0],K:[2,1],Q:[2,2],J:[2,3],S:[2,4],H:[2,5],D:[2,6],C:[2,7]},
 gem:{A:[1,21],K:[2,8],Q:[2,9],J:[2,10],S:[2,11],H:[2,12],D:[2,13],C:[1,10]},
 wildwest:{A:[2,14],K:[2,15],Q:[2,16],J:[2,17],S:[2,18],H:[2,19],D:[2,20],C:[2,21]}
};
function acePickTheme(title){
  title=title||"";
  if(/তাস|কার্ড|ace|card/i.test(title)) return "cards";
  if(/পশ্চিম|west|কাউবয়/i.test(title)) return "wildwest";
  if(/রত্ন|gem|ড্রাগন|সোনা|গোল্ডেন|ধন/i.test(title)) return "gem";
  return "fruit";
}
(function buildAce(){
  var sec=stageSection("view-slots"); if(!sec) return;
  sec.innerHTML='<div class="ostage ace-stage wood-frame" id="aceStage">'+
   '<button type="button" class="buy-badge" id="aceBuy">🎁 BUY BONUS<small id="aceBuyCost">20× bet = ৳200</small></button>'+
   '<div class="stage-title bn" id="aceTitle">New JILI Super Ace</div>'+
   '<div class="jack-row"><div class="jack"><small>GRAND</small><b class="mono" id="jackGrand">৳125,430</b></div>'+
   '<div class="jack"><small>MAJOR</small><b class="mono" id="jackMajor">৳8,215</b></div>'+
   '<div class="jack"><small>MINI</small><b class="mono" id="jackMini">৳642</b></div></div>'+
   '<div class="combo-bar" id="aceCombo"><span class="cl">COMBO</span><span class="cb on">×1</span><span class="cb">×2</span><span class="cb">×3</span><span class="cb">×5</span></div>'+
   '<div class="ticker"><span class="ticker-in bn">🃏 গোল্ডেন কার্ড জিতলে WILD হয়ে যায় • কম্বো মাল্টিপ্লায়ার ×1 ×2 ×3 ×5 • 3+ 🪙 SCATTER = 10 FREE SPINS (×2 ×4 ×6 ×10) • BUY BONUS দিয়ে সরাসরি ফ্রি স্পিন •&nbsp;</span></div>'+
   '<div class="ace-grid" id="aceGrid"></div>'+
   '<div class="fs-banner" id="aceFs"></div>'+
   '<div class="win-line"><small>WIN</small><span class="mono" id="aceWin">৳0.00</span></div>'+
   '<div style="padding:0 14px"><div class="result-banner" id="slotsBanner"></div></div>'+
   '<div class="stage-bottom">'+balLvlHTML("ace")+
   '<button type="button" class="bet-chip-btn" id="aceBetChip"><small>BET</small><span class="mono" id="aceBetVal">৳10</span></button>'+
   '<button type="button" class="spin-gold" id="aceSpin">SPIN</button>'+
   '<div class="mini-ctl"><button type="button" id="aceAuto">▶ AUTO</button><button type="button" id="aceTurbo">⚡ TURBO</button></div>'+
   '</div>'+
   '<div class="paytable" style="color:#a7d7c5"><b style="color:#fef9c3">Ways pay (3/4/5 reels, per way):</b> ♣ 0.06/0.15/0.50× · ♦ 0.05/0.12/0.40× · ♥ 0.04/0.10/0.30× · ♠ 0.03/0.08/0.25× · A/K 0.02/0.05/0.15× · Q/J 0.015/0.04/0.12× — ways multiply, combo multiplies, multipliers apply to the total. Golden card (reels 2–4) turns WILD after a win.</div>'+
   '</div>';
  var jack={g:125430,m:8215,n:642};
  setInterval(function(){
    var v=$("view-slots"); if(!v||!v.classList.contains("active")) return;
    jack.g+=Math.random()*7; jack.m+=Math.random()*2.4; jack.n+=Math.random()*0.8;
    if($("jackGrand")){$("jackGrand").textContent=fmt(jack.g);$("jackMajor").textContent=fmt(jack.m);$("jackMini").textContent=fmt(jack.n);}
  },900);
  function aceBetVal(){return parseFloat($("slotsBet").value)||0}
  function syncAceBet(){
    if($("aceBetVal")) $("aceBetVal").textContent="৳"+aceBetVal();
    if($("aceBuyCost")) $("aceBuyCost").textContent="20× bet = "+fmt(aceBetVal()*20);
  }
  $("slotsBet").addEventListener("input",syncAceBet); syncAceBet();
  window.__onBetPicked=function(input){ if(input.id==="slotsBet") syncAceBet(); };
  $("aceBetChip").addEventListener("click",function(){ openBetPop($("slotsBet")); });
  $("aceSpin").addEventListener("click",function(){ var b=$("slotsBtn"); if(b&&!b.disabled) b.click(); });
  $("aceAuto").addEventListener("click",function(){
    var row=document.querySelector("#view-slots .px-autorow button");
    if(row) row.click();
    this.textContent=row&&row.classList.contains("on")?"⏸ AUTO":"▶ AUTO";
    this.classList.toggle("on",!!(row&&row.classList.contains("on")));
  });
  $("aceTurbo").addEventListener("click",function(){
    window.__pxTurbo=!window.__pxTurbo;
    document.body.classList.toggle("px-turbo",!!window.__pxTurbo);
    document.querySelectorAll(".px-turbo-btn").forEach(function(b){b.classList.toggle("on",!!window.__pxTurbo)});
    this.classList.toggle("on",!!window.__pxTurbo);
    PX.toast(window.__pxTurbo?"⚡ Turbo ON":"Turbo OFF");
  });
  var prevOpen=window.__onGameOpen;
  window.__onGameOpen=function(engine,title){
    if(prevOpen) prevOpen(engine,title);
    if(engine==="slots"){
      aceTheme=acePickTheme(title);
      if($("aceTitle")) $("aceTitle").textContent=title;
      aceRender(aceGridState,false);
    }
  };
  function aceCell(){
    var s=ACE_BAG[Math.floor(Math.random()*ACE_BAG.length)];
    return {s:s,golden:false};
  }
  function aceNewCell(col){
    var c=aceCell();
    if(col>=1&&col<=3&&c.s!=="SCAT"&&Math.random()<0.18) c.golden=true;
    return c;
  }
  var aceGridState=[];
  for(var c0=0;c0<5;c0++){ aceGridState.push([]); for(var r0=0;r0<4;r0++) aceGridState[c0].push(aceNewCell(c0)); }
  function aceRender(grid,drop,winSet){
    var el=$("aceGrid"); if(!el) return;
    var glyphs=ACE_GLYPHS[aceTheme]||ACE_GLYPHS.cards;
    var html="";
    for(var r=0;r<4;r++) for(var c=0;c<5;c++){
      var cell=grid[c][r], cls="ace-cell", content="";
      if(cell.s==="W"){ cls+=" wild"; content=NGSYM(1,8)+'<span class="ngsym-label">WILD</span>'; }
      else if(cell.s==="SCAT"){ cls+=" scat"; content=NGSYM(1,9)+'<span class="ngsym-label">SCATTER</span>'; }
      else{
        var g=glyphs[cell.s]||[1,0];
        if(cell.golden) cls+=" golden";
        content=NGSYM(g[0],g[1]);
      }
      if(drop) cls+=" drop";
      if(winSet&&winSet[c+","+r]) cls+=" win-cell";
      html+='<div class="'+cls+'" style="animation-delay:'+(drop?(c*45+r*25):0)+'ms">'+content+'</div>';
    }
    el.innerHTML=html;
  }
  aceRender(aceGridState,false);
  function aceComboUI(idx,fs){
    var vals=fs?ACE_COMBO_FS:ACE_COMBO;
    var bar=$("aceCombo"); if(!bar) return;
    bar.innerHTML='<span class="cl">'+(fs?"FS COMBO":"COMBO")+'</span>'+vals.map(function(v,i){
      return '<span class="cb'+(i===Math.min(idx,3)?" on":"")+'">×'+v+'</span>';
    }).join("");
  }
  var aceBusy=false;
  function aceEvaluate(grid){
    var win=0, winSet={};
    Object.keys(ACE_PAY).forEach(function(s){
      var counts=[], perCol=[];
      for(var c=0;c<5;c++){
        var cells=[];
        for(var r=0;r<4;r++) if(grid[c][r].s===s||grid[c][r].s==="W") cells.push([c,r]);
        if(!cells.length) break;
        counts.push(cells.length); perCol.push(cells);
      }
      if(counts.length>=3){
        var ways=1; counts.forEach(function(n){ways*=n});
        win+=ACE_PAY[s][counts.length-3]*ways;
        perCol.forEach(function(cells){cells.forEach(function(cell){winSet[cell[0]+","+cell[1]]=true})});
      }
    });
    return {win:win,winSet:winSet};
  }
  function aceCountScat(grid){
    var n=0; grid.forEach(function(col){col.forEach(function(cell){if(cell.s==="SCAT")n++})});
    return n;
  }
  async function aceOneSpin(fs){
    var grid=[];
    for(var c=0;c<5;c++){ grid.push([]); for(var r=0;r<4;r++) grid[c].push(aceNewCell(c)); }
    aceGridState=grid;
    aceRender(grid,true);
    PX.sfx("slots","spin");
    await delay(480);
    var scat=aceCountScat(grid);
    var total=0, comboIdx=0;
    while(true){
      var ev=aceEvaluate(grid);
      if(ev.win<=0) break;
      aceComboUI(comboIdx,fs);
      var mult=(fs?ACE_COMBO_FS:ACE_COMBO)[Math.min(comboIdx,3)];
      total+=ev.win*mult;
      aceRender(grid,false,ev.winSet);
      PX.sfx("slots","combo",{step:comboIdx});
      if(window.__aceWinTick) window.__aceWinTick(total);
      await delay(720);
      for(var c2=0;c2<5;c2++){
        var kept=[];
        for(var r2=0;r2<4;r2++){
          var cell=grid[c2][r2];
          if(ev.winSet[c2+","+r2]){
            if(cell.golden&&cell.s!=="W") kept.push({s:"W",golden:false});
          }else kept.push(cell);
        }
        while(kept.length<4) kept.unshift(aceNewCell(c2));
        grid[c2]=kept;
      }
      aceRender(grid,true);
      comboIdx++;
      await delay(430);
      if(comboIdx>40) break;
    }
    aceComboUI(0,fs);
    var fsWon=0;
    if(scat>=3){
      total+=scat===3?2:(scat===4?5:20);
      fsWon=10;
    }
    return {raw:total,fsWon:fsWon,scat:scat};
  }
  async function acePlay(stake,betForPayout,buyBonus){
    aceBusy=true;
    var btn=$("slotsBtn"), spin=$("aceSpin"), settled=false;
    try{
    btn.disabled=true; spin.disabled=true; spin.classList.add("spinning");
    PX.hideBanner($("slotsBanner"));
    $("aceWin").textContent="৳0.00";
    var sc=scale(1.08);
    function showWin(raw){ $("aceWin").textContent=fmt(raw*betForPayout*sc); }
    var totalRaw=0, fsLeft=buyBonus?10:0, fsPlayed=0;
    window.__aceWinTick=function(raw){ showWin(totalRaw+raw); };
    if(!buyBonus){
      var res=await aceOneSpin(false);
      totalRaw+=res.raw; showWin(totalRaw);
      if(res.fsWon){ fsLeft+=res.fsWon; PX.toast("🪙 "+res.scat+" SCATTER — "+res.fsWon+" FREE SPINS!"); PX.sfx("slots","scatter"); }
    }else{
      PX.toast("🎁 BUY BONUS — 10 FREE SPINS!");
    }
    while(fsLeft>0){
      fsLeft--; fsPlayed++;
      $("aceFs").textContent="🎁 FREE SPIN "+fsPlayed+" • "+fsLeft+" left • combo ×2 ×4 ×6 ×10";
      var fres=await aceOneSpin(true);
      totalRaw+=fres.raw; showWin(totalRaw);
      if(fres.fsWon){ fsLeft+=fres.fsWon; PX.toast("🪙 Retrigger +"+fres.fsWon+" FREE SPINS!"); }
      await delay(260);
    }
    $("aceFs").textContent=fsPlayed?("🎁 Free spins finished: "+fsPlayed+" spins"):"";
    var pay=Math.floor(totalRaw*betForPayout*sc*100)/100;
    settleGame(stake,pay,"slots"); settled=true;
    if(pay>stake){
      PX.banner($("slotsBanner"),true,"🎉 WIN! "+winText(pay,stake)+(fsPlayed?" (incl. "+fsPlayed+" free spins)":""));
      PX.sfx("slots","win");
      PX.toast("New JILI Super Ace: "+fmt(pay)+" back — profit "+PX.signed(pay-stake));
    }else if(pay>0){
      PX.banner($("slotsBanner"),false,"Returned "+fmt(pay)+" of "+fmt(stake)+" stake (net −"+fmt(stake-pay)+"). Spin again!");
    }else{
      PX.banner($("slotsBanner"),false,"No win this spin — lost "+fmt(stake)+". Golden cards + combo can turn it around!");
      PX.beep(160,.28,"sawtooth");
    }
    }catch(e){
      if(!settled){ try{ settleGame(stake,stake,"slots"); }catch(_e){} }
      try{ PX.banner($("slotsBanner"),false,"Spin interrupted — stake "+fmt(stake)+" refunded."); }catch(_e){}
    }finally{
      aceBusy=false; if(btn)btn.disabled=false; if(spin){spin.disabled=false;spin.classList.remove("spinning");}
      syncBalLvl("ace");
    }
  }
  interceptBtn("slotsBtn",function(){
    if(aceBusy) return;
    var amt=PX.takeBet($("slotsBet")); if(!amt) return;
    acePlay(amt,amt,false);
  });
  $("aceBuy").addEventListener("click",function(){
    if(aceBusy) return;
    var bet=aceBetVal();
    if(!(bet>0)){ PX.toast("Enter a valid bet amount"); return; }
    var input=$("slotsBet"), old=input.value;
    input.value=bet*20; input.dataset.buyCost="1";
    var cost=PX.takeBet(input);
    delete input.dataset.buyCost;
    input.value=old; syncAceBet();
    if(!cost) return;
    acePlay(cost,bet,true);
  });
})();

/* ================================================================
   NEW SKY TEMPLE — 6x5 pay-anywhere tumble, multiplier orbs,
   scatter free spins with global multiplier, buy bonus.
   Raw paytable RTP ~0.80 (simulated); scaled by admin edge.
================================================================ */
var OLY_SYMS=[["crown",2,[1,10]],["chalice",3,[1,11]],["ring",4,[1,12]],["gemR",6,[1,16]],["gemP",7,[1,17]],["gemY",8,[1,18]],["gemG",9,[1,19]],["gemB",10,[1,20]],["SCAT",1,[1,13]]];
var OLY_BAG=[], OLY_GLYPH={};
OLY_SYMS.forEach(function(s){ OLY_GLYPH[s[0]]=s[2]; for(var i=0;i<s[1];i++) OLY_BAG.push(s[0]); });
var OLY_PAY={crown:[4,10,20],chalice:[1,4,10],ring:[0.8,2,6],gemR:[0.6,0.9,5],gemP:[0.4,0.6,4],gemY:[0.3,0.5,3],gemG:[0.25,0.4,2],gemB:[0.2,0.35,1.6]};
(function buildOly(){
  var sec=stageSection("view-olympus"); if(!sec) return;
  sec.innerHTML='<div class="ostage oly-stage wood-frame" id="olyStage">'+
   '<button type="button" class="buy-badge" id="olyBuy">🎁 BUY BONUS<small id="olyBuyCost">60× bet = ৳600</small></button>'+
   '<div class="stage-title bn" id="olyTitle">New JILI Super Elements</div>'+
   '<div class="combo-bar" id="olyMultBar"><span class="cl">MULTIPLIER ORB</span><span class="cb on" id="olyMultVal">—</span></div>'+
   '<div class="ticker"><span class="ticker-in bn">⚡ 8+ একই symbol যেকোনো জায়গায় = জয় • Tumble-এ নতুন symbol পড়ে • জয়ে multiplier orb আসতে পারে • 4+ 🌩️ = 15 FREE SPINS, global multiplier বাড়তে থাকে •&nbsp;</span></div>'+
   '<div class="oly-grid" id="olyGrid"></div>'+
   '<div class="fs-banner" id="olyFs"></div>'+
   '<div class="win-line"><small>WIN</small><span class="mono" id="olyWin">৳0.00</span></div>'+
   '<div style="padding:0 14px"><div class="result-banner" id="olyBanner"></div></div>'+
   '<div class="stage-bottom">'+balLvlHTML("oly")+
   '<button type="button" class="bet-chip-btn" id="olyBetChip"><small>BET</small><span class="mono" id="olyBetVal">৳10</span></button>'+
   '<button type="button" class="spin-gold" id="olySpin">SPIN</button>'+
   '<div class="mini-ctl"><button type="button" id="olyAuto">▶ AUTO</button><button type="button" id="olyTurbo">⚡ TURBO</button></div>'+
   '</div>'+
   '<div class="paytable" style="color:#c4b5fd"><b style="color:#fef9c3">Pay anywhere (8–9 / 10–11 / 12+):</b> 👑 4/10/20× · 🏆 1/4/10× · 💍 0.8/2/6× · 🔴 0.6/0.9/5× · 🟣 0.4/0.6/4× · 🟡 0.3/0.5/3× · 🟢 0.25/0.4/2× · 🔵 0.2/0.35/1.6× — multipliers apply to the total.</div>'+
   '</div>';
  function olyBetVal(){return parseFloat($("olyBet").value)||0}
  function syncOlyBet(){
    if($("olyBetVal")) $("olyBetVal").textContent="৳"+olyBetVal();
    if($("olyBuyCost")) $("olyBuyCost").textContent="60× bet = "+fmt(olyBetVal()*60);
  }
  $("olyBet").addEventListener("input",syncOlyBet); syncOlyBet();
  var prevPicked=window.__onBetPicked;
  window.__onBetPicked=function(input,v){ if(prevPicked)prevPicked(input,v); if(input.id==="olyBet") syncOlyBet(); };
  $("olyBetChip").addEventListener("click",function(){ openBetPop($("olyBet")); });
  $("olySpin").addEventListener("click",function(){ var b=$("olyBtn"); if(b&&!b.disabled) b.click(); });
  $("olyAuto").addEventListener("click",function(){
    var row=document.querySelector("#view-olympus .px-autorow button");
    if(row) row.click();
    this.classList.toggle("on",!!(row&&row.classList.contains("on")));
    this.textContent=row&&row.classList.contains("on")?"⏸ AUTO":"▶ AUTO";
  });
  $("olyTurbo").addEventListener("click",function(){
    window.__pxTurbo=!window.__pxTurbo;
    document.body.classList.toggle("px-turbo",!!window.__pxTurbo);
    document.querySelectorAll(".px-turbo-btn").forEach(function(b){b.classList.toggle("on",!!window.__pxTurbo)});
    this.classList.toggle("on",!!window.__pxTurbo);
    PX.toast(window.__pxTurbo?"⚡ Turbo ON":"Turbo OFF");
  });
  var prevOpen=window.__onGameOpen;
  window.__onGameOpen=function(engine,title){
    if(prevOpen) prevOpen(engine,title);
    if(engine==="olympus"&&$("olyTitle")) $("olyTitle").textContent=title+" ⚡";
  };
  function olyCell(){return OLY_BAG[Math.floor(Math.random()*OLY_BAG.length)]}
  var olyState=[];
  for(var c0=0;c0<6;c0++){ olyState.push([]); for(var r0=0;r0<5;r0++) olyState[c0].push(olyCell()); }
  function olyRender(grid,drop,winSyms){
    var el=$("olyGrid"); if(!el) return;
    var html="";
    for(var r=0;r<5;r++) for(var c=0;c<6;c++){
      var s=grid[c][r];
      var cls="oly-cell"+(drop?" drop":"")+((winSyms&&winSyms[s])?" win-cell":"");
      var og=OLY_GLYPH[s]||[1,21];
      html+='<div class="'+cls+'" style="animation-delay:'+(drop?(c*40+r*22):0)+'ms">'+NGSYM(og[0],og[1])+'</div>';
    }
    el.innerHTML=html;
  }
  olyRender(olyState,false);
  var olyBusy=false;
  async function olyOneSpin(fs,globalMult){
    var grid=[];
    for(var c=0;c<6;c++){ grid.push([]); for(var r=0;r<5;r++) grid[c].push(olyCell()); }
    olyState=grid;
    olyRender(grid,true);
    PX.beep(540,.09,"triangle");
    await delay(470);
    var scat=0; grid.forEach(function(col){col.forEach(function(s){if(s==="SCAT")scat++})});
    var total=0, tumbles=0;
    while(true){
      var counts={};
      grid.forEach(function(col){col.forEach(function(s){counts[s]=(counts[s]||0)+1})});
      var win=0, winSyms={};
      Object.keys(OLY_PAY).forEach(function(s){
        var n=counts[s]||0;
        if(n>=8){
          win+=n>=12?OLY_PAY[s][2]:(n>=10?OLY_PAY[s][1]:OLY_PAY[s][0]);
          winSyms[s]=true;
        }
      });
      if(win<=0) break;
      var orb=0;
      if(Math.random()<0.12) orb=[2,2,3,3,4,5,6,8,10,15][Math.floor(Math.random()*10)];
      if(fs){
        globalMult+=orb;
        win*=Math.max(1,globalMult);
        $("olyMultVal").textContent="GLOBAL ×"+Math.max(1,globalMult);
      }else if(orb){
        win*=orb;
        $("olyMultVal").textContent="ORB ×"+orb;
      }else{
        $("olyMultVal").textContent="—";
      }
      total+=win;
      olyRender(grid,false,winSyms);
      if(orb){
        var stage=$("olyStage"), pop=document.createElement("div");
        pop.className="orb-pop"; pop.textContent="×"+orb;
        pop.style.left=(18+Math.random()*58)+"%"; pop.style.top=(24+Math.random()*30)+"%";
        stage.appendChild(pop);
        setTimeout(function(){pop.remove()},1100);
        PX.beep(1174,.2,"triangle");
      }else PX.beep(780+tumbles*70,.13,"triangle");
      if(window.__olyWinTick) window.__olyWinTick(total);
      await delay(720);
      for(var c2=0;c2<6;c2++){
        var kept=grid[c2].filter(function(s){return !winSyms[s]});
        while(kept.length<5) kept.unshift(olyCell());
        grid[c2]=kept;
      }
      olyRender(grid,true);
      tumbles++;
      await delay(420);
      if(tumbles>40) break;
    }
    var fsWon=0;
    if(scat>=4){
      total+=scat===4?3:(scat===5?5:50);
      fsWon=15;
    }
    return {raw:total,fsWon:fsWon,scat:scat,globalMult:globalMult};
  }
  async function olyPlay(stake,betForPayout,buyBonus){
    olyBusy=true;
    var btn=$("olyBtn"), spin=$("olySpin"), settled=false;
    try{
    btn.disabled=true; spin.disabled=true; spin.classList.add("spinning");
    PX.hideBanner($("olyBanner"));
    $("olyWin").textContent="৳0.00";
    $("olyMultVal").textContent="—";
    var sc=scale(0.80), totalRaw=0, globalMult=0;
    function showWin(raw){ $("olyWin").textContent=fmt(raw*betForPayout*sc); }
    window.__olyWinTick=function(raw){ showWin(totalRaw+raw); };
    var fsLeft=buyBonus?15:0, fsPlayed=0;
    if(!buyBonus){
      var res=await olyOneSpin(false,0);
      totalRaw+=res.raw; showWin(totalRaw);
      if(res.fsWon){ fsLeft+=res.fsWon; PX.toast("🌩️ "+res.scat+" SCATTER — "+res.fsWon+" FREE SPINS!"); PX.sfx("olympus","scatter"); }
    }else PX.toast("🎁 BUY BONUS — 15 FREE SPINS!");
    while(fsLeft>0){
      fsLeft--; fsPlayed++;
      $("olyFs").textContent="🎁 FREE SPIN "+fsPlayed+" • "+fsLeft+" left • global multiplier ×"+Math.max(1,globalMult);
      var fres=await olyOneSpin(true,globalMult);
      globalMult=fres.globalMult;
      totalRaw+=fres.raw; showWin(totalRaw);
      if(fres.fsWon){ fsLeft+=fres.fsWon; PX.toast("🌩️ Retrigger +"+fres.fsWon+" FREE SPINS!"); }
      await delay(260);
    }
    $("olyFs").textContent=fsPlayed?("🎁 Free spins finished: "+fsPlayed+" spins • final global ×"+Math.max(1,globalMult)):"";
    var pay=Math.floor(totalRaw*betForPayout*sc*100)/100;
    settleGame(stake,pay,"olympus"); settled=true;
    if(pay>stake){
      PX.banner($("olyBanner"),true,"⚡ WIN! "+winText(pay,stake)+(fsPlayed?" (incl. "+fsPlayed+" free spins)":""));
      PX.beep(880,.2,"triangle"); setTimeout(function(){PX.beep(1319,.24,"triangle")},130);
      PX.toast("New JILI Super Elements: "+fmt(pay)+" back — profit "+PX.signed(pay-stake));
    }else if(pay>0){
      PX.banner($("olyBanner"),false,"Returned "+fmt(pay)+" of "+fmt(stake)+" stake (net −"+fmt(stake-pay)+").");
    }else{
      PX.banner($("olyBanner"),false,"No 8-of-a-kind this spin — lost "+fmt(stake)+".");
      PX.beep(160,.28,"sawtooth");
    }
    }catch(e){
      if(!settled){ try{ settleGame(stake,stake,"olympus"); }catch(_e){} }
      try{ PX.banner($("olyBanner"),false,"Spin interrupted — stake "+fmt(stake)+" refunded."); }catch(_e){}
    }finally{
      olyBusy=false; if(btn)btn.disabled=false; if(spin){spin.disabled=false;spin.classList.remove("spinning");}
      syncBalLvl("oly");
    }
  }
  interceptBtn("olyBtn",function(){
    if(olyBusy) return;
    var amt=PX.takeBet($("olyBet")); if(!amt) return;
    olyPlay(amt,amt,false);
  });
  $("olyBuy").addEventListener("click",function(){
    if(olyBusy) return;
    var bet=olyBetVal();
    if(!(bet>0)){ PX.toast("Enter a valid bet amount"); return; }
    var input=$("olyBet"), old=input.value;
    input.value=bet*60; input.dataset.buyCost="1";
    var cost=PX.takeBet(input);
    delete input.dataset.buyCost;
    input.value=old; syncOlyBet();
    if(!cost) return;
    olyPlay(cost,bet,true);
  });
})();

/* ================================================================
   NEW JET — AUTO round loop: waiting(countdown) -> flying -> crashed
   -> waiting... Runs continuously with or without a bet, no start
   button. Bet in countdown joins round; bet in flight queues next;
   cancel before takeoff refunds; cash out in flight; auto-bet +
   auto-cash-out supported. Stake debited via PX.takeBet (server
   bet_start), settled once via settleGame (server bet_settle).
================================================================ */
(function buildJetx(){
  if(!window.__ngSym3){window.__ngSym3=new Image();window.__ngSym3.src="art/sym3.webp?v=20261221cg";}
  var sec=stageSection("view-jetx"); if(!sec) return;
  sec.innerHTML='<div class="ostage jetx2-stage">'+
   '<div class="jetx-hist" id="jetxHist"></div>'+
   '<div style="position:relative"><canvas id="jetxCanvas" width="720" height="250" style="width:100%;height:auto;display:block"></canvas>'+
   '<div class="stage-center"><div class="big-mult white mono" id="jetxMult">1.00×</div><div class="stage-sub" id="jetxSub">Next round starting…</div></div></div>'+
   '<div style="padding:0 14px"><div class="result-banner" id="jetxBanner"></div></div>'+
   '<div class="jetx-live"><div style="font-size:10.5px;font-weight:900;letter-spacing:.12em;color:#93a1c0;margin-bottom:4px">LIVE BETS <span style="color:#ffd97a">(PLAYERS)</span></div><div id="jetxLive"></div></div>'+
   '</div>';
  var hist=Array.from({length:40},function(){var r=Math.random();return Math.max(1,Math.floor((0.97/(1-r))*100)/100)});
  function renderHist(){
    var el=$("jetxHist"); if(!el) return;
    var expanded=el.classList.contains("expanded");
    el.innerHTML='<div class="hist-odds">'+
     hist.slice(0,30).map(function(m){
       var cls=m<2?"low":(m<5?"mid":"high");
       return '<span class="odds '+cls+'">'+m.toFixed(2)+'×</span>';
     }).join("")+'</div><button type="button" class="hist-expand" aria-label="Expand round history" aria-expanded="'+expanded+'">'+(expanded?"⌃":"⌄")+'</button>';
    var btn=el.querySelector(".hist-expand");
    if(btn)btn.onclick=function(ev){ev.stopPropagation();el.classList.toggle("expanded");renderHist();};
  }
  renderHist();
  var names=["Rahim***","Karim***","Sakib***","Nusrat***","Tanvir***","Mim***","Arif***","Sumon***","Hasan***","Priya***"];
  var jetx={phase:"waiting",bet:0,betActive:false,cashed:false,queued:false,mult:1,crash:1,start:0,waitEnds:0,timer:null,autoBet:false,live:[]};
  try{jetx.autoBet=localStorage.getItem("ng_jet_autobet")==="1"}catch(e){}
  function makeLive(){
    jetx.live=names.slice(0,6).map(function(n){
      var pool=[10,20,50,100,200,500,1000,2000,5000,10000,15000,20000];
      return {name:n,bet:pool[Math.floor(Math.random()*pool.length)],target:Math.floor((1.2+Math.random()*Math.random()*6)*100)/100,cashed:false,dead:false};
    });
  }
  function renderLive(){
    var rows="";
    if(jetx.betActive){
      var st=jetx.cashed?"cashed "+fmt(jetx.bet*jetx.cashMult):(jetx.phase==="flying"?"flying…":(jetx.phase==="crashed"?"lost":"waiting"));
      rows+='<div class="lr"><span style="color:#ffd97a;font-weight:800">★ YOU</span><span>'+fmt(jetx.bet)+'</span><b>'+st+'</b></div>';
    }
    rows+=jetx.live.map(function(b){
      var status=b.cashed?("cashed "+fmt(b.bet*b.target)):(b.dead?"lost":(jetx.phase==="flying"?"flying…":"waiting"));
      return '<div class="lr"><span>'+b.name+'</span><span>'+fmt(b.bet)+' @ '+b.target.toFixed(2)+'×</span><b>'+status+'</b></div>';
    }).join("");
    var el=$("jetxLive"); if(el)el.innerHTML=rows;
  }
  function crashPoint(){
    var e=PX.houseEdge(),r=Math.random();
    if(r<e) return 1;
    var c=Math.floor(((1-e)/(1-r))*100)/100;
    return Math.min(Math.max(c,1),PX.capMult());
  }
  function drawGraph(mult,crashed){
    var cv=$("jetxCanvas"); if(!cv) return;
    var ctx=cv.getContext("2d"),W=cv.width,H=cv.height;
    ctx.clearRect(0,0,W,H);
    var grad=ctx.createRadialGradient(W*0.2,0,60,W*0.2,0,640);
    grad.addColorStop(0,"#0c4a6e"); grad.addColorStop(1,"#020617");
    ctx.fillStyle=grad; ctx.fillRect(0,0,W,H);
    ctx.fillStyle="rgba(255,255,255,.75)";
    for(var i=0;i<46;i++){var sx=(i*173)%W,sy=(i*97)%(H-40);ctx.globalAlpha=0.25+((i*37)%60)/100;ctx.fillRect(sx,sy,2,2);}
    ctx.globalAlpha=1;
    ctx.strokeStyle="rgba(147,161,192,.22)"; ctx.lineWidth=1;
    for(var g=1;g<5;g++){ctx.beginPath();ctx.moveTo(44,H*g/5);ctx.lineTo(W-14,H*g/5);ctx.stroke();ctx.beginPath();ctx.moveTo(44+(W-58)*g/5,12);ctx.lineTo(44+(W-58)*g/5,H-26);ctx.stroke();}
    var t=Math.log(Math.max(1,mult))/0.22;
    var maxT=Math.max(6,t*1.18),maxM=Math.max(2.4,mult*1.25);
    function X(tt){return 44+(W-130)*(tt/maxT)}
    function Y(mm){return (H-26)-(H-70)*((mm-1)/(maxM-1))}
    /* trail */
    ctx.beginPath(); var steps=64;
    for(var s=0;s<=steps;s++){var tt=t*s/steps,mm=Math.exp(0.22*tt);if(s===0)ctx.moveTo(X(0),Y(1));else ctx.lineTo(X(tt),Y(mm));}
    ctx.strokeStyle=crashed?"#ff3b5c":"#2bf598";ctx.lineWidth=5;ctx.lineJoin="round";ctx.lineCap="round";
    ctx.shadowColor=crashed?"rgba(255,59,92,.85)":"rgba(43,245,152,.85)";ctx.shadowBlur=16;ctx.stroke();ctx.shadowBlur=0;
    ctx.lineTo(X(t),H-26);ctx.lineTo(X(0),H-26);ctx.closePath();
    ctx.fillStyle=crashed?"rgba(255,59,92,.14)":"rgba(43,245,152,.14)";ctx.fill();
    /* rocket: large, clamped fully inside stage, launch-pad when waiting */
    var hx,hy;
    if(jetx.phase==="waiting"){hx=92;hy=H-58+Math.sin(Date.now()/280)*4;}
    else{hx=Math.max(72,Math.min(W-72,X(t)+18));hy=Math.max(72,Math.min(H-72,Y(mult)-10));}
    ctx.save();ctx.translate(hx,hy);ctx.rotate(crashed?0.9:(jetx.phase==="waiting"?-0.35:-0.55));
    ctx.shadowColor="rgba(255,157,46,.9)";ctx.shadowBlur=22;
    if(window.__ngSym3&&window.__ngSym3.complete&&window.__ngSym3.naturalWidth){
      var cell=crashed?11:10,cw=window.__ngSym3.naturalWidth/6,ch=window.__ngSym3.naturalHeight/4;
      ctx.drawImage(window.__ngSym3,(cell%6)*cw,Math.floor(cell/6)*ch,cw,ch,-70,-70,140,140);
    }else{ctx.font="64px serif";ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillText(crashed?"💥":"🚀",0,0);}
    ctx.restore();
    ctx.fillStyle="#93a1c0";ctx.font="700 12px Barlow, sans-serif";ctx.textAlign="left";
    ctx.fillText("1.00×",6,H-30);ctx.fillText(maxM.toFixed(1)+"×",6,20);
  }
  function setBtn(){
    var b=$("jetxBtn"); if(!b)return;
    if(jetx.phase==="waiting"){
      if(jetx.betActive){b.textContent="✕ CANCEL BET — REFUND "+fmt(jetx.bet);b.className="btn btn-amber action-btn";}
      else{b.textContent="BET";b.className="btn btn-green action-btn";}
      b.disabled=false;
    }else if(jetx.phase==="flying"){
      if(jetx.betActive&&!jetx.cashed){b.textContent="CASH OUT "+fmt(jetx.bet*jetx.mult);b.className="btn btn-amber action-btn";b.disabled=false;}
      else if(jetx.betActive){b.textContent="✓ CASHED OUT "+jetx.cashMult.toFixed(2)+"×";b.className="btn btn-green action-btn";b.disabled=true;}
      else{b.textContent=jetx.queued?"✓ QUEUED FOR NEXT ROUND — TAP TO CANCEL":"BET NEXT ROUND";b.className="btn btn-ghost action-btn";b.disabled=false;}
    }else{b.textContent="CRASHED — NEXT ROUND SOON";b.className="btn btn-red action-btn";b.disabled=true;}
  }
  function placeBet(){
    if(jetx.betActive)return false;
    var amt=PX.takeBet($("jetxBet")); if(!amt)return false;
    jetx.bet=amt;jetx.betActive=true;jetx.cashed=false;jetx.cashMult=0;
    PX.hideBanner($("jetxBanner"));setBtn();renderLive();
    return true;
  }
  function startWaiting(){
    jetx.phase="waiting";jetx.mult=1;jetx.bet=0;jetx.betActive=false;jetx.cashed=false;
    jetx.waitEnds=Date.now()+5000;
    makeLive();renderLive();
    $("jetxMult").textContent="1.00×";$("jetxMult").className="big-mult white mono";
    if(jetx.queued){jetx.queued=false;placeBet();}
    else if(jetx.autoBet){placeBet();}
    setBtn();drawGraph(1,false);
  }
  function startFlying(){
    jetx.phase="flying";jetx.crash=crashPoint();jetx.start=Date.now();jetx.mult=1;
    $("jetxSub").textContent="Rocket উড়ছে… cash out করুন!";
    PX.sfx("jetx","launch");setBtn();renderLive();
  }
  function finishCrash(){
    jetx.phase="crashed";jetx.mult=jetx.crash;
    $("jetxMult").textContent=jetx.crash.toFixed(2)+"× 💥";
    $("jetxMult").className="big-mult red mono";
    $("jetxSub").textContent="Crash! Next round starting…";
    drawGraph(jetx.crash,true);
    hist.unshift(jetx.crash);if(hist.length>60)hist.pop();renderHist();
    jetx.live.forEach(function(b){if(!b.cashed)b.dead=true});
    if(jetx.betActive&&!jetx.cashed){
      settleGame(jetx.bet,0,"jetx");
      PX.banner($("jetxBanner"),false,"💥 Rocket crashed at "+jetx.crash.toFixed(2)+"× — lost "+fmt(jetx.bet)+".");
    }
    PX.sfx("jetx","crash");setBtn();renderLive();
    setTimeout(startWaiting,2800);
  }
  function cashOut(){
    if(jetx.phase!=="flying"||!jetx.betActive||jetx.cashed||jetx.mult>jetx.crash)return;
    jetx.cashed=true;jetx.cashMult=Math.floor(jetx.mult*100)/100;
    var pay=Math.floor(jetx.bet*jetx.cashMult*100)/100;
    settleGame(jetx.bet,pay,"jetx");
    PX.banner($("jetxBanner"),true,"✅ Cashed out at "+jetx.cashMult.toFixed(2)+"× — "+winText(pay,jetx.bet)+".");
    PX.sfx("jetx","cashout");
    PX.toast("New Jet: "+fmt(pay)+" back — profit "+PX.signed(pay-jetx.bet));
    setBtn();renderLive();
  }
  /* auto-bet toggle injected beside auto cash-out input */
  (function(){
    var auto=$("jetxAuto"); if(!auto||$("jetxAutoBetToggle"))return;
    var row=document.createElement("div");row.className="switch-row";
    row.innerHTML='<span>Auto-bet</span><button type="button" class="toggle'+(jetx.autoBet?" on":"")+'" id="jetxAutoBetToggle" aria-label="Toggle auto-bet"><span class="toggle-knob"></span></button>';
    auto.parentNode.insertBefore(row,auto.nextSibling);
    row.querySelector(".toggle").addEventListener("click",function(){
      jetx.autoBet=!jetx.autoBet;this.classList.toggle("on",jetx.autoBet);
      try{localStorage.setItem("ng_jet_autobet",jetx.autoBet?"1":"0")}catch(e){}
      PX.toast(jetx.autoBet?"Auto-bet ON":"Auto-bet OFF");
      if(jetx.autoBet&&jetx.phase==="waiting")placeBet();
    });
  })();
  $("jetxBtn").onclick=function(){
    if(jetx.phase==="waiting"){
      if(jetx.betActive){ /* cancel before takeoff: full refund */
        var amt=jetx.bet;jetx.betActive=false;jetx.bet=0;
        if(PX.rawAdjust)PX.rawAdjust(amt);
        if(window.__ngCancelBet)window.__ngCancelBet(amt,"jetx");
        PX.toast("Bet cancelled — "+fmt(amt)+" refunded");setBtn();renderLive();
      }else placeBet();
    }else if(jetx.phase==="flying"){
      if(jetx.betActive&&!jetx.cashed)cashOut();
      else if(!jetx.betActive){jetx.queued=!jetx.queued;PX.toast(jetx.queued?"Queued for next round":"Queue cancelled");setBtn();}
    }
  };
  /* continuous auto loop */
  startWaiting();
  jetx.timer=setInterval(function(){
    if(jetx.phase==="waiting"){
      var left=Math.max(0,jetx.waitEnds-Date.now());
      $("jetxSub").textContent="Starting in "+(left/1000).toFixed(1)+"s — place your bet";
      drawGraph(1,false);
      if(left<=0)startFlying();
    }else if(jetx.phase==="flying"){
      var t=(Date.now()-jetx.start)/1000;
      jetx.mult=Math.exp(0.22*t);
      var auto=parseFloat($("jetxAuto").value);
      if(jetx.betActive&&!jetx.cashed&&!isNaN(auto)&&auto>=1.01&&auto<=jetx.crash&&jetx.mult>=auto){
        jetx.mult=auto;cashOut();jetx.mult=Math.exp(0.22*t);
      }
      jetx.live.forEach(function(b){if(!b.cashed&&jetx.mult>=b.target&&b.target<jetx.crash)b.cashed=true});
      if(jetx.mult>=jetx.crash){finishCrash();return;}
      $("jetxMult").textContent=jetx.mult.toFixed(2)+"×";
      $("jetxMult").className="big-mult green mono";
      if($("jetxCash"))$("jetxCash").textContent=jetx.betActive?fmt(jetx.bet*jetx.mult):fmt(0);
      drawGraph(jetx.mult,false);renderLive();setBtn();
    }
  },60);
  window.__jetxState=function(){return {phase:jetx.phase,mult:jetx.mult,betActive:jetx.betActive,queued:jetx.queued}};
})();

/* ================================================================
   NEW BACCARAT LIVE — felt table, betting spots, bead road,
   animated deal, full banker tableau
================================================================ */
(function buildBacc(){
  var sec=stageSection("view-baccarat"); if(!sec) return;
  sec.innerHTML='<div class="felt" id="baccTable">'+
   '<div style="text-align:center;color:#ffd900;font-weight:900;letter-spacing:.14em;font-size:12.5px">LIVE TABLE</div>'+
   '<div class="bacc-hands"><div><div style="font-weight:900">PLAYER<span class="score-badge mono" id="baccPScore">—</span></div><div id="baccPCards" style="margin-top:8px"><span class="mini-card card-back">🂠</span><span class="mini-card card-back">🂠</span></div></div>'+
   '<div style="font-size:26px;font-weight:900;align-self:center;color:#ffd900">VS</div>'+
   '<div><div style="font-weight:900">BANKER<span class="score-badge mono" id="baccBScore">—</span></div><div id="baccBCards" style="margin-top:8px"><span class="mini-card card-back">🂠</span><span class="mini-card card-back">🂠</span></div></div></div>'+
   '<div id="baccMsg" style="margin-top:12px;font-weight:800;color:#e7fff3;text-align:center">Bet বসিয়ে DEAL চাপুন</div>'+
   '<div class="spot-row"><button type="button" class="spot sel" id="spotPlayer">PLAYER<small id="spotPlayerPay">2.00×</small></button>'+
   '<button type="button" class="spot" id="spotTie">TIE<small id="spotTiePay">8.00×</small></button>'+
   '<button type="button" class="spot" id="spotBanker">BANKER<small id="spotBankerPay">1.95×</small></button></div>'+
   '<div class="spot-row"><button type="button" class="spot" id="spotPpair">PLAYER PAIR<small id="spotPpairPay">12.00×</small></button>'+
   '<button type="button" class="spot" id="spotBpair">BANKER PAIR<small id="spotBpairPay">12.00×</small></button></div>'+
   '<div class="road" id="baccRoad"><span class="rl">BEAD ROAD</span></div>'+
   '</div><div style="padding:12px 14px"><div class="result-banner" id="baccBanner"></div></div>';
  function cardHTML(c){
    var red=(c.suit==="♥"||c.suit==="♦");
    return '<span class="mini-card deal-card'+(red?" red":"")+'"><b class="mc-rank">'+c.label+'</b>'+suitSym(c.suit)+'</span>';
  }
  function drawCard(){
    var ranks=[{v:1,l:"A"},{v:2,l:"2"},{v:3,l:"3"},{v:4,l:"4"},{v:5,l:"5"},{v:6,l:"6"},{v:7,l:"7"},{v:8,l:"8"},{v:9,l:"9"},{v:0,l:"10"},{v:0,l:"J"},{v:0,l:"Q"},{v:0,l:"K"}];
    var suits=["♠","♥","♦","♣"];
    var r=ranks[Math.floor(Math.random()*ranks.length)];
    return {val:r.v,label:r.l,suit:suits[Math.floor(Math.random()*4)]};
  }
  function score(cards){var s=0;cards.forEach(function(c){s+=c.val});return s%10}
  var pick="player", busy=false, road=[];
  function syncPick(p){
    pick=p;
    ["Player","Banker","Tie","Ppair","Bpair"].forEach(function(n){
      var spot=$("spot"+n); if(spot) spot.classList.toggle("sel",n.toLowerCase()===p);
    });
    var map={player:"baccPickPlayer",banker:"baccPickBanker",tie:"baccPickTie"};
    Object.keys(map).forEach(function(k){
      var el=$(map[k]); if(el) el.className="bet-opt"+(k===p?(k==="player"?" sel-green":(k==="banker"?" sel-red":" sel-black")):"");
    });
    var sc=scale(0.989);
    if($("spotPlayerPay")){$("spotPlayerPay").textContent=(2*sc).toFixed(2)+"×";$("spotBankerPay").textContent=(1.95*sc).toFixed(2)+"×";$("spotTiePay").textContent=(8*scale(0.7634)).toFixed(2)+"×";if($("spotPpairPay")){$("spotPpairPay").textContent=(12*scale(0.896)).toFixed(2)+"×";$("spotBpairPay").textContent=(12*scale(0.896)).toFixed(2)+"×";}}
  }
  function setSpotsDisabled(dis){
    ["spotPlayer","spotBanker","spotTie","spotPpair","spotBpair","baccPickPlayer","baccPickBanker","baccPickTie"].forEach(function(id){
      var el=$(id); if(el) el.disabled=dis;
    });
  }
  $("spotPlayer").addEventListener("click",function(){if(!busy)syncPick("player")});
  $("spotBanker").addEventListener("click",function(){if(!busy)syncPick("banker")});
  $("spotTie").addEventListener("click",function(){if(!busy)syncPick("tie")});
  $("spotPpair").addEventListener("click",function(){if(!busy)syncPick("ppair")});
  $("spotBpair").addEventListener("click",function(){if(!busy)syncPick("bpair")});
  ["baccPickPlayer","baccPickBanker","baccPickTie"].forEach(function(id){
    var el=$(id); if(!el) return;
    el.onclick=function(){ if(!busy) syncPick(id.replace("baccPick","").toLowerCase()); };
  });
  syncPick("player");
  var edgeEl=$("edgeRange"); if(edgeEl) edgeEl.addEventListener("input",function(){syncPick(pick)});
  function renderRoad(){
    $("baccRoad").innerHTML='<span class="rl">BEAD ROAD</span>'+road.slice(-24).map(function(w){
      return '<i class="'+w+'">'+w+'</i>';
    }).join("");
  }
  $("baccBtn").onclick=async function(){
    if(busy) return;
    var amt=PX.takeBet($("baccBet")); if(!amt) return;
    var betPick=pick;
    busy=true; setSpotsDisabled(true);
    var btn=$("baccBtn"); btn.disabled=true; btn.textContent="DEALING…";
    PX.hideBanner($("baccBanner"));
    ["spotPlayer","spotBanker","spotTie","spotPpair","spotBpair"].forEach(function(id){$(id).classList.remove("won")});
    var pc=[drawCard(),drawCard()], bc=[drawCard(),drawCard()];
    $("baccPCards").innerHTML='<span class="mini-card card-back">🂠</span><span class="mini-card card-back">🂠</span>';
    $("baccBCards").innerHTML='<span class="mini-card card-back">🂠</span><span class="mini-card card-back">🂠</span>';
    $("baccPScore").textContent="—"; $("baccBScore").textContent="—";
    $("baccMsg").textContent="Cards dealing…";
    await delay(520);
    $("baccPCards").innerHTML=pc.map(cardHTML).join("");
    $("baccPScore").textContent=score(pc);
    PX.beep(620,.09,"triangle");
    await delay(520);
    $("baccBCards").innerHTML=bc.map(cardHTML).join("");
    $("baccBScore").textContent=score(bc);
    PX.beep(560,.09,"triangle");
    await delay(560);
    var ps=score(pc), bs=score(bc), natural=(ps>=8||bs>=8), pThird=null;
    if(!natural){
      if(ps<=5){
        pThird=drawCard(); pc.push(pThird); ps=score(pc);
        $("baccPCards").innerHTML=pc.map(cardHTML).join("");
        $("baccPScore").textContent=ps;
        $("baccMsg").textContent="Player draws third card…";
        PX.beep(620,.09,"triangle");
        await delay(620);
      }
      var bankerDraws;
      if(!pThird) bankerDraws=bs<=5;
      else{
        var v=pThird.val;
        if(bs<=2) bankerDraws=true;
        else if(bs===3) bankerDraws=v!==8;
        else if(bs===4) bankerDraws=v>=2&&v<=7;
        else if(bs===5) bankerDraws=v>=4&&v<=7;
        else if(bs===6) bankerDraws=v===6||v===7;
        else bankerDraws=false;
      }
      if(bankerDraws){
        bc.push(drawCard()); bs=score(bc);
        $("baccBCards").innerHTML=bc.map(cardHTML).join("");
        $("baccBScore").textContent=bs;
        $("baccMsg").textContent="Banker draws third card…";
        PX.beep(560,.09,"triangle");
        await delay(620);
      }
    }
    var winner=ps>bs?"player":(bs>ps?"banker":"tie");
    road.push(winner==="player"?"P":(winner==="banker"?"B":"T"));
    renderRoad();
    var spotId=winner==="player"?"spotPlayer":(winner==="banker"?"spotBanker":"spotTie");
    $(spotId).classList.add("won");
    $("baccMsg").textContent=natural?("NATURAL "+Math.max(ps,bs)+" — "+winner.toUpperCase()+" WINS!"):(winner==="tie"?"TIE "+ps+" — "+bs:winner.toUpperCase()+" WINS "+Math.max(ps,bs)+" vs "+Math.min(ps,bs));
    var pairWin=(betPick==="ppair"&&pc[0].label===pc[1].label)||(betPick==="bpair"&&bc[0].label===bc[1].label);
    var mult=(betPick==="ppair"||betPick==="bpair")?12*scale(0.896):(winner==="tie"?8*scale(0.7634):(winner==="player"?2:1.95)*scale(0.989));
    if(pairWin||((betPick!=="ppair"&&betPick!=="bpair")&&winner===betPick)){
      var pay=Math.floor(amt*mult*100)/100;
      PX.settleBet(amt,pay,true);
      PX.banner($("baccBanner"),true,"🎉 "+winner.toUpperCase()+" জিতেছে! "+winText(pay,amt)+".");
      PX.beep(880,.2,"triangle");
      PX.toast("Baccarat: "+fmt(pay)+" back — profit "+PX.signed(pay-amt));
    }else if(winner==="tie"&&betPick!=="tie"&&betPick!=="ppair"&&betPick!=="bpair"){
      PX.settleBet(amt,amt,true);
      PX.banner($("baccBanner"),true,"Tie — bet পুরো ফেরত: "+fmt(amt)+".");
    }else{
      PX.settleBet(amt,0,true);
      PX.banner($("baccBanner"),false,winner.toUpperCase()+" জিতেছে — হারলেন "+fmt(amt)+".");
      PX.beep(160,.3,"sawtooth");
    }
    busy=false; setSpotsDisabled(false); btn.disabled=false; btn.textContent="DEAL CARDS";
  };
})();

/* ================================================================
   NEW ROULETTE — European 37-pocket wheel + betting table
================================================================ */
(function buildRoulette(){
  var sec=stageSection("view-roulette"); if(!sec) return;
  var ORDER=[0,32,15,19,4,21,2,25,17,34,6,27,13,36,11,30,8,23,10,5,24,16,33,1,20,14,31,9,22,18,29,7,28,12,35,3,26];
  var REDS={1:1,3:1,5:1,7:1,9:1,12:1,14:1,16:1,18:1,19:1,21:1,23:1,25:1,27:1,30:1,32:1,34:1,36:1};
  function colorOf(n){return n===0?"g":(REDS[n]?"r":"b")}
  sec.innerHTML='<div class="ostage" style="background:radial-gradient(700px 400px at 50% 0%,#14532d,#052e16 65%)">'+
   '<div class="roul-hist" id="roulHist"><span style="font-size:10.5px;font-weight:900;letter-spacing:.12em;color:#b7e4c7">LAST NUMBERS</span></div>'+
   '<div class="wheel-wrap"><div class="wheel-pointer"></div><svg id="roulWheelSvg" viewBox="0 0 300 300" role="img" aria-label="European roulette wheel" style="width:min(300px,78vw);height:auto;transition:transform 4.2s cubic-bezier(.12,.8,.08,1);filter:drop-shadow(0 14px 26px rgba(0,0,0,.5))"></svg></div>'+
   '<div style="text-align:center;font-weight:900;color:#fef9c3" id="roulPickLabel">Bet: RED — pays '+(2*scale(0.973)).toFixed(2)+'×</div>'+
   '<div class="roul-table" id="roulTable"></div>'+
   '<div class="roul-out" id="roulOut"></div>'+
   '<div style="padding:0 14px 14px"><div class="result-banner" id="rouletteBanner"></div></div>'+
   '</div>';
  (function buildWheel(){
    var svg=$("roulWheelSvg"), html="", seg=360/ORDER.length;
    ORDER.forEach(function(n,i){
      var col=colorOf(n);
      var fill=col==="g"?"#0f8a4d":(col==="r"?"#b30d2e":"#1f2937");
      var a0=(i*seg-90)*Math.PI/180,a1=((i+1)*seg-90)*Math.PI/180,R=148,r0=108;
      var x0=150+R*Math.cos(a0),y0=150+R*Math.sin(a0),x1=150+R*Math.cos(a1),y1=150+R*Math.sin(a1);
      var x2=150+r0*Math.cos(a1),y2=150+r0*Math.sin(a1),x3=150+r0*Math.cos(a0),y3=150+r0*Math.sin(a0);
      html+='<path d="M'+x0.toFixed(1)+' '+y0.toFixed(1)+' A'+R+' '+R+' 0 0 1 '+x1.toFixed(1)+' '+y1.toFixed(1)+' L'+x2.toFixed(1)+' '+y2.toFixed(1)+' A'+r0+' '+r0+' 0 0 0 '+x3.toFixed(1)+' '+y3.toFixed(1)+' Z" fill="'+fill+'" stroke="#d9c27a" stroke-width="1"/>';
      var am=((i+0.5)*seg-90)*Math.PI/180,tx=150+128*Math.cos(am),ty=150+128*Math.sin(am);
      html+='<text x="'+tx.toFixed(1)+'" y="'+ty.toFixed(1)+'" fill="#fff" font-size="11" font-weight="800" text-anchor="middle" dominant-baseline="middle" transform="rotate('+((i+0.5)*seg).toFixed(1)+' '+tx.toFixed(1)+' '+ty.toFixed(1)+')">'+n+'</text>';
    });
    html+='<circle cx="150" cy="150" r="104" fill="#0a2e1c" stroke="#d9c27a" stroke-width="3"/>';
    html+='<circle cx="150" cy="150" r="34" fill="#b8860b" stroke="#fff3a3" stroke-width="2"/>';
    html+='<text x="150" y="146" text-anchor="middle" fill="#fff" font-weight="900" font-size="14">NEW</text>';
    html+='<text x="150" y="164" text-anchor="middle" fill="#fef9c3" font-weight="800" font-size="11">ROULETTE</text>';
    svg.innerHTML=html;
  })();
  var pick={type:"red",n:null}, spinning=false, angle=0, hist=[];
  var OUTSIDE=[
    ["red","🔴 RED",2],["black","⚫ BLACK",2],["odd","ODD",2],["even","EVEN",2],
    ["low","1–18",2],["high","19–36",2],["dozen1","1st 12",3],["dozen2","2nd 12",3],["dozen3","3rd 12",3],["col1","COLUMN 1",3],["col2","COLUMN 2",3],["col3","COLUMN 3",3]
  ];
  function pickLabel(){
    var sc=scale(0.973);
    if(pick.type==="straight") return "Bet: NUMBER "+pick.n+" — pays "+(36*sc).toFixed(2)+"×";
    var o=OUTSIDE.filter(function(x){return x[0]===pick.type})[0];
    return "Bet: "+(o?o[1]:pick.type.toUpperCase())+" — pays "+((o?o[2]:2)*sc).toFixed(2)+"×";
  }
  function syncPickUI(){
    $("roulPickLabel").textContent=pickLabel();
    document.querySelectorAll("#roulTable .roul-num").forEach(function(b){
      b.classList.toggle("sel",pick.type==="straight"&&parseInt(b.getAttribute("data-n"),10)===pick.n);
    });
    document.querySelectorAll("#roulOut button").forEach(function(b){
      b.classList.toggle("sel",b.getAttribute("data-type")===pick.type);
    });
  }
  var table=$("roulTable");
  var zeroBtn=document.createElement("button");
  zeroBtn.type="button"; zeroBtn.className="roul-num g"; zeroBtn.textContent="0";
  zeroBtn.setAttribute("data-n","0"); zeroBtn.style.gridColumn="span 12";
  zeroBtn.addEventListener("click",function(){pick={type:"straight",n:0};syncPickUI();PX.beep(600,.07,"triangle")});
  table.appendChild(zeroBtn);
  for(var n=1;n<=36;n++){
    (function(num){
      var b=document.createElement("button");
      b.type="button"; b.className="roul-num "+colorOf(num); b.textContent=num;
      b.setAttribute("data-n",num);
      b.addEventListener("click",function(){pick={type:"straight",n:num};syncPickUI();PX.beep(600,.07,"triangle")});
      table.appendChild(b);
    })(n);
  }
  var out=$("roulOut");
  OUTSIDE.forEach(function(o){
    var b=document.createElement("button");
    b.type="button"; b.setAttribute("data-type",o[0]);
    b.innerHTML=o[1]+"<small>pays "+(o[2]*scale(0.973)).toFixed(2)+"×</small>";
    b.addEventListener("click",function(){pick={type:o[0],n:null};syncPickUI();PX.beep(600,.07,"triangle")});
    out.appendChild(b);
  });
  syncPickUI();
  var edgeEl=$("edgeRange");
  if(edgeEl) edgeEl.addEventListener("input",function(){
    document.querySelectorAll("#roulOut button").forEach(function(b,i){
      b.innerHTML=OUTSIDE[i][1]+"<small>pays "+(OUTSIDE[i][2]*scale(0.973)).toFixed(2)+"×</small>";
    });
    syncPickUI();
  });
  /* hide the old colour selector in the aside (table replaces it) */
  ["roptRed","roptGreen","roptBlack"].forEach(function(id){
    var el=$(id); if(el&&el.parentNode&&el.parentNode.parentNode) el.parentNode.parentNode.style.display="none";
  });
  function setTableDisabled(dis){
    document.querySelectorAll("#roulTable button, #roulOut button").forEach(function(b){ b.disabled=dis; });
  }
  function wins(n,p){
    if(p.type==="straight") return n===p.n;
    if(n===0) return false;
    switch(p.type){
      case "red": return colorOf(n)==="r";
      case "black": return colorOf(n)==="b";
      case "odd": return n%2===1;
      case "even": return n%2===0;
      case "low": return n>=1&&n<=18;
      case "high": return n>=19&&n<=36;
      case "dozen1": return n>=1&&n<=12;
      case "dozen2": return n>=13&&n<=24;
      case "dozen3": return n>=25&&n<=36;
      case "col1": return n%3===1;
      case "col2": return n%3===2;
      case "col3": return n%3===0;
    }
    return false;
  }
  function rawMult(p){
    if(p.type==="straight") return 36;
    var o=OUTSIDE.filter(function(x){return x[0]===p.type})[0];
    return o?o[2]:2;
  }
  function renderHist(){
    $("roulHist").innerHTML='<span style="font-size:10.5px;font-weight:900;letter-spacing:.12em;color:#b7e4c7">LAST NUMBERS</span>'+
     hist.slice(0,14).map(function(n){return '<i class="'+colorOf(n)+'">'+n+'</i>'}).join("");
  }
  interceptBtn("rouletteBtn",function(btn){
    if(spinning) return;
    var amt=PX.takeBet($("rouletteBet")); if(!amt) return;
    var betPick={type:pick.type,n:pick.n};
    spinning=true; btn.disabled=true; btn.textContent="SPINNING…"; setTableDisabled(true);
    PX.hideBanner($("rouletteBanner"));
    var winIdx=Math.floor(Math.random()*ORDER.length);
    var n=ORDER[winIdx];
    var seg=360/ORDER.length;
    var targetMod=(360-((winIdx+0.5)*seg))%360;
    var curMod=((angle%360)+360)%360;
    angle+=360*6+(((targetMod-curMod)+360)%360);
    var wheel=$("roulWheelSvg");
    wheel.style.transitionDuration=window.__pxTurbo?"1.5s":"4.2s";
    wheel.style.transform="rotate("+angle+"deg)";
    PX.beep(520,.12,"triangle");
    setTimeout(function(){
      hist.unshift(n); renderHist();
      var colName=n===0?"GREEN":(colorOf(n)==="r"?"RED":"BLACK");
      if(wins(n,betPick)){
        var mult=rawMult(betPick)*scale(0.973);
        var pay=Math.floor(amt*mult*100)/100;
        PX.settleBet(amt,pay,true);
        PX.banner($("rouletteBanner"),true,"🎉 Ball landed on "+n+" ("+colName+") — "+winText(pay,amt)+" ("+mult.toFixed(2)+"×)!");
        PX.beep(880,.2,"triangle");
        PX.toast("Roulette: "+fmt(pay)+" back — profit "+PX.signed(pay-amt));
      }else{
        PX.settleBet(amt,0,true);
        PX.banner($("rouletteBanner"),false,"Ball landed on "+n+" ("+colName+") — your bet lost "+fmt(amt)+".");
        PX.beep(160,.3,"sawtooth");
      }
      spinning=false; btn.disabled=false; btn.textContent="SPIN"; setTableDisabled(false);
    },window.__pxTurbo?1600:4400);
  });
})();

/* ================================================================
   NEW JILI FISHING WAR — swimming fish, cannon, bullets, coins
================================================================ */
(function buildFishing(){
  var sec=stageSection("view-fishing"); if(!sec) return;
  sec.innerHTML='<div class="ostage"><div class="fish2-pond" id="fishPond2">'+
   '<div style="position:absolute;top:10px;left:12px;z-index:3;background:rgba(0,0,0,.55);padding:6px 11px;border-radius:999px;font-size:12.5px;font-weight:800">🎯 মাছে tap = 1 shot = আপনার bet</div>'+
   '<div class="cannon"><div class="cannon-barrel" id="cannonBarrel"></div><div class="cannon-base">'+NGSYM(3,8)+'</div></div>'+
   '</div>'+
   '<div class="stage-bottom" style="background:#082f49">'+balLvlHTML("fish")+
   '<button type="button" class="bet-chip-btn" id="fishBetChip"><small>BET / SHOT</small><span class="mono" id="fishBetVal">৳10</span></button>'+
   '<div class="bal-lvl">LAST CATCH<br><b class="mono" id="fishLast2">৳0.00</b></div></div>'+
   '<div style="padding:0 14px 14px;background:#082f49"><div class="result-banner" id="fishBanner"></div></div></div>';
  var SPECIES=[
    {e:"🐟",sym:0,name:"Small",mult:2,chance:0.72,speed:0.055},
    {e:"🐠",sym:1,name:"Clown",mult:3,chance:0.55,speed:0.07},
    {e:"🐡",sym:2,name:"Puffer",mult:5,chance:0.38,speed:0.045},
    {e:"🦑",sym:3,name:"Squid",mult:8,chance:0.26,speed:0.08},
    {e:"🦈",sym:4,name:"Shark",mult:10,chance:0.20,speed:0.095},
    {e:"🐙",sym:5,name:"Octopus",mult:20,chance:0.09,speed:0.04},
    {e:"🐢",sym:6,name:"Turtle",mult:6,chance:0.32,speed:0.035},
    {e:"🦀",sym:7,name:"Crab",mult:4,chance:0.46,speed:0.06}
  ];
  var pond=$("fishPond2"), fishes=[];
  function fishLabel(sp){
    return NGSYM(3,sp.sym)+sp.name+' <span class="fm">'+(sp.mult*scale(sp.chance*sp.mult)).toFixed(2)+'×</span>';
  }
  SPECIES.forEach(function(sp,i){
    var b=document.createElement("button");
    b.type="button"; b.className="ofish"; b.innerHTML=fishLabel(sp);
    b.setAttribute("aria-label","Shoot "+sp.name);
    pond.appendChild(b);
    var f={sp:sp,el:b,x:6+((i*37)%70),y:8+i*8.5,vx:(Math.random()<0.5?-1:1)*sp.speed,phase:Math.random()*6.28};
    fishes.push(f);
    b.addEventListener("click",function(){ shoot(f); });
  });
  var edgeEl=$("edgeRange");
  if(edgeEl) edgeEl.addEventListener("input",function(){
    fishes.forEach(function(f){ f.el.innerHTML=fishLabel(f.sp); });
  });
  function syncFishBet(){ if($("fishBetVal")) $("fishBetVal").textContent="৳"+(parseFloat($("fishBet").value)||0); }
  $("fishBet").addEventListener("input",syncFishBet); syncFishBet();
  var prevPicked=window.__onBetPicked;
  window.__onBetPicked=function(input,v){ if(prevPicked)prevPicked(input,v); if(input.id==="fishBet") syncFishBet(); };
  $("fishBetChip").addEventListener("click",function(){ openBetPop($("fishBet")); });
  var lastT=performance.now(),pondW=0,pondH=0;
  function swim(now){
    requestAnimationFrame(swim);
    var dt=Math.min(50,now-lastT); lastT=now;
    var view=$("view-fishing");
    if(!view||!view.classList.contains("active")||document.hidden) return;
    if(!pondW||now%1000<17){pondW=pond.clientWidth;pondH=pond.clientHeight;}
    fishes.forEach(function(f){
      f.x+=f.vx*dt*0.06;
      if(f.x<2){f.x=2;f.vx=Math.abs(f.vx)}
      if(f.x>80){f.x=80;f.vx=-Math.abs(f.vx)}
      var bobY=f.y+Math.sin(now/650+f.phase)*2.2;
      /* transform-only swim: no layout thrash (was left/top % every frame) */
      f.el.style.transform="translate3d("+(f.x/100*pondW).toFixed(1)+"px,"+(bobY/100*pondH).toFixed(1)+"px,0)"+(f.vx<0?" scaleX(-1)":"");
    });
  }
  requestAnimationFrame(swim);
  function shoot(f){
    var amt=PX.takeBet($("fishBet")); if(!amt) return;
    var pondRect=pond.getBoundingClientRect();
    var fishRect=f.el.getBoundingClientRect();
    var tx=fishRect.left-pondRect.left+fishRect.width/2;
    var ty=fishRect.top-pondRect.top+fishRect.height/2;
    var cx=pondRect.width/2, cy=pondRect.height-52;
    var ang=Math.atan2(tx-cx,cy-ty)*180/Math.PI;
    $("cannonBarrel").style.transform="rotate("+ang+"deg)";
    PX.beep(980,.07,"square");
    var bullet=document.createElement("div");
    bullet.className="bullet";
    bullet.style.left=(cx-5)+"px"; bullet.style.top=(cy-5)+"px";
    pond.appendChild(bullet);
    var start=performance.now(), dur=260;
    function fly(now){
      var p=Math.min(1,(now-start)/dur);
      bullet.style.left=(cx+(tx-cx)*p-5)+"px";
      bullet.style.top=(cy+(ty-cy)*p-5)+"px";
      if(p<1){ requestAnimationFrame(fly); return; }
      bullet.remove();
      resolveShot(f,amt,tx,ty);
    }
    requestAnimationFrame(fly);
  }
  function resolveShot(f,amt,tx,ty){
    var sp=f.sp;
    if(Math.random()<sp.chance){
      var pay=Math.floor(amt*sp.mult*scale(sp.chance*sp.mult)*100)/100;
      PX.settleBet(amt,pay,true);
      if($("fishLast")) $("fishLast").textContent=fmt(pay);
      $("fishLast2").textContent=fmt(pay);
      PX.banner($("fishBanner"),pay>amt,"🎣 ধরেছেন! "+sp.e+" "+sp.name+" — "+winText(pay,amt)+".");
      PX.beep(880,.16,"triangle");
      for(var i=0;i<6;i++){
        var coin=document.createElement("div");
        coin.className="coin-burst"; coin.innerHTML=NGSYM(1,9);
        coin.style.left=(tx-30+Math.random()*60)+"px";
        coin.style.top=(ty-14+Math.random()*20)+"px";
        coin.style.animationDelay=(i*55)+"ms";
        pond.appendChild(coin);
        (function(el){setTimeout(function(){el.remove()},1300)})(coin);
      }
      var fw=document.createElement("div");
      fw.className="float-win"; fw.textContent="+"+fmt(pay);
      fw.style.left=Math.max(6,tx-34)+"px"; fw.style.top=(ty-30)+"px";
      pond.appendChild(fw);
      setTimeout(function(){fw.remove()},1150);
      f.x=4+Math.random()*74; f.y=9+Math.random()*52;
      f.vx=(Math.random()<0.5?-1:1)*sp.speed;
    }else{
      PX.settleBet(amt,0,true);
      if($("fishLast")) $("fishLast").textContent="৳0.00";
      $("fishLast2").textContent="৳0.00";
      PX.banner($("fishBanner"),false,sp.e+" "+sp.name+" পালিয়ে গেছে! হারলেন "+fmt(amt)+" — আবার shoot করুন।");
      PX.beep(170,.18,"sawtooth");
      f.vx=(f.vx>0?1:-1)*sp.speed*2.1;
      setTimeout(function(){ f.vx=(f.vx>0?1:-1)*sp.speed; },900);
    }
    syncBalLvl("fish");
  }
})();

/* ================================================================
   NEW JILI TEEN PATTI — boot / see / chaal / show / fold
================================================================ */
(function buildTeenPatti(){
  var sec=stageSection("view-teenpatti"); if(!sec) return;
  sec.innerHTML='<div class="tp-table">'+
   '<div style="font-weight:900;letter-spacing:.12em;color:#c4b5fd">DEALER</div>'+
   '<div id="tpDealer" style="margin-top:7px"><span class="mini-card card-back">🂠</span><span class="mini-card card-back">🂠</span><span class="mini-card card-back">🂠</span></div>'+
   '<div id="tpDealerHand" style="color:#ffd900;font-weight:800;margin-top:6px;min-height:22px">—</div>'+
   '<div class="pot-line mono" id="tpPot">POT ৳0.00</div>'+
   '<div style="font-weight:900;letter-spacing:.12em;color:#c4b5fd">YOU</div>'+
   '<div id="tpYou" style="margin-top:7px"><span class="mini-card card-back">🂠</span><span class="mini-card card-back">🂠</span><span class="mini-card card-back">🂠</span></div>'+
   '<div id="tpYouHand" style="color:#ffd900;font-weight:800;margin-top:6px;min-height:22px">—</div>'+
   '<div class="tp-actions">'+
   '<button type="button" id="tpSee" style="background:#2563eb;color:#fff" disabled>👁 SEE CARDS</button>'+
   '<button type="button" id="tpChaal" style="background:linear-gradient(180deg,#ffe94d,#f5c400);color:#141414" disabled>🪙 CHAAL</button>'+
   '<button type="button" id="tpShow" style="background:#16a34a;color:#fff" disabled>🏆 SHOW</button>'+
   '<button type="button" id="tpFold" style="background:#3f3f46;color:#fff" disabled>✖ FOLD</button>'+
   '</div></div>'+
   '<div style="padding:12px 14px"><div class="result-banner" id="tpBanner"></div></div>';
  function shuffledDeck(){
    var ranks=["A","2","3","4","5","6","7","8","9","10","J","Q","K"];
    var suits=["♠","♥","♦","♣"], deck=[];
    suits.forEach(function(suit){ ranks.forEach(function(label){ deck.push({label:label,suit:suit}); }); });
    for(var i=deck.length-1;i>0;i--){
      var j=Math.floor(Math.random()*(i+1)), tmp=deck[i]; deck[i]=deck[j]; deck[j]=tmp;
    }
    return deck;
  }
  function cardHTML(c){
    var red=(c.suit==="♥"||c.suit==="♦");
    return '<span class="mini-card deal-card'+(red?" red":"")+'"><b class="mc-rank">'+c.label+'</b>'+suitSym(c.suit)+'</span>';
  }
  function rankVal(l){return l==="A"?14:l==="K"?13:l==="Q"?12:l==="J"?11:parseInt(l,10)}
  function evaluate(cards){
    var rs=cards.map(function(c){return rankVal(c.label)}).sort(function(a,b){return b-a});
    var sameSuit=cards[0].suit===cards[1].suit&&cards[1].suit===cards[2].suit;
    var trio=rs[0]===rs[1]&&rs[1]===rs[2];
    var seq=(rs[0]-rs[1]===1&&rs[1]-rs[2]===1)||(rs[0]===14&&rs[1]===3&&rs[2]===2);
    var pair=rs[0]===rs[1]||rs[1]===rs[2];
    var cat=trio?6:(seq&&sameSuit?5:(seq?4:(sameSuit?3:(pair?2:1))));
    var names={6:"TRIO 👑",5:"PURE SEQUENCE",4:"SEQUENCE",3:"COLOR",2:"PAIR",1:"HIGH CARD"};
    /* base-15 digits (each <15): category, then tie-break ranks.
       Sequence strength: AKQ(14) > A23(13) > KQJ(12) > QJ10(11) > ... > 432(3).
       Pair: pair rank first, then kicker. */
    var a,b,c;
    if(seq){
      a=(rs[0]===14&&rs[1]===3)?13:(rs[0]===14?14:rs[0]-1); b=0; c=0;
    }else if(pair&&!trio){
      a=rs[0]===rs[1]?rs[0]:rs[1];
      b=rs[0]===rs[1]?rs[2]:rs[0];
      c=0;
    }else{ a=rs[0]; b=rs[1]; c=rs[2]; }
    return {score:((cat*15+a)*15+b)*15+c,name:names[cat]};
  }
  var tp={active:false,settling:false,boot:0,stake:0,you:[],dealer:[],seen:false,chaals:0};
  function tpUI(){
    $("tpPot").textContent="POT "+fmt(tp.active?tp.stake*2:0)+(tp.active?"  •  আপনার stake "+fmt(tp.stake):"");
    var locked=!tp.active||tp.settling;
    $("tpSee").disabled=locked||tp.seen;
    $("tpChaal").disabled=locked||tp.chaals>=3;
    $("tpChaal").textContent="🪙 CHAAL "+fmt(tp.boot);
    $("tpShow").disabled=locked;
    $("tpFold").disabled=locked;
    var btn=$("tpBtn");
    btn.disabled=tp.active;
    btn.textContent=tp.active?"HAND IN PLAY…":"DEAL TEEN PATTI (BOOT)";
  }
  function tpEnd(){
    tp.active=false; tp.settling=false; tpUI();
  }
  $("tpBtn").onclick=function(){
    if(tp.active||tp.settling) return;
    var amt=PX.takeBet($("tpBet")); if(!amt) return;
    tp.active=true; tp.settling=false; tp.boot=amt; tp.stake=amt; tp.seen=false; tp.chaals=0;
    var deck=shuffledDeck();
    tp.you=deck.slice(0,3);
    tp.dealer=deck.slice(3,6);
    $("tpYou").innerHTML='<span class="mini-card card-back deal-card">🂠</span><span class="mini-card card-back deal-card">🂠</span><span class="mini-card card-back deal-card">🂠</span>';
    $("tpDealer").innerHTML='<span class="mini-card card-back deal-card">🂠</span><span class="mini-card card-back deal-card">🂠</span><span class="mini-card card-back deal-card">🂠</span>';
    $("tpYouHand").textContent="কার্ড দেখতে SEE চাপুন";
    $("tpDealerHand").textContent="Dealer-এর কার্ড লুকানো";
    PX.hideBanner($("tpBanner"));
    PX.beep(620,.1,"triangle");
    tpUI();
  };
  $("tpSee").addEventListener("click",function(){
    if(!tp.active||tp.settling||tp.seen) return;
    tp.seen=true;
    $("tpYou").innerHTML=tp.you.map(cardHTML).join("");
    $("tpYouHand").textContent=evaluate(tp.you).name;
    PX.beep(760,.1,"triangle");
    tpUI();
  });
  $("tpChaal").addEventListener("click",function(){
    if(!tp.active||tp.settling||tp.chaals>=3) return;
    var input=$("tpBet"), old=input.value;
    input.value=tp.boot;
    var amt=PX.takeBet(input);
    input.value=old;
    if(!amt) return;
    tp.stake+=amt; tp.chaals++;
    PX.toast("🪙 Chaal "+fmt(amt)+" — মোট stake "+fmt(tp.stake));
    PX.beep(700,.1,"triangle");
    tpUI();
  });
  $("tpFold").addEventListener("click",function(){
    if(!tp.active||tp.settling) return;
    tp.settling=true; tpUI();
    $("tpYou").innerHTML=tp.you.map(cardHTML).join("");
    $("tpYouHand").textContent=evaluate(tp.you).name+" (folded)";
    PX.settleBet(tp.stake,0,true);
    PX.banner($("tpBanner"),false,"✖ Fold — হারলেন "+fmt(tp.stake)+". Dealer-এর কার্ড দেখানো হয়নি।");
    PX.beep(160,.28,"sawtooth");
    tpEnd();
  });
  $("tpShow").addEventListener("click",async function(){
    if(!tp.active||tp.settling) return;
    tp.settling=true; tpUI();
    $("tpYou").innerHTML=tp.you.map(cardHTML).join("");
    var ye=evaluate(tp.you);
    $("tpYouHand").textContent=ye.name;
    $("tpDealerHand").textContent="Dealer কার্ড খুলছে…";
    PX.beep(620,.1,"triangle");
    await delay(650);
    $("tpDealer").innerHTML=tp.dealer.map(cardHTML).join("");
    var de=evaluate(tp.dealer);
    $("tpDealerHand").textContent=de.name;
    var sc=scale(0.977);
    if(ye.score>de.score){
      var pay=Math.floor(tp.stake*1.95*sc*100)/100;
      PX.settleBet(tp.stake,pay,true);
      PX.banner($("tpBanner"),true,"🎉 আপনি জিতলেন! "+ye.name+" vs "+de.name+" — "+winText(pay,tp.stake)+".");
      PX.beep(880,.2,"triangle");
      PX.toast("Teen Patti: "+fmt(pay)+" back — profit "+PX.signed(pay-tp.stake));
    }else if(ye.score===de.score){
      var refund=Math.floor(tp.stake*sc*100)/100;
      PX.settleBet(tp.stake,refund,true);
      PX.banner($("tpBanner"),true,"Tie ("+ye.name+") — bet প্রায় পুরো ফেরত: "+fmt(refund)+" of "+fmt(tp.stake)+" stake.");
    }else{
      PX.settleBet(tp.stake,0,true);
      PX.banner($("tpBanner"),false,"Dealer জিতলো ("+de.name+" vs আপনার "+ye.name+") — হারলেন "+fmt(tp.stake)+".");
      PX.beep(160,.3,"sawtooth");
    }
    tpEnd();
  });
  tpUI();
})();

/* ================================================================
   NEW JILI ANDAR BAHAR — spots, capped piles, history
================================================================ */
(function buildAndar(){
  var sec=stageSection("view-andar"); if(!sec) return;
  sec.innerHTML='<div class="felt">'+
   '<div class="andar-grid" style="padding:4px 2px"><div class="pile-box" id="andarBox"><b style="color:#2fd3f2;font-size:17px">ANDAR</b><div id="andarPile" style="margin-top:9px;min-height:86px"><span class="mini-card card-back">🂠</span></div><div class="mono" id="andarCount">0 cards</div></div>'+
   '<div><div style="font-size:11px;letter-spacing:.14em;color:#b7e4c7;font-weight:900">JOKER</div><div id="andarJoker" style="margin-top:7px"><span class="mini-card card-back" style="border:2px solid #ffd900">🂠</span></div></div>'+
   '<div class="pile-box" id="baharBox"><b style="color:#ff5c8a;font-size:17px">BAHAR</b><div id="baharPile" style="margin-top:9px;min-height:86px"><span class="mini-card card-back">🂠</span></div><div class="mono" id="baharCount">0 cards</div></div></div>'+
   '<div class="spot-row" style="grid-template-columns:1fr 1fr"><button type="button" class="spot sel" id="spotAndar">ANDAR<small id="spotAndarPay">1.90×</small></button>'+
   '<button type="button" class="spot" id="spotBahar">BAHAR<small id="spotBaharPay">2.00×</small></button></div>'+
   '<div class="hist-strip" id="andarHist" style="padding:11px 2px 0"><span class="hl" style="color:#b7e4c7"></span></div>'+
   '</div><div style="padding:12px 14px"><div class="result-banner" id="andarBanner"></div></div>';
  function drawCard(){
    var ranks=["A","2","3","4","5","6","7","8","9","10","J","Q","K"];
    var suits=["♠","♥","♦","♣"];
    return {label:ranks[Math.floor(Math.random()*13)],suit:suits[Math.floor(Math.random()*4)]};
  }
  function cardHTML(c){
    var red=(c.suit==="♥"||c.suit==="♦");
    return '<span class="mini-card deal-card'+(red?" red":"")+'" style="width:46px;height:64px"><b class="mc-rank" style="font-size:16px">'+c.label+'</b>'+suitSym(c.suit)+'</span>';
  }
  var pick="andar", busy=false, hist=[];
  function syncPick(s){
    pick=s;
    $("spotAndar").classList.toggle("sel",s==="andar");
    $("spotBahar").classList.toggle("sel",s==="bahar");
    var a=$("andarPickA"),b=$("andarPickB");
    if(a) a.className="bet-opt"+(s==="andar"?" sel-green":"");
    if(b) b.className="bet-opt"+(s==="bahar"?" sel-red":"");
    $("spotAndarPay").textContent=(1.9*scale(0.9887)).toFixed(2)+"×";
    $("spotBaharPay").textContent=(2*scale(0.9597)).toFixed(2)+"×";
  }
  function setSpotsDisabled(dis){
    ["spotAndar","spotBahar","andarPickA","andarPickB"].forEach(function(id){
      var el=$(id); if(el) el.disabled=dis;
    });
  }
  $("spotAndar").addEventListener("click",function(){if(!busy)syncPick("andar")});
  $("spotBahar").addEventListener("click",function(){if(!busy)syncPick("bahar")});
  var pa=$("andarPickA"),pb=$("andarPickB");
  if(pa) pa.onclick=function(){if(!busy)syncPick("andar")};
  if(pb) pb.onclick=function(){if(!busy)syncPick("bahar")};
  syncPick("andar");
  var edgeEl=$("edgeRange"); if(edgeEl) edgeEl.addEventListener("input",function(){syncPick(pick)});
  function renderHist(){
    $("andarHist").innerHTML='<span class="hl" style="color:#b7e4c7"></span>'+hist.slice(0,14).map(function(w){
      return '<span class="hc '+(w==="A"?"win":"lose")+'">'+(w==="A"?"ANDAR":"BAHAR")+'</span>';
    }).join("");
  }
  $("andarBtn").onclick=function(){
    if(busy) return;
    var amt=PX.takeBet($("andarBet")); if(!amt) return;
    var betPick=pick;
    busy=true; setSpotsDisabled(true);
    var btn=$("andarBtn"); btn.disabled=true; btn.textContent="DEALING…";
    PX.hideBanner($("andarBanner"));
    $("andarBox").style.outline=""; $("baharBox").style.outline="";
    var joker=drawCard();
    $("andarJoker").innerHTML='<span class="mini-card deal-card'+((joker.suit==="♥"||joker.suit==="♦")?" red":"")+'" style="border:2px solid #ffd900"><b class="mc-rank">'+joker.label+'</b>'+suitSym(joker.suit)+'</span>';
    var aPile=[],bPile=[],turn="andar",steps=0;
    $("andarPile").innerHTML=""; $("baharPile").innerHTML="";
    $("andarCount").textContent="0 cards"; $("baharCount").textContent="0 cards";
    var iv=setInterval(function(){
      var c=drawCard(); steps++;
      if(turn==="andar"){
        aPile.push(c);
        $("andarPile").innerHTML=aPile.slice(-4).map(cardHTML).join("");
        $("andarCount").textContent=aPile.length+" cards";
      }else{
        bPile.push(c);
        $("baharPile").innerHTML=bPile.slice(-4).map(cardHTML).join("");
        $("baharCount").textContent=bPile.length+" cards";
      }
      PX.beep(600,.06,"triangle");
      if(c.label===joker.label){
        clearInterval(iv);
        var winner=turn;
        hist.unshift(winner==="andar"?"A":"B"); renderHist();
        $(winner==="andar"?"andarBox":"baharBox").style.outline="3px solid #2bf598";
        var mult=winner==="andar"?1.9*scale(0.9887):2.0*scale(0.9597);
        if(winner===betPick){
          var pay=Math.floor(amt*mult*100)/100;
          PX.settleBet(amt,pay,true);
          PX.banner($("andarBanner"),true,"🎉 "+winner.toUpperCase()+"-এ match ("+joker.label+")! "+steps+" cards-এ শেষ — "+winText(pay,amt)+".");
          PX.beep(880,.2,"triangle");
          PX.toast("Andar Bahar: "+fmt(pay)+" back — profit "+PX.signed(pay-amt));
        }else{
          PX.settleBet(amt,0,true);
          PX.banner($("andarBanner"),false,winner.toUpperCase()+"-এ match হয়েছে ("+joker.label+") — হারলেন "+fmt(amt)+".");
          PX.beep(160,.3,"sawtooth");
        }
        busy=false; setSpotsDisabled(false); btn.disabled=false; btn.textContent="DEAL GAME";
        return;
      }
      turn=turn==="andar"?"bahar":"andar";
      if(steps>60){
        clearInterval(iv);
        PX.settleBet(amt,amt,true);
        PX.banner($("andarBanner"),true,"অনেক কার্ড হয়ে গেছে — bet ফেরত "+fmt(amt)+".");
        busy=false; setSpotsDisabled(false); btn.disabled=false; btn.textContent="DEAL GAME";
      }
    },window.__pxTurbo?200:450);
  };
})();

/* ================================================================
   NEW SIC BO — shake, Small/Big/Odd/Even/Any Triple, history
================================================================ */
(function buildSicBo(){
  var sec=stageSection("view-sicbo"); if(!sec) return;
  sec.innerHTML='<div class="ostage" style="background:radial-gradient(700px 380px at 50% 0%,#7c2d12,#2a0e02 65%)">'+
   '<div class="dice3" id="sicDice"><span id="sic0"></span><span id="sic1"></span><span id="sic2"></span></div>'+
   '<div style="text-align:center;font-weight:900;font-size:19px;color:#fef9c3" id="sicTotal">Total: —</div>'+
   '<div class="sic-spots" id="sicSpots"></div>'+
   '<div class="hist-strip" id="sicHist" style="padding:0 14px 14px"><span class="hl"></span></div>'+
   '<div style="padding:0 14px 14px"><div class="result-banner" id="sicBanner"></div></div></div>';
  var TYPES=[
    ["small","SMALL 4–10",2],["big","BIG 11–17",2],["odd","ODD",2],["even","EVEN",2],["triple","ANY TRIPLE",35]
  ];
  var pick="small", busy=false, hist=[];
  var spots=$("sicSpots");
  function syncPick(t){
    pick=t;
    document.querySelectorAll("#sicSpots button").forEach(function(b){
      b.classList.toggle("sel",b.getAttribute("data-type")===t);
    });
    var s=$("sicSmall"),b=$("sicBig");
    if(s) s.className="bet-opt"+(t==="small"?" sel-green":"");
    if(b) b.className="bet-opt"+(t==="big"?" sel-red":"");
  }
  TYPES.forEach(function(t){
    var b=document.createElement("button");
    b.type="button"; b.setAttribute("data-type",t[0]);
    b.innerHTML=t[1]+"<small>pays "+(t[2]*scale(0.9722)).toFixed(2)+"×</small>";
    b.addEventListener("click",function(){syncPick(t[0]);PX.beep(600,.07,"triangle")});
    spots.appendChild(b);
  });
  var ss=$("sicSmall"),sb=$("sicBig");
  if(ss) ss.onclick=function(){syncPick("small")};
  if(sb) sb.onclick=function(){syncPick("big")};
  syncPick("small");
  var edgeEl=$("edgeRange");
  if(edgeEl) edgeEl.addEventListener("input",function(){
    document.querySelectorAll("#sicSpots button").forEach(function(b,i){
      b.innerHTML=TYPES[i][1]+"<small>pays "+(TYPES[i][2]*scale(0.9722)).toFixed(2)+"×</small>";
    });
  });
  var PIPS={1:[4],2:[0,8],3:[0,4,8],4:[0,2,6,8],5:[0,2,4,6,8],6:[0,2,3,5,6,8]};
  function paintDie(el,n){
    el.className="die-face"; el.setAttribute("aria-label","Die "+n);
    var h=""; for(var i=0;i<9;i++)h+='<i class="'+(PIPS[n].indexOf(i)>-1?"on"+(n===1?" red":""):"")+'"></i>';
    el.innerHTML=h;
  }
  [1,3,6].forEach(function(n,i){paintDie($("sic"+i),n)});
  function renderHist(){
    $("sicHist").innerHTML='<span class="hl"></span>'+hist.slice(0,12).map(function(h){
      return '<span class="hc '+(h.win?"win":"lose")+'">'+h.total+(h.triple?" TRIPLE":"")+'</span>';
    }).join("");
  }
  $("sicBtn").onclick=async function(){
    if(busy) return;
    var amt=PX.takeBet($("sicBet")); if(!amt) return;
    busy=true;
    var btn=$("sicBtn"); btn.disabled=true; btn.textContent="SHAKING…";
    PX.hideBanner($("sicBanner"));
    var diceEl=$("sicDice");
    diceEl.classList.remove("dice-shake"); void diceEl.offsetWidth; diceEl.classList.add("dice-shake");
    PX.beep(300,.15,"square");
    var ticks=0;
    var iv=setInterval(function(){
      for(var i=0;i<3;i++) paintDie($("sic"+i),1+Math.floor(Math.random()*6));
      if(++ticks>7) clearInterval(iv);
    },window.__pxTurbo?40:75);
    await delay(620);
    var ds=[1+Math.floor(Math.random()*6),1+Math.floor(Math.random()*6),1+Math.floor(Math.random()*6)];
    ds.forEach(function(d,i){paintDie($("sic"+i),d)});
    var total=ds[0]+ds[1]+ds[2];
    var triple=ds[0]===ds[1]&&ds[1]===ds[2];
    $("sicTotal").textContent="Total: "+total+(triple?" — TRIPLE "+ds[0]+"!":"");
    var win=false, raw=2;
    if(pick==="triple"){ win=triple; raw=35; }
    else if(!triple){
      if(pick==="small") win=total>=4&&total<=10;
      else if(pick==="big") win=total>=11&&total<=17;
      else if(pick==="odd") win=total%2===1;
      else if(pick==="even") win=total%2===0;
    }
    hist.unshift({total:total,triple:triple,win:win}); renderHist();
    if(win){
      var mult=raw*scale(0.9722);
      var pay=Math.floor(amt*mult*100)/100;
      PX.settleBet(amt,pay,true);
      PX.banner($("sicBanner"),true,"🎉 Total "+total+" — "+pick.toUpperCase()+" জিতেছে! "+winText(pay,amt)+".");
      PX.beep(880,.2,"triangle");
      PX.toast("Sic Bo: "+fmt(pay)+" back — profit "+PX.signed(pay-amt));
    }else{
      PX.settleBet(amt,0,true);
      PX.banner($("sicBanner"),false,"Total "+total+(triple&&pick!=="triple"?" (Triple — house wins)":"")+" — হারলেন "+fmt(amt)+".");
      PX.beep(160,.3,"sawtooth");
    }
    busy=false; btn.disabled=false; btn.textContent="ROLL 3 DICE";
  };
})();

/* ================================================================
   NEW DICE — roll under / over, profit-on-win preview
================================================================ */
(function buildDice(){
  var view=$("view-dice"); if(!view) return;
  var controls=view.querySelector("aside .controls");
  var target=$("diceTarget");
  if(!controls||!target) return;
  var mode="under", rolling=false;
  var seg=document.createElement("div");
  seg.innerHTML='<label>ROLL MODE</label><div class="seg2"><button type="button" id="diceUnder" class="on">▼ ROLL UNDER</button><button type="button" id="diceOver">▲ ROLL OVER</button></div>';
  var sliderWrap=target.parentNode;
  controls.insertBefore(seg,sliderWrap);
  var profitBox=document.createElement("div");
  profitBox.className="payout-box";
  profitBox.innerHTML='<small>Profit on win</small><b class="mono" id="diceProfit">৳0.00</b>';
  var btn=$("diceBtn");
  btn.parentNode.insertBefore(profitBox,btn);
  function maxChance(){
    /* largest win chance whose payout still reaches 1.01x after the edge,
       so no 1.01 clamp is needed (the clamp would destroy the edge) */
    return Math.floor(100*(1-PX.houseEdge())/1.01*100)/100;
  }
  function cfg(){
    var t=parseFloat(target.value);
    var chance=mode==="under"?t:99.99-t;
    chance=Math.min(chance,maxChance());
    chance=Math.round(chance*100)/100;
    var effTarget=mode==="under"?chance:Math.round((99.99-chance)*100)/100;
    var mult=Math.floor((100/chance)*(1-PX.houseEdge())*100)/100;
    return {target:effTarget,chance:chance,mult:mult};
  }
  function adjustRange(){
    var mc=maxChance(), lo, hi;
    if(mode==="under"){ lo=2; hi=Math.min(97,Math.floor(mc)); }
    else{ lo=Math.max(2,Math.ceil(99.99-mc)); hi=97; }
    if(hi<lo) hi=lo;
    target.min=lo; target.max=hi;
    var v=parseFloat(target.value);
    if(!(v>=lo)) target.value=lo;
    else if(v>hi) target.value=hi;
  }
  function sync(){
    adjustRange();
    var c=cfg();
    $("diceTargetEl").textContent=c.target.toFixed(2);
    $("diceChanceEl").textContent=c.chance+"%";
    $("diceMultEl").textContent=c.mult.toFixed(2)+"×";
    var bet=parseFloat($("diceBet").value)||0;
    $("diceProfit").textContent=fmt(bet*(c.mult-1))+"  (back "+fmt(bet*c.mult)+")";
    var lbl=sliderWrap.querySelector("label");
    if(lbl) lbl.textContent=mode==="under"?"TARGET — ROLL UNDER TO WIN":"TARGET — ROLL OVER TO WIN";
    var facts=view.querySelectorAll(".dice-fact small");
    if(facts[0]) facts[0].textContent=mode==="under"?"ROLL UNDER":"ROLL OVER";
  }
  $("diceUnder").addEventListener("click",function(){
    if(rolling) return;
    mode="under"; this.classList.add("on"); $("diceOver").classList.remove("on"); sync();
  });
  $("diceOver").addEventListener("click",function(){
    if(rolling) return;
    mode="over"; this.classList.add("on"); $("diceUnder").classList.remove("on"); sync();
  });
  target.addEventListener("input",sync);
  $("diceBet").addEventListener("input",sync);
  var edgeEl=$("edgeRange"); if(edgeEl) edgeEl.addEventListener("input",sync);
  var prevPicked=window.__onBetPicked;
  window.__onBetPicked=function(input,v){ if(prevPicked)prevPicked(input,v); if(input.id==="diceBet") sync(); };
  sync();
  interceptBtn("diceBtn",function(b){
    if(rolling) return;
    var amt=PX.takeBet($("diceBet")); if(!amt) return;
    var rollMode=mode;
    var c=cfg();
    rolling=true; b.disabled=true; b.textContent="ROLLING…";
    $("diceUnder").disabled=true; $("diceOver").disabled=true;
    PX.hideBanner($("diceBanner"));
    var numEl=$("diceNum"); numEl.className="dice-num mono";
    $("diceSub").textContent="Rolling…";
    var roll=Math.floor(Math.random()*10000)/100;
    var ticks=0;
    var iv=setInterval(function(){
      numEl.textContent=(Math.floor(Math.random()*10000)/100).toFixed(2);
      if(++ticks>14){
        clearInterval(iv);
        numEl.textContent=roll.toFixed(2);
        var won=rollMode==="under"?roll<c.target:roll>c.target;
        if(won){
          var pay=Math.floor(amt*c.mult*100)/100;
          numEl.classList.add("win");
          PX.settleBet(amt,pay,true);
          PX.banner($("diceBanner"),true,"🎉 Rolled "+roll.toFixed(2)+" — "+rollMode+" "+c.target.toFixed(2)+"! "+winText(pay,amt)+" ("+c.mult.toFixed(2)+"×).");
          $("diceSub").textContent="WINNER — rolled "+rollMode+" the target";
          PX.beep(880,.18,"triangle");
          PX.toast("Dice: "+fmt(pay)+" back — profit "+PX.signed(pay-amt));
        }else{
          numEl.classList.add("lose");
          PX.settleBet(amt,0,true);
          PX.banner($("diceBanner"),false,"Rolled "+roll.toFixed(2)+" — needed "+rollMode+" "+c.target.toFixed(2)+". Lost "+fmt(amt)+".");
          $("diceSub").textContent="Wrong side — bet lost";
          PX.beep(160,.3,"sawtooth");
        }
        rolling=false; b.disabled=false; b.textContent="ROLL DICE";
        $("diceUnder").disabled=false; $("diceOver").disabled=false;
      }
    },window.__pxTurbo?18:55);
  });
})();

/* ---------- New Hi-Lo: card history strip ---------- */
(function hiloHistory(){
  var view=$("view-hilo"); if(!view) return;
  var stage=view.querySelector(".hilo-stage"); if(!stage) return;
  var strip=document.createElement("div");
  strip.className="hist-strip"; strip.id="hiloHist";
  strip.innerHTML='<span class="hl"></span>';
  stage.parentNode.insertBefore(strip,stage.nextSibling);
  var cards=[];
  var main=$("hiloCardMain");
  if(main){
    new MutationObserver(function(){
      var t=main.textContent.trim();
      if(!t||t==="?") return;
      if(cards[0]===t) return;
      cards.unshift(t);
      strip.innerHTML='<span class="hl"></span>'+cards.slice(0,14).map(function(c){
        var red=c.indexOf("♥")>-1||c.indexOf("♦")>-1||(cards.indexOf(c)===0&&main.querySelector(".ngsym")&&["5","6"].indexOf(main.querySelector(".ngsym").style.getPropertyValue("--c").trim())>-1);
        return '<span class="hc" style="color:'+(red?"#ff8ba0":"#fff")+'">'+c+'</span>';
      }).join("");
    }).observe(main,{childList:true,characterData:true,subtree:true});
  }
})();

/* ---------- New Mines: 1–24 bomb slider ---------- */
(function minesSlider(){
  var sel=$("minesCount"); if(!sel) return;
  var current=parseInt(sel.value,10)||5;
  sel.innerHTML="";
  for(var i=1;i<=24;i++){
    var o=document.createElement("option");
    o.value=i; o.textContent=i+" bomb"+(i>1?"s":"")+(i<=3?" — safer":(i>=15?" — high risk":""));
    sel.appendChild(o);
  }
  sel.value=current;
  var wrap=document.createElement("div");
  wrap.innerHTML='<label for="minesRange">BOMBS: <span id="minesRangeVal" style="color:#ffd900">'+current+'</span> / 24</label>'+
   '<input type="range" id="minesRange" min="1" max="24" step="1" value="'+current+'">';
  sel.parentNode.parentNode.insertBefore(wrap,sel.parentNode.nextSibling);
  var range=$("minesRange");
  range.addEventListener("input",function(){
    sel.value=range.value;
    $("minesRangeVal").textContent=range.value;
  });
  sel.addEventListener("change",function(){
    range.value=sel.value;
    $("minesRangeVal").textContent=sel.value;
  });
  setInterval(function(){
    var btn=$("minesBtn");
    if(btn) range.disabled=!!$("minesBet").disabled;
  },600);
})();

/* ---------- New Money Wheel: segment history ---------- */
(function wheelHistory(){
  var view=$("view-wheel"); if(!view) return;
  var banner=$("wheelBanner"); if(!banner) return;
  var strip=document.createElement("div");
  strip.className="hist-strip"; strip.id="wheelHist";
  strip.innerHTML='<span class="hl"></span>';
  banner.parentNode.parentNode.insertBefore(strip,banner.parentNode);
  var hist=[], last="";
  new MutationObserver(function(){
    var t=banner.textContent||"";
    if(!t||t===last||!banner.classList.contains("show")) return;
    last=t;
    var m=t.match(/([0-9.]+)×/);
    hist.unshift(m?m[1]+"×":"—");
    strip.innerHTML='<span class="hl"></span>'+hist.slice(0,12).map(function(h){
      var v=parseFloat(h);
      return '<span class="hc '+(v>1?"win":(v===0?"lose":""))+'">'+h+'</span>';
    }).join("");
  }).observe(banner,{childList:true,subtree:true,attributes:true,attributeFilter:["class"]});
})();

/* ---------- New Plinko: last buckets strip ---------- */
(function plinkoHistory(){
  var banner=$("plinkoBanner"); if(!banner) return;
  var strip=document.createElement("div");
  strip.className="hist-strip"; strip.id="plinkoHist";
  strip.innerHTML='<span class="hl">LAST BUCKETS</span>';
  banner.parentNode.parentNode.insertBefore(strip,banner.parentNode);
  var hist=[], last="";
  new MutationObserver(function(){
    var t=banner.textContent||"";
    if(!t||t===last||!banner.classList.contains("show")) return;
    last=t;
    var m=t.match(/at ([0-9.]+×)/);
    hist.unshift(m?m[1]:"—");
    strip.innerHTML='<span class="hl">LAST BUCKETS</span>'+hist.slice(0,12).map(function(h){
      var v=parseFloat(h);
      return '<span class="hc '+(v>=1?"win":"lose")+'">'+h+'</span>';
    }).join("");
  }).observe(banner,{childList:true,subtree:true,attributes:true,attributeFilter:["class"]});
})();

/* ---------- New Scratch Card: prize ladder ---------- */
(function scratchLadder(){
  var view=$("view-scratch"); if(!view) return;
  var wrap=view.querySelector(".scratch-wrap"); if(!wrap) return;
  var ladder=document.createElement("div");
  ladder.className="prize-ladder";
  ladder.innerHTML="<span>💎 20×</span><span>7️⃣ 15×</span><span>🔔 8×</span><span>⭐ 5×</span><span>🍒 3×</span><span>🍋 2×</span><span style='background:#0f3d27;border-color:#1d8b57;color:#7dffb8'>Match 3 to win</span>";
  wrap.parentNode.insertBefore(ladder,wrap);
})();

/* ---------- vibe2 visual hooks: tag state classes for vibe2.css only.
   Observers watch text/class changes the engines already make; nothing
   here reads or writes bets, payouts, RNG or rules. ---------- */
(function vibe2Hooks(){
  if(!window.MutationObserver) return;
  function pop(el){ if(!el) return; el.classList.remove("v2-pop"); void el.offsetWidth; el.classList.add("v2-pop"); }
  function watch(el,opts,fn){ if(el) new MutationObserver(fn).observe(el,opts); }
  var TEXT={childList:true,characterData:true,subtree:true};

  /* baccarat: score coin pops; winning hand glows, other dims */
  ["baccPScore","baccBScore"].forEach(function(id){
    var el=$(id), last=el?el.textContent:"";
    watch(el,TEXT,function(){ if(el.textContent!==last){ last=el.textContent; if(last!=="—") pop(el); } });
  });
  var baccTable=$("baccTable");
  watch(baccTable,{attributes:true,attributeFilter:["class"],subtree:true},function(){
    var won=baccTable.querySelector(".spot.won");
    var p=$("baccPCards"), b=$("baccBCards"); if(!p||!b) return;
    var winEl=won?(won.id==="spotPlayer"?p:(won.id==="spotBanker"?b:null)):null;
    [p,b].forEach(function(el){
      el.classList.toggle("v2-hand-win",el===winEl);
      el.classList.toggle("v2-hand-dim",!!winEl&&el!==winEl);
    });
  });

  /* roulette: wheel glow while spinning; landed pocket pulses on board */
  var roulBtn=$("rouletteBtn"), wheelWrap=document.querySelector("#view-roulette .wheel-wrap");
  watch(roulBtn,{attributes:true,attributeFilter:["disabled"]},function(){
    if(wheelWrap) wheelWrap.classList.toggle("v2-spinning",!!roulBtn.disabled);
    if(roulBtn.disabled) document.querySelectorAll("#roulTable .v2-hit").forEach(function(c){c.classList.remove("v2-hit")});
  });
  var roulBanner=$("rouletteBanner"), roulLast="";
  watch(roulBanner,{attributes:true,attributeFilter:["class"],childList:true,subtree:true},function(){
    var t=roulBanner.textContent||"";
    if(!roulBanner.classList.contains("show")||t===roulLast) return;
    roulLast=t;
    var m=t.match(/landed on (\d+)/); if(!m) return;
    var cell=document.querySelector('#roulTable .roul-num[data-n="'+m[1]+'"]');
    if(cell){ cell.classList.remove("v2-hit"); void cell.offsetWidth; cell.classList.add("v2-hit"); }
  });

  /* teen patti: pot coin pops on chaal; winner's cards glow at show */
  var tpPot=$("tpPot"), potLast=tpPot?tpPot.textContent:"";
  watch(tpPot,TEXT,function(){ if(tpPot.textContent!==potLast){ potLast=tpPot.textContent; pop(tpPot); } });
  var tpBanner=$("tpBanner");
  watch(tpBanner,{attributes:true,attributeFilter:["class"]},function(){
    var you=$("tpYou"), dealer=$("tpDealer"); if(!you||!dealer) return;
    var shown=tpBanner.classList.contains("show"), won=tpBanner.classList.contains("win");
    var tie=shown&&won&&/Tie/.test(tpBanner.textContent||"");
    you.classList.toggle("v2-hand-win",shown&&won&&!tie);
    dealer.classList.toggle("v2-hand-dim",shown&&won&&!tie);
    dealer.classList.toggle("v2-hand-win",shown&&!won&&!dealer.querySelector(".card-back"));
    you.classList.toggle("v2-hand-dim",shown&&!won);
  });

  /* andar bahar: winning pile ring follows the engine's own outline */
  ["andarBox","baharBox"].forEach(function(id){
    var box=$(id); if(!box) return;
    watch(box,{attributes:true,attributeFilter:["style"]},function(){
      var won=!!box.style.outline;
      box.classList.toggle("v2-pile-win",won);
      var other=$(id==="andarBox"?"baharBox":"andarBox");
      if(other) other.classList.toggle("v2-pile-dim",won);
    });
  });

  /* hi-lo: flip the new card in, tint by whether the rank rose/fell */
  var hiloMain=$("hiloCardMain"), hiloCard=$("hiloCard"), hiloPrev=null;
  function rankOf(t){ var m=String(t).match(/^(10|[2-9JQKA])/); if(!m) return null;
    return m[1]==="A"?14:m[1]==="K"?13:m[1]==="Q"?12:m[1]==="J"?11:parseInt(m[1],10); }
  watch(hiloMain,TEXT,function(){
    var r=rankOf(hiloMain.textContent); if(r===null||!hiloCard) return;
    hiloCard.classList.toggle("v2-up",hiloPrev!==null&&r>hiloPrev);
    hiloCard.classList.toggle("v2-down",hiloPrev!==null&&r<hiloPrev);
    hiloPrev=r;
    hiloCard.classList.remove("v2-flip"); void hiloCard.offsetWidth; hiloCard.classList.add("v2-flip");
  });
})();

syncBalLvl("ace"); syncBalLvl("oly"); syncBalLvl("fish");
})();
