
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

/* === Rich 3D SVG tile icons (replaces emoji tiles) === */
(function(){
function hash(s){var h=0;for(var i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))>>>0;return h}
function coins(id,n){var o='';for(var i=0;i<n;i++){var x=18+((i*53)%164),y=118+((i*29)%34),r=7+((i*7)%6);o+='<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="url(#g'+id+')" stroke="#8a5a00" stroke-width="1.5"/><text x="'+x+'" y="'+(y+r*.38)+'" font-size="'+r+'" font-weight="900" text-anchor="middle" fill="#7a4d00">৳</text>'}return o}
function rays(h){var o='';for(var i=0;i<12;i++)o+='<path d="M100 78 L'+(100+150*Math.cos(i*Math.PI/6))+' '+(78+150*Math.sin(i*Math.PI/6))+' L'+(100+150*Math.cos((i+.5)*Math.PI/6))+' '+(78+150*Math.sin((i+.5)*Math.PI/6))+' Z" fill="hsla('+h+',95%,65%,.10)"/>';return o}
function main(t,id,h,name){
 var G='url(#g'+id+')',M='url(#m'+id+')',W='#fff';
 if(/gem|diamond|crystal|jewel/.test(name))t='gem';
 else if(/dragon/.test(name))t='dragon';
 else if(/tiger|buffalo|panda|lion|wolf|bear/.test(name))t='beast';
 else if(/fruit|candy|sweet/.test(name))t='fruit';
 else if(/pirate|treasure|gold|money|cash|coin|bank|rich|fortune/.test(name)&&t==='slots')t='money';
 switch(t){
 case 'crash':return '<path d="M8 128 Q70 118 118 62 T196 18" fill="none" stroke="#22c55e" stroke-width="7" stroke-linecap="round" filter="url(#s'+id+')"/><g transform="translate(128 34) rotate(-24)"><path d="M0 18 Q34 2 66 14 Q38 24 14 30 L4 44 L-4 28 Q-14 22 0 18Z" fill="'+W+'" stroke="#0ea5e9" stroke-width="3"/><path d="M22 16 L38 2 L46 14Z" fill="#e11d48"/><circle cx="42" cy="16" r="5" fill="#38bdf8"/></g><text x="42" y="58" font-size="30" font-weight="900" fill="'+G+'" stroke="#713f12">9.08×</text>';
 case 'jetx':return '<path d="M14 132 Q84 116 132 58" fill="none" stroke="#f59e0b" stroke-width="7" stroke-linecap="round"/><g transform="translate(118 18) rotate(38)"><path d="M20 0 Q42 30 36 74 L20 62 L4 74 Q-2 30 20 0Z" fill="'+M+'" stroke="#7dd3fc" stroke-width="3"/><circle cx="20" cy="34" r="10" fill="#0c4a6e" stroke="#bae6fd" stroke-width="3"/><path d="M4 66 L-14 92 L8 84Z M36 66 L54 92 L32 84Z" fill="#e11d48"/><path d="M13 76 Q20 104 27 76 Q20 86 13 76Z" fill="#fbbf24"/></g>';
 case 'fishing':return '<path d="M0 116 Q34 100 66 116 T132 116 T200 116 V150 H0Z" fill="hsla(199,90%,45%,.55)"/><g transform="translate(38 34)"><path d="M6 44 Q52 2 104 40 Q128 18 122 52 Q128 86 102 64 Q50 100 6 44Z" fill="'+M+'" stroke="#fef08a" stroke-width="3"/><path d="M34 24 Q52 48 34 74 M62 18 Q82 48 62 82" fill="none" stroke="rgba(255,255,255,.65)" stroke-width="5"/><circle cx="88" cy="42" r="7" fill="#082f49"/><circle cx="90" cy="40" r="2.5" fill="#fff"/></g><circle cx="164" cy="30" r="10" fill="none" stroke="#fbbf24" stroke-width="4"/><path d="M164 40 V74" stroke="#e2e8f0" stroke-width="3"/>';
 case 'teenpatti':case 'baccarat':case 'andar':case 'hilo':return '<g transform="rotate(-14 72 78)"><rect x="38" y="26" width="68" height="98" rx="10" fill="#f8fafc" stroke="#cbd5e1" stroke-width="3"/><text x="52" y="58" font-size="34" font-weight="900" fill="#111827">A</text><text x="72" y="104" font-size="42" text-anchor="middle" fill="#111827">♠</text></g><g transform="rotate(13 132 78)"><rect x="98" y="26" width="68" height="98" rx="10" fill="#fff7ed" stroke="#fdba74" stroke-width="3"/><text x="112" y="58" font-size="34" font-weight="900" fill="#dc2626">K</text><text x="132" y="104" font-size="42" text-anchor="middle" fill="#dc2626">♥</text></g>';
 case 'dice':case 'sicbo':return '<g transform="rotate(-12 70 82)"><rect x="30" y="42" width="80" height="80" rx="16" fill="'+W+'" stroke="#94a3b8" stroke-width="3"/><circle cx="54" cy="66" r="10" fill="#dc2626"/><circle cx="86" cy="98" r="10" fill="#111827"/><circle cx="86" cy="66" r="10" fill="#111827"/><circle cx="54" cy="98" r="10" fill="#111827"/></g><g transform="rotate(14 140 70)"><rect x="104" y="34" width="72" height="72" rx="15" fill="#fef3c7" stroke="#f59e0b" stroke-width="3"/><circle cx="140" cy="70" r="13" fill="#dc2626"/></g>';
 case 'wheel':case 'roulette':return '<circle cx="100" cy="76" r="58" fill="#111827" stroke="'+G+'" stroke-width="8"/><circle cx="100" cy="76" r="34" fill="#14532d" stroke="#fbbf24" stroke-width="3"/>'+[0,45,90,135,180,225,270,315].map(function(a){return '<rect x="94" y="22" width="12" height="22" rx="4" fill="'+(a%90?'#dc2626':'#f8fafc')+'" transform="rotate('+a+' 100 76)"/>'}).join('')+'<circle cx="100" cy="76" r="13" fill="'+G+'"/><circle cx="146" cy="34" r="9" fill="#fff" stroke="#94a3b8"/>';
 case 'plinko':return '<path d="M100 8 L188 142 H12Z" fill="hsla(262,80%,55%,.35)" stroke="#c4b5fd" stroke-width="3"/>'+[0,1,2,3,4].map(function(r){var o='';for(var c=0;c<=r;c++)o+='<circle cx="'+(100+(c-r/2)*34)+'" cy="'+(38+r*24)+'" r="5" fill="#e2e8f0"/>';return o}).join('')+'<circle cx="112" cy="24" r="13" fill="'+G+'" stroke="#92400e" stroke-width="3"/><text x="100" y="146" font-size="17" font-weight="900" text-anchor="middle" fill="#fde68a">100×</text>';
 case 'mines':return '<circle cx="100" cy="84" r="46" fill="url(#b'+id+')" stroke="#475569" stroke-width="4"/><path d="M100 38 Q104 14 128 12" fill="none" stroke="#f59e0b" stroke-width="6" stroke-linecap="round"/><path d="M128 4 l4 12 12-4-8 10 10 8-13 1-2 13-7-11-12 5 6-12-11-7 13-2z" fill="#fde047"/><circle cx="82" cy="66" r="13" fill="rgba(255,255,255,.35)"/><text x="100" y="98" font-size="30" font-weight="900" text-anchor="middle" fill="#fca5a5">💣</text>';
 case 'scratch':return '<g transform="rotate(-6 100 76)"><rect x="34" y="24" width="132" height="104" rx="14" fill="'+M+'" stroke="#fde68a" stroke-width="4"/><rect x="48" y="42" width="104" height="48" rx="10" fill="#e2e8f0"/><text x="100" y="78" font-size="34" font-weight="900" text-anchor="middle" fill="#b45309">৳৳৳</text><text x="100" y="114" font-size="19" font-weight="900" text-anchor="middle" fill="#fff">WINNER</text></g>';
 case 'olympus':return '<path d="M100 8 L172 44 H28Z" fill="'+G+'" stroke="#92400e" stroke-width="3"/>'+[42,72,102,132].map(function(x){return '<rect x="'+x+'" y="50" width="18" height="66" rx="4" fill="#f8fafc" stroke="#cbd5e1" stroke-width="2"/>'}).join('')+'<rect x="24" y="118" width="152" height="16" rx="5" fill="'+G+'"/><path d="M104 34 L84 78 H102 L88 112 L126 64 H106Z" fill="#fde047" stroke="#b45309" stroke-width="2"/>';
 case 'gem':return '<path d="M58 26 H142 L176 62 L100 136 L24 62Z" fill="'+M+'" stroke="#bae6fd" stroke-width="4"/><path d="M24 62 H176 M58 26 L78 62 L100 136 L124 62 L142 26 M78 62 H124" fill="none" stroke="rgba(255,255,255,.75)" stroke-width="3"/><path d="M58 26 L100 62 L142 26" fill="rgba(255,255,255,.35)"/>';
 case 'dragon':return '<path d="M34 116 Q20 58 74 44 Q58 18 96 10 Q92 38 124 42 Q168 48 164 92 Q190 82 184 116 Q150 104 132 126 Q96 148 58 132 Q36 138 34 116Z" fill="'+M+'" stroke="#fde68a" stroke-width="4"/><circle cx="128" cy="66" r="8" fill="#fff"/><circle cx="130" cy="66" r="4" fill="#111827"/><path d="M146 88 Q164 96 176 86" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/><path d="M70 46 L52 18 L88 34Z" fill="#f59e0b"/>';
 case 'beast':return '<circle cx="100" cy="78" r="52" fill="'+M+'" stroke="#fde68a" stroke-width="4"/><path d="M58 44 L44 14 L78 30Z M142 44 L156 14 L122 30Z" fill="'+M+'" stroke="#fde68a" stroke-width="3"/><circle cx="80" cy="70" r="7" fill="#111827"/><circle cx="120" cy="70" r="7" fill="#111827"/><ellipse cx="100" cy="98" rx="24" ry="17" fill="#fff7ed"/><path d="M92 92 H108 L100 104Z" fill="#111827"/><path d="M62 58 L78 64 M138 58 L122 64" stroke="#111827" stroke-width="5" stroke-linecap="round"/>';
 case 'fruit':return '<circle cx="76" cy="88" r="42" fill="url(#r'+id+')" stroke="#991b1b" stroke-width="3"/><path d="M76 48 Q82 22 108 18" fill="none" stroke="#78350f" stroke-width="7" stroke-linecap="round"/><path d="M104 16 Q136 4 142 30 Q116 44 104 16Z" fill="#22c55e"/><circle cx="60" cy="72" r="12" fill="rgba(255,255,255,.45)"/><circle cx="136" cy="102" r="30" fill="url(#o'+id+')" stroke="#9a3412" stroke-width="3"/>';
 case 'money':return '<rect x="30" y="44" width="140" height="76" rx="12" fill="url(#gr'+id+')" stroke="#bbf7d0" stroke-width="4" transform="rotate(-6 100 82)"/><circle cx="100" cy="82" r="27" fill="#ecfdf5" stroke="#16a34a" stroke-width="3"/><text x="100" y="94" font-size="34" font-weight="900" text-anchor="middle" fill="#15803d">৳</text><circle cx="48" cy="116" r="20" fill="'+G+'" stroke="#92400e" stroke-width="3"/><circle cx="156" cy="42" r="17" fill="'+G+'" stroke="#92400e" stroke-width="3"/>';
 default:return '<rect x="42" y="22" width="116" height="104" rx="18" fill="'+M+'" stroke="#fde68a" stroke-width="4"/><rect x="56" y="42" width="88" height="46" rx="10" fill="#fff7ed" stroke="#f59e0b" stroke-width="3"/><text x="100" y="79" font-size="38" font-weight="900" text-anchor="middle" fill="#dc2626">777</text><circle cx="72" cy="108" r="9" fill="#22c55e"/><circle cx="100" cy="108" r="9" fill="#fbbf24"/><circle cx="128" cy="108" r="9" fill="#38bdf8"/><path d="M158 44 h18 v48" fill="none" stroke="#e2e8f0" stroke-width="7" stroke-linecap="round"/><circle cx="176" cy="38" r="13" fill="url(#r'+id+')"/>';
 }
}
document.querySelectorAll('.game-card').forEach(function(card,i){
 var em=card.querySelector('.tile-emoji'); if(!em)return;
 var name=(card.getAttribute('data-name')||'').toLowerCase();
 var h=hash(name)%360, id='t'+i;
 var art=document.createElement('span'); art.className='tile-art'; art.setAttribute('aria-hidden','true');
 art.innerHTML='<svg viewBox="0 0 200 150" preserveAspectRatio="xMidYMid slice"><defs>'
 +'<linearGradient id="g'+id+'" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff7ad"/><stop offset=".45" stop-color="#fbbf24"/><stop offset="1" stop-color="#b45309"/></linearGradient>'
 +'<linearGradient id="m'+id+'" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="hsl('+h+',95%,72%)"/><stop offset=".5" stop-color="hsl('+h+',90%,48%)"/><stop offset="1" stop-color="hsl('+((h+50)%360)+',90%,30%)"/></linearGradient>'
 +'<radialGradient id="b'+id+'"><stop offset="0" stop-color="#64748b"/><stop offset="1" stop-color="#0f172a"/></radialGradient>'
 +'<radialGradient id="r'+id+'"><stop offset="0" stop-color="#fca5a5"/><stop offset="1" stop-color="#b91c1c"/></radialGradient>'
 +'<radialGradient id="o'+id+'"><stop offset="0" stop-color="#fed7aa"/><stop offset="1" stop-color="#ea580c"/></radialGradient>'
 +'<linearGradient id="gr'+id+'" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#4ade80"/><stop offset="1" stop-color="#166534"/></linearGradient>'
 +'<filter id="s'+id+'"><feDropShadow dx="0" dy="5" stdDeviation="4" flood-opacity=".55"/></filter></defs>'
 +rays(h)+'<ellipse cx="100" cy="132" rx="72" ry="13" fill="rgba(0,0,0,.45)"/>'
 +'<g filter="url(#s'+id+')">'+main(card.getAttribute('data-goto')||'slots',id,h,name)+'</g>'
 +coins(id,5)+'</svg>';
 em.replaceWith(art);
});
})();
