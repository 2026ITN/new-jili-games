/* AI sprite artwork for game tiles: 4 sheets x 16 cells.
   Every tile gets theme cell + per-occurrence hue/zoom, so no two
   of the 159 tiles look identical. Original generated artwork. */
(function(){
var RULES=[
[/magic cards/,0],[/wild west/,1],[/super ace|ak47/,2],[/super elements|gem fortune|dragon gem/,3],
[/circus|joker|pinata/,4],[/boxing/,5],[/anubis/,6],[/aztec/,7],[/pirate legend/,8],
[/pinata/,10],[/sugar|teddy/,11],[/golden empire|golden bank/,12],[/garuda/,13],
[/chinese|fortune lion/,14],[/inca/,15],
[/money rain/,16],[/lucky jackpot|play slots|pro slots|joy slots|big win/,17],[/cash mania/,18],
[/wild fire/,19],[/dragon fortune/,20],[/gold rush/,21],[/jungle|fortune lion/,22],
[/ocean treasure/,23],[/golden tiger/,24],[/zeus|temple|gods/,25],[/candy/,26],
[/star princess/,27],[/gods vs demons/,28],[/sun of egypt/,29],[/ancient book/,30],
[/ancient treasure/,23],[/fruit/,31],
[/aviator|cash or crash/,32],[/jet|rocket/,33],[/baccarat/,34],[/roulette/,35],
[/wheel/,36],[/sic bo/,37],[/dragon tiger|dragon bahar/,38],[/blackjack/,39],
[/andar bahar/,40],[/teen patti/,41],[/poker|hold/,42],[/rummy|callbreak|flower|flush|red black/,43],
[/ludo/,44],[/domino/,45],[/cricket/,46],[/mines/,47],
[/golden fish|gold fish/,48],[/dragon fishing/,49],[/ocean king/,50],[/shark/,51],
[/octopus/,52],[/mermaid/,53],[/bomb fishing/,54],[/deep sea/,55],
[/treasure fishing/,56],[/captain fishing/,57],[/star fishing/,58],
[/fishing/,59],[/plinko|stock/,60],[/scratch/,61],[/hi-lo|7 up/,62],[/keno/,63],
[/dice/,37]
];
var ENGINE={crash:32,jetx:33,slots:17,olympus:25,fishing:59,teenpatti:41,baccarat:34,
roulette:35,wheel:36,sicbo:37,dice:37,mines:47,hilo:62,plinko:60,scratch:61,andar:40};
function cellFor(title,engine){
  var n=String(title||'').toLowerCase();
  /* pinata rule above is shadowed by circus rule for pinata titles */
  if(/pinata/.test(n))return 10;
  if(/dragon gem/.test(n))return 9;
  if(/gods vs demons/.test(n))return 28;
  for(var i=0;i<RULES.length;i++)if(RULES[i][0].test(n))return RULES[i][1];
  return ENGINE[engine]!=null?ENGINE[engine]:17;
}
window.__ngArtFor=function(title,engine,occ){
  var cell=cellFor(title,engine);
  return {cell:cell,sheet:Math.floor(cell/16)+1,pos:cell%16,
    hue:(occ*47)%360,zoom:400+(occ%4)*28};
};
var seen={};
document.querySelectorAll('.game-card').forEach(function(card){
  var host=card.querySelector('.tile-art')||card.querySelector('.tile-emoji');
  if(!host)return;
  var enEl=card.querySelector('.gc-name');
  var en=enEl?(enEl.getAttribute('data-en')||enEl.textContent||''):'';
  var cell=cellFor(en,card.getAttribute('data-goto')||'');
  var occ=seen[cell]||0; seen[cell]=occ+1;
  var a=window.__ngArtFor(en,card.getAttribute('data-goto')||'',occ);
  var col=a.pos%4,row=Math.floor(a.pos/4);
  var art=document.createElement('span');
  art.className='tile-art tile-ai';
  art.setAttribute('aria-hidden','true');
  art.title=en;
  art.style.backgroundImage='url(art/sheet'+a.sheet+'.webp)';
  art.style.backgroundSize=a.zoom+'% '+a.zoom+'%';
  /* position % maps cell edges; slight per-occurrence shift inside cell */
  var shift=(occ%3-1)*1.6;
  art.style.backgroundPosition=(col*33.333+shift)+'% '+(row*33.333+shift)+'%';
  if(a.hue)art.style.filter='hue-rotate('+a.hue+'deg) saturate(1.08)';
  host.replaceWith(art);
});
})();
