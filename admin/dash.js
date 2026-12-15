(function(){
  var CLS=[['human','Human','s1'],['ai','AI','s2'],['bot','Bot','s3'],['automated','Automated','s4'],['unverified','Unverified','s5']];
  var AIREF=/(^|\.)(chatgpt\.com|chat\.openai\.com|openai|perplexity(\.ai)?|claude\.ai|gemini\.google\.com|copilot\.microsoft\.com|you\.com|phind\.com|meta\.ai|grok\.com|deepseek\.com|chat\.mistral\.ai|poe\.com)$/i;
  var $=function(id){return document.getElementById(id)};
  var esc=function(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return '&#'+c.charCodeAt(0)+';'})};
  var fmt=function(n){return (n||0).toLocaleString('en-US')};
  var tip=$('tip');
  function table(cols,rows,empty){
    if(!rows.length)return '<p class="empty">'+(empty||'Nothing yet.')+'</p>';
    return '<table><thead><tr>'+cols.map(function(c){return '<th'+(c.n?' class="n"':'')+'>'+c.h+'</th>'}).join('')+'</tr></thead><tbody>'+
      rows.map(function(r){return '<tr>'+cols.map(function(c){var v=c.f?c.f(r):esc(r[c.k]);return '<td class="'+(c.n?'n':'')+(c.cl?' '+c.cl:'')+'">'+v+'</td>'}).join('')+'</tr>'}).join('')+'</tbody></table>';
  }
  function when(ts){var d=new Date(ts);return d.toLocaleDateString('en-GB',{day:'2-digit',month:'short'})+' '+d.toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'})}
  function label(c){for(var i=0;i<CLS.length;i++)if(CLS[i][0]===c)return '<span class="tag"><i class="sw '+CLS[i][2]+'"></i>'+CLS[i][1]+'</span>';return esc(c)}

  function tiles(d){
    var t={},all=0;d.totals.forEach(function(r){t[r.cls]=r.n;all+=r.n});
    var h='<div class="tile" style="--c:#0b2a4f"><small>All page views</small><b>'+fmt(all)+'</b><small>'+d.days+' days</small></div>';
    CLS.forEach(function(c){var n=t[c[0]]||0;h+='<div class="tile" style="--c:var(--'+c[2]+')"><small>'+c[1]+'</small><b>'+fmt(n)+'</b><small>'+(all?Math.round(n*100/all):0)+'% of views'+(c[0]==='ai'?' · '+fmt(d.blocked)+' blocked':'')+'</small></div>'});
    $('tiles').innerHTML=h;
  }

  function chart(d){
    $('legend').innerHTML=CLS.map(function(c){return '<span><i class="sw '+c[2]+'"></i>'+c[1]+'</span>'}).join('');
    var by={};d.daily.forEach(function(r){(by[r.day]=by[r.day]||{})[r.cls]=r.n});
    var days=[],now=new Date();for(var i=d.days-1;i>=0;i--){days.push(new Date(now.getTime()-i*864e5).toISOString().slice(0,10))}
    var max=1;days.forEach(function(k){var s=0;CLS.forEach(function(c){s+=(by[k]||{})[c[0]]||0});if(s>max)max=s});
    var raw=max/4,mag=Math.pow(10,Math.floor(Math.log10(raw))),tick=[1,2,5,10].map(function(m){return m*mag}).filter(function(v){return v>=raw})[0];tick=Math.max(1,tick);var nice=tick*4;
    var W=1000,H=260,L=40,B=24,T=8,pw=W-L-8,ph=H-B-T,bw=pw/days.length,g=Math.max(1,Math.min(6,bw*.25));
    var s='<svg viewBox="0 0 '+W+' '+H+'" role="img" aria-label="Stacked bars of page views per day by visitor group">';
    for(var j=0;j<=4;j++){var v=nice*j/4,y=T+ph-ph*j/4;s+='<line x1="'+L+'" x2="'+(W-8)+'" y1="'+y+'" y2="'+y+'" stroke="#e6e8ec"/><text x="'+(L-6)+'" y="'+(y+4)+'" text-anchor="end">'+fmt(Math.round(v))+'</text>'}
    var every=Math.ceil(days.length/10);
    days.forEach(function(k,i){var x=L+i*bw+g/2,w=bw-g,y=T+ph,row=by[k]||{};
      var segs=CLS.filter(function(c){return row[c[0]]});
      segs.forEach(function(c,si){var h=ph*row[c[0]]/nice,top=si===segs.length-1;var hh=Math.max(h-(si?2:0),.5);y-=h;
        s+=top&&hh>4?'<path d="M'+x+','+(y+hh)+'V'+(y+3)+'q0,-3 3,-3h'+(w-6)+'q3,0 3,3V'+(y+hh)+'z" style="fill:var(--'+c[2]+')"/>':'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+hh+'" style="fill:var(--'+c[2]+')"/>'});
      if(i%every===0)s+='<text x="'+(x+w/2)+'" y="'+(H-6)+'" text-anchor="middle">'+k.slice(5)+'</text>';
      s+='<rect class="hit" data-day="'+k+'" x="'+(L+i*bw)+'" y="'+T+'" width="'+bw+'" height="'+ph+'" fill="transparent"/>';
    });
    s+='<line x1="'+L+'" x2="'+(W-8)+'" y1="'+(T+ph)+'" y2="'+(T+ph)+'" stroke="#c9ced6"/></svg>';
    $('chart').innerHTML=s;
    [].forEach.call($('chart').querySelectorAll('.hit'),function(r){
      r.addEventListener('pointermove',function(e){var k=r.getAttribute('data-day'),row=by[k]||{},tot=0;
        var h='<b>'+k+'</b>';CLS.forEach(function(c){tot+=row[c[0]]||0;h+='<br><i class="sw '+c[2]+'"></i>'+c[1]+': '+fmt(row[c[0]]||0)});
        tip.innerHTML=h+'<br>Total: '+fmt(tot);tip.hidden=false;
        var x=Math.min(e.clientX+14,window.innerWidth-170);tip.style.left=x+'px';tip.style.top=(e.clientY+14)+'px';r.setAttribute('fill','rgba(0,0,0,.04)')});
      r.addEventListener('pointerleave',function(){tip.hidden=true;r.setAttribute('fill','transparent')});
    });
    $('daytable').innerHTML=table([{h:'Day',k:'day'}].concat(CLS.map(function(c){return {h:c[1],n:1,f:function(r){return fmt(r[c[0]])}}})),
      days.slice().reverse().map(function(k){var o={day:k};CLS.forEach(function(c){o[c[0]]=(by[k]||{})[c[0]]||0});return o}));
  }

  var PURPOSE={training:'Collects pages to train AI',search:'Builds AI search index',assistant:'Fetched live for a user question',agent:'AI agent browsing'};
  function render(d){
    tiles(d);chart(d);
    $('agents').innerHTML=table([{h:'Agent',k:'agent'},{h:'Company',k:'operator'},{h:'Why it visits',f:function(r){return esc(PURPOSE[r.purpose]||r.purpose)}},{h:'Views',n:1,f:function(r){return fmt(r.n)}},{h:'Blocked',n:1,f:function(r){return fmt(r.blocked)}},{h:'Last seen',f:function(r){return when(r.last)}}],d.agents,'No AI visits yet.');
    $('refs').innerHTML=table([{h:'Came from',f:function(r){return esc(r.ref)+(AIREF.test(r.ref)?' <span class="tag"><i class="sw s2"></i>AI</span>':'')}},{h:'Views',n:1,f:function(r){return fmt(r.n)}}],d.refs,'No referrals yet.');
    $('pages').innerHTML=table([{h:'Page',k:'path'}].concat(CLS.map(function(c){return {h:c[1],n:1,f:function(r){return fmt(r[c[0]])}}})).concat([{h:'Total',n:1,f:function(r){return fmt(r.n)}}]),d.pages);
    $('recent').innerHTML=table([{h:'Time',f:function(r){return when(r.ts)}},{h:'Page',k:'path'},{h:'Group',f:function(r){return label(r.cls)+(r.status===403?' <span class="tag">Blocked</span>':'')}},{h:'Who',f:function(r){return esc(r.agent||'')}},{h:'Country',k:'country'},{h:'From',k:'ref'},{h:'Browser / user agent',k:'ua',cl:'ua'}],d.recent);
  }

  function load(){
    var msg=$('msg');msg.hidden=true;
    fetch('/admin/api/stats?days='+$('days').value,{credentials:'same-origin',cache:'no-store'})
      .then(function(r){return r.json().then(function(j){if(!r.ok)throw new Error(j.error||('HTTP '+r.status));return j})})
      .then(render).catch(function(e){msg.textContent='Could not load data: '+e.message;msg.hidden=false});
  }
  $('days').addEventListener('change',load);
  load();
})();
