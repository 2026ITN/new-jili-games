
/* Money Wheel banner wording + partial-return fix (same math/history) */
(function(){
var PX=window.PX; if(!PX) return;
function $(id){return document.getElementById(id)}
var vals=[0,1,2,1,3,1,2,1,5,1,2,1,10,1,2,1];
var angle=0, spinning=false;
var btn=$("wheelBtn"); if(!btn) return;
function settleWheel(amt,pay){
  if(PX.settleBet.length>=4) PX.settleBet(amt,pay,true,"wheel");
  else PX.settleBet(amt,pay,true);
}
btn.onclick=function(){
  if(spinning) return;
  var amt=PX.takeBet($("wheelBet")); if(!amt) return;
  var sc=window.__pxScale?window.__pxScale(2.125):(1-PX.houseEdge())/2.125; /* snapshot at spin start */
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
    if(m>0){
      var pay=Math.floor(amt*m*sc*100)/100;
      settleWheel(amt,pay);
      if(pay>amt){
        PX.banner($("wheelBanner"),true,"🎡 "+(m*sc).toFixed(2)+"× segment-এ থেমেছে! "+PX.fmt(pay)+" 🏆 Winning "+PX.fmt(pay)+".");
        PX.beep(880,.2,"triangle");
        PX.toast("Money Wheel: "+PX.fmt(pay)+" back — profit "+PX.signed(pay-amt));
      }else{
        PX.banner($("wheelBanner"),false,"🎡 "+(m*sc).toFixed(2)+"× segment — returned "+PX.fmt(pay)+" of "+PX.fmt(amt)+" stake (net −"+PX.fmt(amt-pay)+").");
      }
    }else{
      settleWheel(amt,0);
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

/* === Realistic distinct tile artwork per game name (replaces emoji) === */
(function(){
function hash(s){var h=2166136261;for(var i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)>>>0}return h}
function esc(s){return s.replace(/&/g,'&amp;').replace(/</g,'&lt;')}
function chips(x,y,c1,c2){var o='';for(var i=0;i<4;i++){o+='<ellipse cx="'+x+'" cy="'+(y-i*7)+'" rx="17" ry="6" fill="'+(i%2?c1:c2)+'" stroke="#fde68a" stroke-width="1.6"/><ellipse cx="'+x+'" cy="'+(y-i*7-2)+'" rx="8" ry="3" fill="rgba(255,255,255,.35)"/>'}return o}
function coins(id,seed){var o='';for(var i=0;i<6;i++){var x=14+((seed>>>(i*3))%172),y=122+((seed>>>(i*2+1))%24),r=6+((seed>>>i)%6);o+='<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="url(#g'+id+')" stroke="#8a5a00" stroke-width="1.4"/><text x="'+x+'" y="'+(y+r*.38)+'" font-size="'+r+'" font-weight="900" text-anchor="middle" fill="#7a4d00">৳</text>'}return o}
function spark(seed){var o='';for(var i=0;i<7;i++){var x=12+((seed>>>(i*4))%176),y=10+((seed>>>(i*3+2))%92),r=2+((seed>>>i)%3);o+='<path d="M'+x+' '+(y-r*2)+' L'+(x+r)+' '+y+' L'+x+' '+(y+r*2)+' L'+(x-r)+' '+y+'Z" fill="#fff7ad" opacity=".9"/>'}return o}
function card(x,y,rot,rank,suit,red){var c=red?'#dc2626':'#111827';return '<g transform="rotate('+rot+' '+x+' '+y+')"><rect x="'+(x-31)+'" y="'+(y-46)+'" width="62" height="92" rx="9" fill="#fffdf5" stroke="#d6c48a" stroke-width="2.5"/><rect x="'+(x-26)+'" y="'+(y-41)+'" width="52" height="82" rx="7" fill="none" stroke="#e7dcc0"/><text x="'+(x-22)+'" y="'+(y-20)+'" font-size="24" font-weight="900" fill="'+c+'">'+rank+'</text><text x="'+x+'" y="'+(y+24)+'" font-size="42" text-anchor="middle" fill="'+c+'">'+suit+'</text><text x="'+(x+22)+'" y="'+(y+36)+'" font-size="18" font-weight="900" text-anchor="end" fill="'+c+'">'+suit+'</text></g>'}
function fish(M,accent,extra){return '<path d="M8 122 Q38 106 68 122 T128 122 T200 122 V150 H0 V122Z" fill="rgba(2,80,120,.55)"/><path d="M0 132 Q34 118 66 132 T132 132 T200 132" fill="none" stroke="rgba(186,230,253,.8)" stroke-width="4"/>'
 +'<g><path d="M28 76 Q74 24 132 58 Q156 34 150 74 Q156 114 130 92 Q72 126 28 76Z" fill="'+M+'" stroke="#fef08a" stroke-width="3"/>'
 +'<path d="M58 48 Q76 76 58 104 M88 42 Q108 74 88 108" fill="none" stroke="rgba(255,255,255,.55)" stroke-width="6"/>'
 +'<path d="M76 44 Q96 18 118 40 Q94 52 76 44Z" fill="'+accent+'"/><path d="M82 104 Q104 126 122 102 Q98 96 82 104Z" fill="'+accent+'"/>'
 +'<circle cx="122" cy="68" r="8" fill="#082f49"/><circle cx="125" cy="65" r="3" fill="#fff"/><path d="M138 84 Q126 92 114 86" fill="none" stroke="#082f49" stroke-width="4" stroke-linecap="round"/>'+(extra||'')+'</g>'
 +'<circle cx="168" cy="34" r="7" fill="rgba(186,230,253,.5)" stroke="#e0f2fe"/><circle cx="182" cy="52" r="5" fill="rgba(186,230,253,.5)" stroke="#e0f2fe"/><circle cx="158" cy="56" r="4" fill="rgba(186,230,253,.5)" stroke="#e0f2fe"/>'}
function slotMachine(id,M,syms,label){var cells='';for(var i=0;i<3;i++){cells+='<rect x="'+(52+i*36)+'" y="46" width="32" height="46" rx="7" fill="#fff8e6" stroke="#d4a017" stroke-width="2.5"/><text x="'+(68+i*36)+'" y="80" font-size="'+(syms[i].length>2?17:26)+'" font-weight="900" text-anchor="middle" fill="'+(['#dc2626','#b45309','#15803d'][i])+'">'+syms[i]+'</text>'}
 return '<rect x="38" y="18" width="124" height="112" rx="18" fill="'+M+'" stroke="#fde68a" stroke-width="4"/><rect x="48" y="28" width="104" height="14" rx="7" fill="#0b1e3a"/><text x="100" y="39" font-size="11" font-weight="900" letter-spacing="2" text-anchor="middle" fill="#fde68a">'+label+'</text>'
 +cells+'<rect x="58" y="100" width="84" height="16" rx="8" fill="#0b1e3a" stroke="#fbbf24"/><circle cx="76" cy="108" r="5" fill="#22c55e"/><circle cx="100" cy="108" r="5" fill="#fbbf24"/><circle cx="124" cy="108" r="5" fill="#38bdf8"/>'
 +'<path d="M162 48 h16 v44" fill="none" stroke="#e2e8f0" stroke-width="7" stroke-linecap="round"/><circle cx="178" cy="42" r="12" fill="url(#r'+id+')" stroke="#7f1d1d" stroke-width="2"/>'}
function wheelArt(id,h,label){var seg='',cols=['#dc2626','#0f172a','#f59e0b','#14532d','#2563eb','#7c2d12','#f8fafc','#831843'];for(var i=0;i<8;i++){var a1=i*Math.PI/4,a2=a1+Math.PI/4;seg+='<path d="M100 74 L'+(100+56*Math.cos(a1))+' '+(74+56*Math.sin(a1))+' A56 56 0 0 1 '+(100+56*Math.cos(a2))+' '+(74+56*Math.sin(a2))+'Z" fill="'+cols[(i+h)%8]+'" stroke="#fde68a" stroke-width="2"/><text x="'+(100+40*Math.cos(a1+.39))+'" y="'+(78+40*Math.sin(a1+.39))+'" font-size="13" font-weight="900" text-anchor="middle" fill="#fff">'+[2,5,10,0,3,20,1,7][i]+'</text>'}
 return seg+'<circle cx="100" cy="74" r="60" fill="none" stroke="url(#g'+id+')" stroke-width="7"/><circle cx="100" cy="74" r="17" fill="url(#g'+id+')" stroke="#92400e" stroke-width="3"/><path d="M100 4 L88 22 H112Z" fill="#fde047" stroke="#b45309" stroke-width="2"/><circle cx="148" cy="30" r="9" fill="#fff" stroke="#94a3b8" stroke-width="2"/><text x="100" y="146" font-size="14" font-weight="900" letter-spacing="2" text-anchor="middle" fill="#fde68a">'+label+'</text>'}
function diceArt(seed){function die(x,y,s,rot,n,bg){var p={1:[[0,0]],2:[[-1,-1],[1,1]],3:[[-1,-1],[0,0],[1,1]],4:[[-1,-1],[1,-1],[-1,1],[1,1]],5:[[-1,-1],[1,-1],[0,0],[-1,1],[1,1]],6:[[-1,-1],[1,-1],[-1,0],[1,0],[-1,1],[1,1]]}[n];var o='<g transform="rotate('+rot+' '+x+' '+y+')"><rect x="'+(x-s/2)+'" y="'+(y-s/2)+'" width="'+s+'" height="'+s+'" rx="'+(s/5)+'" fill="'+bg+'" stroke="#b45309" stroke-width="3"/>';p.forEach(function(q){o+='<circle cx="'+(x+q[0]*s/4)+'" cy="'+(y+q[1]*s/4)+'" r="'+(s/10)+'" fill="'+(n===1?'#dc2626':'#111827')+'"/>'});return o+'</g>'}
 return die(68,80,82,-12,1+(seed%6),'#fffdf5')+die(136,66,70,14,1+((seed>>>3)%6),'#fef3c7')}
function pyramid(sun){return (sun?'<circle cx="152" cy="34" r="22" fill="#fde047" stroke="#f59e0b" stroke-width="4"/>':'')+'<path d="M100 22 L178 126 H22Z" fill="#d9a441" stroke="#92400e" stroke-width="3"/><path d="M100 22 L178 126 H100Z" fill="#b97f26"/><path d="M52 92 H148 M70 66 H130 M86 44 H114" stroke="rgba(120,53,15,.55)" stroke-width="4"/><rect x="88" y="96" width="24" height="30" rx="10" fill="#451a03"/><circle cx="100" cy="58" r="10" fill="#fde047" stroke="#92400e" stroke-width="3"/>'}
function temple(id){return '<path d="M100 6 L176 42 H24Z" fill="url(#g'+id+')" stroke="#92400e" stroke-width="3"/><circle cx="100" cy="30" r="11" fill="#fff7ad" stroke="#b45309" stroke-width="3"/>'
 +[36,66,96,126].map(function(x){return '<rect x="'+x+'" y="50" width="20" height="64" rx="4" fill="#f8fafc" stroke="#cbd5e1" stroke-width="2"/><path d="M'+x+' 60 H'+(x+20)+' M'+x+' 104 H'+(x+20)+'" stroke="#e2e8f0" stroke-width="4"/>'}).join('')
 +'<rect x="22" y="116" width="156" height="15" rx="5" fill="url(#g'+id+')"/><path d="M106 38 L84 82 H103 L88 116 L128 66 H108Z" fill="#fde047" stroke="#b45309" stroke-width="2"/>'}
function crown(x,y,s){return '<path d="M'+(x-s)+' '+(y+s*.55)+' L'+(x-s*.85)+' '+(y-s*.5)+' L'+(x-s*.35)+' '+(y+s*.05)+' L'+x+' '+(y-s*.85)+' L'+(x+s*.35)+' '+(y+s*.05)+' L'+(x+s*.85)+' '+(y-s*.5)+' L'+(x+s)+' '+(y+s*.55)+'Z" fill="#fbbf24" stroke="#92400e" stroke-width="3"/><rect x="'+(x-s)+'" y="'+(y+s*.55)+'" width="'+(2*s)+'" height="'+(s*.34)+'" rx="4" fill="#d97706"/><circle cx="'+x+'" cy="'+(y+s*.28)+'" r="'+(s*.17)+'" fill="#dc2626"/><circle cx="'+(x-s*.55)+'" cy="'+(y+s*.35)+'" r="'+(s*.12)+'" fill="#2563eb"/><circle cx="'+(x+s*.55)+'" cy="'+(y+s*.35)+'" r="'+(s*.12)+'" fill="#16a34a"/>'}
function main(t,id,h,name,seed){
 var G='url(#g'+id+')',M='url(#m'+id+')',n=name;
 var suits=['♠','♥','♦','♣'],ranks=['A','K','Q','J','10','9'];
 var suit=suits[seed%4],rank=ranks[(seed>>>2)%6],red=(suit==='♥'||suit==='♦');
 /* name-specific scenes first */
 if(/aviator|crash/.test(n))return '<path d="M6 130 Q66 122 116 64 T196 16" fill="none" stroke="#22c55e" stroke-width="8" stroke-linecap="round"/><path d="M6 130 Q66 122 116 64 T196 16" fill="none" stroke="#bbf7d0" stroke-width="2.5" stroke-linecap="round"/><g transform="translate(112 18) rotate(-18)"><path d="M4 34 Q44 8 84 26 Q48 38 22 46 L10 62 L2 44 Q-8 40 4 34Z" fill="#f8fafc" stroke="#0ea5e9" stroke-width="3"/><path d="M30 30 L50 10 L60 28Z" fill="#e11d48"/><path d="M14 44 L2 60 L24 52Z" fill="#e11d48"/><circle cx="54" cy="30" r="6" fill="#38bdf8" stroke="#075985" stroke-width="2"/></g><text x="38" y="62" font-size="30" font-weight="900" fill="'+G+'" stroke="#713f12" stroke-width=".8">9.08×</text>'+chips(30,140,'#14532d','#0b1e3a');
 if(/jet|rocket/.test(n))return '<path d="M12 134 Q82 118 130 60" fill="none" stroke="#f59e0b" stroke-width="7" stroke-linecap="round"/><g transform="translate(112 8) rotate(36)"><path d="M24 0 Q50 34 42 86 L24 72 L6 86 Q-2 34 24 0Z" fill="'+M+'" stroke="#bae6fd" stroke-width="3"/><circle cx="24" cy="38" r="12" fill="#0c4a6e" stroke="#e0f2fe" stroke-width="3"/><path d="M6 78 L-16 108 L10 98Z M42 78 L64 108 L38 98Z" fill="#e11d48"/><path d="M15 88 Q24 124 33 88 Q24 100 15 88Z" fill="#fbbf24"/><path d="M19 92 Q24 112 29 92" fill="#fff7ad"/></g><text x="34" y="58" font-size="24" font-weight="900" fill="#fde68a">×'+(2+(seed%40))+'.'+(seed%9)+'</text>';
 if(/wild west|cowboy/.test(n))return '<circle cx="158" cy="36" r="24" fill="#fde047"/><path d="M0 118 L58 84 L104 108 L146 78 L200 112 V150 H0Z" fill="#92400e"/><path d="M0 132 H200 V150 H0Z" fill="#451a03"/><g><ellipse cx="100" cy="66" rx="58" ry="15" fill="#78350f" stroke="#451a03" stroke-width="3"/><path d="M64 64 Q68 24 100 22 Q132 24 136 64 Q118 52 100 58 Q82 52 64 64Z" fill="#a16207" stroke="#451a03" stroke-width="3"/><rect x="64" y="54" width="72" height="10" fill="#dc2626"/><circle cx="100" cy="59" r="7" fill="#fbbf24"/></g><path d="M28 128 V92 M28 104 H14 V92 M28 112 H42 V100" stroke="#16a34a" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M168 130 V100 M168 112 H182 V102" stroke="#15803d" stroke-width="8" fill="none" stroke-linecap="round"/>';
 if(/circus|joker|pinata/.test(n))return '<path d="M100 8 L188 132 H12Z" fill="rgba(220,38,38,.28)"/><path d="M100 8 L140 132 H60Z" fill="rgba(255,255,255,.22)"/><circle cx="100" cy="76" r="42" fill="#fff7ed" stroke="#f59e0b" stroke-width="3"/><path d="M62 58 Q40 18 66 30 Q74 8 92 34 Q100 6 112 34 Q128 8 136 32 Q162 18 138 58 Q100 40 62 58Z" fill="#dc2626" stroke="#7f1d1d" stroke-width="3"/><circle cx="44" cy="26" r="9" fill="#fbbf24"/><circle cx="100" cy="14" r="9" fill="#22c55e"/><circle cx="156" cy="26" r="9" fill="#38bdf8"/><circle cx="84" cy="74" r="6" fill="#111827"/><circle cx="116" cy="74" r="6" fill="#111827"/><circle cx="100" cy="88" r="9" fill="#dc2626"/><path d="M76 102 Q100 120 124 102" fill="none" stroke="#dc2626" stroke-width="5" stroke-linecap="round"/>';
 if(/boxing/.test(n))return '<circle cx="100" cy="74" r="58" fill="none" stroke="#fde68a" stroke-width="4" stroke-dasharray="8 6"/><g transform="rotate(-16 70 80)"><path d="M38 52 Q38 22 70 22 Q102 22 100 56 L98 92 Q96 116 70 116 Q42 116 40 90Z" fill="#dc2626" stroke="#7f1d1d" stroke-width="3"/><rect x="44" y="104" width="52" height="22" rx="7" fill="#f8fafc" stroke="#cbd5e1" stroke-width="2"/><path d="M52 44 Q70 32 88 44" fill="none" stroke="rgba(255,255,255,.65)" stroke-width="7" stroke-linecap="round"/></g><g transform="rotate(18 138 86)"><path d="M108 60 Q108 34 136 34 Q164 34 162 64 L160 96 Q158 116 136 116 Q112 116 110 94Z" fill="#2563eb" stroke="#172554" stroke-width="3"/><rect x="114" y="104" width="46" height="20" rx="7" fill="#f8fafc"/></g>'+crown(100,20,24);
 if(/anubis|egypt|sun of/.test(n))return pyramid(true)+'<g><path d="M132 116 L138 66 Q140 44 158 38 L176 52 L162 60 L166 116Z" fill="#111827" stroke="#fbbf24" stroke-width="3"/><path d="M146 44 L140 16 L158 36 M162 42 L168 14 L172 40" fill="#111827" stroke="#fbbf24" stroke-width="2.5"/><circle cx="160" cy="52" r="4" fill="#fde047"/><path d="M138 78 H166" stroke="#fbbf24" stroke-width="6"/></g>';
 if(/aztec|inca|maya/.test(n))return '<circle cx="100" cy="44" r="30" fill="#fde047" stroke="#f59e0b" stroke-width="4"/><g stroke="#f59e0b" stroke-width="5" stroke-linecap="round">'+[0,45,90,135,180,225,270,315].map(function(a){return '<path d="M'+(100+36*Math.cos(a*Math.PI/180))+' '+(44+36*Math.sin(a*Math.PI/180))+' L'+(100+48*Math.cos(a*Math.PI/180))+' '+(44+48*Math.sin(a*Math.PI/180))+'"/>'}).join('')+'</g><path d="M34 132 L62 84 H138 L166 132Z" fill="#b45309" stroke="#78350f" stroke-width="3"/><path d="M50 108 H150 M64 88 H136" stroke="#78350f" stroke-width="5"/><rect x="86" y="58" width="28" height="30" fill="#92400e" stroke="#fde68a" stroke-width="2"/><circle cx="100" cy="44" r="9" fill="#dc2626"/>';
 if(/pirate|captain/.test(n))return '<path d="M0 122 Q34 108 66 122 T132 122 T200 122 V150 H0Z" fill="rgba(2,80,120,.6)"/><path d="M100 14 V96" stroke="#78350f" stroke-width="7"/><path d="M100 18 L158 44 L100 62Z" fill="#111827"/><circle cx="122" cy="42" r="10" fill="#f8fafc"/><circle cx="118" cy="40" r="2.5" fill="#111"/><circle cx="126" cy="40" r="2.5" fill="#111"/><path d="M100 34 L52 62 L100 78Z" fill="#f8fafc" stroke="#cbd5e1" stroke-width="2"/><path d="M34 96 H166 L148 128 H56Z" fill="#92400e" stroke="#451a03" stroke-width="3"/><path d="M44 108 H158" stroke="#fbbf24" stroke-width="4"/>'+coins(id,seed);
 if(/candy|sweet/.test(n)&&!/teddy|sugar/.test(n))return '<circle cx="62" cy="62" r="38" fill="#ec4899" stroke="#fff" stroke-width="5"/><path d="M62 28 Q92 62 62 96 Q32 62 62 28 M30 62 Q62 34 94 62 Q62 90 30 62" fill="none" stroke="#fbcfe8" stroke-width="7"/><path d="M62 100 L54 140" stroke="#fff" stroke-width="8" stroke-linecap="round"/><circle cx="140" cy="76" r="30" fill="#38bdf8" stroke="#fff" stroke-width="5"/><path d="M140 50 Q164 76 140 102 Q116 76 140 50" fill="none" stroke="#e0f2fe" stroke-width="6"/><path d="M140 106 L148 140" stroke="#fff" stroke-width="8" stroke-linecap="round"/>'+coins(id,seed);
 if(/sugar|teddy/.test(n))return '<circle cx="66" cy="42" r="20" fill="#b45309"/><circle cx="134" cy="42" r="20" fill="#b45309"/><circle cx="66" cy="42" r="10" fill="#fde68a"/><circle cx="134" cy="42" r="10" fill="#fde68a"/><circle cx="100" cy="76" r="46" fill="#d97706" stroke="#92400e" stroke-width="3"/><ellipse cx="100" cy="92" rx="24" ry="18" fill="#fef3c7"/><circle cx="82" cy="68" r="6" fill="#111827"/><circle cx="118" cy="68" r="6" fill="#111827"/><ellipse cx="100" cy="86" rx="9" ry="7" fill="#451a03"/><path d="M100 93 V102 M100 102 Q88 110 80 102 M100 102 Q112 110 120 102" fill="none" stroke="#451a03" stroke-width="3"/><circle cx="34" cy="112" r="17" fill="#ec4899" stroke="#fff" stroke-width="4"/><path d="M34 96 Q48 112 34 128 Q20 112 34 96" fill="#fbcfe8"/><circle cx="168" cy="112" r="17" fill="#38bdf8" stroke="#fff" stroke-width="4"/><path d="M168 96 Q182 112 168 128 Q154 112 168 96" fill="#e0f2fe"/>';
 if(/garuda|eagle|phoenix/.test(n))return '<path d="M100 54 Q52 8 14 34 Q48 44 40 72 Q70 62 86 84Z" fill="#f59e0b" stroke="#92400e" stroke-width="3"/><path d="M100 54 Q148 8 186 34 Q152 44 160 72 Q130 62 114 84Z" fill="#fbbf24" stroke="#92400e" stroke-width="3"/><ellipse cx="100" cy="92" rx="27" ry="42" fill="'+M+'" stroke="#fde68a" stroke-width="3"/><circle cx="100" cy="46" r="22" fill="#fff7ed" stroke="#d6c48a" stroke-width="3"/><path d="M88 52 L100 68 L112 52 Q100 58 88 52Z" fill="#f59e0b"/><circle cx="91" cy="42" r="4" fill="#111"/><circle cx="109" cy="42" r="4" fill="#111"/>'+crown(100,18,20);
 if(/chinese|new year|lantern/.test(n))return '<path d="M40 6 V34 M100 2 V28 M160 6 V34" stroke="#fde68a" stroke-width="3"/><g><ellipse cx="40" cy="62" rx="27" ry="32" fill="#dc2626" stroke="#fbbf24" stroke-width="3"/><ellipse cx="100" cy="58" rx="32" ry="36" fill="#b91c1c" stroke="#fbbf24" stroke-width="3"/><ellipse cx="160" cy="62" rx="27" ry="32" fill="#dc2626" stroke="#fbbf24" stroke-width="3"/><text x="100" y="72" font-size="34" font-weight="900" text-anchor="middle" fill="#fde047">福</text><path d="M40 94 V118 M100 94 V124 M160 94 V118" stroke="#fbbf24" stroke-width="5"/></g>'+coins(id,seed);
 if(/dragon/.test(n)&&!/fish/.test(n))return '<path d="M28 122 Q8 58 66 42 Q48 12 92 8 Q86 36 122 40 Q172 44 166 90 Q196 76 188 116 Q152 102 132 128 Q92 152 52 134 Q28 140 28 122Z" fill="#15803d" stroke="#fde68a" stroke-width="4"/><path d="M58 52 Q82 70 70 104 M96 46 Q118 72 104 112" fill="none" stroke="rgba(255,255,255,.45)" stroke-width="6"/><path d="M66 42 L42 12 L84 30Z M112 40 L104 8 L132 34Z" fill="#f59e0b"/><circle cx="132" cy="66" r="9" fill="#fff"/><circle cx="135" cy="66" r="4.5" fill="#111827"/><path d="M148 90 Q168 100 182 88" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/><path d="M154 94 l5 12 7-10" fill="#fff"/><path d="M84 58 Q58 30 34 44 Q62 52 58 78 Q76 68 84 58Z" fill="#dc2626" stroke="#7f1d1d" stroke-width="2.5"/><circle cx="46" cy="34" r="16" fill="url(#r'+id+')" stroke="#fde68a" stroke-width="3"/><circle cx="170" cy="96" r="4" fill="#052e16"/>';
 if(/tiger|lion|jungle|buffalo|panda|wolf|bear/.test(n)){var face=/panda/.test(n)?'#f8fafc':/tiger/.test(n)?'#f59e0b':/lion|jungle/.test(n)?'#d97706':M;return '<path d="M14 150 Q22 84 8 30 Q42 66 34 150Z M186 150 Q178 84 192 30 Q158 66 166 150Z" fill="#14532d"/><circle cx="58" cy="44" r="19" fill="'+face+'" stroke="#451a03" stroke-width="3"/><circle cx="142" cy="44" r="19" fill="'+face+'" stroke="#451a03" stroke-width="3"/><circle cx="100" cy="82" r="52" fill="'+face+'" stroke="#451a03" stroke-width="3"/>'+(/tiger/.test(n)?'<path d="M62 48 L76 66 M138 48 L124 66 M100 32 V54 M54 82 H74 M146 82 H126" stroke="#111827" stroke-width="6" stroke-linecap="round"/>':'')+'<circle cx="80" cy="74" r="7" fill="#111827"/><circle cx="120" cy="74" r="7" fill="#111827"/><ellipse cx="100" cy="102" rx="25" ry="18" fill="#fff7ed"/><path d="M90 96 H110 L100 108Z" fill="#111827"/><path d="M62 60 L80 66 M138 60 L120 66" stroke="#111827" stroke-width="5" stroke-linecap="round"/>'+(/lion|jungle|king/.test(n)?crown(100,22,26):'')}
 if(/gem|diamond|crystal|jewel|elements/.test(n)){var cols=['#38bdf8','#e879f9','#4ade80','#fbbf24'];var o='';for(var i=0;i<3;i++){var x=52+i*48,y=74+(i===1?-16:8),s=i===1?40:30;o+='<path d="M'+(x-s*.7)+' '+(y-s*.6)+' H'+(x+s*.7)+' L'+(x+s)+' '+(y-s*.1)+' L'+x+' '+(y+s)+' L'+(x-s)+' '+(y-s*.1)+'Z" fill="'+cols[(i+seed)%4]+'" stroke="#e0f2fe" stroke-width="3"/><path d="M'+(x-s)+' '+(y-s*.1)+' H'+(x+s)+' M'+(x-s*.7)+' '+(y-s*.6)+' L'+(x-s*.25)+' '+(y-s*.1)+' L'+x+' '+(y+s)+' L'+(x+s*.25)+' '+(y-s*.1)+' L'+(x+s*.7)+' '+(y-s*.6)+'" fill="none" stroke="rgba(255,255,255,.8)" stroke-width="2.5"/>'}return o+coins(id,seed)}
 if(/princess|queen|star/.test(n)&&!/fish/.test(n))return '<path d="M100 10 L114 52 L158 54 L124 82 L136 126 L100 100 L64 126 L76 82 L42 54 L86 52Z" fill="url(#g'+id+')" stroke="#92400e" stroke-width="3"/>'+crown(100,74,34)+'<circle cx="38" cy="38" r="5" fill="#fff"/><circle cx="166" cy="42" r="6" fill="#fff"/><circle cx="154" cy="116" r="5" fill="#fde68a"/>';
 if(/book|ancient/.test(n))return '<path d="M100 34 Q70 16 34 26 V118 Q70 108 100 126 Q130 108 166 118 V26 Q130 16 100 34Z" fill="#fef3c7" stroke="#92400e" stroke-width="4"/><path d="M100 34 V126" stroke="#b45309" stroke-width="4"/><path d="M48 48 Q72 40 88 50 M48 68 Q72 60 88 70 M48 88 Q72 80 88 90 M112 50 Q128 40 152 48 M112 70 Q128 60 152 68" stroke="#a16207" stroke-width="4" fill="none"/><circle cx="132" cy="92" r="17" fill="#dc2626" stroke="#fde68a" stroke-width="3"/><text x="132" y="100" font-size="19" font-weight="900" text-anchor="middle" fill="#fff">★</text>';
 if(/gods|demons|zeus|olympus|temple/.test(n))return temple(id);
 if(/fruit/.test(n))return '<circle cx="72" cy="90" r="44" fill="url(#r'+id+')" stroke="#991b1b" stroke-width="3"/><path d="M72 50 Q78 22 106 16" fill="none" stroke="#78350f" stroke-width="7" stroke-linecap="round"/><path d="M102 14 Q138 2 144 30 Q116 44 102 14Z" fill="#22c55e"/><circle cx="54" cy="72" r="13" fill="rgba(255,255,255,.45)"/><circle cx="140" cy="104" r="32" fill="url(#o'+id+')" stroke="#9a3412" stroke-width="3"/><path d="M140 74 Q146 56 164 54" stroke="#78350f" stroke-width="5" fill="none"/><circle cx="128" cy="92" r="9" fill="rgba(255,255,255,.45)"/>';
 if(/fire/.test(n))return '<path d="M100 6 Q126 44 142 70 Q160 104 128 130 Q100 148 70 128 Q40 104 60 68 Q70 50 62 30 Q84 48 88 66 Q96 38 100 6Z" fill="url(#o'+id+')" stroke="#7c2d12" stroke-width="3"/><path d="M100 58 Q122 84 114 112 Q100 128 84 110 Q72 88 92 66 Q96 60 100 58Z" fill="#fde047"/><text x="100" y="146" font-size="15" font-weight="900" letter-spacing="3" text-anchor="middle" fill="#fdba74">WILD FIRE</text>';
 if(/money|cash|bank|rich|empire|gold|fortune|treasure|ocean|wealth|rain|jackpot/.test(n)&&t==='slots'){
   if(/rain/.test(n))return '<ellipse cx="100" cy="42" rx="56" ry="28" fill="#334155" stroke="#94a3b8" stroke-width="3"/><ellipse cx="70" cy="52" rx="38" ry="22" fill="#475569"/>'+coins(id,seed)+'<g stroke="#fbbf24" stroke-width="4" stroke-linecap="round"><path d="M52 76 l-8 22 M86 80 l-8 24 M120 80 l-8 24 M150 74 l-8 22"/></g><path d="M34 132 Q100 112 166 132 L156 146 H44Z" fill="url(#g'+id+')"/>';
   if(/bank|empire/.test(n))return '<path d="M100 8 L178 44 H22Z" fill="url(#g'+id+')" stroke="#92400e" stroke-width="3"/><text x="100" y="38" font-size="24" font-weight="900" text-anchor="middle" fill="#451a03">৳</text>'+[38,68,98,128].map(function(x){return '<rect x="'+x+'" y="52" width="18" height="58" fill="#f8fafc" stroke="#cbd5e1" stroke-width="2"/>'}).join('')+'<rect x="24" y="112" width="152" height="16" fill="url(#g'+id+')"/>'+chips(34,142,'#14532d','#7f1d1d')+chips(166,142,'#0b1e3a','#14532d');
   if(/treasure|ocean/.test(n))return '<path d="M0 124 Q34 110 66 124 T132 124 T200 124 V150 H0Z" fill="rgba(2,80,120,.55)"/><rect x="36" y="66" width="128" height="62" rx="10" fill="#92400e" stroke="#451a03" stroke-width="4"/><path d="M36 78 Q100 30 164 78Z" fill="#b45309" stroke="#451a03" stroke-width="4"/><path d="M36 92 H164 M62 52 V128 M138 52 V128" stroke="#fbbf24" stroke-width="7"/><rect x="86" y="84" width="28" height="30" rx="6" fill="url(#g'+id+')" stroke="#92400e" stroke-width="3"/><circle cx="100" cy="97" r="6" fill="#451a03"/>'+coins(id,seed);
   return slotMachine(id,M,['৳','৳','৳'],'JACKPOT')+coins(id,seed);
 }
 if(/magic cards|super ace|ace/.test(n))return card(66,78,-14,'A','♠',false)+card(104,70,0,'A','♥',true)+card(140,80,14,'A','♦',true)+crown(100,18,22)+chips(30,140,'#7f1d1d','#0b1e3a')+chips(172,140,'#14532d','#7f1d1d');
 if(/ludo/.test(n))return '<rect x="34" y="16" width="132" height="118" rx="14" fill="#fffdf5" stroke="#334155" stroke-width="4"/><rect x="42" y="24" width="52" height="44" fill="#fecaca"/><rect x="106" y="24" width="52" height="44" fill="#bbf7d0"/><rect x="42" y="82" width="52" height="44" fill="#bfdbfe"/><rect x="106" y="82" width="52" height="44" fill="#fde68a"/><circle cx="68" cy="46" r="13" fill="#dc2626" stroke="#fff" stroke-width="3"/><circle cx="132" cy="46" r="13" fill="#16a34a" stroke="#fff" stroke-width="3"/><circle cx="68" cy="104" r="13" fill="#2563eb" stroke="#fff" stroke-width="3"/><circle cx="132" cy="104" r="13" fill="#f59e0b" stroke="#fff" stroke-width="3"/><path d="M100 58 L116 75 L100 92 L84 75Z" fill="#fff" stroke="#334155" stroke-width="3"/>';
 if(/domino/.test(n))return '<g transform="rotate(-14 72 76)"><rect x="42" y="20" width="60" height="112" rx="12" fill="#fffdf5" stroke="#334155" stroke-width="3"/><path d="M42 76 H102" stroke="#334155" stroke-width="3"/><circle cx="72" cy="48" r="10" fill="#111827"/><circle cx="58" cy="98" r="8" fill="#dc2626"/><circle cx="86" cy="112" r="8" fill="#dc2626"/></g><g transform="rotate(16 136 82)"><rect x="108" y="30" width="56" height="104" rx="12" fill="#fef3c7" stroke="#92400e" stroke-width="3"/><path d="M108 82 H164" stroke="#92400e" stroke-width="3"/><circle cx="136" cy="56" r="9" fill="#111827"/><circle cx="136" cy="108" r="9" fill="#111827"/></g>';
 if(/rummy|callbreak|flower|flush|red black|ak47/.test(n))return card(62,80,-16,rank,suit,red)+card(100,70,0,'K',suits[(seed+1)%4],seed%2===0)+card(140,80,16,'Q',suits[(seed+2)%4],seed%2!==0)+chips(100,142,'#14532d','#7f1d1d');
 if(/cricket/.test(n))return '<circle cx="142" cy="48" r="30" fill="url(#r'+id+')" stroke="#7f1d1d" stroke-width="3"/><path d="M124 28 Q142 48 124 68 M160 28 Q142 48 160 68" fill="none" stroke="#fff" stroke-width="3" stroke-dasharray="5 4"/><g transform="rotate(38 74 84)"><rect x="58" y="30" width="34" height="92" rx="14" fill="#d9a441" stroke="#92400e" stroke-width="3"/><rect x="68" y="112" width="14" height="34" rx="6" fill="#451a03"/></g>'+diceArt(seed).replace('68','52');
 if(/keno|stock/.test(n)){var o='';for(var i=0;i<10;i++){var x=34+(i%5)*34,y=48+Math.floor(i/5)*48;o+='<circle cx="'+x+'" cy="'+y+'" r="17" fill="'+['#dc2626','#2563eb','#16a34a','#f59e0b','#7c3aed'][i%5]+'" stroke="#fff" stroke-width="3"/><text x="'+x+'" y="'+(y+6)+'" font-size="16" font-weight="900" text-anchor="middle" fill="#fff">'+(((seed>>>i)%49)+1)+'</text>'}return o+'<text x="100" y="140" font-size="15" font-weight="900" letter-spacing="3" text-anchor="middle" fill="#fde68a">KENO</text>'}
 if(/shark/.test(n))return fish(M,'#64748b','<path d="M104 44 L122 12 L132 48Z" fill="#475569"/><path d="M126 88 l6 12 7-11 6 11 7-12" fill="#fff"/>');
 if(/octopus/.test(n))return '<path d="M0 124 Q34 110 66 124 T132 124 T200 124 V150 H0Z" fill="rgba(2,80,120,.55)"/><path d="M52 92 Q46 28 100 24 Q154 28 148 92 Q136 78 126 96 Q116 78 104 96 Q92 78 82 96 Q70 78 60 96 Q54 84 52 92Z" fill="'+M+'" stroke="#f0abfc" stroke-width="3"/><circle cx="82" cy="66" r="8" fill="#fff"/><circle cx="118" cy="66" r="8" fill="#fff"/><circle cx="82" cy="66" r="4" fill="#111"/><circle cx="118" cy="66" r="4" fill="#111"/><path d="M88 86 Q100 94 112 86" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/>'+crown(100,16,22);
 if(/mermaid/.test(n))return fish(M,'#ec4899','<circle cx="128" cy="34" r="17" fill="#fde68a" stroke="#d97706" stroke-width="3"/><path d="M112 30 Q128 8 146 28 Q140 48 128 44 Q114 48 112 30Z" fill="#be185d"/>');
 if(/bomb/.test(n))return fish(M,'#334155','<circle cx="160" cy="40" r="24" fill="#111827" stroke="#475569" stroke-width="3"/><path d="M160 16 Q164 2 180 2" fill="none" stroke="#f59e0b" stroke-width="5"/><path d="M182 0 l3 9 9-3-6 8 8 6-10 1-1 10-6-8-9 4 5-9-8-6 10-1z" fill="#fde047"/>');
 if(/royal|king|master|legend|god/.test(n)&&/fish|ocean/.test(n))return fish(M,'#f59e0b','')+crown(104,22,28);
 if(/golden fish|gold fish/.test(n))return fish(G,'#f59e0b','');
 if(/dragon fish/.test(n))return fish(M,'#dc2626','<path d="M92 40 L76 14 L108 30Z M122 44 L118 14 L140 38Z" fill="#f59e0b"/>');
 switch(t){
  case 'fishing':return fish(M,['#f59e0b','#ec4899','#22c55e','#38bdf8'][seed%4],'');
  case 'teenpatti':case 'baccarat':case 'andar':case 'hilo':
    return '<ellipse cx="100" cy="126" rx="86" ry="20" fill="#14532d" stroke="#fbbf24" stroke-width="3"/>'+card(64,76,-15,rank,suit,red)+card(104,68,2,ranks[(seed>>>4)%6],suits[(seed+1)%4],seed%2===0)+card(142,78,15,ranks[(seed>>>5)%6],suits[(seed+2)%4],seed%2!==0)+chips(28,138,'#7f1d1d','#0b1e3a')+chips(174,138,'#14532d','#7f1d1d');
  case 'dice':case 'sicbo':return '<ellipse cx="100" cy="128" rx="84" ry="18" fill="#14532d" stroke="#fbbf24" stroke-width="3"/>'+diceArt(seed)+chips(28,140,'#7f1d1d','#14532d')+chips(174,140,'#0b1e3a','#7f1d1d');
  case 'wheel':case 'roulette':return wheelArt(id,seed%8,/roulette/.test(n)?'ROULETTE':'BIG WIN');
  case 'plinko':{var o='<path d="M100 6 L190 140 H10Z" fill="rgba(124,58,237,.35)" stroke="#c4b5fd" stroke-width="3"/>';for(var r=0;r<5;r++)for(var c=0;c<=r;c++)o+='<circle cx="'+(100+(c-r/2)*34)+'" cy="'+(36+r*23)+'" r="5" fill="#e2e8f0"/>';return o+'<circle cx="'+(86+(seed%30))+'" cy="22" r="13" fill="'+G+'" stroke="#92400e" stroke-width="3"/><text x="100" y="148" font-size="15" font-weight="900" text-anchor="middle" fill="#fde68a">100×</text>'}
  case 'mines':{var o='<rect x="34" y="18" width="132" height="112" rx="14" fill="#0b1e3a" stroke="#38bdf8" stroke-width="3"/>';for(var r2=0;r2<4;r2++)for(var c2=0;c2<4;c2++){var x=52+c2*32,y=38+r2*26;o+='<rect x="'+(x-13)+'" y="'+(y-11)+'" width="26" height="22" rx="6" fill="'+((r2*4+c2)===(seed%16)?'#7f1d1d':'#14532d')+'" stroke="rgba(255,255,255,.35)"/><text x="'+x+'" y="'+(y+6)+'" font-size="15" text-anchor="middle">'+((r2*4+c2)===(seed%16)?'💣':'💎')+'</text>'}return o}
  case 'scratch':return '<g transform="rotate(-6 100 76)"><rect x="30" y="20" width="140" height="110" rx="15" fill="'+M+'" stroke="#fde68a" stroke-width="4"/><rect x="44" y="40" width="112" height="50" rx="10" fill="#e2e8f0"/><text x="100" y="76" font-size="32" font-weight="900" text-anchor="middle" fill="#b45309">৳ ৳ ৳</text><text x="100" y="116" font-size="19" font-weight="900" letter-spacing="3" text-anchor="middle" fill="#fff">WINNER</text></g><circle cx="166" cy="118" r="17" fill="'+G+'" stroke="#92400e" stroke-width="3"/>';
  case 'olympus':return temple(id);
  default:{
    var sets=[['7','7','7'],['★','★','★'],['♠','♥','♦'],['BAR','7','BAR'],['◆','◆','◆'],['🍒','7','🍒'],['🔔','7','🔔'],['♣','♠','♥']];
    return slotMachine(id,M,sets[seed%sets.length],/pro/.test(n)?'PRO SLOTS':/joy/.test(n)?'JOY SLOTS':'SUPER WIN')+coins(id,seed);
  }
 }
}
function initials(en){
 var w=en.replace(/^(New JILI|New)\s+/,'').split(/\s+/).filter(function(x){return /[A-Za-z0-9]/.test(x)});
 if(!w.length)return 'NG';
 if(w.length===1)return w[0].slice(0,2).toUpperCase();
 return (w[0][0]+w[w.length-1][0]).toUpperCase();
}
function pattern(seed,id){
 var kind=seed%4,o='',i,x,y;
 if(kind===0){for(i=0;i<12;i++){var a=i*Math.PI/6;o+='<path d="M100 75 L'+(100+150*Math.cos(a))+' '+(75+150*Math.sin(a))+' L'+(100+150*Math.cos(a+.13))+' '+(75+150*Math.sin(a+.13))+'Z" fill="rgba(255,255,255,.055)"/>'}}
 else if(kind===1){for(y=14;y<150;y+=24)for(x=14+((y/24)%2)*12;x<200;x+=24)o+='<circle cx="'+x+'" cy="'+y+'" r="3.2" fill="rgba(255,255,255,.13)"/>'}
 else if(kind===2){for(i=-5;i<8;i++)o+='<path d="M'+(i*36)+' 150 L'+(i*36+90)+' 0" stroke="rgba(255,255,255,.07)" stroke-width="11"/>'}
 else{for(i=0;i<5;i++){y=18+i*30;o+='<path d="M-10 '+y+' L50 '+(y-16)+' L110 '+y+' L170 '+(y-16)+' L230 '+y+'" fill="none" stroke="rgba(253,230,138,.10)" stroke-width="7"/>'}}
 return o;
}
document.querySelectorAll('.game-card').forEach(function(cardEl,i){
 var em=cardEl.querySelector('.tile-emoji'); if(!em)return;
 var name=(cardEl.getAttribute('data-name')||'').toLowerCase();
 var enEl=cardEl.querySelector('.gc-name');
 var en=enEl?(enEl.getAttribute('data-en')||enEl.textContent||''):'';
 /* unique per tile: title + engine + category + position, so no two
    logos share seed, hue, pattern or emblem even on the same engine */
 var seed=hash(en+'|'+(cardEl.getAttribute('data-goto')||'')+'|'+(cardEl.getAttribute('data-cat')||'')+'|'+i);
 var h=Math.floor((i*137.508+(seed%47))%360),id='t'+i;
 var ini=initials(en),rot=((seed>>>5)%7)-3,scl=(0.96+((seed>>>8)%9)/100).toFixed(2);
 var art=document.createElement('span'); art.className='tile-art'; art.setAttribute('aria-hidden','true'); art.title=en;
 art.innerHTML='<svg viewBox="0 0 200 150" preserveAspectRatio="xMidYMid slice" role="img" aria-label="'+esc(en)+'"><defs>'
 +'<linearGradient id="g'+id+'" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff7ad"/><stop offset=".45" stop-color="#fbbf24"/><stop offset="1" stop-color="#b45309"/></linearGradient>'
 +'<linearGradient id="m'+id+'" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="hsl('+h+',92%,68%)"/><stop offset=".5" stop-color="hsl('+h+',88%,44%)"/><stop offset="1" stop-color="hsl('+((h+55)%360)+',88%,26%)"/></linearGradient>'
 +'<radialGradient id="bg'+id+'" cx=".5" cy=".18" r=".95"><stop offset="0" stop-color="hsl('+h+',90%,42%)"/><stop offset=".55" stop-color="hsl('+((h+30)%360)+',85%,20%)"/><stop offset="1" stop-color="#04102e"/></radialGradient>'
 +'<radialGradient id="r'+id+'"><stop offset="0" stop-color="#fca5a5"/><stop offset="1" stop-color="#b91c1c"/></radialGradient>'
 +'<radialGradient id="o'+id+'"><stop offset="0" stop-color="#fed7aa"/><stop offset="1" stop-color="#ea580c"/></radialGradient>'
 +'<filter id="s'+id+'" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="5" stdDeviation="4" flood-opacity=".55"/></filter></defs>'
 +'<rect width="200" height="150" fill="url(#bg'+id+')"/>'
 +pattern(seed,id)
 +'<ellipse cx="100" cy="34" rx="92" ry="52" fill="rgba(255,255,255,.14)"/>'
 +spark(seed)
 +'<ellipse cx="100" cy="134" rx="76" ry="13" fill="rgba(0,0,0,.5)"/>'
 +'<g filter="url(#s'+id+')" transform="translate(100 75) rotate('+rot+') scale('+scl+') translate(-100 -75)">'+main(cardEl.getAttribute('data-goto')||'slots',id,h,(en+' '+name).toLowerCase(),seed)+'</g>'
 /* per-game emblem: title initials in a gold medallion */
 +'<g><circle cx="176" cy="24" r="19" fill="#0b1e3a" stroke="url(#g'+id+')" stroke-width="3.5"/><circle cx="176" cy="24" r="14.5" fill="none" stroke="rgba(253,230,138,.65)" stroke-width="1.4"/><text x="176" y="30" font-size="'+(ini.length>1?14:17)+'" font-weight="900" letter-spacing="1" text-anchor="middle" fill="#fde68a">'+esc(ini)+'</text></g>'
 +'<rect x="3" y="3" width="194" height="144" rx="14" fill="none" stroke="rgba(253,230,138,.55)" stroke-width="2"/>'
 +'<path d="M0 0 H200 V52 Q100 86 0 40Z" fill="rgba(255,255,255,.10)"/>'
 +'</svg>';
 em.replaceWith(art);
});
})();

/* Small horizontal ad box — game screen only, reserved 50px, no tap overlap.
   Adsterra 320x50. Invoke uses document.write, so web runs it in an srcdoc
   iframe; the local app (appassets origin, not the approved site) loads the
   hosted ad.html instead so the ad network sees the approved domain.
   House promo fallback (EN|বাংলা) shows if no fill in ~4s. Ads load lazily
   on first game view, pause off-game/hidden, refresh every 60s.
   Remote config feat_ads off -> body.ng-ads-off hides box + reserved space. */
(function(){try{
 if(document.getElementById('ngAdBox'))return;
 var KEY='10bf6c473d4bb4118a892ea4e809f02d';
 var isApp=/appassets\.androidplatform\.net/i.test(location.hostname);
 var box=document.createElement('div');box.id='ngAdBox';box.setAttribute('aria-label','Advertisement');
 box.innerHTML='<div id="ngAdSlot" style="position:relative;width:min(320px,100vw);height:50px;margin:0 auto;overflow:hidden">'
  +'<iframe id="ngAdFrame" title="Advertisement" scrolling="no" frameborder="0" width="320" height="50" style="display:block;width:320px;max-width:100%;height:50px;border:0;overflow:hidden;background:transparent;margin:0 auto"></iframe>'
  +'<div id="ngAdFallback" role="button" tabindex="0" style="position:absolute;inset:0;display:none;align-items:center;justify-content:center;gap:8px;cursor:pointer;background:linear-gradient(90deg,#04102e,#0a2a6b 55%,#065f46);color:#f5c542;font-weight:800;font-size:13px;letter-spacing:.04em;text-align:center;padding:0 10px">'
  +'<span id="ngAdFbText"></span><span id="ngAdFbBtn" style="color:#fff;background:#16a34a;border-radius:4px;padding:4px 10px;font-size:12px;white-space:nowrap"></span></div></div>';
 document.body.appendChild(box);
 var frame=document.getElementById('ngAdFrame'),fb=document.getElementById('ngAdFallback');
 function lang(){var bn=(document.documentElement.lang||'').indexOf('bn')===0;
  document.getElementById('ngAdFbText').textContent=bn?'\uD83C\uDFB0 NEW JILI \u00B7 ১৫৯+ গেম':'\uD83C\uDFB0 NEW JILI \u00B7 159+ GAMES';
  document.getElementById('ngAdFbBtn').textContent=bn?'ডিপোজিট':'DEPOSIT';
  fb.setAttribute('aria-label',bn?'ডিপোজিট করুন':'Deposit');}
 lang();
 if(window.MutationObserver)new MutationObserver(lang).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
 var filled=false,loaded=false,lastLoad=0;
 function loadAd(){loaded=true;lastLoad=Date.now();
  if(isApp){frame.removeAttribute('srcdoc');
   frame.src='https://new-jili-games.pages.dev/games/ad.html?r='+lastLoad;}
  else{frame.removeAttribute('src');
   frame.srcdoc='<!DOCTYPE html><html><head><meta charset="utf-8"><style>body{margin:0;padding:0;overflow:hidden;background:transparent}</style></head><body>'
    +'<scr'+'ipt type="text/javascript">atOptions={\'key\':\''+KEY+'\',\'format\':\'iframe\',\'height\':50,\'width\':320,\'params\':{}};</scr'+'ipt>'
    +'<scr'+'ipt type="text/javascript" src="//www.highperformanceformat.com/'+KEY+'/invoke.js"></scr'+'ipt>'
    +'</body></html>';}
  setTimeout(check,4000);setTimeout(check,8000);}
 function adFilled(){if(isApp)return filled;
  try{var d=frame.contentDocument;if(!d||!d.body)return false;
   return !!(d.querySelector('iframe,img,a')&&d.body.innerHTML.replace(/<script[\s\S]*?<\/script>/gi,'').trim().length>20);}catch(e){return true;}}
 function check(){fb.style.display=adFilled()?'none':'flex';}
 window.addEventListener('message',function(e){
  if(e.data&&e.data.ngAd==='filled'){filled=true;fb.style.display='none';}
  else if(e.data&&e.data.ngAd==='empty'){filled=false;fb.style.display='flex';}});
 function goDeposit(){if(window.showView)window.showView('deposit');}
 fb.addEventListener('click',goDeposit);
 fb.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' ')goDeposit();});
 var games=['slots','crash','jetx','olympus','baccarat','roulette','fishing','teenpatti','andar','sicbo','dice','mines','hilo','wheel','plinko','scratch'];
 function sync(){var a=document.querySelector('.view.active');var id=a?a.id.replace('view-',''):'';
  var on=games.indexOf(id)>=0&&!document.body.classList.contains('ng-ads-off');
  document.body.classList.toggle('ng-ad-on',on);
  if(on&&!document.hidden&&(!loaded||Date.now()-lastLoad>60000))loadAd();}
 sync();setInterval(sync,600);
 document.addEventListener('visibilitychange',sync);
}catch(e){}})();
