(function(){
  var btn=document.querySelector('.menu-btn'),nav=document.getElementById('nav');
  if(btn&&nav){btn.addEventListener('click',function(){var o=nav.classList.toggle('open');btn.setAttribute('aria-expanded',o)});}

  var top=document.querySelector('.totop');
  if(top){window.addEventListener('scroll',function(){top.classList.toggle('show',window.scrollY>500)},{passive:true});}

  var y=document.getElementById('year'),Y=new Date().getFullYear();if(y)y.textContent=Y;[].forEach.call(document.querySelectorAll('[data-since]'),function(e){e.textContent=Y-(+e.getAttribute('data-since'))});

  // Hero slideshow
  var slides=[].slice.call(document.querySelectorAll('.hero .slide'));
  var dots=[].slice.call(document.querySelectorAll('.hero-dots button'));
  var copy=[].slice.call(document.querySelectorAll('.hero .copy'));
  if(slides.length>1){
    var i=0,t,reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    function go(n){i=(n+slides.length)%slides.length;
      slides.forEach(function(s,k){s.classList.toggle('on',k===i)});
      dots.forEach(function(d,k){d.classList.toggle('on',k===i);d.setAttribute('aria-current',k===i)});
      copy.forEach(function(c,k){c.hidden=k!==i});}
    function play(){if(!reduce){clearInterval(t);t=setInterval(function(){go(i+1)},6500)}}
    dots.forEach(function(d,k){d.addEventListener('click',function(){go(k);play()})});
    play();
  }

  // Reveal on scroll
  var els=document.querySelectorAll('.reveal');
  if('IntersectionObserver' in window){
    var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{threshold:.12});
    els.forEach(function(e){io.observe(e)});
  } else els.forEach(function(e){e.classList.add('in')});

  // Contact / partner forms -> mailto
  [].forEach.call(document.querySelectorAll('form[data-mailto]'),function(f){
    f.addEventListener('submit',function(ev){ev.preventDefault();
      var to=f.getAttribute('data-mailto'),subj=f.getAttribute('data-subject')||'Website enquiry',lines=[];
      [].forEach.call(f.elements,function(el){if(el.name&&el.value)lines.push(el.getAttribute('data-label')+': '+el.value)});
      window.location.href='mailto:'+to+'?subject='+encodeURIComponent(subj)+'&body='+encodeURIComponent(lines.join('\n'));
    });
  });
})();
