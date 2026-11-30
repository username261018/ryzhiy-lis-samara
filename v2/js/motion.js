/* motion engine: entrance once, scroll-linked both ways, nothing hidden without it */
(function(){
  var d=document, html=d.documentElement, W=window;
  var top=d.querySelector('.top');
  function setTop(){ if(top) html.style.setProperty('--top-h', top.offsetHeight+'px'); }
  setTop(); if(W.ResizeObserver&&top) new ResizeObserver(setTop).observe(top);

  var bur=d.querySelector('.burger'), menu=d.getElementById('menu');
  function closeMenu(){ if(!menu) return; menu.classList.remove('open'); bur&&bur.setAttribute('aria-expanded','false'); }
  if(bur&&menu){
    bur.addEventListener('click',function(){ var o=menu.classList.toggle('open'); bur.setAttribute('aria-expanded',o?'true':'false'); });
    menu.querySelectorAll('a').forEach(function(a){ a.addEventListener('click',closeMenu); });
    d.addEventListener('keydown',function(e){ if(e.key==='Escape') closeMenu(); });
  }

  d.querySelectorAll('[data-map]').forEach(function(b){
    b.addEventListener('click',function(){
      var box=b.closest('.map'); var f=d.createElement('iframe');
      f.src=b.getAttribute('data-map'); f.title='Карта: Рыжий Лис, Самара'; f.loading='lazy'; f.allowFullscreen=true;
      box.innerHTML=''; box.appendChild(f); box.classList.add('live');
    });
  });

  if(!html.classList.contains('m-on')) return;

  d.querySelectorAll('[data-split]').forEach(function(h){
    var t=h.textContent.trim().replace(/[ \t\n\r]+/g,' ');
    h.setAttribute('aria-label',t.replace(/\u00a0/g,' '));
    var raw=t.split(' '), words=[];
    raw.forEach(function(w){
      if(!w) return;
      if((w==='–'||w==='-'||w==='·')&&words.length) words[words.length-1]+=' '+w;
      else words.push(w);
    });
    var step=h.tagName==='H1'?70:60;
    h.innerHTML=words.map(function(w,i){ return '<span class="w" aria-hidden="true"><span class="wi" style="transition-delay:'+(i*step)+'ms">'+w+'</span></span>'; }).join(' ');
    h.setAttribute('data-rv','');
  });

  d.querySelectorAll('[data-grp]').forEach(function(g){
    Array.prototype.forEach.call(g.children,function(c,i){ c.style.setProperty('--i',i); if(!c.hasAttribute('data-rv')) c.setAttribute('data-rv',''); });
  });

  var GL='#*+=<>/·°';
  function marks(el){
    var tw=el.querySelector('.mk-tw'); if(!tw) return; var real=tw.textContent, n=0, max=14;
    (function tick(){ n++; tw.textContent=real.split('').map(function(c,i){ return (c===' '||i<real.length*n/max)?c:GL[(Math.random()*GL.length)|0]; }).join('');
      if(n<max) setTimeout(tick,45); else tw.textContent=real; })();
  }

  var items=[].slice.call(d.querySelectorAll('[data-rv]'));
  function show(el){
    if(el.classList.contains('in')) return; el.classList.add('in');
    if(el.hasAttribute('data-marks')) marks(el);
    if(el.classList.contains('cur')||el.querySelector(':scope > .cur')){
      var node=el.classList.contains('cur')?el:el.querySelector('.cur');
      node.addEventListener('transitionend',function te(e){ if(e.propertyName==='clip-path'){ node.classList.add('done'); node.removeEventListener('transitionend',te);} });
    }
  }
  var io=new IntersectionObserver(function(es){ es.forEach(function(e){ if(e.isIntersecting){ show(e.target); io.unobserve(e.target);} }); },{rootMargin:'0px 0px -8% 0px'});
  items.forEach(function(el){ io.observe(el); });
  function sweep(){ var H=W.innerHeight; items.forEach(function(el){ if(!el.classList.contains('in') && el.getBoundingClientRect().top<H) show(el); }); }

  var panel=d.querySelector('[data-panel]'), ticking=false;
  function panelFx(){ ticking=false; if(!panel) return; var r=panel.getBoundingClientRect(), H=W.innerHeight;
    var k=Math.max(0,Math.min(1,(r.top-H*0.4)/(H*0.6))); var mx=W.innerWidth<700?20:48; panel.style.setProperty('--fx',(mx*k).toFixed(1)+'px'); }
  function onScroll(){ if(!ticking){ ticking=true; requestAnimationFrame(function(){ panelFx(); sweep(); }); } }
  W.addEventListener('scroll',onScroll,{passive:true});
  W.addEventListener('resize',onScroll);
  W.addEventListener('hashchange',function(){ setTimeout(sweep,60); });
  W.addEventListener('beforeprint',function(){ items.forEach(show); });
  W.addEventListener('load',sweep);

  if(W.matchMedia('(hover:hover) and (pointer:fine)').matches){
    var spot=d.querySelector('.spot'), tilt=d.querySelectorAll('[data-tilt]'), mx=0,my=0,raf=0;
    d.addEventListener('pointermove',function(e){ mx=e.clientX; my=e.clientY; if(!raf) raf=requestAnimationFrame(frame); });
    function frame(){ raf=0; if(spot) spot.style.transform='translate('+(mx-260)+'px,'+(my-260)+'px)';
      tilt.forEach(function(t){ var r=t.getBoundingClientRect(); if(r.bottom<0||r.top>W.innerHeight) return;
        var x=(mx-(r.left+r.width/2))/W.innerWidth, y=(my-(r.top+r.height/2))/W.innerHeight;
        t.style.setProperty('--tx',(x*8).toFixed(2)+'deg'); t.style.setProperty('--ty',(-y*6).toFixed(2)+'deg'); }); }
  }

  setTimeout(function(){ html.classList.add('m-ready'); sweep(); panelFx(); },300);
})();
