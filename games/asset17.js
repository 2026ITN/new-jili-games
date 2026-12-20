
/* ===== New JILI Games Platform: Admin -> Agent -> User (session state) ===== */
(function(){
"use strict";
var PX=window.PX; if(!PX) return;
function $(id){return document.getElementById(id)}
function esc(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}
function money(n){return PX.fmt(Math.round(n*100)/100)}
function nowT(){var d=new Date();return d.toLocaleTimeString([],{hour:"2-digit",minute:"2-digit"})}
function nowDT(){var d=new Date();return d.toLocaleDateString("en-GB",{day:"2-digit",month:"short",year:"numeric"})+", "+nowT()}
function maskAcct(a){a=String(a||"");return a.length>7?a.slice(0,4)+"•••"+a.slice(-3):a}

/* ---------- state (persisted in localStorage) ---------- */
var LS_KEY="newjili-platform-v1";
var LS_OLD_KEY="planex-platform-"+"demo-v1";
var seq=100;
var S=window.S={
  session:null,
  accounts:[],
  requests:[],
  ledger:[]
};
function acc(id){return S.accounts.filter(function(a){return a.id===id})[0]||null}
function me(){return S.session?acc(S.session):null}
function agents(){return S.accounts.filter(function(a){return a.role==="agent"})}
function users(){return S.accounts.filter(function(a){return a.role==="user"})}
function myUsers(agentId){return users().filter(function(u){return u.agentId===agentId})}
function log(type,fromId,toId,amount,note){
  S.ledger.unshift({id:++seq,time:nowT(),type:type,from:fromId,to:toId,amount:amount,note:note||""});
  if(S.ledger.length>400)S.ledger.pop();
}
function nameOf(id){if(!id)return "House";var a=acc(id);return a?a.username:id}
function transfer(fromId,toId,amount,type,note){
  var f=acc(fromId),t=acc(toId);
  if(!f||!t)return "Account not found";
  if(!(amount>0))return "সঠিক amount দিন";
  if(f.balance<amount)return f.username+"-এর ব্যালেন্স যথেষ্ট নয় ("+money(f.balance)+")";
  f.balance=Math.round((f.balance-amount)*100)/100;
  t.balance=Math.round((t.balance+amount)*100)/100;
  log(type,fromId,toId,amount,note);
  return null;
}
/* restore persisted state (accounts, requests, ledger, settings, session) */
try{
  var saved=JSON.parse(localStorage.getItem(LS_KEY)||"null");
  if(saved){ S.settings=saved.settings||null; seq=saved.seq||seq; }
  localStorage.removeItem(LS_OLD_KEY);
}catch(e){}
var lastSavedRaw=null,lastSavedBal=null;
window.save=function save(){
  try{
    var er=$("edgeRange"),cr=$("capRange");
    lastSavedRaw=JSON.stringify({
      accounts:S.accounts,requests:S.requests,ledger:S.ledger,session:S.session,seq:seq,
      settings:{edge:er?er.value:null,cap:cr?cr.value:null,gameConfig:window.__gameConfig||null}
    });
    localStorage.setItem(LS_KEY,lastSavedRaw);
    var m=me(); lastSavedBal=m?m.balance:null;
  }catch(e){}
}
/* Balance refresh: pick up an approval/credit written outside this tab
   (admin/agent approval) without disturbing bets placed here. */
function refreshBalance(manual){
  var m=me(); if(!m)return false;
  var changed=false;
  try{
    var raw=localStorage.getItem(LS_KEY);
    if(raw&&raw!==lastSavedRaw){
      var saved=JSON.parse(raw);
      var theirs=(saved.accounts||[]).filter(function(a){return a.id===m.id})[0];
      if(theirs&&lastSavedBal!=null){
        var diff=Math.round((theirs.balance-lastSavedBal)*100)/100;
        if(diff!==0){ PX.rawAdjust(diff); m.balance=Math.round(PX.getBalance()*100)/100; changed=true; }
      }
      if(Array.isArray(saved.requests))S.requests=saved.requests;
      (saved.accounts||[]).forEach(function(sa){
        var mine=acc(sa.id);
        if(mine&&sa.id!==m.id){ mine.balance=sa.balance; mine.commissionEarned=sa.commissionEarned; }
      });
      if(saved.seq&&saved.seq>seq)seq=saved.seq;
    }
  }catch(e){}
  renderAll();
  if(manual)PX.toast(changed?"⟳ Balance updated: "+money(PX.getBalance()):"⟳ Balance: "+money(PX.getBalance()));
  return changed;
}
window.addEventListener("storage",function(e){ if(e.key===LS_KEY)refreshBalance(false); });

/* ---------- build views ---------- */
var wrap=document.querySelector(".wrap");
function statBox(label,id,val){return '<div class="stat"><small>'+label+'</small><b class="mono" id="'+id+'">'+(val||"—")+'</b></div>'}

var payTabs=function(active){return '<div class="pay-page-tabs" role="tablist" aria-label="Deposit or withdraw">'+
 '<button type="button" data-pay-page="deposit" class="'+(active==="deposit"?"on":"")+'">⬇️ Deposit</button>'+
 '<button type="button" data-pay-page="withdraw" class="'+(active==="withdraw"?"on":"")+'">⬆️ Withdraw</button></div>'};
var uView=document.createElement("div"); uView.className="view"; uView.id="view-deposit";
uView.innerHTML=
 '<div class="pf-head"><h1 class="bn">⬇️ ডিপোজিট</h1><p class="bn">শুধু Bangla QR দিয়ে ডিপোজিট করুন।</p></div>'+payTabs("deposit")+
 '<div class="pf-stats">'+statBox("Balance","uBal")+statBox("আমার এজেন্ট","uAgent")+statBox("মোট বেট / ফেরত","uWager")+statBox("PENDING রিকোয়েস্ট","uPend")+'</div>'+
 '<section class="pf-card"><h2 class="bn">Bangla QR দিয়ে পেমেন্ট করুন</h2>'+
  '<div class="pf-qrbox" id="uQrBox"><div class="banglaqr-logo" aria-label="Bangla QR"><span class="bqr-mark">▦</span><span>Bangla<b>QR</b></span></div>'+
  '<img src="qr.jpg" alt="Bangla QR code — scan to pay">'+
  '<p class="bn banglaqr-note"><b>এটা Bangla QR</b> — সব Bank ও MFS app থেকে scan করে payment করা যাবে।</p></div>'+
  '<div class="pf-form pay-next-box"><h3 class="bn">পেমেন্টের পর এই তথ্যগুলো দিন</h3>'+
   '<div><label for="uDepAmt">AMOUNT (৳)</label><input type="number" id="uDepAmt" min="1" step="1" inputmode="decimal" placeholder="e.g. 500"></div>'+
   '<div><label for="uDepTrx">TRANSACTION ID</label><input type="text" id="uDepTrx" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="40" placeholder="Transaction ID লিখুন"></div>'+
   '<div><label for="uDepSender">SENDER NUMBER — the number you sent from</label><input type="tel" id="uDepSender" inputmode="tel" autocomplete="tel" maxlength="20" placeholder="01XXXXXXXXX"></div>'+
   '<p class="hint bn">TallyPay থেকে payment confirmation SMS পেলেই auto verify হবে। SMS match না হলে রিকোয়েস্ট PENDING থাকবে এবং manual verify করা হবে।</p>'+
   '<div class="pf-verify-box bn" id="uVerifyBox" role="status"></div>'+
   '<button class="btn btn-green action-btn" id="uDepBtn" style="margin-top:2px">Submit for Verification</button></div></section>'+
 '<section class="pf-card"><h2 class="bn">📨 আমার ডিপোজিট রিকোয়েস্ট</h2><div class="pf-list" id="uReqList"></div></section>'+
 '<section class="pf-card"><h2 class="bn">📋 আমার হিস্ট্রি (ডিপোজিট / উত্তোলন / ট্রান্সফার)</h2><div class="pf-list" id="uHistList"></div>'+
 '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px"><button class="btn btn-amber" id="uGoLobby" style="min-height:46px">🎰 গেম লবিতে যান</button><button class="btn btn-ghost" id="uGoLedger" style="min-height:46px">📋 গেম Wallet Ledger</button></div></section>';
wrap.insertBefore(uView,wrap.firstChild);

var wView=document.createElement("div"); wView.className="view"; wView.id="view-withdraw";
wView.innerHTML=
 '<div class="pf-head"><h1 class="bn">⬆️ Withdraw</h1><p class="bn">MFS, PSP, Crypto (USDT) অথবা Bank — যেকোনো মাধ্যমে উত্তোলন করুন।</p></div>'+payTabs("withdraw")+
 '<div class="pf-stats">'+statBox("Balance","wBal")+statBox("PENDING (HOLD)","wPend")+statBox("আমার এজেন্ট","wAgent")+'</div>'+
 '<section class="pf-card" id="uWithdrawCard"><h2 class="bn">Withdraw Request</h2><p class="hint bn">Method বেছে সঠিক account তথ্য দিন, তারপর account password দিয়ে confirm করুন। রিকোয়েস্ট পাঠালেই amount hold হয়ে যাবে — approve হলে ওই account-এ টাকা পাঠানো হবে, reject হলে ব্যালেন্সে ফেরত আসবে।</p>'+
  '<div class="pf-form">'+
  '<div><label>WITHDRAW OPTION — choose how you receive it</label><div class="wd-methods wd-cats" id="uWdCats" role="group" aria-label="Withdrawal category">'+
   '<button type="button" class="wd-method on" data-wd-cat="MFS">📱 MFS</button>'+
   '<button type="button" class="wd-method" data-wd-cat="PSP">💳 PSP</button>'+
   '<button type="button" class="wd-method" data-wd-cat="Crypto">₮ Crypto (USDT)</button>'+
   '<button type="button" class="wd-method" data-wd-cat="Bank">🏦 Bank</button>'+
  '</div></div>'+
  '<div id="uWdProviderBox"><label for="uWdProvider">PROVIDER / NETWORK</label><select id="uWdProvider" class="pf-input" style="width:100%"></select></div>'+
  '<div id="uWdCommonFields">'+
   '<div><label for="uWdName">ACCOUNT NAME</label><input type="text" id="uWdName" autocomplete="name" maxlength="80" placeholder="Account holder name"></div>'+
   '<div style="margin-top:10px"><label for="uWdAccount" id="uWdAccountLabel">NUMBER — your number</label><input type="text" id="uWdAccount" autocomplete="off" maxlength="100" placeholder="01XXXXXXXXX"></div>'+
  '</div>'+
  '<div id="uWdBankFields" hidden>'+
   '<div><label for="uWdHolder">ACCOUNT HOLDER NAME</label><input type="text" id="uWdHolder" autocomplete="name" maxlength="80" placeholder="Holder name"></div>'+
   '<div style="margin-top:10px"><label for="uWdBankAccount">ACCOUNT NUMBER</label><input type="text" id="uWdBankAccount" inputmode="numeric" autocomplete="off" maxlength="30" placeholder="Bank account number"></div>'+
   '<div style="margin-top:10px"><label for="uWdBankName">BANK NAME</label><input type="text" id="uWdBankName" maxlength="80" placeholder="Bank name"></div>'+
   '<div style="margin-top:10px"><label for="uWdBranch">BRANCH</label><input type="text" id="uWdBranch" maxlength="80" placeholder="Branch name"></div>'+
   '<div style="margin-top:10px"><label for="uWdRouting">ROUTING NUMBER</label><input type="text" id="uWdRouting" inputmode="numeric" maxlength="9" placeholder="9-digit routing number"></div>'+
  '</div>'+
  '<div><label for="uWdAgentSearch">AGENT — search / choose an agent</label><input type="text" id="uWdAgentSearch" placeholder="Search agent..." autocomplete="off"><select id="uWdAgent" class="pf-input" style="width:100%;margin-top:6px"><option value="">Loading agents...</option></select></div>'+
  '<div><label for="uWdAmt">AMOUNT (৳)</label><input type="number" id="uWdAmt" min="1" step="1" placeholder="e.g. 200"><div class="wd-avail bn" id="uWdAvail" style="margin-top:6px"></div></div>'+
  '<div><label for="uWdPass">ACCOUNT PASSWORD — enter it to confirm</label><input type="password" class="pf-input" id="uWdPass" aria-label="Account password" autocomplete="current-password" placeholder="••••••••"></div>'+
  '<div class="wd-err bn" id="uWdErr" role="alert"></div>'+
  '<div class="pf-verify-box bn" id="uWdOk" role="status"></div>'+
  '<button class="btn btn-amber action-btn" id="uWdBtn" style="margin-top:2px">⬆️ Confirm Withdraw</button></div></section>'+
 '<section class="pf-card" id="uWdRecordCard"><h2 class="bn">🧾 Withdrawal Record — আমার উত্তোলনের রেকর্ড</h2><p class="hint bn">আপনার সব উত্তোলন রিকোয়েস্ট এখানে status সহ থাকবে।</p>'+
  '<div class="wd-summary">'+statBox("মোট উত্তোলন (APPROVED)","uWdTotal")+statBox("PENDING (HOLD)","uWdPending")+statBox("মোট রিকোয়েস্ট","uWdCount")+'</div>'+
  '<div class="wd-tabs" id="uWdTabs" role="group" aria-label="Withdrawal record filter">'+
   '<button type="button" class="wd-tab on" data-wd-filter="all">সব</button>'+
   '<button type="button" class="wd-tab" data-wd-filter="pending">PENDING</button>'+
   '<button type="button" class="wd-tab" data-wd-filter="approved">APPROVED</button>'+
   '<button type="button" class="wd-tab" data-wd-filter="rejected">REJECTED</button>'+
   '<button type="button" class="wd-tab" data-wd-filter="cancelled">CANCELLED</button>'+
  '</div>'+
  '<div class="pf-list" id="uWdList"></div></section>';
wrap.insertBefore(wView,wrap.firstChild);

var pView=document.createElement("div"); pView.className="view"; pView.id="view-profile";
pView.innerHTML=
 '<div class="pf-head"><h1 class="bn">👤 প্রোফাইল</h1></div>'+
 '<section class="pf-card profile-card">'+
  '<div class="profile-top"><span class="profile-avatar" id="profAvatar">👤</span>'+
  '<div><div class="profile-name" id="profName">—</div><div class="profile-sub bn" id="profSub">—</div></div></div>'+
  '<div class="pf-stats" style="margin-top:14px">'+statBox("Balance (BDT)","profBal")+statBox("মোট বেট / ফেরত","profWager")+statBox("PENDING রিকোয়েস্ট","profPend")+statBox("আমার এজেন্ট","profAgent")+'</div>'+
  '<div class="profile-actions">'+
   '<button class="btn btn-green" id="profRefresh" style="min-height:50px">⟳ Refresh Balance</button>'+
   '<button class="btn btn-amber" id="profWallet" style="min-height:50px">⬇️ Deposit</button>'+
   '<button class="btn btn-amber" id="profWithdraw" style="min-height:50px">⬆️ Withdraw</button>'+
   '<button class="btn btn-ghost" id="profLedger" style="min-height:50px">📋 Wallet Ledger</button>'+
   '<button class="btn btn-red" id="profLogout" style="min-height:50px">🚪 Logout</button>'+
   '<button class="btn btn-green" id="profLogin" style="min-height:50px;display:none">🎮 Login</button>'+
  '</div>'+
  '<div style="margin-top:14px;text-align:left">'+
   '<label>EMAIL (OTP / PASSWORD RESET)</label><div class="bn" id="profEmailTxt" style="margin:4px 0 8px">Email যোগ করা নেই</div>'+
   '<input type="email" class="pf-input" id="pfSetEmail" autocomplete="email" placeholder="your@email.com">'+
   '<button class="btn btn-amber action-btn bn" id="pfSetEmailBtn" type="button" style="margin-top:6px">📧 Email-এ OTP পাঠান</button>'+
   '<div id="pfSetEmailOtpWrap" hidden><label>OTP CODE</label><input type="text" class="pf-input" id="pfSetEmailCode" inputmode="numeric" autocomplete="one-time-code" maxlength="6" placeholder="6-digit code">'+
   '<button class="btn btn-green action-btn bn" id="pfSetEmailVerifyBtn" type="button" style="margin-top:6px">✅ Email Verify করুন</button></div>'+
   '<div class="pf-err" id="pfSetEmailErr"></div>'+
   '<p class="pf-auth-hint bn">Support / Contact: <a href="mailto:newjili@mailfence.com" style="color:#ffd54f">newjili@mailfence.com</a></p>'+
  '</div></section>';
wrap.insertBefore(pView,wrap.firstChild);



/* Owner/Admin controls live on the separate Admin page — never shown here */
var owner=$("ownerPanel");
if(owner) owner.style.display="none";
var howSec=document.querySelector(".how"); if(howSec) howSec.style.display="none";

/* ---------- login overlay ---------- */
var login=document.createElement("div"); login.className="pf-login"; login.id="pfLogin";
login.dataset.role="user";
login.innerHTML=
 '<div class="pf-login-in" style="max-width:440px">'+
 '<div style="text-align:center;margin:18px 0 10px"><h1 class="cond nj-brand nj-brand-lg" style="margin:0"><span class="nj-wordmark no-i18n" aria-label="New JILI"><svg class="nj-crown" viewBox="0 0 64 40" aria-hidden="true"><defs><linearGradient id="njCrownGL" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff6c9"/><stop offset=".45" stop-color="#ffd34d"/><stop offset="1" stop-color="#c47f02"/></linearGradient></defs><path d="M6 34 3 10l17 12L32 4l12 18 17-12-3 24Z" fill="url(#njCrownGL)" stroke="#8a5a00" stroke-width="2" stroke-linejoin="round"/><circle cx="3" cy="8" r="4" fill="#ffe94d"/><circle cx="32" cy="4" r="4.5" fill="#fff3a3"/><circle cx="61" cy="8" r="4" fill="#ffe94d"/><rect x="6" y="34" width="52" height="5" rx="2.5" fill="#f5b83d"/></svg><span class="nj-new">NEW</span><span class="nj-jili">JILI</span><span class="nj-games">Games</span></span></h1></div>'+
 '<div style="text-align:center;margin:0 0 14px"><span class="lang-toggle" role="group" aria-label="Language"><button type="button" class="lang-en-btn on">EN</button><button type="button" class="lang-bn-btn">বাংলা</button></span></div>'+
 '<div class="pf-hero" aria-hidden="true"></div>'+
 '<div class="pf-login-card">'+
 '<div class="pf-role-head"><span class="ic" id="pfRoleIcon">🎮</span><div><h2 class="bn" id="pfRoleTitle">ইউজার লগইন</h2><p class="bn" id="pfRoleDesc">লগইন করে গেম খেলুন — ওয়ালেট, ডিপোজিট ও উত্তোলন এখানেই।</p></div></div>'+
 '<div class="pf-auth-tabs" role="tablist" aria-label="Login or create account"><button type="button" id="pfTabLogin" class="on bn" aria-selected="true">🎮 লগইন</button><button type="button" id="pfTabCreate" class="bn" aria-selected="false">✨ Create Account</button></div>'+
 '<div id="pfLoginForm">'+
 '<label>USERNAME</label><input type="text" class="pf-input" id="pfUser" autocomplete="username" placeholder="আপনার username">'+
 '<label>PASSWORD</label><input type="password" class="pf-input" id="pfPass" aria-label="Password" autocomplete="current-password" placeholder="••••••••">'+
 '<div class="pf-err" id="pfErr"></div>'+
 '<button class="btn btn-amber action-btn bn" id="pfLoginBtn" style="margin-top:4px">🎮 লগইন করুন</button>'+
 '<p class="pf-auth-hint bn"><a href="#" id="pfForgotLink" style="color:#ffd54f">Forgot password?</a></p>'+
 '<p class="pf-auth-hint bn">অ্যাকাউন্ট নেই? উপরে <b style="color:#7dffb8">Create Account</b> চাপ দিয়ে নতুন অ্যাকাউন্ট তৈরি করুন।</p>'+
 '</div>'+
 '<div id="pfForgotForm" hidden>'+
 '<label>USERNAME OR EMAIL</label><input type="text" class="pf-input" id="pfForgotId" autocomplete="username" placeholder="username বা verified email">'+
 '<div class="pf-err" id="pfForgotErr"></div>'+
 '<button class="btn btn-amber action-btn bn" id="pfForgotSendBtn" type="button" style="margin-top:4px">📧 Reset Code পাঠান</button>'+
 '<div id="pfForgotOtpWrap" hidden>'+
 '<label>OTP CODE</label><input type="text" class="pf-input" id="pfForgotCode" inputmode="numeric" autocomplete="one-time-code" maxlength="6" placeholder="6-digit code">'+
 '<label>NEW PASSWORD</label><input type="password" class="pf-input" id="pfForgotPass" autocomplete="new-password" placeholder="••••••••">'+
 '<label>CONFIRM NEW PASSWORD</label><input type="password" class="pf-input" id="pfForgotPass2" autocomplete="new-password" placeholder="••••••••">'+
 '<button class="btn btn-green action-btn bn" id="pfForgotResetBtn" type="button" style="margin-top:4px">✅ Password Reset করুন</button></div>'+
 '<p class="pf-auth-hint bn"><a href="#" id="pfForgotBack" style="color:#ffd54f">← Back to Login</a></p>'+
 '</div>'+
 '<div id="pfCreateForm" hidden>'+
 '<label>NEW USERNAME</label><input type="text" class="pf-input" id="pfNewUser" autocomplete="username" placeholder="নতুন username">'+
 '<label>EMAIL</label><input type="email" class="pf-input" id="pfNewEmail" autocomplete="email" placeholder="your@email.com (OTP যাবে)">'+
 '<label>NEW PASSWORD</label><input type="password" class="pf-input" id="pfNewPass" aria-label="New password" autocomplete="new-password" placeholder="••••••••">'+
 '<label>CONFIRM PASSWORD</label><input type="password" class="pf-input" id="pfNewPass2" aria-label="Confirm password" autocomplete="new-password" placeholder="••••••••">'+
 '<label>PROMO CODE (OPTIONAL)</label><input type="text" class="pf-input" id="pfPromo" autocomplete="off" autocapitalize="characters" placeholder="Agent username / promo code (optional)"><p class="pf-promo-hint">Enter the agent username as promo code — your account will sync under that agent.</p>'+
 '<div class="pf-err" id="pfCreateErr"></div>'+
 '<button class="btn btn-amber action-btn bn" id="pfCreateBtn" style="margin-top:4px">📧 OTP পাঠিয়ে Create Account</button>'+
 '<div id="pfOtpWrap" hidden><label>EMAIL OTP CODE</label><input type="text" class="pf-input" id="pfOtpCode" inputmode="numeric" autocomplete="one-time-code" maxlength="6" placeholder="6-digit code">'+
 '<p class="pf-auth-hint bn" id="pfOtpMsg"></p>'+
 '<button class="btn btn-green action-btn bn" id="pfOtpVerifyBtn" type="button" style="margin-top:4px">✅ Verify করে অ্যাকাউন্ট খুলুন</button>'+
 '<button class="btn btn-ghost action-btn bn" id="pfOtpResendBtn" type="button" style="margin-top:6px">⟳ Resend Code</button></div>'+
 '<p class="pf-auth-hint bn">নতুন অ্যাকাউন্টের ব্যালেন্স <b style="color:#ffe97a">0</b> থেকে শুরু হবে। Bangla QR scan করে পেমেন্ট করে Amount, Transaction ID ও Sender Number Submit করুন — verify হলেই ব্যালেন্সে টাকা যোগ হবে।</p>'+
 '</div>'+
 '<p class="pf-auth-hint bn" style="text-align:center">Contact: <a href="mailto:newjili@mailfence.com" style="color:#ffd54f">newjili@mailfence.com</a></p>'+
 '</div></div>';
document.body.insertBefore(login,document.body.firstChild);

/* header Profile button — opens the profile; logout/login live inside it */
var chip=document.createElement("button"); chip.type="button"; chip.className="pf-chip"; chip.id="pfChip"; chip.style.display="none";
chip.setAttribute("aria-label","Open profile");
chip.innerHTML='<span aria-hidden="true">👤</span><span id="pfChipTxt">Profile</span>';
var profSlot=$("headerProfileSlot");
if(profSlot) profSlot.appendChild(chip);
chip.addEventListener("click",function(){ renderAll(); window.showView("profile"); });

/* hide self-add money paths */
var walletCard=document.querySelector(".wallet-card");
if(walletCard){
  var addBtn=walletCard.querySelector(".btn-green"); if(addBtn) addBtn.style.display="none";
  var wp=walletCard.querySelector("p");
  if(wp) wp.innerHTML="Deposit শুধু <b style='color:#ffd900'>Bangla QR</b> দিয়ে — সব Bank ও MFS app থেকে scan করা যাবে। পেমেন্টের পর Amount, Transaction ID ও Sender Number Submit করুন।";
  var lastP=walletCard.querySelectorAll("p");
  if(lastP.length>1) lastP[lastP.length-1].style.display="none";
}

/* ---------- rendering ---------- */
function reqRow(r,canAct){
  var kind=r.kind==="deposit"?"⬇️ ডিপোজিট":"⬆️ উত্তোলন";
  var dir=r.kind==="deposit"?(nameOf(r.to)+" → "+nameOf(r.from)):(nameOf(r.from)+" → "+nameOf(r.to));
  var st=r.status==="pending"?'<span class="pf-status pf-pending">PENDING</span>':(r.status==="approved"?'<span class="pf-status pf-approved">APPROVED</span>':(r.status==="cancelled"?'<span class="pf-status pf-cancelled">CANCELLED</span>':'<span class="pf-status pf-rejected">REJECTED</span>'));
  var act=(canAct&&r.status==="pending")?'<span class="pf-actions"><button class="btn btn-green" data-req-ok="'+r.id+'">✔ Approve</button><button class="btn btn-red" data-req-no="'+r.id+'">✖ Reject</button></span>':"";
  var method=r.method?'<span class="pf-method">'+esc(r.method)+'</span>':"";
  var pd=r.payoutDetails||null;
  var payoutTxt=pd?(pd.category==="Bank"?" • "+esc(pd.holder_name||"")+" • A/C "+esc(maskAcct(pd.account||""))+" • "+esc(pd.bank_name||"")+" • "+esc(pd.branch||"")+" • Routing "+esc(pd.routing_number||""):" • "+esc(pd.name||"")+" • "+esc(maskAcct(pd.account||r.payoutAccount||""))):(r.payoutAccount?" • নম্বর: "+esc(maskAcct(r.payoutAccount)):"");
  var cancelBtn=(r.kind==="withdraw"&&r.status==="pending"&&me()&&r.from===me().id&&!canAct)?'<span class="pf-actions"><button class="btn btn-ghost" data-wd-cancel="'+r.id+'">✖ Cancel</button></span>':"";
  return '<div class="pf-row"><span><span class="who">'+kind+' — '+esc(dir)+'</span><span class="sub">'+esc(r.date||r.time||"")+' • রিকোয়েস্ট: '+esc(nameOf(r.from))+(r.method?" • Payment: "+esc(r.method):"")+payoutTxt+(r.trxId?" • TrxID: "+esc(r.trxId):"")+(r.kind==="deposit"&&r.status==="pending"?" • ভেরিফাই চলছে, আমরা জানাবো":"")+(r.kind==="withdraw"&&r.status==="pending"?" • amount hold করা আছে, admin approval-এর অপেক্ষায়":"")+(r.kind==="withdraw"&&r.status==="approved"?" • টাকা আপনার দেওয়া account-এ পাঠানো হয়েছে":"")+(r.kind==="withdraw"&&(r.status==="rejected"||r.status==="cancelled")?" • amount ব্যালেন্সে ফেরত এসেছে":"")+'</span></span><span class="amt">'+money(r.amount)+'</span>'+method+st+act+cancelBtn+'</div>';
}
function ledgerRow(e){
  return '<div class="pf-row"><span><span class="who">'+esc(e.type)+'</span><span class="sub">'+e.time+' • '+esc(nameOf(e.from))+' → '+esc(nameOf(e.to))+(e.note?" • "+esc(e.note):"")+'</span></span><span class="amt">'+money(e.amount)+'</span></div>';
}
function fillSelect(el,items,keep){
  if(!el)return; var cur=keep?el.value:"";
  el.innerHTML=items.map(function(a){return '<option value="'+a.id+'">'+esc(a.username)+' — ব্যালেন্স '+money(a.balance)+'</option>'}).join("");
  if(cur&&items.some(function(a){return a.id===cur}))el.value=cur;
}
function pendingFor(id){return S.requests.filter(function(r){return r.to===id&&r.status==="pending"}).length}

var wdFilter="all";
function renderWdRecord(u){
  var list=$("uWdList"); if(!list)return;
  var wds=S.requests.filter(function(r){return r.kind==="withdraw"&&r.from===u.id});
  var approved=wds.filter(function(r){return r.status==="approved"});
  var pending=wds.filter(function(r){return r.status==="pending"});
  $("uWdTotal").textContent=money(approved.reduce(function(a,r){return a+r.amount},0));
  $("uWdPending").textContent=money(pending.reduce(function(a,r){return a+r.amount},0));
  $("uWdCount").textContent=wds.length;
  var shown=wdFilter==="all"?wds:wds.filter(function(r){return r.status===wdFilter});
  list.innerHTML=shown.length?shown.map(function(r){return reqRow(r,false)}).join(""):'<div class="pf-empty bn">'+(wds.length?"এই status-এ কোনো উত্তোলন রেকর্ড নেই।":"এখনো কোনো উত্তোলন রেকর্ড নেই — উপরে MFS / PSP / Crypto (USDT) / Bank বেছে account তথ্য, amount ও account password দিয়ে withdraw করুন, রেকর্ড এখানে status সহ দেখাবে।")+'</div>';
}
function renderUser(){
  var u=me(); if(!u||u.role!=="user")return;
  $("uBal").textContent=money(u.balance);
  var ag=acc(u.agentId);
  $("uAgent").textContent=ag?ag.username:"—";
  $("uWager").textContent=money(u.wagered)+" / "+money(u.returned);
  $("uPend").textContent=S.requests.filter(function(r){return r.from===u.id&&r.status==="pending"}).length;
  var reqs=S.requests.filter(function(r){return r.from===u.id&&r.kind==="deposit"});
  $("uReqList").innerHTML=reqs.length?reqs.map(function(r){return reqRow(r,false)}).join(""):'<div class="pf-empty bn">এখনো কোনো ডিপোজিট রিকোয়েস্ট নেই — Bangla QR-এ পেমেন্ট করে Amount, Transaction ID ও Sender Number Submit করুন, verify হলে এখানে APPROVED দেখাবে।</div>';
  renderWdRecord(u);
  var avail=$("uWdAvail"); if(avail)avail.textContent="উত্তোলনযোগ্য ব্যালেন্স: "+money(u.balance);
  if($("wBal"))$("wBal").textContent=money(u.balance);
  if($("wPend"))$("wPend").textContent=money(S.requests.filter(function(r){return r.from===u.id&&r.kind==="withdraw"&&r.status==="pending"}).reduce(function(a,r){return a+r.amount},0));
  if($("wAgent"))$("wAgent").textContent=ag?ag.username:"—";
  var hist=S.ledger.filter(function(e){return e.from===u.id||e.to===u.id}).slice(0,100);
  $("uHistList").innerHTML=hist.length?hist.map(ledgerRow).join(""):'<div class="pf-empty bn">এখনো কোনো ট্রান্সফার নেই।</div>';
}
function renderHeader(){
  var m=me(); if(!m||m.role!=="user")return;
  var balEl=$("balanceEl");
  var balLabel=document.querySelector(".balance-pill small");
  if(balLabel)balLabel.textContent="BALANCE";
  if(balEl)balEl.textContent=money(PX.getBalance());
  var chipTxt=$("pfChipTxt");
  if(chipTxt)chipTxt.textContent=m.username;
}
function renderProfile(){
  var m=me();
  var loggedIn=!!(m&&m.role==="user");
  $("profName").textContent=loggedIn?m.username:"Guest";
  $("profAvatar").textContent=loggedIn?"👤":"👤";
  $("profSub").textContent=loggedIn?("UID: "+(m.uid||m.uniqueId||"—")):"লগইন করা নেই";
  $("profBal").textContent=loggedIn?money(PX.getBalance()):"৳0.00";
  $("profWager").textContent=loggedIn?(money(m.wagered)+" / "+money(m.returned)):"—";
  $("profPend").textContent=loggedIn?S.requests.filter(function(r){return r.from===m.id&&r.status==="pending"}).length:"—";
  var ag=loggedIn?acc(m.agentId):null;
  $("profAgent").textContent=ag?ag.username:"—";
  var pet=$("profEmailTxt"); if(pet)pet.textContent=(window.NG&&NG.user&&NG.user.email)?("✅ "+NG.user.email+(NG.user.email_verified?" (verified)":"")):"Email যোগ করা নেই — password reset-এর জন্য email verify করুন।";
  $("profLogout").style.display=loggedIn?"":"none";
  $("profLogin").style.display=loggedIn?"none":"";
}
window.renderAll=function renderAll(){renderHeader();renderUser();renderProfile();save()}

/* ---------- requests ---------- */
function makeRequest(kind,fromId,toId,amount,method,trxId,payoutAccount,payoutDetails){
  var from=acc(fromId);
  if(!(amount>0)){PX.toast("সঠিক amount দিন");return false}
  if(kind==="withdraw"){
    if(from.balance<amount){PX.toast("ব্যালেন্স যথেষ্ট নয় — আছে "+money(from.balance));return false}
    from.balance=Math.round((from.balance-amount)*100)/100;
    if(me()&&me().id===fromId&&from.role==="user")PX.rawAdjust(-amount);
    log("WITHDRAW-HOLD",fromId,toId,amount,"উত্তোলন রিকোয়েস্ট — approval পর্যন্ত hold"+(method?" • "+method:"")+(payoutAccount?" • Account: "+maskAcct(payoutAccount):""));
  }
  if(kind==="deposit"&&method)log("DEPOSIT-REQUEST",toId,fromId,amount,"ডিপোজিট রিকোয়েস্ট (pending approval) • Payment: "+method+(trxId?" • TrxID: "+trxId:""));
  S.requests.unshift({id:++seq,kind:kind,from:fromId,to:toId,amount:amount,method:method||null,trxId:trxId||null,payoutAccount:payoutAccount||null,payoutDetails:payoutDetails||null,agentId:(from&&from.agentId)||null,status:"pending",time:nowT(),date:nowDT()});
  PX.toast(kind==="deposit"?"✅ Transaction ID পাঠানো হয়েছে — ভেরিফাই করে আমরা জানাবো":"⬆️ উত্তোলন রিকোয়েস্ট পাঠানো হয়েছে — amount hold করা হয়েছে");
  renderAll();return true;
}
/* ---------- user actions ---------- */
/* deposit: Bangla QR only — scan, pay, then give the Transaction ID in the box.
   The request stays PENDING until verified; balance is credited on approval. */
var selectedPayMethod="Bangla QR";
function showVerifyBox(trxId,amount){
  var box=$("uVerifyBox"); if(!box)return;
  box.innerHTML="✅ <b>পাঠানো হয়েছে!</b> Transaction ID: <span class=\"mono\">"+esc(trxId)+"</span>"+
    (amount?" • Amount: <b>"+money(amount)+"</b>":"")+
    "<br>ভেরিফাই করে আমরা জানাবো — verify সম্পন্ন হলে আপনার ব্যালেন্সে টাকা যোগ হবে। ততক্ষণ রিকোয়েস্ট <b>PENDING</b> থাকবে।";
  box.classList.add("show");
}
function submitDeposit(){
  var u=me();if(!u)return;
  var amount=parseFloat($("uDepAmt").value);
  var trxId=String($("uDepTrx").value||"").replace(/\s+/g,"").toUpperCase();
  var sender=String($("uDepSender").value||"").replace(/[^0-9+]/g,"");
  if(sender.indexOf("+880")===0)sender="0"+sender.slice(4); else if(sender.indexOf("880")===0&&sender.length===13)sender="0"+sender.slice(3);
  if(!(amount>0)){PX.toast("সঠিক amount দিন — কত টাকা পাঠিয়েছেন");$("uDepAmt").focus();return}
  if(!/^[A-Z0-9-]{6,40}$/.test(trxId)){PX.toast("Transaction ID টা বক্সে ঠিকমতো দিন");$("uDepTrx").focus();return}
  if(!/^[0-9]{6,20}$/.test(sender)){PX.toast("Sender Number ঠিকমতো দিন");$("uDepSender").focus();return}
  var dup=S.requests.some(function(r){return r.trxId&&r.trxId.toUpperCase()===trxId&&r.status!=="rejected"});
  if(dup){PX.toast("এই Transaction ID আগেই পাঠানো হয়েছে — ভেরিফাই করে আমরা জানাবো");showVerifyBox(trxId,amount);return}
  var depTo=u.agentId||(agents()[0]?agents()[0].id:"adm1");
  if(makeRequest("deposit",u.id,depTo,amount,selectedPayMethod,trxId,sender)){
    showVerifyBox(trxId,amount);
    $("uDepAmt").value="";$("uDepTrx").value="";$("uDepSender").value="";
  }
}
$("uDepBtn").addEventListener("click",submitDeposit);
$("uDepTrx").addEventListener("keydown",function(e){if(e.key==="Enter")$("uDepBtn").click()});
var wdCategory="MFS", wdMethod="MFS · bKash";
var WD_PROVIDERS={
  MFS:["bKash","Nagad","Rocket","Upay"],
  PSP:["tap","Dmoney","iPay","OK Wallet","SureCash","TeleCash","CellFin","mCash","MyCash"],
  Crypto:["USDT (TRC20)","USDT (BEP20)","USDT (ERC20)"],
  Bank:[]
};
function syncWdFields(){
  var sel=$("uWdProvider"), providers=WD_PROVIDERS[wdCategory]||[];
  if(sel)sel.innerHTML=providers.map(function(x){return '<option value="'+esc(x)+'">'+esc(x)+'</option>'}).join("");
  if($("uWdProviderBox"))$("uWdProviderBox").hidden=wdCategory==="Bank";
  if($("uWdCommonFields"))$("uWdCommonFields").hidden=wdCategory==="Bank";
  if($("uWdBankFields"))$("uWdBankFields").hidden=wdCategory!=="Bank";
  var lab=$("uWdAccountLabel"), acc=$("uWdAccount");
  if(wdCategory==="Crypto"){if(lab)lab.textContent="USDT WALLET ADDRESS";if(acc){acc.placeholder="USDT wallet address";acc.inputMode="text"}}
  else if(wdCategory==="PSP"){if(lab)lab.textContent="NUMBER / ACCOUNT";if(acc){acc.placeholder="Number / account";acc.inputMode="text"}}
  else{if(lab)lab.textContent="NUMBER — your number";if(acc){acc.placeholder="01XXXXXXXXX";acc.inputMode="numeric"}}
  wdMethod=wdCategory==="Bank"?"Bank":(wdCategory+" · "+(sel?sel.value:providers[0]));
}
document.querySelectorAll("[data-wd-cat]").forEach(function(b){
  b.addEventListener("click",function(){
    wdCategory=b.getAttribute("data-wd-cat");
    document.querySelectorAll("[data-wd-cat]").forEach(function(x){x.classList.toggle("on",x===b)});
    syncWdFields(); $("uWdErr").textContent="";
  });
});
if($("uWdProvider"))$("uWdProvider").addEventListener("change",syncWdFields);
syncWdFields();
document.querySelectorAll("[data-wd-filter]").forEach(function(b){
  b.addEventListener("click",function(){
    wdFilter=b.getAttribute("data-wd-filter");
    document.querySelectorAll("[data-wd-filter]").forEach(function(x){x.classList.toggle("on",x===b)});
    renderAll();
  });
});
function collectPayout(){
  if(wdCategory==="Bank"){
    var d={category:"Bank",provider:"Bank",holder_name:String($("uWdHolder").value||"").trim(),
      account:String($("uWdBankAccount").value||"").replace(/[\s-]/g,""),
      bank_name:String($("uWdBankName").value||"").trim(),branch:String($("uWdBranch").value||"").trim(),
      routing_number:String($("uWdRouting").value||"").replace(/[^0-9]/g,"")};
    if(d.holder_name.length<2)return{error:"✖ Account holder name দিন।",focus:"uWdHolder"};
    if(!/^[A-Za-z0-9]{6,30}$/.test(d.account))return{error:"✖ সঠিক bank account number দিন।",focus:"uWdBankAccount"};
    if(d.bank_name.length<2)return{error:"✖ Bank name দিন।",focus:"uWdBankName"};
    if(d.branch.length<2)return{error:"✖ Branch name দিন।",focus:"uWdBranch"};
    if(!/^[0-9]{9}$/.test(d.routing_number))return{error:"✖ 9-digit routing number দিন।",focus:"uWdRouting"};
    return{details:d,account:d.account,method:"Bank"};
  }
  var provider=$("uWdProvider")?$("uWdProvider").value:"";
  var name=String($("uWdName").value||"").trim();
  var account=String($("uWdAccount").value||"").trim();
  if(wdCategory==="MFS"){account=account.replace(/[^0-9+]/g,"");if(account.indexOf("+880")===0)account="0"+account.slice(4);else if(account.indexOf("880")===0&&account.length===13)account="0"+account.slice(3)}
  if(name.length<2)return{error:"✖ Account name দিন।",focus:"uWdName"};
  if(wdCategory==="MFS"&&!/^01[3-9][0-9]{8}$/.test(account))return{error:"✖ সঠিক 11-digit "+provider+" নম্বর দিন — 01 দিয়ে শুরু।",focus:"uWdAccount"};
  if(wdCategory==="PSP"&&!/^[A-Za-z0-9+.-]{6,30}$/.test(account))return{error:"✖ সঠিক PSP number / account দিন।",focus:"uWdAccount"};
  if(wdCategory==="Crypto"&&!/^[A-Za-z0-9]{20,100}$/.test(account))return{error:"✖ সঠিক USDT wallet address দিন।",focus:"uWdAccount"};
  return{details:{category:wdCategory,provider:provider,name:name,account:account},account:account,method:wdCategory+" · "+provider};
}
window.__collectPayout=collectPayout;
function submitWithdraw(){
  var u=me();if(!u)return;
  var err=$("uWdErr"), ok=$("uWdOk");
  err.textContent=""; ok.classList.remove("show"); ok.innerHTML="";
  var amount=Math.round(parseFloat($("uWdAmt").value)*100)/100;
  var pay=collectPayout();
  var pass=$("uWdPass").value||"";
  if(pay.error){err.textContent=pay.error;$(pay.focus).focus();return}
  if(!(amount>0)){err.textContent="✖ সঠিক amount দিন — কত টাকা উত্তোলন করবেন।";$("uWdAmt").focus();return}
  if(amount>u.balance){err.textContent="✖ ব্যালেন্স যথেষ্ট নয় — উত্তোলনযোগ্য আছে "+money(u.balance)+"।";$("uWdAmt").focus();return}
  if(!pass){err.textContent="✖ Confirm করতে আপনার account password দিন।";$("uWdPass").focus();return}
  if(pass!==u.password){err.textContent="✖ Account password মেলেনি — আবার চেষ্টা করুন। কোনো টাকা hold হয়নি।";$("uWdPass").value="";$("uWdPass").focus();return}
  var adm=S.accounts.filter(function(a){return a.role==="admin"})[0];
  var wdTo=adm?adm.id:"adm1";
  if(makeRequest("withdraw",u.id,wdTo,amount,pay.method,null,pay.account,pay.details)){
    ok.innerHTML="✅ <b>Withdraw রিকোয়েস্ট পাঠানো হয়েছে!</b> "+money(amount)+" → "+esc(pay.method)+" <span class=\"mono\">"+esc(maskAcct(pay.account))+"</span><br>Amount hold করা হয়েছে, status <b>PENDING</b> — approve হলে এই account-এ টাকা পাঠানো হবে। রেকর্ড নিচের <b>Withdrawal Record</b>-এ দেখুন।";
    ok.classList.add("show");
    $("uWdAmt").value="";$("uWdPass").value="";
    var rec=$("uWdRecordCard"); if(rec)setTimeout(function(){rec.scrollIntoView({behavior:"smooth",block:"start"})},350);
  }
}
$("uWdBtn").addEventListener("click",submitWithdraw);
$("uWdPass").addEventListener("keydown",function(e){if(e.key==="Enter")$("uWdBtn").click()});
/* cancel a pending withdrawal — held amount returns to the balance */
document.addEventListener("click",function(e){
  var b=e.target.closest?e.target.closest("[data-wd-cancel]"):null; if(!b)return; if(window.__ngUser){PX.toast(document.documentElement.lang==="bn"?"Withdraw cancel করতে support-এ যোগাযোগ করুন":"Contact support to cancel a withdrawal");return;}
  var u=me(); if(!u)return;
  var r=S.requests.filter(function(x){return String(x.id)===b.getAttribute("data-wd-cancel")})[0];
  if(!r||r.kind!=="withdraw"||r.status!=="pending"||r.from!==u.id)return;
  r.status="cancelled";
  u.balance=Math.round((u.balance+r.amount)*100)/100;
  PX.rawAdjust(r.amount);
  log("WITHDRAW-CANCELLED",r.to,u.id,r.amount,"উত্তোলন রিকোয়েস্ট cancel — hold করা amount ব্যালেন্সে ফেরত"+(r.method?" • "+r.method:"")+(r.payoutAccount?" • নম্বর: "+r.payoutAccount:""));
  PX.toast("✖ Withdraw cancel হয়েছে — "+money(r.amount)+" ব্যালেন্সে ফেরত এসেছে");
  renderAll();
});
function goDeposit(){renderAll();window.showView("deposit")}
function goWithdraw(record){
  renderAll(); window.showView("withdraw");
  if(record){var el=$("uWdRecordCard");if(el)setTimeout(function(){el.scrollIntoView({behavior:"smooth",block:"start"})},90)}
}
document.addEventListener("click",function(e){
  var b=e.target.closest?e.target.closest("[data-pay-page]"):null;if(!b)return;
  if(b.getAttribute("data-pay-page")==="withdraw")goWithdraw(false);else goDeposit();
});
$("uGoLobby").addEventListener("click",function(){window.showView("lobby")});
$("uGoLedger").addEventListener("click",function(){window.showView("ledger")});

/* ---------- session / role UI ---------- */
var plBaseline=0, settledBaseline=0;
function homeView(){return "lobby"}
function applyRoleUI(){
  chip.style.display="inline-flex";
  var iconNav=$("iconNav"); if(iconNav)iconNav.style.display="";
  var labels=[["🏠","Home"],["🎰","Casino"],["✈️","Crash"],["💳","Wallet"],["👤","Profile"]];
  document.querySelectorAll(".bottom-nav .bnav").forEach(function(b,i){
    if(labels[i])b.innerHTML="<span>"+labels[i][0]+"</span>"+labels[i][1];
    b.classList.toggle("on",i===0);
  });
  renderAll();
}
window.loginAs=function loginAs(account){
  if(!account||account.role!=="user"){showLoginPage();return}
  S.session=account.id;
  if(account.role==="user"){
    var diff=Math.round((account.balance-PX.getBalance())*100)/100;
    if(diff!==0)PX.rawAdjust(diff);
    plBaseline=PX.myPl(); settledBaseline=account.settledNet;
  }
  login.classList.add("hidden");
  document.body.classList.remove("pf-locked");
  applyRoleUI();
  window.showView(homeView(account.role));
  PX.toast("🎮 লগইন: "+account.username+" — ব্যালেন্স "+money(account.balance));
}
/* ---------- user login page (this page is Games/User only) ---------- */
function showLoginPage(){
  document.body.classList.add("pf-locked");
  login.dataset.role="user";
  login.classList.remove("hidden");
  $("pfUser").value="";$("pfPass").value="";$("pfErr").textContent="";
  $("pfNewUser").value="";if($("pfNewEmail"))$("pfNewEmail").value="";$("pfNewPass").value="";$("pfNewPass2").value="";$("pfCreateErr").textContent="";if($("pfOtpWrap"))$("pfOtpWrap").hidden=true;if($("pfForgotForm"))$("pfForgotForm").hidden=true;
  setAuthMode("login");
  login.scrollTop=0;
}
function applyHashRoute(){
  var m=me();
  if(m&&m.role==="user"){login.classList.add("hidden");document.body.classList.remove("pf-locked");return}
  showLoginPage();
}
window.addEventListener("hashchange",applyHashRoute);
function tryLogin(un,pw){
  var a=S.accounts.filter(function(x){return x.username.toLowerCase()===String(un||"").trim().toLowerCase()&&x.password===pw})[0];
  if(!a){
    $("pfErr").textContent="✖ Username বা password মেলেনি — আবার চেষ্টা করুন, অথবা Create Account দিয়ে নতুন অ্যাকাউন্ট তৈরি করুন।";
    return;
  }
  if(a.role!=="user"){
    $("pfErr").textContent="✖ এই পেজে শুধু ইউজার লগইন হবে।";
    return;
  }
  $("pfErr").textContent="";loginAs(a);
  try{history.replaceState(null,"",location.pathname+location.search)}catch(e){location.hash="#/"}
}
$("pfLoginBtn").addEventListener("click",function(){tryLogin($("pfUser").value,$("pfPass").value)});
$("pfPass").addEventListener("keydown",function(e){if(e.key==="Enter")$("pfLoginBtn").click()});
$("pfUser").addEventListener("keydown",function(e){if(e.key==="Enter")$("pfPass").focus()});
/* ---------- create account (saved in localStorage with the platform state) ---------- */
function setAuthMode(mode){
  var create=mode==="create";
  $("pfLoginForm").hidden=create;
  $("pfCreateForm").hidden=!create;
  if($("pfForgotForm"))$("pfForgotForm").hidden=true;
  $("pfTabLogin").classList.toggle("on",!create);
  $("pfTabCreate").classList.toggle("on",create);
  $("pfTabLogin").setAttribute("aria-selected",create?"false":"true");
  $("pfTabCreate").setAttribute("aria-selected",create?"true":"false");
  $("pfRoleTitle").textContent=create?"Create Account":"ইউজার লগইন";
  $("pfRoleDesc").textContent=create?"নতুন অ্যাকাউন্ট তৈরি করুন — ব্যালেন্স 0 থেকে শুরু, QR দিয়ে ডিপোজিট।":"লগইন করে গেম খেলুন — ওয়ালেট, ডিপোজিট ও উত্তোলন এখানেই।";
}
$("pfTabLogin").addEventListener("click",function(){setAuthMode("login")});
$("pfTabCreate").addEventListener("click",function(){setAuthMode("create")});
function tryCreateAccount(){
  var un=String($("pfNewUser").value||"").trim();
  var pw=$("pfNewPass").value||"";
  var pw2=$("pfNewPass2").value||"";
  var err=$("pfCreateErr");
  if(!/^[A-Za-z0-9_.-]{3,24}$/.test(un)){err.textContent="✖ Username ৩–২৪ অক্ষরের হবে — শুধু ইংরেজি অক্ষর, সংখ্যা, _ . - ব্যবহার করুন।";return}
  if(pw.length<4){err.textContent="✖ Password কমপক্ষে ৪ অক্ষরের দিন।";return}
  if(pw!==pw2){err.textContent="✖ দুইটা password মেলেনি — আবার লিখুন।";return}
  var exists=S.accounts.some(function(x){return x.username.toLowerCase()===un.toLowerCase()});
  if(exists){err.textContent="✖ এই username আগেই আছে — লগইন করুন, অথবা অন্য username নিন।";return}
  var ag=agents()[0]||null;
  var account={id:"usr"+Date.now().toString(36)+Math.floor(Math.random()*999),username:un,password:pw,role:"user",balance:0,agentId:ag?ag.id:null,commission:0,commissionEarned:0,wagered:0,returned:0,settledNet:0,commissionCredited:0};
  S.accounts.push(account);
  log("ACCOUNT-CREATED",account.id,account.agentId,0,"নতুন ইউজার অ্যাকাউন্ট তৈরি — ব্যালেন্স 0");
  err.textContent="";
  save();
  loginAs(account);
  PX.toast("✅ অ্যাকাউন্ট তৈরি হয়েছে: "+account.username+" — ব্যালেন্স 0, QR দিয়ে ডিপোজিট করুন");
}
$("pfCreateBtn").addEventListener("click",tryCreateAccount);
$("pfNewPass2").addEventListener("keydown",function(e){if(e.key==="Enter")$("pfCreateBtn").click()});
$("pfNewPass").addEventListener("keydown",function(e){if(e.key==="Enter")$("pfNewPass2").focus()});
$("pfNewUser").addEventListener("keydown",function(e){if(e.key==="Enter")$("pfNewPass").focus()});
function switchAccount(){
  var m=me();
  if(m&&m.role==="user")m.balance=Math.round(PX.getBalance()*100)/100;
  S.session=null;save();
  chip.style.display="none";
  window.showView("lobby");
  showLoginPage();
  try{history.replaceState(null,"",location.pathname+location.search+"#/user-login")}catch(e){}
  window.scrollTo(0,0);
}
$("profLogout").addEventListener("click",switchAccount);
$("profLogin").addEventListener("click",function(){ showLoginPage(); });
$("profRefresh").addEventListener("click",function(){ refreshBalance(true); });
$("profWallet").addEventListener("click",function(){ renderAll(); window.showView("deposit"); });
$("profWithdraw").addEventListener("click",function(){ goWithdraw(false); });
[["walletDepTile",false],["walletWdTile",false],["walletWdRecTile",true]].forEach(function(pair){
  var t=$(pair[0]); if(!t)return;
  t.addEventListener("click",function(){
    var sheet=$("walletSheet"); if(sheet)sheet.classList.remove("open");
    if(pair[0]==="walletDepTile"){renderAll();window.showView("deposit");return}
    goWithdraw(pair[1]);
  });
});
$("profLedger").addEventListener("click",function(){ window.showView("ledger"); });
var balBtn=$("balRefreshBtn");
if(balBtn)balBtn.addEventListener("click",function(){
  balBtn.classList.remove("spinning"); void balBtn.offsetWidth; balBtn.classList.add("spinning");
  refreshBalance(true);
});

/* bottom nav: role-aware (capture, overrides legacy handler) */
function scrollToId(id){var el=$(id);if(el)setTimeout(function(){el.scrollIntoView({behavior:"smooth"})},90)}
document.querySelector(".bottom-nav").addEventListener("click",function(e){
  var b=e.target.closest?e.target.closest(".bnav"):null; if(!b)return;
  var m=me(); if(!m||m.role!=="user")return;
  e.preventDefault();e.stopPropagation();
  var idx=Array.prototype.indexOf.call(document.querySelectorAll(".bottom-nav .bnav"),b);
  document.querySelectorAll(".bottom-nav .bnav").forEach(function(x){x.classList.remove("on")});
  b.classList.add("on");
  if(idx===4){renderAll();window.showView("profile");return}
  if(idx===0)window.showView("lobby");
  else if(idx===1){window.showView("lobby");scrollToId("lobbyGrid")}
  else if(idx===2)window.showView("crash");
  else if(idx===3){renderAll();window.showView("deposit")}
},true);

/* wallet shortcut */
document.addEventListener("click",function(e){
  var m=me(); if(!m||m.role!=="user")return;
  var t=e.target;
  if(t.closest&&t.closest("#walletOpenBtn")){
    e.preventDefault();e.stopPropagation();renderAll();window.showView("deposit");
  }
},true);

/* ---------- game wallet hook: user wagered/returned tracking ---------- */
var prevOnTx=window.__onWalletTx;
window.__onWalletTx=function(e){
  if(prevOnTx)prevOnTx(e);
  var m=me();
  if(m&&m.role==="user"){
    if(e.type==="DEBIT")m.wagered=Math.round((m.wagered+Math.abs(e.amount))*100)/100;
    if(e.type==="CREDIT")m.returned=Math.round((m.returned+e.amount)*100)/100;
  }
};

/* ---------- poll: sync user balance + agent commission on net losses ---------- */
setInterval(function(){
  var m=me(); if(!m)return;
  refreshBalance(false);
  m=me(); if(!m)return;
  if(m.role==="user"){
    m.balance=Math.round(PX.getBalance()*100)/100;
    m.settledNet=Math.round((settledBaseline+(PX.myPl()-plBaseline))*100)/100;
    var ag=acc(m.agentId);
    if(ag&&ag.commission>0){
      var netLoss=Math.max(0,-m.settledNet);
      var target=Math.round(netLoss*ag.commission)/100;
      var delta=Math.round((target-m.commissionCredited)*100)/100;
      if(delta>0.004){
        m.commissionCredited=target;
        ag.balance=Math.round((ag.balance+delta)*100)/100;
        ag.commissionEarned=Math.round((ag.commissionEarned+delta)*100)/100;
        log("COMMISSION",null,ag.id,delta,m.username+"-এর নিট লসের "+ag.commission+"% কমিশন");
      }
    }
    var uw=$("view-deposit");
    if(uw&&uw.classList.contains("active"))renderUser();
  }
  renderHeader();save();
},700);

/* restore admin settings (house edge / cap / per-game config) */
if(S.settings){
  var er2=$("edgeRange"),cr2=$("capRange");
  if(er2&&S.settings.edge!=null){er2.value=S.settings.edge;er2.dispatchEvent(new Event("input",{bubbles:true}))}
  if(cr2&&S.settings.cap!=null){cr2.value=S.settings.cap;cr2.dispatchEvent(new Event("input",{bubbles:true}))}
  if(S.settings.gameConfig&&window.__gameConfig){
    Object.keys(S.settings.gameConfig).forEach(function(k){
      if(window.__gameConfig[k])window.__gameConfig[k]=S.settings.gameConfig[k];
    });
  }
}
window.PF={state:S,loginAs:loginAs,switchAccount:switchAccount,renderAll:renderAll,save:save,showLoginPage:showLoginPage,applyHashRoute:applyHashRoute,refreshBalance:refreshBalance,goDeposit:goDeposit,goWithdraw:goWithdraw,submitWithdraw:submitWithdraw};
/* restore previous session */
var savedAcc=S.session?acc(S.session):null;
if(savedAcc&&savedAcc.role==="user")loginAs(savedAcc);
else{S.session=null;save()}
applyHashRoute();
})();
