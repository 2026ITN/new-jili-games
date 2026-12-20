
// Modern lobby enhancements — promo slider, categories, search, winners, jackpot, bottom nav, wallet
function alertFullBuild(name){
  var t=document.getElementById('toast'); if(t){t.textContent=name+' — এখন playable! Lobby থেকে খুলুন'; t.classList.add('show'); setTimeout(function(){t.classList.remove('show')},2800);}
}
(function(){
  // promo slider
  var slides=document.querySelectorAll('.promo-slide'); var cur=0;
  function goSlide(n){ cur=n; slides.forEach(function(s,i){s.classList.toggle('active',i===n)}); }
  document.querySelectorAll('[data-slide]').forEach(function(d){ d.addEventListener('click',function(){ goSlide(parseInt(d.getAttribute('data-slide'),10)); }); });
  setInterval(function(){ if(slides.length&&document.getElementById('view-lobby').classList.contains('active')) goSlide((cur+1)%slides.length); },5000);
  // promo inner PLAY buttons that need view switch — reuse existing data-goto handling by dispatching click on matching card if needed
  // category + search filter
  var activeCat='all';
  function applyFilter(){
    var q=(document.getElementById('gameSearch').value||'').toLowerCase().trim();
    var visible=0;
    document.querySelectorAll('#lobbyGrid .game-card, #hotGrid .game-card').forEach(function(card){
      var cats=card.getAttribute('data-cat')||''; var name=(card.getAttribute('data-name')||'')+' '+(card.textContent||'').toLowerCase();
      var okCat=(activeCat==='all'||cats.indexOf(activeCat)>-1);
      var okQ=(!q||name.indexOf(q)>-1);
      var show=okCat&&okQ; card.style.display=show?'':'none'; if(show) visible++;
    });
    document.getElementById('noGamesMsg').style.display=visible?'none':'block';
    var lbl=document.getElementById('gameCountLabel'); if(lbl) lbl.textContent=visible+' games';
  }
  document.querySelectorAll('#catBar .cat').forEach(function(c){ c.addEventListener('click',function(){ document.querySelectorAll('#catBar .cat').forEach(function(x){x.classList.remove('on')}); c.classList.add('on'); activeCat=c.getAttribute('data-cat'); applyFilter(); }); });
  var searchEl=document.getElementById('gameSearch'); if(searchEl) searchEl.addEventListener('input',applyFilter); applyFilter();
  // winners beta feed
  var names=['Rahim***','Karim***','Sakib***','Nusrat***','Tanvir***','Mim***','Arif***','Sumon***']; var games=['সুপার তাস','প্লেন ক্র্যাশ','সোনার বাঘ','জিউসের মন্দির','ব্যাকারাট','ফিশিং ওয়ার'];
  function renderWinners(){ var el=document.getElementById('winnersEl'); if(!el) return; var html=''; for(var i=0;i<4;i++){ var n=names[Math.floor(Math.random()*names.length)]; var g=games[Math.floor(Math.random()*games.length)]; var amt=(function(){var r=Math.random();var pool=r<.25?[10,20,50,100]:r<.55?[100,200,500,1000]:r<.85?[1000,2000,5000,10000]:[10000,15000,20000];return pool[Math.floor(Math.random()*pool.length)]})(); html+='<div class="winner-row"><span>'+n+' • '+g+'</span><b style="color:var(--green)">+৳'+amt.toLocaleString()+'</b></div>'; } el.innerHTML=html; }
  renderWinners(); setInterval(renderWinners,7000);
  // jackpot ticker
  var jack=48290; setInterval(function(){ jack+=Math.floor(Math.random()*140)+12; var el=document.getElementById('jackpotEl'); if(el) el.textContent='৳'+jack.toLocaleString(); },2200);
  // wallet
  function syncWallet(){ var b=document.getElementById('balanceEl'); var w=document.getElementById('walletBal'); if(b&&w) w.textContent=b.textContent; }
  function openWallet(){ syncWallet(); document.getElementById('walletSheet').classList.add('open'); }
  var wo=document.getElementById('walletOpenBtn'); if(wo) wo.addEventListener('click',openWallet);
  var bw=document.getElementById('bnavWallet'); if(bw) bw.addEventListener('click',openWallet);
  var wc=document.getElementById('walletClose'); if(wc) wc.addEventListener('click',function(){document.getElementById('walletSheet').classList.remove('open')});
  document.getElementById('walletSheet').addEventListener('click',function(e){ if(e.target===this) this.classList.remove('open'); });
  // bottom nav — navigate by triggering existing view logic via clicks on hidden triggers
  document.querySelectorAll('.bnav[data-nav]').forEach(function(b){
    b.addEventListener('click',function(){
      document.querySelectorAll('.bnav').forEach(function(x){x.classList.remove('on')}); b.classList.add('on');
      var target=b.getAttribute('data-nav'); var scrollId=b.getAttribute('data-scroll');
      if(target==='crash'){ var card=document.querySelector('[data-goto="crash"]'); if(card) card.click(); }
      else { var logo=document.getElementById('logoHome'); if(logo) logo.click(); }
      if(scrollId){ setTimeout(function(){ var s=document.getElementById(scrollId); if(s) s.scrollIntoView({behavior:'smooth'}); },80); }
    });
  });
})();
