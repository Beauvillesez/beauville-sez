(function(){
  var buttons=document.querySelectorAll('.options button');
  buttons.forEach(function(b){
    b.addEventListener('click',function(){
      buttons.forEach(function(c){
        c.setAttribute('aria-pressed',String(c===b));
        document.getElementById(c.getAttribute('aria-controls')).hidden=(c!==b);
      });
    });
  });
})();
