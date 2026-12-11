/* Balance Studio · mozgás és működés.
   A kritikus tartalom gsap nélkül is látszik (IO + CSS); a gsap és a Lenis csak ráadás. */
(function(){
  var d=document, h=d.documentElement, w=window;
  h.classList.add('js');

  /* ?motion=1 / ?motion=0 felülírás (sessionStorage-ben marad) */
  try{
    var q=new URLSearchParams(location.search).get('motion');
    if(q==='1'){sessionStorage.setItem('bs-motion','1')} else if(q==='0'){sessionStorage.setItem('bs-motion','0')}
    var sm=sessionStorage.getItem('bs-motion');
    if(sm==='1')h.classList.add('motion-be'); if(sm==='0')h.classList.add('motion-ki');
  }catch(e){}
  var rmq=w.matchMedia('(prefers-reduced-motion: reduce)');
  function nyugi(){ if(h.classList.contains('motion-ki'))return true; if(h.classList.contains('motion-be'))return false; return rmq.matches }

  /* ---------- Lenis + ScrollTrigger ---------- */
  var lenis=null;
  if(!nyugi() && w.Lenis){
    try{
      lenis=new w.Lenis({smoothWheel:true,syncTouch:false,lerp:.1});
      (function raf(t){lenis.raf(t);requestAnimationFrame(raf)})(performance.now());
    }catch(e){lenis=null}
  }
  var ST=w.ScrollTrigger||null;
  if(w.gsap && ST){
    w.gsap.registerPlugin(ST);
    ST.config({ignoreMobileResize:true});
    if(lenis)lenis.on('scroll',ST.update);
  }
  w.BS={lenis:lenis};

  /* idle-refresh: csak görgetési szünetben */
  var utolsoScroll=0, refreshIdo=null, probak=0;
  w.addEventListener('scroll',function(){utolsoScroll=performance.now()},{passive:true});
  function frissit(){
    if(!ST)return;
    clearTimeout(refreshIdo);
    refreshIdo=setTimeout(function(){
      if(performance.now()-utolsoScroll<500 && probak++<40){frissit();return}
      probak=0; ST.refresh();
    },300);
  }
  w.addEventListener('load',frissit);
  if(d.fonts&&d.fonts.ready)d.fonts.ready.then(frissit);
  setTimeout(frissit,2500);setTimeout(frissit,6000);

  /* ---------- horgony-linkek Lenisszel ---------- */
  d.addEventListener('click',function(e){
    var a=e.target.closest&&e.target.closest('a[href^="#"]');
    if(!a)return; var id=a.getAttribute('href'); if(id.length<2)return;
    var cel=d.querySelector(id); if(!cel)return;
    if(lenis){e.preventDefault();lenis.scrollTo(cel,{offset:-20})}
  });

  /* ---------- navigáció ---------- */
  var nav=d.querySelector('.nav');
  if(nav){
    var elozo=w.scrollY, gyujt=0;
    function navAllapot(){
      var y=w.scrollY, dy=y-elozo; elozo=y;
      nav.classList.toggle('is-solid',y>40);
      if(h.classList.contains('menu-nyitva'))return;
      if((dy>0&&gyujt<0)||(dy<0&&gyujt>0))gyujt=0;
      gyujt+=dy;
      if(y<120){nav.classList.remove('is-hidden');d.body.classList.remove('nav-hidden');gyujt=0;return}
      if(gyujt>60){nav.classList.add('is-hidden');d.body.classList.add('nav-hidden')}
      else if(gyujt<-40){nav.classList.remove('is-hidden');d.body.classList.remove('nav-hidden')}
    }
    w.addEventListener('scroll',navAllapot,{passive:true}); navAllapot();
    var gomb=d.querySelector('.nav__gomb'), mm=d.querySelector('.mmenu');
    function menu(nyit){
      h.classList.toggle('menu-nyitva',nyit);
      if(gomb)gomb.setAttribute('aria-expanded',nyit?'true':'false');
      if(mm)mm.setAttribute('aria-hidden',nyit?'false':'true');
      if(lenis){nyit?lenis.stop():lenis.start()} else {d.body.style.overflow=nyit?'hidden':''}
      if(nyit){nav.classList.remove('is-hidden');var e1=mm&&mm.querySelector('a');if(e1)e1.focus()}
    }
    if(gomb)gomb.addEventListener('click',function(){menu(!h.classList.contains('menu-nyitva'))});
    if(mm)mm.addEventListener('click',function(e){if(e.target.closest('a'))menu(false)});
    d.addEventListener('keydown',function(e){if(e.key==='Escape'&&h.classList.contains('menu-nyitva')){menu(false);gomb&&gomb.focus()}});
  }

  /* ---------- reveal ---------- */
  var rv=d.querySelectorAll('.rv');
  if('IntersectionObserver' in w && !nyugi()){
    var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{rootMargin:'0px 0px -8% 0px'});
    rv.forEach(function(el){io.observe(el)});
  } else rv.forEach(function(el){el.classList.add('in')});
  setTimeout(function(){rv.forEach(function(el){if(el.getBoundingClientRect().top<innerHeight)el.classList.add('in')})},2600);

  /* ---------- felmelegedő betűk ---------- */
  d.querySelectorAll('.bh').forEach(function(el){
    var szoveg=[]; 
    (function bont(n){
      Array.prototype.slice.call(n.childNodes).forEach(function(c){
        if(c.nodeType===3){
          var f=d.createDocumentFragment();
          c.textContent.split(/(\s+)/).forEach(function(sz){
            if(!sz)return;
            if(/^\s+$/.test(sz)){f.appendChild(d.createTextNode(sz));return}
            var s=d.createElement('span');s.className='ch';s.textContent=sz;f.appendChild(s);szoveg.push(s);
          });
          n.replaceChild(f,c);
        } else if(c.nodeType===1 && !c.classList.contains('ch')) bont(c);
      });
    })(el);
    szoveg.forEach(function(s,i){s.style.transitionDelay=(0.12+i*0.07)+'s'});
    requestAnimationFrame(function(){requestAnimationFrame(function(){el.classList.add('ho-kesz')})});
  });

  /* ---------- felmelegedő fejlécfotó ---------- */
  d.querySelectorAll('.felmeleg').forEach(function(el){
    var meleg=el.querySelector('.fm-meleg');
    function indit(){requestAnimationFrame(function(){requestAnimationFrame(function(){el.classList.add('ho-kesz')})})}
    var img=meleg&&meleg.tagName==='IMG'?meleg:(meleg&&meleg.querySelector('img'));
    if(img&&!img.complete){img.addEventListener('load',indit,{once:true});setTimeout(indit,1800)} else indit();
    if(w.gsap&&ST&&!nyugi()){
      var kepek=el.querySelectorAll('img');
      w.gsap.fromTo(kepek,{scale:1.06},{scale:1,ease:'none',scrollTrigger:{trigger:el,start:'top top',end:'bottom top',scrub:true}});
    }
  });

  /* ---------- hőnyom hero ---------- */
  function honyom(el){
    var meleg=el.querySelector('.ho__meleg'), cv=el.querySelector('canvas');
    if(!meleg||!cv||!cv.getContext)return;
    var ctx=cv.getContext('2d'); if(!ctx)return;
    var FW=128, FH=72, F=new Float32Array(FW*FH), T=new Float32Array(FW*FH);
    var mc=d.createElement('canvas'); mc.width=FW; mc.height=FH; var mctx=mc.getContext('2d');
    var mImg=mctx.createImageData(FW,FH);
    var W=0,H=0,dpr=1, fut=false, lathato=true, kesz=false, HULES=.996;
    var mut={x:-1,y:-1,aktiv:0,ido:0,px:-1,py:-1};
    /* hőforrások a FOTÓ koordinátáiban (x,y,sugár; pontosvesszővel): a kő és a kezek mindig melegek */
    var forras=(el.getAttribute('data-forras')||'').split(';').map(function(s){var a=s.split(',').map(parseFloat);return a.length>=2&&!isNaN(a[0])?{x:a[0],y:a[1],r:a[2]||.08}:null}).filter(Boolean);
    /* fotó-koordináta a mező koordinátájába (a cover-vágás miatt telefonon más a kivágás) */
    function kepbol(ix,iy){var cb=cover(); if(!cb||!W)return [ix,iy,1]; return [(cb[0]+ix*cb[2])/W,(cb[1]+iy*cb[3])/H,Math.min(cb[2]/W,1.1)]}
    function meret(){
      var r=el.getBoundingClientRect(); dpr=Math.min(w.devicePixelRatio||1,1.5);
      W=Math.max(1,Math.round(r.width*dpr)); H=Math.max(1,Math.round(r.height*dpr));
      cv.width=W; cv.height=H;
    }
    function cover(){
      var iw=meleg.naturalWidth, ih=meleg.naturalHeight; if(!iw)return null;
      var s=Math.max(W/iw,H/ih), dw=iw*s, dh=ih*s;
      var op=(getComputedStyle(meleg).objectPosition||'50% 50%').split(' ');
      var ox=parseFloat(op[0])/100, oy=parseFloat(op[1]||'50%')/100; if(isNaN(ox))ox=.5; if(isNaN(oy))oy=.5;
      return [ (W-dw)*ox, (H-dh)*oy, dw, dh ];
    }
    function folt(nx,ny,ero,sug){
      var cx=nx*FW, cy=ny*FH, r=sug*FW, r2=r*r;
      var x0=Math.max(0,Math.floor(cx-r*2)), x1=Math.min(FW-1,Math.ceil(cx+r*2));
      var y0=Math.max(0,Math.floor(cy-r*2)), y1=Math.min(FH-1,Math.ceil(cy+r*2));
      for(var y=y0;y<=y1;y++)for(var x=x0;x<=x1;x++){
        var dx=x-cx, dy=(y-cy)*(FW/FH)*(H/W||1), q=(dx*dx+dy*dy)/r2;
        if(q<4){var i=y*FW+x; F[i]=Math.min(1.6,F[i]+ero*Math.exp(-q))}
      }
    }
    var t0=performance.now();
    function lepes(now){
      if(!fut)return;
      var t=(now-t0)/1000;
      /* a kő maga a hőforrás: körülötte mindig meleg marad */
      forras.forEach(function(f){var p=kepbol(f.x,f.y);folt(p[0],p[1],.08,f.r*p[2])});
      /* láthatatlan kéz: lassan végigsimítja a hátat (a fotón), ha nincs mutató */
      if(now-mut.ido>2600){
        var ix=.66+.22*Math.sin(t*2*Math.PI/19), iy=.6+.15*Math.sin(t*2*Math.PI/27+1.1), p=kepbol(ix,iy);
        folt(p[0],p[1],.16,.1*p[2]);
      }
      /* diffúzió + hűlés */
      for(var y=0;y<FH;y++)for(var x=0;x<FW;x++){
        var i=y*FW+x, c=F[i];
        var l=x>0?F[i-1]:c, r=x<FW-1?F[i+1]:c, u=y>0?F[i-FW]:c, dd=y<FH-1?F[i+FW]:c;
        T[i]=(c+.22*(l+r+u+dd-4*c))*HULES;
      }
      var tmp=F;F=T;T=tmp;
      var px=mImg.data;
      for(var k=0;k<FW*FH;k++){var v=F[k];v=v>1?1:v;px[k*4+3]=Math.round(Math.pow(v,.6)*255)}
      mctx.putImageData(mImg,0,0);
      var cb=cover();
      if(cb){
        ctx.globalCompositeOperation='source-over';
        ctx.clearRect(0,0,W,H);
        ctx.drawImage(meleg,cb[0],cb[1],cb[2],cb[3]);
        ctx.globalCompositeOperation='destination-in';
        ctx.imageSmoothingEnabled=true;
        ctx.drawImage(mc,0,0,W,H);
      }
      requestAnimationFrame(lepes);
    }
    function start(){if(fut||!lathato||d.hidden||!kesz)return;fut=true;requestAnimationFrame(lepes)}
    function stop(){fut=false}
    function mozog(e){
      var r=el.getBoundingClientRect(), nx=(e.clientX-r.left)/r.width, ny=(e.clientY-r.top)/r.height;
      if(nx<0||nx>1||ny<0||ny>1)return;
      var now=performance.now();
      if(mut.px>=0){
        var dx=nx-mut.px, dy=ny-mut.py, dist=Math.sqrt(dx*dx+dy*dy), n=Math.min(8,Math.ceil(dist/.012));
        for(var s=1;s<=n;s++)folt(mut.px+dx*s/n,mut.py+dy*s/n,.16,.06);
      } else folt(nx,ny,.4,.06);
      mut.px=nx;mut.py=ny;mut.ido=now;
    }
    function indit(){
      kesz=true; meret();
      /* nyitás: a kezek helye már meleg, a kép onnan hűl */
      var p1=kepbol(.72,.44), p2=kepbol(.58,.6);
      folt(p1[0],p1[1],1.4,.16*p1[2]); folt(p2[0],p2[1],.9,.14*p2[2]);
      el.classList.add('ho-aktiv'); start();
    }
    if(meleg.complete&&meleg.naturalWidth)indit(); else meleg.addEventListener('load',indit,{once:true});
    el.addEventListener('pointermove',mozog,{passive:true});
    el.addEventListener('pointerdown',mozog,{passive:true});
    ['pointerleave','pointerup','pointercancel'].forEach(function(n){el.addEventListener(n,function(){mut.px=-1})});
    w.addEventListener('resize',function(){if(kesz)meret()});
    if('IntersectionObserver' in w){
      new IntersectionObserver(function(es){lathato=es[0].isIntersecting; lathato?start():stop()}).observe(el);
    }
    d.addEventListener('visibilitychange',function(){d.hidden?stop():start()});
  }
  if(!nyugi()) d.querySelectorAll('.ho').forEach(honyom);

  /* ---------- parallax-képek (gsap ráadás) ---------- */
  if(w.gsap&&ST&&!nyugi()){
    d.querySelectorAll('[data-px]').forEach(function(el){
      var m=parseFloat(el.getAttribute('data-px'))||8;
      w.gsap.fromTo(el,{yPercent:-m},{yPercent:m,ease:'none',scrollTrigger:{trigger:el.parentNode,start:'top bottom',end:'bottom top',scrub:true}});
    });
  }

  /* ---------- űrlap (Web3Forms, kulcs nélkül telefonra terel) ---------- */
  d.querySelectorAll('form[data-urlap]').forEach(function(f){
    var uzi=f.querySelector('.urlap__uzi');
    f.addEventListener('submit',function(e){
      e.preventDefault();
      if(!f.checkValidity()){f.reportValidity();return;}
      var kulcs=(f.querySelector('[name="access_key"]')||{}).value||'';
      if(!kulcs){
        uzi.innerHTML='Az online kérés most még nem működik. Hívj a <a class="link" href="tel:+36209762111">+36 20 976 2111</a> számon, és megbeszéljük az időpontot.';
        uzi.hidden=false; uzi.focus(); return;
      }
      var adat=new URLSearchParams(new FormData(f));
      uzi.hidden=false; uzi.textContent='Küldés…';
      fetch('https://api.web3forms.com/submit',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded',Accept:'application/json'},body:adat.toString()})
        .then(function(r){return r.json()}).then(function(j){
          if(j&&j.success){f.reset();uzi.textContent='Megkaptam a kérésed. Hamarosan visszahívlak, hogy egyeztessük az időpontot.'}
          else throw 0;
        }).catch(function(){uzi.innerHTML='Nem sikerült elküldeni. Hívj a <a class="link" href="tel:+36209762111">+36 20 976 2111</a> számon.'});
    });
  });
})();
