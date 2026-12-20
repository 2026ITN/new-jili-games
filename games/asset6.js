
// 1111-style shell wiring — login bar, icon nav, info boxes, floating buttons
(function(){
  function toastMsg(m){var t=document.getElementById('toast');if(t){t.textContent=m;t.classList.add('show');setTimeout(function(){t.classList.remove('show')},2600);}}
  function scrollToId(id){var s=document.getElementById(id);if(s)s.scrollIntoView({behavior:'smooth'});}
  document.querySelectorAll('#iconNav [data-catlink]').forEach(function(b){
    b.addEventListener('click',function(){
      document.querySelectorAll('#iconNav button').forEach(function(x){x.classList.remove('on')});
      b.classList.add('on');
      var cat=b.getAttribute('data-catlink');
      var target=document.querySelector('#catBar .cat[data-cat="'+cat+'"]');
      if(target) target.click();
      scrollToId('lobbyGrid');
    });
  });
  document.querySelectorAll('[data-scrollto]').forEach(function(b){
    b.addEventListener('click',function(){ scrollToId(b.getAttribute('data-scrollto')); });
  });
  document.querySelectorAll('[data-info]').forEach(function(b){
    b.addEventListener('click',function(){ toastMsg(b.getAttribute('data-info')+' — সব গেম ব্যালেন্স দিয়ে খেলা যাচ্ছে, লবি থেকে খুলুন'); });
  });
  var mg=document.getElementById('moreGamesBtn');
  if(mg) mg.addEventListener('click',function(){toastMsg('সব গেম এই পৃষ্ঠাতেই আছে');});
  var fs=document.getElementById('floatSupport');
  if(fs) fs.addEventListener('click',function(){toastMsg('গ্রাহক সেবা — সাহায্যের জন্য গেমের ⓘ বাটন চাপুন');});
  var ft=document.getElementById('floatTop');
  if(ft) ft.addEventListener('click',function(){window.scrollTo({top:0,behavior:'smooth'});});
})();
