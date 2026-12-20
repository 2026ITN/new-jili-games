/* AI sprite artwork for game tiles: 8 sheets x 16 cells (128 artworks).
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
var EXACT={
"baccarat live":64,"baccarat live pro":65,"speed baccarat":66,"blackjack 3d":67,
"teen patti gold":68,"teen patti 20-20":69,"teen patti classic":70,"caribbean stud":71,
"poker":72,"casino holdem":73,"texas holdem bonus":74,"three card poker":75,
"ultimate texas holdem":76,"ultimate texas holdem pro":77,"texas holdem":78,"texas holdem ante":79,
"casino poker":80,"rummy":81,"pool rummy":82,"callbreak":83,"callbreak quick":84,
"andar bahar gold":85,"dragon bahar":86,"red black":87,"mini flush":88,"golden flower":89,"speed flower":90,
"super ace ii":91,"super ace deluxe":92,"super ace winner":93,"super ace gold":94,"super ace ii gold":95,
"super ace royal":96,"ak47 slots":97,"fishing god":98,"mega fishing":99,"royal fishing":100,
"lucky fishing":101,"fishing master":102,"fishing war":103,"fishing party":104,"fishing legend":105,
"wild fishing":106,"fishing hunter":107,"fishing world":108,"gold fish":109,
"super elements 2":110,"super elements nova":111,"super elements 2 nova":112,
"gem fortune":113,"gem fortune 3":114,"gem fortune grand":115,"gem fortune royal":116,
"lucky dice":117,"ball dice":118,"field dice":119,"poly dice":120,"four number dice":121,"dice":122,
"crazy wheel":123,"wealth wheel":124,"jet turbo":125,"rocket race":126,"play slots":127,"pro slots":31};
function normTitle(t){return String(t||'').toLowerCase().replace(/&#x27;|&amp;|['’()]/g,'').replace(/^new (jili )?/,'').trim();}
function cellFor(title,engine){
  var ex=EXACT[normTitle(title)]; if(ex!=null)return ex;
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
    hue:(occ*70)%360,zoom:400+(occ%3)*40};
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
  var shift=(occ%3-1)*2.4;
  art.style.backgroundPosition=(col*33.333+shift)+'% '+(row*33.333+shift)+'%';
  if(a.hue)art.style.filter='hue-rotate('+a.hue+'deg) saturate(1.08)';
  host.replaceWith(art);
});
})();
