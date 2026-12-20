
// Now-playing chip: show which catalog title was opened, and which beta engine runs it
(function(){
  var ENG={crash:"New Aviator",jetx:"New Jet",slots:"New JILI Super Ace",olympus:"New JILI Super Elements",mines:"New Mines",roulette:"New Roulette",dice:"New Dice",hilo:"New Hi-Lo",baccarat:"New Baccarat",andar:"New JILI Andar Bahar",fishing:"New JILI Fishing War",wheel:"New Big Wheel",sicbo:"New Sic Bo",teenpatti:"New JILI Teen Patti",plinko:"New Plinko",scratch:"New Scratch Card"};
  document.querySelectorAll('.game-card[data-goto]').forEach(function(card){
    card.addEventListener('click',function(){
      var name=(card.querySelector('.gc-name')||{}).textContent||'';
      var view=card.getAttribute('data-goto');
      setTimeout(function(){
        var v=document.getElementById('view-'+view); if(!v) return;
        var head=v.querySelector('.game-head'); if(!head) return;
        var chip=head.querySelector('.now-playing');
        if(!chip){ chip=document.createElement('div'); chip.className='now-playing bn'; head.appendChild(chip); }
        chip.textContent='▶ Now playing: '+name.trim();
      },60);
    });
  });
})();
