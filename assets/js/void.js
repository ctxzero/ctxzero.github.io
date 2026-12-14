/* VOID - effects layer. Loaded after site.js, touches only what it adds. */
(function(){
'use strict';
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
const FINE=matchMedia('(hover: hover) and (pointer: fine)').matches;
const GLYPHS='▓▒░█<>/\\|{}[]#$%&*01xX§¶∆◊';

/* ── decrypt: text resolves out of noise ── */
function scramble(el,{dur=900,keep=' ',from=null}={}){
  if(el._scr) cancelAnimationFrame(el._scr);
  const target=el.dataset.final||(el.dataset.final=el.textContent);
  if(RM){ el.textContent=target; return; }
  const t0=performance.now(), n=target.length;
  const order=[...Array(n).keys()].map(i=>i/n*.6+Math.random()*.4);
  (function step(now){
    const p=Math.min(1,(now-t0)/dur); let out='';
    for(let i=0;i<n;i++){ const c=target[i];
      out+= (keep.includes(c)||p>=order[i]) ? c : GLYPHS[(Math.random()*GLYPHS.length)|0]; }
    el.textContent=out;
    if(p<1) el._scr=requestAnimationFrame(step); else { el.textContent=target; el._scr=0; }
  })(t0);
}

/* ── reveal observer ── */
const seen=new IntersectionObserver(es=>es.forEach(e=>{
  if(!e.isIntersecting) return; let el=e.target; el.classList.add('in'); seen.unobserve(el);
  if(el._h2){ el=el._h2; el.classList.add('in'); }   /* a fully clipped heading never intersects, so its parent is watched */
  if(el.classList.contains('h2')){ setTimeout(()=>{ el.classList.add('glitch'); setTimeout(()=>el.classList.remove('glitch'),600); },700); }
  if(el.classList.contains('lbl')){ const b=el.querySelector('b'), t=el.querySelector('span'); b&&scramble(b,{dur:700}); t&&scramble(t,{dur:1100}); }
}),{threshold:.15,rootMargin:'0px 0px -8% 0px'});
function rv(el,delay){ if(!el) return; el.classList.add('rv'); if(delay) el.style.setProperty('--rd',delay); seen.observe(el); }

/* ── section labels + headings ── */
const SECS=['about','work','writeups','team','credentials','contact'];
SECS.forEach((id,i)=>{
  const sec=document.getElementById(id); if(!sec) return;
  const h=sec.querySelector('.h2,.big'); if(!h) return;
  const lbl=document.createElement('p'); lbl.className='lbl'; lbl.setAttribute('aria-hidden','true');
  lbl.innerHTML=`<b>[${String(i+1).padStart(2,'0')}]</b><span>${id}</span><i></i>`;
  const head=h.parentNode.classList.contains('head')?h.parentNode:null;
  (head?head.parentNode:h.parentNode).insertBefore(lbl,head||h);
  seen.observe(lbl);
  if(h.classList.contains('h2')){ h.dataset.text=h.textContent; h.classList.add('rv'); const host=head||h.parentNode; host._h2=h; seen.observe(host);
    if(FINE&&!RM) h.addEventListener('mouseenter',()=>{ h.classList.remove('glitch'); void h.offsetWidth; h.classList.add('glitch'); setTimeout(()=>h.classList.remove('glitch'),600); }); }
});

/* ── everything else drifts in ── */
$$('.head p').forEach(el=>rv(el,.15));
rv($('.about>div:first-child'),0); rv($('.kv'),.15);
$$('.stat').forEach((el,i)=>rv(el,i*.08));
$$('.acc-i').forEach((el,i)=>rv(el,i*.05));
$$('.tool>div').forEach((el,i)=>rv(el,i*.15));
$$('.ev').forEach((el,i)=>rv(el,i*.08));
$$('.cr,.cr-s').forEach((el,i)=>rv(el,i*.07));
$$('.links .lk').forEach((el,i)=>rv(el,i*.06));
rv($('.contact .lede'),.1);

/* ── statement lights up word by word with scroll ── */
(function(){
  const st=$('.statement'); if(!st||RM) return;
  const wrap=node=>{ [...node.childNodes].forEach(c=>{
    if(c.nodeType===3){ const f=document.createDocumentFragment();
      c.textContent.split(/(\s+)/).forEach(w=>{ if(!w) return; if(/^\s+$/.test(w)) f.appendChild(document.createTextNode(w)); else { const s=document.createElement('span'); s.className='w'; s.textContent=w; f.appendChild(s); } });
      c.replaceWith(f); }
    else if(c.nodeType===1&&!c.classList.contains('w')) wrap(c); }); };
  wrap(st); const ws=[...st.querySelectorAll('.w')];
  let q=false; const upd=()=>{ q=false; const r=st.getBoundingClientRect(), vh=innerHeight;
    const p=Math.min(1,Math.max(0,(vh*.85-r.top)/(r.height+vh*.45)));
    const k=Math.round(p*ws.length); ws.forEach((w,i)=>w.classList.toggle('on',i<k)); };
  addEventListener('scroll',()=>{ if(!q){ q=true; requestAnimationFrame(upd); } },{passive:true}); upd();
})();

/* ── marquees: drift, and lean into the scroll speed ── */
(function(){
  const rows=$$('.mq-row'); if(!rows.length) return;
  rows.forEach(r=>{ r.innerHTML+=r.innerHTML; });               /* duplicate for a seamless loop */
  if(RM) return;
  let x=0, v=0, lastY=scrollY, lastT=performance.now(), alive=false;
  function frame(now){
    if(!alive) return;
    const dt=Math.min(.05,(now-lastT)/1000); lastT=now;
    const dy=scrollY-lastY; lastY=scrollY; v+=(dy*1.2-v)*.12;
    x+=dt*60+v*.6;
    rows.forEach((r,i)=>{ const w=r.scrollWidth/2||1; const dir=i%2?1:-1; const off=((x*dir)%w+w)%w;
      r.style.transform=`translate3d(${-off}px,0,0) skewX(${(-v*.08*dir).toFixed(2)}deg)`; });
    requestAnimationFrame(frame);
  }
  const io=new IntersectionObserver(es=>{ const vis=es.some(e=>e.isIntersecting)||$$('.mq').some(m=>{ const r=m.getBoundingClientRect(); return r.bottom>0&&r.top<innerHeight; });
    if(vis&&!alive){ alive=true; lastT=performance.now(); requestAnimationFrame(frame); } else if(!vis) alive=false; });
  $$('.mq').forEach(m=>io.observe(m));
})();


/* ── nav + writeup names decrypt on hover ── */
if(FINE&&!RM){
  $$('.nav-links a,.nav .ct').forEach(a=>a.addEventListener('mouseenter',()=>scramble(a,{dur:450})));
  document.addEventListener('mouseover',e=>{ const w=e.target.closest('.wr'); if(!w||w._h) return; w._h=1;
    const n=w.querySelector('.nm'); n&&scramble(n,{dur:500}); w.addEventListener('mouseleave',()=>{ w._h=0; },{once:true}); });
}

/* ── HUD: section + depth ── */
(function(){
  const hud=document.createElement('div'); hud.className='hud'; hud.setAttribute('aria-hidden','true');
  hud.innerHTML='<span class="hs">void</span><span class="bar"><i></i></span><span class="hp">000</span>';
  document.body.appendChild(hud);
  const hs=hud.querySelector('.hs'), hp=hud.querySelector('.hp'), bar=hud.querySelector('.bar'), hero=$('#hero');
  const secs=SECS.map(id=>document.getElementById(id)).filter(Boolean);
  let cur='', q=false;
  function upd(){ q=false;
    const y=scrollY, max=document.documentElement.scrollHeight-innerHeight, p=max>0?y/max:0;
    hud.classList.toggle('on',!hero||y>hero.offsetHeight-innerHeight*.6);
    hp.textContent=String(Math.round(p*100)).padStart(3,'0'); bar.style.setProperty('--sp',p.toFixed(3));
    let name='void'; secs.forEach(s=>{ if(s.getBoundingClientRect().top<innerHeight*.5) name=s.id; });
    if(name!==cur){ cur=name; hs.textContent=name; scramble(hs,{dur:500}); delete hs.dataset.final; }
  }
  addEventListener('scroll',()=>{ if(!q){ q=true; requestAnimationFrame(upd); } },{passive:true}); upd();
})();

/* ── the footer word is sized to fill the width exactly ── */
(function(){ const g=$('.giant'); if(!g) return; const sp=g.querySelector('.g-d');
  const fit=()=>{ g.style.setProperty('--gs','100px'); const w=sp.getBoundingClientRect().width||1; g.style.setProperty('--gs',(100*g.clientWidth/w*.98).toFixed(1)+'px'); };
  (document.fonts&&document.fonts.ready?document.fonts.ready:Promise.resolve()).then(fit); addEventListener('resize',fit,{passive:true}); })();

/* ── the footer word follows the light ── */
(function(){
  const g=$('.giant'), l=g&&g.querySelector('.g-l'); if(!g||!FINE) return;
  addEventListener('pointermove',e=>{ const r=g.getBoundingClientRect(); if(r.bottom<-300||r.top>innerHeight+300) return;
    const sr=l.getBoundingClientRect(); l.style.setProperty('--gx',(e.clientX-sr.left)+'px'); l.style.setProperty('--gy',(e.clientY-sr.top)+'px'); },{passive:true});
})();


/* ── sections unfold as they come up out of the dark ── */
(function(){
  if(RM) return;
  const secs=$$('.sec'); let q=false;
  function upd(){ q=false; const vh=innerHeight;
    secs.forEach(s=>{ const t=s.getBoundingClientRect().top;
      const u=Math.min(1,Math.max(0,(vh*1.02-t)/(vh*.6)));
      const e=1-Math.pow(1-u,3);
      if(s._u!==e){ s._u=e; s.style.setProperty('--u',e.toFixed(3)); } }); }
  addEventListener('scroll',()=>{ if(!q){ q=true; requestAnimationFrame(upd); } },{passive:true});
  addEventListener('resize',upd,{passive:true}); upd();
})();

/* ── warp: stars flying past behind the page, faster when you scroll fast ── */
(function(){
  if(RM) return;
  const cv=document.createElement('canvas'); cv.className='warp'; cv.setAttribute('aria-hidden','true');
  document.body.insertBefore(cv,document.body.firstChild);
  const ctx=cv.getContext('2d'), hero=$('#hero');
  let W=0,H=0,stars=[],alive=false,last=0,v=0,lastY=scrollY;
  function size(){ W=cv.width=innerWidth; H=cv.height=innerHeight;
    stars=Array.from({length:Math.min(220,Math.round(W*H/7000))},()=>spawn({},true)); }
  function spawn(o,any){ o.x=(Math.random()-.5)*W*1.6; o.y=(Math.random()-.5)*H*1.6; o.z=any?Math.random()*W:W; o.pz=o.z; return o; }
  function frame(now){
    if(!alive) return;
    const dt=Math.min(.05,(now-(last||now))/1000); last=now;
    const dy=Math.abs(scrollY-lastY); lastY=scrollY; v+=(Math.min(dy,160)-v)*.08;
    const sp=(24+v*16)*dt*12;
    ctx.clearRect(0,0,W,H); const cx=W/2, cy=H*.42;
    for(const s of stars){
      s.pz=s.z; s.z-=sp; if(s.z<1){ spawn(s,false); continue; }
      const k=W*.5, x=cx+s.x/s.z*k, y=cy+s.y/s.z*k, px=cx+s.x/s.pz*k, py=cy+s.y/s.pz*k;
      if(x<0||x>W||y<0||y>H){ spawn(s,false); continue; }
      const a=Math.min(.55,(1-s.z/W)*.7);
      ctx.strokeStyle='rgba(255,255,255,'+a.toFixed(3)+')'; ctx.lineWidth=Math.max(.5,(1-s.z/W)*1.6);
      ctx.beginPath(); ctx.moveTo(px,py); ctx.lineTo(x,y); ctx.stroke();
    }
    requestAnimationFrame(frame);
  }
  const start=()=>{ if(alive) return; alive=true; last=0; requestAnimationFrame(frame); }, stop=()=>{ alive=false; };
  function check(){ const past=!hero||scrollY>hero.offsetHeight-innerHeight*.5; cv.classList.toggle('on',past);
    (past&&!document.hidden)?start():stop(); }
  size(); addEventListener('resize',size,{passive:true});
  addEventListener('scroll',check,{passive:true}); document.addEventListener('visibilitychange',check); check();
})();
})();
