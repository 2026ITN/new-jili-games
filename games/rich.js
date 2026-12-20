/* rich.js — visual only: clouds/stars in Aviator sky, coin rain on wins. No bet/payout logic. */
(function(){
  "use strict";
  function decorateSky(){
    var stage=document.querySelector("#view-crash .stage");
    if(!stage||stage.querySelector(".rich-cloud"))return;
    var tops=[8,20,34,52],durs=[46,62,54,74];
    tops.forEach(function(t,i){
      var c=document.createElement("span");c.className="rich-cloud";
      c.style.top=t+"%";c.style.animationDuration=durs[i]+"s";c.style.animationDelay=(-i*13)+"s";
      stage.appendChild(c);
    });
    for(var i=0;i<22;i++){
      var s=document.createElement("span");s.className="rich-star";
      s.style.left=(Math.random()*96+2)+"%";s.style.top=(Math.random()*42+3)+"%";
      s.style.animationDelay=(Math.random()*1.8)+"s";
      stage.appendChild(s);
    }
  }
  var lastCoin=0;
  function coinRain(){
    var now=Date.now(); if(now-lastCoin<2600)return; lastCoin=now;
    if(window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches)return;
    for(var i=0;i<26;i++){
      var c=document.createElement("span");c.className="rich-coin";
      c.style.left=(Math.random()*96+1)+"vw";
      c.style.animationDelay=(Math.random()*0.55)+"s";
      c.style.width=c.style.height=(20+Math.random()*16)+"px";
      document.body.appendChild(c);
      (function(el){setTimeout(function(){el.remove()},2700)})(c);
    }
  }
  function watchWins(){
    if(!window.MutationObserver)return;
    var obs=new MutationObserver(function(muts){
      muts.forEach(function(m){
        var t=m.target;
        if(t.classList&&t.classList.contains("result-banner")&&t.classList.contains("show")&&t.classList.contains("win"))coinRain();
        if(t.id==="aceWin"||t.id==="olyWin"){
          var v=parseFloat(String(t.textContent).replace(/[^0-9.]/g,""))||0;
          if(v>0&&v!==(t._richLast||0)){t._richLast=v;coinRain();}
        }
      });
    });
    obs.observe(document.body,{subtree:true,attributes:true,attributeFilter:["class"],childList:true,characterData:true});
  }
  function init(){decorateSky();watchWins();}
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init);else init();
  setTimeout(decorateSky,1200);
})();
