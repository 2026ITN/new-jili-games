/* New JILI connect layer — Games / Agent / Admin frontends, same-origin Cloudflare API.
   Set window.NG_ROLE = 'user'|'agent'|'admin' before this script. */
(function(){
"use strict";
var ROLE = window.NG_ROLE || 'user';
var BASE = (location.hostname==='appassets.androidplatform.net'||location.protocol==='file:')?'https://new-jili-games.pages.dev':'';
var csrf='',sessToken='';
try{csrf=localStorage.getItem('ng_csrf_'+ROLE)||'';sessToken=localStorage.getItem('ng_sess_'+ROLE)||''}catch(e){}
function saveSess(j){if(j.csrf)csrf=j.csrf;if(j.session_token)sessToken=j.session_token;
  try{if(csrf)localStorage.setItem('ng_csrf_'+ROLE,csrf);if(sessToken)localStorage.setItem('ng_sess_'+ROLE,sessToken)}catch(e){}}
function clearSess(){csrf='';sessToken='';try{localStorage.removeItem('ng_csrf_'+ROLE);localStorage.removeItem('ng_sess_'+ROLE)}catch(e){}}
function fetchCsrf(){return fetch(BASE+'/api?action=csrf',{credentials:'include',headers:sessToken?{'X-Session-Token':sessToken}:{}})
  .then(function(r){return r.json()}).then(function(j){saveSess(j);return j});}
function api(action,data,retried){
  var p = csrf ? Promise.resolve() : fetchCsrf();
  return p.then(function(){
    var isPost = data!==undefined;
    var hd={'Content-Type':'application/json','X-CSRF-Token':csrf};
    if(sessToken)hd['X-Session-Token']=sessToken;
    return fetch(BASE+'/api?action='+action,{
      method:isPost?'POST':'GET', credentials:'include', headers:hd,
      body:isPost?JSON.stringify(Object.assign({csrf:csrf},data||{})):undefined
    });
  }).then(function(r){return r.json()}).then(function(j){
    saveSess(j);
    if(!j.ok){
      if(!retried&&(j.error==='bad_csrf'||j.error==='login_required')&&action!=='login'&&action!=='register'){
        clearSess();return fetchCsrf().then(function(){return api(action,data,true)});}
      if(!retried&&j.error==='bad_csrf'&&(action==='login'||action==='register')){
        clearSess();return fetchCsrf().then(function(){return api(action,data,true)});}
      var _e=new Error(j.error||'request_failed');_e.detail=j;throw _e;}
    if(action==='logout')clearSess();
    return j;
  }).catch(function(e){
    if(e&&/Failed to fetch|NetworkError|Load failed/i.test(e.message||''))throw new Error('network_error');
    throw e;});
}
window.jiliApi = api; window.NG = {api:api, role:ROLE, user:null};
window.NGID=function(uid){return uid?String(uid).padStart(5,'0'):'—'};
function topupByUid(uid,amt){var u=String(uid||'').trim();if(!/^\d{1,15}$/.test(u))return Promise.reject(new Error('bad_uid'));u=window.NGID(u);
 return api('uid_lookup',{uid:u}).then(function(j){if(j.blocked)throw new Error('user_blocked');
  if(!confirm('Topup ৳'+amt+' to '+j.username+' (UID '+j.uid+')?'))throw new Error('cancelled');
  var idem='tp'+Date.now().toString(36)+Math.random().toString(36).slice(2,10);
  return api('topup_by_uid',{uid:j.uid,amount:amt,idem:idem});});}
function $(id){return document.getElementById(id)}
function errText(e){if(e&&(e.message==='account_suspended'||e.message==='account_blocked')){var d=e.detail||{},bn=isBn();var t=d.account_status==='suspended'||e.message==='account_suspended'?(bn?'⛔ অ্যাকাউন্ট সাময়িকভাবে স্থগিত':'⛔ Account suspended'):(bn?'⛔ অ্যাকাউন্ট ব্লক করা হয়েছে':'⛔ Account blocked');if(d.status_reason)t+='\n'+(bn?'কারণ: ':'Reason: ')+d.status_reason;if(d.status_until)t+='\n'+(bn?'চালু হবে: ':'Until: ')+new Date(d.status_until).toLocaleString();return t}return {'bad_house_edge':'Profit percentage must be 0–90 / লাভের পার্সেন্টেজ ০–৯০ হতে হবে','invalid_login':'Username বা password মেলেনি','wrong_panel':'এই পেজে এই অ্যাকাউন্ট চলবে না',
 'username_taken':'Username আগেই আছে','password_too_short':'Password কমপক্ষে ৬ অক্ষর','bad_username':'সঠিক username দিন',
 'choose_agent':'Agent পাওয়া যায়নি — Admin থেকে agent তৈরি করুন','trxid_already_used':'এই Transaction ID আগেই পাঠানো হয়েছে',
 'insufficient_balance':'ব্যালেন্স যথেষ্ট নয়','agent_insufficient_balance':'Agent balance যথেষ্ট নয়','user_not_found':'User পাওয়া যায়নি','bad_unique_id':'সঠিক UID দিন (যেমন 00001)','bad_uid':'সঠিক UID দিন (যেমন 00001)','user_blocked':'User blocked আছে','amount_too_large':'Amount অনেক বেশি','cancelled':'বাতিল করা হয়েছে','cannot_delete_self':'নিজেকে remove করা যাবে না','cannot_block_self':'নিজেকে block করা যাবে না',
 'login_required':'আবার login করুন','bad_sender':'Sender Number ঠিকমতো দিন','bad_trxid':'Transaction ID ঠিকমতো দিন','bad_payout':'Withdraw account তথ্য ঠিকমতো দিন','bad_bank_details':'Bank holder, account, bank, branch ও 9-digit routing ঠিকমতো দিন','promo_not_found':'Promo code পাওয়া যায়নি','otp_required':'Email OTP দিয়ে অ্যাকাউন্ট খুলুন','bad_email':'সঠিক email দিন','email_taken':'এই email আগেই ব্যবহার হয়েছে','otp_invalid':'OTP code মেলেনি — আবার দেখুন','otp_expired':'OTP-র মেয়াদ শেষ — নতুন code পাঠান','otp_cooldown':'একটু অপেক্ষা করুন — ৬০ সেকেন্ড পর আবার code পাঠানো যাবে','otp_too_many':'অনেকবার চেষ্টা হয়েছে — কিছুক্ষণ পর আবার চেষ্টা করুন','mail_not_configured':'Email service এখনো setup হয়নি — Contact: newjili@mailfence.com','mail_send_failed':'Email পাঠানো যায়নি — আবার চেষ্টা করুন','master_not_found':'Master Agent পাওয়া যায়নি','forbidden':'এই account-এ permission নেই','maintenance':'রক্ষণাবেক্ষণ চলছে — কিছুক্ষণ পর চেষ্টা করুন','registration_closed':'Registration এখন বন্ধ আছে','deposit_closed':'Deposit এখন বন্ধ আছে','withdraw_closed':'Withdraw এখন বন্ধ আছে','bad_csrf':'Session মেয়াদ শেষ — আবার চেষ্টা করুন','network_error':'Internet/server connection পাওয়া যাচ্ছে না — আবার চেষ্টা করুন','save_not_confirmed':'Server save confirm করেনি — আবার চেষ্টা করুন','request_failed':'Request সফল হয়নি — আবার চেষ্টা করুন','server_error':'Server সমস্যা — কিছুক্ষণ পর আবার চেষ্টা করুন','reason_required':'কারণ লিখতে হবে','already_reversed':'এই topup আগেই রিভার্স হয়েছে','not_reversible':'এই entry রিভার্স করা যাবে না','insufficient_for_reverse':'Balance কম — পুরো রিভার্স হবে না','amount_exceeds_remaining':'বাকি amount-এর বেশি রিভার্স হবে না','bad_version':'সঠিক version দিন','bad_url':'সঠিক https URL দিন'}[e.message]||e.message}
function statusPrompt(name,cur,forced){
  var bn=isBn();
  if(forced==='active'||(!forced&&cur&&cur!=='active')){return confirm((bn?'চালু করবেন ':'Reactivate ')+name+'?')?{status:'active'}:null}
  var st=forced||'suspended';
  var reason=prompt(bn?'কারণ লিখুন (কেন বন্ধ হচ্ছে):':'Write the reason (why it is being closed):','');
  if(reason===null)return null;reason=reason.trim();
  if(!reason){alert(bn?'কারণ লিখতে হবে':'Reason is required');return null}
  var out={status:st,reason:reason};
  if(st==='suspended'){var h=prompt(bn?'কত ঘণ্টা স্থগিত? (খালি = অনির্দিষ্ট)':'Suspend for how many hours? (empty = indefinite)','24');
    if(h===null)return null;h=parseFloat(h);if(h>0)out.duration_hours=h;}
  return out;}
function roleLabel(r){var bn=isBn();return r==='master'?(bn?'মাস্টার এজেন্ট':'Master Agent'):r==='agent'?(bn?'এজেন্ট':'Agent'):r==='admin'?(bn?'অ্যাডমিন':'Admin'):(bn?'ইউজার':'User')}
window.NGRoleLabel=roleLabel;
function escA(x){return String(x==null?'':x).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function statusBtns(id,name,cur){
  var bn=isBn(),st=cur||'active';
  var b=function(s,bg,label){return '<button type="button" data-ng-status="'+s+'" data-ng-id="'+id+'" data-ng-name="'+escA(name)+'" data-ng-cur="'+st+'" style="padding:10px 14px;min-height:44px;border-radius:9px;border:0;background:'+bg+';color:#fff;cursor:pointer;font-weight:800;font-size:13px;margin:2px 4px 2px 0;white-space:nowrap">'+label+'</button>'};
  var out='<span class="ng-status-btns" style="display:inline-flex;flex-wrap:wrap;gap:2px">';
  if(st!=='suspended')out+=b('suspended','#d97706','⏸ '+(bn?'স্থগিত':'Suspend'));
  if(st!=='blocked')out+=b('blocked','#dc2626','⛔ '+(bn?'ব্লক':'Block'));
  if(st!=='active')out+=b('active','#16a34a','✅ '+(bn?'চালু করুন':'Reactivate'));
  return out+'</span>';
}
window.NGStatusBtns=statusBtns;
function isBn(){try{return (document.documentElement.lang||'').indexOf('bn')===0||localStorage.getItem('ng_lang')==='bn'}catch(e){return false}}
function reverseBtn(l){
  if(!l||!l.canReverse||!(l.reverseRemaining>0))return '';
  var bn=isBn();
  return '<button type="button" data-ng-reverse="'+l.reverseTargetId+'" data-ng-rev-amt="'+l.reverseRemaining+'" data-ng-rev-who="'+escA(l.reverseWho||l.who||'')+'" style="padding:10px 14px;min-height:44px;border-radius:9px;border:0;background:#7c3aed;color:#fff;cursor:pointer;font-weight:800;font-size:13px;margin:4px 4px 2px 0;white-space:nowrap">↩ '+(bn?'রিভার্স':'Reverse')+' ৳'+Number(l.reverseRemaining).toFixed(2)+'</button>';
}
window.NGReverseBtn=reverseBtn;
document.addEventListener('click',function(e){
  var b=e.target.closest&&e.target.closest('[data-ng-reverse]');if(!b)return;
  e.preventDefault();e.stopImmediatePropagation();
  var bn=isBn(),rem=parseFloat(b.dataset.ngRevAmt)||0,who=b.dataset.ngRevWho||'';
  var amtS=prompt((bn?'কত টাকা রিভার্স করবেন? ':'Reverse how much? ')+(who?'('+who+') ':'')+(bn?'সর্বোচ্চ ৳':'Max ৳')+rem.toFixed(2),String(rem));
  if(amtS===null)return;var amt=parseFloat(amtS);
  if(!(amt>0)||amt>rem+0.001){alert(bn?'সঠিক amount দিন (সর্বোচ্চ ৳'+rem.toFixed(2)+')':'Enter a valid amount (max ৳'+rem.toFixed(2)+')');return}
  var reason=prompt(bn?'রিভার্সের কারণ লিখুন:':'Write the reverse reason:','');
  if(reason===null)return;reason=reason.trim();
  if(!reason){alert(bn?'কারণ লিখতে হবে':'Reason is required');return}
  if(!confirm((bn?'রিভার্স নিশ্চিত? ৳':'Confirm reverse? ৳')+amt.toFixed(2)+(who?' — '+who:'')+'\n'+(bn?'কারণ: ':'Reason: ')+reason))return;
  var idem='rv'+Date.now().toString(36)+Math.random().toString(36).slice(2,10);
  b.disabled=true;
  api('reverse_topup',{ledger_id:parseInt(b.dataset.ngReverse,10),amount:amt,reason:reason,idem:idem})
  .then(function(j){toast((bn?'রিভার্স হয়েছে ৳':'Reversed ৳')+Number(j.reversed).toFixed(2)+(j.refunded_to?' → '+j.refunded_to:'')+(j.remaining>0?(bn?' · বাকি ৳':' · remaining ৳')+Number(j.remaining).toFixed(2):''));
    if(window.NG&&NG.refresh)return NG.refresh();})
  .catch(function(err){
    var d=err.detail||{};
    if(err.message==='insufficient_for_reverse'&&d.partial_available>0){
      if(confirm((bn?'Balance কম আছে: ৳':'Balance is low: ৳')+Number(d.available).toFixed(2)+(bn?'। যতটুকু আছে ৳':' available. Reverse partial ৳')+Number(d.partial_available).toFixed(2)+(bn?' রিভার্স করবেন?':'?'))){
        return api('reverse_topup',{ledger_id:parseInt(b.dataset.ngReverse,10),amount:d.partial_available,partial:true,reason:reason,idem:idem+'p'})
        .then(function(j){toast((bn?'আংশিক রিভার্স হয়েছে ৳':'Partially reversed ৳')+Number(j.reversed).toFixed(2)+(bn?' · বাকি ৳':' · remaining ৳')+Number(j.remaining).toFixed(2));
          if(window.NG&&NG.refresh)return NG.refresh();})
        .catch(function(e2){toast(errText(e2))});
      }
    }else toast(errText(err));
  })
  .then(function(){b.disabled=false});
},true);

function toast(m){ if(window.PX&&PX.toast)PX.toast(m); else if(window.toast)window.toast(m); else console.log(m); }
function payoutSummary(x){var d=null;try{d=x.payout_details?JSON.parse(x.payout_details):null}catch(e){}
 if(x.type==='deposit')return 'Bangla QR'+(x.trxid?' · TrxID '+x.trxid:'')+(x.sender?' · Sender '+x.sender:'');
 if(d&&d.category==='Bank')return 'Bank · '+d.holder_name+' · A/C '+d.account+' · '+d.bank_name+' · '+d.branch+' · Routing '+d.routing_number;
 if(d)return (x.method||d.category)+' · '+d.name+' · '+d.account;
 return (x.method||'')+(x.sender?' · '+x.sender:'');}
function capture(el,ev,fn){ if(!el)return;
  /* Clone to strip the page's old local-demo handlers (they ran first and
     blocked/confused the real server login, create-user and deposit). */
  var c=el.cloneNode(true); el.parentNode.replaceChild(c,el);
  c.addEventListener(ev,function(e){e.preventDefault();e.stopImmediatePropagation();fn(e)},true); }

/* ---------------- GAMES (user) ---------------- */
if(ROLE==='user'){
  function shadow(u,pw){
    var a=window.S.accounts.filter(function(x){return x.username.toLowerCase()===u.username.toLowerCase()})[0];
    if(!a){a={id:'ng'+u.id,username:u.username,password:pw||'',role:'user',balance:u.balance,agentId:u.parent_id?('ng'+u.parent_id):null,commission:0,commissionEarned:0,wagered:0,returned:0,settledNet:0,commissionCredited:0};window.S.accounts.push(a)}
    a.balance=u.balance; if(pw)a.password=pw; a.ngId=u.id; a.uid=u.uid||window.NGID(u.uid_num); a.uniqueId=a.uid; a.ngParent=u.parent_id;
    return a;
  }
  var lastSync='';
  function applySync(j,force){var act=document.querySelector('.view.active');
    if(j.user){NG.user=j.user;shadow(j.user);if(force||!act||act.id==='view-lobby')window.__ngForceBalance(parseFloat(j.user.balance));}
    var mine=(j.requests||[]).map(function(r){return{id:'ngr'+r.id,kind:r.type,from:window.S.session,to:r.agent_id?('ng'+r.agent_id):'adm1',
      amount:parseFloat(r.amount),method:r.method,trxId:r.trxid||null,payoutAccount:r.sender||null,payoutDetails:(function(){try{return r.payout_details?JSON.parse(r.payout_details):null}catch(e){return null}})(),agentId:r.agent_id?('ng'+r.agent_id):null,
      status:r.status,time:'',date:r.created_at||''}});
    window.S.requests=mine;
    window.S.ledger=(j.ledger||[]).map(function(l){var d=parseFloat(l.delta),cp=l.counterparty_id?('ng'+l.counterparty_id):null;
      return{id:'ngl'+l.id,time:l.created_at||'',type:l.kind,from:d<0?window.S.session:cp,to:d<0?cp:window.S.session,
      amount:d,note:(l.counterparty?l.counterparty+' • ':'')+(l.ref||'')+' • Balance ৳'+parseFloat(l.balance_after).toFixed(2)};});
    lastSync=j.sync||lastSync;
  }
  function syncRequests(force){
    return api('sync').then(function(j){
      if(!force&&j.sync&&j.sync===lastSync)return false;
      applySync(j,force);window.PF.save();window.PF.renderAll();return true;
    }).catch(function(){return false});
  }
  function enter(u,pw){ NG.user=u; var a=shadow(u,pw); window.PF.loginAs(a); var ps=$('profSub'); if(ps)ps.textContent='UID: '+(u.uid||window.NGID(u.uid_num)); loadWdAgents();syncRequests(true); }
  function doLogin(){
    var un=$('pfUser').value.trim(), pw=$('pfPass').value;
    api('login',{username:un,password:pw,role:'user'}).then(function(j){$('pfErr').textContent='';enter(j.user,pw)})
    .catch(function(e){$('pfErr').textContent='✖ '+errText(e)});
  }
  var pendingSignup=null,resendTimer=null;
  function startResendCooldown(btn,secs){
    if(!btn)return;var left=secs||60;btn.disabled=true;
    var tick=function(){btn.textContent='⟳ Resend Code ('+left+'s)';if(left<=0){btn.disabled=false;btn.textContent='⟳ Resend Code';clearInterval(resendTimer);return}left--};
    tick();clearInterval(resendTimer);resendTimer=setInterval(tick,1000);
  }
  function doCreate(){
    var un=$('pfNewUser').value.trim(), pw=$('pfNewPass').value, pw2=$('pfNewPass2').value;
    var email=$('pfNewEmail')?$('pfNewEmail').value.trim().toLowerCase():'';
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)){$('pfCreateErr').textContent='✖ সঠিক email দিন';return}
    if(pw.length<6){$('pfCreateErr').textContent='✖ Password কমপক্ষে ৬ অক্ষর';return}
    if(pw!==pw2){$('pfCreateErr').textContent='✖ দুইটা password মেলেনি';return}
    pendingSignup={username:un,email:email,password:pw};
    api('register_request',{username:un,email:email,password:pw,promo_code:($('pfPromo')?$('pfPromo').value.trim():'')||undefined})
    .then(function(){ $('pfCreateErr').textContent='';
      if($('pfOtpWrap'))$('pfOtpWrap').hidden=false;
      if($('pfOtpMsg'))$('pfOtpMsg').textContent='📧 '+email+'-এ 6-digit code পাঠানো হয়েছে (10 মিনিট valid)। Spam folder-ও দেখুন।';
      startResendCooldown($('pfOtpResendBtn'),60);
      if($('pfOtpCode'))$('pfOtpCode').focus(); })
    .catch(function(e){$('pfCreateErr').textContent='✖ '+errText(e)});
  }
  function doVerifySignup(){
    if(!pendingSignup){$('pfCreateErr').textContent='✖ আগে Create Account চাপ দিয়ে OTP পাঠান';return}
    var code=$('pfOtpCode')?$('pfOtpCode').value.trim():'';
    api('register_verify',{email:pendingSignup.email,code:code})
    .then(function(j){var pw=pendingSignup.password;pendingSignup=null;enter(j.user,pw)})
    .catch(function(e){$('pfCreateErr').textContent='✖ '+errText(e)});
  }
  var ngAgents=[];
  function fillWdAgents(q){var sel=$('uWdAgent');if(!sel)return;var cur=sel.value;q=(q||'').toLowerCase();
    var list=ngAgents.filter(function(a){return !q||a.username.toLowerCase().indexOf(q)>-1||String(a.promo_code||'').toLowerCase().indexOf(q)>-1||a.role.indexOf(q)>-1});
    sel.innerHTML=list.length?list.map(function(a){return '<option value="'+a.id+'">'+a.username+' ('+(roleLabel(a.role))+')</option>'}).join(''):'<option value="">No agent found</option>';
    if(cur&&list.some(function(a){return String(a.id)===cur}))sel.value=cur;
    else if(NG.user&&NG.user.parent_id&&list.some(function(a){return a.id===NG.user.parent_id}))sel.value=NG.user.parent_id;}
  function loadWdAgents(){return api('agents_list').then(function(j){ngAgents=j.agents||[];fillWdAgents($('uWdAgentSearch')?$('uWdAgentSearch').value:'')}).catch(function(){})}
  document.addEventListener('input',function(e){if(e.target&&e.target.id==='uWdAgentSearch')fillWdAgents(e.target.value)});
  capture($('pfLoginBtn'),'click',doLogin);
  capture($('pfCreateBtn'),'click',doCreate);
  capture($('pfOtpVerifyBtn'),'click',doVerifySignup);
  capture($('pfOtpResendBtn'),'click',doCreate);
  capture($('pfForgotLink'),'click',function(){
    if($('pfLoginForm'))$('pfLoginForm').hidden=true;
    if($('pfCreateForm'))$('pfCreateForm').hidden=true;
    if($('pfForgotForm'))$('pfForgotForm').hidden=false;
    var t=$('pfRoleTitle');if(t)t.textContent='Forgot Password';
  });
  capture($('pfForgotBack'),'click',function(){
    if($('pfForgotForm'))$('pfForgotForm').hidden=true;
    if($('pfLoginForm'))$('pfLoginForm').hidden=false;
    var t=$('pfRoleTitle');if(t)t.textContent='ইউজার লগইন';
  });
  capture($('pfForgotSendBtn'),'click',function(){
    var ident=$('pfForgotId')?$('pfForgotId').value.trim():'';
    if(!ident){$('pfForgotErr').textContent='✖ Username বা email দিন';return}
    api('forgot_request',{username_or_email:ident})
    .then(function(){ $('pfForgotErr').textContent='';
      if($('pfForgotOtpWrap'))$('pfForgotOtpWrap').hidden=false;
      toast('📧 Verified email থাকলে reset code পাঠানো হয়েছে'); })
    .catch(function(e){$('pfForgotErr').textContent='✖ '+errText(e)});
  });
  capture($('pfForgotResetBtn'),'click',function(){
    var ident=$('pfForgotId').value.trim(),code=$('pfForgotCode').value.trim();
    var pw=$('pfForgotPass').value,pw2=$('pfForgotPass2').value;
    if(pw.length<6){$('pfForgotErr').textContent='✖ Password কমপক্ষে ৬ অক্ষর';return}
    if(pw!==pw2){$('pfForgotErr').textContent='✖ দুইটা password মেলেনি';return}
    api('forgot_verify',{username_or_email:ident,code:code,new_password:pw})
    .then(function(){ if($('pfForgotForm'))$('pfForgotForm').hidden=true;
      if($('pfLoginForm'))$('pfLoginForm').hidden=false;
      var t=$('pfRoleTitle');if(t)t.textContent='ইউজার লগইন';
      $('pfErr').textContent='✅ Password reset হয়েছে — নতুন password দিয়ে login করুন'; })
    .catch(function(e){$('pfForgotErr').textContent='✖ '+errText(e)});
  });
  capture($('pfSetEmailBtn'),'click',function(){
    var email=$('pfSetEmail')?$('pfSetEmail').value.trim().toLowerCase():'';
    api('set_email_request',{email:email})
    .then(function(){ $('pfSetEmailErr').textContent='';
      if($('pfSetEmailOtpWrap'))$('pfSetEmailOtpWrap').hidden=false;
      toast('📧 '+email+'-এ OTP পাঠানো হয়েছে'); })
    .catch(function(e){$('pfSetEmailErr').textContent='✖ '+errText(e)});
  });
  capture($('pfSetEmailVerifyBtn'),'click',function(){
    var email=$('pfSetEmail').value.trim().toLowerCase(),code=$('pfSetEmailCode').value.trim();
    api('set_email_verify',{email:email,code:code})
    .then(function(j){ NG.user=j.user; $('pfSetEmailErr').textContent='';
      if($('pfSetEmailOtpWrap'))$('pfSetEmailOtpWrap').hidden=true;
      var pet=$('profEmailTxt');if(pet)pet.textContent='✅ '+j.user.email+' (verified)';
      toast('✅ Email verified'); })
    .catch(function(e){$('pfSetEmailErr').textContent='✖ '+errText(e)});
  });
  capture($('uDepBtn'),'click',function(){
    var amount=parseFloat($('uDepAmt').value), trx=String($('uDepTrx').value||'').replace(/\s+/g,'').toUpperCase();
    var sender=String($('uDepSender').value||'').replace(/[^0-9+]/g,'');
    if(sender.indexOf('+880')===0)sender='0'+sender.slice(4);else if(sender.indexOf('880')===0&&sender.length===13)sender='0'+sender.slice(3);
    if(!(amount>0)){toast('সঠিক amount দিন');return}
    if(!/^[A-Z0-9-]{6,40}$/.test(trx)){toast('Transaction ID ঠিকমতো দিন');return}
    if(!/^[0-9]{6,20}$/.test(sender)){toast('Sender Number ঠিকমতো দিন');return}
    var send=function(agentId){api('user_request',{type:'deposit',amount:amount,method:'Bangla QR',trxid:trx,sender:sender,agent_id:agentId||undefined})
      .then(function(){ if(window.showVerifyBox)showVerifyBox(trx,amount); $('uDepAmt').value='';$('uDepTrx').value='';$('uDepSender').value='';
        toast('✅ Transaction ID পাঠানো হয়েছে — ভেরিফাই করে আমরা জানাবো'); return syncRequests(true);})
      .then(function(){window.PF.save();window.PF.renderAll()}).catch(function(e){toast('✖ '+errText(e))})};
    if(NG.user&&NG.user.parent_id) send(null);
    else api('agents_list').then(function(j){send(j.agents.length?j.agents[0].id:null)}).catch(function(e){toast('✖ '+errText(e))});
  });
  capture($('uWdBtn'),'click',function(){
    var amount=Math.round(parseFloat($('uWdAmt').value)*100)/100;
    var pass=$('uWdPass').value||'', m=me();
    var pay=window.__collectPayout?window.__collectPayout():{error:'✖ Withdraw তথ্য পাওয়া যায়নি'};
    if(pay.error){$('uWdErr').textContent=pay.error;if(pay.focus&&$(pay.focus))$(pay.focus).focus();return}
    if(!(amount>0)){$('uWdErr').textContent='✖ সঠিক amount দিন';return}
    if(m&&pass!==m.password){$('uWdErr').textContent='✖ Account password মেলেনি';return}
    var selAgent=$('uWdAgent')?parseInt($('uWdAgent').value,10):0;
    if(!selAgent){$('uWdErr').textContent='✖ Agent বেছে নিন';loadWdAgents();return}
    var d=pay.details;
    api('user_request',{type:'withdraw',amount:amount,method:pay.method,category:d.category,provider:d.provider,
      payout_name:d.name||d.holder_name,payout_account:pay.account,sender:pay.account,
      holder_name:d.holder_name,bank_name:d.bank_name,branch:d.branch,routing_number:d.routing_number,agent_id:selAgent})
    .then(function(){return syncRequests(true)})
    .then(function(){window.PF.save();window.PF.renderAll();var ok=$('uWdOk');ok.innerHTML='✅ <b>Withdraw রিকোয়েস্ট পাঠানো হয়েছে!</b> status <b>PENDING</b>';ok.classList.add('show');ok.style.display='block';alert('✅ Withdraw PENDING');$('uWdAmt').value='';$('uWdPass').value='';})
    .catch(function(e){$('uWdErr').textContent='✖ '+errText(e)});
  });
  var origRefresh=window.refreshBalance;
  window.refreshBalance=function(manual){
    if(!NG.user){return origRefresh?origRefresh(manual):false}
    syncRequests(!!manual)
      .then(function(){if(manual)toast('⟳ Balance: ৳'+NG.user.balance)})
      .catch(function(){if(origRefresh)origRefresh(manual)});
    return true;
  };
  capture($('balRefreshBtn'),'click',function(){window.refreshBalance(true)});
  capture($('profRefresh'),'click',function(){window.refreshBalance(true)});
  capture($('profLogout'),'click',function(){api('logout',{}).catch(function(){});NG.user=null;
    window.S.session=null;save();if(window.PF&&PF.showLoginPage)PF.showLoginPage();else if(window.showLoginPage)showLoginPage();if(window.showView)showView('lobby');document.body.classList.add('pf-locked');});
  /* restore session */
  api('me').then(function(j){if(j.user.role==='user')enter(j.user)}).catch(function(){});
  setInterval(function(){document.querySelectorAll('.back-btn').forEach(function(b){b.textContent='←'});if(NG.user&&!document.hidden)window.refreshBalance(false)},2000);
}

/* ---------------- ADMIN ---------------- */
if(ROLE==='admin'){
  function refresh(){
    return Promise.all([api('admin_agents'),api('admin_users'),api('admin_requests'),api('admin_ledger'),api('admin_settings')])
    .then(function(r){
      db.agents=r[0].agents.filter(function(a){return a.role==='agent'||a.role==='master'}).map(function(a){return{id:String(a.id),ngId:a.id,uid:a.uid?window.NGID(a.uid):'—',name:a.username,username:a.username,role:a.role,parent:a.parent||'',parentId:a.parent_id,promo:a.promo_code||'',subAgents:a.sub_agents||0,directUsers:a.direct_users||0,commission:a.role==='master'?'8/6':'5/5',balance:parseFloat(a.balance),commissionBalance:parseFloat(a.commission_balance||0),status:a.account_status||(a.is_blocked?'blocked':'active'),statusReason:a.status_reason||'',statusUntil:a.status_until||null}});
      db.users=r[1].users.filter(function(u){return u.role==='user'}).map(function(u){return{id:String(u.id),ngId:u.id,uid:u.uid?window.NGID(u.uid):'—',name:u.username,username:u.username,role:'user',balance:parseFloat(u.balance),agent:u.agent||'',promoAgent:u.promo_agent||'',status:u.account_status||(u.is_blocked?'blocked':'active'),statusReason:u.status_reason||'',statusUntil:u.status_until||null}});
      db.requests=r[2].requests.map(function(x){return{id:String(x.id),ngId:x.id,agent:x.username,uid:x.user_uid?window.NGID(x.user_uid):'—',type:x.type,amount:parseFloat(x.amount),method:payoutSummary(x),status:x.status,time:x.created_at||''}});
      db.ledger=r[3].ledger.map(function(l){return{id:String(l.id),type:l.kind,who:l.username,amount:parseFloat(l.delta),note:(l.counterparty?'↔ '+l.counterparty+' • ':'')+(l.ref||'')+' • Bal ৳'+parseFloat(l.balance_after).toFixed(2)+(l.wallet==='commission'?' (commission)':'')+(+l.reversed_amount>0?' • Reversed ৳'+parseFloat(l.reversed_amount).toFixed(2):''),time:l.created_at||'',canReverse:!!l.can_reverse,reverseTargetId:l.reverse_target_id,reverseRemaining:parseFloat(l.reverse_remaining||0),reverseWho:l.username}});
      db.edge=r[4].settings.house_edge; if($('turnoverRatio')&&document.activeElement!==$('turnoverRatio'))$('turnoverRatio').value=r[4].settings.turnover_ratio!=null?r[4].settings.turnover_ratio:1; if($('minBet')&&document.activeElement!==$('minBet'))$('minBet').value=r[4].settings.min_bet!=null?r[4].settings.min_bet:10; save(); render();
      var ms=r[4].settings||{};
      var setPh=function(id,set,label){var e=$(id);if(e){e.value='';e.placeholder=set?(label+' set আছে — বদলাতে নতুনটা লিখুন'):(label+' set নেই');}};
      setPh('mjApiKey',ms.mailjet_api_key_set,'Mailjet API key');
      setPh('mjSecretKey',ms.mailjet_secret_key_set,'Mailjet secret key');
      if($('mjFromEmail'))$('mjFromEmail').value=ms.mail_from_email||'newjili@mailfence.com';
      if($('mjFromName'))$('mjFromName').value=ms.mail_from_name||'Jili Support';
    });
  }
  NG.refresh=refresh;
  function clearLocal(){try{db.agents=[];db.users=[];db.requests=[];db.ledger=[];db.houseWallet=0;try{localStorage.removeItem('newJiliAdminBeta1')}catch(e){}render();}catch(e){}}
  clearLocal();
  capture($('resetBtn'),'click',function(){clearLocal();toast('Local data cleared — reloading real data.');if(NG.user)refresh().catch(function(e){toast(errText(e))});});
  document.addEventListener('click',function(e){
    var tg=e.target.closest&&e.target.closest('[data-toggle-agent],[data-toggle-acc]');
    var del=e.target.closest&&e.target.closest('[data-delete-agent],[data-delete-acc]');
    if(!tg&&!del)return;
    e.preventDefault();e.stopImmediatePropagation();
    var raw=del?(del.dataset.deleteAgent||del.dataset.deleteAcc):(tg.dataset.toggleAgent||tg.dataset.toggleAcc);
    var un=raw.indexOf(':')>-1?raw.split(':').slice(1).join(':'):raw;
    var acc=db.agents.concat(db.users).filter(function(x){return x.username===un})[0];
    if(!acc||!acc.ngId){toast('Real account পাওয়া যায়নি — refresh করুন');return}
    if(del){
      if(!confirm('Remove '+un+' permanently? Balance, requests and ledger will be deleted.'))return;
      api('admin_delete_user',{user_id:acc.ngId}).then(function(){toast(un+' removed.');return refresh()}).catch(function(err){toast(errText(err))});
    }else{
      var sp=statusPrompt(un,acc.status);if(!sp)return;
      api('admin_block',Object.assign({user_id:acc.ngId},sp)).then(function(j){toast(un+' is now '+j.account_status+'.');return refresh()}).catch(function(err){toast(errText(err))});
    }
  },true);

  capture($('adminDepositUserForm'),'submit',function(){
    var uid=String($('aduId').value||'').trim();
    var amt=Math.floor(Number($('aduAmt').value)||0);
    if(!/^\d{1,15}$/.test(uid)){toast('সঠিক UID দিন (যেমন 00001)');return}
    if(amt<=0){toast('সঠিক amount দিন');return}
    topupByUid(uid,amt)
    .then(function(j){toast('৳'+amt+' topup to '+j.username+' (UID '+j.uid+')');$('aduAmt').value='';return refresh()})
    .catch(function(e){toast(errText(e))});
  });
  capture($('loginForm'),'submit',function(){
    clearLocal();
    var bn=(document.documentElement.lang||'').indexOf('bn')===0||localStorage.getItem('ng_lang')==='bn';
    var btn=document.querySelector('#loginForm button[type=submit],#loginForm button');
    if(btn){btn.disabled=true;btn.dataset.old=btn.textContent;btn.textContent=bn?'লগইন হচ্ছে…':'Logging in…';}
    $('loginErr').textContent='';
    function pop(msg){var old=$('ngLoginPopup');if(old)old.remove();var d=document.createElement('div');d.id='ngLoginPopup';
      d.style.cssText='position:fixed;inset:0;z-index:99999;display:flex;align-items:center;justify-content:center;background:rgba(0,0,0,.62);padding:20px';
      d.innerHTML='<div style="background:#071633;color:#fff;border:1px solid #ef4444;border-radius:18px;padding:24px;max-width:340px;width:100%;text-align:center"><div style="font-size:42px">✕</div><h3 style="margin:8px 0">'+(bn?'লগইন হয়নি':'Login failed')+'</h3><p>'+msg+'</p><button id="ngLoginOk" style="margin-top:12px;background:#f5c542;border:0;border-radius:10px;padding:11px 28px;font-weight:800;cursor:pointer">OK</button></div>';
      document.body.appendChild(d);d.querySelector('#ngLoginOk').onclick=function(){d.remove()};d.onclick=function(e){if(e.target===d)d.remove()};}
    api('login',{username:$('loginUser').value.trim(),password:$('loginPass').value,role:'admin'})
    .then(function(j){
      if(!j.user||j.user.role!=='admin')throw new Error('wrong_panel');
      NG.user=j.user;$('loginView').classList.add('hidden');$('appView').classList.remove('hidden');
      return refresh().catch(function(e){toast(errText(e))});})
    .catch(function(e){var m=errText(e);$('loginErr').textContent=m;pop(m);})
    .then(function(){if(btn){btn.disabled=false;btn.textContent=btn.dataset.old||(bn?'লগইন':'Login');}});
  });
  capture($('logoutBtn'),'click',function(){api('logout',{}).catch(function(){});NG.user=null;clearLocal();
    $('appView').classList.add('hidden');$('loginView').classList.remove('hidden')});
  capture($('createAgentForm'),'submit',function(){
    var user=$('naUser').value.trim().toLowerCase().replace(/\s+/g,'_'), pass=$('naPass').value,
        bal=Math.max(0,parseInt($('naBal').value,10)||0);
    var roleEl=$('naRole'),parEl=$('naParent');
    api('admin_create_agent',{username:user,password:pass,role:roleEl?roleEl.value:'agent',parent_id:parEl&&parEl.value?parseInt(parEl.value,10):undefined}).then(function(j){
      window.__ngPromo=j.promo_code;
      if(bal>0)return api('admin_deposit_agent',{agent_id:j.agent_id,amount:bal});
    }).then(function(){toast((roleEl&&roleEl.value==='master'?'Master Agent ':'Agent ')+user+' created. Promo: '+(window.__ngPromo||''));return refresh()})
    .catch(function(e){toast(errText(e))});
  });
  capture($('depositForm'),'submit',function(){
    var a=agentByUsername($('depAgent').value), amt=parseInt($('depAmt').value,10);
    if(!a||!amt){toast('Enter a valid amount.');return}
    if($('depType').value!=='deposit'){toast('Deduct is local-only — backend has no deduct endpoint.');return}
    api('admin_deposit_agent',{agent_id:a.ngId,amount:amt}).then(function(){toast('Deposited to '+a.username);return refresh()})
    .catch(function(e){toast(errText(e))});
  });
  document.addEventListener('click',function(e){
    var ap=e.target.closest&&e.target.closest('[data-approve]'), rj=e.target.closest&&e.target.closest('[data-reject]');
    if(!ap&&!rj)return;
    e.preventDefault();e.stopImmediatePropagation();
    var id=(ap||rj).dataset.approve||(ap||rj).dataset.reject;
    api('admin_decide',{request_id:parseInt(id,10),approve:!!ap}).then(function(){toast(ap?'Approved.':'Rejected.');return refresh()})
    .catch(function(err){toast(errText(err))});
  },true);
  capture($('mjSave'),'click',function(){
    var payload={mail_from_email:$('mjFromEmail')?$('mjFromEmail').value.trim():'newjili@mailfence.com',
                 mail_from_name:$('mjFromName')?$('mjFromName').value.trim():'Jili Support'};
    if($('mjApiKey')&&$('mjApiKey').value.trim())payload.mailjet_api_key=$('mjApiKey').value.trim();
    if($('mjSecretKey')&&$('mjSecretKey').value.trim())payload.mailjet_secret_key=$('mjSecretKey').value.trim();
    api('admin_settings',payload).then(function(){toast('Email (Mailjet) settings saved.');return refresh()})
    .catch(function(e){toast(errText(e))});
  });
  capture($('edgeSave'),'click',function(){
    var btn=$('edgeSave'),raw=$('edgeInput').value,v=Number(raw),bn=(document.documentElement.lang||'').indexOf('bn')===0||localStorage.getItem('ng_lang')==='bn';
    function pop(ok,msg){var old=$('ngEdgePopup');if(old)old.remove();var d=document.createElement('div');d.id='ngEdgePopup';
      d.style.cssText='position:fixed;inset:0;z-index:99999;display:flex;align-items:center;justify-content:center;background:rgba(0,0,0,.62);padding:20px';
      d.innerHTML='<div style="background:#071633;color:#fff;border:1px solid '+(ok?'#22c55e':'#ef4444')+';border-radius:18px;padding:24px;max-width:340px;width:100%;text-align:center;box-shadow:0 20px 60px rgba(0,0,0,.6)"><div style="font-size:42px">'+(ok?'✓':'✕')+'</div><h3 style="margin:8px 0">'+msg+'</h3><button id="ngEdgeOk" style="margin-top:12px;background:#f5c542;border:0;border-radius:10px;padding:11px 28px;font-weight:800;cursor:pointer">OK</button></div>';
      document.body.appendChild(d);d.querySelector('#ngEdgeOk').onclick=function(){d.remove()};d.onclick=function(e){if(e.target===d)d.remove()};}
    if(raw===''||!isFinite(v)||v<0||v>90){pop(false,bn?'লাভের পার্সেন্টেজ ০–৯০ এর মধ্যে দিন':'Enter profit percentage between 0 and 90');return}
    btn.disabled=true;btn.textContent=bn?'সেভ হচ্ছে…':'Saving…';
    api('admin_settings',{house_edge:v}).then(function(j){
      var saved=j&&j.settings?Number(j.settings.house_edge):NaN;
      if(!isFinite(saved)||saved!==v||j.settings.house_edge_verified!==true)throw new Error('save_not_confirmed');
      db.edge=saved;window.__edgeDirty=false;render();
      pop(true,bn?'সার্ভারে সেভ হয়েছে — লাভ '+saved+'% · পরের রাউন্ড থেকে লাইভ':'Saved on server — profit '+saved+'% · live from next round');loadLive();
      return refresh();
    }).catch(function(e){pop(false,(bn?'সেভ হয়নি: ':'Save failed: ')+errText(e))})
    .then(function(){btn.disabled=false;btn.textContent=bn?'সেভ':'Save'});
  });
  capture($('turnoverSave'),'click',function(){
    var bn=(document.documentElement.lang||'').indexOf('bn')===0||localStorage.getItem('ng_lang')==='bn';
    var raw=$('turnoverRatio').value,v=Number(raw),btn=$('turnoverSave');
    if(raw===''||!isFinite(v)||v<0||v>10){toast(bn?'টার্নওভার রেশিও ০–১০ এর মধ্যে দিন':'Enter turnover ratio between 0 and 10');return}
    btn.disabled=true;
    api('admin_settings',{turnover_ratio:v}).then(function(j){
      if(!j.settings||Number(j.settings.turnover_ratio)!==v||j.settings.turnover_ratio_verified!==true)throw new Error('save_not_confirmed');
      toast(bn?'✅ সার্ভারে সেভ হয়েছে — টার্নওভার '+v+'×':'✅ Saved on server — turnover '+v+'×');loadBalances();return refresh();
    }).catch(function(e){toast((bn?'সেভ হয়নি: ':'Save failed: ')+errText(e))})
    .then(function(){btn.disabled=false});
  });
  capture($('minBetSave'),'click',function(){
    var bn=(document.documentElement.lang||'').indexOf('bn')===0||localStorage.getItem('ng_lang')==='bn';
    var raw=$('minBet').value,v=Number(raw),btn=$('minBetSave');
    if(raw===''||!isFinite(v)||v<0.5||v>20000){toast(bn?'সর্বনিম্ন বাজি ০.৫–২০,০০০ এর মধ্যে দিন':'Enter minimum bet between 0.5 and 20000');return}
    btn.disabled=true;
    api('admin_settings',{min_bet:v}).then(function(j){
      if(!j.settings||Number(j.settings.min_bet)!==Math.round(v*100)/100||j.settings.min_bet_verified!==true)throw new Error('save_not_confirmed');
      toast(bn?'✅ সার্ভারে সেভ হয়েছে — সর্বনিম্ন বাজি ৳'+j.settings.min_bet+' · সব গেমে লাইভ':'✅ Saved on server — minimum bet ৳'+j.settings.min_bet+' · live in all games');return refresh();
    }).catch(function(e){toast((bn?'সেভ হয়নি: ':'Save failed: ')+errText(e))})
    .then(function(){btn.disabled=false});
  });
  function escL(x){return String(x==null?'':x).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
  function loadLive(){if(!NG.user||document.hidden)return;api('admin_live_activity').then(function(j){
    var bn=(document.documentElement.lang||'').indexOf('bn')===0||localStorage.getItem('ng_lang')==='bn';
    var m=$('liveMeta');if(m)m.textContent=(bn?'লাইভ: ':'Live: ')+j.active_players+(bn?' জন খেলছে · ':' playing · ')+j.active_count+(bn?' ওপেন বেট · লাভ ':' open bets · profit ')+j.house_edge+'% · '+(bn?'অনলাইন সেশন ':'online sessions ')+j.online_sessions;
    var el=$('liveActivity');if(!el)return;
    el.innerHTML='<table style="width:100%;font-size:13px"><thead><tr><th>'+(bn?'সময়':'Time')+'</th><th>'+(bn?'ইউজার':'User')+'</th><th>'+(bn?'গেম':'Game')+'</th><th>'+(bn?'বেট':'Bet')+'</th><th>'+(bn?'ফলাফল':'Result')+'</th><th>'+(bn?'ব্যালেন্স':'Balance')+'</th></tr></thead><tbody>'+
    (j.recent||[]).slice(0,30).map(function(b){var t=new Date(b.time).toLocaleTimeString();var res=b.status==='open'?'🟢 '+(bn?'খেলছে':'Playing'):b.result==='win'?'✅ '+(b.multiplier||0)+'× +৳'+b.net:b.result==='loss'?'❌ -৳'+b.stake:'➖ ৳'+b.payout;
      return '<tr><td>'+t+'</td><td>'+escL(b.username)+' ('+escL(b.uid||'')+')</td><td>'+roleLabel(b.role)+'</td><td>'+escL(b.game)+'</td><td>৳'+b.stake+'</td><td>'+res+'</td><td>৳'+Number(b.balance).toFixed(2)+'</td></tr>'}).join('')+'</tbody></table>';
  }).catch(function(){});}
  loadLive();setInterval(loadLive,2000);
  var ubQ='';
  function loadBalances(){if(!NG.user||document.hidden)return;api('admin_user_balances'+(ubQ?'&q='+encodeURIComponent(ubQ):'')).then(function(j){
    var bn=(document.documentElement.lang||'').indexOf('bn')===0||localStorage.getItem('ng_lang')==='bn';
    var t=$('ubTitle');if(t)t.textContent=bn?'💰 ইউজার ব্যালেন্স':'💰 User Balances';
    var si=$('ubSearch');if(si)si.placeholder=bn?'ইউজারনেম / UID খুঁজুন':'Search username / UID';
    var s=j.summary||{},m=$('ubMeta');
    if(m)m.textContent=(bn?'মোট ':'Total ')+s.count+(bn?' অ্যাকাউন্ট · ব্যালেন্স ৳':' accounts · balance ৳')+Number(s.total_balance||0).toFixed(2)+(bn?' · ইউজার ৳':' · users ৳')+Number(s.user_balance||0).toFixed(2)+(bn?' · এজেন্ট ৳':' · agents ৳')+Number(s.agent_balance||0).toFixed(2)+(bn?' · মাস্টার এজেন্ট ৳':' · master agents ৳')+Number(s.master_balance||0).toFixed(2)+(bn?' · কমিশন ৳':' · commission ৳')+Number(s.total_commission||0).toFixed(2);
    var el=$('userBalances');if(!el)return;
    var role=function(r){return bn?(r==='master'?'মাস্টার এজেন্ট':r==='agent'?'এজেন্ট':'ইউজার'):(r==='master'?'Master Agent':r==='agent'?'Agent':'User')};
    el.innerHTML='<table style="width:100%;min-width:760px;font-size:13px"><thead><tr><th>UID</th><th>'+(bn?'ইউজারনেম':'Username')+'</th><th>'+(bn?'রোল':'Role')+'</th><th>'+(bn?'ব্যালেন্স':'Balance')+'</th><th>'+(bn?'কমিশন':'Commission')+'</th><th>'+(bn?'ডিপোজিট':'Deposit')+'</th><th>'+(bn?'উইথড্র':'Withdraw')+'</th><th>'+(bn?'বেট/জয়':'Bet/Win')+'</th><th>'+(bn?'টার্নওভার':'Turnover')+'</th><th>'+(bn?'অবস্থা':'Status')+'</th><th>'+(bn?'শেষ সক্রিয়':'Last active')+'</th></tr></thead><tbody>'+
    (j.users||[]).map(function(u){return '<tr><td>'+escL(u.uid||'—')+'</td><td><b>'+escL(u.username)+'</b>'+(u.parent?'<br><small>'+(bn?'উপরে: ':'Under: ')+escL(u.parent)+'</small>':'')+'<br>'+statusBtns(u.id,u.username,u.status)+'</td><td><b>'+role(u.role)+'</b></td><td><b>৳'+Number(u.balance).toFixed(2)+'</b></td><td>৳'+Number(u.commission_balance).toFixed(2)+'</td><td>৳'+Number(u.total_deposit).toFixed(2)+'</td><td>৳'+Number(u.total_withdraw).toFixed(2)+'</td><td>৳'+Number(u.total_bet).toFixed(2)+' / ৳'+Number(u.total_win).toFixed(2)+'</td><td>'+(u.turnover?('৳'+Number(u.turnover.completed).toFixed(2)+' / ৳'+Number(u.turnover.required).toFixed(2)+' ('+Number(u.turnover.percent||0).toFixed(0)+'%)'+(u.turnover.can_withdraw?' ✅':' ⏳ '+(bn?'বাকি ৳':'left ৳')+Number(u.turnover.remaining).toFixed(2))):'—')+'</td><td>'+(u.status==='suspended'?'⏸ '+(bn?'স্থগিত':'Suspended'):u.status==='blocked'?'⛔ '+(bn?'ব্লক':'Blocked'):'✅ '+(bn?'সক্রিয়':'Active'))+(u.status_reason?'<br><small>'+escL(u.status_reason)+'</small>':'')+(u.status_until?'<br><small>'+new Date(u.status_until).toLocaleString()+'</small>':'')+'</td><td>'+statusBtns(u.id,u.username,u.status)+'</td><td>'+(u.last_active?new Date(u.last_active).toLocaleString():'—')+'</td></tr>'}).join('')+'</tbody></table>'+((j.users||[]).length?'':'<p>'+(bn?'কেউ পাওয়া যায়নি':'No accounts found')+'</p>');
  }).catch(function(){});}
  document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-ub-status]');if(!b)return;
    var sp=statusPrompt(b.dataset.ubName,b.dataset.ubCur);if(!sp)return;
    api('admin_block',Object.assign({user_id:parseInt(b.dataset.ubStatus,10)},sp)).then(function(j){toast(b.dataset.ubName+' is now '+j.account_status+'.');loadBalances();return refresh()}).catch(function(err){toast(errText(err))});});
  document.addEventListener('input',function(e){if(e.target&&e.target.id==='ubSearch'){ubQ=e.target.value.trim();loadBalances();}});

  document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-ng-status]');if(!b)return;
    e.preventDefault();e.stopImmediatePropagation();
    var sp=statusPrompt(b.dataset.ngName,b.dataset.ngCur,b.dataset.ngStatus);if(!sp)return;
    api('admin_block',Object.assign({user_id:parseInt(b.dataset.ngId,10)},sp)).then(function(j){toast(b.dataset.ngName+' is now '+j.account_status+'.');loadBalances();loadLive();return refresh()}).catch(function(err){toast(errText(err))});},true);
  loadBalances();setInterval(loadBalances,5000);

  var lastSyncA='',syncBusyA=false;
  setInterval(function(){if(!NG.user||document.hidden||syncBusyA)return;syncBusyA=true;
    api('sync').then(function(j){var changed=lastSyncA&&j.sync!==lastSyncA;lastSyncA=j.sync;if(changed)return refresh();})
    .catch(function(){}).then(function(){syncBusyA=false});},2500);
  api('me').then(function(j){if(j.user.role==='admin'){NG.user=j.user;$('loginView').classList.add('hidden');$('appView').classList.remove('hidden');refresh()}}).catch(function(){});
}

/* ---------------- AGENT ---------------- */
if(ROLE==='agent'){
  function refresh(){
    return Promise.all([api('me'),api('agent_users'),api('agent_requests'),api('my_ledger'),api('agent_hierarchy')]).then(function(r){
      var st=window.NGAgent.state();
      st.agentBalance=r[0].user.balance; st.commissionWallet=r[0].user.commission_balance; st.commissionTotal=r[0].user.commission_balance;
      st.users=r[1].users.map(function(u){return{id:String(u.id),ngId:u.id,uid:u.uid?window.NGID(u.uid):'—',uidNum:u.uid||null,name:u.username,username:u.username,role:'user',agent:u.agent||'',passwordSet:true,balance:parseFloat(u.balance),status:u.account_status||(u.is_blocked?'blocked':'active'),statusReason:u.status_reason||'',statusUntil:u.status_until||null,joined:Date.parse(u.created_at)||Date.now()}});
      NG.user=r[0].user; st.team=r[4].team||[];
      st.requests=r[2].requests.map(function(x){return{id:String(x.id),ngId:x.id,userId:String(x.user_id),username:x.username||'',uid:x.user_uid?window.NGID(x.user_uid):'—',type:x.type,amount:parseFloat(x.amount),method:payoutSummary(x),status:x.status,time:Date.parse(x.created_at)||Date.now()}});
      st.ledger=r[3].ledger.map(function(l){return{id:String(l.id),type:l.kind,title:l.kind+(l.counterparty?' ↔ '+l.counterparty:'')+(l.ref?' — '+l.ref:'')+' • Bal ৳'+parseFloat(l.balance_after).toFixed(2)+(l.wallet==='commission'?' (commission)':''),amount:parseFloat(l.delta),time:Date.parse(l.created_at)||Date.now()}});
      window.NGAgent.save(); window.NGAgent.renderAll(); renderTeam();
    });
  }
  function esc2(x){return String(x==null?'':x).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
  function renderTeam(){
    var u=NG.user||{},st=window.NGAgent.state(),rates=u.rates||{deposit:5,withdraw:5};
    var set=function(id,v){var e=$(id);if(e)e.textContent=v};
    set('myPromoCode',u.promo_code||'—');set('myRoleLabel',roleLabel(u.role));
    set('heroRate','Deposit '+rates.deposit+'% · Withdraw '+rates.withdraw+'%');
    set('rateDep',rates.deposit+'%');set('rateWd',rates.withdraw+'%');
    set('commRateCap','Deposit '+rates.deposit+'% / Withdraw '+rates.withdraw+'%');
    var chip=document.querySelector('.agent-chip .who');if(chip)chip.textContent=u.username||'agent';
    var chipR=document.querySelector('.agent-chip .role');if(chipR)chipR.textContent=(roleLabel(u.role))+' · UID '+(u.uid||'—')+' · Promo '+(u.promo_code||'—');
    var ca=$('createAgentForm');if(ca)ca.style.display=u.role==='master'?'':'none';
    var da=$('depositAgentForm');if(da)da.style.display=u.role==='master'?'':'none';
    var sel=$('depSubAgent');if(sel)sel.innerHTML=(st.team||[]).filter(function(t){return t.role==='agent'&&t.parent_id===u.id}).map(function(t){return '<option value="'+t.id+'">'+esc2(t.username)+' — ৳'+t.balance+'</option>'}).join('')||'<option value="">No sub-agent</option>';
    var list=$('teamList');if(!list)return;
    list.innerHTML=(st.team&&st.team.length)?st.team.map(function(t){
      return '<div class="user-row" style="margin-left:'+((t.depth-1)*18)+'px"><div class="avatar">'+(t.role==='master'?'👑':t.role==='agent'?'🤝':'👤')+'</div>'+
      '<div class="row-main"><div class="row-title">'+esc2(t.username)+' <span class="pill pill-method">'+roleLabel(t.role)+'</span></div>'+
      '<div class="row-sub">UID '+(t.uid?window.NGID(t.uid):'—')+' · Under: '+esc2(t.parent||u.username||'—')+' · Balance ৳'+t.balance+(t.promo_code?' · Promo '+esc2(t.promo_code):'')+'</div></div></div>'}).join('')
      :'<div class="empty">No team yet. Create users'+(u.role==='master'?' or agents':'')+' to build your hierarchy.</div>';
  }
  NG.refresh=refresh;
  function clearLocal(){try{var st=window.NGAgent.state();st.agentBalance=0;st.commissionWallet=0;st.commissionTotal=0;st.users=[];st.requests=[];st.ledger=[];st.commission=[];try{localStorage.removeItem('newJiliAgentBeta1_v2')}catch(e){}window.NGAgent.renderAll();}catch(e){}}
  clearLocal();
  capture($('resetBtn'),'click',function(){clearLocal();toast('Local data cleared — reloading real data.');if(NG.user)refresh().catch(function(e){toast(errText(e),true)});});
  document.addEventListener('click',function(e){
    var tg=e.target.closest&&e.target.closest('[data-toggle-user]');
    var del=e.target.closest&&e.target.closest('[data-delete-user]');
    if(!tg&&!del)return;
    e.preventDefault();e.stopImmediatePropagation();
    var id=(del||tg).dataset.deleteUser||(del||tg).dataset.toggleUser;
    var u=window.NGAgent.state().users.filter(function(x){return String(x.id)===String(id)})[0];
    if(!u||!u.ngId){toast('Real user পাওয়া যায়নি — refresh করুন',true);return}
    if(del){
      if(!confirm('Remove '+u.username+' permanently? Balance, requests and ledger will be deleted.'))return;
      api('agent_delete_user',{user_id:u.ngId}).then(function(){toast(u.username+' removed.');return refresh()}).catch(function(err){toast(errText(err),true)});
    }else{
      var sp=statusPrompt(u.username,u.status);if(!sp)return;
      api('agent_block',Object.assign({user_id:u.ngId},sp)).then(function(j){toast(u.username+' is now '+j.account_status+'.');return refresh()}).catch(function(err){toast(errText(err),true)});
    }
  },true);
  capture($('loginForm'),'submit',function(){
    clearLocal();
    api('login',{username:$('loginUser').value.trim(),password:$('loginPass').value,role:'agent'})
    .then(function(j){NG.user=j.user;$('loginError').classList.remove('show');$('loginPass').value='';
      $('loginView').classList.add('hidden');$('appView').classList.remove('hidden');
      window.NGAgent.goto('dashboard');return refresh()})
    .catch(function(e){var le=$('loginError');le.textContent='✖ '+errText(e);le.classList.add('show')});
  });
  capture($('logoutBtn'),'click',function(){api('logout',{}).catch(function(){});NG.user=null;clearLocal();
    $('appView').classList.add('hidden');$('loginView').classList.remove('hidden')});
  capture($('createUserForm'),'submit',function(){
    var username=$('newUsername').value.trim().toLowerCase().replace(/\s+/g,''),
        password=$('newPassword').value.trim(), first=Math.max(0,Math.floor(Number($('newDeposit').value)||0));
    api('agent_create_user',{username:username,password:password}).then(function(j){
      if(first>0)return api('topup_by_uid',{uid:j.uid,amount:first,idem:'tp'+Date.now().toString(36)+Math.random().toString(36).slice(2,10)});
    }).then(function(){toast('User '+username+' created.');return refresh()})
    .catch(function(e){toast(errText(e),true)});
  });
  capture($('depositForm'),'submit',function(){
    var amt=Math.floor(Number($('depositAmount').value)||0);
    var uid=String($('depositUserId').value||'').trim();
    if(!/^\d{1,15}$/.test(uid)){toast('সঠিক UID দিন (যেমন 00001)',true);return}
    if(amt<=0){toast('সঠিক amount দিন',true);return}
    topupByUid(uid,amt)
    .then(function(j){window.NGAgent.closeDeposit();toast('৳'+amt+' topup to '+j.username+' (UID '+j.uid+')');return refresh()})
    .catch(function(e){toast(errText(e),true)});
  });
  capture($('createAgentForm'),'submit',function(){
    var username=$('newAgentUsername').value.trim().toLowerCase().replace(/\s+/g,''),password=$('newAgentPassword').value.trim(),
        first=Math.max(0,Math.floor(Number($('newAgentDeposit').value)||0));
    api('agent_create_agent',{username:username,password:password}).then(function(j){
      window.__ngPromo=j.promo_code;
      if(first>0)return api('agent_deposit_agent',{agent_id:j.agent_id,amount:first});
    }).then(function(){toast('Agent '+username+' created. Promo: '+(window.__ngPromo||''));return refresh()})
    .catch(function(e){toast(errText(e),true)});
  });
  capture($('depositAgentForm'),'submit',function(){
    var amt=Math.floor(Number($('depSubAmt').value)||0),aid=parseInt($('depSubAgent').value,10);
    if(!aid||amt<=0){toast('Sub-agent ও amount বেছে নিন',true);return}
    api('agent_deposit_agent',{agent_id:aid,amount:amt}).then(function(){toast('Deposit sent to agent.');return refresh()})
    .catch(function(e){toast(errText(e),true)});
  });
  document.addEventListener('click',function(e){
    var ap=e.target.closest&&e.target.closest('[data-approve]'), rj=e.target.closest&&e.target.closest('[data-reject]');
    if(!ap&&!rj)return;
    e.preventDefault();e.stopImmediatePropagation();
    api('agent_decide',{request_id:parseInt((ap||rj).dataset.approve||(ap||rj).dataset.reject,10),approve:!!ap})
    .then(function(j){toast(ap?('Approved. Commission +৳'+(j.commission||0)):'Rejected.');return refresh()})
    .catch(function(err){toast(errText(err),true)});
  },true);
  var lastSyncG='',syncBusyG=false;
  setInterval(function(){if(!NG.user||document.hidden||syncBusyG)return;syncBusyG=true;
    api('sync').then(function(j){var changed=lastSyncG&&j.sync!==lastSyncG;lastSyncG=j.sync;if(changed)return refresh();})
    .catch(function(){}).then(function(){syncBusyG=false});},2500);
  api('me').then(function(j){if(j.user.role==='agent'||j.user.role==='master'){NG.user=j.user;$('loginView').classList.add('hidden');$('appView').classList.remove('hidden');refresh()}}).catch(function(){});
}
})();
setInterval(function(){document.querySelectorAll('.back-btn').forEach(function(b){b.textContent='←'});if(window.NG&&NG.user){document.body.classList.remove('pf-locked');var l=document.getElementById('pfLogin');if(l)l.classList.add('hidden')}},500);
document.addEventListener('click',function(e){if(e.target.closest('.game-card'))setTimeout(function(){window.scrollTo(0,0)},100)},true);


/* Server balance is the truth: force local display to match it. */
window.__ngForceBalance=function(serverBal){
  if(window.PX&&isFinite(serverBal)){
    var delta=Math.round((serverBal-window.PX.getBalance())*100)/100;
    if(delta!==0)window.PX.rawAdjust(delta);
  }
  if(window.S&&window.PF&&window.NG&&NG.user){
    var a=window.S.accounts.filter(function(x){return x.ngId===NG.user.id})[0];
    if(a){a.balance=serverBal;window.PF.save();}
  }
};
/* Server balance settle: every finished bet -> game_result (stake out, payout in).
   Queued sequentially so rapid spins cannot race the server balance. */
;(function(){
  var q=Promise.resolve();
  window.__ngSettle=function(stake,payout,game){
    if(!(window.NG&&NG.user&&NG.role==='user'))return;
    q=q.then(function(){
      return window.jiliApi('game_result',{stake:stake,payout:payout,game:game||''}).then(function(j){
        if(j.user){NG.user=j.user;window.__ngForceBalance(parseFloat(j.user.balance));}
      }).catch(function(){
        return window.jiliApi('me').then(function(j){
          if(j.user){NG.user=j.user;window.__ngForceBalance(parseFloat(j.user.balance));}
        }).catch(function(){});
      });
    });
  };
})();

/* Always-visible balance chip inside a game (header balance hides on mobile). */
;(function(){
  if(window.NG_ROLE&&window.NG_ROLE!=='user')return;
  var chip=document.createElement('div');
  chip.style.cssText='position:fixed;right:8px;top:10px;z-index:10001;padding:3px 9px;line-height:20px;border-radius:20px;background:rgba(10,14,30,.92);color:#ffd54f;border:1px solid #ffd54f;font-weight:800;font-size:13px;display:none';
  document.body.appendChild(chip);
  setInterval(function(){document.querySelectorAll('.back-btn').forEach(function(b){b.textContent='←'});
    var act=document.querySelector('.view.active');
    var inGame=act&&act.id!=='view-lobby';
    if(inGame&&window.PX){chip.style.display='none';chip.textContent='🪙 ৳'+PX.getBalance().toLocaleString('en-IN',{minimumFractionDigits:2,maximumFractionDigits:2});}
    else chip.style.display='none';
  },400);
})();

/* Game isolation: exactly one view visible; in a game, lobby extras hidden. */
;(function(){
  if(window.NG_ROLE&&window.NG_ROLE!=='user')return;
  setInterval(function(){document.querySelectorAll('.back-btn').forEach(function(b){b.textContent='←'});
    var act=[].slice.call(document.querySelectorAll('.view.active'));
    if(act.length>1){var keep=act.filter(function(v){return v.id!=='view-lobby'})[0]||act[0];
      act.forEach(function(v){if(v!==keep)v.classList.remove('active')});act=[keep];}
    var inGame=act.length&&act[0].id!=='view-lobby';
    document.body.classList.toggle('in-game',!!inGame);
    document.querySelectorAll('.view').forEach(function(v){
      v.style.display=(act.length&&v===act[0])?'block':'none';});
  },300);
})();

/* Admin house-edge % -> game page. Server is the only source:
   __ngHouseEdge is ALWAYS set from public_settings (edgeRange element is
   an optional display mirror — its absence must never block the edge).
   Poll 2s, exponential backoff on failure (2/4/8/16/30s), immediate
   refresh on tab-visible/online, stale dot if no success for >10s
   (no % shown to the user). Applies from the next bet/round: in-flight
   rounds keep their bet-time snapshot (asset4 __edgeStack / pf.edge). */
;(function(){
  if(window.NG_ROLE&&window.NG_ROLE!=='user')return;
  var delay=2000,timer=null,busy=false,lastOk=0;
  var dot=document.createElement('div');dot.id='ngEdgeStale';dot.textContent='●';
  dot.setAttribute('aria-label','Connection stale');
  dot.style.cssText='position:fixed;left:8px;bottom:calc(64px + env(safe-area-inset-bottom));z-index:10002;color:#f59e0b;font-size:12px;display:none;pointer-events:none;text-shadow:0 1px 3px #000';
  function mount(){if(document.body&&!dot.parentNode)document.body.appendChild(dot);}
  function markStale(){var stale=!lastOk||Date.now()-lastOk>10000;window.__ngEdgeStale=stale;
    if(document.body)document.body.classList.toggle('ng-edge-stale',stale);mount();dot.style.display=stale?'block':'none';}
  function schedule(){clearTimeout(timer);timer=setTimeout(applyEdge,delay);}
  function applyEdge(){
    if(busy)return;busy=true;
    window.jiliApi('public_settings').then(function(j){
      var hv=j&&j.house_edge!=null?parseFloat(j.house_edge):NaN;
      if(!isFinite(hv))throw new Error('bad_house_edge');
      var nv=Math.min(90,Math.max(0,hv)),changed=window.__ngHouseEdge!==nv/100;
      window.__ngHouseEdge=nv/100;window.__ngEdgeUpdatedAt=Date.now();
      if(j.house_edge_updated_at)window.__ngEdgeServerUpdatedAt=j.house_edge_updated_at;
      var e=document.getElementById('edgeRange');
      if(e){e.max=90;if(parseFloat(e.value)!==nv){e.value=nv;e.dispatchEvent(new Event('input',{bubbles:true}));}}
      if(changed)try{document.dispatchEvent(new CustomEvent('ng-house-edge',{detail:{house_edge:nv}}));}catch(_){}
      lastOk=Date.now();delay=2000;
    }).catch(function(){delay=Math.min(30000,delay*2);})
    .then(function(){busy=false;markStale();schedule();});
  }
  window.__ngRefreshEdge=function(){delay=2000;applyEdge();};
  document.addEventListener('visibilitychange',function(){if(!document.hidden)window.__ngRefreshEdge();});
  window.addEventListener('online',function(){window.__ngRefreshEdge();});
  setInterval(markStale,5000);
  applyEdge();
})();

/* In-game Back button -> lobby (never exits the app). */
;(function(){
  if(window.NG_ROLE&&window.NG_ROLE!=='user')return;
  var b=document.createElement('button');b.textContent='←';b.className='ng-back-inline';b.setAttribute('aria-label','Back');
  b.onclick=function(){if(window.showView)window.showView('lobby');window.scrollTo(0,0)};
  setInterval(function(){document.querySelectorAll('.back-btn').forEach(function(x){x.textContent='←'});var act=document.querySelector('.view.active');
    var head=act&&act.id!=='view-lobby'?act.querySelector('.game-head'):null;
    if(head){if(b.parentNode!==head)head.insertBefore(b,head.firstChild);b.style.display='block';}
    else if(b.parentNode)b.parentNode.removeChild(b);},300);
})();

/* ---- Safe remote config (banner/notice/maintenance/features/app-update). No code injection.
   Per-app update: remote.apps[games|agent|admin|pay] = {min_version, latest_version,
   changelog_en, changelog_bn, force, download_url}. Legacy min_app_version /
   force_update_url are honoured ONLY when the backend sends no per-app config. ---- */
(function(){
"use strict";
var ROLE=window.NG_ROLE||"user";
var api=window.jiliApi;
var APP_KEY=window.NG_APP_KEY||(ROLE==="user"?"games":ROLE);
var RC=null;
/*NG-UPDATE-LOGIC-START*/
function verParts(v){if(v==null)return null;var s=String(v).trim();if(!/^[0-9]+(\.[0-9]+){0,3}$/.test(s))return null;
  var p=s.split(".").map(Number);while(p.length<4)p.push(0);return p}
function verCmp(a,b){var x=verParts(a),y=verParts(b);if(!x||!y)return 0;
  for(var i=0;i<4;i++){if(x[i]!==y[i])return x[i]<y[i]?-1:1}return 0}
/* decide(current, cfg) -> {state:'none'|'optional'|'force', target, url, changelog_en, changelog_bn}
   force: current < min_version, OR cfg.force and current < latest_version.
   optional: current < latest_version. No/invalid current (web browser) -> none. */
function decide(cur,cfg){
  var none={state:"none",target:"",url:"",changelog_en:"",changelog_bn:""};
  if(!verParts(cur)||!cfg||typeof cfg!=="object")return none;
  var min=verParts(cfg.min_version)?String(cfg.min_version).trim():"";
  var latest=verParts(cfg.latest_version)?String(cfg.latest_version).trim():"";
  var url=/^https:\/\/\S+$/.test(String(cfg.download_url||"").trim())?String(cfg.download_url).trim():"";
  var out={state:"none",target:latest||min,url:url,
    changelog_en:String(cfg.changelog_en||""),changelog_bn:String(cfg.changelog_bn||"")};
  if(min&&verCmp(cur,min)<0){out.state="force";return out}
  if(latest&&verCmp(cur,latest)<0){out.state=cfg.force?"force":"optional";return out}
  return none;
}
function cfgFor(remote,appKey){
  if(!remote)return null;
  if(remote.apps&&typeof remote.apps==="object")return remote.apps[appKey]||null;
  /* Old backend: legacy fields were global; keep old behaviour for this app. */
  if(remote.min_app_version)return{min_version:remote.min_app_version,latest_version:"",
    changelog_en:"",changelog_bn:"",force:true,download_url:remote.force_update_url||""};
  return null;
}
/*NG-UPDATE-LOGIC-END*/
window.NGUpdate={verCmp:verCmp,decide:decide,cfgFor:cfgFor,appKey:function(){return APP_KEY}};
function bn(){return (document.documentElement.lang||"").indexOf("bn")===0}
function pick(en,b){return bn()?(b||en||""):(en||b||"")}
function el(id,css){var e=document.getElementById(id);if(!e){e=document.createElement("div");e.id=id;e.style.cssText=css;document.body.appendChild(e)}return e}
function toast(m){if(window.PX&&PX.toast)PX.toast(m);else if(window.NGAgent&&NGAgent.toast)NGAgent.toast(m);else if(window.toast)window.toast(m);else console.log(m)}
function curVersion(){
  if(window.NG_APP_VERSION)return String(window.NG_APP_VERSION);
  try{if(window.NewJILIApp&&NewJILIApp.version)return String(NewJILIApp.version()||"")}catch(e){}
  return String(window.APP_VERSION||"");
}
function applyFlags(f){
  if(ROLE==="admin")return;
  /* Ads flag: only the ad box (broad [id*=ad] selector used to clear the
     fallback's display:none, covering real ads every remote sync). */
  document.body.classList.add("ng-ads-off"); /* ads removed */
  document.body.classList.remove("ng-ad-on");
  var _ad=document.getElementById("ngAdBox");if(_ad)_ad.remove();
  var targets={deposit:["uDepBtn"],withdraw:["uWdBtn"],registration:["pfTabCreate"]};
  Object.keys(targets).forEach(function(k){targets[k].forEach(function(id){var e=document.getElementById(id);if(!e)return;var on=f[k];
    if(k==="registration")e.style.display=on?"":"none";
    else{e.disabled=!on;e.style.opacity=on?"":"0.45";e.style.pointerEvents=on?"":"none";}})});
}
/* ---- Update prompt (optional = Later allowed; force = no dismiss) ---- */
var upd={key:"",state:"none",phase:"idle",pct:-1,msg:"",dismissedFor:""};
function snoozed(target){
  try{var v=JSON.parse(localStorage.getItem("ng_upd_snooze")||"null");
    return !!(v&&v.target===target&&Date.now()-v.at<86400000)}catch(e){return false}
}
function esc(s){return String(s||"").replace(/[&<>"']/g,function(c){
  return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}
function fmtMB(n){return n>0?(n/1048576).toFixed(1)+" MB":""}
function renderUpdate(){
  var box=el("rcUpdate","position:fixed;inset:0;z-index:9996;background:rgba(3,8,24,.72);color:#fff;display:none;align-items:center;justify-content:center;padding:20px");
  var d=decide(curVersion(),cfgFor(RC,APP_KEY));
  var key=d.state+"|"+d.target+"|"+d.url;
  if(d.state==="none"||(d.state==="optional"&&(upd.dismissedFor===d.target||snoozed(d.target)))){
    box.style.display="none";box.innerHTML="";upd.key="";upd.state="none";return;
  }
  if(upd.key===key&&upd.phase!=="idle"){box.style.display="flex";return} /* keep progress UI */
  if(upd.key!==key){upd.phase="idle";upd.pct=-1;upd.msg=""}
  upd.key=key;upd.state=d.state;
  var force=d.state==="force",cur=curVersion();
  var log=pick(d.changelog_en,d.changelog_bn);
  var h='<div style="background:#0b1e3f;border:1px solid rgba(245,197,66,.45);border-radius:20px;'
    +'max-width:420px;width:100%;padding:26px 22px;text-align:center;box-shadow:0 18px 50px rgba(0,0,0,.5)">';
  h+='<div style="font-size:44px;line-height:1">⬆️</div>';
  h+='<h2 style="margin:12px 0 6px;font-size:22px">'+esc(force
      ?(bn()?"আপডেট প্রয়োজন":"Update Required")
      :(bn()?"নতুন আপডেট আছে":"New Update Available"))+'</h2>';
  h+='<p style="opacity:.85;margin:0">'+esc(bn()
      ?("Version "+d.target+" এসেছে। আপনার version: "+cur)
      :("Version "+d.target+" is available. Your version: "+cur))+'</p>';
  if(log)h+='<div style="text-align:left;background:rgba(255,255,255,.06);border-radius:12px;'
    +'padding:12px 14px;margin-top:14px;font-size:14px;white-space:pre-wrap;max-height:180px;overflow:auto">'
    +'<b>'+esc(bn()?"নতুন যা আছে:":"What's new:")+'</b>\n'+esc(log)+'</div>';
  if(!d.url)h+='<p style="color:#fde68a;margin-top:14px">'+esc(bn()
      ?"Download link এখনো set হয়নি — Admin-এর সাথে যোগাযোগ করুন।"
      :"Download link is not set yet — please contact Admin.")+'</p>';
  h+='<div id="rcUpdBarWrap" style="display:none;margin-top:16px;text-align:left">'
    +'<div style="height:10px;border-radius:999px;background:rgba(255,255,255,.15);overflow:hidden">'
    +'<div id="rcUpdBar" style="height:100%;width:0%;background:#16a34a;transition:width .2s"></div></div>'
    +'<div id="rcUpdPct" style="font-size:13px;opacity:.85;margin-top:6px"></div></div>';
  h+='<div id="rcUpdMsg" style="font-size:14px;margin-top:12px;color:#fde68a"></div>';
  h+='<div style="display:flex;gap:10px;justify-content:center;margin-top:18px;flex-wrap:wrap">';
  if(d.url)h+='<button id="rcUpdNow" type="button" style="background:#16a34a;color:#fff;border:0;'
    +'padding:13px 30px;border-radius:999px;font-weight:800;font-size:16px;cursor:pointer">'
    +esc(bn()?"আপডেট করুন":"Update Now")+'</button>';
  if(!force)h+='<button id="rcUpdLater" type="button" style="background:transparent;color:#fff;'
    +'border:1px solid rgba(255,255,255,.4);padding:13px 26px;border-radius:999px;font-weight:700;'
    +'font-size:16px;cursor:pointer">'+esc(bn()?"পরে":"Later")+'</button>';
  h+='</div></div>';
  box.innerHTML=h;box.style.display="flex";
  var later=document.getElementById("rcUpdLater");
  if(later)later.onclick=function(){
    upd.dismissedFor=d.target;
    try{localStorage.setItem("ng_upd_snooze",JSON.stringify({target:d.target,at:Date.now()}))}catch(e){}
    box.style.display="none";box.innerHTML="";upd.key="";upd.state="none";upd.phase="idle";
  };
  var now=document.getElementById("rcUpdNow");
  if(now)now.onclick=function(){startDownload(d)};
}
function setProgress(pct,text){
  var wrap=document.getElementById("rcUpdBarWrap"),bar=document.getElementById("rcUpdBar"),
      label=document.getElementById("rcUpdPct"),msg=document.getElementById("rcUpdMsg");
  if(wrap)wrap.style.display="block";
  if(bar&&pct>=0)bar.style.width=Math.min(100,Math.max(0,pct))+"%";
  if(label)label.textContent=(pct>=0?Math.floor(pct)+"%":"")+(text?" · "+text:"");
  if(msg&&text&&pct<0)msg.textContent=text;
}
/* Native bridge callbacks (build_local.py / Pay): state =
   downloading|permission|installing|error ; detail = "done/total" bytes or message. */
window.NGUpdateProgress=function(pct,state,detail){
  var now=document.getElementById("rcUpdNow"),msg=document.getElementById("rcUpdMsg");
  if(state==="downloading"){upd.phase="downloading";
    var parts=String(detail||"").split("/"),done=+parts[0]||0,total=+parts[1]||0;
    setProgress(pct,fmtMB(done)+(total?" / "+fmtMB(total):""));return}
  if(state==="permission"){upd.phase="permission";setProgress(100,"");
    if(msg)msg.textContent=bn()
      ?"Install permission দিন, তারপর আবার Update চাপুন।"
      :"Allow install permission, then tap Update again.";
    if(now){now.disabled=false;now.textContent=bn()?"Install করুন":"Install"}return}
  if(state==="installing"){upd.phase="installing";setProgress(100,bn()?"Install হচ্ছে…":"Installing…");return}
  if(state==="error"){upd.phase="error";
    if(msg)msg.textContent=(bn()?"Download হয়নি: ":"Download failed: ")+String(detail||"");
    if(now){now.disabled=false;now.textContent=bn()?"আবার চেষ্টা করুন":"Retry"}return}
};
function startDownload(d){
  var now=document.getElementById("rcUpdNow"),msg=document.getElementById("rcUpdMsg");
  if(msg)msg.textContent="";
  /* Second tap after granting unknown-sources permission: install cached APK. */
  if(upd.phase==="permission"&&window.NewJILIApp&&NewJILIApp.installUpdate){
    try{NewJILIApp.installUpdate();return}catch(e){}
  }
  if(now)now.disabled=true;
  upd.phase="downloading";setProgress(0,bn()?"Download শুরু হচ্ছে…":"Starting download…");
  if(window.NewJILIApp&&NewJILIApp.downloadUpdate){
    try{NewJILIApp.downloadUpdate(d.url);return}
    catch(e){window.NGUpdateProgress(-1,"error",String(e&&e.message||e));return}
  }
  /* Web fallback: stream with progress, then save; CORS failure -> open link. */
  fetch(d.url).then(function(r){
    if(!r.ok)throw new Error("HTTP "+r.status);
    var total=+r.headers.get("content-length")||0,done=0,chunks=[];
    var reader=r.body&&r.body.getReader?r.body.getReader():null;
    if(!reader)return r.blob();
    function step(){return reader.read().then(function(x){
      if(x.done)return new Blob(chunks,{type:"application/vnd.android.package-archive"});
      chunks.push(x.value);done+=x.value.length;
      setProgress(total?done*100/total:-1,fmtMB(done)+(total?" / "+fmtMB(total):""));
      return step();})}
    return step();
  }).then(function(blob){
    setProgress(100,fmtMB(blob.size));
    var a=document.createElement("a");a.href=URL.createObjectURL(blob);
    a.download="New-JILI-"+APP_KEY+"-"+d.target+".apk";document.body.appendChild(a);a.click();a.remove();
    upd.phase="installing";
    var m=document.getElementById("rcUpdMsg");
    if(m)m.textContent=bn()?"Download শেষ — file খুলে Install করুন।":"Downloaded — open the file to install.";
    if(now)now.disabled=false;
  }).catch(function(){
    upd.phase="error";if(now)now.disabled=false;
    var m=document.getElementById("rcUpdMsg");
    if(m)m.innerHTML="";
    if(m){var a=document.createElement("a");a.href=d.url;a.target="_blank";a.rel="noopener";
      a.style.cssText="color:#f5c542;font-weight:800";
      a.textContent=bn()?"এখানে চাপ দিয়ে download করুন":"Tap here to download";m.appendChild(a)}
  });
}
function render(){
  if(!RC||!document.body)return;
  var banner=pick(RC.banner_en,RC.banner_bn),notice=pick(RC.notice_en,RC.notice_bn);
  var b=el("rcBanner","position:sticky;top:0;z-index:65;background:linear-gradient(90deg,#14532d,#b8860b);color:#fff;text-align:center;padding:8px 12px;font-weight:700;font-size:14px");
  b.textContent=banner;b.style.display=banner?"block":"none";
  if(banner&&document.body.firstChild!==b)document.body.insertBefore(b,document.body.firstChild);
  var n=el("rcNotice","position:sticky;top:0;z-index:64;background:#0b1e3f;color:#fde68a;text-align:center;padding:10px 14px;min-height:44px;font-size:13px;border-bottom:1px solid rgba(253,230,138,.35)");
  n.textContent=notice;n.style.display=notice?"block":"none";
  if(notice&&b.nextSibling!==n)document.body.insertBefore(n,banner?b.nextSibling:document.body.firstChild);
  var m=el("rcMaint","position:fixed;inset:0;z-index:9995;background:rgba(3,8,24,.96);color:#fff;display:none;align-items:center;justify-content:center;text-align:center;padding:24px");
  var showM=RC.maintenance&&ROLE!=="admin";
  m.innerHTML=showM?'<div><div style="font-size:44px">🛠️</div><h2 style="margin:10px 0">'+(bn()?"রক্ষণাবেক্ষণ চলছে":"Under Maintenance")+'</h2><p style="opacity:.85;max-width:420px"></p></div>':"";
  if(showM)m.querySelector("p").textContent=pick(RC.maintenance_msg_en,RC.maintenance_msg_bn)||(bn()?"কিছুক্ষণ পর আবার চেষ্টা করুন।":"Please try again shortly.");
  m.style.display=showM?"flex":"none";
  renderUpdate();
  applyFlags(RC.features||{ads:false,deposit:true,withdraw:true,registration:true});
}
function load(){if(!api)return Promise.resolve();
  return api("public_settings").then(function(j){RC=j.remote||null;window.NG_REMOTE=RC;render();}).catch(function(){})}
window.NG_remoteLoad=load;
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",load);else load();
setInterval(function(){if(!document.hidden)load()},30000);
new MutationObserver(function(){render()}).observe(document.documentElement,{attributes:true,attributeFilter:["lang"]});
/* Admin card wiring (per-app update fields: upd-<app>-min/latest/url/force/logEn/logBn) */
if(ROLE==="admin"){
  var APPS=["games","agent","admin","pay"],filled=false;
  function fill(r){if(!r||!document.getElementById("rcSave"))return;filled=true;
    var set=function(id,v){var e=document.getElementById(id);if(e)e.value=v||""};
    var chk=function(id,v){var e=document.getElementById(id);if(e)e.checked=!!v};
    set("rcBannerEn",r.banner_en);set("rcBannerBn",r.banner_bn);set("rcNoticeEn",r.notice_en);set("rcNoticeBn",r.notice_bn);
    chk("rcMaintenance",r.maintenance);set("rcMaintEn",r.maintenance_msg_en);set("rcMaintBn",r.maintenance_msg_bn);
    set("rcPerfMode",r.perf_mode||"auto");chk("rcFeatDeposit",r.features.deposit);chk("rcFeatWithdraw",r.features.withdraw);chk("rcFeatReg",r.features.registration);
    set("rcMinVer",r.min_app_version);set("rcForceUrl",r.force_update_url);
    APPS.forEach(function(a){var c=(r.apps&&r.apps[a])||{};
      set("upd-"+a+"-min",c.min_version);set("upd-"+a+"-latest",c.latest_version);
      set("upd-"+a+"-url",c.download_url);chk("upd-"+a+"-force",c.force);
      set("upd-"+a+"-logEn",c.changelog_en);set("upd-"+a+"-logBn",c.changelog_bn);});}
  setInterval(function(){if(!filled&&window.NG&&NG.user&&document.getElementById("rcSave"))api("admin_settings").then(function(j){fill(j.settings.remote)}).catch(function(){})},2500);
  document.addEventListener("click",function(e){if(e.target&&e.target.id==="rcSave"){
    var v=function(id){var x=document.getElementById(id);return x?x.value.trim():""};
    var c=function(id){var x=document.getElementById(id);return x?x.checked:false};
    var apps={};APPS.forEach(function(a){apps[a]={
      min_version:v("upd-"+a+"-min"),latest_version:v("upd-"+a+"-latest"),
      download_url:v("upd-"+a+"-url"),force:c("upd-"+a+"-force"),
      changelog_en:v("upd-"+a+"-logEn"),changelog_bn:v("upd-"+a+"-logBn")}});
    api("admin_settings",{remote_banner_en:v("rcBannerEn"),remote_banner_bn:v("rcBannerBn"),remote_notice_en:v("rcNoticeEn"),remote_notice_bn:v("rcNoticeBn"),
      maintenance:c("rcMaintenance"),maintenance_msg_en:v("rcMaintEn"),maintenance_msg_bn:v("rcMaintBn"),
      perf_mode:v("rcPerfMode")||"auto",feat_deposit:c("rcFeatDeposit"),feat_withdraw:c("rcFeatWithdraw"),feat_registration:c("rcFeatReg"),
      min_app_version:v("rcMinVer"),force_update_url:v("rcForceUrl"),apps:apps})
    .then(function(){toast("Remote config saved.");filled=false;return load()})
    .catch(function(err){toast({"bad_version":"সঠিক version দিন (যেমন 2.4)","bad_url":"সঠিক https download URL দিন","latest_below_min":"Latest version, minimum-এর চেয়ে ছোট হতে পারবে না"}[err&&err.message]||(err&&err.message||"Save failed"))});}});
}
})();
