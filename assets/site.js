(function(){
  var btn=document.querySelector('.menu-btn'),nav=document.getElementById('nav');
  if(btn&&nav){btn.addEventListener('click',function(){var o=nav.classList.toggle('open');btn.setAttribute('aria-expanded',o)});}

  var top=document.querySelector('.totop');
  if(top){window.addEventListener('scroll',function(){top.classList.toggle('show',window.scrollY>500)},{passive:true});}

  var y=document.getElementById('year'),Y=new Date().getFullYear();if(y)y.textContent=Y;[].forEach.call(document.querySelectorAll('[data-since]'),function(e){e.textContent=Y-(+e.getAttribute('data-since'))});

  // Hero video: always play (muted). If the browser blocks autoplay
  // (e.g. phone power-saving mode), start it on the first tap or scroll.
  var hv=document.querySelector('.hero-video');
  if(hv){
    hv.muted=true;
    var kick=function(){var p=hv.play&&hv.play();if(p&&p.catch)p.catch(function(){})};
    var evs=['touchstart','pointerdown','scroll','keydown'];
    var once=function(){if(!hv.paused)return;kick()};
    evs.forEach(function(n){window.addEventListener(n,once,{passive:true})});
    hv.addEventListener('playing',function(){evs.forEach(function(n){window.removeEventListener(n,once)})});
    document.addEventListener('visibilitychange',function(){if(!document.hidden&&hv.paused)kick()});
    kick();
  }

  // Hero slideshow
  var slides=[].slice.call(document.querySelectorAll('.hero .slide'));
  var dots=[].slice.call(document.querySelectorAll('.hero-dots button'));
  var copy=[].slice.call(document.querySelectorAll('.hero .copy'));
  if(slides.length>1){
    var i=0,t,reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    function go(n){i=(n+slides.length)%slides.length;
      slides.forEach(function(s,k){s.classList.toggle('on',k===i)});
      dots.forEach(function(d,k){d.classList.toggle('on',k===i);d.setAttribute('aria-current',k===i)});
      copy.forEach(function(c,k){c.hidden=k!==i});
      var a=document.querySelector('.hero .actions');if(a){a.style.animation='none';void a.offsetWidth;a.style.animation=''}}
    function play(){if(!reduce){clearInterval(t);t=setInterval(function(){go(i+1)},6500)}}
    dots.forEach(function(d,k){d.addEventListener('click',function(){go(k);play()})});
    play();
  }

  // Header shadow on scroll
  var hd=document.querySelector('.header');
  if(hd){var hs=function(){hd.classList.toggle('scrolled',window.scrollY>10)};window.addEventListener('scroll',hs,{passive:true});hs();}

  // Auto-reveal extra blocks with a small stagger
  var rtl=document.documentElement.dir==='rtl';
  [].forEach.call(document.querySelectorAll('.section .head,.chips a,.band .grid>div,.bigstats>div,.sky-card>div,.kpc,.cta .wrap>*,.split>img'),function(e){if(!e.classList.contains('reveal'))e.classList.add('reveal')});
  [].forEach.call(document.querySelectorAll('.split>img'),function(e){e.classList.add('zoom')});
  [].forEach.call(document.querySelectorAll('.split>div.reveal'),function(e){e.classList.add(rtl?'from-r':'from-l')});
  [].forEach.call(document.querySelectorAll('.grid,.chips,.lgs,.bigstats,.sky-card,.vm'),function(g){
    var k=0;[].forEach.call(g.children,function(c){if(c.classList.contains('reveal')){c.style.transitionDelay=Math.min(k++,8)*70+'ms'}});
  });
  // remove the stagger delay after reveal so hovers stay snappy
  document.addEventListener('transitionend',function(ev){var t=ev.target;if(t.classList&&t.classList.contains('in')&&!t.classList.contains('done')){t.style.transitionDelay='';t.classList.add('done')}},true);

  // Count-up numbers
  var reduce2=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function countUp(el){var node=null;[].forEach.call(el.childNodes,function(n){if(!node&&/^\s*\d+\s*$/.test(n.textContent))node=n});
    if(!node||reduce2)return;var end=+node.textContent.trim(),t0=null,set=function(v){node.textContent=v};set(0);
    function step(ts){if(!t0)t0=ts;var p=Math.min((ts-t0)/1400,1);set(Math.round(end*(1-Math.pow(1-p,3))));if(p<1)requestAnimationFrame(step)}
    requestAnimationFrame(step);}
  var nums=document.querySelectorAll('.bigstats b,.sky-card b');
  if('IntersectionObserver' in window&&nums.length){
    var nio=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){countUp(e.target);nio.unobserve(e.target)}})},{threshold:.5});
    [].forEach.call(nums,function(n){nio.observe(n)});
  }

  // Reveal on scroll
  var els=document.querySelectorAll('.reveal');
  if('IntersectionObserver' in window){
    var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{threshold:.12});
    els.forEach(function(e){io.observe(e)});
  } else els.forEach(function(e){e.classList.add('in')});

  // Forms -> email app (mailto). Used by the partner form, and by the contact form as a fallback.
  function mailto(f){
    var to=f.getAttribute('data-mailto'),subj=f.getAttribute('data-subject')||'Website enquiry',lines=[];
    [].forEach.call(f.elements,function(el){if(el.name&&el.value&&el.getAttribute('data-label'))lines.push(el.getAttribute('data-label')+': '+el.value)});
    window.location.href='mailto:'+to+'?subject='+encodeURIComponent(subj)+'&body='+encodeURIComponent(lines.join('\n'));
  }
  [].forEach.call(document.querySelectorAll('form[data-mailto]:not([data-api])'),function(f){
    f.addEventListener('submit',function(ev){ev.preventDefault();mailto(f)});
  });

  // Contact form -> /api/enquiry (saved for the sales team).
  // Checks fields in the browser first, adds the Cloudflare Turnstile check when the site has one set up,
  // and falls back to mailto if the service is down.
  [].forEach.call(document.querySelectorAll('form[data-api]'),function(f){
    var ts=f.querySelector('input[name="ts"]'),btn=f.querySelector('button[type="submit"]');
    var ok=f.querySelector('.form-msg.ok'),err=f.querySelector('.form-msg.err');
    var lang=(f.querySelector('input[name="lang"]')||{}).value==='ar'?'ar':'en';
    var msg=function(k){return f.getAttribute('data-msg-'+k)||''};
    var note=document.createElement('p');note.className='form-msg err';note.setAttribute('role','alert');note.tabIndex=-1;
    err.parentNode.insertBefore(note,err);
    var tsBox=f.querySelector('.ts-box'),widget=null,tsOn=false,tried=false;
    if(ts)ts.value=Date.now();
    f.noValidate=true; // we show our own messages; without JS the browser's checks still apply

    function show(el,text){[ok,err,note].forEach(function(m){m.classList.toggle('show',m===el)});if(el===note)note.textContent=text;if(el)el.focus()}

    // ---- field checks (mirror the server rules in functions/api/enquiry.js)
    var EMAIL=/^[^\s@<>()[\]\\",;:]+@[^\s@<>()[\]\\",;:]+\.[a-z]{2,}$/i, PHONE=/^\+?[\d\s()\-.]{6,40}$/, BAD=/[<>{}\[\]\\]|https?:\/\/|www\./i;
    function check(el){
      var v=el.value.trim(),k='';
      if(el.required&&!v)k='required';
      else if(v&&el.name==='email'&&!EMAIL.test(v))k='email';
      else if(v&&el.name==='phone'&&!PHONE.test(v))k='phone';
      else if(v&&(el.name==='name'||el.name==='company')&&BAD.test(v))k='invalid';
      else if(v&&el.minLength>0&&v.length<el.minLength)k='short';
      setErr(el,k?msg(k):'');return !k;
    }
    function setErr(el,text){
      var id=el.id+'-err',box=document.getElementById(id);
      if(!box){box=document.createElement('span');box.id=id;box.className='field-err';el.parentNode.appendChild(box)}
      box.textContent=text;if(text)el.setAttribute('aria-invalid','true');else el.removeAttribute('aria-invalid');
      if(text)el.setAttribute('aria-describedby',id);else el.removeAttribute('aria-describedby');
    }
    var fields=[].filter.call(f.elements,function(el){return el.getAttribute('data-label')&&el.tagName!=='SELECT'});
    fields.forEach(function(el){
      el.addEventListener('blur',function(){if(tried||el.value)check(el)});
      el.addEventListener('input',function(){if(el.hasAttribute('aria-invalid'))check(el)});
    });

    // ---- Cloudflare Turnstile (only when the site key is configured on the server)
    function tsToken(){return widget!==null&&window.turnstile?window.turnstile.getResponse(widget):''}
    function tsReset(){if(widget!==null&&window.turnstile)window.turnstile.reset(widget)}
    if(tsBox&&window.fetch){
      fetch('/api/form-config',{headers:{Accept:'application/json'}}).then(function(r){return r.ok?r.json():{}}).then(function(c){
        if(!c.turnstileSiteKey)return;
        tsOn=true;tsBox.hidden=false;
        window.samaTurnstileReady=function(){
          widget=window.turnstile.render(tsBox,{sitekey:c.turnstileSiteKey,language:lang,theme:'light',size:'flexible',action:'enquiry',
            callback:function(){if(note.classList.contains('show'))show(null)}});
        };
        var s=document.createElement('script');
        s.src='https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit&onload=samaTurnstileReady';
        s.async=true;s.defer=true;document.head.appendChild(s);
      }).catch(function(){});
    }

    f.addEventListener('submit',function(ev){
      tried=true;
      var allOk=fields.map(check).every(Boolean);
      if(!allOk){ev.preventDefault();var first=f.querySelector('[aria-invalid]');if(first)first.focus();return}
      if(tsOn&&!tsToken()){ev.preventDefault();show(note,msg('captcha'));return}
      if(!window.fetch||!window.FormData)return; // plain form post
      ev.preventDefault();show(null);btn.disabled=true;
      fetch(f.getAttribute('data-api'),{method:'POST',body:new FormData(f),headers:{Accept:'application/json'}})
        .then(function(r){
          if(r.ok){f.reset();if(ts)ts.value=Date.now();tried=false;show(ok);return}
          if(r.status>=500||r.status===404)throw new Error('unavailable');
          return r.json().catch(function(){return {}}).then(function(b){
            if(b.error==='invalid'&&b.fields){b.fields.forEach(function(n){var el=f.elements[n];if(el)setErr(el,msg(n==='email'?'email':n==='phone'?'phone':n==='message'?'short':'invalid'))});var first=f.querySelector('[aria-invalid]');if(first)first.focus()}
            else if(b.error==='captcha')show(note,msg('captcha'));
            else if(b.error==='rate_limited')show(note,msg('rate'));
            else show(err);
          });
        })
        .catch(function(){if(f.getAttribute('data-mailto'))mailto(f);else show(err)})
        .then(function(){btn.disabled=false;tsReset()});
    });
  });
})();
