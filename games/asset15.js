
/* Money Wheel banner wording + partial-return fix (same math/history) */
(function(){
var PX=window.PX; if(!PX) return;
function $(id){return document.getElementById(id)}
var vals=[0,1,2,1,3,1,2,1,5,1,2,1,10,1,2,1];
var angle=0, spinning=false;
var btn=$("wheelBtn"); if(!btn) return;
btn.onclick=function(){
  if(spinning) return;
  var amt=PX.takeBet($("wheelBet")); if(!amt) return;
  spinning=true; btn.disabled=true; btn.textContent="SPINNING…";
  PX.hideBanner($("wheelBanner"));
  var winIdx=Math.floor(Math.random()*vals.length);
  var seg=360/vals.length;
  var targetMod=(360-((winIdx+0.5)*seg))%360;
  var curMod=((angle%360)+360)%360;
  angle+=360*6+(((targetMod-curMod)+360)%360);
  var wheel=$("moneyWheelSvg");
  wheel.style.transitionDuration=window.__pxTurbo?"1.5s":"4s";
  wheel.style.transform="rotate("+angle+"deg)";
  PX.beep(520,.12,"triangle");
  setTimeout(function(){
    var m=vals[winIdx];
    var sc=window.__pxScale?window.__pxScale(2.125):(1-PX.houseEdge())/2.125;
    if(m>0){
      var pay=Math.floor(amt*m*sc*100)/100;
      PX.settleBet(amt,pay,true);
      if(pay>amt){
        PX.banner($("wheelBanner"),true,"🎡 "+(m*sc).toFixed(2)+"× segment-এ থেমেছে! "+PX.fmt(pay)+" 🏆 Winning "+PX.fmt(pay)+".");
        PX.beep(880,.2,"triangle");
        PX.toast("Money Wheel: "+PX.fmt(pay)+" back — profit "+PX.signed(pay-amt));
      }else{
        PX.banner($("wheelBanner"),false,"🎡 "+(m*sc).toFixed(2)+"× segment — returned "+PX.fmt(pay)+" of "+PX.fmt(amt)+" stake (net −"+PX.fmt(amt-pay)+").");
      }
    }else{
      PX.settleBet(amt,0,true);
      PX.banner($("wheelBanner"),false,"🎡 0× segment — হারলেন "+PX.fmt(amt)+".");
      PX.beep(160,.3,"sawtooth");
    }
    spinning=false; btn.disabled=false; btn.textContent="SPIN WHEEL";
  },window.__pxTurbo?1600:4200);
};
/* tidy "৳-x" in any result banner (e.g. Plinko partial returns) */
document.querySelectorAll(".result-banner").forEach(function(el){
  new MutationObserver(function(){
    if(el.innerHTML.indexOf("৳-")>-1) el.innerHTML=el.innerHTML.replace(/৳-/g,"−৳");
  }).observe(el,{childList:true,subtree:true});
});
})();
/* press haptics + tile press glow */
(function(){document.addEventListener('pointerdown',function(e){var t=e.target.closest&&e.target.closest('.game-card,.btn,.spin-gold,.bet-chip-btn,.spot,.tile');if(!t)return;try{if(navigator.vibrate)navigator.vibrate(12)}catch(_){} },true);})();
