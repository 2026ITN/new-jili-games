
(function(){
"use strict";
var $=function(id){return document.getElementById(id)};
function fmt(n){return "৳"+n.toLocaleString("en-US",{minimumFractionDigits:2,maximumFractionDigits:2})}
function fmt0(n){return "৳"+Math.round(n).toLocaleString("en-US")}
function signed(n){return (n<0?"−":"+")+fmt(Math.abs(n))}
function toast(msg){var t=$("toast");t.textContent=msg;t.classList.add("show");setTimeout(function(){t.classList.remove("show")},2600)}
/* ===== Realistic per-game sound effects (synthesized, no cartoon beeps) =====
   Every sound is tied to the event that causes it in that game, and only
   plays while that game is on screen. Nothing plays by itself: the Aviator
   round keeps running for live bets, but its takeoff/fly-away/engine sounds
   are silent unless you are watching New Aviator. */
var sfxCtx=null,sfxMaster=null,sfxNoiseBuf=null,sfxUnlocked=false,sfxLoops={};
function sfxInit(){
  if(sfxCtx)return true;
  try{
    var AC=window.AudioContext||window.webkitAudioContext; if(!AC)return false;
    sfxCtx=new AC();
    var comp=sfxCtx.createDynamicsCompressor();
    comp.threshold.value=-18; comp.ratio.value=6;
    sfxMaster=sfxCtx.createGain(); sfxMaster.gain.value=0.9;
    sfxMaster.connect(comp); comp.connect(sfxCtx.destination);
    var len=sfxCtx.sampleRate*2;
    sfxNoiseBuf=sfxCtx.createBuffer(1,len,sfxCtx.sampleRate);
    var d=sfxNoiseBuf.getChannelData(0),last=0;
    for(var i=0;i<len;i++){ var w=Math.random()*2-1; last=(last+0.02*w)/1.02; d[i]=w*0.55+last*1.6; }
    return true;
  }catch(e){ return false; }
}
function sfxUnlock(){ sfxUnlocked=true; if(sfxInit()&&sfxCtx.state==="suspended")sfxCtx.resume(); }
document.addEventListener("pointerdown",sfxUnlock,true);
document.addEventListener("keydown",sfxUnlock,true);
function sfxReady(game){
  if(window.__pxMuted||!sfxUnlocked||document.hidden)return false;
  if(game&&game!=="ui"&&game!=="lobby"){
    var active=document.querySelector(".view.active");
    if(!active||active.id!=="view-"+game)return false;
  }
  if(!sfxInit())return false;
  if(sfxCtx.state==="suspended")sfxCtx.resume();
  return sfxCtx.state==="running"||sfxCtx.state==="interrupted";
}
function sfxEnv(t,peak,dur){
  var g=sfxCtx.createGain();
  g.gain.setValueAtTime(0.0001,t);
  g.gain.exponentialRampToValueAtTime(Math.max(peak,0.0002),t+Math.min(0.012,dur*0.25));
  g.gain.exponentialRampToValueAtTime(0.0001,t+dur);
  g.connect(sfxMaster); return g;
}
function sfxOsc(type,f0,f1,t,dur,vol){
  var o=sfxCtx.createOscillator(); o.type=type;
  o.frequency.setValueAtTime(f0,t);
  if(f1&&f1!==f0)o.frequency.exponentialRampToValueAtTime(Math.max(f1,1),t+dur);
  o.connect(sfxEnv(t,vol,dur)); o.start(t); o.stop(t+dur+0.05);
}
function sfxNoise(t,dur,ftype,f0,f1,q,vol){
  var src=sfxCtx.createBufferSource(); src.buffer=sfxNoiseBuf; src.loop=true;
  src.playbackRate.value=0.85+Math.random()*0.3;
  var f=sfxCtx.createBiquadFilter(); f.type=ftype; f.Q.value=q||0.8;
  f.frequency.setValueAtTime(f0,t);
  if(f1&&f1!==f0)f.frequency.exponentialRampToValueAtTime(Math.max(f1,20),t+dur);
  src.connect(f); f.connect(sfxEnv(t,vol,dur));
  src.start(t,Math.random()*1.2); src.stop(t+dur+0.05);
}
function sfxCoin(t,n){
  for(var i=0;i<(n||5);i++){
    var tt=t+i*0.055+Math.random()*0.02, base=1900+Math.random()*900;
    sfxOsc("sine",base,base*0.99,tt,0.16,0.045);
    sfxOsc("sine",base*1.51,base*1.5,tt,0.11,0.028);
    sfxNoise(tt,0.03,"highpass",5200,5200,0.7,0.02);
  }
}
function sfxChip(t){ sfxNoise(t,0.045,"bandpass",2100,1500,2.2,0.11); sfxOsc("sine",340,190,t,0.07,0.05); }
function sfxCard(t){ sfxNoise(t,0.17,"bandpass",520,2600,1.1,0.085); sfxNoise(t+0.1,0.05,"bandpass",2400,1200,1.6,0.04); }
function sfxTick(t,f){ sfxNoise(t,0.028,"bandpass",f||2400,(f||2400)*0.8,3,0.07); }
function sfxThud(t){ sfxOsc("sine",118,52,t,0.28,0.16); sfxNoise(t,0.16,"lowpass",420,140,0.7,0.09); }
function sfxBoom(t,vol){
  sfxOsc("sine",92,34,t,0.85,vol||0.34);
  sfxNoise(t,0.75,"lowpass",900,90,0.6,(vol||0.34)*0.75);
  sfxNoise(t+0.03,0.4,"bandpass",300,90,0.8,0.12);
}
function sfxWhoosh(t,up,dur,vol){
  sfxNoise(t,dur||0.7,"bandpass",up?320:2600,up?2800:300,1.0,vol||0.13);
  sfxNoise(t,(dur||0.7)*0.8,"lowpass",up?500:1600,up?1500:240,0.7,(vol||0.13)*0.55);
}
function sfxBell(t,f,vol){
  [1,2.02,2.94,4.2].forEach(function(m,i){ sfxOsc("sine",f*m,f*m*0.999,t,0.7-i*0.12,(vol||0.07)/(i+1)); });
}
function sfxSplash(t){
  sfxNoise(t,0.34,"lowpass",1500,380,0.7,0.11);
  for(var i=0;i<5;i++)sfxOsc("sine",700+Math.random()*700,300,t+0.05+i*0.05,0.09,0.025);
}
function sfxRattle(t,n){
  for(var i=0;i<(n||7);i++){
    var tt=t+i*0.075+Math.random()*0.03;
    sfxTick(tt,1500+Math.random()*1400); sfxOsc("sine",260+Math.random()*120,150,tt,0.05,0.045);
  }
}
function sfxClicks(t,n,gap0,gap1,f){
  var tt=t;
  for(var i=0;i<n;i++){ sfxTick(tt,(f||2600)*(0.9+Math.random()*0.2)); tt+=gap0+(gap1-gap0)*(i/Math.max(n-1,1)); }
  return tt;
}
function sfxLoopStart(name,kind){
  if(!sfxReady(name)||sfxLoops[name])return;
  var t=sfxCtx.currentTime,g=sfxCtx.createGain();
  g.gain.setValueAtTime(0.0001,t);
  g.gain.exponentialRampToValueAtTime(kind==="jet"?0.05:0.032,t+0.7);
  g.connect(sfxMaster);
  var src=sfxCtx.createBufferSource(); src.buffer=sfxNoiseBuf; src.loop=true;
  var f=sfxCtx.createBiquadFilter();
  if(kind==="jet"){ f.type="bandpass"; f.frequency.value=820; f.Q.value=0.55; }
  else{ f.type="lowpass"; f.frequency.value=430; f.Q.value=0.6; }
  src.connect(f); f.connect(g); src.start(t,Math.random());
  var o=sfxCtx.createOscillator(); o.type=kind==="jet"?"sawtooth":"triangle";
  o.frequency.value=kind==="jet"?47:79;
  var og=sfxCtx.createGain(); og.gain.value=kind==="jet"?0.35:0.5;
  o.connect(og); og.connect(g); o.start(t);
  sfxLoops[name]={src:src,osc:o,gain:g};
}
function sfxLoopStop(name){
  var L=sfxLoops[name]; if(!L)return; delete sfxLoops[name];
  try{
    var t=sfxCtx.currentTime;
    L.gain.gain.cancelScheduledValues(t);
    L.gain.gain.setValueAtTime(Math.max(L.gain.gain.value,0.0002),t);
    L.gain.gain.exponentialRampToValueAtTime(0.0001,t+0.35);
    L.src.stop(t+0.42); L.osc.stop(t+0.42);
  }catch(e){}
}
function sfx(game,event,opt){
  opt=opt||{};
  if(!sfxReady(game))return;
  var t=sfxCtx.currentTime+0.01;
  if(event==="tap"){ sfxTick(t,1900); return; }
  if(event==="bet"||event==="chip"){ sfxChip(t); return; }
  /* --- New Aviator: propeller plane, flies away (no explosion) --- */
  if(game==="crash"){
    if(event==="takeoff"){ sfxWhoosh(t,true,0.9,0.1); sfxOsc("triangle",68,118,t,0.9,0.07); sfxLoopStart("crash","plane"); return; }
    if(event==="flyaway"){ sfxLoopStop("crash"); sfxWhoosh(t,false,1.15,0.15); sfxOsc("triangle",150,58,t,1.0,0.05); if(opt.lost)setTimeout(function(){ if(sfxReady("crash"))sfxThud(sfxCtx.currentTime); },420); return; }
    if(event==="cashout"||event==="win"){ sfxCoin(t,7); sfxChip(t+0.32); return; }
    if(event==="lose"){ sfxWhoosh(t,false,0.8,0.11); return; }
  }
  /* --- New Jet: jet launch rumble, only its own crash booms --- */
  if(game==="jetx"){
    if(event==="count"){ sfxTick(t,1250); return; }
    if(event==="launch"){ sfxNoise(t,1.1,"lowpass",240,1500,0.6,0.16); sfxOsc("sawtooth",42,96,t,1.0,0.05); sfxLoopStart("jetx","jet"); return; }
    if(event==="crash"||event==="lose"){ sfxLoopStop("jetx"); sfxBoom(t,0.3); return; }
    if(event==="cashout"||event==="win"){ sfxLoopStop("jetx"); sfxCoin(t,7); return; }
  }
  /* --- New Mines: stone/gem ticks, one deep bomb --- */
  if(game==="mines"){
    if(event==="reveal"){ var f=880+(opt.step||0)*55; sfxOsc("sine",f,f*1.01,t,0.14,0.055); sfxTick(t,3200); return; }
    if(event==="bomb"||event==="lose"){ sfxBoom(t,0.36); sfxNoise(t+0.12,0.5,"bandpass",700,160,0.8,0.08); return; }
    if(event==="win"||event==="cashout"){ sfxBell(t,1175,0.05); sfxCoin(t+0.08,6); return; }
  }
  /* --- New JILI Super Ace: card flips, golden shimmer, coin cascade --- */
  if(game==="slots"){
    if(event==="spin"){ sfxCard(t); sfxCard(t+0.13); sfxCard(t+0.26); return; }
    if(event==="combo"){ var cf=740+(opt.step||0)*110; sfxOsc("sine",cf,cf*1.02,t,0.16,0.06); sfxCoin(t+0.04,3); return; }
    if(event==="scatter"){ sfxBell(t,1568,0.085); sfxBell(t+0.16,2093,0.07); return; }
    if(event==="win"){ sfxCoin(t,11); sfxBell(t,1319,0.05); return; }
    if(event==="lose"){ sfxThud(t); return; }
    if(event==="tick"){ sfxCard(t); return; }
  }
  /* --- New JILI Super Elements: thunder, tumbles, orbs --- */
  if(game==="olympus"){
    if(event==="spin"||event==="tick"){ sfxWhoosh(t,true,0.45,0.07); return; }
    if(event==="scatter"){ sfxNoise(t,1.0,"lowpass",700,70,0.6,0.2); sfxOsc("sine",64,38,t,0.9,0.14); return; }
    if(event==="win"){ sfxBell(t,988,0.06); sfxCoin(t+0.1,8); return; }
    if(event==="lose"){ sfxNoise(t,0.5,"lowpass",500,110,0.7,0.08); return; }
  }
  /* --- card tables: real card swish + chips --- */
  if(game==="baccarat"||game==="andar"||game==="hilo"||game==="teenpatti"){
    if(event==="deal"||event==="tick"){ sfxCard(t); return; }
    if(event==="win"){ sfxChip(t); sfxChip(t+0.14); sfxCoin(t+0.2,5); return; }
    if(event==="lose"){ sfxCard(t); sfxThud(t+0.16); return; }
  }
  /* --- New Roulette: ball rolling, pocket clack --- */
  if(game==="roulette"){
    if(event==="spin"||event==="tick"){ var end=sfxClicks(t,16,0.045,0.19,2900); sfxTick(end+0.05,1500); sfxOsc("sine",300,170,end+0.05,0.09,0.06); return; }
    if(event==="win"){ sfxChip(t); sfxCoin(t+0.12,6); return; }
    if(event==="lose"){ sfxThud(t); return; }
  }
  /* --- dice games: dice rattle on the table --- */
  if(game==="dice"||game==="sicbo"){
    if(event==="roll"||event==="tick"||event==="spin"){ sfxRattle(t,game==="sicbo"?10:7); return; }
    if(event==="win"){ sfxCoin(t,6); return; }
    if(event==="lose"){ sfxThud(t); return; }
  }
  /* --- New JILI Fishing War: cannon, splash, catch --- */
  if(game==="fishing"){
    if(event==="shoot"||event==="tick"){ sfxOsc("sine",150,55,t,0.22,0.2); sfxNoise(t,0.18,"lowpass",900,220,0.7,0.13); sfxSplash(t+0.24); return; }
    if(event==="win"){ sfxSplash(t); sfxCoin(t+0.16,7); return; }
    if(event==="lose"){ sfxSplash(t); return; }
  }
  /* --- New Big Wheel: peg clicks slowing down --- */
  if(game==="wheel"){
    if(event==="spin"||event==="tick"){ sfxClicks(t,20,0.05,0.24,2200); return; }
    if(event==="win"){ sfxBell(t,1175,0.055); sfxCoin(t+0.1,7); return; }
    if(event==="lose"){ sfxThud(t); return; }
  }
  /* --- New Plinko: peg ticks, bucket thock --- */
  if(game==="plinko"){
    if(event==="peg"||event==="tick"){ sfxTick(t,2600+Math.random()*700); return; }
    if(event==="win"){ sfxOsc("sine",240,140,t,0.12,0.09); sfxCoin(t+0.08,7); return; }
    if(event==="lose"){ sfxOsc("sine",210,120,t,0.14,0.09); return; }
  }
  /* --- New Scratch Card: foil scratching --- */
  if(game==="scratch"){
    if(event==="scratch"||event==="tick"){ sfxNoise(t,0.32,"highpass",2600,3400,0.8,0.05); return; }
    if(event==="win"){ sfxCoin(t,9); return; }
    if(event==="lose"){ sfxThud(t); return; }
  }
  /* generic fallback, still event-shaped */
  if(event==="win"||event==="cashout"){ [523,659,784,1047].forEach(function(f,i){sfxOsc("triangle",f,f,t+i*0.09,0.34,0.05)}); sfxCoin(t+0.3,6); return; }
  if(event==="lose"){ sfxThud(t); return; }
  sfxTick(t,2100);
}
/* Legacy beep(freq,...) call sites are mapped onto the current game's own
   event sounds: low = that game's loss, high = that game's win, mid = that
   game's action sound (card / dice / ball / peg / chip...). */
function beep(freq,dur,type){
  var game=(typeof currentView!=="undefined"&&currentView)?currentView:"ui";
  if(game==="lobby"||game==="deposit","withdraw"||game==="profile"||game==="ledger"){ sfx("ui","tap"); return; }
  if(freq<200){ sfx(game,game==="jetx"?"crash":(game==="mines"?"bomb":"lose")); return; }
  if(freq>=800){ sfx(game,"win"); return; }
  var mid={crash:"bet",jetx:"bet",mines:"reveal",slots:"tick",olympus:"tick",
    baccarat:"deal",andar:"deal",hilo:"deal",teenpatti:"deal",roulette:"tick",
    dice:"roll",sicbo:"roll",fishing:"shoot",wheel:"tick",plinko:"peg",scratch:"scratch"};
  sfx(game,mid[game]||"bet",{step:Math.max(0,Math.round((freq-700)/45))});
}

/* ===== Background music: a synthesized theme for every game =====
   No audio files — each theme is composed live with WebAudio (pad chords,
   bass line, arpeggio, melody, light percussion) and loops under the game.
   New Aviator and New JILI Super Ace get the richest, fullest arrangements.
   Music starts after the first tap (browser autoplay rule), crossfades when
   you switch games, and obeys the 🔊 sound toggle plus its own 🎵 toggle. */
function mf(m){return 440*Math.pow(2,(m-69)/12)}
var BGM_THEMES={
 lobby:   {bpm:84, vol:.42,wave:"triangle",padVol:.018,arp:[0,1,2,3,2,1],arpEvery:2,arpVol:.026,bass:[0,8],bassVol:.06,mel:[4,-1,5,-1,6,-1,5,-1],melVol:.030,
           chords:[[48,52,55,59],[45,48,52,55],[41,45,48,52],[43,47,50,52]]},
 crash:   {bpm:112,vol:.62,wave:"sawtooth",padVol:.011,arp:[0,1,2,3,4,3,2,1],arpEvery:1,arpVol:.030,bass:[0,2,4,6,8,10,12,14],bassOct:[4,12],bassVol:.10,bassWave:"triangle",kick:[0,4,8,12],kickVol:.10,hatEvery:2,hatOff:1,hatVol:.016,mel:[6,-1,5,4,-1,4,5,-1],melVol:.045,melWave:"triangle",
           chords:[[45,48,52],[41,45,48],[48,52,55],[43,47,50]]},
 jetx:    {bpm:128,vol:.80,wave:"sawtooth",padVol:.010,arp:[0,2,1,3,0,2,4,3],arpEvery:1,arpVol:.020,arpWave:"sawtooth",bass:[0,2,4,6,8,10,12,14],bassOct:[2,6,10,14],bassVol:.095,bassWave:"triangle",kick:[0,4,8,12],kickVol:.11,hatEvery:2,hatOff:1,hatVol:.015,mel:[4,4,-1,5,6,-1,5,4],melVol:.035,
           chords:[[50,53,57],[46,50,53],[41,45,48],[48,52,55]]},
 slots:   {bpm:104,vol:.62,swing:.18,wave:"triangle",padVol:.016,arp:[0,1,2,3,2,3,1,2],arpEvery:2,arpVol:.040,arpHarm:1,bass:[0,4,8,12],bassOct:[8],bassVol:.085,kick:[0,8],kickVol:.06,hatEvery:2,hatOff:0,hatVol:.011,mel:[7,-1,6,5,6,-1,4,-1],melVol:.050,melHarm:1,
           chords:[[48,52,55],[45,48,52],[41,45,48],[43,47,50]]},
 olympus: {bpm:80, vol:.65,wave:"sawtooth",padVol:.020,arp:[2,-1,-1,3],arpEvery:4,arpVol:.030,bass:[0],bassDur:2.6,bassVol:.10,kick:[0],kickVol:.13,mel:[6,-1,-1,5,-1,-1,4,-1],melVol:.045,
           chords:[[45,48,52],[41,45,48],[48,52,55],[40,44,47]]},
 mines:   {bpm:88, vol:.50,wave:"triangle",padVol:.014,arp:[0,2,1,3],arpEvery:4,arpVol:.035,bass:[0,10],bassVol:.06,mel:[-1,-1,5,-1,-1,4,-1,-1],melVol:.032,
           chords:[[50,53,57,64],[46,50,53,57],[41,45,48,52],[45,50,52,55]]},
 dice:    {bpm:104,vol:.65,swing:.12,pad:0,stab:[4,12],bass:[0,3,6,8,11,14],bassOct:[6,14],bassVol:.09,kick:[0,8],kickVol:.08,hatEvery:2,hatOff:0,hatVol:.014,mel:[4,-1,5,-1,4,-1,3,-1],melVol:.035,
           chords:[[43,46,50,53],[48,52,55,58]]},
 sicbo:   {bpm:112,vol:.65,swing:.10,pad:0,stab:[4,12],bass:[0,6,8,14],bassOct:[14],bassVol:.09,kick:[0,4,8,12],kickVol:.07,hatEvery:2,hatOff:1,hatVol:.014,mel:[5,-1,4,5,-1,6,-1,5],melVol:.035,
           chords:[[45,48,52,55],[50,54,57,60]]},
 roulette:{bpm:96, vol:.55,swing:.22,wave:"triangle",padVol:.016,arp:[0,1,2,3],arpEvery:2,arpVol:.024,bass:[0,4,8,12],bassOct:[8],bassVol:.07,hat:[4,12],hatVol:.016,mel:[5,-1,4,-1,6,-1,5,-1],melVol:.036,
           chords:[[50,53,57,60],[43,47,50,53],[48,52,55,59],[45,49,52,55]]},
 baccarat:{bpm:88, vol:.50,swing:.15,wave:"triangle",padVol:.018,arp:[0,1,2,3,2,1],arpEvery:2,arpVol:.022,bass:[0,8],bassVol:.065,hat:[4,12],hatVol:.013,mel:[6,-1,-1,5,-1,4,-1,-1],melVol:.036,
           chords:[[53,57,60,64],[52,55,59,62],[50,53,57,60],[48,52,55,59]]},
 andar:   {bpm:100,vol:.60,wave:"triangle",padVol:.012,arp:[0,1,0,2,0,1,0,3],arpEvery:2,arpVol:.040,bass:[0,8],bassVol:.07,hat:[0,4,8,12],hatVol:.010,mel:[4,5,6,5,4,3,4,-1],melVol:.040,melWave:"triangle",
           chords:[[50,54,57],[48,52,55]]},
 hilo:    {bpm:102,vol:.60,wave:"triangle",padVol:.013,arp:[0,2,4,2],arpEvery:2,arpVol:.035,bass:[0,4,8,12],bassOct:[8],bassVol:.075,kick:[0,8],kickVol:.05,hatEvery:4,hatOff:2,hatVol:.012,mel:[4,-1,6,-1,5,-1,4,-1],melVol:.038,
           chords:[[48,52,55],[43,47,50],[45,48,52],[41,45,48]]},
 teenpatti:{bpm:94,vol:.55,swing:.18,wave:"triangle",padVol:.016,arp:[0,1,2,3],arpEvery:2,arpVol:.024,bass:[0,4,8,12],bassOct:[8],bassVol:.07,hat:[4,12],hatVol:.014,mel:[5,-1,6,-1,5,4,-1,-1],melVol:.036,
           chords:[[45,48,52,55],[50,53,57,60],[40,44,47,50],[45,48,52,55]]},
 fishing: {bpm:100,vol:.65,wave:"triangle",padVol:.012,arp:[0,1,2,4,2,1],arpEvery:2,arpVol:.040,arpHarm:1,bass:[0,8],bassOct:[8],bassVol:.07,kick:[0,8],kickVol:.045,hatEvery:4,hatOff:2,hatVol:.011,mel:[6,-1,5,6,-1,7,-1,6],melVol:.040,
           chords:[[48,52,55],[41,45,48],[48,52,55],[43,47,50]]},
 wheel:   {bpm:112,vol:.70,swing:.10,wave:"triangle",padVol:.012,arp:[0,1,2,3,2,1,2,3],arpEvery:2,arpVol:.034,bass:[0,4,8,12],bassOct:[4,12],bassVol:.09,kick:[0,8],kickVol:.07,hatEvery:2,hatOff:1,hatVol:.013,mel:[4,5,6,5,4,3,4,-1],melVol:.045,
           chords:[[48,52,55],[41,45,48],[48,52,55],[43,47,50]]},
 plinko:  {bpm:104,vol:.60,wave:"triangle",padVol:.010,arp:[4,3,2,1,2,3],arpEvery:2,arpVol:.038,arpHarm:1,bass:[0,8],bassVol:.07,kick:[0,8],kickVol:.04,mel:[-1,6,-1,5,-1,4,-1,5],melVol:.035,
           chords:[[48,52,55],[45,48,52],[41,45,48],[43,47,50]]},
 scratch: {bpm:100,vol:.60,wave:"triangle",padVol:.014,arp:[0,1,2,3,2,1],arpEvery:2,arpVol:.030,bass:[0,4,8,12],bassOct:[12],bassVol:.075,kick:[0,8],kickVol:.055,hatEvery:2,hatOff:1,hatVol:.012,mel:[5,-1,4,5,6,-1,5,-1],melVol:.038,
           chords:[[41,45,48],[48,52,55],[50,53,57],[46,50,53]]}
};
var bgmGain=null,bgmTheme=null,bgmThemeName=null,bgmStep=0,bgmNextT=0;
function bgmTone(chord,idx,oct){var n=chord.length;return chord[((idx%n)+n)%n]+12*(Math.floor(idx/n)+(oct||0))}
function bgmNote(wave,midi,t,dur,vol,attack){
  var o=sfxCtx.createOscillator();o.type=wave;o.frequency.value=mf(midi);
  var g=sfxCtx.createGain();
  g.gain.setValueAtTime(0.0001,t);
  g.gain.exponentialRampToValueAtTime(Math.max(vol,0.0002),t+(attack||0.01));
  g.gain.exponentialRampToValueAtTime(0.0001,t+dur);
  o.connect(g);g.connect(bgmGain);o.start(t);o.stop(t+dur+0.05);
}
function bgmPad(midi,t,dur,vol,wave){
  [-6,6].forEach(function(det){
    var o=sfxCtx.createOscillator();o.type=wave;o.frequency.value=mf(midi);o.detune.value=det;
    var f=sfxCtx.createBiquadFilter();f.type="lowpass";f.frequency.value=1500;
    var g=sfxCtx.createGain();
    g.gain.setValueAtTime(0.0001,t);
    g.gain.exponentialRampToValueAtTime(vol,t+dur*0.35);
    g.gain.exponentialRampToValueAtTime(0.0001,t+dur);
    o.connect(f);f.connect(g);g.connect(bgmGain);o.start(t);o.stop(t+dur+0.05);
  });
}
function bgmKick(t,vol){
  var o=sfxCtx.createOscillator();o.type="sine";
  o.frequency.setValueAtTime(118,t);o.frequency.exponentialRampToValueAtTime(45,t+0.14);
  var g=sfxCtx.createGain();
  g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(0.0001,t+0.17);
  o.connect(g);g.connect(bgmGain);o.start(t);o.stop(t+0.2);
}
function bgmHat(t,vol,open){
  var src=sfxCtx.createBufferSource();src.buffer=sfxNoiseBuf;src.loop=true;
  var f=sfxCtx.createBiquadFilter();f.type="highpass";f.frequency.value=7200;
  var dur=open?0.13:0.04,g=sfxCtx.createGain();
  g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(0.0001,t+dur);
  src.connect(f);f.connect(g);g.connect(bgmGain);src.start(t,Math.random());src.stop(t+dur+0.03);
}
function bgmScheduleStep(step,t){
  var th=bgmTheme;if(!th)return;
  var bar=Math.floor(step/16),s=step%16;
  var chord=th.chords[bar%th.chords.length];
  var stepDur=60/th.bpm/4,barDur=stepDur*16;
  var tt=t+(th.swing&&s%2===1?stepDur*th.swing:0);
  if(s===0&&th.pad!==0)chord.forEach(function(m){bgmPad(m,tt,barDur+0.15,th.padVol||0.016,th.wave||"triangle")});
  if(th.bass&&th.bass.indexOf(s)>-1){
    var root=chord[0]-12;while(root<36)root+=12;while(root>47)root-=12;
    if(th.bassOct&&th.bassOct.indexOf(s)>-1)root+=12;
    bgmNote(th.bassWave||"sine",root,tt,th.bassDur||stepDur*1.9,th.bassVol||0.08,0.008);
    bgmNote("triangle",root+12,tt,stepDur*1.4,(th.bassVol||0.08)*0.22,0.008);
  }
  if(th.arp&&s%(th.arpEvery||2)===0){
    var ai=th.arp[Math.floor(step/(th.arpEvery||2))%th.arp.length];
    if(ai>=0){
      var am=bgmTone(chord,ai,1);
      bgmNote(th.arpWave||"triangle",am,tt,stepDur*2.6,th.arpVol||0.03,0.006);
      if(th.arpHarm)bgmNote("sine",am+12,tt,stepDur*1.8,(th.arpVol||0.03)*0.4,0.006);
    }
  }
  if(th.stab&&th.stab.indexOf(s)>-1)chord.forEach(function(m){bgmNote("triangle",m+12,tt,0.17,0.022,0.005)});
  if(th.mel&&s%2===0){
    var mi=th.mel[(s/2)%th.mel.length];
    if(mi>=0){
      var mm=bgmTone(chord,mi,1);
      bgmNote(th.melWave||"sine",mm,tt,stepDur*3.6,th.melVol||0.04,0.012);
      if(th.melHarm)bgmNote("sine",mm+12,tt,stepDur*2.4,(th.melVol||0.04)*0.35,0.012);
    }
  }
  if(th.kick&&th.kick.indexOf(s)>-1)bgmKick(tt,th.kickVol||0.09);
  if(th.hatEvery){if(s%th.hatEvery===(th.hatOff||0))bgmHat(tt,th.hatVol||0.014,s%8===6)}
  else if(th.hat&&th.hat.indexOf(s)>-1)bgmHat(tt,th.hatVol||0.014,true);
}
function bgmFadeTo(vol,when,dur){
  var g=bgmGain.gain;
  g.cancelScheduledValues(when);
  g.setValueAtTime(Math.max(g.value,0.0002),when);
  g.exponentialRampToValueAtTime(Math.max(vol,0.0002),when+dur);
}
function bgmSwitch(name){
  var now=sfxCtx.currentTime;
  bgmThemeName=name;bgmTheme=BGM_THEMES[name];bgmStep=0;bgmNextT=now+0.4;
  bgmFadeTo(0.0001,now,0.35);
  bgmGain.gain.setValueAtTime(0.0001,bgmNextT);
  bgmGain.gain.exponentialRampToValueAtTime(bgmTheme.vol,bgmNextT+0.9);
}
function bgmStop(){
  if(!bgmThemeName)return;
  bgmThemeName=null;bgmTheme=null;
  if(bgmGain&&sfxCtx)bgmFadeTo(0.0001,sfxCtx.currentTime,0.3);
}
function bgmTick(){
  try{
    var can=sfxUnlocked&&!window.__bgmOff&&!document.hidden&&Date.now()<(window.__ngRoundActiveUntil||0); /* music ONLY while a bet round is active: no lobby/entry/idle music */
    if(!can){bgmStop();return}
    if(!sfxInit())return;
    if(sfxCtx.state==="suspended")sfxCtx.resume();
    if(sfxCtx.state!=="running"&&sfxCtx.state!=="interrupted")return;
    if(!bgmGain){bgmGain=sfxCtx.createGain();bgmGain.gain.value=0.0001;
      var lp=sfxCtx.createBiquadFilter();lp.type="lowpass";lp.frequency.value=5200;
      bgmGain.connect(lp);lp.connect(sfxMaster);
      var dly=sfxCtx.createDelay(1);dly.delayTime.value=0.28;
      var fb=sfxCtx.createGain();fb.gain.value=0.28;
      var wet=sfxCtx.createGain();wet.gain.value=0.16;
      lp.connect(dly);dly.connect(fb);fb.connect(dly);dly.connect(wet);wet.connect(sfxMaster);}
    var active=document.querySelector(".view.active");
    var name=active?active.id.replace("view-",""):"lobby";
    if(!BGM_THEMES[name])name="lobby";
    if(bgmThemeName!==name)bgmSwitch(name);
    var stepDur=60/bgmTheme.bpm/4;
    if(bgmNextT<sfxCtx.currentTime-0.1)bgmNextT=sfxCtx.currentTime+0.05;
    while(bgmNextT<sfxCtx.currentTime+0.3){bgmScheduleStep(bgmStep,bgmNextT);bgmStep++;bgmNextT+=stepDur}
  }catch(e){}
}
setInterval(bgmTick,250);
window.__bgmRefresh=bgmTick;
window.__sfxStopLoops=function(){Object.keys(sfxLoops).forEach(sfxLoopStop)};

/* ============ SHARED STATE (all games, one balance) ============ */
var balance=1000;
var stats={wagered:0,paid:0,settledAmt:0,bets:0};   // house view, all games
var myStats={wagered:0,returned:0,settledBet:0};     // your bets only, all games
var edgeRange=$("edgeRange"),capRange=$("capRange");
/* House-edge snapshot stack: takeBet() freezes the server edge for that
   game+stake until settleBet(), so an Admin change mid-round applies from
   the NEXT bet/round only — never to a round already in flight. Engines
   that compute payout at settle time (wheel/baccarat/andar/olympus/
   scratch/plinko/hilo) therefore use the bet-time edge via houseEdge()/
   __pxScale. Live edge itself only ever comes from the server poll
   (window.__ngHouseEdge); edgeRange is a display mirror, never a source
   once the server value has arrived. */
var __edgeStack=[];
function __liveEdge(){return window.__ngHouseEdge!=null?window.__ngHouseEdge:(edgeRange?parseFloat(edgeRange.value)/100:0.30)}
function houseEdge(){
  var now=Date.now();
  for(var i=__edgeStack.length-1;i>=0;i--)if(now-__edgeStack[i].at>1800000)__edgeStack.splice(i,1);
  var g=(typeof currentView!=="undefined"&&currentView)?currentView:null;
  for(var j=__edgeStack.length-1;j>=0;j--)if(__edgeStack[j].game===g)return __edgeStack[j].edge;
  return __liveEdge();
}
window.__ngEdgeSnapshotFor=function(game,amt){
  for(var i=__edgeStack.length-1;i>=0;i--)if(__edgeStack[i].game===game&&Math.abs(__edgeStack[i].amt-amt)<0.001)return __edgeStack[i].edge;
  return null;
};
/* bet_start response carries the server-authoritative snapshot; align the
   local frozen copy to it for delayed-settle engines. */
window.__ngUpdateEdgeSnapshot=function(game,amt,edgePct){
  var e=parseFloat(edgePct); if(!isFinite(e))return;
  for(var i=__edgeStack.length-1;i>=0;i--)
    if(__edgeStack[i].game===game&&Math.abs(__edgeStack[i].amt-amt)<0.001){__edgeStack[i].edge=Math.min(90,Math.max(0,e))/100;return;}
};
function capMult(){return parseFloat(capRange.value)}
function myPl(){return myStats.returned-myStats.settledBet}

/* Wallet activity log — every ৳ in/out of YOUR balance, newest first.
   This is what makes the math visible: stake out at bet time, total
   return (stake back + profit) in at cash-out time. */
var txLog=[];
function renderTxLog(){
  var el=$("txLogEl"); if(!el) return;
  if(!txLog.length){ el.innerHTML='<div class="tx-row"><span style="color:var(--muted)">No activity yet — place a bet and every step appears here.</span></div>'; return; }
  var html="";
  txLog.forEach(function(t){
    var cls=t.delta>0?"pos":(t.delta<0?"neg":"");
    html+='<div class="tx-row"><span>'+t.label+'</span><span class="mono" style="text-align:right;flex:none"><b class="'+cls+'">'+(t.delta===0?"—":signed(t.delta))+'</b><br><small style="color:var(--muted)">Bal '+fmt(t.bal)+'</small></span></div>';
  });
  el.innerHTML=html;
}
function logTx(label,delta){
  txLog.unshift({label:label,delta:delta,bal:balance});
  if(txLog.length>9) txLog.pop();
  renderTxLog();
}

/* ============ WALLET LEDGER (guide Prompt 1: idempotent seamless wallet) ============
   Every user bet writes a DEBIT with a unique transaction_uuid; every payout
   writes a CREDIT referencing that debit's UUID. Rollbacks and admin/bonus
   adjustments are separate types. Duplicate UUIDs are refused. */
var walletLedger=[]; var openDebits=[]; var perGame={}; var seenUuids={};
window.__ngOpenDebitTotal=function(){ var t=0; for(var i=0;i<openDebits.length;i++) t+=openDebits[i].amount||0; return Math.round(t*100)/100; };
function txUuid(){
  if(window.crypto&&crypto.randomUUID) return crypto.randomUUID();
  return "tx-"+Date.now().toString(16)+"-"+Math.floor(Math.random()*4294967295).toString(16);
}
function gameCode(){ return (typeof currentView!=="undefined"&&currentView)?currentView:"lobby"; }
function recordWallet(type,amount,game,refUuid,note){
  var e={uuid:txUuid(),type:type,amount:amount,balance_after:balance,game:game||gameCode(),ref:refUuid||null,note:note||"",time:new Date()};
  if(seenUuids[e.uuid]) return null; // idempotency guard
  seenUuids[e.uuid]=true;
  walletLedger.unshift(e);
  if(walletLedger.length>300) walletLedger.pop();
  if(window.__onWalletTx) window.__onWalletTx(e);
  return e;
}
function trackGameWager(game,amt){
  if(!perGame[game]) perGame[game]={wagered:0,paid:0,bets:0};
  perGame[game].wagered+=amt;
}
function trackGameSettle(game,amt,payout){
  if(!perGame[game]) perGame[game]={wagered:0,paid:0,bets:0};
  perGame[game].paid+=payout; perGame[game].bets++;
}

/* Every finished bet in any game funnels through here.
   amt = stake, payout = total returned to the player (0 = lost).
   IMPORTANT: payout is stake + profit, never profit alone — e.g. a ৳10
   bet cashed at 1.80× returns ৳18 = ৳10 stake back + ৳8 profit, so the
   balance rises by only ৳8 net. That is correct, not a deduction. */
function settleBet(amt,payout,isMine,game){window.__ngRoundActiveUntil=Math.min(window.__ngRoundActiveUntil||0,Date.now()+2500);
  var g=game||gameCode();
  if(isMine)for(var __ei=0;__ei<__edgeStack.length;__ei++)
    if(__edgeStack[__ei].game===g&&Math.abs(__edgeStack[__ei].amt-amt)<0.001){__edgeStack.splice(__ei,1);break;}
  if(isMine&&window.__ngSettle)window.__ngSettle(amt,payout,g);
  stats.paid+=payout; stats.settledAmt+=amt; stats.bets++;
  if(isMine){ myStats.returned+=payout; myStats.settledBet+=amt; }
  if(payout>0){ balance+=payout; $("balanceEl").textContent=fmt(balance); }
  if(isMine){
    trackGameSettle(g,amt,payout);
    var di=-1;
    for(var i=0;i<openDebits.length;i++){ if(openDebits[i].game===g&&Math.abs(openDebits[i].amount-amt)<0.001){ di=i; break; } }
    if(di<0) for(var j=0;j<openDebits.length;j++){ if(Math.abs(openDebits[j].amount-amt)<0.001){ di=j; break; } }
    var refU=di>=0?openDebits[di].uuid:null;
    if(di>=0) openDebits.splice(di,1);
    if(payout>0) recordWallet("CREDIT",payout,g,refU,"");
  }
  if(isMine){
    if(payout>0) logTx("🏆 Winning "+fmt(payout),payout);
    else logTx("✖ Bet lost — nothing returned (stake was taken when you bet)",0);
  }
  updateStatsUI();
}
function takeBet(inputEl){
  var amt=Math.round(parseFloat(inputEl.value)*100)/100;
  var cfg=window.__gameConfig&&window.__gameConfig[gameCode()];
  var cfgMin=cfg?parseFloat(cfg.min):NaN, cfgMax=cfg?parseFloat(cfg.max):NaN;
  var minBet=Math.max(isFinite(cfgMin)?cfgMin:0,window.__ngMinBet||10);
  if(isNaN(amt)||amt<=0||amt<minBet){ inputEl.value=minBet; toast((document.documentElement.lang==="bn"||localStorage.getItem("ng_lang")==="bn")?("সর্বনিম্ন বাজি ৳"+minBet):("Minimum bet ৳"+minBet)); return 0; }
  if(amt>20000){ toast("Maximum bet ৳20,000"); return 0; }
  if(amt>balance){ toast("ব্যালেন্স যথেষ্ট নয় — ওয়ালেট থেকে এজেন্টের কাছে ডিপোজিট রিকোয়েস্ট পাঠান"); return 0; }
  if(window.__rpBlock&&window.__rpBlock()) return 0;
  if(cfg){
    if(cfg.enabled===false){ toast("This game is disabled by the admin (Owner Panel → Game Config)"); return 0; }
    var isBuyCost=!!(inputEl.dataset&&String(inputEl.dataset.buyCost)==="1");
    if((isFinite(cfgMin)&&amt<cfgMin)||(!isBuyCost&&isFinite(cfgMax)&&amt>cfgMax)){ toast("Bet must be between ৳"+cfg.min+" and ৳"+cfg.max+" for this game (admin config)"); return 0; }
  }
  __edgeStack.push({game:gameCode(),amt:amt,edge:__liveEdge(),at:Date.now()});window.__ngRoundActiveUntil=Date.now()+120000;
  if(window.__ngBetStart)window.__ngBetStart(amt,gameCode());
  balance-=amt; $("balanceEl").textContent=fmt(balance);
  stats.wagered+=amt; myStats.wagered+=amt;
  trackGameWager(gameCode(),amt);
  var __d=recordWallet("DEBIT",-amt,gameCode(),null,"");
  if(__d) openDebits.push({uuid:__d.uuid,amount:amt,game:gameCode()});
  logTx("🎯 Bet placed — stake taken from your balance",-amt);
  updateStatsUI();
  return amt;
}
function banner(el,win,html){ el.className="result-banner show "+(win?"win":"lose"); el.innerHTML=html; }
function hideBanner(el){ el.className="result-banner"; el.innerHTML=""; }

/* ============ NAVIGATION ============ */
var currentView="lobby";
function showView(name){
  var target=$("view-"+name);
  if(!target){ toast("Game not found: "+name); return; }
  currentView=name;
  document.querySelectorAll(".view").forEach(function(v){v.classList.remove("active")});
  target.classList.add("active");
  window.scrollTo(0,0);
  if(window.__bgmRefresh)window.__bgmRefresh();
  if(name==="crash"){ sizeCanvas(); draw(); }
}
window.showView=showView;
document.querySelectorAll("[data-goto]").forEach(function(el){
  el.addEventListener("click",function(){ showView(el.getAttribute("data-goto")); });
});
$("logoHome").addEventListener("click",function(){ showView("lobby"); });
document.querySelectorAll(".chip[data-amt]").forEach(function(c){
  c.addEventListener("click",function(){ $(c.getAttribute("data-for")).value=c.getAttribute("data-amt"); });
});

/* ============ OWNER PANEL UI ============ */
function updateStatsUI(){
  $("stWagered").textContent=fmt0(stats.wagered);
  $("stPaid").textContent=fmt0(stats.paid);
  var profit=stats.settledAmt-stats.paid;
  var pEl=$("stProfit"); pEl.textContent=(profit<0?"−":"")+fmt0(Math.abs(profit));
  pEl.className="mono "+(profit>=0?"green":"red");
  $("stMargin").textContent=stats.settledAmt>0?(profit/stats.settledAmt*100).toFixed(1)+"%":"—";
  $("stBets").textContent=stats.bets;
  var mp=$("stMyPl"); mp.textContent=signed(myPl()); mp.style.color=myPl()>0?"var(--green)":(myPl()<0?"var(--red)":"#fff");
  $("stInPlay").textContent="⏳ "+fmt0(Math.max(0,stats.wagered-stats.settledAmt))+" in play — profit counts only once a bet settles (win paid or bet lost).";
  var plEl=$("myPlEl"); plEl.textContent=signed(myPl());
  plEl.style.color=myPl()>0?"var(--green)":(myPl()<0?"var(--red)":"#fff");
  var cMy=$("cmpMy"),cIn=$("cmpIn"),cOut=$("cmpOut"),cHouse=$("cmpHouse");
  if(cMy){ cMy.textContent=signed(myPl()); cMy.style.color=myPl()>0?"var(--green)":(myPl()<0?"var(--red)":"#fff"); }
  if(cIn) cIn.textContent=fmt0(stats.wagered);
  if(cOut) cOut.textContent=fmt0(stats.paid);
  if(cHouse){ cHouse.textContent=(profit<0?"−":"")+fmt0(Math.abs(profit)); cHouse.style.color=profit>=0?"var(--green)":"var(--red)"; }
  renderLedger();
}
function syncOwner(){
  $("edgeVal").textContent=parseFloat(edgeRange.value).toFixed(edgeRange.value%1?1:0);
  $("rtpEl").textContent=(100-parseFloat(edgeRange.value)).toFixed(1)+"%";
  $("capEl").textContent=capRange.value+"×";
}
edgeRange.addEventListener("input",function(){ syncOwner(); diceSync(); });
capRange.addEventListener("input",syncOwner);
syncOwner();
$("resetStatsBtn").addEventListener("click",function(){
  stats={wagered:0,paid:0,settledAmt:0,bets:0};
  myStats={wagered:0,returned:0,settledBet:0};
  crashLedgerReset(); updateStatsUI(); toast("Ledger reset");
});
$("simBtn").addEventListener("click",function(){
  var edge=houseEdge(),cap=capMult(),rounds=1000000,wagered=0,paid=0;
  for(var i=0;i<rounds;i++){
    var bet=50; wagered+=bet;
    var r=(i+0.5)/rounds,cp;
    if(r<edge) cp=1; else { cp=Math.floor(((1-edge)/(1-r))*100)/100; if(cp>cap)cp=cap; }
    if(cp>=2.00) paid+=bet*2;
  }
  var kept=wagered-paid;
  $("simWagered").textContent=fmt0(wagered);
  $("simPaid").textContent=fmt0(paid);
  $("simPaidPct").textContent=(paid/wagered*100).toFixed(1)+"%";
  $("simKept").textContent=fmt0(kept);
  $("simKeptPct").textContent=(kept/wagered*100).toFixed(1)+"%";
  $("simBarHouse").style.width=(kept/wagered*100)+"%";
  $("simBarPlayers").style.width=(paid/wagered*100)+"%";
  $("simNote").textContent="With a "+(edge*100).toFixed(1)+"% house edge, the house kept "+(kept/wagered*100).toFixed(1)+"% of everything wagered across the full 1,000,000-outcome sweep — exactly your set edge. Players still won about half their rounds at 2.00×; the edge wins on volume, not on any single round. Live play draws randomly, so real sessions wobble around this line and settle onto it over time.";
  $("simResults").classList.add("show");
  beep(740,0.15,"triangle");
});

/* ================================================================
   GAME 1 — PLANEX CRASH (red plane, dual bet panels)
================================================================ */
var multEl=$("multEl"),stageSub=$("stageSub"),countdownEl=$("countdownEl"),waitBar=$("waitBar"),
    historyEl=$("historyEl"),betsEl=$("betsEl"),roundEl=$("roundEl"),liveCount=$("liveCount"),
    payoutEl=$("payoutEl"),planeSvg=$("planeSvg");
var canvas=$("graph"),ctx=canvas.getContext("2d");
var cState="waiting", waitEnds=0, flyStart=0, crashPoint=1, currentMult=1;
var roundNo=0, history=Array.from({length:40},function(){var r=Math.random();return Math.max(1,Math.floor((0.97/(1-r))*100)/100)}), bots=[], points=[];
var roundSnap={wagered:0,paid:0,settled:0};
var ledgerRows=[];
var WAIT_MS=5000, GROWTH=0.16;
var panels=[
  {bet:null,autoBet:false,autoCash:false,input:$("betInput1"),auto:$("autoInput1"),btn:$("actionBtn1"),toggle:$("autoBetToggle1")},
  {bet:null,autoBet:false,autoCash:false,input:$("betInput2"),auto:$("autoInput2"),btn:$("actionBtn2"),toggle:$("autoBetToggle2")}
];
/* Smooth distribution: stratified deck of 20 uniform strata, shuffled.
   Same long-term distribution/RTP as pure random, but low (instant-crash)
   and high rounds are spread out instead of clustering into long
   all-loss / all-win streaks in auto mode. Global round sequence only —
   never per-player. */
var __smoothDeck=[];
function __smoothR(){
  if(!__smoothDeck.length){__smoothDeck=[];for(var i=0;i<20;i++)__smoothDeck.push(i);
    for(var j=19;j>0;j--){var k=Math.floor(Math.random()*(j+1)),t=__smoothDeck[j];__smoothDeck[j]=__smoothDeck[k];__smoothDeck[k]=t;}}
  return (__smoothDeck.pop()+Math.random())/20;
}
window.__ngSmoothR=__smoothR;
function genCrash(){
  var edge=houseEdge(), r=__smoothR();
  if(r<edge) return 1.00;
  var c=(1-edge)/(1-r);
  c=Math.floor(c*100)/100;
  if(c<1) c=1;
  if(c>capMult()) c=capMult();
  return c;
}
/* ============ PROVABLY FAIR CRASH (guide Prompt 2) ============
   Before betting closes: server seed is generated and its SHA-256 hash is
   published (commitment). Crash point = SHA-512(serverSeed + clientSeeds),
   first 13 hex chars (52-bit) -> x = h / 2^52 -> crash = (1-edge)/(1-x),
   floored to 2dp, min 1.00, capped. Seed is revealed after the crash so
   anyone can recompute it in the verifier below. */
var pf={seed:null,hash:null,clients:[],crash:null,ready:false,history:[]};
function pfHex(n){
  var a=new Uint8Array(n);
  if(window.crypto&&crypto.getRandomValues) crypto.getRandomValues(a);
  else for(var i=0;i<n;i++) a[i]=Math.floor(Math.random()*256);
  return Array.prototype.map.call(a,function(b){return ("0"+b.toString(16)).slice(-2)}).join("");
}
function pfDigest(algo,str){
  if(window.crypto&&crypto.subtle&&window.TextEncoder){
    return crypto.subtle.digest(algo,new TextEncoder().encode(str)).then(function(buf){
      return Array.prototype.map.call(new Uint8Array(buf),function(b){return ("0"+b.toString(16)).slice(-2)}).join("");
    }).catch(function(){ return null; });
  }
  return Promise.resolve(null);
}
function pfCrashFromHash(hx,edge){
  var h=parseInt(hx.slice(0,13),16);
  var x=h/Math.pow(2,52);
  if(x>=1) x=1-Math.pow(2,-52);
  /* smooth: deck chooses the stratum, hash chooses position inside it */
  if(typeof __smoothR==="function"){var __sr=__smoothR();x=(Math.floor(__sr*20)+(x*20%1))/20;}
  var c=(1-edge)/(1-x);
  c=Math.floor(c*100)/100;
  if(c<1) c=1;
  if(c>capMult()) c=capMult();
  return c;
}
function pfRender(){
  var fh=$("pfHashFull"); if(fh) fh.textContent=pf.hash||"…";
  var cl=$("pfClients"); if(cl) cl.textContent=pf.clients.length?pf.clients.join(" + "):"…";
  var st=$("pfStatus"); if(st) st.textContent=pf.ready?("✓ Committed — crash point locked BEFORE takeoff. Hash above was published first."):"Preparing commitment…";
}
function pfPrepare(){
  pf.seed=pfHex(32);
  pf.clients=["you-"+pfHex(4),"p1-"+pfHex(4),"p2-"+pfHex(4)];
  pf.ready=false; pf.crash=null; pf.hash=null;
  var sd=$("pfSeed"); if(sd) sd.textContent="— (revealed after the crash)";
  pfRender();
  var edge=__liveEdge(); pf.edge=edge; /* round snapshot: Admin change applies next round */
  Promise.all([pfDigest("SHA-256",pf.seed),pfDigest("SHA-512",pf.seed+pf.clients.join(""))]).then(function(r){
    pf.hash=r[0];
    if(r[1]){ pf.crash=pfCrashFromHash(r[1],edge); pf.ready=true; }
    pfRender();
  });
}
function pfReveal(){
  pf.history.unshift({round:roundNo,seed:pf.seed,crash:crashPoint});
  if(pf.history.length>6) pf.history.pop();
  var sd=$("pfSeed"); if(sd) sd.textContent=pf.seed||"—";
  var vs=$("vfSeed"); if(vs) vs.value=pf.seed||"";
  var vc=$("vfClients"); if(vc) vc.value=pf.clients.join(",");
  var list=$("pfHistory");
  if(list){
    list.innerHTML=pf.history.map(function(r){
      return '<div class="tx-row"><span>Round #'+r.round+' — crashed '+r.crash.toFixed(2)+'×</span><span class="mono" style="font-size:11px;color:var(--muted)">seed '+String(r.seed||"").slice(0,12)+'…</span></div>';
    }).join("");
  }
}
var botNames=["Mike***","Sara***","John***","Alex***","Emma***","Liam***","Oliv***","Noah***","Ava***","Zaid***","Rina***","Tom***","Arif***","Nabil***","Hasan***","Sumon***","Rakib***","Tanvir***","Shakil***","Imran***","Farhan***","Mehedi***","Sabbir***","Rifat***","Kamal***","Jamal***","Rubel***","Sajib***","Mamun***","Biplob***","Asif***","Naim***"];
function makeBots(){
  bots=[]; var n=26+Math.floor(Math.random()*7); var used={};
  for(var i=0;i<n;i++){
    var amt=[10,20,50,100,200,500,1000,2000,5000,10000,15000,20000][Math.floor(Math.random()*12)];
    var target=1.2+Math.random()*Math.random()*6;
    var nm=botNames[Math.floor(Math.random()*botNames.length)]; if(used[nm])nm=nm.slice(0,-3)+(10+Math.floor(Math.random()*89))+"***"; used[nm]=1; bots.push({name:nm,amount:amt,target:Math.floor(target*100)/100,cashed:false,cashMult:0,dead:false});
    stats.wagered+=amt;
  }
  renderBots();
}
var _rbLast=0,_rbTimer=null;
function renderBots(){
  /* coalesce live-bets DOM rebuilds during flight (32 rows innerHTML) */
  if(cState==="flying"&&currentView==="crash"){
    var _now=performance.now();
    if(_now-_rbLast<280){if(!_rbTimer)_rbTimer=setTimeout(function(){_rbTimer=null;_rbLast=0;renderBots();},290);return;}
    _rbLast=_now;
  }
  var html="";
  panels.forEach(function(p,idx){
    if(!p.bet) return;
    var b=p.bet,mr;
    if(b.cashedOut) mr='<span class="out">+'+fmt(b.amount*b.cashMult-b.amount)+'</span>';
    else if(cState==="crashed") mr='<span class="lost">-'+fmt(b.amount)+'</span>';
    else mr='<span style="color:var(--amber);font-weight:800">in flight…</span>';
    html+='<div class="bet-row" style="background:#1a1405"><span class="who" style="color:var(--amber);font-weight:800">★ YOU — BET '+(idx+1)+'</span><span class="amt mono">'+fmt(b.amount)+'</span>'+mr+'</div>';
  });
  bots.forEach(function(b){
    var right;
    if(b.cashed) right='<span class="out">'+b.cashMult.toFixed(2)+'× +'+fmt(b.amount*b.cashMult-b.amount)+'</span>';
    else if(b.dead) right='<span class="lost">-'+fmt(b.amount)+'</span>';
    else if(cState==="flying") right='<span style="color:var(--cyan);font-weight:700">'+currentMult.toFixed(2)+'×</span>';
    else right='<span style="color:var(--muted)">waiting</span>';
    html+='<div class="bet-row"><span class="who">'+b.name+'</span><span class="amt mono">'+fmt(b.amount)+'</span>'+right+'</div>';
  });
  betsEl.innerHTML=html||'<div class="bet-row"><span class="who">No bets yet</span></div>';
  var mine=panels.filter(function(p){return p.bet}).length;
  liveCount.textContent="("+(bots.length+mine)+" bets)"; var _ap=document.getElementById("avPlayers"); if(_ap)_ap.textContent=(bots.length+mine+137+((roundNo*37)%180)).toLocaleString("en-US");
}
var cvW=0,cvH=0,planeW=124,planeH=82,gradCache={};
function sizeCanvas(){
  var r=canvas.getBoundingClientRect(), d=Math.min(window.devicePixelRatio||1,1.5);
  if(r.width<10) return;
  cvW=r.width; cvH=r.height||216; gradCache={};
  canvas.width=cvW*d; canvas.height=cvH*d; ctx.setTransform(d,0,0,d,0,0);
  var lp=document.getElementById("planeSvg");
  if(lp&&lp.offsetWidth>10){planeW=lp.offsetWidth;planeH=lp.offsetHeight||planeW*0.66;}
}
window.addEventListener("resize",function(){ if(currentView==="crash"){ sizeCanvas(); draw(); } });
function draw(){
  if(!cvW) sizeCanvas();
  var W=cvW,H=cvH;
  if(W<10) return;
  ctx.clearRect(0,0,W,H);
  if(points.length<2){
    var _lp=document.getElementById("planeSvg"); if(_lp)planeSvg=_lp;
    planeSvg.style.opacity="1"; planeSvg.style.transform="translate(8px,"+Math.max(6,H-planeH-6)+"px) rotate(-4deg)";
    return;
  }
  var maxT=points[points.length-1].t, maxM=Math.max(2,points[points.length-1].m);
  /* Flight path (SI Dec21): plane starts bottom-LEFT and flies RIGHT and
     up along the curve across the full stage. Odds sit in a fixed
     top-center zone (CSS); the plane top is clamped below that zone
     (ty>=76) so plane/odds bboxes never overlap. */
  var fx0=16, topY=Math.max(128,H*0.46), baseY=H-30;
  var sx=(W-fx0-30)/Math.max(maxT,6), sy=(baseY-topY)/(maxM-1);
  function px(t){return fx0+t*sx}
  function py(m){return baseY-(m-1)*sy}
  var key=cState==="crashed"?"c":"f";
  if(!gradCache[key]){
    var fg=ctx.createLinearGradient(0,0,0,H);
    fg.addColorStop(0,key==="c"?"rgba(255,45,85,.98)":"rgba(255,20,60,.98)");
    fg.addColorStop(1,"rgba(190,0,45,.96)");
    var lg=ctx.createLinearGradient(0,H,W,0);
    lg.addColorStop(0,"#e4053c"); lg.addColorStop(1,key==="c"?"#ff3b5c":"#ff8a3d");
    gradCache[key]={f:fg,l:lg};
  }
  ctx.beginPath(); ctx.moveTo(fx0,H); ctx.lineTo(fx0,py(1));
  for(var i=0;i<points.length;i++) ctx.lineTo(px(points[i].t),py(points[i].m));
  ctx.lineTo(px(maxT),H); ctx.closePath();
  ctx.fillStyle=gradCache[key].f; ctx.fill();
  ctx.beginPath();
  for(var j=0;j<points.length;j++){var X=px(points[j].t),Y=py(points[j].m); if(j===0)ctx.moveTo(X,Y); else ctx.lineTo(X,Y);}
  ctx.strokeStyle="rgba(255,59,92,.28)"; ctx.lineWidth=8; ctx.lineJoin="round"; ctx.lineCap="round"; ctx.stroke();
  ctx.strokeStyle=gradCache[key].l; ctx.lineWidth=3.5; ctx.stroke();
  var last=points[points.length-1],LX=px(last.t),LY=py(last.m);
  var prev=points[Math.max(0,points.length-3)];
  var ang=Math.atan2(py(last.m)-py(prev.m),px(last.t)-px(prev.t))*180/Math.PI;
  if(cState==="crashed") ang=-24;
  var bob=Math.sin(performance.now()/240)*3;
  var tx=Math.max(14,Math.min(W-planeW-14,LX-planeW*0.82));
  var ty=Math.max(98,Math.min(H-planeH-4,LY-planeH*0.55+bob)); /* 98: rotated bbox top stays below odds zone */
  var op=1;
  if(cState==="crashed"&&window.__avCrashAt){ /* fly away to the right */
    var e=Math.min(1,(performance.now()-window.__avCrashAt)/900);
    tx+=e*e*(W*0.55); ty=Math.max(98,ty-e*26); op=1-e*0.85;
  }
  planeSvg.style.opacity=String(op);
  planeSvg.style.transform="translate("+tx.toFixed(1)+"px,"+ty.toFixed(1)+"px) rotate("+Math.max(-32,Math.min(38,ang)).toFixed(1)+"deg)";
}
function startWaiting(){
  cState="waiting"; roundNo++; roundEl.textContent="Round #"+roundNo;
  roundSnap={wagered:stats.wagered,paid:stats.paid,settled:stats.settledAmt};
  panels.forEach(function(p){p.bet=null});
  points=[]; currentMult=1;
  multEl.textContent="1.00×"; multEl.className="big-mult white mono";
  stageSub.textContent=avBn()?"পরের রাউন্ড শুরু হচ্ছে…":"NEXT ROUND STARTING…"; stageSub.className="stage-sub";
  countdownEl.style.display="inline-block";
  waitEnds=performance.now()+WAIT_MS;
  pfPrepare(); makeBots(); renderHistory(); updatePanelBtns(); updateStatsUI(); draw();
  panels.forEach(function(p){ if(p.autoBet||p.queued){p.queued=false;placePanelBet(p,true);} });
}
function startFlying(){
  var lp=document.getElementById("planeSvg"); if(lp)planeSvg=lp; sizeCanvas();
  cState="flying"; crashPoint=(pf.ready&&pf.crash)?pf.crash:genCrash(); flyStart=performance.now(); points=[{t:0,m:1}];
  countdownEl.style.display="none";
  stageSub.textContent=avBn()?"✈ প্লেন আকাশে — উড়ে যাওয়ার আগেই ক্যাশ আউট করুন!":"✈ PLANE IN THE AIR — CASH OUT BEFORE IT FLIES AWAY!"; stageSub.className="stage-sub";
  multEl.className="big-mult green mono";
  sfx("crash","takeoff");
  updatePanelBtns(); renderBots();
}
function doCrash(){
  cState="crashed"; currentMult=crashPoint;
  multEl.textContent=crashPoint.toFixed(2)+"×"; multEl.className="big-mult red mono";
  var lostMine=0,myParts=[];
  bots.forEach(function(b){ if(!b.cashed){b.dead=true; stats.settledAmt+=b.amount; stats.bets++;} });
  panels.forEach(function(p,idx){
    if(p.bet && !p.bet.cashedOut){
      lostMine+=p.bet.amount; myParts.push("Bet "+(idx+1)+" −"+fmt(p.bet.amount));
      settleBet(p.bet.amount,0,true,"crash");
    } else if(p.bet){
      myParts.push("Bet "+(idx+1)+" +"+fmt(p.bet.amount*p.bet.cashMult-p.bet.amount));
    }
  });
  sfx("crash","flyaway",{lost:lostMine>0});
  stageSub.textContent=avBn()?("✈ উড়ে গেছে "+crashPoint.toFixed(2)+"×"+(lostMine>0?" — হারলেন "+fmt(lostMine):"")):("✈ PLANE FLEW AWAY AT "+crashPoint.toFixed(2)+"×"+(lostMine>0?" — YOU LOST "+fmt(lostMine):""));
  stageSub.className="stage-sub lose";
  if(lostMine>0) toast("Plane flew away at "+crashPoint.toFixed(2)+"× — "+fmt(lostMine)+" lost");
  var rIn=stats.wagered-roundSnap.wagered, rOut=stats.paid-roundSnap.paid;
  ledgerRows.unshift({round:roundNo,crash:crashPoint,my:myParts.length?myParts.join(" · "):"—",inn:rIn,out:rOut,profit:(stats.settledAmt-roundSnap.settled)-rOut});
  if(ledgerRows.length>12) ledgerRows.pop();
  pfReveal();
  history.unshift(crashPoint); if(history.length>60) history.pop();
  renderHistory(); renderBots(); updatePanelBtns(); updateStatsUI();
  window.__avCrashAt=performance.now();
  (function fly(){ if(cState==="crashed"&&performance.now()-window.__avCrashAt<950){draw();requestAnimationFrame(fly);} })();
  payoutEl.textContent="৳0.00";
  var pb2=$("payoutBreakEl"); if(pb2) pb2.textContent="";
  draw();
  setTimeout(startWaiting,3200);
}
function cashOutPanel(p,isAuto){
  if(!p.bet||p.bet.cashedOut||cState!=="flying") return;
  if(currentMult>crashPoint) return; // round already past crash point (tab was throttled)
  p.bet.cashedOut=true; p.bet.cashMult=Math.floor(currentMult*100)/100;
  var win=p.bet.amount*p.bet.cashMult;
  var profit=win-p.bet.amount;
  settleBet(p.bet.amount,win,true,"crash");
  stageSub.textContent=avBn()?("✅ ক্যাশ আউট "+p.bet.cashMult.toFixed(2)+"× — ফেরত "+fmt(win)):("✅ CASHED OUT AT "+p.bet.cashMult.toFixed(2)+"× — RETURNED "+fmt(win));
  stageSub.className="stage-sub win";
  sfx("crash","cashout");
  toast((isAuto?"Auto cash out! ":"Cashed out! ")+fmt(win)+" back — profit "+signed(profit));
  renderBots(); updatePanelBtns();
}
function placePanelBet(p,silent){
  if(window.__ngAuthKnown===false) return false;
  if(silent&&!window.__ngUser) return false;
  var amt=parseFloat(p.input.value);
  var __minB=Math.max(window.__ngMinBet||10,(window.__gameConfig&&window.__gameConfig.crash&&parseFloat(window.__gameConfig.crash.min))||0);
  if(isNaN(amt)||amt<__minB){ p.input.value=__minB; if(!silent) toast(avBn()?("সর্বনিম্ন বাজি ৳"+__minB):("Minimum bet ৳"+__minB)); updatePanelBtns(); return false; }
  if(amt>balance){ if(!silent) toast("ব্যালেন্স যথেষ্ট নয় — ওয়ালেট থেকে এজেন্টের কাছে ডিপোজিট রিকোয়েস্ট পাঠান"); return false; }
  if(window.__rpBlock&&window.__rpBlock()){ if(!silent) toast("Responsible-play break/limit is active — betting paused"); return false; }
  var ccfg=window.__gameConfig&&window.__gameConfig.crash;
  if(ccfg){
    if(ccfg.enabled===false){ if(!silent) toast("Crash is disabled by the admin (Owner Panel → Game Config)"); return false; }
    if(amt<ccfg.min||amt>ccfg.max){ if(!silent) toast("Crash bet must be between ৳"+ccfg.min+" and ৳"+ccfg.max+" (admin config)"); return false; }
  }
  window.__ngRoundActiveUntil=Date.now()+120000;if(window.__ngBetStart)window.__ngBetStart(amt,"crash"); /* server debits + edge snapshot */
  balance-=amt; $("balanceEl").textContent=fmt(balance);
  p.bet={amount:amt,cashedOut:false,cashMult:0,debitUuid:null,edge:(pf.edge!=null?pf.edge:__liveEdge())};
  stats.wagered+=amt; myStats.wagered+=amt;
  trackGameWager("crash",amt);
  var __cd=recordWallet("DEBIT",-amt,"crash",null,"Crash bet "+(panels.indexOf(p)+1));
  if(__cd){openDebits.push({uuid:__cd.uuid,amount:amt,game:"crash"});p.bet.debitUuid=__cd.uuid;}
  logTx("🎯 Crash bet "+(panels.indexOf(p)+1)+" placed — stake taken from your balance",-amt);
  beep(660,0.1,"triangle");
  if(!silent) toast("Bet placed: "+fmt(amt));
  renderBots(); updatePanelBtns(); updateStatsUI();
  return true;
}
function avBn(){return (document.documentElement.lang||"")==="bn"||localStorage.getItem("ng_lang")==="bn";}
function avAmt(v){return (Math.round(v*100)/100).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g,",")+" BDT";}
function updatePanelBtns(){
  var bn=avBn();
  panels.forEach(function(p){
    var main,sub,cls,dis=false,amt=parseFloat(p.input.value)||0;
    if(cState==="waiting"){
      if(p.bet){ main=bn?"বাতিল":"Cancel"; sub=avAmt(p.bet.amount); cls="btn action-btn av-cancel"; }
      else { main=bn?"বেট":"Bet"; sub=avAmt(amt); cls="btn action-btn av-bet"; }
    } else if(cState==="flying"){
      if(p.bet && !p.bet.cashedOut){ main=bn?"ক্যাশ আউট":"Cash Out"; sub=avAmt(p.bet.amount*currentMult); cls="btn action-btn av-cash"; }
      else if(p.bet){ main=bn?"ক্যাশ আউট হয়েছে":"Cashed Out"; sub=p.bet.cashMult.toFixed(2)+"\u00d7"; cls="btn action-btn av-done"; dis=true; }
      else if(p.queued){ main=bn?"কিউতে আছে \u2713":"Queued \u2713"; sub=bn?"বাতিল করতে ট্যাপ করুন":"Tap to cancel"; cls="btn action-btn av-queue"; }
      else { main=bn?"পরের বেট":"Bet Next Round"; sub=avAmt(amt); cls="btn action-btn av-next"; }
    } else {
      main=bn?"উড়ে গেছে":"Flew Away"; sub=bn?"পরের রাউন্ড আসছে":"Next round soon"; cls="btn action-btn av-flew"; dis=true;
    }
    var key=main+"|"+sub+"|"+cls;
    if(p._btnKey!==key){ p._btnKey=key; p.btn.innerHTML='<span class="ab-main">'+main+'</span><span class="ab-amt">'+sub+'</span>'; p.btn.className=cls; }
    p.btn.disabled=dis;
  });
}
panels.forEach(function(p){
  if(p.toggle&&!p.toggle.querySelector(".toggle-knob")){var kb=document.createElement("span");kb.className="toggle-knob";p.toggle.appendChild(kb);}
  p.btn.addEventListener("click",function(){
    if(cState==="waiting"&&!p.bet) placePanelBet(p,false);
    else if(cState==="waiting"&&p.bet){ /* standard cancel before takeoff: full refund */
      var amt=p.bet.amount; balance+=amt; $("balanceEl").textContent=fmt(balance);
      stats.wagered-=amt; myStats.wagered-=amt;
      for(var i=openDebits.length-1;i>=0;i--){if(openDebits[i].uuid===p.bet.debitUuid)openDebits.splice(i,1);}
      recordWallet("CREDIT",amt,"crash",null,"Crash bet cancelled before takeoff — refund"); if(window.__ngCancelBet)window.__ngCancelBet(amt,"crash");
      logTx("↩ Crash bet cancelled before takeoff — refund "+fmt(amt),amt);
      p.bet=null; toast("Bet cancelled — "+fmt(amt)+" refunded"); updatePanelBtns(); updateStatsUI();
    }
    else if(cState==="flying"&&p.bet) cashOutPanel(p,false);
    else if(cState==="flying"&&!p.bet){ p.queued=!p.queued; toast(p.queued?"Queued for next round":"Queue cancelled"); updatePanelBtns(); }
  });
  p.toggle.addEventListener("click",function(){
    p.autoBet=!p.autoBet; p.toggle.classList.toggle("on",p.autoBet); if(p.savePrefs)p.savePrefs();
    toast(p.autoBet?"Auto-bet ON for this panel":"Auto-bet OFF for this panel");
    if(p.autoBet&&cState==="waiting"&&!p.bet) placePanelBet(p,true);
  });
});
/* auto cash-out toggle + odds preset selection, persisted per panel */
panels.forEach(function(p,idx){
  var key="ng_panel"+(idx+1), prefs={};
  try{prefs=JSON.parse(localStorage.getItem(key)||"{}")}catch(e){}
  p.savePrefs=function(){try{localStorage.setItem(key,JSON.stringify({autoBet:p.autoBet,autoCash:p.autoCash,odds:p.auto.value}))}catch(e){}};
  if(prefs.odds)p.auto.value=prefs.odds;
  p.autoBet=!!prefs.autoBet; p.toggle.classList.toggle("on",p.autoBet);
  p.autoCash=!!prefs.autoCash;
  var bn=(document.documentElement.lang||"").indexOf("bn")===0;
  var lbl=p.auto.previousElementSibling;
  if(lbl&&lbl.tagName==="LABEL")lbl.style.display="none";
  var row=document.createElement("div"); row.className="switch-row auto-cash-row";
  row.innerHTML='<span data-en="Auto cash-out" data-bn="অটো ক্যাশ-আউট">'+(bn?"অটো ক্যাশ-আউট":"Auto cash-out")+'</span><button type="button" class="toggle" aria-label="Toggle auto cash-out '+(idx+1)+'"><span class="toggle-knob"></span></button>';
  p.auto.parentNode.insertBefore(row,p.auto);
  var ct=row.querySelector(".toggle");
  var presets=document.createElement("div"); presets.className="odds-presets";
  presets.innerHTML=[1.5,2,3,5,10].map(function(v){return '<button type="button" data-odds="'+v+'">'+v+'×</button>'}).join("");
  p.auto.parentNode.insertBefore(presets,p.auto.nextSibling);
  function sync(){
    ct.classList.toggle("on",p.autoCash);
    p.auto.disabled=!p.autoCash;
    presets.querySelectorAll("button").forEach(function(b){
      b.classList.toggle("sel",p.autoCash&&parseFloat(b.getAttribute("data-odds"))===parseFloat(p.auto.value));
    });
  }
  ct.addEventListener("click",function(){p.autoCash=!p.autoCash;sync();p.savePrefs();
    toast(p.autoCash?"Auto cash-out ON":"Auto cash-out OFF");});
  presets.querySelectorAll("button").forEach(function(b){
    b.addEventListener("click",function(){p.auto.value=b.getAttribute("data-odds");p.autoCash=true;sync();p.savePrefs();});
  });
  p.auto.addEventListener("input",function(){sync();p.savePrefs();});
  var abRow=p.toggle.closest(".switch-row"), abSpan=abRow?abRow.querySelector("span"):null;
  if(abSpan){abSpan.setAttribute("data-en","Auto-bet");abSpan.setAttribute("data-bn","অটো বেট");abSpan.textContent=bn?"অটো বেট":"Auto-bet";}
  sync();
});

/* ===== Aviator easy bet panels (reference layout, original) ===== */
(function(){
  var bn=avBn();
  var stage=document.querySelector("#view-crash .stage");
  function killLobby(){document.querySelectorAll(".av-lobby,.lobby-btn,.float-lobby,#floatLobby,[data-lobby-btn]").forEach(function(el){el.remove();});
    document.querySelectorAll("#view-crash .stage button").forEach(function(b){var t=(b.textContent||"").trim(); if(/^(⌂\s*)?(Lobby|লবি)$/.test(t))b.remove();});}
  killLobby(); setInterval(killLobby,3000);
  if(stage&&!stage.querySelector(".av-players")){
    var pc=document.createElement("div"); pc.className="av-players"; pc.id="avPlayers"; pc.textContent="0";
    stage.appendChild(pc);
  }
  panels.forEach(function(p,idx){
    var panel=p.btn.closest(".betpanel"); if(!panel||panel.classList.contains("av-panel"))return;
    panel.classList.add("av-panel");
    var h3=panel.querySelector("h3"); if(h3)h3.remove();
    var tabs=document.createElement("div"); tabs.className="av-tabs";
    tabs.innerHTML='<button type="button" class="av-tab on" data-tab="bet"><span data-en="Bet" data-bn="বেট">'+(bn?"বেট":"Bet")+'</span></button><button type="button" class="av-tab" data-tab="auto"><span data-en="Auto" data-bn="অটো">'+(bn?"অটো":"Auto")+'</span></button>';
    var body=document.createElement("div"); body.className="av-body";
    var left=document.createElement("div"); left.className="av-left";
    var betPane=document.createElement("div"); betPane.className="av-pane av-pane-bet";
    var autoPane=document.createElement("div"); autoPane.className="av-pane av-pane-auto"; autoPane.style.display="none";
    var stepper=document.createElement("div"); stepper.className="av-stepper";
    var minus=document.createElement("button"); minus.type="button"; minus.className="av-step"; minus.textContent="−";
    var plus=document.createElement("button"); plus.type="button"; plus.className="av-step"; plus.textContent="+";
    var inputWrap=p.input.closest(".input-row")||p.input;
    stepper.appendChild(minus); stepper.appendChild(p.input); stepper.appendChild(plus);
    if(inputWrap!==p.input&&inputWrap.parentNode)inputWrap.remove();
    betPane.appendChild(stepper);
    var chips=document.createElement("div"); chips.className="av-chips";
    [100,200,500,1000,5000].forEach(function(v){
      var c=document.createElement("button"); c.type="button"; c.className="av-chip";
      c.textContent=v.toLocaleString("en-US");
      c.addEventListener("click",function(){p.input.value=v; p.input.dispatchEvent(new Event("input",{bubbles:true})); updatePanelBtns();});
      chips.appendChild(c);
    });
    betPane.appendChild(chips);
    var oldChips=panel.querySelector(".chip-row"); if(oldChips)oldChips.remove();
    var quick=panel.querySelector(".px-betquick"); if(quick)quick.remove();
    /* auto controls: existing switch rows, odds presets, auto input */
    panel.querySelectorAll(".switch-row").forEach(function(r){autoPane.appendChild(r);});
    var presets=panel.querySelector(".odds-presets"); if(presets)autoPane.appendChild(presets);
    autoPane.appendChild(p.auto);
    panel.querySelectorAll("label").forEach(function(l){l.remove();});
    left.appendChild(betPane); left.appendChild(autoPane);
    body.appendChild(left); body.appendChild(p.btn);
    panel.appendChild(tabs); panel.appendChild(body);
    tabs.querySelectorAll(".av-tab").forEach(function(t){
      t.addEventListener("click",function(){
        tabs.querySelectorAll(".av-tab").forEach(function(x){x.classList.toggle("on",x===t);});
        var auto=t.getAttribute("data-tab")==="auto";
        betPane.style.display=auto?"none":""; autoPane.style.display=auto?"":"none";
      });
    });
    function step(dir){
      var v=parseFloat(p.input.value)||0, st=v<100?5:(v<1000?50:500);
      v=Math.max(window.__ngMinBet||10,Math.round((v+dir*st)*100)/100); p.input.value=v;
      p.input.dispatchEvent(new Event("input",{bubbles:true})); updatePanelBtns();
    }
    minus.addEventListener("click",function(){step(-1);});
    plus.addEventListener("click",function(){step(1);});
    p.input.addEventListener("input",updatePanelBtns);
  });
  updatePanelBtns();
  var _avLang=bn;
  setInterval(function(){
    var nowBn=avBn(); if(nowBn===_avLang)return; _avLang=nowBn;
    document.querySelectorAll("#view-crash .av-tab span").forEach(function(e){e.textContent=nowBn?e.getAttribute("data-bn"):e.getAttribute("data-en");});
    panels.forEach(function(p){p._btnKey=null;}); updatePanelBtns();
  },700);
})();
function renderHistory(){
  var expanded=historyEl.classList.contains("expanded");
  var html='<div class="hist-odds">';
  history.slice(0,30).forEach(function(h){
    var cls=h<2?"low":(h<10?"mid":"high");
    html+='<span class="odds '+cls+'">'+h.toFixed(2)+'×</span>';
  });
  html+='</div><button type="button" class="hist-expand" aria-label="Expand round history" aria-expanded="'+expanded+'">'+(expanded?"⌃":"⌄")+'</button>';
  historyEl.innerHTML=html;
  historyEl.onclick=null;
  var btn=historyEl.querySelector(".hist-expand");
  if(btn)btn.onclick=function(ev){ev.stopPropagation();historyEl.classList.toggle("expanded");renderHistory();};
}
function renderLedger(){
  var body=$("ledgerBody"); if(!body) return;
  var html="";
  var liveIn=stats.wagered-roundSnap.wagered, liveOut=stats.paid-roundSnap.paid;
  var liveSettled=stats.settledAmt-roundSnap.settled;
  var liveProfit=liveSettled-liveOut;
  var myLiveParts=[];
  panels.forEach(function(p,idx){
    if(p.bet) myLiveParts.push("Bet "+(idx+1)+(p.bet.cashedOut?(" +"+fmt(p.bet.amount*p.bet.cashMult-p.bet.amount)+" @ "+p.bet.cashMult.toFixed(2)+"×"):(" "+fmt(p.bet.amount)+" in flight")));
  });
  if(cState==="crashed"){
    html+='<tr class="live-row"><td colspan="6">✈ Round #'+roundNo+' finished — next round starting…</td></tr>';
  } else if(roundNo>0){
    html+='<tr class="live-row"><td>#'+roundNo+' LIVE</td><td>—</td><td>'+(myLiveParts.length?myLiveParts.join(" · "):"—")+'</td><td class="num mono">'+fmt0(liveIn)+'</td><td class="num mono">'+fmt0(liveOut)+'</td><td class="num mono">'+(liveSettled>0?signed(liveProfit):"—")+'</td></tr>';
  }
  if(!ledgerRows.length){
    html+='<tr><td colspan="6" style="color:var(--muted)">No finished rounds yet — play a round in New Aviator and it will appear here.</td></tr>';
  }
  ledgerRows.forEach(function(r){
    html+='<tr><td>#'+r.round+'</td><td class="mono">'+r.crash.toFixed(2)+'×</td><td class="mono">'+r.my+'</td><td class="num mono">'+fmt0(r.inn)+'</td><td class="num mono">'+fmt0(r.out)+'</td><td class="num mono '+(r.profit>=0?"pos":"neg")+'">'+signed(r.profit)+'</td></tr>';
  });
  body.innerHTML=html;
  var tIn=0,tOut=0; ledgerRows.forEach(function(r){tIn+=r.inn;tOut+=r.out});
  $("ledTotIn").textContent=fmt0(tIn);
  $("ledTotOut").textContent=fmt0(tOut);
  var tp=$("ledTotProfit"); tp.textContent=signed(tIn-tOut); tp.style.color=(tIn-tOut)>=0?"var(--green)":"var(--red)";
}
function crashLedgerReset(){ ledgerRows=[]; history=[]; renderHistory(); }
var _lastDom=0,_lastBtn=0,_lastMult="";
function crashLoop(now){
  if(currentView!=="crash")sfxLoopStop("crash");
  if(cState==="waiting"){
    var left=Math.max(0,waitEnds-now);
    if(currentView==="crash"&&now-_lastDom>100){
      _lastDom=now;
      countdownEl.textContent=avBn()?((left/1000).toFixed(1)+" সেকেন্ডে শুরু — বেট করুন"):("Starting in "+(left/1000).toFixed(1)+"s — place your bet");
      waitBar.style.transform="scaleX("+(1-left/WAIT_MS).toFixed(3)+")"; draw();
    }
    if(left<=0){ waitBar.style.transform="scaleX(0)"; startFlying(); }
  } else if(cState==="flying"){
    var t=(now-flyStart)/1000;
    currentMult=Math.exp(GROWTH*t);
    if(!points.length||t-points[points.length-1].t>=0.045) points.push({t:t,m:currentMult});
    if(points.length>260) points.shift();
    var pot=0,anyOpen=false;
    panels.forEach(function(p){
      if(!p.bet) return;
      var autoTarget=p.autoCash?parseFloat(p.auto.value):NaN;
      if(!p.bet.cashedOut&&!isNaN(autoTarget)&&autoTarget>=1.01&&autoTarget<=crashPoint&&currentMult>=autoTarget){ currentMult=Math.min(currentMult,autoTarget); cashOutPanel(p,true); currentMult=Math.exp(GROWTH*t); }
      if(!p.bet.cashedOut){ anyOpen=true; pot+=p.bet.amount*currentMult; }
    });
    var changed=false;
    bots.forEach(function(b){
      if(!b.cashed&&!b.dead&&currentMult>=b.target&&b.target<crashPoint){
        b.cashed=true; b.cashMult=b.target;
        stats.paid+=b.amount*b.target; stats.settledAmt+=b.amount; stats.bets++;
        changed=true;
      }
    });
    if(currentView==="crash"){
      var mt=currentMult.toFixed(2)+"×";
      if(mt!==_lastMult){_lastMult=mt;multEl.textContent=mt;}
      if(changed){ renderBots(); updateStatsUI(); }
      if(anyOpen&&now-_lastBtn>150){
        _lastBtn=now;
        payoutEl.textContent=fmt(pot); updatePanelBtns();
        var pb=$("payoutBreakEl"); if(pb) pb.textContent="Total winning: "+fmt(pot);
      }
      draw();
    } else if(changed){ updateStatsUI(); }
    if(currentMult>=crashPoint) doCrash();
  }
  requestAnimationFrame(crashLoop);
}

/* ================================================================
   GAME 2 — MINES
================================================================ */
var mines={active:false,bet:0,mines:3,bombs:{},revealed:0,mult:1,edge:null,cooldownUntil:0};
var minesGrid=$("minesGrid"),minesBtn=$("minesBtn"),minesBanner=$("minesBanner");
function comb(n,k){ if(k<0||k>n) return 0; k=Math.min(k,n-k); var r=1; for(var i=0;i<k;i++) r=r*(n-i)/(i+1); return r; }
function minesMult(revealed){
  if(revealed<=0) return 1;
  var edge=mines.edge!=null?mines.edge:houseEdge();
  return Math.min(25000,comb(25,revealed)/comb(25-mines.mines,revealed)*(1-edge));
}
function minesSettleCooldown(){
  mines.cooldownUntil=Date.now()+600;
  setTimeout(minesUI,610);
}
function buildMinesGrid(){
  minesGrid.innerHTML="";
  for(var i=0;i<25;i++){
    (function(idx){
      var b=document.createElement("button");
      b.className="tile"; b.setAttribute("aria-label","Tile "+(idx+1));
      b.innerHTML=NGSYM(1,14,"ngsym-hidden");
      b.addEventListener("click",function(){ minesPick(idx,b); });
      minesGrid.appendChild(b);
    })(i);
  }
}
function minesUI(){
  if(mines.active){
    var tiles=minesGrid.children;
    for(var i=0;i<tiles.length;i++) tiles[i].disabled=false;
    $("minesStatus").textContent=mines.revealed+" gems found · "+mines.mines+" bombs hidden";
    $("minesNext").textContent=fmt(mines.bet*minesMult(mines.revealed+1));
    $("minesCash").textContent=fmt(mines.bet*minesMult(mines.revealed));
    minesBtn.textContent=mines.revealed>0?("CASH OUT "+fmt(mines.bet*minesMult(mines.revealed))):"CASH OUT (NOTHING YET)";
    minesBtn.className="btn btn-amber action-btn"; minesBtn.disabled=mines.revealed===0;
    $("minesBet").disabled=true; $("minesCount").disabled=true;
  } else {
    $("minesStatus").textContent="Place a bet to start";
    $("minesNext").textContent="৳0.00"; $("minesCash").textContent="৳0.00";
    minesBtn.textContent="START GAME"; minesBtn.className="btn btn-green action-btn"; minesBtn.disabled=Date.now()<mines.cooldownUntil;
    $("minesBet").disabled=false; $("minesCount").disabled=false;
  }
}
function minesRevealAll(hitIdx){
  var tiles=minesGrid.children;
  for(var i=0;i<tiles.length;i++){
    var t=tiles[i]; t.disabled=true;
    if(mines.bombs[i]){
      t.innerHTML=NGSYM(3,12);
      t.className="tile boom"+(i===hitIdx?"":" dim");
    } else if(!t.classList.contains("open")){
      t.innerHTML=NGSYM(3,13,"ngsym-hidden");
      t.className="tile dim";
    }
  }
}
function minesPick(idx,el){
  if(!mines.active) return;
  if(el.classList.contains("open")) return;
  if(mines.bombs[idx]){
    el.innerHTML=NGSYM(3,12);
    el.className="tile boom";
    sfx("mines","bomb");
    settleBet(mines.bet,0,true);
    minesSettleCooldown();
    banner(minesBanner,false,"💥 BOOM! You hit a bomb and lost "+fmt(mines.bet)+". The full board is revealed above.");
    mines.active=false;
    minesRevealAll(idx);
    minesUI();
    toast("Bomb! Lost "+fmt(mines.bet));
    return;
  }
  mines.revealed++;
  el.innerHTML=NGSYM(3,13);
  el.className="tile open";
  sfx("mines","reveal",{step:mines.revealed});
  if(mines.revealed>=25-mines.mines){
    var pay=Math.floor(mines.bet*minesMult(mines.revealed)*100)/100;
    settleBet(mines.bet,pay,true);
    minesSettleCooldown();
    banner(minesBanner,true,"💎 PERFECT BOARD! Every safe tile found — you got back "+fmt(pay)+" ("+minesMult(mines.revealed).toFixed(2)+"×)");
    mines.active=false; minesRevealAll(-1); minesUI();
    toast("Perfect board! +"+fmt(pay));
    return;
  }
  minesUI();
}
minesBtn.addEventListener("click",function(){
  if(mines.active){
    if(mines.revealed===0) return;
    var pay=Math.floor(mines.bet*minesMult(mines.revealed)*100)/100;
    settleBet(mines.bet,pay,true);
    minesSettleCooldown();
    banner(minesBanner,true,"✅ Cashed out "+fmt(pay)+" at "+minesMult(mines.revealed).toFixed(2)+"× after "+mines.revealed+" gems");
    beep(880,0.18,"triangle");
    mines.active=false; minesRevealAll(-1); minesUI();
    toast("Mines: "+fmt(pay)+" back — profit "+signed(pay-mines.bet));
    return;
  }
  if(Date.now()<mines.cooldownUntil) return;
  var amt=takeBet($("minesBet")); if(!amt) return;
  mines.bet=amt; mines.edge=houseEdge(); mines.mines=parseInt($("minesCount").value,10);
  mines.bombs={}; mines.revealed=0;
  var placed=0;
  while(placed<mines.mines){ var r=Math.floor(Math.random()*25); if(!mines.bombs[r]){ mines.bombs[r]=true; placed++; } }
  mines.active=true;
  hideBanner(minesBanner);
  buildMinesGrid(); minesUI();
  beep(660,0.1,"triangle");
});
buildMinesGrid();

/* ================================================================
   GAME 3 — ROULETTE (15 pockets)
================================================================ */
var wheelOrder=[0,8,1,9,2,10,3,11,4,12,5,13,6,14,7]; // pocket number at each segment; 0 green, 1-7 red, 8-14 black
function pocketColor(n){ return n===0?"green":(n<=7?"red":"black"); }
(function buildWheel(){
  var svg=$("wheelSvg"), NS="http://www.w3.org/2000/svg", html="";
  var seg=360/wheelOrder.length;
  for(var i=0;i<wheelOrder.length;i++){
    var n=wheelOrder[i], col=pocketColor(n);
    var fill=col==="green"?"#0f8a4d":(col==="red"?"#c21030":"#232c47");
    var a0=(i*seg-90)*Math.PI/180, a1=((i+1)*seg-90)*Math.PI/180, R=148, r0=104;
    var x0=150+R*Math.cos(a0), y0=150+R*Math.sin(a0), x1=150+R*Math.cos(a1), y1=150+R*Math.sin(a1);
    var x2=150+r0*Math.cos(a1), y2=150+r0*Math.sin(a1), x3=150+r0*Math.cos(a0), y3=150+r0*Math.sin(a0);
    html+='<path d="M'+x0.toFixed(1)+' '+y0.toFixed(1)+' A'+R+' '+R+' 0 0 1 '+x1.toFixed(1)+' '+y1.toFixed(1)+' L'+x2.toFixed(1)+' '+y2.toFixed(1)+' A'+r0+' '+r0+' 0 0 0 '+x3.toFixed(1)+' '+y3.toFixed(1)+' Z" fill="'+fill+'" stroke="#0a0f1e" stroke-width="2"/>';
    var am=((i+0.5)*seg-90)*Math.PI/180, tx=150+126*Math.cos(am), ty=150+126*Math.sin(am);
    html+='<text x="'+tx.toFixed(1)+'" y="'+ty.toFixed(1)+'" fill="#fff" font-size="15" font-weight="700" text-anchor="middle" dominant-baseline="middle" transform="rotate('+((i+0.5)*seg).toFixed(1)+' '+tx.toFixed(1)+' '+ty.toFixed(1)+')">'+n+'</text>';
  }
  html+='<circle cx="150" cy="150" r="100" fill="#0e1424" stroke="#ffb020" stroke-width="3"/>';
  html+='<text x="150" y="143" text-anchor="middle" class="wheel-center-label">ROULETTE</text>';
  html+='<text x="150" y="165" text-anchor="middle" fill="#8b96b3" font-size="11" font-weight="700">GREEN PAYS 14×</text>';
  svg.innerHTML=html;
})();
var rouletteChoice="red", rouletteSpinning=false, wheelAngle=0;
function rouletteSelect(c){
  rouletteChoice=c;
  $("roptRed").className="bet-opt"+(c==="red"?" sel-red":"");
  $("roptGreen").className="bet-opt"+(c==="green"?" sel-green":"");
  $("roptBlack").className="bet-opt"+(c==="black"?" sel-black":"");
}
$("roptRed").addEventListener("click",function(){rouletteSelect("red")});
$("roptGreen").addEventListener("click",function(){rouletteSelect("green")});
$("roptBlack").addEventListener("click",function(){rouletteSelect("black")});
$("rouletteBtn").addEventListener("click",function(){
  if(rouletteSpinning) return;
  var amt=takeBet($("rouletteBet")); if(!amt) return;
  rouletteSpinning=true;
  var btn=$("rouletteBtn"); btn.disabled=true; btn.textContent="SPINNING…";
  hideBanner($("rouletteBanner"));
  var winIdx=Math.floor(Math.random()*wheelOrder.length);
  var seg=360/wheelOrder.length;
  var targetMod=(360-((winIdx+0.5)*seg))%360;
  var currentMod=((wheelAngle%360)+360)%360;
  var delta=((targetMod-currentMod)+360)%360;
  wheelAngle+=360*6+delta;
  var wheel=$("wheelSvg");
  wheel.style.transform="rotate("+wheelAngle+"deg)";
  beep(520,0.12,"triangle");
  setTimeout(function(){
    var n=wheelOrder[winIdx], col=pocketColor(n);
    var mult=(col==="green"?14:2)*window.__pxScale(0.9333);
    if(col===rouletteChoice){
      var pay=amt*mult;
      settleBet(amt,pay,true);
      banner($("rouletteBanner"),true,"🎉 Ball landed on "+n+" ("+col.toUpperCase()+") — you got back "+fmt(pay)+" ("+mult.toFixed(2)+"×) = "+fmt(amt)+" stake back + "+fmt(pay-amt)+" profit!");
      beep(880,0.18,"triangle"); setTimeout(function(){beep(1174,0.22,"triangle")},120);
      toast("Roulette: "+fmt(pay)+" back — profit "+signed(pay-amt));
    } else {
      settleBet(amt,0,true);
      banner($("rouletteBanner"),false,"Ball landed on "+n+" ("+col.toUpperCase()+") — your "+rouletteChoice.toUpperCase()+" bet lost "+fmt(amt)+".");
      beep(160,0.3,"sawtooth");
    }
    rouletteSpinning=false; btn.disabled=false; btn.textContent="SPIN";
  },window.__pxTurbo?1600:4400);
});

/* ================================================================
   GAME 4 — DICE
================================================================ */
var diceTarget=$("diceTarget");
function diceSync(){
  var t=parseFloat(diceTarget.value);
  var mult=Math.floor((100/t)*(1-houseEdge())*100)/100;
  if(mult<1.01) mult=1.01;
  $("diceTargetEl").textContent=t.toFixed(2);
  $("diceChanceEl").textContent=t+"%";
  $("diceMultEl").textContent=mult.toFixed(2)+"×";
  return {target:t,mult:mult};
}
diceTarget.addEventListener("input",diceSync);
diceSync();
var diceRolling=false;
$("diceBtn").addEventListener("click",function(){
  if(diceRolling) return;
  var amt=takeBet($("diceBet")); if(!amt) return;
  var cfg=diceSync();
  diceRolling=true;
  var btn=$("diceBtn"); btn.disabled=true; btn.textContent="ROLLING…";
  hideBanner($("diceBanner"));
  var numEl=$("diceNum"); numEl.className="dice-num mono";
  $("diceSub").textContent="Rolling…";
  var roll=Math.floor(Math.random()*10000)/100;
  var ticks=0;
  var iv=setInterval(function(){
    numEl.textContent=(Math.floor(Math.random()*10000)/100).toFixed(2);
    if(++ticks>14){
      clearInterval(iv);
      numEl.textContent=roll.toFixed(2);
      if(roll<cfg.target){
        var pay=Math.floor(amt*cfg.mult*100)/100;
        numEl.classList.add("win");
        settleBet(amt,pay,true);
        banner($("diceBanner"),true,"🎉 Rolled "+roll.toFixed(2)+" — under "+cfg.target.toFixed(2)+"! You got back "+fmt(pay)+" ("+cfg.mult.toFixed(2)+"×)");
        $("diceSub").textContent="WINNER — rolled under the target";
        beep(880,0.18,"triangle");
        toast("Dice: "+fmt(pay)+" back — profit "+signed(pay-amt));
      } else {
        numEl.classList.add("lose");
        settleBet(amt,0,true);
        banner($("diceBanner"),false,"Rolled "+roll.toFixed(2)+" — needed under "+cfg.target.toFixed(2)+". You lost "+fmt(amt)+".");
        $("diceSub").textContent="Too high — bet lost";
        beep(160,0.3,"sawtooth");
      }
      diceRolling=false; btn.disabled=false; btn.textContent="ROLL DICE";
    }
  },window.__pxTurbo?18:55);
});

/* ================================================================
   GAME 5 — SLOTS
================================================================ */
var slotSymbols=[
  {g:"7",sym:[1,23],color:"#ffb020",pay:40,w:1},
  {g:"★",sym:[2,11],color:"#ff3b5c",pay:20,w:2},
  {g:"◆",sym:[1,6],color:"#22c8e5",pay:12,w:3},
  {g:"♥",sym:[1,5],color:"#ff6b9d",pay:8,w:4},
  {g:"♣",sym:[1,7],color:"#22e584",pay:5,w:5},
  {g:"●",sym:[2,13],color:"#8b96b3",pay:3,w:6}
];
var slotBag=[];
slotSymbols.forEach(function(s){ for(var i=0;i<s.w;i++) slotBag.push(s); });
var __slotDeck=[];
function slotPick(){ if(!__slotDeck.length){__slotDeck=slotBag.slice();
  for(var j=__slotDeck.length-1;j>0;j--){var k=Math.floor(Math.random()*(j+1)),t=__slotDeck[j];__slotDeck[j]=__slotDeck[k];__slotDeck[k]=t;}}
  return __slotDeck.pop(); }
function setReel(i,s){ var r=$("reel"+i); if(!r)return; r.innerHTML=NGSYM(s.sym[0],s.sym[1]); r.style.color=s.color; }
setReel(0,slotSymbols[0]); setReel(1,slotSymbols[1]); setReel(2,slotSymbols[2]);
var slotsSpinning=false;
$("slotsBtn").addEventListener("click",function(){
  if(slotsSpinning) return;
  var amt=takeBet($("slotsBet")); if(!amt) return;
  slotsSpinning=true;
  var btn=$("slotsBtn"); btn.disabled=true; btn.textContent="SPINNING…";
  hideBanner($("slotsBanner"));
  for(var i=0;i<3;i++) $("reel"+i).classList.remove("win");
  var finals=[slotPick(),slotPick(),slotPick()];
  var counts=[0,0,0];
  var ivs=[0,1,2].map(function(i){
    return setInterval(function(){
      setReel(i,slotPick());
      if(++counts[i]>=10+i*6){
        clearInterval(ivs[i]);
        setReel(i,finals[i]);
        beep(500+i*120,0.09,"triangle");
        if(i===2) finishSlots(amt,finals,btn);
      }
    },window.__pxTurbo?22:70);
  });
});
function finishSlots(amt,finals,btn){
  var a=finals[0],b=finals[1],c=finals[2],pay=0,label="";
  if(a.g===b.g&&b.g===c.g){ pay=Math.floor(amt*a.pay*window.__pxScale(0.725)*100)/100; label="🎉 THREE "+a.g+"s! Jackpot line pays "+(a.pay*window.__pxScale(0.725)).toFixed(1)+"× — you got back "+fmt(pay)+" = "+fmt(amt)+" stake back + "+fmt(pay-amt)+" profit!"; [0,1,2].forEach(function(i){$("reel"+i).classList.add("win")}); }
  else if(a.g===b.g||b.g===c.g||a.g===c.g){ pay=Math.floor(amt*window.__pxScale(0.725)*100)/100; label="Pair! Your bet is returned — "+fmt(pay)+" back."; }
  if(pay>0){
    settleBet(amt,pay,true);
    banner($("slotsBanner"),pay>amt,label);
    if(pay>amt){ beep(880,0.18,"triangle"); setTimeout(function(){beep(1174,0.22,"triangle")},120); toast("Slots: "+fmt(pay)+" back — profit "+signed(pay-amt)); }
  } else {
    settleBet(amt,0,true);
    banner($("slotsBanner"),false,"No match — you lost "+fmt(amt)+". Spin again!");
    beep(160,0.3,"sawtooth");
  }
  slotsSpinning=false; btn.disabled=false; btn.textContent="SPIN";
}

/* ================================================================
   GAME 6 — HI-LO
================================================================ */
var hilo={active:false,bet:0,rank:0,mult:1,guesses:0,cooldownUntil:0};
var suits=[["♥","#d80f36"],["♦","#d80f36"],["♠","#131a2e"],["♣","#131a2e"]];
var rankNames={11:"J",12:"Q",13:"K",14:"A"};
function rankLabel(r){ return rankNames[r]||String(r); }
function hiloDrawCard(){
  var rank=2+Math.floor(Math.random()*13);
  var s=suits[Math.floor(Math.random()*4)];
  return {rank:rank,suit:s[0],color:s[1]};
}
function hiloShowCard(card){
  hilo.rank=card.rank;
  var el=$("hiloCard");
  el.classList.toggle("red",card.color==="#d80f36");
  el.style.color=card.color;
  var suitIdx={"♠":4,"♥":5,"♦":6,"♣":7}[card.suit]||4;
  $("hiloCardMain").innerHTML="<span>"+rankLabel(card.rank)+"</span>"+NGSYM(1,suitIdx);
  $("hiloCornerTL").innerHTML=rankLabel(card.rank)+NGSYM(1,suitIdx);
  $("hiloCornerBR").innerHTML=rankLabel(card.rank)+NGSYM(1,suitIdx);
  hiloSyncBtns();
}
function hiloStepMult(higher){
  // ranks 2..14 (13 ranks); drawing the same rank loses
  var winCount=higher?(14-hilo.rank):(hilo.rank-2);
  if(winCount<=0) return 0;
  return (13/winCount)*(hilo.mult===1?(1-houseEdge()):1);
}
function hiloSyncBtns(){
  var hm=hiloStepMult(true), lm=hiloStepMult(false);
  $("hiloHigherInfo").textContent=hm>0?("pays ×"+hm.toFixed(2)+" this step"):"impossible — Ace is top";
  $("hiloLowerInfo").textContent=lm>0?("pays ×"+lm.toFixed(2)+" this step"):"impossible — 2 is bottom";
  $("hiloHigher").disabled=!hilo.active||hm<=0;
  $("hiloLower").disabled=!hilo.active||lm<=0;
  $("hiloMultEl").textContent=hilo.mult.toFixed(2)+"×";
  $("hiloCashEl").textContent=hilo.active?fmt(hilo.bet*hilo.mult):"৳0.00";
  var btn=$("hiloBtn");
  if(hilo.active){
    btn.textContent=hilo.guesses>0?("CASH OUT "+fmt(hilo.bet*hilo.mult)):"CASH OUT (MAKE A GUESS FIRST)";
    btn.className="btn btn-amber action-btn"; btn.disabled=hilo.guesses===0;
    $("hiloBet").disabled=true;
  } else {
    btn.textContent="START GAME"; btn.className="btn btn-green action-btn"; btn.disabled=Date.now()<hilo.cooldownUntil;
    $("hiloBet").disabled=false;
  }
}
function hiloSettleCooldown(){
  hilo.cooldownUntil=Date.now()+600;
  setTimeout(hiloSyncBtns,610);
}
function hiloGuess(higher){
  if(!hilo.active) return;
  var step=hiloStepMult(higher);
  if(step<=0) return;
  var card=hiloDrawCard();
  var won=higher?(card.rank>hilo.rank):(card.rank<hilo.rank);
  hiloShowCard(card);
  if(won){
    hilo.guesses++;
    hilo.mult*=step;
    beep(760,0.12,"triangle");
    $("hiloSub").textContent="Correct! Multiplier now "+hilo.mult.toFixed(2)+"× — guess again or cash out.";
    hiloSyncBtns();
  } else {
    settleBet(hilo.bet,0,true);
    hiloSettleCooldown();
    banner($("hiloBanner"),false,"✖ Wrong — the card was "+rankLabel(card.rank)+card.suit+". You lost "+fmt(hilo.bet)+".");
    beep(140,0.35,"sawtooth");
    $("hiloSub").textContent="Wrong guess — bet lost. Start a new game!";
    hilo.active=false; hilo.mult=1; hilo.guesses=0;
    hiloSyncBtns();
    $("hiloHigher").disabled=true; $("hiloLower").disabled=true;
  }
}
$("hiloHigher").addEventListener("click",function(){hiloGuess(true)});
$("hiloLower").addEventListener("click",function(){hiloGuess(false)});
$("hiloBtn").addEventListener("click",function(){
  if(Date.now()<hilo.cooldownUntil) return;
  if(hilo.active){
    if(hilo.guesses===0) return;
    var pay=Math.floor(hilo.bet*hilo.mult*100)/100;
    settleBet(hilo.bet,pay,true);
    hiloSettleCooldown();
    banner($("hiloBanner"),true,"✅ Cashed out "+fmt(pay)+" at "+hilo.mult.toFixed(2)+"× = "+fmt(hilo.bet)+" stake back + "+fmt(pay-hilo.bet)+" profit. Smart exit!");
    beep(880,0.18,"triangle");
    toast("Hi-Lo: "+fmt(pay)+" back — profit "+signed(pay-hilo.bet));
    hilo.active=false; hilo.mult=1; hilo.guesses=0;
    $("hiloSub").textContent="Place a bet to draw your first card";
    hiloSyncBtns();
    $("hiloHigher").disabled=true; $("hiloLower").disabled=true;
    return;
  }
  var amt=takeBet($("hiloBet")); if(!amt) return;
  hilo.bet=amt; hilo.mult=1; hilo.guesses=0; hilo.active=true;
  hideBanner($("hiloBanner"));
  hiloShowCard(hiloDrawCard());
  $("hiloSub").textContent="Higher or lower than "+rankLabel(hilo.rank)+"?";
  hiloSyncBtns();
  beep(660,0.1,"triangle");
});
$("hiloHigher").disabled=true; $("hiloLower").disabled=true;
hiloSyncBtns();

window.PX={takeBet:takeBet,settleBet:settleBet,houseEdge:houseEdge,capMult:capMult,fmt:fmt,fmt0:fmt0,signed:signed,toast:toast,beep:beep,sfx:sfx,sfxLoopStop:sfxLoopStop,banner:banner,hideBanner:hideBanner,getBalance:function(){return balance},ledger:walletLedger,perGame:perGame,recordWallet:recordWallet,myPl:myPl,getStats:function(){return stats},getPerGame:function(){return perGame},adjustBalance:function(delta,label,note){ balance+=delta; $("balanceEl").textContent=fmt(balance); if(label) logTx(label,delta); recordWallet(delta>=0?"BONUS":"DEBIT",delta,"wallet",null,note||label||"Admin adjustment"); updateStatsUI(); },rawAdjust:function(delta){ balance+=delta; $("balanceEl").textContent=fmt(balance); updateStatsUI(); }};
/* ============ INIT ============ */
$("balanceEl").textContent=fmt(balance);
renderTxLog();
startWaiting();
updateStatsUI();
requestAnimationFrame(crashLoop);
})();
