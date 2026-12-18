(function(){
  var film=document.querySelector('video'), watch=document.querySelector('.watch');
  if(watch&&film){
    watch.addEventListener('click',function(e){
      e.preventDefault();
      film.scrollIntoView({block:'center'});
      film.focus({preventScroll:true});
      var p=film.play(); if(p&&p.catch) p.catch(function(){});
    });
    if('IntersectionObserver' in window){
      new IntersectionObserver(function(en){ if(!en[0].isIntersecting&&!film.paused) film.pause(); }).observe(film);
    }
  }
  var plaza=document.querySelector('#harbour-photo'), open=document.querySelector('.plaza-open');
  if(plaza&&open&&plaza.showModal){
    open.addEventListener('click',function(){ plaza.showModal(); });
    plaza.addEventListener('click',function(e){ if(e.target===plaza) plaza.close(); });
  }
})();
