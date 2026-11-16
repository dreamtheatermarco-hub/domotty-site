/* Prova la tua casa: su cellulare e tablet il pannello di comando sale dal basso (come la tastiera),
   così la casa resta visibile sopra e si vedono subito luci e tapparelle che cambiano. */
(function(){
  var pr=document.getElementById('prova'), dev=document.getElementById('device');
  if(!pr||!dev) return;
  var scr=dev.querySelector('.screen'), stage=pr.querySelector('.stage');
  if(!scr||!stage) return;
  var mq=window.matchMedia('(max-width:1100px)');
  var home=document.createElement('div'); home.className='sheet-home'; scr.parentNode.insertBefore(home,scr);

  var sh=document.createElement('div');
  sh.className='sheet'; sh.id='sheet'; sh.setAttribute('role','dialog'); sh.setAttribute('aria-label','Pannello di comando della casa'); sh.hidden=true;
  sh.innerHTML='<div class="sh-top"><span class="sh-grab" aria-hidden="true"></span><b>Comanda la casa</b><button type="button" class="sh-x" aria-label="Chiudi il pannello">Chiudi</button></div><div class="sh-body"></div>';
  document.body.appendChild(sh);
  var body=sh.querySelector('.sh-body');

  var fab=document.createElement('button');
  fab.type='button'; fab.className='sh-fab'; fab.setAttribute('aria-controls','sheet');
  fab.innerHTML='<span aria-hidden="true">▲</span> Comanda la casa';
  document.body.appendChild(fab);

  var aperto=false, closeT;
  function navH(){ var n=document.querySelector('.nav'); return n?n.getBoundingClientRect().height:0; }
  function misura(){
    stage.style.height=''; stage.style.minHeight='';
    var vh=window.innerHeight, top=navH()+8, sH=stage.getBoundingClientRect().height;
    var h=vh-top-sH-8;
    h=Math.round(Math.max(vh*.42,Math.min(vh*.60,h)));
    sh.style.setProperty('--sh',h+'px');
    /* la casa si rimpicciolisce quanto basta per stare tutta sopra il pannello */
    stage.style.minHeight='0';
    stage.style.height=Math.max(200,Math.round(vh-top-h-8))+'px';
  }
  function apri(){
    if(aperto||!mq.matches) return;
    aperto=true; clearTimeout(closeT);
    misura();
    body.appendChild(scr);
    sh.hidden=false; document.body.classList.add('sheet-open');
    requestAnimationFrame(function(){ requestAnimationFrame(function(){ sh.classList.add('su'); }); });
    var y=stage.getBoundingClientRect().top+window.scrollY-navH()-8;
    window.scrollTo({top:Math.max(0,y),behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});
    var f=sh.querySelector('.sh-x'); setTimeout(function(){ try{ f.focus({preventScroll:true}); }catch(e){} },300);
  }
  function chiudi(subito){
    if(!aperto) return;
    aperto=false; sh.classList.remove('su'); document.body.classList.remove('sheet-open');
    stage.style.height=''; stage.style.minHeight='';
    sh.style.transform='';
    closeT=setTimeout(function(){ sh.hidden=true; home.parentNode.insertBefore(scr,home); },subito?0:300);
  }
  fab.addEventListener('click',apri);
  sh.querySelector('.sh-x').addEventListener('click',function(){ chiudi(); });
  document.addEventListener('keydown',function(e){ if(e.key==='Escape') chiudi(); });
  window.addEventListener('resize',function(){ if(!mq.matches) chiudi(true); else if(aperto) misura(); });

  /* trascina in giù la maniglia per chiudere */
  var y0=null, dy=0, top=sh.querySelector('.sh-top');
  top.addEventListener('touchstart',function(e){ y0=e.touches[0].clientY; dy=0; sh.style.transition='none'; },{passive:true});
  top.addEventListener('touchmove',function(e){ if(y0===null) return; dy=Math.max(0,e.touches[0].clientY-y0); sh.style.transform='translateY('+dy+'px)'; },{passive:true});
  top.addEventListener('touchend',function(){ sh.style.transition=''; if(dy>70) chiudi(); else sh.style.transform=''; y0=null; });

  /* pulsante visibile solo mentre si guarda la sezione; il pannello si chiude se esci dalla sezione */
  if('IntersectionObserver' in window){
    new IntersectionObserver(function(es){ es.forEach(function(e){ document.body.classList.toggle('sh-zona',e.isIntersecting); if(!e.isIntersecting) chiudi(); }); },{rootMargin:'-25% 0px -35% 0px'}).observe(stage.closest('.cfg')||pr);
  }
})();
