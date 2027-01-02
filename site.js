(function(){
const $=s=>document.querySelector(s),esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

/* header, mobile menu, reveal */
const top=$('.top');addEventListener('scroll',()=>top.classList.toggle('scrolled',scrollY>6),{passive:true});
const menu=$('.menu'),drawer=$('.drawer');
if(menu)menu.addEventListener('click',()=>{const o=drawer.classList.toggle('open');menu.setAttribute('aria-expanded',o);document.body.style.overflow=o?'hidden':''});
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('on');io.unobserve(e.target)}}),{threshold:.15,rootMargin:'0px 0px -40px 0px'});
document.querySelectorAll('.fade').forEach(el=>io.observe(el));

/* quote portal: one question at a time */
const ROBOTS=window.HS_ROBOTS||[['Robot arm','Six-axis arm, pick and place'],['Two-arm station','Bimanual cell, washing and handling'],['Mobile robot','Autonomous mobile robot, tote transport'],['Humanoid','Bipedal humanoid, general tasks'],['Wheeled humanoid','Torso on a lift base, tote handling'],['Quadruped','Legged robot, site inspection'],['Autonomous drone','Aerial inspection and survey'],['Autonomous forklift','Pallet handling, mixed traffic'],['Tugger AMR','Cart towing on fixed routes'],['Mobile manipulator','Arm on a mobile base, restocking'],['SCARA or delta robot','High-speed picking over a conveyor']];
const MONTHS=['January','February','March','April','May','June','July','August','September','October','November','December'];const YEARS=(()=>{const y=new Date().getFullYear();return[y,y+1,y+2,y+3]})();
const SITES=['Factory','Warehouse','Data centre','Commercial kitchen','Hospital or care home','Public space'];
const A={role:'',robot:0,site:0,people:'',remote:'',units:'',start:'',name:'',email:'',company:''};
const STEPS=[
 {k:'role',q:'What describes you best?',h:'We tailor the questions to how you work with robots.',opts:[['run','I run robots','You deploy or operate robots at your sites or your customers’'],['make','I make robots','You build robots and sell or lease them'],['other','Other','Brokers, investors, researchers and everyone else']]},
 {k:'robot',q:'What are you deploying?',h:'Choose the closest match. You can add detail later.',opts:ROBOTS.map((r,i)=>[i,r[0],r[1]])},
 {k:'site',q:'Where will it operate?',h:'The same robot presents a different risk at every site.',opts:SITES.map((s,i)=>[i,s,''])},
 {k:'people',q:'Who is near the robot while it operates?',h:'This has the greatest effect on injury cover.',opts:[['guarded','Nobody','Fenced or guarded cell'],['staff','Trained staff','Shared floor with trained personnel'],['public','Members of the public','Visitors, patients or customers nearby']]},
 {k:'remote',q:'Can it be controlled or updated remotely?',h:'Remote access is where cyber risk can become physical.',opts:[['yes','Yes','Teleoperation, fleet management or over-the-air updates'],['no','No','Configured on site only'],['unsure','Not sure','We will establish this together']]},
 {k:'units',q:'How many units, and when do they go live?',h:'An estimate is sufficient.',form:'units'},
 {k:'name',q:'Where should we send your quote?',h:'A member of our underwriting team reviews every request.',form:'contact'},
 {k:'done'}];

const CONTACT='contact@hardsurance.com',CALL_URL=window.HS_CALL_URL||'',FORM_URL=window.HS_FORM_URL||'https://formspree.io/f/xkoelqyb';let sent=0;
function summary(){return[['Role',{run:'I run robots',make:'I make robots',other:'Other'}[A.role]||''],['Robot',ROBOTS[A.robot][0]],['Site',SITES[A.site]],['People nearby',A.people],['Remote access',A.remote],['Units',A.units],['Go-live',A.start],['Name',A.name],['Email',A.email],['Company',A.company]].filter(x=>x[1]).map(x=>x[0]+': '+x[1]).join('\n')}
async function submit(){sent=0;if(FORM_URL){try{const r=await fetch(FORM_URL,{method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json'},body:JSON.stringify({...A,robot:ROBOTS[A.robot][0],site:SITES[A.site],source:'Hardsurance quote portal ('+location.hostname+')',summary:summary(),_replyto:A.email,_subject:'Hardsurance quote request: '+(A.company||A.name)})});if(r.ok)sent=1}catch(e){}}
 if(!sent){location.href=`mailto:${CONTACT}?subject=${encodeURIComponent('Quote request: '+(A.company||A.name))}&body=${encodeURIComponent(summary())}`;sent=2}}
let si=0,lastFocus=null;const sheet=$('#sheet'),qs=$('#qstep');
function open(start){lastFocus=document.activeElement;si=start||0;sheet.classList.add('open');sheet.setAttribute('aria-hidden','false');document.body.style.overflow='hidden';draw()}
function close(){sheet.classList.remove('open');sheet.setAttribute('aria-hidden','true');document.body.style.overflow='';lastFocus&&lastFocus.focus()}
function draw(){const s=STEPS[si];$('#prog').style.width=Math.round(si/(STEPS.length-1)*100)+'%';
 if(s.k==='done'){const SENTMSG=sent===2?'<p class="k" style="margin-top:28px">Your email app has opened with this request. Send it and we will take it from there.</p>':'';qs.innerHTML=`<div class="qstep"><p class="k">${sent===1?'Request sent':'Request ready'}</p><h2>Thank you${A.name?', '+esc(A.name.split(' ')[0]):''}.</h2><p class="h">We will review the deployment and contact you to arrange the assessment.</p>
  <div class="sumlist">${[['You',{run:'Run robots',make:'Make robots',other:'Other'}[A.role]||'Not stated'],['Deploying',(A.units?esc(A.units)+' × ':'')+ROBOTS[A.robot][0]],['Site',SITES[A.site]],['People nearby',{guarded:'Nobody, guarded cell',staff:'Trained staff',public:'Members of the public'}[A.people]||'Not stated'],['Remote access',{yes:'Yes',no:'No',unsure:'Not sure'}[A.remote]||'Not stated'],['Go-live',esc(A.start)||'Not stated'],['Contact',esc(A.email)||'Not stated']].map(x=>`<div><span>${x[0]}</span><b style="font-weight:500">${x[1]}</b></div>`).join('')}</div>
  <div class="nexts"><p><b style="font-weight:560;color:var(--ink)">1.</b> We confirm the deployment details and arrange a call.</p><p><b style="font-weight:560;color:var(--ink)">2.</b> We review your current policy and your customer’s requirements against the autonomous task.</p><p><b style="font-weight:560;color:var(--ink)">3.</b> You receive deployment-specific terms to share with procurement.</p></div>
  ${SENTMSG}
  <div class="qnav"><button class="back" id="again">Start a new request</button><button class="btn" id="fin">Close</button></div></div>`;
  $('#again').onclick=()=>{si=0;draw()};$('#fin').onclick=close;$('#fin').focus();return}
 let inner='';
 if(s.opts)inner=`<div class="opts" role="group" aria-label="${esc(s.q)}">${s.opts.map(o=>`<button class="opt" data-v="${o[0]}" aria-pressed="${String(A[s.k])===String(o[0])}">${o[1]}${o[2]?`<small>${o[2]}</small>`:''}</button>`).join('')}</div>`;
 if(s.form==='units')inner=`<div class="two"><label class="field"><span>Number of units</span><input id="fU" inputmode="numeric" placeholder="12" value="${esc(A.units)}"></label></div><div class="two"><label class="field"><span>Go-live month</span><select id="fSm" class="inp"><option value="">Not decided</option>${MONTHS.map(m=>`<option${A.sm===m?' selected':''}>${m}</option>`).join('')}</select></label><label class="field"><span>Go-live year</span><select id="fSy" class="inp"><option value="">Not decided</option>${YEARS.map(y=>`<option${A.sy==y?' selected':''}>${y}</option>`).join('')}</select></label></div>`;
 if(s.form==='contact')inner=`<label class="field"><span>Full name</span><input id="fN" autocomplete="name" value="${esc(A.name)}"></label><div class="two"><label class="field"><span>Work email</span><input id="fE" type="email" autocomplete="email" value="${esc(A.email)}"></label><label class="field"><span>Company</span><input id="fC" autocomplete="organization" value="${esc(A.company)}"></label></div>`;
 qs.innerHTML=`<div class="qstep"><p class="k">Step ${si+1} of ${STEPS.length-1}</p><h2>${s.q}</h2><p class="h">${s.h}</p>${inner}
  <div class="qnav">${si>0?'<button class="back" id="bk">← Back</button>':'<span></span>'}${s.form?'<button class="btn" id="nx">Continue →</button>':'<span></span>'}</div></div>`;
 qs.querySelectorAll('.opt').forEach(b=>b.onclick=()=>{const v=b.dataset.v;A[s.k]=/^\d+$/.test(v)?+v:v;qs.querySelectorAll('.opt').forEach(x=>x.setAttribute('aria-pressed',x===b));setTimeout(()=>{si++;draw()},200)});
 const bk=$('#bk');bk&&(bk.onclick=()=>{si--;draw()});const nx=$('#nx');nx&&(nx.onclick=next);
 const f=qs.querySelector('input,.opt[aria-pressed=true],.opt');f&&f.focus({preventScroll:true})}
function next(){const s=STEPS[si];if(s.form==='units'){A.units=$('#fU').value.trim();A.sm=$('#fSm').value;A.sy=$('#fSy').value;A.start=[A.sm,A.sy].filter(Boolean).join(' ')}
 if(s.form==='contact'){A.name=$('#fN').value.trim();A.email=$('#fE').value.trim();A.company=$('#fC').value.trim();const e=$('#fE');if(A.email&&!e.checkValidity()){e.focus();e.style.borderColor='var(--hot)';return}}
 if(s.form==='contact'){const nx=$('#nx');nx.disabled=true;nx.textContent='Sending…';submit().then(()=>{si++;draw()});return}
 si++;draw()}
if(sheet){
 sheet.addEventListener('keydown',e=>{if(e.key==='Escape')close();if(e.key==='Enter'&&e.target.tagName==='INPUT'){e.preventDefault();next()}
  if(e.key==='Tab'){const f=[...sheet.querySelectorAll('button,input')].filter(x=>x.offsetParent);const a=f[0],z=f[f.length-1];if(e.shiftKey&&document.activeElement===a){e.preventDefault();z.focus()}else if(!e.shiftKey&&document.activeElement===z){e.preventDefault();a.focus()}}});
 $('#close').onclick=close;
 document.querySelectorAll('[data-quote]').forEach(b=>b.addEventListener('click',e=>{e.preventDefault();const r=b.dataset.robot;if(r!==undefined&&r!==''){A.robot=+r;A.role=A.role||'run';open(2)}else open(A.role?1:0)}));
 window.HSQuote=(r,s)=>{A.robot=r;A.site=s;A.role=A.role||'run';open(3)};
 document.querySelectorAll('#qstart .chip').forEach(c=>c.onclick=()=>{A.role=c.dataset.v;document.querySelectorAll('#qstart .chip').forEach(x=>x.setAttribute('aria-pressed',x===c))});
 const qgo=$('#qgo');qgo&&(qgo.onclick=e=>{e.preventDefault();open(A.role?1:0)});
 if(location.hash==='#quote'&&!document.getElementById('qstart'))open(0);
}
})();

document.addEventListener('click',e=>{const a=e.target.closest('[data-back]');if(!a)return;try{if(document.referrer&&new URL(document.referrer).origin===location.origin&&history.length>1){e.preventDefault();history.back()}}catch(_){}});

/* first visit: two robot arms build the Hardsurance logo from particles, then open the line beneath it; the logo settles into the header */
(function(){
const H=document.documentElement;
if(!H.classList.contains('intro'))return;
const logo=document.querySelector('.top .logo'),svg=logo&&logo.querySelector('svg');
let cv=null;const end=()=>{H.classList.remove('intro','intro-out');cv&&cv.remove()};
if(!logo||!svg){end();return}
const go=async()=>{
  try{await Promise.race([document.fonts.ready,new Promise(r=>setTimeout(r,600))])}catch(e){}
  const VW=document.documentElement.clientWidth||innerWidth,VH=innerHeight,small=VW<700,cx=VW/2;
  const lr=logo.getBoundingClientRect(),sr=svg.getBoundingClientRect(),tn=[...logo.childNodes].find(n=>n.nodeType===3&&n.textContent.trim());
  const rg=document.createRange();rg.selectNodeContents(tn);const tr=rg.getBoundingClientRect(),st=getComputedStyle(logo);
  const x0=Math.min(lr.left,sr.left),y0=Math.min(sr.top,tr.top),hw=Math.max(sr.right,tr.right)-x0,hh=Math.max(sr.bottom,tr.bottom)-y0;
  const W=Math.min(VW*(small?.86:.6),760),k=W/hw,Hb=hh*k;
  /* sample the logo */
  const PAD=20,o=document.createElement('canvas');o.width=Math.ceil(W)+PAD*2;o.height=Math.ceil(Hb)+PAD*2;const c=o.getContext('2d');c.translate(PAD,PAD);
  const s=svg.cloneNode(true);s.setAttribute('width',sr.width*k);s.setAttribute('height',sr.height*k);s.setAttribute('xmlns','http://www.w3.org/2000/svg');
  const img=new Image();img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(s.outerHTML.replace(/currentColor/g,'#15140f'));
  try{await img.decode()}catch(e){end();return}
  c.drawImage(img,(sr.left-x0)*k,(sr.top-y0)*k,sr.width*k,sr.height*k);
  c.fillStyle='#15140f';c.font=`${st.fontWeight} ${parseFloat(st.fontSize)*k}px ${st.fontFamily}`;c.textBaseline='middle';c.fillText(tn.textContent.trim(),(tr.left-x0)*k,(tr.top-y0+tr.height/2)*k);
  const im=c.getImageData(0,0,o.width,o.height).data,pts=[];const stp=small?1:1;
  for(let y=0;y<o.height;y+=stp)for(let x=0;x<o.width;x+=stp)if(im[(y*o.width+x)*4+3]>140)pts.push(x-PAD,y-PAD);
  /* tagline */
  const TAG='AI-NATIVE MGA FOR PHYSICAL AI',tc=document.createElement('canvas'),tg=tc.getContext('2d');
  let fs=Math.max(12,Math.min(24,W*.034));const sp=small?.06:.14;const tw0=f=>{tg.font=`700 ${f}px ${st.fontFamily}`;let w=0;for(const ch of TAG)w+=tg.measureText(ch).width+f*sp;return w-f*sp};
  let tw=tw0(fs);const room=Math.min(W*1.02,VW-28);if(tw>room){fs*=room/tw;tw=tw0(fs)}
  tc.width=Math.ceil(tw)+4;tc.height=Math.ceil(fs*1.8);tg.font=`700 ${fs}px ${st.fontFamily}`;tg.textBaseline='middle';tg.fillStyle='#000';let px0=2;for(const ch of TAG){tg.fillText(ch,px0,tc.height/2+.5);px0+=tg.measureText(ch).width+fs*sp}
  const td=tg.getImageData(0,0,tc.width,tc.height).data,tpx=[];for(let y=0;y<tc.height;y++)for(let x=0;x<tc.width;x++){const al=td[(y*tc.width+x)*4+3];if(al>40)tpx.push(x,y,al/255)}
  /* layout: lockup centred, line centred beneath, the pair sits just above the middle of the screen */
  const gapT=Math.max(18,fs*1.5),groupH=Hb+gapT+tc.height,bx=cx-W/2,by=Math.max(70,(VH-groupH)/2-VH*.06),wcx=bx+(tr.left-x0+tr.width/2)*k,TX=Math.round(Math.max(12,Math.min(VW-12-tc.width,wcx-tc.width/2))),TY=Math.round(by+Hb+gapT),tcy=TY+tc.height/2;
  let sd=21;const r=()=>(sd=(sd*16807)%2147483647)/2147483647;
  /* defined lockup: every glyph edge pixel traces the outline, the inside is filled on an even grid, so the word reads exactly */
  const P=[],OW=o.width,inside=(x,y)=>x>=0&&y>=0&&x<OW&&y<o.height&&im[(y*OW+x)*4+3]>140,gs=small?2:2;
  for(let y=0;y<o.height;y++)for(let x=0;x<OW;x++){if(!inside(x,y))continue;const edge=!inside(x-1,y)||!inside(x+1,y)||!inside(x,y-1)||!inside(x,y+1);
    const grid=(x%gs===0)&&(y%gs===0);if(!edge&&!grid)continue;if(edge&&!grid&&((x+y)&1))continue;
    const jx=edge?0:(r()-.5)*.5,jy=edge?0:(r()-.5)*.5;P.push({px:x-PAD+jx,py:y-PAD+jy,x:bx+x-PAD,y:by+y-PAD,hot:r()>.975,al:edge?.92+r()*.08:.78+r()*.2})}
  const TP=[];for(let q=0;q<tpx.length;q+=3)TP.push({x:TX+tpx[q],y:TY+tpx[q+1],al:tpx[q+2]});
  /* two industrial arms on a floor track: a welder builds the logo, a laser cuts in the line */
  const sc=small?.62:1,thick=small?11:18,railY=Math.min(VH-30,TY+tc.height+(small?96:132)),OFF=(small?.9:1)*thick*7.5;
  const Lw=Math.hypot(OFF*1.7,railY-thick*3.6-(by-thick*2.8))/1.62,Ll=Math.hypot(OFF*1.15,railY-thick*3.6-(TY+tc.height+thick*.9+thick*2.8))/1.6;
  const WELD={side:-1,tool:'torch',L:Lw,b:[bx-OFF,railY]},LAS={side:1,tool:'laser',toolUp:true,up:true,L:Ll,b:[VW+OFF,railY]};
  const OR=P.slice().sort((p,q)=>(p.x-q.x)||(p.y-q.y));
  const B0=.3,B1=2.15,L0=2.45,L1=3.35,HOLD=3.95,MOVE=.85;
  OR.forEach((p,i)=>{p.del=B0+(B1-B0)*i/OR.length});
  const ez=f=>f<.5?4*f*f*f:1-Math.pow(-2*f+2,3)/2,cl=v=>Math.max(0,Math.min(1,v)),R=(t,a,b)=>ez(cl((t-a)/(b-a)));
  const ik=(A,T)=>{const S=A.s,dx=T[0]-S[0],dy=T[1]-S[1],dd=Math.min(Math.hypot(dx,dy),2*A.L-1),an=Math.atan2(dy,dx),of=Math.acos(dd/(2*A.L));
    const e1=[S[0]+Math.cos(an-of)*A.L,S[1]+Math.sin(an-of)*A.L],e2=[S[0]+Math.cos(an+of)*A.L,S[1]+Math.sin(an+of)*A.L],f=E=>(A.up?-E[1]:E[1]+A.side*(E[0]-S[0])*.5)-((E[0]<14||E[0]>VW-14)?1e5:0)-((!A.up&&E[0]>bx-30&&E[0]<bx+W+30&&E[1]>by-40&&E[1]<TY+tc.height+30)?1e4:0);return f(e1)>f(e2)?e1:e2};
  const SP=[];let spk=7;const srn=()=>(spk=(spk*16807)%2147483647)/2147483647;
  cv=document.createElement('canvas');cv.setAttribute('aria-hidden','true');cv.style.cssText='position:fixed;left:0;top:0;width:'+VW+'px;height:'+VH+'px;z-index:100;pointer-events:auto;cursor:pointer';
  const d=Math.min(devicePixelRatio||1,2);cv.width=VW*d;cv.height=VH*d;document.body.appendChild(cv);const g=cv.getContext('2d');
  let t0=performance.now(),skip=false,outSet=false;const stop=()=>{skip=true};
  cv.addEventListener('click',stop);addEventListener('keydown',stop,{once:true});addEventListener('wheel',stop,{once:true,passive:true});addEventListener('touchstart',stop,{once:true,passive:true});
  const RN=new Float32Array(4096);for(let i=0;i<RN.length;i++)RN[i]=r();let ri=0;const nx=()=>RN[(ri++)&4095];
  const dot=(x,y,a,s=1.6)=>{g.globalAlpha=a;g.fillRect(x*d,y*d,s*d,s*d)};
  const seg=(P0,P1,a,dens=1.1)=>{const l=Math.hypot(P1[0]-P0[0],P1[1]-P0[1]),n=Math.max(2,l*dens|0);for(let i=0;i<n;i++){const u=nx();dot(P0[0]+(P1[0]-P0[0])*u+(nx()-.5)*.5,P0[1]+(P1[1]-P0[1])*u+(nx()-.5)*.5,a,1.3)}};
  const ring=(C,rr,a)=>{const n=Math.max(10,rr*5|0);for(let i=0;i<n;i++){const an=nx()*6.2832;dot(C[0]+Math.cos(an)*rr,C[1]+Math.sin(an)*rr,a,1.3)}};
  const link=(P0,P1,w,a)=>{const ux=P1[0]-P0[0],uy=P1[1]-P0[1],l=Math.hypot(ux,uy)||1,nx_=-uy/l*w,ny=ux/l*w;seg([P0[0]+nx_,P0[1]+ny],[P1[0]+nx_,P1[1]+ny],a);seg([P0[0]-nx_,P0[1]-ny],[P1[0]-nx_,P1[1]-ny],a);seg([P0[0]+nx_*.3,P0[1]+ny*.3],[P1[0]+nx_*.3,P1[1]+ny*.3],a*.35,.5)};
  function drawArmX(A,T,alpha,hold,spark){if(alpha<=0)return;
    const th=thick,tool=th*2.8,Wr=A.toolUp?[T[0],T[1]+tool]:[T[0],T[1]-tool],E=ik(A,Wr),B=A.b,S=A.s;
    let ri=(A.side<0?0:1500);const nx=()=>RN[(ri++)&4095],sz=1.35*d;
    const dot=(x,y,a)=>{g.globalAlpha=a*alpha;g.fillRect(x*d,y*d,sz,sz)};
    const line=(P0,P1,a=.9,dens=1.35)=>{const l=Math.hypot(P1[0]-P0[0],P1[1]-P0[1]),n=Math.max(2,l*dens|0);for(let k=0;k<n;k++){const u=nx();dot(P0[0]+(P1[0]-P0[0])*u+(nx()-.5)*.6,P0[1]+(P1[1]-P0[1])*u+(nx()-.5)*.6,a)}};
    const dash=(P0,P1,a=.7)=>{const l=Math.hypot(P1[0]-P0[0],P1[1]-P0[1]),n=l*.9|0;for(let k=0;k<n;k++){const u=nx();if((u*l/5|0)%2)continue;dot(P0[0]+(P1[0]-P0[0])*u,P0[1]+(P1[1]-P0[1])*u,a)}};
    const circ=(C,rr,a=.9,dens=1.3)=>{const n=Math.max(8,6.2832*rr*dens|0);for(let k=0;k<n;k++){const an=nx()*6.2832;dot(C[0]+Math.cos(an)*rr,C[1]+Math.sin(an)*rr,a)}};
    const fill=(C,rr,a=.25,n=30)=>{for(let k=0;k<n;k++){const an=nx()*6.2832,q=Math.sqrt(nx())*rr;dot(C[0]+Math.cos(an)*q,C[1]+Math.sin(an)*q,a)}};
    const poly=(pts,a=.9)=>{for(let k=0;k<pts.length;k++)line(pts[k],pts[(k+1)%pts.length],a)};
    const bolts=(C,rr,n,a=.95)=>{for(let k=0;k<n;k++){const an=k/n*6.2832+.4;fill([C[0]+Math.cos(an)*rr,C[1]+Math.sin(an)*rr],th*.07,a,4)}};
    const off=(P0,P1,w)=>{const dx=P1[0]-P0[0],dy=P1[1]-P0[1],l=Math.hypot(dx,dy)||1;return[-dy/l*w,dx/l*w]};
    const linkShape=(P0,P1,w0,w1)=>{const o0=off(P0,P1,w0),o1=off(P0,P1,w1);
      line([P0[0]+o0[0],P0[1]+o0[1]],[P1[0]+o1[0],P1[1]+o1[1]]);line([P0[0]-o0[0],P0[1]-o0[1]],[P1[0]-o1[0],P1[1]-o1[1]]);
      dash([P0[0]+o0[0]*.35,P0[1]+o0[1]*.35],[P1[0]+o1[0]*.35,P1[1]+o1[1]*.35],.45);
      const n=Math.hypot(P1[0]-P0[0],P1[1]-P0[1])*w0*.05|0;for(let k=0;k<n;k++){const u=nx(),v=nx()*2-1,o=off(P0,P1,w0+(w1-w0)*u);dot(P0[0]+(P1[0]-P0[0])*u+o[0]*v,P0[1]+(P1[1]-P0[1])*u+o[1]*v,.22)}};
    g.fillStyle='#15140f';
    const U=(P0,P1)=>{const dx=P1[0]-P0[0],dy=P1[1]-P0[1],l=Math.hypot(dx,dy)||1;return[dx/l,dy/l,l]};
    const at=(P,u,v,s)=>[P[0]+u[0]*s[0]-u[1]*s[1],P[1]+u[1]*s[0]+u[0]*s[1]];      /* local frame: along u by s0, across by s1 */
    const arc=(C,rr,a0,a1,a=.9)=>{const n=Math.max(6,Math.abs(a1-a0)*rr*1.1|0);for(let k=0;k<n;k++){const an=a0+(a1-a0)*nx();dot(C[0]+Math.cos(an)*rr,C[1]+Math.sin(an)*rr,a)}};
    const box=(C,u,L,Wd,a=.9)=>{const p=[at(C,u,0,[-L/2,-Wd/2]),at(C,u,0,[L/2,-Wd/2]),at(C,u,0,[L/2,Wd/2]),at(C,u,0,[-L/2,Wd/2])];poly(p,a);return p};
    /* capsule-section link: outer shell, inset panel, lightening holes */
    const capsule=(P0,P1,r0,r1)=>{const u=U(P0,P1),ang=Math.atan2(u[1],u[0]);
      line(at(P0,u,0,[0,r0]),at(P1,u,0,[0,r1]));line(at(P0,u,0,[0,-r0]),at(P1,u,0,[0,-r1]));line(at(P0,u,0,[r0*.4,-r0*.84]),at(P1,u,0,[-r1*.4,-r1*.84]),.62);line(at(P0,u,0,[r0*.4,r0*.9]),at(P1,u,0,[-r1*.4,r1*.9]),.3);
      arc(P0,r0,ang+Math.PI/2,ang+Math.PI*1.5);arc(P1,r1,ang-Math.PI/2,ang+Math.PI/2);
      const s0=r0*1.3,s1=u[2]-r1*1.3;if(s1>s0){line(at(P0,u,0,[s0,r0*.52]),at(P0,u,0,[s1,r1*.52]),.55);line(at(P0,u,0,[s0,-r0*.52]),at(P0,u,0,[s1,-r1*.52]),.55);
        line(at(P0,u,0,[s0,r0*.52]),at(P0,u,0,[s0,-r0*.52]),.55);line(at(P0,u,0,[s1,r1*.52]),at(P0,u,0,[s1,-r1*.52]),.55);
        for(const f of[.38,.62]){const c=at(P0,u,0,[s0+(s1-s0)*f,0]);circ(c,(r0+r1)*.15,.75)}}
      const n=u[2]*(r0+r1)*.03|0;for(let k=0;k<n;k++){const s=nx(),v=nx()*2-1;dot(...at(P0,u,0,[u[2]*s,v*(r0+(r1-r0)*s)*.9]),.16)}};
    /* motor pack: finned housing behind a joint */
    const motor=(C,away,L,Wd)=>{const ctr=[C[0]+away[0]*(L/2+th*.35),C[1]+away[1]*(L/2+th*.35)];box(ctr,away,L,Wd,.85);
      for(let f=1;f<5;f++){const s=-L/2+L*f/5;line(at(ctr,away,0,[s,-Wd/2]),at(ctr,away,0,[s,Wd/2]),.45)}
      box([ctr[0]+away[0]*(L/2+th*.08),ctr[1]+away[1]*(L/2+th*.08)],away,th*.16,Wd*.62,.8)};
    /* --- open-source desktop arm style (servo stack, hatched bracket plates, hole patterns, long two-finger gripper) --- */
    const inPoly=(x,y,pts)=>{let c=false;for(let a=0,b=pts.length-1;a<pts.length;b=a++){const[xa,ya]=pts[a],[xb,yb]=pts[b];if((ya>y)!==(yb>y)&&x<(xb-xa)*(y-ya)/(yb-ya)+xa)c=!c}return c};
    const hatch=(pts,a=.62,sp=th*.3,dens=1.6)=>{let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(const q of pts){x0=Math.min(x0,q[0]);y0=Math.min(y0,q[1]);x1=Math.max(x1,q[0]);y1=Math.max(y1,q[1])}
      const n=(x1-x0)*(y1-y0)*dens*.2|0;for(let k=0;k<n;k++){const x=x0+nx()*(x1-x0),y=y0+nx()*(y1-y0),ph=((x-y)/sp)%1;if((ph<0?ph+1:ph)>.2)continue;if(inPoly(x,y,pts))dot(x,y,a)}};
    const holes=(P0,u,s0,s1,v,n,rr=th*.075)=>{for(let k=0;k<n;k++){const c=at(P0,u,0,[s0+(s1-s0)*(n>1?k/(n-1):.5),v]);circ(c,rr,.9,2.4)}};
    /* hatched bracket plate between two joints, rounded ends, edge hole rows and a long lightening slot */
    const plate=(P0,P1,w0,w1,slot=true)=>{const u=U(P0,P1),ang=Math.atan2(u[1],u[0]),L=u[2];
      const pts=[at(P0,u,0,[0,-w0]),at(P1,u,0,[0,-w1]),at(P1,u,0,[0,w1]),at(P0,u,0,[0,w0])];
      line(pts[0],pts[1]);line(pts[3],pts[2]);arc(P0,w0,ang+Math.PI/2,ang+Math.PI*1.5);arc(P1,w1,ang-Math.PI/2,ang+Math.PI/2);
      hatch(pts,.6);
      for(const e of[[L*.2,L*.3],[L*.7,L*.8]]){holes(P0,u,e[0],e[1],w0*.55,2);holes(P0,u,e[0],e[1],-w0*.55,2)}
      if(slot&&L>th*4){const a0=L*.3,a1=L*.7,sw=Math.min(w0,w1)*.28;line(at(P0,u,0,[a0,sw]),at(P0,u,0,[a1,sw]),.85);line(at(P0,u,0,[a0,-sw]),at(P0,u,0,[a1,-sw]),.85);
        arc(at(P0,u,0,[a0,0]),sw,ang+Math.PI/2,ang+Math.PI*1.5,.85);arc(at(P0,u,0,[a1,0]),sw,ang-Math.PI/2,ang+Math.PI/2,.85)}};
    /* servo: boxy motor with mounting ears, screws and an output horn */
    const servo=(C,u,L,Wd,horn)=>{const p=box(C,u,L,Wd,.95);hatch(p,.3,th*.34,.6);
      for(const sx of[-.38,.38])for(const sy of[-.32,.32])fill(at(C,u,0,[L*sx,Wd*sy]),th*.05,.95,3);
      line(at(C,u,0,[-L/2,-Wd*.62]),at(C,u,0,[-L/2,Wd*.62]),.9);line(at(C,u,0,[L/2,-Wd*.62]),at(C,u,0,[L/2,Wd*.62]),.9);
      if(horn){circ(horn,th*.42,.95);circ(horn,th*.2,.8);for(let k=0;k<4;k++){const an=k*1.5708+.5;fill([horn[0]+Math.cos(an)*th*.31,horn[1]+Math.sin(an)*th*.31],th*.04,1,2)}}};
    /* base: foot plate with a hole grid, base servo box, rotating bracket */
    const by0=B[1],bh=th*.38;{const p=[[B[0]-th*2.5,by0],[B[0]+th*2.5,by0],[B[0]+th*2.5,by0-bh],[B[0]-th*2.5,by0-bh]];poly(p);hatch(p,.35,th*.3);
      for(const x of[-2.1,-1.55,1.55,2.1])circ([B[0]+x*th,by0-bh*.5],th*.08,.95,2.4)}
    const sb=by0-bh,st=S[1]+th*.95;{const p=[[B[0]-th*1.35,sb],[B[0]+th*1.35,sb],[B[0]+th*1.35,st],[B[0]-th*1.35,st]];poly(p);hatch(p,.4);
      for(let rr=0;rr<2;rr++)for(let cc=0;cc<3;cc++)circ([B[0]+(cc-1)*th*.6,sb-(sb-st)*(.3+rr*.3)],th*.08,.95,2.4);
      line([B[0]-th*1.35,st+th*.18],[B[0]+th*1.35,st+th*.18],.7)}
    /* shoulder bracket (U-clevis) carrying the shoulder servo */
    {const p=[[B[0]-th*1.05,st],[B[0]+th*1.05,st],[B[0]+th*.9,S[1]-th*.5],[B[0]-th*.9,S[1]-th*.5]];poly(p,.9);hatch(p,.38)}
    /* cable from the base */
    {let pv=null;for(let k=0;k<=14;k++){const f=k/14,P=[B[0]-A.side*(th*1.35+f*th*2.6),sb-th*.3+Math.sin(f*Math.PI)*th*.5+f*th*.3];if(pv)line(pv,P,.5,1.1);pv=P}}
    const ua=U(S,E),uf=U(E,Wr);
    /* upper arm: wide hatched plate, shoulder servo at S */
    plate(S,E,th*1.2,th*1.0);
    servo([S[0]-ua[0]*th*.35,S[1]-ua[1]*th*.35],ua,th*2.2,th*1.55,S);
    /* forearm: narrower plate, elbow servo at E */
    plate(E,Wr,th*.9,th*.72);
    servo([E[0]+uf[0]*th*.55,E[1]+uf[1]*th*.55],uf,th*1.9,th*1.35,E);
    /* wrist: wrist-pitch servo hanging along the tool axis, then the gripper */
    const dn=A.toolUp?[0,-1]:[0,1];
    servo([Wr[0]+dn[0]*th*.55,Wr[1]+dn[1]*th*.55],dn,th*1.5,th*1.2,Wr);
    {const gb=[Wr[0]+dn[0]*th*1.25,Wr[1]+dn[1]*th*1.25],tipY=T[1]-dn[1]*th*.55;
      /* gripper body with jaw servo on the side */
      const gp=box([gb[0],gb[1]+dn[1]*th*.15],dn,th*.6,th*1.7,.95);hatch(gp,.35,th*.3);
      {const js=[gb[0]-A.side*th*.95,gb[1]];const p=box(js,dn,th*.75,th*.55,.9);hatch(p,.3,th*.3);circ(js,th*.16,.8)}
      /* fixed jaw and moving jaw: long tapered fingers, hatched, with holes, opening slightly */
      const y0=gb[1]+dn[1]*th*.4,open=hold?th*.08:th*.2;
      for(const s2 of[-1,1]){const xr=gb[0]+s2*th*.62,xt=T[0]+s2*(th*.24+open);
        const p=[[xr-s2*th*.42,y0],[xr+s2*th*.24,y0],[xt+s2*th*.1,tipY],[xt-s2*th*.1,tipY+dn[1]*th*.14]];poly(p,.95);hatch(p,.38,th*.28);
        const mid=[(xr+xt)/2,(y0+tipY)/2];circ([xr,y0+dn[1]*th*.35],th*.07,.9,2.4);circ(mid,th*.065,.9,2.4)}
      /* tool held between the fingers */
      if(A.tool==='torch'){const a0=[T[0],tipY-dn[1]*th*.2];poly([[a0[0]-th*.14,a0[1]],[a0[0]+th*.14,a0[1]],[T[0]+th*.08,T[1]-dn[1]*th*.08],[T[0]-th*.08,T[1]-dn[1]*th*.08]],.95);
        circ([T[0],T[1]-dn[1]*th*.05],th*.1,.9);line([T[0],T[1]-dn[1]*th*.05],[T[0],T[1]],1);
        let pv=null;for(let k=0;k<=12;k++){const f=k/12,P=[gb[0]+A.side*th*(.9+Math.sin(Math.PI*f)*1.2),gb[1]-th*2.2*f];if(pv)line(pv,P,.5,1.1);pv=P}}
      else if(A.tool==='laser'){const a0=[T[0],tipY-dn[1]*th*.4];poly([[a0[0]-th*.18,a0[1]],[a0[0]+th*.18,a0[1]],[T[0]+th*.14,T[1]+th*.1],[T[0]-th*.14,T[1]+th*.1]],.95);
        circ([T[0],T[1]+th*.1],th*.16,.95);circ([T[0],T[1]+th*.1],th*.08,.7)}}
    /* joint centres */
    g.fillStyle='#e2531c';for(const C of [S,E,Wr])fill(C,th*.13,1,10);
    if(spark)for(let n=0;n<8;n++){const a2=n*.785+spark*10;dot(T[0]+Math.cos(a2)*2.5,T[1]+th*.15+Math.sin(a2)*2.5,.9)}
    g.fillStyle='#15140f'}
  (function frame(now){let t=window.__introT!=null?window.__introT:(now-t0)/1000;if(skip&&t<HOLD){t0-=(HOLD-t)*1000;t=HOLD;skip=false}
    const m=ez(cl((t-HOLD)/MOVE)),scl=1+(1/k-1)*m,ox=bx+(x0-bx)*m,oy=by+(y0-by)*m;
    if(t>HOLD+MOVE*.5&&!outSet){outSet=true;H.classList.add('intro-out');cv.style.pointerEvents='none'}
    g.clearRect(0,0,cv.width,cv.height);const fade=t>HOLD+MOVE?Math.max(0,1-(t-HOLD-MOVE)/.25):1;
    const m2=m;
    /* floor track */
    const ra=R(t,0,.3)*(1-R(t,L1+.25,L1+.7));if(ra>0){g.fillStyle='#15140f';ri=3000;const x0=Math.max(8,bx-OFF-thick*3),x1=Math.min(VW-8,bx+W+OFF+thick*3);
      for(const y of[railY+2,railY+6])for(let x=x0;x<x1;x+=1.6){dot(x+(nx()-.5),y,.5*ra,1.1)}for(let x=x0;x<x1;x+=22){for(let y=railY+2;y<railY+7;y+=1.5)dot(x,y,.55*ra,1.1)}}
    /* welder: slides along the track, torch traces the logo left to right */
    {const A=WELD,act=R(t,0,.3)*(1-R(t,B1+.2,B1+.55));let T;const i=Math.min(OR.length-1,Math.max(0,Math.floor((t-B0)/(B1-B0)*OR.length)));
      if(t<B0)T=[OR[0].x,OR[0].y-6];else if(t<B1)T=[OR[i].x,OR[i].y];else T=[OR[OR.length-1].x-R(t,B1,B1+.5)*80,OR[OR.length-1].y+R(t,B1,B1+.5)*120];
      A.tip=A.tip?[A.tip[0]+(T[0]-A.tip[0])*.45,A.tip[1]+(T[1]-A.tip[1])*.45]:T;const bxT=A.tip[0]-OFF*1.7;A.b=[A.b[0]+(bxT-A.b[0])*.25,railY];A.s=[A.b[0],railY-thick*3.6];
      drawArmX(A,A.tip,act,false,0);
      if(t>B0&&t<B1){for(let k=0;k<3;k++)SP.push({x:A.tip[0],y:A.tip[1],vx:(srn()-.5)*260,vy:-srn()*220-40,life:0,max:.25+srn()*.3})}}
    /* laser: comes in from the right on the same track, beam cuts the line left to right */
    {const A=LAS,act=R(t,L0-.35,L0)*(1-R(t,L1+.2,L1+.6)),u=R(t,L0,L1),T=[TX+tc.width*u,TY+tc.height+thick*.9];
      const tgt=t<L0?[TX,T[1]]:t>L1?[TX+tc.width+R(t,L1,L1+.6)*200,T[1]+R(t,L1,L1+.6)*40]:T;
      A.tip=A.tip?[A.tip[0]+(tgt[0]-A.tip[0])*.4,A.tip[1]+(tgt[1]-A.tip[1])*.4]:[VW+80,T[1]];const bxT=A.tip[0]+OFF*1.15;A.b=[A.b[0]+(bxT-A.b[0])*.5,railY];A.s=[A.b[0],railY-thick*3.6];
      if(act>0){drawArmX(A,A.tip,act,false,0);
        if(t>L0&&t<L1){const bx2=A.tip[0];g.fillStyle='#e2531c';g.globalAlpha=.95;g.fillRect((bx2-.8)*d,(TY-4)*d,1.6*d,(A.tip[1]-TY+4)*d);g.globalAlpha=.16;g.fillRect((bx2-4)*d,(TY-4)*d,8*d,(A.tip[1]-TY+4)*d)}}}
    /* sparks */
    g.fillStyle='#e2531c';for(let k=SP.length-1;k>=0;k--){const q=SP[k];q.life+=1/60;q.vy+=600/60;q.x+=q.vx/60;q.y+=q.vy/60;if(q.life>q.max){SP.splice(k,1);continue}g.globalAlpha=.9*(1-q.life/q.max);g.fillRect(q.x*d,q.y*d,1.6*d,1.6*d)}
    /* logo particles: laid by the torch, glowing orange, then cooling to ink */
    /* logo particles: same particles as before, each one leaves the torch and lands on its spot */
    const sz=(1.7-.8*m);
    for(const p of P){if(t<p.del)continue;const f=cl((t-p.del)/.22),e=1-Math.pow(1-f,3);if(p.sx===undefined){p.sx=WELD.tip[0];p.sy=WELD.tip[1]}
      let x=p.sx+(p.px*scl+ox-p.sx)*e,y=p.sy+(p.py*scl+oy-p.sy)*e;if(f>=1&&t<HOLD){x+=Math.sin(t*2+p.px)*.1;y+=Math.cos(t*1.7+p.py)*.1}
      g.globalAlpha=p.al*fade*Math.min(1,f*3);g.fillStyle=p.hot&&m<1?'#e2531c':'#15140f';g.fillRect(x*d,y*d,sz*d,sz*d)}
    /* the line, cut in by the laser */
    const tf=(1-R(t,HOLD-.15,HOLD+.2))*fade;
    if(tf>0)for(const q of TP){const due=L0+(q.x-TX)/tc.width*(L1-L0);if(t<due)continue;const age=t-due;g.globalAlpha=q.al*tf*cl(age*10);g.fillStyle='#15140f';g.fillRect(q.x*d,q.y*d,d,d)}
    if(t>HOLD+MOVE-.1)H.classList.remove('intro');
    if(t<HOLD+MOVE+.25)requestAnimationFrame(frame);else end()})(t0);
};
go();
setTimeout(()=>{if(H.classList.contains('intro')&&!cv)end()},6000);
})();

/* replay intro: clicking the Hardsurance logo anywhere rebuilds it from particles on the home page */
document.addEventListener('click',e=>{const a=e.target.closest('a.logo');if(!a||e.metaKey||e.ctrlKey||e.shiftKey||e.button)return;e.preventDefault();location.href='/?intro=1'});

/* what's covered + industries switchers */
(function(){
const sw=(btnSel,panSel,extra)=>{const bs=[...document.querySelectorAll(btnSel)],ps=[...document.querySelectorAll(panSel)];
  bs.forEach((b,i)=>b.addEventListener('click',()=>{const L=b.parentElement;if(L.scrollWidth>L.clientWidth+2)L.scrollTo({left:b.offsetLeft-L.offsetLeft-(L.clientWidth-b.offsetWidth)/2,behavior:'smooth'});bs.forEach((x,j)=>x.setAttribute('aria-pressed',j===i));ps.forEach((p,j)=>p.classList.toggle('on',j===i));extra&&extra(i);window.dispatchEvent(new Event('hs-relayout'))}))};
sw('.cv-b','.cv-p',i=>document.querySelectorAll('.cv-c').forEach((c,j)=>c.classList.toggle('on',j===i)));
sw('.in-b','.in-p');
})();

/* ambient particles: a sparse, slow field drifting through the white space around the hero kicker and the quote card */
(function(){
if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
const fields=[];let sd=7;const r=()=>(sd=(sd*16807)%2147483647)/2147483647;
function field(host,focus,avoid,opt){if(!host||!focus)return;const cv=document.createElement('canvas');cv.className='amb';cv.setAttribute('aria-hidden','true');host.insertBefore(cv,host.firstChild);
  const F={host,cv,g:cv.getContext('2d'),focus,avoid:avoid.filter(Boolean),opt,P:[],vis:false,w:0,h:0,d:1,R:[]};fields.push(F);size(F);
  new IntersectionObserver(e=>{F.vis=e[0].isIntersecting},{rootMargin:'100px'}).observe(host)}
function rects(F){const hb=F.host.getBoundingClientRect();F.R=F.avoid.map(el=>{const b=el.getBoundingClientRect();return[b.left-hb.left-16,b.top-hb.top-8,b.right-hb.left+16,b.bottom-hb.top+8]});
  let fb=F.focus.getBoundingClientRect();if(F.opt.text){const rg=document.createRange();rg.selectNodeContents(F.focus);const rs=[...rg.getClientRects()];if(rs.length){const l=Math.min(...rs.map(q=>q.left)),rr=Math.max(...rs.map(q=>q.right)),tp=Math.min(...rs.map(q=>q.top)),bt=Math.max(...rs.map(q=>q.bottom));fb={left:l,right:rr,top:tp,bottom:bt,width:rr-l,height:bt-tp}}}F.a={x:fb.left-hb.left+fb.width/2,y:fb.top-hb.top+fb.height/2,w:fb.width,h:fb.height}}
const inside=(F,x,y)=>F.R.some(q=>x>q[0]&&x<q[2]&&y>q[1]&&y<q[3]);
function size(F){const b=F.host.getBoundingClientRect();F.d=Math.min(devicePixelRatio||1,2);F.w=b.width;F.h=b.height;
  F.cv.width=F.w*F.d;F.cv.height=F.h*F.d;F.cv.style.height=F.h+'px';rects(F);
  const n=Math.round((F.w<700?(F.opt.text?1:.55):1)*F.opt.n);F.P=[];for(let i=0;i<n;i++)F.P.push(spawn(F,true))}
function spawnS(F,init){const a=F.a,side=r()<.5?-1:1,band=a.h*.9+6;const x=init?(side<0?r()*(a.x-a.w/2):a.x+a.w/2+r()*(F.w-a.x-a.w/2)):(side<0?-6:F.w+6);
  return{x,y:a.y+(r()+r()+r()-1.5)*band,vx:-side*(14+r()*22),vy:0,s:.9+r()*1.3,al:.22+r()*.4,hot:r()<.09,ph:r()*6.28,life:.5,stream:1,y0:0}}
function spawn(F,init){if(F.opt.stream&&!(F.a&&F.a.w>F.w*.66)&&r()<F.opt.stream)return spawnS(F,init);const a=F.a,sx=F.opt.sx?F.w*F.opt.sx:Math.max(a.w*.8,F.w*.36),sy=F.opt.sy*(F.w<700&&F.opt.text?2.6:1);let x,y;
  for(let k=0;k<20;k++){x=a.x+(r()*2-1)*sx;y=a.y+(r()+r()+r()-1.5)*sy;if(!inside(F,x,y))break}
  const ph=F.w<700&&F.opt.text;return{x,y,vx:0,vy:0,s:(ph?1.1:.9)+r()*(ph?1.3:1.2),al:(F.opt.al[0]+r()*F.opt.al[1])*(ph?1.45:1),hot:r()<.07,ph:r()*6.28,life:init?r():0}}
function step(F,t,dt){const g=F.g,d=F.d;rects(F);g.clearRect(0,0,F.cv.width,F.cv.height);
  const wide=F.a.w>F.w*.66;
  for(const p of F.P){if(p.stream&&wide){Object.assign(p,spawn(F,false),{stream:0});continue}if(p.stream){const a=F.a,dx=Math.abs(p.x-a.x)-a.w/2,near=Math.max(0,Math.min(1,dx/120));p.x+=p.vx*dt*(.35+.65*near);p.y+=Math.sin(t*1.3+p.ph+p.x*.02)*dt*4;
      if(dx<4||p.x<-10||p.x>F.w+10){Object.assign(p,spawnS(F,false));continue}
      const edge=Math.min(1,p.x/80,(F.w-p.x)/80);if(inside(F,p.x,p.y))continue;g.globalAlpha=Math.max(0,p.al*edge*Math.min(1,dx/40));g.fillStyle=p.hot?'#e2531c':'#15140f';g.fillRect(p.x*d,p.y*d,p.s*d,p.s*d);continue}
    const ang=Math.sin(p.x*.004+t*.13+p.ph)*1.4+Math.cos(p.y*.006-t*.1)*1.2;
    p.vx+=(Math.cos(ang)*9-p.vx)*dt*.8;p.vy+=(Math.sin(ang)*5-p.vy)*dt*.8;p.x+=p.vx*dt;p.y+=p.vy*dt;p.life+=dt/(16+p.ph*2);
    if(p.life>1||p.x<-10||p.x>F.w+10||p.y<-10||p.y>F.h+10)Object.assign(p,spawn(F,false));
    const hid=inside(F,p.x,p.y),fade=Math.min(1,p.life*5,(1-p.life)*5),edge=Math.min(1,p.x/60,(F.w-p.x)/60,p.y/30,(F.h-p.y)/30);
    p.k=(p.k===undefined?1:p.k)+((hid?0:1)-(p.k===undefined?1:p.k))*Math.min(1,dt*4);
    g.globalAlpha=Math.max(0,p.al*fade*edge*p.k);g.fillStyle=p.hot?'#e2531c':'#15140f';g.fillRect(p.x*d,p.y*d,p.s*d,p.s*d)}}
const hero=document.querySelector('.hero');
if(hero){const w=hero.querySelector('.wrap');field(hero,hero.querySelector('.kicker'),[...w.querySelectorAll('.kicker,h1,.lead,.actions')],{n:210,sy:46,sx:.5,al:[.16,.28],stream:.62})}
const qs=document.getElementById('quote');
if(qs){const w=qs.querySelector('.wrap'),h=qs.querySelector('#qh');field(qs,h,[h,qs.querySelector('.qhead .lead'),...[...w.children].filter(e=>!e.classList.contains('qhead'))],{n:340,sy:64,sx:.5,al:[.18,.3],stream:.6,text:true})}
/* the same stream around the main section titles */
['covered','industries'].map(id=>document.getElementById(id)).concat([...document.querySelectorAll('main>section .shead h2')].filter(h=>/Robots we assess|Resources/.test(h.textContent)).map(h=>h.closest('section'))).forEach(sec=>{if(!sec)return;
  const h=sec.querySelector('.shead h2');if(!h)return;sec.classList.add('ksec');field(sec,h,[h,sec.querySelector('.shead .lead'),...[...sec.querySelector('.wrap').children].filter(e=>!e.classList.contains('shead'))],{n:340,sy:58,sx:.5,al:[.18,.3],stream:.6,text:true})});
if(!fields.length)return;
let last=performance.now(),acc=0;
(function loop(now){const dt=Math.min(.05,(now-last)/1000);last=now;acc+=dt;if(acc>1/30&&!document.hidden){fields.forEach(F=>F.vis&&step(F,now/1000,acc));acc=0}requestAnimationFrame(loop)})(last);
let rt;addEventListener('resize',()=>{clearTimeout(rt);rt=setTimeout(()=>fields.forEach(size),150)});
})();

/* phones: dots under swipeable robot tiles */
(function(){const mq=matchMedia('(max-width:600px)');document.querySelectorAll('.tiles').forEach(T=>{const cards=[...T.children];if(cards.length<2)return;
  const D=document.createElement('div');D.className='tdots';D.setAttribute('aria-hidden','true');cards.forEach(()=>D.appendChild(document.createElement('i')));T.after(D);
  const upd=()=>{D.style.display=mq.matches?'':'none';if(!mq.matches)return;const c=T.scrollLeft+T.clientWidth/2;let bi=0,bd=1e9;cards.forEach((e,i)=>{const m=e.offsetLeft-T.offsetLeft+e.offsetWidth/2,dd=Math.abs(m-c);if(dd<bd){bd=dd;bi=i}});[...D.children].forEach((x,i)=>x.classList.toggle('on',i===bi))};
  T.addEventListener('scroll',upd,{passive:true});addEventListener('resize',upd);upd()})})();
