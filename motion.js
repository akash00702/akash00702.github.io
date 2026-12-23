"use strict";
(() => {
 const html=document.documentElement, toggle=document.getElementById("motion-toggle"), hero=document.getElementById("home"), canvas=document.getElementById("constellation"), progress=document.querySelector(".scroll-progress i");
 const reduced=matchMedia("(prefers-reduced-motion: reduce)"), fine=matchMedia("(pointer: fine) and (hover: hover)");
 let manuallyOff=false;try{manuallyOff=localStorage.getItem("akash-motion")==="off"}catch{}
 let raf=0,scrollFrame=0,heroVisible=true,ctx=canvas.getContext("2d"),width=0,height=0,dots=[],pointer={x:-1000,y:-1000},last=0;
 const palette=["#c0a6ff","#6be4fb","#fe91dc","#74e5c2","#ffc78e"];
 const isActive=()=>!manuallyOff&&!reduced.matches;
 const setMotion=()=>{
  const active=isActive();html.dataset.motion=active?"on":"off";
  toggle.setAttribute("aria-pressed",String(!active));toggle.setAttribute("aria-label",active?"Pause animations":"Resume animations");
  toggle.title=reduced.matches?"Animations disabled by your system preference":active?"Pause animations":"Resume animations";
  toggle.firstElementChild.textContent=active?"Ⅱ":"▶";toggle.disabled=reduced.matches;
  if(!active){stop();pointer={x:-1000,y:-1000};paint(false,0);document.querySelector(".portrait-card").style.removeProperty("--tilt-x");document.querySelector(".portrait-card").style.removeProperty("--tilt-y")}else start();
 };
 function resize(){
  const rect=canvas.getBoundingClientRect();width=rect.width;height=rect.height;
  const ratio=Math.min(window.devicePixelRatio||1,1.7);
  canvas.width=Math.round(width*ratio);canvas.height=Math.round(height*ratio);
  if(!ctx)return;ctx.setTransform(ratio,0,0,ratio,0,0);
  const count=Math.min(63,Math.max(22,Math.floor(width*height/15000)));
  dots=Array.from({length:count},(_,i)=>({x:Math.random()*width,y:Math.random()*height,vx:(Math.random()-.5)*.32,vy:(Math.random()-.5)*.32,r:Math.random()*1.7+.65,color:palette[i%palette.length]}));
  paint(false,0);
 }
 function paint(advance,dt){
  if(!ctx||!width||!height)return;
  ctx.clearRect(0,0,width,height);
  const light=html.dataset.theme==="light";
  for(const d of dots){
   if(advance){d.x+=d.vx*dt;d.y+=d.vy*dt;if(d.x<-4)d.x=width+4;if(d.x>width+4)d.x=-4;if(d.y<-4)d.y=height+4;if(d.y>height+4)d.y=-4;}
   const dx=d.x-pointer.x,dy=d.y-pointer.y,near=Math.hypot(dx,dy)<135;
   ctx.globalAlpha=near?.8:light?.4:.55;ctx.fillStyle=d.color;ctx.beginPath();ctx.arc(d.x,d.y,d.r*(near?1.5:1),0,Math.PI*2);ctx.fill();
   if(near&&isActive()){ctx.globalAlpha=.13;ctx.strokeStyle=d.color;ctx.beginPath();ctx.moveTo(d.x,d.y);ctx.lineTo(pointer.x,pointer.y);ctx.stroke();}
  }
  const threshold=width<500?70:100;
  for(let i=0;i<dots.length;i++)for(let j=i+1;j<dots.length;j++){
   const a=dots[i],b=dots[j],d=Math.hypot(a.x-b.x,a.y-b.y);if(d>threshold)continue;
   ctx.globalAlpha=(1-d/threshold)*(light?.15:.22);ctx.strokeStyle=a.color;ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke();
  }
  ctx.globalAlpha=1;
 }
 function frame(time){raf=0;if(!isActive()||!heroVisible||document.hidden)return;const dt=last?Math.min((time-last)/16.667,2):1;last=time;paint(true,dt);raf=requestAnimationFrame(frame)}
 function start(){if(!raf&&isActive()&&heroVisible&&!document.hidden&&ctx){last=0;raf=requestAnimationFrame(frame)}}
 function stop(){if(raf)cancelAnimationFrame(raf);raf=0;last=0;}
 toggle.addEventListener("click",()=>{manuallyOff=!manuallyOff;try{localStorage.setItem("akash-motion",manuallyOff?"off":"on")}catch{}setMotion()});
 reduced.addEventListener("change",setMotion);
 document.addEventListener("visibilitychange",()=>document.hidden?stop():start());
 if("ResizeObserver" in window)new ResizeObserver(resize).observe(canvas);else window.addEventListener("resize",resize,{passive:true});
 if("IntersectionObserver" in window){
  new IntersectionObserver(entries=>{heroVisible=entries[0].isIntersecting;heroVisible?start():stop()},{threshold:0}).observe(hero);
  const revealTargets=[...document.querySelectorAll(".highlights,.section-head,.about-panel,.focus-panel,.featured,.project-card,.skill-grid article,.fundamentals,.education,.certs,.contact")];
  const observer=new IntersectionObserver(entries=>{for(const entry of entries){if(entry.isIntersecting){const el=entry.target;if(isActive())el.classList.add("reveal-in");observer.unobserve(el)}}},{threshold:.06});
  revealTargets.forEach((el,i)=>{el.style.setProperty("--reveal-delay",String((i%3)*65)+"ms");observer.observe(el);el.addEventListener("animationend",()=>el.classList.remove("reveal-in"))});
 }
 if(fine.matches){
  hero.addEventListener("pointermove",e=>{if(!isActive())return;const rect=canvas.getBoundingClientRect();pointer={x:e.clientX-rect.left,y:e.clientY-rect.top}},{passive:true});
  hero.addEventListener("pointerleave",()=>{pointer={x:-1000,y:-1000}},{passive:true});
  const portrait=document.querySelector(".portrait-card");
  portrait.addEventListener("pointermove",e=>{if(!isActive())return;const r=portrait.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;portrait.style.setProperty("--tilt-x",(-y*7).toFixed(2)+"deg");portrait.style.setProperty("--tilt-y",(x*7).toFixed(2)+"deg")},{passive:true});
  portrait.addEventListener("pointerleave",()=>{portrait.style.removeProperty("--tilt-x");portrait.style.removeProperty("--tilt-y")});
  document.querySelectorAll(".project-card,.skill-grid article").forEach(card=>card.addEventListener("pointermove",e=>{if(!isActive())return;const r=card.getBoundingClientRect();card.style.setProperty("--glow-x",(e.clientX-r.left)+"px");card.style.setProperty("--glow-y",(e.clientY-r.top)+"px")},{passive:true}));
 }
 document.querySelectorAll(".filter").forEach(btn=>btn.addEventListener("click",()=>{if(!isActive())return;const visible=[...document.querySelectorAll(".project-card:not([hidden])")];visible.forEach((card,i)=>{card.classList.remove("reveal-in","filter-in");card.style.setProperty("--filter-delay",i*35+"ms")});requestAnimationFrame(()=>visible.forEach(card=>{if(!card.hidden){card.classList.add("filter-in");card.addEventListener("animationend",()=>card.classList.remove("filter-in"),{once:true})}}))}));
 function updateProgress(){scrollFrame=0;const max=document.documentElement.scrollHeight-window.innerHeight;const val=max>0?Math.max(0,Math.min(1,window.scrollY/max)):0;progress.style.transform="scaleX("+val+")";}
 function queueProgress(){if(!scrollFrame)scrollFrame=requestAnimationFrame(updateProgress);}
 window.addEventListener("scroll",queueProgress,{passive:true});window.addEventListener("resize",queueProgress,{passive:true});
 resize();updateProgress();setMotion();
})();
