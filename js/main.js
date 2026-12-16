(()=>{
const $=s=>document.querySelector(s), reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
const fine=matchMedia('(hover:hover) and (pointer:fine)').matches;

/* scrolling tab title, as on the old site */
let t="AONSI DIGITAL • Good to Great •          ";
if(!reduce) setInterval(()=>{t=t.slice(1)+t[0];document.title=t},150);

/* mobile menu */
const tb=$('.top'),nv=$('#nav');
tb.addEventListener('click',()=>{const o=nv.classList.toggle('open');tb.setAttribute('aria-expanded',o)});
nv.addEventListener('click',e=>{if(e.target.tagName==='A'){nv.classList.remove('open');tb.setAttribute('aria-expanded',false)}});

/* cursor */
const ARROW='<svg viewBox="0 0 100 100"><g fill="#F15A24" stroke="#F15A24" stroke-linejoin="round" stroke-width="10"><path d="M50 6 L90 80 L50 66 L10 80 Z"/><path d="M50 70 L50 94" stroke-width="12" stroke-linecap="round"/></g></svg>';
let cx=-100,cy=-100,tx=-100,ty=-100,cur,lab;
function burstAt(x,y){
  if(reduce)return;
  for(let i=0;i<5;i++){
    const a=-90+(i-2)*32,d=document.createElement('span');d.className='burst';
    d.style.left=x+'px';d.style.top=y+'px';document.body.appendChild(d);
    const r=a*Math.PI/180,dx=Math.cos(r)*38,dy=Math.sin(r)*38;
    d.animate([{transform:`translate(-50%,-50%) rotate(${a+90}deg) translateY(-14px)`,opacity:1},{transform:`translate(calc(-50% + ${dx}px),calc(-50% + ${dy}px)) rotate(${a+90}deg) translateY(-14px)`,opacity:0}],{duration:520,easing:'cubic-bezier(.2,.8,.2,1)'}).onfinish=()=>d.remove();
  }
}
if(fine&&!reduce){
  document.documentElement.classList.add('has-cur');
  cur=document.createElement('div');cur.className='cur';cur.innerHTML=ARROW;
  lab=document.createElement('div');lab.className='curl';
  document.body.append(cur,lab);
  addEventListener('pointermove',e=>{tx=e.clientX;ty=e.clientY;cur.style.opacity=1;
    const f=e.target.closest&&e.target.closest('input,textarea,select');cur.style.opacity=f?0:1;
    const el=e.target.closest&&e.target.closest('[data-cur]');
    if(el){lab.textContent=el.dataset.cur;lab.classList.add('on');lab.style.opacity=1}else{lab.classList.remove('on');lab.style.opacity=0}});
  document.addEventListener('mouseleave',()=>{cur.style.opacity=0;lab.style.opacity=0});
  addEventListener('pointerdown',e=>{burstAt(e.clientX,e.clientY)});
  (function loop(){cx+=(tx-cx)*.28;cy+=(ty-cy)*.28;
    cur.style.transform=`translate(${cx}px,${cy}px)`;lab.style.transform=`translate(${cx}px,${cy}px) scale(${lab.classList.contains('on')?1:.6})`;requestAnimationFrame(loop)})();
}

/* good to great slider */
const cmp=$('#cmp'),rng=$('#rng');
function setP(v){cmp&&cmp.style.setProperty('--p',v+'%')}
function demo(){
  if(!cmp)return;
  if(reduce){setP(50);return}
  const t0=performance.now(),D=2600;
  (function step(t){const k=Math.min(1,(t-t0)/D);
    const v=k<.5?8+(1-Math.pow(1-k*2,3))*62:70-(k-.5)*2*20; // 8 -> 70 -> 50
    if(!cmp.dataset.touched){setP(v);rng.value=v}
    if(k<1&&!cmp.dataset.touched)requestAnimationFrame(step)})(t0);
}
if(cmp){setP(8);rng.value=8;rng.addEventListener('input',()=>{cmp.dataset.touched=1;setP(rng.value)})}

/* active nav */
const links=[...document.querySelectorAll('.rail nav a')];
const secs=links.map(a=>document.getElementById(a.hash.slice(1))).filter(Boolean);
if(secs.length){
  const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){links.forEach(a=>a.classList.toggle('on',a.hash==='#'+e.target.id))}}),{rootMargin:'-40% 0px -55% 0px'});
  secs.forEach(s=>io.observe(s));
}

/* start: content is visible at once, the live 3D robot follows when the page is idle */
setTimeout(demo,400);initBot();
(function(){
  const r=$('#robot'),c=navigator.connection||{};
  if(!r||!$('.hero')||reduce||c.saveData||/2g|3g/.test(c.effectiveType||''))return; // the still image stays
  const V='?v=9',add=u=>new Promise((ok,no)=>{const s=document.createElement('script');s.src=u+V;s.async=false;s.onload=ok;s.onerror=no;document.head.appendChild(s)});
  const go=()=>Promise.all([add('js/robot-mesh.js'),add('js/robot.js')]).catch(()=>{});
  const idle=()=>(window.requestIdleCallback||(f=>setTimeout(f,300)))(go,{timeout:2500});
  if(document.readyState==='complete')idle();else addEventListener('load',idle);
})();

/* space background */
(function(){
  const c=document.createElement('canvas');c.id='space';document.body.prepend(c);
  const x=c.getContext('2d');let W,H,D,stars=[],shoot=null,mx=0,my=0,tmx=0,tmy=0;
  function size(){D=Math.min(2,devicePixelRatio||1);W=c.width=innerWidth*D;H=c.height=innerHeight*D;
    const n=Math.min(260,Math.round(innerWidth*innerHeight/5000));
    stars=Array.from({length:n},()=>({x:Math.random()*W,y:Math.random()*H,z:Math.random(),r:(Math.random()*1.5+.5)*D,t:Math.random()*6.28,c:['#1C443C','#1C443C','#1C443C','#41BDCC','#F15A24'][Math.random()*5|0]}))}
  size();addEventListener('resize',size);
  addEventListener('pointermove',e=>{tmx=(e.clientX/innerWidth-.5);tmy=(e.clientY/innerHeight-.5)});
  function frame(t){
    x.clearRect(0,0,W,H);mx+=(tmx-mx)*.04;my+=(tmy-my)*.04;
    for(const s of stars){
      const px=(s.x-mx*s.z*40*D+W)%W,py=(s.y-my*s.z*40*D+H)%H;
      x.globalAlpha=.25+.6*Math.abs(Math.sin(t/900*(.4+s.z)+s.t))*(.4+s.z*.6);
      x.fillStyle=s.c;x.beginPath();x.arc(px,py,s.r*(.6+s.z*.8),0,6.283);x.fill();
    }
    x.globalAlpha=1;
    if(!shoot&&Math.random()<.004){const y=Math.random()*H*.5;shoot={x:Math.random()*W*.7+W*.2,y,l:0}}
    if(shoot){shoot.x-=14*D;shoot.y+=6*D;shoot.l+=1;
      const g=x.createLinearGradient(shoot.x,shoot.y,shoot.x+120*D,shoot.y-50*D);g.addColorStop(0,'rgba(241,90,36,.9)');g.addColorStop(1,'rgba(241,90,36,0)');
      x.strokeStyle=g;x.lineWidth=2*D;x.beginPath();x.moveTo(shoot.x,shoot.y);x.lineTo(shoot.x+120*D,shoot.y-50*D);x.stroke();
      if(shoot.l>60)shoot=null}
    if(!reduce&&!document.hidden)requestAnimationFrame(frame)
  }
  if(reduce)frame(0);else requestAnimationFrame(frame);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden&&!reduce)requestAnimationFrame(frame)});
})();

function initBot(){
  const r=document.getElementById("robot");if(!r)return;
  const f=()=>r.classList.toggle('dim',scrollY>innerHeight*(innerWidth<=1000?.1:.45));
  addEventListener('scroll',f,{passive:true});f();
}

/* contact form */
const f=$('#cf');
if(f){
  const msg=$('#msg'),btn=$('#send');
  f.addEventListener('submit',async e=>{
    e.preventDefault();msg.className='msg';
    const d=Object.fromEntries(new FormData(f));
    if(!d.name||!d.email||!/^\S+@\S+\.\S+$/.test(d.email)||!d.message){msg.classList.add('err');msg.textContent='Bitte Name, gültige E-Mail und Nachricht ausfüllen.';return}
    if(!f.consent.checked){msg.classList.add('err');msg.textContent='Bitte bestätigen Sie die Datenschutzerklärung.';return}
    btn.disabled=true;msg.textContent='Wird gesendet …';
    try{
      const r=await fetch('/api/contact',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(d)});
      const j=await r.json().catch(()=>({}));
      if(!r.ok||!j.ok)throw 0;
      f.reset();msg.classList.add('ok');msg.textContent='Danke! Wir haben Ihre Anfrage erhalten und melden uns innerhalb von 24 Stunden.';
    }catch(_){
      msg.classList.add('err');msg.innerHTML='Das Senden hat nicht geklappt. Bitte schreiben Sie direkt an <a href="mailto:info@aonsi.de">info@aonsi.de</a>.';
    }finally{btn.disabled=false}
  });
}
})();
