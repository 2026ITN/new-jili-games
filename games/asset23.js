
(function(){
  /* App release config — set downloadUrl to the APK/app link when publishing a release,
     and bump latestVersion/latestCode so older app installs see "Update available". */
  var APP = window.NEWJILI_APP = window.NEWJILI_APP || {};
  if(!APP.downloadUrl) APP.downloadUrl = "";
  if(!APP.latestVersion) APP.latestVersion = "1.6";
  if(!APP.latestCode) APP.latestCode = 7;

  var ua = navigator.userAgent || "";
  var bridge = window.AndroidApp || window.Android || window.NativeApp || null;
  var uaVer = ua.match(/NewJILI(?:App)?\/([\d.]+)(?:\s*\((\d+)\))?/i);
  var params = new URLSearchParams(location.search);
  function bridgeCall(names){
    if(!bridge) return null;
    for(var i=0;i<names.length;i++){ try{ if(typeof bridge[names[i]]==="function"){ var v=bridge[names[i]](); if(v!==null&&v!==undefined&&v!=="") return v; } }catch(e){} }
    return null;
  }
  var curVersion = String(bridgeCall(["getVersionName","getAppVersion","versionName"]) || params.get("appVersion") || (uaVer&&uaVer[1]) || "");
  var curCodeRaw = bridgeCall(["getVersionCode","getAppVersionCode","versionCode"]);
  var curCode = parseInt(curCodeRaw!==null?curCodeRaw:(params.get("appCode")||(uaVer&&uaVer[2])||""),10);
  if(isNaN(curCode)) curCode = null;
  var inApp = !!bridge || /;\s*wv\)/i.test(ua) || /WebView/i.test(ua) || !!uaVer || params.get("app")==="1";
  var updateAvailable = inApp && curCode!==null && curCode < APP.latestCode;
  var installPrompt = null;
  window.addEventListener("beforeinstallprompt", function(e){ e.preventDefault(); installPrompt = e; });

  function isBn(){ var b=document.getElementById("langBn"); return !!(b&&b.classList.contains("on")); }
  function t(en,bn){ return isBn()?bn:en; }
  function $(id){ return document.getElementById(id); }
  var overlay=$("updOverlay"), icon=$("updIcon"), title=$("updTitle"), msg=$("updMsg"), mainBtn=$("updMainBtn");

  function renderVers(){
    $("updCurVer").textContent = curVersion ? ("v"+curVersion) : (inApp ? t("App","অ্যাপ") : t("Web","ওয়েব"));
    $("updLatVer").textContent = "v"+APP.latestVersion;
    var v=$("appDlVer");
    if(v) v.textContent = inApp
      ? t("You are using the app"+(curVersion?" v"+curVersion:"")+" • Latest v"+APP.latestVersion,
          "আপনি অ্যাপ ব্যবহার করছেন"+(curVersion?" v"+curVersion:"")+" • সর্বশেষ v"+APP.latestVersion)
      : t("Latest version v"+APP.latestVersion+" • Android app",
          "সর্বশেষ ভার্সন v"+APP.latestVersion+" • অ্যান্ড্রয়েড অ্যাপ");
    var badge=$("updBadge"); if(badge) badge.hidden = !updateAvailable;
  }
  function setState(state){
    icon.classList.remove("spin"); mainBtn.disabled=false;
    if(state==="checking"){
      icon.textContent="🔄"; icon.classList.add("spin");
      title.textContent=t("Checking for updates…","আপডেট চেক করা হচ্ছে…");
      msg.textContent=t("Please wait a moment.","একটু অপেক্ষা করুন।");
      mainBtn.textContent=t("Checking…","চেক হচ্ছে…"); mainBtn.disabled=true; mainBtn.onclick=null;
    }else if(state==="available"){
      icon.textContent="🆕";
      title.textContent=t("Update available!","নতুন আপডেট এসেছে!");
      msg.textContent=t("A newer version of the app is ready. Update now for the latest games and fixes.",
                        "অ্যাপের নতুন ভার্সন এসেছে। সর্বশেষ গেম ও ফিক্স পেতে এখনই আপডেট করুন।");
      mainBtn.textContent="⬇️ "+t("Update Now","এখনই আপডেট করুন"); mainBtn.onclick=downloadApp;
    }else if(state==="uptodate"){
      icon.textContent="✅";
      title.textContent=t("You're up to date","আপনার অ্যাপ আপডেট আছে");
      msg.textContent=t("You already have the latest version.","আপনার কাছে সর্বশেষ ভার্সনই আছে।");
      mainBtn.textContent="🔄 "+t("Check Again","আবার চেক করুন"); mainBtn.onclick=checkUpdates;
    }else if(state==="download"){
      icon.textContent="📱";
      title.textContent=t("Download the App","অ্যাপ ডাউনলোড করুন");
      msg.textContent = APP.downloadUrl
        ? t("Tap below to download the New JILI Games app.","নিচের বাটনে ট্যাপ করে New JILI Games অ্যাপ ডাউনলোড করুন।")
        : t("Tap below to install the app on your home screen. If install is not offered, open your browser menu (⋮) and tap “Add to Home screen”.",
            "নিচের বাটনে ট্যাপ করে হোম স্ক্রিনে অ্যাপ ইনস্টল করুন। ইনস্টল অপশন না এলে ব্রাউজার মেনু (⋮) থেকে “Add to Home screen” ট্যাপ করুন।");
      mainBtn.textContent="⬇️ "+t("Download App","অ্যাপ ডাউনলোড"); mainBtn.onclick=downloadApp;
    }else{ /* idle / in-app */
      icon.textContent = inApp ? "🔄" : "📱";
      title.textContent = inApp ? t("App Updates","অ্যাপ আপডেট") : t("Download the App","অ্যাপ ডাউনলোড করুন");
      msg.textContent = inApp
        ? t("Check whether a newer version of the app is available.","অ্যাপের নতুন ভার্সন এসেছে কিনা চেক করুন।")
        : t("Get the mobile app for faster loading and the same account.","দ্রুত লোড ও একই অ্যাকাউন্টের জন্য মোবাইল অ্যাপ নিন।");
      mainBtn.textContent = inApp ? "🔄 "+t("Check for Updates","আপডেট চেক করুন") : "⬇️ "+t("Download App","অ্যাপ ডাউনলোড");
      mainBtn.onclick = inApp ? checkUpdates : downloadApp;
    }
    renderVers();
  }
  function openPanel(state){ setState(state||(updateAvailable?"available":"idle")); overlay.style.display="grid"; overlay.classList.add("open"); }
  function closePanel(){ overlay.classList.remove("open"); overlay.style.display="none"; }
  function checkUpdates(){
    setState("checking");
    setTimeout(function(){
      if(updateAvailable) setState("available");
      else if(inApp && curCode===null && !curVersion) setState("available");
      else setState("uptodate");
    }, 750);
  }
  function downloadApp(){
    var bridged = bridgeCall(["openUpdate","downloadUpdate","openDownload","startUpdate"]);
    if(bridged!==null){ closePanel(); return; }
    if(APP.downloadUrl){ window.open(APP.downloadUrl,"_blank","noopener"); return; }
    if(installPrompt){ installPrompt["prompt"](); installPrompt.userChoice.then(function(){ installPrompt=null; closePanel(); }); return; }
    if(window.PX&&PX.toast) PX.toast(t("Use your browser menu (⋮) → Add to Home screen to install the app.",
                                       "ব্রাউজার মেনু (⋮) → Add to Home screen দিয়ে অ্যাপ ইনস্টল করুন।"));
    setState("download");
  }

  var fu=$("floatUpdates"); if(fu) fu.addEventListener("click",function(){ openPanel(); });
  var db=$("appDownloadBtn"); if(db) db.addEventListener("click",function(){ inApp?openPanel():downloadApp(); });
  var cb=$("appCheckBtn"); if(cb) cb.addEventListener("click",function(){ openPanel(); checkUpdates(); });
  $("updCloseBtn").addEventListener("click",closePanel);
  overlay.addEventListener("click",function(e){ if(e.target===overlay) closePanel(); });
  document.addEventListener("keydown",function(e){ if(e.key==="Escape") closePanel(); });
  if(inApp && db){ db.innerHTML="🔄 <span>"+t("Check for Updates","আপডেট চেক করুন")+"</span>"; }
  overlay.style.display="none"; renderVers();
  window.NEWJILI_APP.openUpdates=openPanel;
  window.NEWJILI_APP.checkUpdates=checkUpdates;
  window.NEWJILI_APP.inApp=inApp;
  if(updateAvailable) setTimeout(function(){ openPanel("available"); }, 1200);
})();
