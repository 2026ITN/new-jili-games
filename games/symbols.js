/* AI luxury sprite symbols (original artwork, 4 sheets x 24 cells).
   NGSYM(sheet, idx) -> sprite span HTML. idx is row-major 0..23 on a
   6-column sheet. A decoration pass swaps cartoonish emoji in nav,
   categories, wallet, banners and buttons for the matching sprite.
   No payout / RNG / bet logic lives here. */
(function(){
"use strict";
function symHTML(sheet,idx,extra){
  var c=idx%6,r=Math.floor(idx/6);
  return '<span class="ngsym ngs'+sheet+(extra?" "+extra:"")+'" style="--c:'+c+';--r:'+r+'" aria-hidden="true"></span>';
}
window.NGSYM=symHTML;
window.NGSYM_EL=function(sheet,idx,extra){
  var s=document.createElement("span");
  s.className="ngsym ngs"+sheet+(extra?" "+extra:"");
  s.style.setProperty("--c",idx%6); s.style.setProperty("--r",Math.floor(idx/6));
  s.setAttribute("aria-hidden","true");
  return s;
};

/* emoji -> [sheet, idx, extraClass] */
var MAP={
"🏠":[4,0],"🔥":[4,1],"❤️":[4,2],"❤":[4,2],"🕘":[4,3],"🎰":[4,4],"🎣":[4,6],
"👾":[4,7],"⚽":[4,8],"🎱":[4,9],"🎮":[4,10],"💳":[4,12],"📋":[4,13],"🔍":[4,14],
"⬇️":[4,15],"⬇":[4,15],"⬆️":[4,16],"⬆":[4,16],"🧾":[4,17],"📨":[4,17],
"🎧":[4,18],"👤":[4,19],"🔊":[4,20],"🔇":[4,20,"ngsym-dim"],"🎵":[4,21],
"⛶":[4,22],"🏦":[4,23],"📱":[4,15],"📧":[4,18],"🤝":[4,18],
"✈️":[3,9],"✈":[3,9],"🚀":[3,10],"💥":[3,11],"💣":[3,12],"🎡":[3,16],
"🎲":[3,18],"🏆":[3,19],"🎉":[3,19],"🎁":[3,20],"🎟️":[1,23],"🎟":[1,23],
"⚡":[3,21],"🎯":[3,22],"🔮":[3,23],"👁":[3,22],"👁️":[3,22],
"👑":[1,10],"💎":[1,21],"🪙":[1,9],"🔔":[1,22],"7️⃣":[1,23],
"♠":[1,4],"♥":[1,5],"♦":[1,6],"♣":[1,7],"🂠":[1,14],"🃏":[1,15],
"💍":[1,12],"🔴":[1,16],"🟣":[1,17],"🟡":[1,18],"🟢":[1,19],"🔵":[1,20],
"⚫":[1,16,"ngsym-dark"],"🌩️":[1,13],"🌩":[1,13],
"🍒":[2,0],"🍋":[2,1],"🍇":[2,2],"🍊":[2,3],"🍉":[2,4],"🍓":[2,5],
"🥝":[2,6],"🍍":[2,7],"⭐":[2,11],"✨":[2,11],"💰":[2,19],"💸":[2,22],
"🐟":[3,0],"🐠":[3,1],"🐡":[3,2],"🦑":[3,3],"🦈":[3,4],"🐙":[3,5],
"🐢":[3,6],"🦀":[3,7],"⌛":[4,3],"🔷":[2,8],"🔶":[2,9],"🤠":[2,14],"🐴":[2,15],"🌵":[2,16],"🔫":[2,18],"🍺":[2,20],"👢":[2,21],"🚪":[4,19],"📈":[4,16],"🔄":[4,3],"🂡":[1,0],"🎴":[1,14],"🛡️":[4,11],"🛡":[4,11],"🔐":[4,11],"🎚️":[3,17],"🎚":[3,17],"🆕":[4,11],"🛠️":[4,18],"🛠":[4,18],"📡":[3,21]
};
var KEYS=Object.keys(MAP).sort(function(a,b){return b.length-a.length});
var RE=new RegExp(KEYS.map(function(k){return k.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")}).join("|"),"g");

function skip(el){
  return !el||el.closest("script,style,textarea,input,select,option,.ngsym,.tile-art,.game-card .thumb,.no-sym");
}
function replaceInText(node){
  var text=node.nodeValue;
  RE.lastIndex=0;
  if(!text||!RE.test(text))return;
  RE.lastIndex=0;
  var frag=document.createDocumentFragment(),last=0,m;
  while((m=RE.exec(text))){
    if(m.index>last)frag.appendChild(document.createTextNode(text.slice(last,m.index)));
    var spec=MAP[m[0]];
    frag.appendChild(window.NGSYM_EL(spec[0],spec[1],spec[2]));
    last=m.index+m[0].length;
  }
  if(last<text.length)frag.appendChild(document.createTextNode(text.slice(last)));
  node.parentNode.replaceChild(frag,node);
}
function scan(root){
  if(!root)return;
  if(root.nodeType===3){ if(!skip(root.parentElement))replaceInText(root); return; }
  if(root.nodeType!==1||skip(root))return;
  var tw=document.createTreeWalker(root,NodeFilter.SHOW_TEXT),nodes=[];
  while(tw.nextNode())nodes.push(tw.currentNode);
  nodes.forEach(function(n){ if(!skip(n.parentElement))replaceInText(n); });
}

/* category / nav icon assignment (markup ships emoji or bare labels) */
var CAT={all:[4,0],hot:[4,1],fav:[4,2],recent:[4,3],slots:[4,4],live:[4,5],
 fishing:[4,6],arcade:[4,7],sports:[4,8],lottery:[4,9],esports:[4,10],
 originals:[4,11],crash:[3,9]};
function setIcon(host,spec){
  if(!host||!spec)return;
  host.textContent="";
  host.appendChild(window.NGSYM_EL(spec[0],spec[1],spec[2]));
}
function prependIcon(el,spec){
  if(!el||!spec||el.querySelector(":scope > .ngsym"))return;
  el.insertBefore(window.NGSYM_EL(spec[0],spec[1],spec[2]),el.firstChild);
}
function decorate(){
  document.querySelectorAll("#iconNav [data-catlink]").forEach(function(b){
    setIcon(b.querySelector(".ic"),CAT[b.getAttribute("data-catlink")]);
  });
  document.querySelectorAll("#catBar .cat").forEach(function(b){
    prependIcon(b,CAT[b.getAttribute("data-cat")]);
  });
  document.querySelectorAll(".side-nav [data-sidecat]").forEach(function(b){
    setIcon(b.querySelector(".sic"),CAT[b.getAttribute("data-sidecat")]);
  });
  setIcon(document.querySelector("#sideWallet .sic"),[4,12]);
  setIcon(document.querySelector("#sideLedger .sic"),[4,13]);
  setIcon(document.querySelector("#sideSearch .sic"),[4,14]);
  var bnav=[[4,0],[4,4],[3,9],[4,12],[4,19]];
  document.querySelectorAll(".bottom-nav .bnav").forEach(function(b,i){
    setIcon(b.querySelector("span"),bnav[i]);
  });
  prependIcon(document.getElementById("walletDepTile"),[4,15]);
  prependIcon(document.getElementById("walletWdTile"),[4,16]);
  prependIcon(document.getElementById("walletWdRecTile"),[4,17]);
  prependIcon(document.getElementById("pxLedgerBtn"),[4,13]);
  prependIcon(document.getElementById("pxRpBtn"),[4,11]);
  /* aviator: flat SVG plane -> luxury sprite plane (same id/transform) */
  var plane=document.getElementById("planeSvg");
  if(plane&&plane.tagName.toLowerCase()==="svg"){
    var img=document.createElement("img");
    img.id="planeSvg"; img.className="ng-plane-img"; img.alt=""; img.setAttribute("aria-hidden","true");
    img.src="art/plane.webp?v=20261221cg"; img.decoding="sync";
    plane.replaceWith(img);
  }
  /* dice stage + money wheel hub */
  var diceStage=document.querySelector("#view-dice .dice-stage");
  if(diceStage&&!diceStage.querySelector(".ngsym-die")){
    var die=window.NGSYM_EL(3,18,"ngsym-die");
    diceStage.insertBefore(die,diceStage.firstChild);
  }
  var wheelWrap=document.querySelector("#view-wheel .wheel2-wrap");
  if(wheelWrap&&!wheelWrap.querySelector(".ngsym-hub")){
    wheelWrap.appendChild(window.NGSYM_EL(2,22,"ngsym-hub"));
  }
  /* betting spots */
  prependIcon(document.getElementById("spotPlayer"),[4,5]);
  prependIcon(document.getElementById("spotTie"),[2,23]);
  prependIcon(document.getElementById("spotBanker"),[1,10]);
  prependIcon(document.getElementById("spotPpair"),[1,5]);
  prependIcon(document.getElementById("spotBpair"),[1,4]);
  prependIcon(document.getElementById("spotAndar"),[3,22]);
  prependIcon(document.getElementById("spotBahar"),[2,22]);
  scan(document.body);
}
function init(){
  decorate();
  var pending=false,queue=[];
  var mo=new MutationObserver(function(muts){
    queue.push.apply(queue,muts);
    if(pending)return; pending=true;
    requestAnimationFrame(function(){
      pending=false;
      var muts=queue; queue=[];
      muts.forEach(function(m){
        m.addedNodes&&m.addedNodes.forEach(function(n){ scan(n); });
        if(m.type==="characterData")scan(m.target);
      });
      /* bottom nav / category relabels wipe icons; restore cheaply */
      document.querySelectorAll(".bottom-nav .bnav > span").forEach(function(s,i){
        if(!s.querySelector(".ngsym"))setIcon(s,[[4,0],[4,4],[3,9],[4,12],[4,19]][i]);
      });
    });
  });
  mo.observe(document.body,{childList:true,subtree:true,characterData:true});
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init);
else init();
})();
