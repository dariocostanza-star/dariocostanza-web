/* Movimiento: entrada escalonada, movimiento al bajar, portada 3D, microinteracciones */
(function(){
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  function listo(fn){
    var n=0;(function esperar(){ if(document.querySelector('main')||document.querySelector('section')||n>100) fn(); else {n++; setTimeout(esperar,60);} })();
  }
  listo(function(){
    // Barra de progreso
    var bar=document.createElement('div'); bar.id='dc-progreso'; document.body.appendChild(bar);
    var header=document.querySelector('header');
    // Entrada escalonada: grupos de elementos hermanos
    var grupos='main ul, main ol, main [style*="display:grid"], main [style*="flex-direction:column"]';
    var items=[];
    if(!reduce){
      Array.prototype.slice.call(document.querySelectorAll(grupos)).reverse().forEach(function(g){
        if(g.closest('header,[aria-label="Temas que trabajamos"]')) return;
        var hijos=Array.prototype.filter.call(g.children,function(c){return !c.hasAttribute('data-reveal') && c.tagName!=='VIDEO' && c.tagName!=='SCRIPT' && !c.querySelector('[data-st]');});
        if(hijos.length<2||hijos.length>14) return;
        hijos.forEach(function(c,i){
          var r=c.getBoundingClientRect();
          var enInicio=c.closest('#inicio,#speaker');
          c.setAttribute('data-st','0'); c.style.setProperty('--d',(Math.min(i,8)*(enInicio?110:80))+'ms');
          items.push(c);
        });
      });
    }
    var io='IntersectionObserver' in window ? new IntersectionObserver(function(es){
      es.forEach(function(e){ if(e.isIntersecting){ e.target.setAttribute('data-st','1'); io.unobserve(e.target);} });
    },{threshold:0.08,rootMargin:'0px 0px -6% 0px'}) : null;
    items.forEach(function(el){ if(io) io.observe(el); else el.setAttribute('data-st','1'); });
    // Seguridad: nada queda escondido
    setTimeout(function(){ items.forEach(function(el){ var r=el.getBoundingClientRect(); if(r.top<innerHeight) el.setAttribute('data-st','1'); }); },2500);
    // Parallax en fondos y foto principal
    var px=[];
    document.querySelectorAll('#sobre-mi > img[aria-hidden], #contacto > img[aria-hidden]').forEach(function(el){ el.setAttribute('data-px','0.12'); px.push(el); });
    // Portada 3D
    var tilts=Array.prototype.slice.call(document.querySelectorAll('[data-tilt-in]'));
    var touch=matchMedia('(hover: none)').matches;
    function onScroll(){
      var h=document.documentElement, max=h.scrollHeight-innerHeight;
      bar.style.transform='scaleX('+(max>0?Math.min(1,scrollY/max):0)+')';
      if(header){ if(scrollY>40) header.setAttribute('data-chico',''); else header.removeAttribute('data-chico'); }
      if(reduce) return;
      px.forEach(function(el){
        var sec=el.parentElement.getBoundingClientRect();
        var off=(sec.top+sec.height/2-innerHeight/2)*parseFloat(el.getAttribute('data-px'));
        var base=el.style.transform.indexOf('translate(-50%')>-1||el.getAttribute('data-base')==='c';
        if(base){ el.setAttribute('data-base','c'); el.style.transform='translate(-50%,calc(-50% + '+off.toFixed(1)+'px))'; }
        else el.style.transform='translateY('+off.toFixed(1)+'px) scale(1.12)';
      });
      if(touch) tilts.forEach(function(el){
        var r=el.getBoundingClientRect(); var p=((r.top+r.height/2)/innerHeight-0.5);
        el.style.transform='rotateX('+(p*10).toFixed(2)+'deg) rotateY('+(-p*14).toFixed(2)+'deg)';
      });
    }
    addEventListener('scroll',onScroll,{passive:true}); addEventListener('resize',onScroll); onScroll();
    if(!reduce && !touch) tilts.forEach(function(el){
      var zona=el.parentElement;
      zona.addEventListener('mousemove',function(e){
        var r=zona.getBoundingClientRect(); var x=(e.clientX-r.left)/r.width-0.5, y=(e.clientY-r.top)/r.height-0.5;
        el.style.transform='rotateY('+(x*18).toFixed(2)+'deg) rotateX('+(-y*14).toFixed(2)+'deg) translateZ(20px)';
      });
      zona.addEventListener('mouseleave',function(){ el.style.transform=''; });
    });
    // Microinteracción: brillo que sigue el cursor en botones dorados
    document.querySelectorAll('a[style*="background:#F2AF0D"]').forEach(function(a){
      a.addEventListener('mousemove',function(e){ var r=a.getBoundingClientRect(); a.style.backgroundImage='radial-gradient(120px 60px at '+(e.clientX-r.left)+'px '+(e.clientY-r.top)+'px, rgba(255,255,255,.35), transparent 70%)'; });
      a.addEventListener('mouseleave',function(){ a.style.backgroundImage=''; });
    });
  });
})();
