
/* ===== Guide upgrades: i18n BN/EN, Responsible Play, Wallet Ledger UI,
   Admin Analytics + Game Config, PF Verifier, Plinko, Scratch ===== */
(function(){
var PX=window.PX; if(!PX) return;
var $=function(id){return document.getElementById(id)};
function esc(s){return String(s==null?"":s).replace(/&/g,"&amp;").replace(/</g,"&lt;")}

/* ---------- i18n BN / EN ---------- */
var curLang="en";
function setLang(l){
  curLang=l;
  document.querySelectorAll("[data-bn]").forEach(function(el){
    var v=(l==="bn")?el.getAttribute("data-bn"):el.getAttribute("data-en");
    if(v!=null) el.textContent=v;
  });
  var navMap={all:["হোম","Home"],slots:["স্লট","Slots"],live:["লাইভ","Live"],fishing:["ফিশিং","Fishing"],arcade:["আর্কেড","Arcade"],sports:["স্পোর্টস","Sports"],lottery:["লটারি","Lottery"],crash:["ক্র্যাশ","Crash"]};
  document.querySelectorAll("#iconNav [data-catlink]").forEach(function(b){
    var m=navMap[b.getAttribute("data-catlink")]; if(!m) return;
    var lb=b.querySelector(".lb"); if(lb) lb.textContent=(l==="bn")?m[0]:m[1];
  });
  var catMap={all:["সব","All"],hot:["গরম","Hot"],slots:["স্লট","Slots"],live:["লাইভ","Live"],fishing:["ফিশিং","Fishing"],arcade:["আর্কেড / পোকার","Arcade / Poker"],crash:["ক্র্যাশ","Crash"],sports:["স্পোর্টস","Sports"],lottery:["লটারি","Lottery"],esports:["ই-স্পোর্টস","E-Sports"],originals:["অরিজিনাল","Originals"]};
  document.querySelectorAll("#catBar .cat").forEach(function(c){
    var m=catMap[c.getAttribute("data-cat")]; if(m) c.textContent=(l==="bn")?m[0]:m[1];
  });
  var bl=document.querySelector(".btn-login"); if(bl) bl.textContent=(l==="bn")?"লগইন":"Login";
  var br=document.querySelector(".btn-register"); if(br) br.textContent=(l==="bn")?"নিবন্ধন করুন":"Register";
  var si=$("gameSearch"); if(si) si.placeholder=(l==="bn")?"গেম খুঁজুন… যেমন Super Ace, Aviator":"Search games… e.g. Super Ace, Aviator";
  var bnMap=[["হোম","Home"],["ক্যাসিনো","Casino"],["ক্র্যাশ","Crash"],["ওয়ালেট","Wallet"],["প্রোফাইল","Profile"]];
  document.querySelectorAll(".bnav").forEach(function(b,i){
    if(!bnMap[i]) return;
    for(var n=0;n<b.childNodes.length;n++){
      if(b.childNodes[n].nodeType===3){ b.childNodes[n].nodeValue=(l==="bn")?bnMap[i][0]:bnMap[i][1]; }
    }
  });
  var e1=$("langEn"),e2=$("langBn");
  if(e1) e1.classList.toggle("on",l==="en");
  if(e2) e2.classList.toggle("on",l==="bn");
  document.documentElement.lang=(l==="bn")?"bn":"en";
}
if($("langEn")) $("langEn").addEventListener("click",function(){ setLang("en"); });
if($("langBn")) $("langBn").addEventListener("click",function(){ setLang("bn"); });
setLang("en"); /* English by default */

/* ---------- Responsible Play ---------- */
window.__rp={start:Date.now(),limit:0,pausedUntil:0};
window.__rpBlock=function(){
  if(Date.now()<window.__rp.pausedUntil){ PX.toast("⏸ Break active — betting is paused until your break ends"); return true; }
  if(window.__rp.limit>0 && PX.myPl()<=-window.__rp.limit){ PX.toast("🛡️ Session loss limit reached — betting paused. Adjust it in Responsible Play (lobby)."); return true; }
  return false;
};
function rpTick(){
  var t=$("rpTime"); if(!t) return;
  var s=Math.floor((Date.now()-window.__rp.start)/1000);
  var hh=Math.floor(s/3600),mm=Math.floor((s%3600)/60),ss=s%60;
  t.textContent=(hh>0?(hh+":"):"")+("0"+mm).slice(-2)+":"+("0"+ss).slice(-2);
  var net=PX.myPl(), ne=$("rpNet");
  ne.textContent=PX.signed(net); ne.style.color=net>0?"var(--green)":(net<0?"var(--red)":"#fff");
  var st=$("rpStatus");
  if(Date.now()<window.__rp.pausedUntil){
    var left=Math.ceil((window.__rp.pausedUntil-Date.now())/1000);
    st.textContent="⏸ Break — "+Math.floor(left/60)+":"+("0"+(left%60)).slice(-2); st.style.color="var(--amber)";
  } else if(window.__rp.limit>0 && net<=-window.__rp.limit){
    st.textContent="🛡️ Limit hit — paused"; st.style.color="var(--red)";
  } else {
    st.textContent=(curLang==="bn")?"সক্রিয়":"Active"; st.style.color="var(--cyan)";
  }
  var ls=$("rpLimitShow");
  if(ls) ls.textContent=window.__rp.limit>0?PX.fmt(window.__rp.limit):((curLang==="bn")?"সেট নেই":"Not set");
}
setInterval(rpTick,1000); rpTick();
setInterval(function(){
  var mins=Math.round((Date.now()-window.__rp.start)/60000);
  PX.toast("⏰ Reality check: "+mins+" min played this session • Net "+PX.signed(PX.myPl())+" • Play responsibly (18+)");
},10*60*1000);
if($("rpSetLimit")) $("rpSetLimit").addEventListener("click",function(){
  var v=parseFloat($("rpLimitInput").value);
  if(isNaN(v)||v<=0){ PX.toast("Enter a loss limit amount first"); return; }
  window.__rp.limit=v; rpTick();
  PX.toast("🛡️ Session loss limit set: "+PX.fmt(v)+" — betting pauses if your session net hits −"+PX.fmt(v));
});
if($("rpClearLimit")) $("rpClearLimit").addEventListener("click",function(){
  window.__rp.limit=0; $("rpLimitInput").value=""; rpTick(); PX.toast("Loss limit cleared");
});
if($("rpPause")) $("rpPause").addEventListener("click",function(){
  window.__rp.pausedUntil=Date.now()+10*60*1000; rpTick();
  PX.toast("⏸ 10-minute break started — all betting is paused. Take care of yourself first.");
});

/* ---------- Wallet Ledger UI ---------- */
var debitTimes=[];
function ledgerFiltered(){
  var q=($("ledgerSearch")?$("ledgerSearch").value:"").toLowerCase().trim();
  var ty=$("ledgerType")?$("ledgerType").value:"";
  return PX.ledger.filter(function(e){
    if(ty&&e.type!==ty) return false;
    if(q){
      var hay=(e.uuid+" "+e.type+" "+e.game+" "+(e.ref||"")+" "+(e.note||"")).toLowerCase();
      if(hay.indexOf(q)===-1) return false;
    }
    return true;
  });
}
function renderLedger(){
  var body=$("ledgerTableBody"); if(!body) return;
  var dSum=0,cSum=0;
  PX.ledger.forEach(function(e){
    if(e.type==="DEBIT") dSum+=Math.abs(e.amount);
    if(e.type==="CREDIT") cSum+=e.amount;
    if(e.type==="BONUS") cSum+=Math.max(0,e.amount);
  });
  if($("ledSumDebit")) $("ledSumDebit").textContent=PX.fmt(dSum);
  if($("ledSumCredit")) $("ledSumCredit").textContent=PX.fmt(cSum);
  if($("ledSumCount")) $("ledSumCount").textContent=PX.ledger.length;
  if($("ledSumBal")) $("ledSumBal").textContent=PX.fmt(PX.getBalance());
  var rows=ledgerFiltered();
  if(!rows.length){
    body.innerHTML='<tr><td colspan="7" style="color:var(--muted)">No transactions match — play any game and every step appears here.</td></tr>';
    return;
  }
  body.innerHTML=rows.slice(0,80).map(function(e){
    var amtCls=e.amount>0?"pos":(e.amount<0?"neg":"");
    return '<tr><td style="white-space:nowrap">'+e.time.toLocaleTimeString()+'</td>'+
      '<td class="uuid-cell">'+e.uuid.slice(0,13)+'…</td>'+
      '<td><span class="tx-type tx-'+e.type+'">'+e.type+'</span></td>'+
      '<td>'+esc(e.game)+(e.note?'<br><small style="color:var(--muted)">'+esc(e.note)+'</small>':"")+'</td>'+
      '<td class="mono '+amtCls+'" style="text-align:right">'+(e.amount===0?"—":PX.signed(e.amount))+'</td>'+
      '<td class="mono" style="text-align:right">'+PX.fmt(e.balance_after)+'</td>'+
      '<td class="uuid-cell">'+(e.ref?e.ref.slice(0,13)+"…":"—")+'</td></tr>';
  }).join("");
}
if($("ledgerSearch")) $("ledgerSearch").addEventListener("input",renderLedger);
if($("ledgerType")) $("ledgerType").addEventListener("change",renderLedger);
if($("ledgerCsv")) $("ledgerCsv").addEventListener("click",function(){
  var csv="time,transaction_uuid,type,game,amount,balance_after,reference_uuid,note\n";
  PX.ledger.slice().reverse().forEach(function(e){
    csv+=[e.time.toISOString(),e.uuid,e.type,e.game,e.amount.toFixed(2),e.balance_after.toFixed(2),e.ref||"","\""+String(e.note||"").replace(/"/g,"'")+"\""].join(",")+"\n";
  });
  var a=document.createElement("a");
  a.href=URL.createObjectURL(new Blob([csv],{type:"text/csv"}));
  a.download="new-jili-games-wallet-ledger.csv"; a.click();
  setTimeout(function(){ URL.revokeObjectURL(a.href); },2000);
});
/* Rollback disabled: a user must never refund their own debits/losses. */
if($("rollbackBtn")) $("rollbackBtn").addEventListener("click",function(){
  PX.toast(curLang==="bn"?"↩ Rollback disabled — বাজির টাকা ফেরত দেওয়া হয় না":"↩ Rollback disabled — bets cannot be refunded");
});

/* ---------- Admin Analytics + Game Config ---------- */
var GAMES=[["crash","New Aviator"],["jetx","New Jet"],["plinko","New Plinko"],["scratch","New Scratch Card"],["mines","New Mines"],["dice","New Dice"],["hilo","New Hi-Lo"],["slots","New JILI Super Ace"],["olympus","New JILI Super Elements"],["roulette","New Roulette"],["baccarat","New Baccarat"],["andar","New JILI Andar Bahar"],["fishing","New JILI Fishing War"],["wheel","New Big Wheel"],["sicbo","New Sic Bo"],["teenpatti","New JILI Teen Patti"]];
var CATMAP={crash:"Crash",jetx:"Crash",plinko:"Originals",scratch:"Originals",mines:"Originals",dice:"Originals",hilo:"Originals",slots:"Slots",olympus:"Slots",roulette:"Table",baccarat:"Table",andar:"Cards",fishing:"Fishing",wheel:"Table",sicbo:"Table",teenpatti:"Cards"};
window.__gameConfig={};
GAMES.forEach(function(g){ window.__gameConfig[g[0]]={enabled:true,min:10,max:1000}; /* floor synced from Admin via public_settings (__ngMinBet) */ });
function renderConfig(){
  var body=$("gameConfigBody"); if(!body) return;
  body.innerHTML=GAMES.map(function(g){
    var c=window.__gameConfig[g[0]];
    return '<tr><td><b>'+g[1]+'</b><br><small style="color:var(--muted)">'+g[0]+'</small></td>'+
      '<td><span class="tx-type '+(c.enabled?"tx-CREDIT":"tx-DEBIT")+'">'+(c.enabled?"ENABLED":"DISABLED")+'</span></td>'+
      '<td><input type="number" min="1" value="'+c.min+'" data-cfgmin="'+g[0]+'" style="min-height:38px;font-size:14px" aria-label="Min bet for '+g[1]+'"></td>'+
      '<td><input type="number" min="1" value="'+c.max+'" data-cfgmax="'+g[0]+'" style="min-height:38px;font-size:14px" aria-label="Max bet for '+g[1]+'"></td>'+
      '<td><button class="btn '+(c.enabled?"btn-red":"btn-green")+'" data-cfgtoggle="'+g[0]+'" style="min-height:38px;font-size:13px">'+(c.enabled?"Disable":"Enable")+'</button></td></tr>';
  }).join("");
  body.querySelectorAll("[data-cfgtoggle]").forEach(function(b){
    b.addEventListener("click",function(){
      var code=b.getAttribute("data-cfgtoggle");
      var c=window.__gameConfig[code]; c.enabled=!c.enabled;
      document.querySelectorAll('.game-card[data-goto="'+code+'"]').forEach(function(card){
        card.style.display=c.enabled?"":"none";
      });
      PX.toast((c.enabled?"✅ Enabled: ":"⛔ Disabled: ")+code+" — lobby card "+(c.enabled?"shown":"hidden")+", bets "+(c.enabled?"open":"blocked"));
      renderConfig();
    });
  });
  body.querySelectorAll("[data-cfgmin]").forEach(function(inp){
    inp.addEventListener("change",function(){
      var v=parseFloat(inp.value); if(v>0) window.__gameConfig[inp.getAttribute("data-cfgmin")].min=v;
    });
  });
  body.querySelectorAll("[data-cfgmax]").forEach(function(inp){
    inp.addEventListener("change",function(){
      var v=parseFloat(inp.value); if(v>0) window.__gameConfig[inp.getAttribute("data-cfgmax")].max=v;
    });
  });
}
function renderAdmin(){
  var st=PX.getStats(); if(!$("anaRounds")) return;
  $("anaRounds").textContent=st.bets;
  $("anaWagered").textContent=PX.fmt0(st.wagered);
  var ggr=st.settledAmt-st.paid;
  var gg=$("anaGgr"); gg.textContent=(ggr<0?"−":"")+PX.fmt0(Math.abs(ggr)); gg.style.color=ggr>=0?"var(--green)":"var(--red)";
  var edgeEl=$("edgeRange");
  $("anaTheoRtp").textContent=edgeEl?(100-parseFloat(edgeEl.value)).toFixed(1)+"%":"—";
  $("anaActRtp").textContent=st.settledAmt>0?(st.paid/st.settledAmt*100).toFixed(1)+"%":"—";
  $("anaTxCount").textContent=PX.ledger.length;
  // category share bars
  var pg=PX.getPerGame(), cats={}, tot=0;
  Object.keys(pg).forEach(function(k){
    var cat=CATMAP[k]||"Other"; cats[cat]=(cats[cat]||0)+pg[k].wagered; tot+=pg[k].wagered;
  });
  var bars=$("anaCatBars");
  if(bars){
    if(tot<=0){ bars.innerHTML='<p style="color:var(--muted);font-size:13px;margin:4px 0">Your bets appear here — player crash bets are counted in the house ledger above.</p>'; }
    else{
      bars.innerHTML=Object.keys(cats).sort(function(a,b){return cats[b]-cats[a]}).map(function(cat){
        var pct=cats[cat]/tot*100;
        return '<div class="ana-bar-row"><span>'+cat+'</span><span class="ana-bar"><i style="width:'+pct.toFixed(1)+'%"></i></span><b class="mono">'+PX.fmt0(cats[cat])+'</b></div>';
      }).join("");
    }
  }
  // bet velocity: per-minute buckets, last 10 minutes
  var vel=$("anaVelChart");
  if(vel){
    if(!debitTimes.length){ vel.innerHTML='<p style="color:var(--muted);font-size:13px;margin:4px 0">Per-minute bars of your bets appear here as you play.</p>'; }
    else{
      var now=Date.now(), buckets=[0,0,0,0,0,0,0,0,0,0];
      debitTimes.forEach(function(d){
        var idx=9-Math.floor((now-d.t)/60000);
        if(idx>=0&&idx<10) buckets[idx]+=d.amt;
      });
      var max=Math.max.apply(null,buckets.concat([1]));
      var rects="";
      buckets.forEach(function(v,i){
        var h=Math.max(3,v/max*64);
        rects+='<rect x="'+(8+i*26)+'" y="'+(74-h)+'" width="18" height="'+h+'" rx="3" fill="'+(i===9?"#e4053c":"#f5c400")+'"><title>৳'+Math.round(v)+'</title></rect>';
      });
      vel.innerHTML='<svg viewBox="0 0 268 84" style="width:100%;height:auto" role="img" aria-label="Bet velocity chart">'+rects+'<line x1="4" y1="74" x2="264" y2="74" stroke="#3d3d3d"/></svg><div style="font-size:11px;color:var(--muted)">← 10 min ago &nbsp;•&nbsp; now → &nbsp;•&nbsp; peak '+PX.fmt0(max)+'/min</div>';
    }
  }
}
window.__onWalletTx=function(e){
  if(e.type==="DEBIT") debitTimes.push({t:Date.now(),amt:Math.abs(e.amount)});
  renderLedger(); renderAdmin();
};
renderConfig(); renderAdmin(); renderLedger();
setInterval(function(){ renderAdmin(); if($("view-ledger")&&$("view-ledger").classList.contains("active")) renderLedger(); },4000);
if($("adjBtn")) $("adjBtn").addEventListener("click",function(){
  var amt=parseFloat($("adjAmount").value);
  var reason=($("adjReason").value||"").trim();
  if(isNaN(amt)||amt===0){ PX.toast("Enter an adjustment amount (+ or −)"); return; }
  if(!reason){ PX.toast("Give a reason — every admin adjustment is audited in the ledger"); return; }
  if(amt<0&&Math.abs(amt)>PX.getBalance()){ PX.toast("Cannot deduct more than the balance"); return; }
  PX.adjustBalance(amt,"🛠 Admin adjustment ("+reason+")",reason);
  PX.toast("Adjustment applied: "+PX.signed(amt)+" — logged in the Wallet Ledger");
  $("adjAmount").value=""; $("adjReason").value="";
  renderLedger(); renderAdmin();
});

/* ---------- Provably Fair verifier ---------- */
if($("vfBtn")) $("vfBtn").addEventListener("click",function(){
  var out=$("vfOut");
  var seed=($("vfSeed").value||"").trim();
  var clients=($("vfClients").value||"").split(",").map(function(s){return s.trim()}).filter(Boolean);
  if(!seed){ out.textContent="⚠ Paste a revealed server seed first (it appears here automatically after a crash)."; return; }
  if(!window.crypto||!crypto.subtle){ out.textContent="⚠ Web Crypto is unavailable in this browser context — verification needs a secure (HTTPS) page."; return; }
  var enc=new TextEncoder();
  Promise.all([
    crypto.subtle.digest("SHA-512",enc.encode(seed+clients.join(""))),
    crypto.subtle.digest("SHA-256",enc.encode(seed))
  ]).then(function(bufs){
    function hex(buf){ return Array.prototype.map.call(new Uint8Array(buf),function(b){return ("0"+b.toString(16)).slice(-2)}).join(""); }
    var h512=hex(bufs[0]), h256=hex(bufs[1]);
    var h=parseInt(h512.slice(0,13),16), x=h/Math.pow(2,52);
    var edgeEl=$("edgeRange"), capEl=$("capRange");
    var edge=edgeEl?parseFloat(edgeEl.value)/100:0.03;
    var cap=capEl?parseFloat(capEl.value):50;
    var c=(1-edge)/(1-x); c=Math.floor(c*100)/100; if(c<1)c=1; if(c>cap)c=cap;
    var commit=$("pfHashFull")?$("pfHashFull").textContent.trim():"";
    var match=(commit&&commit.length>20)?(h256===commit?" • SHA-256 matches this round's published commitment ✓":" • (SHA-256 differs from the currently displayed round — expected if you pasted an older round's seed)"):"";
    out.innerHTML="SHA-512: "+h512.slice(0,26)+"…<br>52-bit h = "+h+" • x = "+x.toFixed(6)+"<br><b style='color:#7dffb8'>Recomputed crash point: "+c.toFixed(2)+"×</b> (edge "+(edge*100).toFixed(1)+"%, cap "+cap+"×)"+match;
  }).catch(function(){ out.textContent="⚠ Verification failed in this browser."; });
});

/* ---------- PLINKO ---------- */
var PLINKO={
  8:{low:[5.6,2.1,1.1,1,0.5,1,1.1,2.1,5.6],medium:[13,3,1.3,0.7,0.4,0.7,1.3,3,13],high:[29,4,1.5,0.3,0.2,0.3,1.5,4,29]},
  12:{low:[10,3,1.6,1.4,1.1,1,0.5,1,1.1,1.4,1.6,3,10],medium:[33,11,4,2,1.1,0.6,0.3,0.6,1.1,2,4,11,33],high:[170,24,8.1,2,0.7,0.2,0.2,0.2,0.7,2,8.1,24,170]},
  16:{low:[16,9,2,1.4,1.4,1.2,1.1,1,0.5,1,1.1,1.2,1.4,1.4,2,9,16],medium:[110,41,10,5,3,1.5,1,0.5,0.3,0.5,1,1.5,3,5,10,41,110],high:[1000,130,26,9,4,2,0.2,0.2,0.2,0.2,0.2,2,4,9,26,130,1000]}
};
function plinkoCfg(){
  var rows=parseInt($("plinkoRows").value,10), risk=$("plinkoRisk").value;
  return {rows:rows,risk:risk,table:PLINKO[rows][risk]};
}
/* Exact raw EV of the current rows/risk table: bucket k (k rights in
   `rows` fair drops) has binomial probability C(rows,k)/2^rows. */
function plinkoRawEV(cfg){
  var rows=cfg.rows, coeff=1, ev=0;
  for(var k=0;k<=rows;k++){
    if(k>0) coeff=coeff*(rows-k+1)/k; /* C(rows,k) from C(rows,k-1) */
    ev+=coeff*cfg.table[k];
  }
  return ev/Math.pow(2,rows);
}
function plinkoFactor(cfg){
  cfg=cfg||plinkoCfg();
  var ev=plinkoRawEV(cfg);
  return ev>0?(1-PX.houseEdge())/ev:0;
}
function fmtMult(m){ return (Math.round(m*100)/100).toString()+"×"; }
function renderBuckets(){
  var cfg=plinkoCfg(), f=plinkoFactor(), el=$("plinkoBuckets");
  if(!el) return;
  var max=Math.max.apply(null,cfg.table);
  el.innerHTML=cfg.table.map(function(m){
    var eff=m*f;
    return '<span class="bucket'+(m===max?" hotb":"")+'">'+fmtMult(eff)+'</span>';
  }).join("");
}
function drawPlinko(ball,hiBucket,factor){
  var cv=$("plinkoCanvas"); if(!cv) return;
  var ctx=cv.getContext("2d"), W=cv.width, H=cv.height;
  var cfg=plinkoCfg(), rows=cfg.rows;
  var f=(typeof factor==="number")?factor:plinkoFactor(cfg);
  ctx.clearRect(0,0,W,H);
  var grad=ctx.createRadialGradient(W/2,0,60,W/2,0,560);
  grad.addColorStop(0,"#1e1b4b"); grad.addColorStop(1,"#070a15");
  ctx.fillStyle=grad; ctx.fillRect(0,0,W,H);
  var sx=Math.min(38,(W-70)/(rows+2)), topY=56, rowGap=(H-150)/rows, cx=W/2;
  for(var r=0;r<rows;r++){
    var count=r+3;
    for(var k=0;k<count;k++){
      var x=cx+(k-(count-1)/2)*sx, y=topY+r*rowGap;
      var pg=ctx.createRadialGradient(x-1.5,y-1.5,1,x,y,5.2);
      pg.addColorStop(0,"#fff7b0"); pg.addColorStop(.55,"#f5c400"); pg.addColorStop(1,"#8a5a00");
      ctx.fillStyle=pg;
      ctx.beginPath(); ctx.arc(x,y,4.6,0,7); ctx.fill();
    }
  }
  // buckets
  var bw=sx, by=H-58;
  cfg.table.forEach(function(m,i){
    var x=cx+(i-(cfg.table.length-1)/2)*sx;
    ctx.fillStyle=(hiBucket===i)?"#e4053c":(m>=10?"#7c3aed":(m>=2?"#2563eb":"#312e81"));
    ctx.strokeStyle="rgba(255,255,255,.25)";
    var w2=bw-5,h2=34;
    ctx.beginPath();
    if(ctx.roundRect) ctx.roundRect(x-w2/2,by,w2,h2,6); else ctx.rect(x-w2/2,by,w2,h2);
    ctx.fill(); ctx.stroke();
    ctx.fillStyle="#fff"; ctx.font="700 "+(rows>=16?9:11)+"px JetBrains Mono, monospace";
    ctx.textAlign="center"; ctx.textBaseline="middle";
    ctx.fillText(fmtMult(m*f),x,by+h2/2);
  });
  if(ball){
    var bg2=ctx.createRadialGradient(ball.x-4,ball.y-5,2,ball.x,ball.y,12);
    bg2.addColorStop(0,"#fffbe6"); bg2.addColorStop(.45,"#ffd900"); bg2.addColorStop(1,"#b8860b");
    ctx.fillStyle=bg2; ctx.strokeStyle="#8a5a00"; ctx.lineWidth=2;
    ctx.shadowColor="rgba(255,201,40,.85)"; ctx.shadowBlur=14;
    ctx.beginPath(); ctx.arc(ball.x,ball.y,10.5,0,7); ctx.fill(); ctx.stroke();
    ctx.shadowBlur=0;
    ctx.fillStyle="rgba(255,255,255,.9)";
    ctx.beginPath(); ctx.arc(ball.x-3.5,ball.y-4,3,0,7); ctx.fill();
  }
}
var plinkoDropping=false;
function plinkoStepPos(step,rights,rows){
  var cv=$("plinkoCanvas"), W=cv.width, H=cv.height;
  var sx=Math.min(38,(W-70)/(rows+2)), topY=56, rowGap=(H-150)/rows, cx=W/2;
  return {x:cx+(2*rights-step)*(sx/2), y:topY-26+step*rowGap};
}
if($("plinkoBtn")) $("plinkoBtn").addEventListener("click",function(){
  if(plinkoDropping) return;
  var amt=PX.takeBet($("plinkoBet")); if(!amt) return;
  var cfg=plinkoCfg();
  var f=plinkoFactor(cfg); /* snapshot: payout matches labels at drop time */
  var dirs=[], rights=0;
  for(var i=0;i<cfg.rows;i++){ var d=Math.random()<0.5?0:1; dirs.push(d); rights+=d; }
  var bucket=rights;
  plinkoDropping=true;
  PX.hideBanner($("plinkoBanner"));
  var btn=$("plinkoBtn"); btn.disabled=true;
  var rowsSel=$("plinkoRows"), riskSel=$("plinkoRisk");
  if(rowsSel) rowsSel.disabled=true;
  if(riskSel) riskSel.disabled=true;
  var start=performance.now(), stepMs=105, total=stepMs*cfg.rows;
  PX.beep(520,0.1,"triangle");
  function frame(now){
    var el=now-start, stepF=Math.min(cfg.rows,el/stepMs);
    var s0=Math.floor(stepF), frac=stepF-s0;
    var r0=0; for(var j=0;j<s0;j++) r0+=dirs[j];
    var p0=plinkoStepPos(s0,r0,cfg.rows);
    var r1=r0+(s0<cfg.rows?dirs[s0]:0);
    var p1=plinkoStepPos(Math.min(cfg.rows,s0+1),r1,cfg.rows);
    var bx=p0.x+(p1.x-p0.x)*frac;
    var by=p0.y+(p1.y-p0.y)*frac-Math.sin(frac*Math.PI)*7;
    drawPlinko({x:bx,y:by},null,f);
    if(stepF<cfg.rows){ requestAnimationFrame(frame); return; }
    drawPlinko(null,bucket,f);
    var mult=cfg.table[bucket]*f;
    var pay=Math.floor(amt*mult*100)/100;
    PX.settleBet(amt,pay,true);
    $("plinkoLast").textContent=PX.fmt(pay);
    var path=dirs.map(function(d){return d?"R":"L"}).join(" ");
    PX.banner($("plinkoBanner"),pay>=amt,"🔮 Path: "+path+" → bucket "+(bucket+1)+" of "+cfg.table.length+" at "+fmtMult(mult)+" — returned "+PX.fmt(pay)+" = "+PX.fmt(amt)+" stake + "+PX.fmt(pay-amt)+" "+(pay>=amt?"profit":"(partial back, net −"+PX.fmt(amt-pay)+")"));
    PX.beep(pay>=amt?880:200,0.18,"triangle");
    plinkoDropping=false; btn.disabled=false;
    if(rowsSel) rowsSel.disabled=false;
    if(riskSel) riskSel.disabled=false;
  }
  requestAnimationFrame(frame);
});
if($("plinkoRows")){ $("plinkoRows").addEventListener("change",function(){ renderBuckets(); drawPlinko(null,null); }); }
if($("plinkoRisk")){ $("plinkoRisk").addEventListener("change",function(){ renderBuckets(); drawPlinko(null,null); }); }
if($("edgeRange")){ $("edgeRange").addEventListener("input",function(){ renderBuckets(); if(!plinkoDropping) drawPlinko(null,null); }); }
renderBuckets(); drawPlinko(null,null);
document.querySelectorAll('[data-goto="plinko"]').forEach(function(el){
  el.addEventListener("click",function(){ setTimeout(function(){ drawPlinko(null,null); },60); });
});
if($("plinkoSimBtn")) $("plinkoSimBtn").addEventListener("click",function(){
  var cfg=plinkoCfg(), f=plinkoFactor(), N=100000, total=0;
  for(var i=0;i<N;i++){
    var rights=0;
    for(var j=0;j<cfg.rows;j++) if(Math.random()<0.5) rights++;
    total+=cfg.table[rights]*f;
  }
  var rtp=total/N*100;
  $("plinkoSimOut").textContent="Empirical RTP ≈ "+rtp.toFixed(2)+"% over 100,000 drops ("+cfg.rows+" rows, "+cfg.risk+") — theoretical target "+(100-parseFloat($("edgeRange").value)).toFixed(1)+"%";
  PX.beep(740,0.15,"triangle");
});

/* ---------- SCRATCH CARD ---------- */
var SCR_SYMS=[{e:"💎",sym:[1,21],pay:20},{e:"7️⃣",sym:[1,23],pay:15},{e:"🔔",sym:[1,22],pay:8},{e:"⭐",sym:[2,11],pay:5},{e:"🍒",sym:[2,0],pay:3},{e:"🍋",sym:[2,1],pay:2}];
var SCR_SPRITE={}; SCR_SYMS.forEach(function(s){SCR_SPRITE[s.e]=s.sym});
var SCR_PAY={}; SCR_SYMS.forEach(function(s){ SCR_PAY[s.e]=s.pay; });
var scr={active:false,done:false,bet:0,grid:[],scale:1};
function scrScaleNow(){ return window.__pxScale?window.__pxScale(1.51):(1-PX.houseEdge())/1.51; }
function scrRenderGrid(){
  var g=$("scratchGrid"); if(!g) return;
  g.innerHTML=scr.grid.map(function(e){ var s=SCR_SPRITE[e]||[1,23]; return '<div class="scratch-cell">'+NGSYM(s[0],s[1])+'</div>'; }).join("");
}
function scrFoil(text){
  var cv=$("scratchCanvas"); if(!cv) return;
  var ctx=cv.getContext("2d");
  ctx.globalCompositeOperation="source-over";
  var grad=ctx.createLinearGradient(0,0,cv.width,cv.height);
  grad.addColorStop(0,"#9aa7bd"); grad.addColorStop(0.5,"#c7d0e0"); grad.addColorStop(1,"#8b98b0");
  ctx.fillStyle=grad; ctx.fillRect(0,0,cv.width,cv.height);
  ctx.fillStyle="rgba(255,255,255,.35)";
  for(var i=0;i<130;i++){ ctx.fillRect(Math.random()*cv.width,Math.random()*cv.height,3,3); }
  ctx.fillStyle="#26314d"; ctx.font="800 21px Barlow, sans-serif";
  ctx.textAlign="center"; ctx.textBaseline="middle";
  ctx.fillText(text||"SCRATCH HERE • ঘষুন",cv.width/2,cv.height/2);
}
function scrGenCard(){
  var win=Math.random()<0.30, grid=[], i;
  function counts(arr){ var c={}; arr.forEach(function(e){ c[e]=(c[e]||0)+1; }); return c; }
  function hasTriple(arr){ var c=counts(arr); return Object.keys(c).some(function(k){ return c[k]>=3; }); }
  if(win){
    var weights=[1,2,4,6,8,10], tw=0; weights.forEach(function(w){ tw+=w; });
    var pick=Math.random()*tw, sym=SCR_SYMS[0], acc=0;
    for(i=0;i<SCR_SYMS.length;i++){ acc+=weights[i]; if(pick<=acc){ sym=SCR_SYMS[i]; break; } }
    var pos={};
    while(Object.keys(pos).length<3){ pos[Math.floor(Math.random()*9)]=true; }
    for(i=0;i<9;i++) grid.push(pos[i]?sym.e:null);
    var guard=0;
    do{
      for(i=0;i<9;i++) if(grid[i]===null) grid[i]=SCR_SYMS[Math.floor(Math.random()*SCR_SYMS.length)].e;
      var c=counts(grid), others=Object.keys(c).filter(function(k){ return k!==sym.e&&c[k]>=3; });
      if(!others.length) break;
      for(i=0;i<9;i++) if(grid[i]!==sym.e&&Math.random()<0.6) grid[i]=null;
      guard++;
    }while(guard<40);
    for(i=0;i<9;i++) if(grid[i]===null) grid[i]="🍋";
    return grid;
  }
  var guard2=0;
  do{
    grid=[];
    for(i=0;i<9;i++) grid.push(SCR_SYMS[Math.floor(Math.random()*SCR_SYMS.length)].e);
    guard2++;
  }while(hasTriple(grid)&&guard2<60);
  return grid;
}
function scrFinish(){
  if(!scr.active||scr.done) return;
  scr.done=true; scr.active=false;
  var cv=$("scratchCanvas"), ctx=cv.getContext("2d");
  ctx.globalCompositeOperation="source-over";
  ctx.clearRect(0,0,cv.width,cv.height);
  $("scratchPct").textContent="100%";
  $("scratchRevealBtn").disabled=true;
  var c={}; scr.grid.forEach(function(e){ c[e]=(c[e]||0)+1; });
  var winSym=null;
  Object.keys(c).forEach(function(k){ if(c[k]>=3) winSym=k; });
  if(winSym){
    var scale=(typeof scr.scale==="number"&&scr.scale>0)?scr.scale:scrScaleNow(); /* snapshot from purchase */
    var payMult=SCR_PAY[winSym]*scale;
    var pay=Math.floor(scr.bet*payMult*100)/100;
    PX.settleBet(scr.bet,pay,true);
    if(pay>scr.bet){
      PX.banner($("scratchBanner"),true,"🎉 Three "+winSym+"! Pays "+payMult.toFixed(2)+"× — returned "+PX.fmt(pay)+" = "+PX.fmt(scr.bet)+" stake back + "+PX.fmt(pay-scr.bet)+" profit.");
    } else if(pay===scr.bet){
      PX.banner($("scratchBanner"),false,"Three "+winSym+"! Pays "+payMult.toFixed(2)+"× — returned "+PX.fmt(pay)+", stake back, no profit.");
    } else {
      PX.banner($("scratchBanner"),false,"Three "+winSym+"! Pays "+payMult.toFixed(2)+"× — partial return "+PX.fmt(pay)+" of "+PX.fmt(scr.bet)+" stake (net −"+PX.fmt(scr.bet-pay)+").");
    }
    PX.beep(pay>scr.bet?880:200,0.2,"triangle");
  } else {
    PX.settleBet(scr.bet,0,true);
    PX.banner($("scratchBanner"),false,"No matching triple this time — card price "+PX.fmt(scr.bet)+" lost. Buy another card!");
    PX.beep(160,0.3,"sawtooth");
  }
  $("scratchBtn").disabled=false;
}
if($("scratchBtn")) $("scratchBtn").addEventListener("click",function(){
  if(scr.active) return;
  var amt=PX.takeBet($("scratchBet")); if(!amt) return;
  scr.bet=amt; scr.scale=scrScaleNow(); scr.grid=scrGenCard(); scr.active=true; scr.done=false;
  scrRenderGrid(); scrFoil();
  $("scratchPct").textContent="0%";
  $("scratchRevealBtn").disabled=false;
  $("scratchBtn").disabled=true;
  PX.hideBanner($("scratchBanner"));
  var h=$("scratchHint"); if(h) h.textContent="ঘষুন! 45% খুললেই auto-reveal হবে";
  PX.beep(660,0.1,"triangle");
});
if($("scratchRevealBtn")) $("scratchRevealBtn").addEventListener("click",scrFinish);
(function(){
  var cv=$("scratchCanvas"); if(!cv) return;
  for(var i=0;i<9;i++) scr.grid.push("🎟️");
  scrRenderGrid(); scrFoil("BUY A CARD • কার্ড কিনুন");
  var ctx=cv.getContext("2d"), drawing=false, last=null;
  function pos(e){
    var r=cv.getBoundingClientRect();
    return {x:(e.clientX-r.left)*cv.width/r.width, y:(e.clientY-r.top)*cv.height/r.height};
  }
  function erase(e){
    var p=pos(e);
    ctx.globalCompositeOperation="destination-out";
    ctx.lineWidth=38; ctx.lineCap="round"; ctx.lineJoin="round";
    ctx.strokeStyle="rgba(0,0,0,1)";
    ctx.beginPath();
    if(last){ ctx.moveTo(last.x,last.y); ctx.lineTo(p.x,p.y); } else { ctx.moveTo(p.x,p.y); ctx.lineTo(p.x+0.1,p.y+0.1); }
    ctx.stroke();
    last=p;
  }
  function pct(){
    var img=ctx.getImageData(0,0,cv.width,cv.height).data, clear=0, tot=0;
    for(var i=3;i<img.length;i+=32){ tot++; if(img[i]<128) clear++; }
    return Math.round(clear/tot*100);
  }
  cv.addEventListener("pointerdown",function(e){ if(!scr.active) return; drawing=true; last=null; try{ cv.setPointerCapture(e.pointerId); }catch(err){} erase(e); });
  cv.addEventListener("pointermove",function(e){ if(drawing&&scr.active) erase(e); });
  function up(){
    if(!drawing) return; drawing=false; last=null;
    if(!scr.active) return;
    var p=pct();
    $("scratchPct").textContent=p+"%";
    if(p>=45) scrFinish();
  }
  cv.addEventListener("pointerup",up);
  cv.addEventListener("pointercancel",up);
})();
})();
