/* ================= quote pop-up: particles draw the whole form, then hand over to the real one ================= */
(function(){
const pop=document.getElementById('qpop'),cv=document.getElementById('qpopCv'),card=document.getElementById('qpopForm');if(!pop)return;
const reduceM=matchMedia('(prefers-reduced-motion: reduce)').matches;
const ctx=cv.getContext('2d');let P=[],d=1,t0=0,raf=0,phase=0,lastFocus=null,shown=false;
let sd=11;const r2=()=>(sd=(sd*16807)%2147483647)/2147483647;
const FORM_AT=1.75,FLY=1.0;
function rr(c,x,y,w,h,r){c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath()}
/* draw a silhouette of the card exactly where it sits, then sample it */
function silhouette(){const s=innerWidth<700?1:.75,W=Math.ceil(innerWidth*s),H=Math.ceil(innerHeight*s),o=document.createElement('canvas');o.width=W;o.height=H;const c=o.getContext('2d');c.scale(s,s);
  const cr=card.getBoundingClientRect();c.strokeStyle='#000';c.lineWidth=1.6;rr(c,cr.left,cr.top,cr.width,cr.height,16);c.stroke();
  const walk=n=>{if(n.nodeType===3){const txt=n.textContent;if(!txt.trim())return;const st=getComputedStyle(n.parentElement);c.font=`${st.fontWeight} ${st.fontSize} ${st.fontFamily}`;c.textBaseline='alphabetic';
      const hot=!!n.parentElement.closest('.btn.hot');c.fillStyle=hot?'#fff':'#000';const rg=document.createRange();let re=/\S+/g,m;
      while((m=re.exec(txt))){rg.setStart(n,m.index);rg.setEnd(n,m.index+m[0].length);const b=rg.getBoundingClientRect();if(b.width)c.fillText(m[0],b.left,b.bottom-b.height*.22)}return}
    if(n.nodeType!==1||n.tagName==='OPTION')return;
    if(n.tagName==='SELECT'){const b=n.getBoundingClientRect(),st=getComputedStyle(n);c.lineWidth=1.3;rr(c,b.left,b.top,b.width,b.height,10);c.stroke();c.font=`${st.fontWeight} ${st.fontSize} ${st.fontFamily}`;c.fillStyle='#000';c.fillText(n.options[n.selectedIndex].text,b.left+12,b.top+b.height*.64);
      c.beginPath();c.moveTo(b.right-22,b.top+b.height/2-3);c.lineTo(b.right-17,b.top+b.height/2+2);c.lineTo(b.right-12,b.top+b.height/2-3);c.stroke();return}
    if(n.matches('.btn.hot')){const b=n.getBoundingClientRect();c.fillStyle='#f00';rr(c,b.left,b.top,b.width,b.height,b.height/2);c.fill()}
    if(n.matches('.qpop-x')){const b=n.getBoundingClientRect();c.lineWidth=1.2;c.beginPath();c.arc(b.left+b.width/2,b.top+b.height/2,b.width/2,0,6.2832);c.stroke()}
    n.childNodes.forEach(walk)};
  walk(card);
  const im=c.getImageData(0,0,W,H).data,ink=[],hot=[];
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){const k=(y*W+x)*4;if(im[k+3]<90)continue;const px=[x/s,y/s];if(im[k]>200&&im[k+1]<80)hot.push(px);else if(im[k]<120)ink.push(px)}
  return{ink,hot,cr}}
function build(){d=Math.min(devicePixelRatio,2);cv.width=innerWidth*d;cv.height=innerHeight*d;const S=silhouette(),small=innerWidth<700;
  const nInk=Math.min(S.ink.length,small?2600:4200),nHot=Math.min(S.hot.length,small?500:800),nFrame=small?600:1000;P=[];
  const pick=(arr,n,type)=>{for(let i=0;i<n;i++){const t=arr[Math.floor(r2()*arr.length)];P.push(mk(t[0]+(r2()-.5)*.6,t[1]+(r2()-.5)*.6,type))}};
  const mk=(tx,ty,type)=>{const side=Math.floor(r2()*4),sx=side===0?-30:side===1?innerWidth+30:r2()*innerWidth,sy=side<2?r2()*innerHeight:side===2?-30:innerHeight+30;
    return{tx,ty,sx,sy,type,del:r2()*.3,a:type==='frame'?.35+r2()*.4:.55+r2()*.4,vx:0,vy:0,ph:r2()*6.28}};
  pick(S.ink,nInk,'ink');pick(S.hot,nHot,'hot');
  const c=S.cr;for(let i=0;i<nFrame;i++){const off=r2()<.6?12:22,X=c.left-off,Y=c.top-off,Wd=c.width+off*2,Hd=c.height+off*2,L=2*(Wd+Hd);let s=r2()*L,x,y;
    if(s<Wd){x=X+s;y=Y}else if((s-=Wd)<Hd){x=X+Wd;y=Y+s}else if((s-=Hd)<Wd){x=X+Wd-s;y=Y+Hd}else{s-=Wd;x=X;y=Y+Hd-s}P.push(mk(x,y,'frame'))}}
const ez=f=>f<.5?4*f*f*f:1-Math.pow(-2*f+2,3)/2;
function draw(t){ctx.clearRect(0,0,cv.width,cv.height);const fadeTxt=phase===1?Math.min(1,Math.max(0,(t-FORM_AT)/.45)):0;
  for(const p of P){let x,y,al=p.a;
    if(phase===2){const f=Math.min(1,t/.7);x=p.tx+p.vx*f*480;y=p.ty+p.vy*f*480;al*=(1-f)*(p.type==='frame'?1:fadeOut)}
    else{const f=reduceM?1:Math.min(1,Math.max(0,(t-p.del)/FLY)),e=ez(f);x=p.sx+(p.tx-p.sx)*e;y=p.sy+(p.ty-p.sy)*e;
      if(f>=1){x+=Math.sin(t*1.1+p.ph)*.35;y+=Math.cos(t*.9+p.ph)*.35}
      if(p.type!=='frame')al*=1-fadeTxt}
    if(al<.02)continue;ctx.globalAlpha=al;ctx.fillStyle=p.type==='hot'?'#e2531c':'#15140f';const sz=(p.type==='frame'?1.5:1.25)*d;ctx.fillRect(x*d,y*d,sz,sz)}ctx.globalAlpha=1}
let fadeOut=0;
function loop(now){const t=(now-t0)/1000;draw(t);
  if(phase===1&&t>FORM_AT&&!pop.classList.contains('ready')){pop.classList.add('ready');const f=card.querySelector('select');f&&f.focus({preventScroll:true})}
  if(phase===1&&t>FORM_AT+.6){if(!P.done){P=P.filter(p=>p.type==='frame');P.done=1}idle=setTimeout(()=>{raf=requestAnimationFrame(loop)},33);return}  /* hold: the particle frame keeps breathing around the live form */
  if(phase===2&&t>.72){finish();return}
  raf=requestAnimationFrame(loop)}
let idle=0;
function finish(){pop.hidden=true;pop.classList.remove('on','ready');phase=0;document.documentElement.style.overflow='';clearTimeout(idle);cancelAnimationFrame(raf);lastFocus&&lastFocus.focus&&lastFocus.focus({preventScroll:true})}
async function show(force){if((shown&&!force)||phase||window.__qpopDone)return;if(document.querySelector('.sheet.open,.sheet.on'))return;shown=true;
  lastFocus=document.activeElement;pop.hidden=false;document.documentElement.style.overflow='hidden';
  try{await document.fonts.ready}catch(e){}
  build();phase=1;t0=performance.now();requestAnimationFrame(()=>pop.classList.add('on'));
  if(reduceM){pop.classList.add('ready');draw(FORM_AT+1)}else raf=requestAnimationFrame(loop)}
function hide(){if(phase!==1)return;cancelAnimationFrame(raf);clearTimeout(idle);fadeOut=pop.classList.contains('ready')?0:1;pop.classList.remove('ready');phase=2;t0=performance.now();
  P.forEach(p=>{const dx=p.tx-innerWidth/2,dy=p.ty-innerHeight/2,l=Math.hypot(dx,dy)||1;p.vx=dx/l*(.6+Math.random()*.8);p.vy=dy/l*(.6+Math.random()*.8)});
  if(reduceM){finish();return}raf=requestAnimationFrame(loop)}
document.getElementById('qpopX').onclick=hide;document.getElementById('qpopNo').onclick=hide;
pop.addEventListener('click',e=>{if(e.target===pop)hide()});
addEventListener('keydown',e=>{if(phase===1&&e.key==='Escape')hide()});
card.addEventListener('submit',e=>{e.preventDefault();const r=+document.getElementById('qpR').value,s=+document.getElementById('qpS').value;window.__qpopDone=true;hide();setTimeout(()=>window.HSQuote&&window.HSQuote(r,s),reduceM?0:380)});
addEventListener('resize',()=>{if(phase===1&&pop.classList.contains('ready')){build();P.forEach(p=>{p.sx=p.tx;p.sy=p.ty});draw(FORM_AT+1)}});
/* opens after 3 seconds of the page being in view */
let seenMs=0,lastT=performance.now();const endOnly=/robocare/.test(location.pathname);const tick=()=>{const n=performance.now();if(endOnly){if(scrollY+innerHeight>=document.documentElement.scrollHeight-760){setTimeout(show,900);return}setTimeout(tick,300);return}if(!document.hidden)seenMs+=n-lastT;lastT=n;if(seenMs>=3000){show();return}setTimeout(tick,250)};setTimeout(tick,250);
window.__qpop={show:()=>show(true),hide};
})();
