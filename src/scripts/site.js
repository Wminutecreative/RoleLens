/* ---------- page interactions (separate from the flow section logic above) ---------- */
(function(){
const q=(s,r=document)=>r.querySelector(s), qa=(s,r=document)=>[...r.querySelectorAll(s)];
const REDUCE=matchMedia("(prefers-reduced-motion: reduce)").matches;
const ico=n=>`<svg class="xi" aria-hidden="true"><use href="#i-${n}"/></svg>`;
const stamp=()=>new Date().toLocaleString("en-IN",{day:"numeric",month:"short",hour:"2-digit",minute:"2-digit",hour12:false});

/* nav */
const nav=q("#nav"), dd=q("#dd"), burger=q("#burger");
burger.addEventListener("click",()=>{ const o=nav.classList.toggle("open"); burger.setAttribute("aria-expanded",o); });
qa("#mpanel a").forEach(a=>a.addEventListener("click",()=>{ nav.classList.remove("open"); burger.setAttribute("aria-expanded","false"); }));
q("button",dd).addEventListener("click",e=>{ const o=dd.classList.toggle("open"); e.currentTarget.setAttribute("aria-expanded",o); });
document.addEventListener("click",e=>{ if(!dd.contains(e.target)){ dd.classList.remove("open"); q("button",dd).setAttribute("aria-expanded","false"); } });
document.addEventListener("keydown",e=>{ if(e.key==="Escape"){ dd.classList.remove("open"); } });
qa("#ddp a").forEach(a=>a.addEventListener("click",()=>dd.classList.remove("open")));
const prog=q("#prog");
function onS(){ const h=document.documentElement; const r=scrollY/Math.max(1,h.scrollHeight-innerHeight); prog.style.transform=`scaleX(${Math.min(1,r).toFixed(4)})`; }
addEventListener("scroll",onS,{passive:true}); onS();

/* demo dialog */
const dlg=q("#demo");
const openD=e=>{ if(e) e.preventDefault(); dlg.classList.remove("sent"); try{ dlg.showModal(); }catch(_){ dlg.setAttribute("open",""); } };
qa("[data-demo],[data-demo-link]").forEach(b=>b.addEventListener("click",openD));
q("#demox").addEventListener("click",()=>dlg.close());
dlg.addEventListener("click",e=>{ if(e.target===dlg) dlg.close(); });
q("#demof").addEventListener("submit",e=>{ e.preventDefault(); dlg.classList.add("sent"); });

/* reveal on scroll: transform only, text is always visible */
const rv=qa(".x-rv");
if("IntersectionObserver" in window && !REDUCE){
  const io=new IntersectionObserver(es=>es.forEach(en=>{ if(en.isIntersecting){ en.target.classList.add("in"); io.unobserve(en.target); } }),{rootMargin:"0px 0px -8% 0px"});
  rv.forEach(el=>io.observe(el)); setTimeout(()=>rv.forEach(el=>el.classList.add("in")),4000);
} else rv.forEach(el=>el.classList.add("in"));

/* trust: a named person approves */
const apbtn=q("#apbtn"), appr=q("#appr");
apbtn&&apbtn.addEventListener("click",()=>{ appr.innerHTML=`${ico("check")}<span>Approved by Meera Rao, ${stamp()}. Written to the audit trail.</span>`; apbtn.disabled=true; apbtn.textContent="Approved"; });

/* faq */
qa(".x-q").forEach(x=>q("button",x).addEventListener("click",e=>{ const o=x.dataset.open!=="1"; x.dataset.open=o?"1":"0"; e.currentTarget.setAttribute("aria-expanded",o); }));

/* doors: pick your team, see where they sit in the chain */
(function(){
  const P=q("#dpanel"); if(!P) return;
  const S=["Context","Competency","Interview","Evidence","Decision","Readiness"];
  const D={
    ta:{l:"Run intake in one sitting, brief every interviewer, stop chasing feedback.",s:[0,1,2,3],o:["Role Intelligence Brief","Hiring Strategy Blueprint","Interview Kit"]},
    hm:{l:"Know what the role needs before you meet anyone.",s:[0,1,4,5],o:["Competency Framework","Decision Dashboard","30-60-90 Readiness Brief"]},
    ch:{l:"Every senior hire, with its reasons on record.",s:[3,4,5],o:["Decision Dashboard","Executive Summary","One record per hire"]},
    is:{l:"Security status, data handling and the audit trail, in one place.",s:[0,1,2,3,4,5],o:["Audit trail of every approval","Data handling notes","Certifications when earned"]}
  };
  const ts=qa(".x-tm"); const chk='<svg class="xi" aria-hidden="true"><use href="#i-check"/></svg>';
  function show(k){
    ts.forEach(a=>{const on=a.dataset.d===k;a.setAttribute("aria-selected",on);a.tabIndex=on?0:-1;});
    const d=D[k];
    P.innerHTML='<p class="line">'+d.l+'</p><div><div class="k">Where they work in the chain</div><ol class="x-trk">'+
      S.map((n,i)=>{const on=d.s.indexOf(i)>-1;return '<li class="x-st'+(on?' on':'')+'"><i>'+(on?chk:(i+1))+'</i><span>'+n+'<span class="sr"> '+(on?'(involved)':'(not involved)')+'</span></span></li>';}).join("")+
      '</ol></div><div class="x-outs">'+d.o.map(o=>'<span class="x-out">'+chk+o+'</span>').join("")+'</div>';
  }
  ts.forEach((a,i)=>{
    a.addEventListener("click",()=>show(a.dataset.d));
    a.addEventListener("mouseenter",()=>{ if(matchMedia("(hover:hover)").matches) show(a.dataset.d); });
    a.addEventListener("keydown",e=>{ if(e.key!=="ArrowDown"&&e.key!=="ArrowUp") return;
      const n=ts[(i+(e.key==="ArrowDown"?1:ts.length-1))%ts.length]; n.focus(); show(n.dataset.d); e.preventDefault(); });
  });
  show("ta");
})();

/* final CTA: the chain lights up, then the button settles */
(function(){
  const c=q("#chain"); if(!c) return; const li=[...c.children]; const btn=q("#cta .x-btn:not(.ghost)");
  if(REDUCE||!("IntersectionObserver" in window)){li.forEach(x=>x.classList.add("on"));return;}
  const io=new IntersectionObserver(es=>{ if(es[0].isIntersecting){ io.disconnect();
    li.forEach((x,i)=>setTimeout(()=>x.classList.add("on"),i*260));
    setTimeout(()=>{btn&&btn.classList.add("ring");},li.length*260+200);
  }},{threshold:.6}); io.observe(c);
})();


/* one stroke weight for every icon: about 1.8px on screen at any size */
(function(){
  const T=1.8; let raf=0;
  function run(){ raf=0;
    document.querySelectorAll("svg.xi,svg.ic").forEach(s=>{
      if(s.closest(".x-logo")||s.classList.contains("x-mark")) return;
      const w=s.getBoundingClientRect().width; if(!w) return;
      const vb=(s.viewBox&&s.viewBox.baseVal&&s.viewBox.baseVal.width)||24;
      s.style.strokeWidth=(T*vb/w).toFixed(2);
    });
  }
  const sched=()=>{ if(!raf) raf=requestAnimationFrame(run); };
  new MutationObserver(sched).observe(document.body,{childList:true,subtree:true});
  addEventListener("resize",sched); addEventListener("load",sched); sched();
})();

/* scroll highlight */
(()=>{const t=document.getElementById("hlt"); if(!t) return;
  const words=t.textContent.trim().split(/\s+/); t.setAttribute("aria-label",words.join(" "));
  t.innerHTML=words.map(w=>'<span class="hw" aria-hidden="true">'+w.replace(/&/g,"&amp;").replace(/</g,"&lt;")+'</span>').join(" ");
  const ws=[...t.children], n=ws.length;
  const run=()=>{const r=t.getBoundingClientRect(),vh=innerHeight,s=vh*.85,e=vh*.4;
    const p=Math.max(0,Math.min(1,(s-r.top)/(s-e+r.height)));
    ws.forEach((w,i)=>{const k=Math.max(0,Math.min(1,p*(n+3)-i)); w.style.color="rgba(16,38,31,"+(.2+.8*k).toFixed(3)+")";});};
  if(matchMedia("(prefers-reduced-motion:reduce)").matches) return;
  let f=0; const q=()=>{if(!f)f=requestAnimationFrame(()=>{f=0;run();});};
  addEventListener("scroll",q,{passive:true}); addEventListener("resize",q); run();
})();

/* v4: A|B switch */
(function(){
 const cur=document.documentElement.dataset.v;
 qa("[data-ab]").forEach(b=>b.addEventListener("click",()=>{ if(b.dataset.ab===cur) return; try{ parent.postMessage({rlAB:b.dataset.ab},"*"); }catch(e){} }));
 /* focus rings tighten once when in view */
 if("IntersectionObserver" in window){
  const io=new IntersectionObserver(es=>es.forEach(e=>{ if(e.isIntersecting){ e.target.classList.add("go"); io.unobserve(e.target); } }),{threshold:.6});
  qa(".fring").forEach(r=>io.observe(r));
 } else qa(".fring").forEach(r=>r.classList.add("go"));
})();

/* v4: flow chain, one rail, rack focus */
(function(){
 const tr=q("#flTrack"); if(!tr) return;
 const pin=q(".fl-pin",tr), cards=qa(".fl-card",tr), items=qa(".fl-item",tr), ring=q(".fl-ring",tr), N=cards.length, STEP=296, H=248;
 const mq=matchMedia("(min-width:1024px)");
 let f=0, tgt=0, act=-1, raf=0;
 const navH=()=>parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--nav"))||72;
 const span=()=>Math.max(1,tr.offsetHeight-pin.offsetHeight);
 function target(){ const r=tr.getBoundingClientRect(); return Math.min(1,Math.max(0,(navH()-r.top)/span()))*(N-1); }
 function paint(){
  if(!mq.matches){ cards.forEach(c=>{c.style.transform="";c.style.filter="";c.style.opacity="";}); return; }
  cards.forEach((c,i)=>{ const d=i-f, ad=Math.abs(d);
   c.style.transform=`translateY(${(d*STEP-H/2).toFixed(1)}px) scale(${(1-Math.min(ad,2)*.05).toFixed(3)})`;
   c.style.filter=ad<.04?"none":`blur(${(Math.min(ad,2.2)*4.2).toFixed(1)}px)`;
   c.style.opacity=Math.max(0,1-Math.max(0,ad-.15)*.62).toFixed(2);
   c.classList.toggle("act",ad<.5); });
  const a=Math.round(f);
  if(a!==act){ act=a; items.forEach((b,i)=>b.setAttribute("aria-current",i===a)); if(ring&&!REDUCE){ ring.classList.remove("t"); void ring.offsetWidth; ring.classList.add("t"); } }
 }
 function tick(){ tgt=target(); f+=(tgt-f)*(REDUCE?1:.16); if(Math.abs(tgt-f)<.002) f=tgt; paint(); raf=Math.abs(tgt-f)>=.002?requestAnimationFrame(tick):0; }
 const kick=()=>{ if(!raf) raf=requestAnimationFrame(tick); };
 addEventListener("scroll",kick,{passive:true}); addEventListener("resize",kick); mq.addEventListener("change",kick);
 items.forEach((b,i)=>b.addEventListener("click",()=>{ const top=tr.getBoundingClientRect().top+scrollY-navH()+(i/(N-1))*span()+2; scrollTo({top,behavior:REDUCE?"auto":"smooth"}); }));
 f=tgt=target(); paint();
})();

/* v4 B: four tiles, one field */
(function(){
 const box=q("#bento"); if(!box) return;
 const bt=qa(".bn",box), bp=qa(".bp",box); let i=0,t=null;
 function sel(n){ i=n; bt.forEach((b,j)=>{ b.setAttribute("aria-selected",j===n); const g=b.querySelector(".pg"); g.style.animation="none"; void g.offsetWidth; g.style.animation=""; });
  bp.forEach((p,j)=>{ p.classList.toggle("on",j===n); if(j===n) qa(".fring",p).forEach(r=>{ r.classList.remove("go"); void r.offsetWidth; r.classList.add("go"); }); }); }
 function run(){ clearInterval(t); if(REDUCE) return; t=setInterval(()=>sel((i+1)%4),6000); }
 bt.forEach((b,j)=>b.addEventListener("click",()=>{ sel(j); run(); }));
 box.addEventListener("mouseenter",()=>{ box.classList.add("paused"); clearInterval(t); });
 box.addEventListener("mouseleave",()=>{ box.classList.remove("paused"); sel(i); run(); });
 if("IntersectionObserver" in window) new IntersectionObserver(es=>{ if(es[0].isIntersecting) run(); else clearInterval(t); },{threshold:.3}).observe(box);
})();

/* v4 B: weights, one total */
(function(){
 const w=q("#wt"); if(!w) return;
 const rs=qa("input[type=range]",w), os=rs.map((_,i)=>q("#o"+i)), note=q("#wtn"), pill=q(".x-pill",w);
 let vals=rs.map(r=>+r.value);
 rs.forEach((r,i)=>r.addEventListener("input",()=>{
  const v=Math.min(100,Math.max(0,+r.value)), rest=100-v, others=vals.map((x,j)=>j===i?0:x), sum=others.reduce((a,b)=>a+b,0);
  let nv=vals.map((x,j)=>j===i?v:(sum>0?Math.round(others[j]/sum*rest):Math.round(rest/(rs.length-1))));
  const diff=100-nv.reduce((a,b)=>a+b,0); const k=nv.findIndex((_,j)=>j!==i&&nv[j]+diff>=0); if(k>=0) nv[k]+=diff;
  vals=nv; rs.forEach((x,j)=>{ x.value=vals[j]; os[j].textContent=vals[j]+"%"; });
  note.textContent="Edited by you. Recorded in the audit trail."; if(pill) pill.innerHTML=ico("check")+"Set by a person";
 }));
})();

/* v4 B: pillars */
qa(".pil button").forEach(b=>b.addEventListener("click",()=>b.setAttribute("aria-expanded",b.getAttribute("aria-expanded")!=="true")));


/* v5: form */
(function(){ const f=q("#f5"); if(!f) return;
 f.addEventListener("submit",e=>{ e.preventDefault(); if(!f.checkValidity()){ f.reportValidity(); return; } f.classList.add("done"); const b=f.querySelector("button[type=submit]"); if(b){ b.disabled=true; } });
})();
/* v5 A: the line fills as you scroll */
(function(){ const L=q(".cl-list"); if(!L) return;
 const rows=qa(".cl-row",L);
 function upd(){ const r=L.getBoundingClientRect(), mid=innerHeight*.55, p=Math.max(0,Math.min(1,(mid-r.top)/Math.max(1,r.height)));
  L.style.setProperty("--p",(p*100).toFixed(1)+"%"); rows.forEach(w=>{ const t=w.getBoundingClientRect(); w.classList.toggle("in",t.top+t.height/2<innerHeight*.62); }); }
 addEventListener("scroll",upd,{passive:true}); addEventListener("resize",upd); upd();
})();
/* v5 B: three screens */
(function(){ const box=q("#pscr"); if(!box) return;
 const bt=qa(".prB5-l button",box), tb=qa(".tb5 button",box), pn=qa(".scr>.c5",box); let i=0,t=null;
 function sel(n){ i=n; bt.forEach((b,j)=>b.setAttribute("aria-selected",j===n)); tb.forEach((b,j)=>b.setAttribute("aria-selected",j===n)); pn.forEach((p,j)=>p.classList.toggle("on",j===n)); }
 function run(){ clearInterval(t); if(REDUCE) return; t=setInterval(()=>sel((i+1)%3),7000); }
 [...bt,...tb].forEach((b,k)=>b.addEventListener("click",()=>{ sel(k%3); run(); }));
 box.addEventListener("mouseenter",()=>clearInterval(t)); box.addEventListener("mouseleave",run);
 if("IntersectionObserver" in window) new IntersectionObserver(es=>{ if(es[0].isIntersecting) run(); else clearInterval(t); },{threshold:.3}).observe(box);
 sel(0);
})();

/* v8: accordions open one at a time */
(function(){ const pb=qa(".pil button"); pb.forEach(b=>b.addEventListener("click",()=>{ if(b.getAttribute("aria-expanded")==="true") pb.forEach(o=>{ if(o!==b) o.setAttribute("aria-expanded","false"); }); }));
 const qs=qa(".x-q"); qs.forEach(x=>q("button",x).addEventListener("click",()=>{ if(x.dataset.open==="1") qs.forEach(o=>{ if(o!==x){ o.dataset.open="0"; q("button",o).setAttribute("aria-expanded","false"); } }); }));
})();
/* v8: drawn screens scale to their frame */
(function(){ const bg=qa(".sc-bg"); if(!bg.length) return; function fit(){ bg.forEach(b=>{ const w=b.clientWidth; if(w) b.style.setProperty("--s",(w/960).toFixed(4)); }); }
 addEventListener("resize",fit); fit(); setTimeout(fit,300); window.__fitScr=fit;
})();
/* v8 B: stages follow the scroll, tabs still work */
(function(){ const box=q("#stg8"); if(!box) return; const tr=q(".st-track"), tb=qa(".st-tabs button",box), pn=qa(".st-pn",box), N=tb.length; let cur=-1;
 const desk=()=>innerWidth>=1024;
 function sel(n){ if(n===cur) return; cur=n; tb.forEach((b,j)=>{ b.setAttribute("aria-selected",j===n); b.tabIndex=j===n?0:-1; }); pn.forEach((p,j)=>p.classList.toggle("on",j===n)); window.__fitScr&&window.__fitScr(); }
 function total(){ return tr.offsetHeight-(innerHeight-72); }
 function onS(){ if(!desk()) return; const r=tr.getBoundingClientRect(), p=Math.max(0,Math.min(.9999,(72-r.top)/Math.max(1,total()))); sel(Math.floor(p*N)); }
 tb.forEach((b,k)=>{ b.addEventListener("click",()=>{ if(desk()){ const top=tr.getBoundingClientRect().top+scrollY-72; scrollTo({top:top+(k+.5)/N*total(),behavior:REDUCE?"auto":"smooth"}); } else sel(k); });
  b.addEventListener("keydown",e=>{ if(e.key==="ArrowRight") tb[(k+1)%N].click(), tb[(k+1)%N].focus(); if(e.key==="ArrowLeft") tb[(k+N-1)%N].click(), tb[(k+N-1)%N].focus(); }); });
 addEventListener("scroll",onS,{passive:true}); addEventListener("resize",onS); sel(0); onS();
})();
/* v8 A: who it is for */
(function(){ const box=q("#dr8"); if(!box) return; const tb=qa(".dr-tabs button",box), pn=qa(".dr-pn",box);
 function sel(n,f){ tb.forEach((b,j)=>{ b.setAttribute("aria-selected",j===n); b.tabIndex=j===n?0:-1; }); pn.forEach((p,j)=>p.classList.toggle("on",j===n)); if(f) tb[n].focus(); }
 tb.forEach((b,k)=>{ b.addEventListener("click",()=>sel(k)); b.addEventListener("keydown",e=>{ if(e.key==="ArrowRight") sel((k+1)%tb.length,1); if(e.key==="ArrowLeft") sel((k+tb.length-1)%tb.length,1); }); }); sel(0);
})();
/* v8: who it is for, moved with arrows */
(function(){ const t=q("#dr8t"); if(!t) return; const p=q("#dr-p"), n=q("#dr-n"), cs=qa(".g-bt",t); let i=0;
 function max(){ return Math.max(0,t.scrollWidth-t.parentNode.clientWidth); }
 function go(k){ if(innerWidth<1024){ t.style.transform=""; return; } const step=cs[0].offsetWidth+12; const m=max(); let x=Math.min(k*step,m); i=Math.round(x/step)+(x>=m&&k*step>m?0:0); i=Math.max(0,Math.min(k,Math.ceil(m/step))); x=Math.min(i*step,m);
  t.style.transform="translateX("+(-x)+"px)"; p.disabled=x<=0; n.disabled=x>=m-1; }
 p.addEventListener("click",()=>go(i-1)); n.addEventListener("click",()=>go(i+1)); addEventListener("resize",()=>go(i)); go(0);
})();

/* v11 A: problem to solution */
(function(){ const z=q("#pz"); if(!z) return; const bt=qa(".pz-tg button",z); qa(".pz-ln path",z).forEach(p=>p.setAttribute("pathLength","1")); let t=null, s=0, user=false;
 function set(n){ s=n; z.dataset.s=n; bt.forEach(b=>b.setAttribute("aria-pressed",String(+b.dataset.s===n))); }
 function run(){ clearInterval(t); if(REDUCE||user) return; t=setInterval(()=>set(s?0:1),3800); }
 bt.forEach(b=>b.addEventListener("click",()=>{ user=true; clearInterval(t); set(+b.dataset.s); }));
 if(REDUCE){ set(1); return; }
 if("IntersectionObserver" in window) new IntersectionObserver(es=>{ if(es[0].isIntersecting){ if(!user&&s===0) setTimeout(()=>{ if(!user) set(1); },900); run(); } else clearInterval(t); },{threshold:.4}).observe(z); else run();
})();

/* v12 A: product, open and close */
(function(){ const z=q("#ac12"); if(!z) return; const it=qa(".ac-i",z), tl=qa(".ac-t",z);
 function open(n){ it.forEach((e,j)=>{ const on=j===n; e.classList.toggle("on",on); q("button",e).setAttribute("aria-expanded",String(on)); }); if(n>=0) tl.forEach((t,j)=>t.classList.toggle("on",j===n)); }
 it.forEach((e,k)=>q("button",e).addEventListener("click",()=>open(e.classList.contains("on")?-1:k)));
})();
(function(){var t=document.getElementById("pr13t");if(!t)return;var bs=[].slice.call(t.querySelectorAll("button"));bs.forEach(function(b,i){b.addEventListener("click",function(){bs.forEach(function(x,j){x.setAttribute("aria-selected",j===i?"true":"false");document.getElementById("pr-p"+j).classList.toggle("on",j===i)})})})})();
(function(){
 var ha=document.getElementById("ha"); if(!ha) return;
 var D=[2400,2200,2000,2200,2000,2200,3400,1800,1800];
 var RM=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches;
 var sc=[].slice.call(ha.querySelectorAll(".ha-s")), cp=[].slice.call(ha.querySelectorAll(".ha-cp")),
     pt=[].slice.call(ha.querySelectorAll(".ha-p")), lb=[].slice.call(ha.querySelectorAll(".ha-l")),
     rl=[].slice.call(ha.querySelectorAll(".ha-rail button[data-go]")), pp=document.getElementById("ha-pp"), lk=ha.querySelector(".ha-link");
 var cur=-1, t0=0, left=0, tm=null, raf=0, paused=false, seen=true;
 function size(){ var w=ha.clientWidth, wide=ha.classList.contains("ha-w")&&w>=860; ha.classList.toggle("wide",wide); ha.style.fontSize=(w/(wide?100:w<480?35:54)).toFixed(2)+"px"; }
 function railOf(s){ return s<=1?0:s<=3?1:s-2; }
 function show(s){
  cur=s; ha.setAttribute("data-s",s);
  sc.forEach(function(e){ e.classList.toggle("on",+e.getAttribute("data-s")===s); });
  cp.forEach(function(e){ e.classList.toggle("on",+e.getAttribute("data-s")===s); });
  pt.forEach(function(e){ var k=+e.getAttribute("data-k"); e.classList.toggle("on",s<8&&(s===0||s>=k)); e.classList.toggle("now",s===k); });
  if(lk){ lk.classList.remove("go"); void lk.offsetWidth; if(s>0&&s<8) lk.classList.add("go"); }
  lb.forEach(function(e){ var k=+e.getAttribute("data-k"); e.classList.toggle("on",s>=k&&s<8); e.classList.toggle("now",s===k); });
  var r=railOf(s);
  rl.forEach(function(b,i){ b.classList.toggle("done",s>0&&s<8&&i<r); b.classList.toggle("now",s>0&&s<8&&i===r); b.querySelector("i").style.setProperty("--p",0); });
 }
 function tick(){
  if(paused||!seen) return;
  var s=cur, r=railOf(s), b=rl[r];
  if(b&&s>0&&s<8){ var p=1-(left-(Date.now()-t0))/D[s]; if(s===2) p=p*.5; if(s===3) p=.5+p*.5; b.querySelector("i").style.setProperty("--p",Math.max(0,Math.min(1,p)).toFixed(3)); }
  raf=requestAnimationFrame(tick);
 }
 function arm(ms){ clearTimeout(tm); cancelAnimationFrame(raf); left=ms; t0=Date.now(); tm=setTimeout(function(){ go((cur+1)%9); },ms); raf=requestAnimationFrame(tick); }
 function go(s){ show(s); if(!paused&&seen&&!RM) arm(D[s]); }
 function hold(){ clearTimeout(tm); cancelAnimationFrame(raf); left=Math.max(200,left-(Date.now()-t0)); }
 function setPause(v){ paused=v; pp.setAttribute("aria-pressed",v?"true":"false"); pp.setAttribute("aria-label",v?"Play animation":"Pause animation"); if(v) hold(); else if(seen) arm(left||D[cur]); }
 pp.addEventListener("click",function(){ setPause(!paused); });
 rl.forEach(function(b){ b.addEventListener("click",function(){ go(+b.getAttribute("data-go")); }); });
 size(); window.addEventListener("resize",size);
 if(RM){ ha.classList.add("rm"); show(6); return; }
 if("IntersectionObserver" in window){ new IntersectionObserver(function(es){ var v=es[0].isIntersecting; if(v===seen) return; seen=v; if(paused) return; if(v) arm(left||D[cur]); else hold(); },{threshold:.15}).observe(ha); }
 document.addEventListener("visibilitychange",function(){ if(paused) return; if(document.hidden) hold(); else if(seen) arm(left||D[cur]); });
 ha.__show=show;
 go(0);
})();

(function(){
 var m=document.getElementById("mm22"); if(!m) return;
 var li=m.querySelectorAll("ol li"), c1=m.querySelectorAll(".mm-con:not(.mm-con2) i"), c2=m.querySelectorAll(".mm-con2 i"), ou=m.querySelectorAll(".mm-out li"), end=m.querySelector(".mm-end"), sw=m.querySelectorAll(".mm-sw button"), T=[.16,.36,.56], tick=false, man=false;
 function set(p){ m.style.setProperty("--p",p.toFixed(3));
  for(var i=0;i<li.length;i++){ li[i].classList.toggle("on",p>=T[i]); if(c1[i]) c1[i].classList.toggle("on",p>=T[i]-.1); if(c2[i]) c2[i].classList.toggle("on",p>=T[i]+.12); if(ou[i]) ou[i].classList.toggle("on",p>=T[i]+.2); }
  end.classList.toggle("on",p>=.94);
  var a=p>=.94; if(sw.length){ sw[0].setAttribute("aria-pressed",a?"false":"true"); sw[1].setAttribute("aria-pressed",a?"true":"false"); } }
 for(var s=0;s<sw.length;s++) sw[s].addEventListener("click",function(){ man=true; set(this.getAttribute("data-mm")==="1"?1:0); });
 if(window.matchMedia&&matchMedia("(prefers-reduced-motion:reduce)").matches){ m.classList.add("rm"); man=true; set(1); return; }
 function run(){ tick=false; if(man) return; var r=m.getBoundingClientRect(), vh=window.innerHeight; set(Math.max(0,Math.min(1,(vh*.85-r.top)/(vh*.6)))); }
 function q(){ if(!tick){ tick=true; requestAnimationFrame(run); } }
 window.addEventListener("scroll",q,{passive:true}); window.addEventListener("resize",q); run();
})();

(function(){
 var t=document.getElementById("pr13t"); if(!t) return;
 if(window.matchMedia&&matchMedia("(prefers-reduced-motion:reduce)").matches) return;
 var bs=[].slice.call(t.querySelectorAll("button")), box=t.closest(".pr-pn")||t.parentNode, D=4500, cur=0, tm=null, t0=0, left=D, seen=false, hold=false, done=false, self=false;
 t.style.setProperty("--pt",D+"ms");
 function next(){ cur=(cur+1)%bs.length; self=true; bs[cur].click(); self=false; left=D; arm(); }
 function arm(){ clearTimeout(tm); if(done||hold||!seen) return; t0=Date.now(); tm=setTimeout(next,left); t.classList.remove("hold"); }
 function stop(){ if(tm){ clearTimeout(tm); tm=null; left=Math.max(300,left-(Date.now()-t0)); } t.classList.add("hold"); }
 bs.forEach(function(b,i){ b.addEventListener("click",function(){ if(self) return; done=true; clearTimeout(tm); t.classList.remove("auto","hold"); }); });
 box.addEventListener("mouseenter",function(){ hold=true; stop(); }); box.addEventListener("mouseleave",function(){ hold=false; arm(); });
 box.addEventListener("focusin",function(){ hold=true; stop(); }); box.addEventListener("focusout",function(){ hold=false; arm(); });
 t.classList.add("auto","hold");
 if("IntersectionObserver" in window){ new IntersectionObserver(function(es){ seen=es[0].isIntersecting; if(seen) arm(); else stop(); },{threshold:.4}).observe(box); } else { seen=true; arm(); }
})();

(function(){
 var t=document.getElementById("pr13t"); if(!t) return;
 var bs=[].slice.call(t.querySelectorAll("button"));
 bs.forEach(function(b,i){ b.addEventListener("click",function(){ bs.forEach(function(x,j){ var c=document.getElementById("pr-c"+j); if(c) c.classList.toggle("on",j===i); }); }); });
})();

(function(){
 var ha=document.getElementById("ha"), pp=document.getElementById("ha-pp"); if(!ha||!pp) return;
 function on(){ return pp.getAttribute("aria-pressed")==="true"; }
 ha.addEventListener("mouseenter",function(){ if(!on()) pp.click(); });
 ha.addEventListener("mouseleave",function(){ if(on()) pp.click(); });
})();

(function(){
 var t=document.getElementById("pr13t"); if(!t) return;
 var pn=t.closest(".pr-pn"), W=[[40,35,25],[20,30,50],[15,55,30]], bs=[].slice.call(t.querySelectorAll("button")), lis=[].slice.call(pn.querySelectorAll(".pr-jd li[data-k]")), ar=pn.querySelector(".pr-ar"), bc=pn.querySelector(".pr-bc");
 function rows(k){ return [].slice.call(pn.querySelectorAll(".pr-p.on .pr-w")).filter(function(r){ return r.querySelector("i.k"+k); }); }
 function upd(){ var i=bs.findIndex(function(b){ return b.getAttribute("aria-selected")==="true"; }); if(i<0) return;
  lis.forEach(function(li){ var e=li.querySelector(".pr-wt"); if(!e) return; e.textContent=W[i][+li.getAttribute("data-k")]+"%"; e.classList.remove("tk"); void e.offsetWidth; e.classList.add("tk"); });
  if(ar){ ar.classList.remove("kick"); void ar.offsetWidth; ar.classList.add("kick"); }
  if(bc){ bc.classList.remove("kick"); void bc.offsetWidth; bc.classList.add("kick"); } }
 bs.forEach(function(b){ b.addEventListener("click",upd); });
 function hl(k,on){ lis.forEach(function(li){ if(li.getAttribute("data-k")===String(k)) li.classList.toggle("hl",on); }); rows(k).forEach(function(r){ r.classList.toggle("hl",on); }); pn.classList.toggle("hov",on); }
 lis.forEach(function(li){ var k=li.getAttribute("data-k"); li.addEventListener("mouseenter",function(){ hl(k,true); }); li.addEventListener("mouseleave",function(){ hl(k,false); }); });
 pn.addEventListener("mouseover",function(e){ var r=e.target.closest&&e.target.closest(".pr-w"); if(!r) return; var i=r.querySelector("i"); var m=i&&/k(\d)/.exec(i.className); if(m) hl(m[1],true); });
 pn.addEventListener("mouseout",function(e){ var r=e.target.closest&&e.target.closest(".pr-w"); if(!r) return; var i=r.querySelector("i"); var m=i&&/k(\d)/.exec(i.className); if(m) hl(m[1],false); });
})();

(function(){
 var l=document.getElementById("tl73"); if(!l) return; var c=l.closest(".tl73"), rp=document.getElementById("tl-rp");
 function play(){ c.classList.remove("play"); void c.offsetWidth; c.classList.add("play"); }
 if(window.matchMedia&&matchMedia("(prefers-reduced-motion:reduce)").matches){ c.classList.add("play","rm"); if(rp) rp.hidden=true; return; }
 if("IntersectionObserver" in window){ var io=new IntersectionObserver(function(es){ if(es[0].isIntersecting){ play(); io.disconnect(); } },{threshold:.35}); io.observe(c); } else play();
 if(rp) rp.addEventListener("click",play);
})();
(function(){ const ol=document.getElementById("tl73"); if(!ol) return; const pn=[...document.querySelectorAll(".pil>div[data-rel]")], st=[...ol.querySelectorAll(".tl-st")];
 function sync(){ const o=pn.find(d=>d.querySelector("button").getAttribute("aria-expanded")==="true"); const r=o&&o.dataset.rel?o.dataset.rel.split(","):[]; ol.classList.toggle("hl",r.length>0); st.forEach(s=>s.classList.toggle("rel",r.includes(s.dataset.n))); }
 pn.forEach(d=>d.querySelector("button").addEventListener("click",()=>setTimeout(sync,0))); sync(); })();
(function(){ const h=document.getElementById("h4"); if(!h) return; const bs=[...h.querySelectorAll(".h4-st button")]; let s=1,t=null,stop=false;
 function set(n){ s=n; h.dataset.s=n; h.querySelectorAll(".h4-st button b").forEach((b,i)=>b.textContent=i+1<n?"✓":i+1); bs.forEach(b=>b.setAttribute("aria-pressed",String(+b.dataset.s===n))); }
 function run(){ clearInterval(t); if(stop) return; t=setInterval(()=>set(s%3+1),3200); }
 bs.forEach(b=>b.addEventListener("click",()=>{ stop=true; clearInterval(t); set(+b.dataset.s); }));
 h.addEventListener("mouseenter",()=>clearInterval(t)); h.addEventListener("mouseleave",run);
 if(matchMedia("(prefers-reduced-motion:reduce)").matches){ set(3); } else run(); })();
(function(){ const ol=document.getElementById("tl73"), fs=[...document.querySelectorAll(".td-f li[data-rel]")]; if(!ol||!fs.length) return; const st=[...ol.querySelectorAll(".tl-st")];
 function mark(r){ ol.classList.toggle("hl",r.length>0); st.forEach(s=>s.classList.toggle("rel",r.includes(s.dataset.n))); }
 fs.forEach(f=>{ const r=f.dataset.rel?f.dataset.rel.split(","):[]; ["mouseenter","focus"].forEach(e=>f.addEventListener(e,()=>mark(r))); ["mouseleave","blur"].forEach(e=>f.addEventListener(e,()=>mark([]))); }); })();
(function(){ document.querySelectorAll(".scr-rl button[data-st]").forEach(b=>b.addEventListener("click",()=>{ const t=document.getElementById("st-t"+b.dataset.st); if(t) t.click(); })); })();
(function(){ const els=[...document.querySelectorAll(".rl-s")]; if(!els.length) return; if(!("IntersectionObserver" in window)){ els.forEach(e=>e.classList.add("in")); return; }
 const io=new IntersectionObserver(es=>es.forEach(x=>x.target.classList.toggle("in",x.isIntersecting)),{threshold:.35}); els.forEach(e=>io.observe(e)); })();
(function(){ const a=document.getElementById("ath"); if(!a) return; const pn=[...document.querySelectorAll(".pil-n>div[data-rel]")], ss=[...a.querySelectorAll(".ath-s")];
 function sync(){ const o=pn.find(d=>d.querySelector("button").getAttribute("aria-expanded")==="true"); const r=o&&o.dataset.rel?o.dataset.rel.split(","):[]; a.classList.toggle("hl",r.length>0); ss.forEach(s=>s.classList.toggle("rel",r.includes(s.dataset.k))); }
 pn.forEach(d=>d.querySelector("button").addEventListener("click",()=>setTimeout(sync,0))); sync(); })();

/* hero option 1: lens follows the pointer */
(function(){ const h=document.getElementById("hl1"); if(!h) return;
 h.addEventListener("pointermove",e=>{ const r=h.getBoundingClientRect(); h.classList.add("man"); h.style.setProperty("--lx",((e.clientX-r.left)/r.width*100).toFixed(1)+"%"); h.style.setProperty("--ly",((e.clientY-r.top)/r.height*100).toFixed(1)+"%"); });
 h.addEventListener("pointerleave",()=>{ h.classList.remove("man"); h.style.removeProperty("--lx"); h.style.removeProperty("--ly"); });
})();

/* step cycler: [data-cyc="ms,ms,…"] sets data-s and on/done on [data-i] */
(function(){ const rm=matchMedia("(prefers-reduced-motion:reduce)").matches;
 document.querySelectorAll("[data-cyc]").forEach(h=>{ const D=h.dataset.cyc.split(",").map(Number), N=D.length, it=[...h.querySelectorAll("[data-i]")]; let s=1,t=null,t0=0,left=0,stop=false;
  function set(n){ s=n; h.dataset.s=n; h.style.setProperty("--d",D[n-1]+"ms"); h.style.setProperty("--s",n); it.forEach(e=>{ const i=+e.dataset.i; e.classList.toggle("on",i===n); e.classList.toggle("done",i<n); }); }
  function arm(ms){ clearTimeout(t); if(stop||rm) return; left=ms; t0=Date.now(); t=setTimeout(()=>{ if(!h.isConnected) return; set(s%N+1); arm(D[s-1]); },ms); }
  h.addEventListener("mouseenter",()=>{ if(stop||rm) return; clearTimeout(t); h.classList.add("hold"); left=Math.max(400,left-(Date.now()-t0)); });
  h.addEventListener("mouseleave",()=>{ h.classList.remove("hold"); arm(left); });
  h.querySelectorAll("[data-go]").forEach(b=>b.addEventListener("click",()=>{ stop=true; clearTimeout(t); h.classList.add("man"); set(+b.dataset.go); }));
  if(rm){ h.classList.add("man"); set(N); } else { set(1); arm(D[0]); } }); })();

/* hero option: grain that settles into order around three cards */
(function(){ const c=document.getElementById("dl"); if(!c) return; const x=c.getContext("2d"), rm=matchMedia("(prefers-reduced-motion:reduce)").matches, G=20, dpr=Math.min(2,window.devicePixelRatio||1);
 const sec=c.parentNode, cards=[...sec.querySelectorAll(".dl-c")]; let W=0,H=0,D=[],F=[],Z=[],px=-9999,py=-9999,t0=performance.now(),hov=-1; const HV=[0,0,0]; cards.forEach((e,i)=>{ e.addEventListener('pointerenter',()=>{hov=i}); e.addEventListener('pointerleave',()=>{hov=-1}); });
 function size(){ const r=c.getBoundingClientRect(); W=r.width; H=r.height; c.width=W*dpr; c.height=H*dpr; x.setTransform(dpr,0,0,dpr,0,0); D=[]; F=[]; let s=11; const rnd=()=>{ s=(s*16807)%2147483647; return s/2147483647; };
  for(let gy=G/2; gy<H; gy+=G) for(let gx=G/2; gx<W; gx+=G) D.push([gx,gy,(rnd()-.5)*26,(rnd()-.5)*26,.12+rnd()*.26,rnd()*6.28,.3+rnd()*.5]);
  for(let i=0;i<W*H/9000;i++) F.push([rnd()*W,rnd()*H,.05+rnd()*.09,.6+rnd()*.8]);
  Z=cards.map(e=>{ const q=e.getBoundingClientRect(); return [q.left-r.left,q.top-r.top,q.width,q.height]; }); }
 const ss=(a,b,v)=>{ const u=Math.max(0,Math.min(1,(v-a)/(b-a))); return u*u*(3-2*u); };
 function frame(now){ if(!c.isConnected) return; const r=c.getBoundingClientRect();
  if(r.bottom>0&&r.top<window.innerHeight&&W>0){ const T=rm?9:((now-t0)/1000)%14, fade=1-ss(12.4,13.6,T), row=Z.length>1&&Math.abs(Z[0][1]-Z[1][1])<10;
   const zf=[ss(.6,1.9,T),ss(3.6,4.9,T),ss(6.6,7.9,T)].map(v=>v*fade), cf=[ss(2.3,3.6,T)*fade,ss(5.3,6.6,T)*fade], tt=(now-t0)/1000;
   cards.forEach((e,i)=>{ HV[i]+=((hov===i?1:0)-HV[i])*.08; if(HV[i]>zf[i]) zf[i]=HV[i]; }); cards.forEach((e,i)=>{ e.style.opacity=(.14+.86*zf[i]).toFixed(3); e.style.transform="translateY("+((1-zf[i])*10).toFixed(1)+"px)"; e.classList.toggle("on",zf[i]>.6); });
   x.clearRect(0,0,W,H);
   for(const d of F){ const X=(d[0]+tt*6*d[3])%W; x.globalAlpha=d[2]; x.fillStyle="#9FCFAE"; x.fillRect(X,d[1],1.6,1.6); }
   for(const d of D){ let f=0, inside=false;
    for(let i=0;i<Z.length;i++){ const z=Z[i]; if(zf[i]<=0) continue; const ox=Math.max(z[0]-d[0],0,d[0]-(z[0]+z[2])), oy=Math.max(z[1]-d[1],0,d[1]-(z[1]+z[3])), o=Math.sqrt(ox*ox+oy*oy); if(o===0) inside=true; const v=(1-ss(8,64,o))*zf[i]; if(v>f) f=v; }
    if(row) for(let i=0;i<cf.length;i++){ if(cf[i]<=0||!Z[i+1]) continue; const x0=Z[i][0]+Z[i][2], x1=Z[i+1][0], cy=Z[i][1]+Z[i][3]/2; if(d[0]>x0-4&&d[0]<x0+(x1-x0)*cf[i]+4&&Math.abs(d[1]-cy)<G*.9){ const v=Math.abs(d[1]-cy)<G*.45?1:.55; if(v>f) f=v; } }
    const pd=Math.hypot(d[0]-px,d[1]-py), pf=pd<110?(1-pd/110)*.6:0; if(pf>f) f=pf;
    const wob=1-f, X=d[0]+(d[2]+Math.sin(tt*d[6]+d[5])*5)*wob, Y=d[1]+(d[3]+Math.cos(tt*d[6]*.8+d[5])*5)*wob, s=1.4+f*1.7;
    x.globalAlpha=(d[4]+f*.62)*(inside?.1:1); x.fillStyle=f>.4?"#C9F5B8":"#9FCFAE"; x.beginPath(); x.moveTo(X,Y-s); x.lineTo(X+s,Y); x.lineTo(X,Y+s); x.lineTo(X-s,Y); x.fill(); }
   x.globalAlpha=1; }
  if(!rm) requestAnimationFrame(frame); }
 sec.addEventListener("pointermove",e=>{ const r=c.getBoundingClientRect(); px=e.clientX-r.left; py=e.clientY-r.top; });
 sec.addEventListener("pointerleave",()=>{ px=py=-9999; }); window.addEventListener("resize",()=>{ size(); if(rm) requestAnimationFrame(frame); });
 size(); setTimeout(size,600); requestAnimationFrame(frame); })();

})();


/* rev1: client comment round, version A */
(function(){try{
 var root=document.documentElement;
 /* colour mode */
 var tm=[].slice.call(document.querySelectorAll("[data-tm]"));
 function mode(m){window.__rltm=m;root.classList.toggle("lt",m==="light");[].slice.call(document.querySelectorAll("[data-tm]")).forEach(function(b){b.setAttribute("aria-pressed",b.getAttribute("data-tm")===m?"true":"false")});try{sessionStorage.setItem("rltm",m)}catch(e){}if(window.__rlFlow)window.__rlFlow()}
 if(tm.length){var m0=window.__rltm||"";if(!m0){try{m0=sessionStorage.getItem("rltm")||""}catch(e){}}mode(m0||"dark");tm.forEach(function(b){b.addEventListener("click",function(){mode(b.getAttribute("data-tm"))})})}
 else root.classList.remove("lt");

 /* ATS graphic: opens on Before, then plays the change once */
 var m=document.getElementById("mm3");
 if(m){
  var sw=[].slice.call(m.querySelectorAll("[data-m3]")),st=m.querySelector(".m3-st");
  var stp=[].slice.call(m.querySelectorAll(".m3-steps li")),out=[].slice.call(m.querySelectorAll(".m3-outs li")),end=m.querySelector(".m3-end");
  var tm=[];function clr(){tm.forEach(clearTimeout);tm=[]}
  function press(n){m.classList.toggle("isb",!n);sw.forEach(function(x){x.setAttribute("aria-pressed",x.getAttribute("data-m3")===String(n)?"true":"false")});if(st)st.textContent=n?"What RoleLens adds":"Where the evidence goes missing"}
  function setAll(bf){stp.concat(out,[end]).forEach(function(e){e.classList.toggle("b",bf)});press(bf?0:1)}
  function play(){press(1);stp.forEach(function(e,k){tm.push(setTimeout(function(){e.classList.remove("b");out[k]&&out[k].classList.remove("b")},k*700))});tm.push(setTimeout(function(){end.classList.remove("b")},stp.length*700))}
  sw.forEach(function(b){b.addEventListener("click",function(){clr();if(io)io.disconnect();setAll(b.getAttribute("data-m3")==="0")})});
  var rm=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches,io=null;
  if(!rm&&"IntersectionObserver" in window){setAll(true);io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){io.disconnect();tm.push(setTimeout(play,2000))}})},{threshold:.35});io.observe(m)}
 }

 /* product journey stepper */
 var box=document.getElementById("stg9");
 if(box){
  var bt=[].slice.call(box.querySelectorAll(".j-it>button")),it=[].slice.call(box.querySelectorAll(".j-it")),pn=[].slice.call(box.querySelectorAll(".j-pn")),tx=[].slice.call(box.querySelectorAll(".j-tx"));
  function sel(n,f){bt.forEach(function(b,j){b.setAttribute("aria-selected",j===n?"true":"false");b.tabIndex=j===n?0:-1});it.forEach(function(x,j){x.classList.toggle("on",j===n)});pn.forEach(function(p,j){p.classList.toggle("on",j===n)});tx.forEach(function(p,j){p.classList.toggle("on",j===n)});if(f)bt[n].focus()}
  var sec=box.closest("section"),cur=0,n=bt.length,pin=false;
  var mq=window.matchMedia?matchMedia("(min-width:1024px) and (min-height:640px) and (prefers-reduced-motion: no-preference)"):null;
  function geo(){var r=sec.getBoundingClientRect();return {top:r.top+window.scrollY,run:sec.offsetHeight-window.innerHeight}}
  function setPin(){pin=!!(mq&&mq.matches);sec.classList.toggle("pin",pin);var nav=document.getElementById("nav");if(nav)sec.style.setProperty("--nh",Math.round(nav.getBoundingClientRect().height)+"px")}
  function onScroll(){if(!pin||!document.contains(box))return;var g=geo();var p=(window.scrollY-g.top)/Math.max(1,g.run);box.style.setProperty("--jp",Math.max(0,Math.min(1,p)).toFixed(3));var f=Math.max(0,Math.min(n-.001,p*n));var k=Math.floor(f);if(k!==cur&&(f>cur+1+.08||f<cur-.08||cur<0)){cur=k;sel(k)}}
  function go(k,f){cur=k;sel(k,f);if(pin){var g=geo();window.scrollTo({top:g.top+((k+.5)/n)*g.run,behavior:"smooth"})}}
  bt.forEach(function(b,k){b.addEventListener("click",function(){go(k)});b.addEventListener("keydown",function(e){if(e.key==="ArrowDown"||e.key==="ArrowRight"){e.preventDefault();go((k+1)%n,1)}if(e.key==="ArrowUp"||e.key==="ArrowLeft"){e.preventDefault();go((k+n-1)%n,1)}})});
  function jdh(){var ds=[].slice.call(box.querySelectorAll(".j-d")),mx=0;ds.forEach(function(d){var o=d.style.cssText;d.style.cssText="display:block!important;position:absolute;visibility:hidden;width:"+(d.parentNode.clientWidth-38)+"px";mx=Math.max(mx,d.scrollHeight);d.style.cssText=o});box.style.setProperty("--jdh",mx+"px")}
  jdh();window.addEventListener("resize",jdh);
  setPin();var tk=0;window.addEventListener("scroll",function(){if(!tk){tk=1;requestAnimationFrame(function(){tk=0;onScroll()})}},{passive:true});
  window.addEventListener("resize",function(){setPin();onScroll()});onScroll();
 }

 /* D: ATS opens on Before, then the evidence flows through once */
 var md=document.getElementById("mm22d");
 if(md){
  var ln=[].slice.call(md.querySelectorAll("ol li")),c1=[].slice.call(md.querySelectorAll(".mm-con:not(.mm-con2) i")),c2=[].slice.call(md.querySelectorAll(".mm-con2 i")),ou=[].slice.call(md.querySelectorAll(".mm-out li")),ed=md.querySelector(".mm-end"),bs=[].slice.call(md.querySelectorAll(".mm-sw button")),st2=md.querySelector(".mm-st"),T=[];
  function clr2(){T.forEach(clearTimeout);T=[]}
  function lab(a){md.classList.toggle("isb",!a);bs.forEach(function(b){b.setAttribute("aria-pressed",(b.getAttribute("data-mm")==="1")===a?"true":"false")});if(st2)st2.textContent=a?"What RoleLens adds":"Where the evidence goes missing"}
  function all(on){c1.concat(ln,c2,ou,[ed]).forEach(function(e){e&&e.classList.toggle("on",on)});md.style.setProperty("--p",on?1:0);lab(on)}
  function at(ms,f){T.push(setTimeout(f,ms))}
  function flow(){lab(true);ln.forEach(function(li,k){var t=k*1500;at(t,function(){c1[k]&&c1[k].classList.add("on")});at(t+650,function(){li.classList.add("on");md.style.setProperty("--p",((k+1)/ln.length).toFixed(3))});at(t+1000,function(){c2[k]&&c2[k].classList.add("on")});at(t+1600,function(){ou[k]&&ou[k].classList.add("on")})});at(ln.length*1500+500,function(){ed.classList.add("on")})}
  var io2=null;
  bs.forEach(function(b){b.addEventListener("click",function(){clr2();if(io2)io2.disconnect();all(b.getAttribute("data-mm")==="1")})});
  var rm2=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches;
  if(rm2||!("IntersectionObserver" in window)){md.classList.add("rm");all(true)}
  else{all(false);io2=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){io2.disconnect();at(1800,flow)}})},{threshold:.35});io2.observe(md)}
 }

 /* A: ATS (animated flowA) opens on Before, then the evidence flows through once */
 var ma=document.getElementById("mm22a");
 if(ma){
  var la=[].slice.call(ma.querySelectorAll("ol li")),ca1=[].slice.call(ma.querySelectorAll(".mm-con:not(.mm-con2) i")),ca2=[].slice.call(ma.querySelectorAll(".mm-con2 i")),oa=[].slice.call(ma.querySelectorAll(".mm-out li")),ea=ma.querySelector(".mm-end"),ba=[].slice.call(ma.querySelectorAll(".mm-sw button")),sta=ma.querySelector(".mm-st"),TA=[];
  function clrA(){TA.forEach(clearTimeout);TA=[]}
  function labA(a){ma.classList.toggle("isb",!a);ba.forEach(function(b){b.setAttribute("aria-pressed",(b.getAttribute("data-mm")==="1")===a?"true":"false")});if(sta)sta.textContent=a?"What RoleLens adds":"Where the evidence goes missing"}
  function allA(on){ca1.concat(la,ca2,oa,[ea]).forEach(function(e){e&&e.classList.toggle("on",on)});ma.style.setProperty("--p",on?1:0);labA(on)}
  function atA(ms,f){TA.push(setTimeout(f,ms))}
  function flowA(){labA(true);la.forEach(function(li,k){var t=k*1500;atA(t,function(){ca1[k]&&ca1[k].classList.add("on")});atA(t+650,function(){li.classList.add("on");ma.style.setProperty("--p",((k+1)/la.length).toFixed(3))});atA(t+1000,function(){ca2[k]&&ca2[k].classList.add("on")});atA(t+1600,function(){oa[k]&&oa[k].classList.add("on")})});atA(la.length*1500+500,function(){ea.classList.add("on")})}
  var ioA=null;
  ba.forEach(function(b){b.addEventListener("click",function(){clrA();if(ioA)ioA.disconnect();allA(b.getAttribute("data-mm")==="1")})});
  var rmA=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches;
  if(rmA||!("IntersectionObserver" in window)){ma.classList.add("rm");allA(true)}
  else{allA(false);ioA=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){ioA.disconnect();atA(1800,flowA)}})},{threshold:.35});ioA.observe(ma)}
 }

 /* D: product journey, steps follow the stage in view */
 var jv=document.getElementById("stgv");
 if(jv){
  var nb=[].slice.call(jv.querySelectorAll(".jv-nav button")),ar=[].slice.call(jv.querySelectorAll(".jv-s"));
  var nv=document.getElementById("nav");if(nv)jv.closest("section").style.setProperty("--nh",Math.round(nv.getBoundingClientRect().height)+"px");
  function act(k){nb.forEach(function(b,i){b.classList.toggle("on",i===k);if(i===k)b.setAttribute("aria-current","step");else b.removeAttribute("aria-current")})}
  nb.forEach(function(b,k){b.addEventListener("click",function(){act(k);ar[k].scrollIntoView({behavior:window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth",block:"center"})})});
  if("IntersectionObserver" in window){

   var io4=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){var p=e.target.querySelector(".st-pn");if(p)p.classList.add("on");io4.unobserve(e.target)}})},{threshold:.25});
   ar.forEach(function(x){io4.observe(x)});
  } else ar.forEach(function(x){var p=x.querySelector(".st-pn");if(p)p.classList.add("on")});
  var cj=-1,tj=0;
  function mid(){if(!document.contains(jv))return;var y=window.innerHeight/2,best=0,bd=1e9;ar.forEach(function(x,i){var r=x.getBoundingClientRect();var d=(r.top<=y&&r.bottom>=y)?0:Math.min(Math.abs(r.top-y),Math.abs(r.bottom-y));if(d<bd){bd=d;best=i}});if(best!==cj){cj=best;act(best)}}
  window.addEventListener("scroll",function(){if(!tj){tj=1;requestAnimationFrame(function(){tj=0;mid()})}},{passive:true});
  window.addEventListener("resize",mid);mid();
  if(window.__fitScr)setTimeout(window.__fitScr,50);
 }

 /* A light mode: full-screen statement after the hero */
 var sm=document.getElementById("stm");
 if(sm){
  var tsm=0,rms=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches;
  function stm(){if(!document.contains(sm))return;if(rms){sm.style.setProperty("--p","1");return}var r=sm.getBoundingClientRect(),run=Math.max(1,sm.offsetHeight-window.innerHeight);var p=Math.max(0,Math.min(1,(window.innerHeight*.3-r.top)/run));sm.style.setProperty("--p",p.toFixed(3))}
  window.addEventListener("scroll",function(){if(!tsm){tsm=1;requestAnimationFrame(function(){tsm=0;stm()})}},{passive:true});
  window.addEventListener("resize",stm);stm();
  var fl=document.querySelector(".lt-flow"),tf=0;
  function flw(){if(!fl||!document.contains(sm))return;if(!root.classList.contains("lt"))return;var st=sm.getBoundingClientRect().top+window.scrollY,run=Math.max(1,sm.offsetHeight-window.innerHeight),end=Math.max(1,st+.05*run);var fp=Math.max(0,Math.min(1,window.scrollY/end));fl.style.setProperty("--e",Math.round(window.innerHeight*(.4+fp*.93))+"px");fl.classList.toggle("off",window.scrollY>st+run+window.innerHeight*.6)}
  window.__rlFlow=flw;
  window.addEventListener("scroll",function(){if(!tf){tf=1;requestAnimationFrame(function(){tf=0;flw()})}},{passive:true});
  window.addEventListener("resize",flw);flw();
 }
 /* final CTA: role preview + two-step booking */
 var c7=document.getElementById("c7-f");
 if(c7){
  var CX=[
   {ctx:"At a payments GCC",m:"Get two business units to agree on what ships first.",w:[["Stakeholder alignment",40],["Product judgment",35],["Delivery focus",25]]},
   {ctx:"At a retail bank",m:"Ship safely inside risk and compliance limits.",w:[["Risk and compliance judgment",40],["Stakeholder alignment",35],["Delivery focus",25]]},
   {ctx:"At a consumer app",m:"Find the next growth loop and prove it with data.",w:[["Product judgment",45],["Experimentation",30],["Delivery focus",25]]},
   {ctx:"At a B2B SaaS company",m:"Turn enterprise requests into one roadmap customers trust.",w:[["Customer insight",40],["Product judgment",35],["Stakeholder alignment",25]]}];
  var ri=document.getElementById("c7-role"),ci=0,card=document.querySelector(".c7-card"),wl=document.getElementById("c7-w"),pick="";
  function role(){var v=(ri.value||"").trim();return v||"this role"}
  function paint(anim){var c=CX[ci];document.getElementById("c7-t").textContent=role();document.getElementById("c7-r").textContent=role();document.getElementById("c7-ctx").textContent=c.ctx;document.getElementById("c7-m").textContent="\u201c"+c.m+"\u201d";
   wl.textContent="";c.w.forEach(function(x){var li=document.createElement("li"),n=document.createElement("span"),bar=document.createElement("i"),f=document.createElement("b"),p=document.createElement("span");n.style.textAlign="left";n.style.font="inherit";n.textContent=x[0];f.style.setProperty("--w","0%");bar.appendChild(f);p.textContent=x[1]+"%";li.appendChild(n);li.appendChild(bar);li.appendChild(p);wl.appendChild(li);requestAnimationFrame(function(){requestAnimationFrame(function(){f.style.setProperty("--w",(x[1]*2)+"%")})})});
   if(anim){card.classList.remove("upd");void card.offsetWidth;card.classList.add("upd")}}
  [].slice.call(document.querySelectorAll(".c7-chips button")).forEach(function(b){b.addEventListener("click",function(){ci=+b.getAttribute("data-c");document.querySelectorAll(".c7-chips button").forEach(function(x){x.setAttribute("aria-checked",x===b?"true":"false")});paint(true)})});
  var tt=0;ri.addEventListener("input",function(){clearTimeout(tt);tt=setTimeout(function(){paint(false)},150)});
  var pb=[].slice.call(c7.querySelectorAll(".c7-pick button"));
  pb.forEach(function(b){b.addEventListener("click",function(){pick=b.textContent;pb.forEach(function(x){x.setAttribute("aria-pressed",x===b?"true":"false")})})});
  var s1=c7.querySelector(".c7-s1"),s2=c7.querySelector(".c7-s2"),st=[].slice.call(c7.querySelectorAll(".c7-steps li"));
  function step(n){s1.hidden=n!==1;s2.hidden=n!==2;st.forEach(function(l,i){l.classList.toggle("on",i<n)});if(n===2){document.getElementById("c7-sum").textContent=role()+" \u00b7 "+CX[ci].ctx.replace(/^At an? /,"")+(pick?" \u00b7 "+pick:"");var f=s2.querySelector("input");if(f)f.focus()}}
  c7.querySelector(".c7-next").addEventListener("click",function(){step(2)});
  c7.querySelector(".c7-back").addEventListener("click",function(){step(1)});
  c7.addEventListener("submit",function(e){e.preventDefault();var ok=true;[].slice.call(s2.querySelectorAll("input[required]")).forEach(function(i){var v=i.value.trim(),good=v&&(i.type!=="email"||/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v));i.classList.toggle("bad",!good);if(!good&&ok){ok=false;i.focus()}});if(!ok)return;s2.hidden=true;c7.querySelector(".c7-steps").hidden=true;c7.querySelector(".c7-ok").hidden=false});
  paint(false);
 }
}catch(err){if(window.console)console.error(err)}})();
/* ===== Rev 25 ===== */
(function(){
 var root=document.documentElement;
 /* light-mode card colours */
 function cp(v){window.__rlcp=v;root.setAttribute("data-cp",v);[].slice.call(document.querySelectorAll("[data-cp]")).forEach(function(b){if(b!==root)b.setAttribute("aria-pressed",b.getAttribute("data-cp")===v?"true":"false")});try{sessionStorage.setItem("rlcp",v)}catch(e){}}
 var v0=window.__rlcp||"";if(!v0){try{v0=sessionStorage.getItem("rlcp")||""}catch(e){}}v0=v0||"mix";
 cp(v0);
 {document.addEventListener("click",function(e){var b=e.target.closest&&e.target.closest("button[data-cp]");if(b)cp(b.getAttribute("data-cp"))});
 document.addEventListener("click",function(e){if(e.target.closest&&e.target.closest("[data-ab]"))setTimeout(function(){cp(window.__rlcp||"mix")},60)});}
 /* A light hero gradient: deepens through the hero, gone once the hero has scrolled past */
 var tf=0;
 function flw(){var fl=document.querySelector(".lt-flow"),h=document.getElementById("hero");if(!fl||!h||!root.classList.contains("lt"))return;var hb=h.offsetTop+h.offsetHeight,fp=Math.max(0,Math.min(1,window.scrollY/Math.max(1,hb-window.innerHeight*.4)));fl.style.setProperty("--e",Math.round(window.innerHeight*(.4+fp*.9))+"px");fl.classList.toggle("off",window.scrollY>hb)}
 window.__rlFlow=flw;
 {window.addEventListener("scroll",function(){if(!tf){tf=1;requestAnimationFrame(function(){tf=0;flw()})}},{passive:true});
 window.addEventListener("resize",flw);
 document.addEventListener("click",function(e){if(e.target.closest&&e.target.closest("[data-tm],[data-ab]"))setTimeout(flw,80)});}
 flw();
 /* B trust: the open accordion row highlights its part of the hand-off */
 function hx(){var a=document.getElementById("hx");if(!a)return;var pn=[].slice.call(document.querySelectorAll(".pil-n>div[data-rel]")),o=null;pn.forEach(function(d){var b=d.querySelector("button");if(b&&b.getAttribute("aria-expanded")==="true")o=d});var r=o&&o.getAttribute("data-rel")?o.getAttribute("data-rel").split(","):[];a.classList.toggle("hl",r.length>0);[].slice.call(a.querySelectorAll(".hx-s")).forEach(function(s){s.classList.toggle("rel",r.indexOf(s.getAttribute("data-k"))>-1)})}
 document.addEventListener("click",function(e){if(e.target.closest&&e.target.closest(".pil-n button,[data-ab]"))setTimeout(hx,80)});
 hx();setTimeout(hx,600);
})();
/* ===== Rev 26: colour themes ===== */
(function(){
 var root=document.documentElement;
 function ver(){return document.body.classList.contains("vd")?"b":"a"}
 function get(v){var t=window["__rlth"+v];if(!t){try{t=sessionStorage.getItem("rlth"+v)}catch(e){}}return t||(v==="a"?"mist":"pine")}
 function apply(){var v=ver(),t=get(v);root.setAttribute("data-th",t);[].slice.call(document.querySelectorAll('.x-th[data-v="'+v+'"] button')).forEach(function(b){b.setAttribute("aria-pressed",b.getAttribute("data-th")===t&&(v==="b"||root.classList.contains("lt"))?"true":"false")})}
 function set(t){var v=ver();window["__rlth"+v]=t;try{sessionStorage.setItem("rlth"+v,t)}catch(e){}if(v==="a"&&!root.classList.contains("lt")){var l=document.querySelector('[data-tm="light"]');if(l)l.click()}apply()}
 {
  document.addEventListener("click",function(e){var b=e.target.closest&&e.target.closest(".x-th button[data-th]");if(b){set(b.getAttribute("data-th"));return}if(e.target.closest&&e.target.closest("[data-tm],[data-ab]"))setTimeout(apply,90)})}
 apply();
})();
/* ===== Rev 31: theme dropdown in the nav ===== */
(function(){
 document.addEventListener("click",function(e){
  var b=e.target.closest&&e.target.closest(".x-thb");
  [].slice.call(document.querySelectorAll(".x-thw.open")).forEach(function(w){if(!b||w!==b.parentElement){w.classList.remove("open");var x=w.querySelector(".x-thb");if(x)x.setAttribute("aria-expanded","false")}});
  if(b){var w=b.parentElement,o=!w.classList.contains("open");w.classList.toggle("open",o);b.setAttribute("aria-expanded",o?"true":"false")}
 });
 document.addEventListener("keydown",function(e){if(e.key==="Escape"){[].slice.call(document.querySelectorAll(".x-thw.open")).forEach(function(w){w.classList.remove("open");var x=w.querySelector(".x-thb");if(x){x.setAttribute("aria-expanded","false");x.focus()}})}});
})();
