
/* ===== 10 Players vs Admin simulation =====
   Transparent fixed-RTP math only: every bet by every player is an
   independent crash draw crash = (1 - edge) / (1 - random) under the SAME
   house edge; players auto cash out at 2.00x. Outcomes NEVER depend on any
   player's balance, identity or past rounds — no per-player rigging, no
   bait wins, no profit caps. Individuals win and lose naturally; the admin
   edge only shows up as an expected value over aggregate volume, so a
   short session can still lose money for the admin. 
   touches no real balance or ledger. */
(function(){
"use strict";
var $=function(id){return document.getElementById(id)};
var betValEl=$("pvaBetVal"),betValLabel=$("pvaBetValLabel"),modeSeg=$("pvaBetModeSeg"),
    edgeEl=$("pvaEdge"),edgeValEl=$("pvaEdgeVal"),segEl=$("pvaRoundsSeg"),
    runBtn=$("pvaRunBtn"),pauseBtn=$("pvaPauseBtn"),resetBtn=$("pvaResetBtn"),
    topupBtn=$("pvaTopupBtn"),statusEl=$("pvaStatus"),canvas=$("pvaChart"),
    formulaEl=$("pvaFormula");
if(!betValEl||!canvas) return;
var ownerEdgeEl=$("edgeRange"),capEl=$("capRange");
var CASHOUT=2.00;
var STARTS=[200,300,500,750,1000,1500,2000,3000,5000,10000];
var TOTAL_START=STARTS.reduce(function(a,b){return a+b},0);
var totalRounds=1000,betMode="pct";
var S=null,timer=null,running=false,paused=false;

function fmt(n){return (n<0?"−৳":"৳")+Math.abs(n).toLocaleString("en-US",{minimumFractionDigits:2,maximumFractionDigits:2})}
function fmtCompact(n){
  var a=Math.abs(n),s=n<0?"−৳":"৳";
  if(a>=10000) return s+(a/1000).toFixed(a>=100000?0:1)+"k";
  return s+Math.round(a).toLocaleString("en-US");
}
function cents(n){return Math.round(n*100)/100}
function edgePct(){return parseFloat(edgeEl.value)||5}

function syncEdgeLabel(){
  var e=edgePct();
  edgeValEl.textContent=(e%1?e.toFixed(1):e)+"% · RTP "+(100-e).toFixed(1)+"%";
  formulaEl.innerHTML="<b style='color:#fff'>হিসাব মিলিয়ে দেখুন (aggregate):</b> "+
    "Admin profit = মোট wagered − মোট paid out &nbsp;•&nbsp; "+
    "সব player-এর মোট final = মোট start ("+fmt(TOTAL_START)+") + top-up − wagered + paid out<br>"+
    "<span style='color:#c7d0e8'>প্রতি bet: <code>crash = (1 − edge) ÷ (1 − random)</code> — crash ≥ 2.00× হলে player 2× ফেরত পায় (জয়), তার আগে crash হলে bet হারায়। "+
    "Edge "+(e%1?e.toFixed(1):e)+"% হলে প্রত্যেকের জয়ের সম্ভাবনা "+((100-e)/2).toFixed(1)+"%, RTP "+(100-e).toFixed(1)+"% — প্রতি ৳100 wagered-এ গড়ে ৳"+(100-e).toFixed(0)+" playerদের কাছে ফেরত, ৳"+e.toFixed(0)+" admin-এর কাছে থাকে। "+
    "১০ জনের সবার জন্য একই edge; কারো ব্যালেন্স বা পরিচয় দেখে outcome বদলায় না — তাই কেউ লাভে, কেউ লসে থাকবেই, admin-এর ছবিটা পরিষ্কার হয় মোট volume-এ।</span>";
}
/* two-way link with the Owner Panel house-edge slider */
edgeEl.addEventListener("input",function(){
  if(ownerEdgeEl && ownerEdgeEl.value!==edgeEl.value){
    ownerEdgeEl.value=edgeEl.value;
    ownerEdgeEl.dispatchEvent(new Event("input",{bubbles:true}));
  }
  syncEdgeLabel();
});
if(ownerEdgeEl) ownerEdgeEl.addEventListener("input",function(){
  if(edgeEl.value!==ownerEdgeEl.value) edgeEl.value=ownerEdgeEl.value;
  syncEdgeLabel();
});
segEl.querySelectorAll("button").forEach(function(b){
  b.addEventListener("click",function(){
    if(running) return;
    segEl.querySelectorAll("button").forEach(function(x){x.classList.remove("on")});
    b.classList.add("on");
    totalRounds=parseInt(b.getAttribute("data-rounds"),10)||1000;
    resetSim(false);
  });
});
modeSeg.querySelectorAll("button").forEach(function(b){
  b.addEventListener("click",function(){
    if(running) return;
    modeSeg.querySelectorAll("button").forEach(function(x){x.classList.remove("on")});
    b.classList.add("on");
    betMode=b.getAttribute("data-mode");
    if(betMode==="pct"){ betValEl.value=1; betValLabel.textContent="প্রতি round bet (% of start)"; }
    else{ betValEl.value=10; betValLabel.textContent="প্রতি round bet (fixed ৳ — সবার একই)"; }
    resetSim(false);
  });
});
betValEl.addEventListener("change",function(){ if(!running) resetSim(false); });

function betFor(start){
  var v=parseFloat(betValEl.value);
  if(!(v>0)) v=(betMode==="pct"?1:10);
  var bet=betMode==="pct"?cents(start*v/100):cents(v);
  return Math.max(0.01,bet);
}
function setControlsEnabled(on){
  betValEl.disabled=!on; edgeEl.disabled=!on; runBtn.disabled=!on;
  segEl.querySelectorAll("button").forEach(function(b){b.disabled=!on});
  modeSeg.querySelectorAll("button").forEach(function(b){b.disabled=!on});
}
function resetSim(announce){
  stopTimer(); paused=false;
  S={edge:edgePct()/100,cap:capEl?(parseFloat(capEl.value)||50):50,
     round:0,wagered:0,paid:0,wins:0,losses:0,topups:0,done:false,allRuined:false,
     last:[],adminSeries:[{x:0,y:0}],playerSeries:[{x:0,y:TOTAL_START}],
     players:STARTS.map(function(st,i){
       return {id:i+1,start:st,bet:betFor(st),balance:st,wins:0,losses:0,
               ruinedAt:0,lastNet:null,series:[st]};
     })};
  pauseBtn.style.display="none"; topupBtn.style.display="none";
  setControlsEnabled(true);
  if(announce!==false) statusEl.textContent="Reset হয়েছে — সেটিং ঠিক করে Run চাপুন। ১০ জনই জিতবে-হারবে, aggregate লাইন live নড়বে।";
  updateUI(); drawChart();
}
function stopTimer(){ if(timer){clearInterval(timer);timer=null} running=false; }
function activePlayers(){ return S.players.filter(function(p){return p.balance>0}); }
function ruinedPlayers(){ return S.players.filter(function(p){return p.balance<=0}); }
function totalBalance(){ return cents(S.players.reduce(function(a,p){return a+p.balance},0)); }

function stepRound(){
  var active=activePlayers();
  if(!active.length) return false;
  S.round++;
  var roundWagered=0,roundPaid=0;
  active.forEach(function(p){
    var bet=cents(Math.min(p.bet,p.balance));
    if(bet<=0){ p.balance=0; if(!p.ruinedAt)p.ruinedAt=S.round; p.series.push(0); return; }
    p.balance=cents(p.balance-bet);
    roundWagered=cents(roundWagered+bet);
    var r=Math.random(),crash;
    if(r<S.edge) crash=1.00;
    else{
      crash=Math.floor(((1-S.edge)/(1-r))*100)/100;
      if(crash<1) crash=1;
      if(crash>S.cap) crash=S.cap;
    }
    var win=crash>=CASHOUT;
    var payout=win?cents(bet*CASHOUT):0;
    if(win){ p.wins++; S.wins++; p.balance=cents(p.balance+payout); roundPaid=cents(roundPaid+payout); }
    else{ p.losses++; S.losses++; }
    p.lastNet=cents(payout-bet);
    if(p.balance<=0&&!p.ruinedAt) p.ruinedAt=S.round;
    p.series.push(p.balance);
  });
  /* players who were already ruined keep a flat sparkline */
  S.players.forEach(function(p){
    if(p.series.length<S.round+1) p.series.push(p.balance);
  });
  S.wagered=cents(S.wagered+roundWagered);
  S.paid=cents(S.paid+roundPaid);
  var admin=cents(S.wagered-S.paid);
  S.adminSeries.push({x:S.round,y:admin});
  S.playerSeries.push({x:S.round,y:totalBalance()});
  S.last.unshift({round:S.round,active:active.length,wagered:roundWagered,paid:roundPaid,admin:admin});
  if(S.last.length>10) S.last.pop();
  return true;
}

function showTopupIfNeeded(){
  var ruined=ruinedPlayers();
  if(ruined.length&&S.round<totalRounds){
    topupBtn.style.display="";
    topupBtn.innerHTML="➕ <span class='bn'>ব্যালেন্স-শেষ "+ruined.length+" জনকে top-up দিয়ে চালিয়ে যান</span>";
  }else topupBtn.style.display="none";
}
function finish(){
  stopTimer(); paused=false; S.done=true; setControlsEnabled(true);
  pauseBtn.style.display="none"; topupBtn.style.display="none";
  var admin=cents(S.wagered-S.paid);
  var rtp=S.wagered>0?(S.paid/S.wagered*100):0;
  var inProfit=S.players.filter(function(p){return p.balance>p.start}).length;
  var ruined=ruinedPlayers().length;
  var head="✅ শেষ — "+S.round.toLocaleString("en-US")+" round, মোট "+(S.wins+S.losses).toLocaleString("en-US")+" bet। "+
    inProfit+" জন player লাভে শেষ করেছে"+(ruined?", "+ruined+" জনের ব্যালেন্স শেষ":"")+"। ";
  if(admin<0){
    statusEl.innerHTML=head+"তবু <b>অ্যাডমিনের লস "+fmt(admin)+"</b> (প্রকৃত RTP "+rtp.toFixed(1)+"%) — এটাই প্রমাণ: short session-এ edge লাভ গ্যারান্টি করে না। বেশি round/volume চালালে লাইন প্রত্যাশিত মানের দিকে টানে।";
  }else{
    statusEl.innerHTML=head+"<b>অ্যাডমিনের মোট লাভ "+fmt(admin)+"</b> (প্রকৃত RTP "+rtp.toFixed(1)+"%, প্রত্যাশিত ছিল "+fmt(S.edge*S.wagered)+")। কেউ জিতেছে, কেউ হেরেছে — কারো round rig না করেই margin জমেছে মোট volume থেকে।";
  }
  updateUI(); drawChart();
}
function allRuined(){
  stopTimer(); paused=false; S.allRuined=true; setControlsEnabled(true);
  pauseBtn.style.display="none";
  statusEl.innerHTML="💸 সব ১০ জন player-এর ব্যালেন্স শেষ — <b>round "+S.round.toLocaleString("en-US")+"</b>-এ ("+totalRounds.toLocaleString("en-US")+" round শেষ হওয়ার আগেই)। অ্যাডমিনের মোট লাভ এখন "+fmt(S.wagered-S.paid)+"। চাইলে top-up দিয়ে বাকি round চালিয়ে দেখুন, অথবা Reset করুন।";
  showTopupIfNeeded();
  updateUI(); drawChart();
}
function tick(){
  var reduced=window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var batch=reduced?totalRounds:Math.max(1,Math.ceil(totalRounds/160));
  for(var i=0;i<batch;i++){
    if(S.round>=totalRounds){ finish(); return; }
    if(!activePlayers().length){ allRuined(); return; }
    if(!stepRound()){ allRuined(); return; }
    if(S.round>=totalRounds){ finish(); return; }
    if(!activePlayers().length){ allRuined(); return; }
  }
  statusEl.textContent="▶ চলছে… round "+S.round.toLocaleString("en-US")+" / "+totalRounds.toLocaleString("en-US")+
    " — active player "+activePlayers().length+"/10, অ্যাডমিন "+fmt(S.wagered-S.paid);
  updateUI(); drawChart();
}
function startRunning(){
  running=true; paused=false; setControlsEnabled(false);
  topupBtn.style.display="none";
  pauseBtn.style.display=""; pauseBtn.textContent="⏸ Pause";
  timer=setInterval(tick,25);
}
runBtn.addEventListener("click",function(){
  if(running) return;
  resetSim(false);
  statusEl.textContent="▶ শুরু হচ্ছে — ১০ জনের সবার জন্য একই edge "+(S.edge*100).toFixed(1)+"%, প্রতি bet independent random।";
  startRunning();
});
pauseBtn.addEventListener("click",function(){
  if(running){
    stopTimer(); paused=true;
    pauseBtn.textContent="▶ Resume";
    setControlsEnabled(false); runBtn.disabled=true;
    statusEl.textContent="⏸ Pause — round "+S.round.toLocaleString("en-US")+"-এ থেমেছে। Resume চাপলে আবার চলবে।";
    showTopupIfNeeded();
    updateUI(); drawChart();
  }else if(paused){
    statusEl.textContent="▶ আবার চলছে…";
    startRunning();
  }
});
resetBtn.addEventListener("click",function(){ resetSim(true); });
topupBtn.addEventListener("click",function(){
  if(running||!S) return;
  var ruined=ruinedPlayers();
  if(!ruined.length||S.round>=totalRounds) return;
  var added=0;
  ruined.forEach(function(p){
    p.balance=cents(p.balance+p.start);
    p.ruinedAt=0; p.lastNet=null;
    added=cents(added+p.start);
  });
  S.topups=cents(S.topups+added);
  S.allRuined=false;
  /* total player line jumps by the top-up; admin line is untouched */
  S.playerSeries.push({x:S.round,y:totalBalance()});
  statusEl.textContent="➕ Top-up "+fmt(added)+" যোগ হয়েছে ("+ruined.length+" জনকে) — বাকি round চলছে…";
  updateUI(); drawChart();
  startRunning();
});

function sparkline(p){
  var data=p.series;
  var maxPts=60,step=Math.max(1,Math.floor(data.length/maxPts)),pts=[];
  for(var i=0;i<data.length;i+=step) pts.push(data[i]);
  if(pts[pts.length-1]!==data[data.length-1]) pts.push(data[data.length-1]);
  var w=72,h=26,mn=Math.min.apply(null,pts.concat([0])),mx=Math.max.apply(null,pts.concat([p.start]));
  if(mx-mn<1) mx=mn+1;
  var coords=pts.map(function(v,i){
    var x=pts.length>1?(i/(pts.length-1))*w:0;
    var y=h-2-((v-mn)/(mx-mn))*(h-4);
    return x.toFixed(1)+","+y.toFixed(1);
  }).join(" ");
  var color=p.balance>=p.start?"#2bf598":"#ff3b5c";
  return "<svg class='pva-spark' width='"+w+"' height='"+h+"' viewBox='0 0 "+w+" "+h+"' aria-hidden='true'>"+
    "<polyline points='"+coords+"' fill='none' stroke='"+color+"' stroke-width='2' stroke-linejoin='round'/></svg>";
}

function updateUI(){
  if(!S) return;
  var admin=cents(S.wagered-S.paid);
  $("pvaRound").textContent=S.round.toLocaleString("en-US")+" / "+totalRounds.toLocaleString("en-US");
  $("pvaWL").textContent=S.wins.toLocaleString("en-US")+" / "+S.losses.toLocaleString("en-US")+
    (S.round>0?" ("+(S.wins/(S.wins+S.losses)*100).toFixed(1)+"%)":"");
  $("pvaWagered").textContent=fmt(S.wagered);
  $("pvaPaid").textContent=fmt(S.paid);
  $("pvaRtp").textContent=S.wagered>0?(S.paid/S.wagered*100).toFixed(1)+"%":"—";
  var tb=totalBalance();
  var pb=$("pvaPlayerBal"); pb.textContent=fmt(tb);
  pb.style.color=tb>=TOTAL_START+S.topups?"var(--green)":"#ff8ba0";
  var ap=$("pvaAdminProfit"); ap.textContent=fmt(admin);
  ap.style.color=admin>0?"var(--green)":(admin<0?"var(--red)":"#fff");
  $("pvaExpected").textContent=fmt(S.edge*S.wagered);
  $("pvaActive").textContent=activePlayers().length+" / "+ruinedPlayers().length;
  $("pvaTopups").textContent=fmt(S.topups);

  $("pvaPlayersBody").innerHTML=S.players.map(function(p){
    var net=cents(p.balance-p.start);
    var ruined=p.balance<=0;
    return "<tr"+(ruined?" class='ruined-row'":"")+">"+
      "<td><span class='pva-player-name'>Player "+p.id+"</span>"+
        "<span class='pva-player-sub'>start "+fmt(p.start)+"</span></td>"+
      "<td class='num mono'>"+fmt(p.bet)+"</td>"+
      "<td class='num'><b class='mono'>"+fmt(p.balance)+"</b>"+
        "<span class='pva-player-sub "+(net>=0?"pos":"neg")+"'>"+(net>=0?"+":"")+fmt(net).replace("−","-")+"</span>"+
        (ruined?"<span class='pva-player-sub pva-ruined'>ব্যালেন্স শেষ (round "+p.ruinedAt+")</span>":"")+"</td>"+
      "<td class='num mono'>"+p.wins.toLocaleString("en-US")+" / "+p.losses.toLocaleString("en-US")+
        (p.lastNet!==null&&!ruined?"<span class='pva-player-sub "+(p.lastNet>=0?"pos":"neg")+"'>"+(p.lastNet>=0?"🏆 +":"✖ ")+fmt(p.lastNet).replace("−","-")+"</span>":"")+"</td>"+
      "<td>"+sparkline(p)+"</td></tr>";
  }).join("");

  var body=$("pvaTableBody");
  if(!S.last.length){
    body.innerHTML="<tr><td colspan='5' style='color:var(--muted)' class='bn'>এখনো কোনো round চলেনি — Run চাপলে শেষ ১০টি round এখানে আসবে।</td></tr>";
  }else{
    body.innerHTML=S.last.map(function(r){
      return "<tr><td class='mono'>#"+r.round.toLocaleString("en-US")+"</td>"+
        "<td class='num mono'>"+r.active+"/10</td>"+
        "<td class='num mono'>"+fmt(r.wagered)+"</td>"+
        "<td class='num mono'>"+fmt(r.paid)+"</td>"+
        "<td class='num mono "+(r.admin>=0?"pos":"neg")+"'>"+fmt(r.admin)+"</td></tr>";
    }).join("");
  }
}

function drawChart(){
  if(!S) return;
  var dpr=window.devicePixelRatio||1;
  var w=canvas.clientWidth||900,h=canvas.clientHeight||250;
  if(canvas.width!==Math.round(w*dpr)||canvas.height!==Math.round(h*dpr)){
    canvas.width=Math.round(w*dpr); canvas.height=Math.round(h*dpr);
  }
  var ctx=canvas.getContext("2d");
  ctx.setTransform(dpr,0,0,dpr,0,0);
  ctx.clearRect(0,0,w,h);
  var padL=58,padR=14,padT=12,padB=26;
  var iw=Math.max(40,w-padL-padR),ih=Math.max(40,h-padT-padB);
  var yMin=0,yMax=TOTAL_START;
  S.playerSeries.forEach(function(p){ if(p.y<yMin)yMin=p.y; if(p.y>yMax)yMax=p.y; });
  S.adminSeries.forEach(function(p){ if(p.y<yMin)yMin=p.y; if(p.y>yMax)yMax=p.y; });
  var span=Math.max(10,yMax-yMin); yMin-=span*0.08; yMax+=span*0.08;
  function X(x){return padL+iw*(x/totalRounds)}
  function Y(y){return padT+ih*(1-(y-yMin)/(yMax-yMin))}
  ctx.font="11px 'JetBrains Mono',monospace";
  for(var i=0;i<=4;i++){
    var val=yMin+(yMax-yMin)*i/4,yy=Y(val);
    ctx.strokeStyle="rgba(255,255,255,.08)";ctx.lineWidth=1;
    ctx.beginPath();ctx.moveTo(padL,yy);ctx.lineTo(padL+iw,yy);ctx.stroke();
    ctx.fillStyle="#8b96b3";ctx.textAlign="right";ctx.textBaseline="middle";
    ctx.fillText(fmtCompact(val),padL-6,yy);
  }
  if(yMin<0&&yMax>0){
    ctx.strokeStyle="rgba(255,255,255,.35)";
    ctx.beginPath();ctx.moveTo(padL,Y(0));ctx.lineTo(padL+iw,Y(0));ctx.stroke();
  }
  ctx.fillStyle="#8b96b3";ctx.textAlign="center";ctx.textBaseline="top";
  [0,Math.round(totalRounds/2),totalRounds].forEach(function(x){
    ctx.fillText(x.toLocaleString("en-US"),X(x),padT+ih+6);
  });
  function line(series,color){
    if(series.length<2){
      ctx.fillStyle=color;
      ctx.beginPath();ctx.arc(X(series[0].x),Y(series[0].y),3.5,0,Math.PI*2);ctx.fill();
      return;
    }
    ctx.strokeStyle=color;ctx.lineWidth=2.5;ctx.lineJoin="round";ctx.lineCap="round";
    ctx.beginPath();
    series.forEach(function(p,idx){
      var xx=X(p.x),yy=Y(p.y);
      if(idx===0)ctx.moveTo(xx,yy);else ctx.lineTo(xx,yy);
    });
    ctx.stroke();
    var last=series[series.length-1];
    ctx.fillStyle=color;
    ctx.beginPath();ctx.arc(X(last.x),Y(last.y),4,0,Math.PI*2);ctx.fill();
    ctx.strokeStyle="#0a0a0a";ctx.lineWidth=1.5;ctx.stroke();
  }
  line(S.playerSeries,"#2bf598");
  line(S.adminSeries,"#ffd900");
}
window.addEventListener("resize",drawChart);

/* init from the Owner Panel's current edge */
if(ownerEdgeEl) edgeEl.value=ownerEdgeEl.value;
syncEdgeLabel();
resetSim(false);
statusEl.textContent="সেটিং ঠিক করে Run চাপুন — ১০ জনই জিতবে-হারবে, aggregate লাইন live নড়বে।";
})();
