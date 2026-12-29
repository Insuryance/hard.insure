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

const CONTACT='contact@hardsurance.com',CALL_URL=window.HS_CALL_URL||'',FORM_URL=window.HS_FORM_URL||'';let sent=0;
function summary(){return[['Role',{run:'I run robots',make:'I make robots',other:'Other'}[A.role]||''],['Robot',ROBOTS[A.robot][0]],['Site',SITES[A.site]],['People nearby',A.people],['Remote access',A.remote],['Units',A.units],['Go-live',A.start],['Name',A.name],['Email',A.email],['Company',A.company]].filter(x=>x[1]).map(x=>x[0]+': '+x[1]).join('\n')}
async function submit(){sent=0;if(FORM_URL){try{const r=await fetch(FORM_URL,{method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json'},body:JSON.stringify({...A,robot:ROBOTS[A.robot][0],site:SITES[A.site],_subject:'Quote request: '+(A.company||A.name)})});if(r.ok)sent=1}catch(e){}}
 if(!sent){location.href=`mailto:${CONTACT}?subject=${encodeURIComponent('Quote request: '+(A.company||A.name))}&body=${encodeURIComponent(summary())}`;sent=2}}
let si=0,lastFocus=null;const sheet=$('#sheet'),qs=$('#qstep');
function open(start){lastFocus=document.activeElement;si=start||0;sheet.classList.add('open');sheet.setAttribute('aria-hidden','false');document.body.style.overflow='hidden';draw()}
function close(){sheet.classList.remove('open');sheet.setAttribute('aria-hidden','true');document.body.style.overflow='';lastFocus&&lastFocus.focus()}
function draw(){const s=STEPS[si];$('#prog').style.width=Math.round(si/(STEPS.length-1)*100)+'%';
 if(s.k==='done'){const SENTMSG=sent===2?'<p class="k" style="margin-top:28px">Your email app has opened with this request. Send it and we will take it from there.</p>':'';qs.innerHTML=`<div class="qstep"><p class="k">Request ready</p><h2>Thank you${A.name?', '+esc(A.name.split(' ')[0]):''}.</h2><p class="h">We will review the deployment and contact you to arrange the assessment.</p>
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
  const W=Math.min(VW*(small?.84:.5),720),k=W/hw,Hb=hh*k;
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
  let fs=Math.max(11,Math.min(22,W*.032));const sp=small?.08:.16;const tw0=f=>{tg.font=`700 ${f}px ${st.fontFamily}`;let w=0;for(const ch of TAG)w+=tg.measureText(ch).width+f*sp;return w-f*sp};
  let tw=tw0(fs);const room=Math.min(W*1.02,VW-28);if(tw>room){fs*=room/tw;tw=tw0(fs)}
  tc.width=Math.ceil(tw)+4;tc.height=Math.ceil(fs*1.8);tg.font=`700 ${fs}px ${st.fontFamily}`;tg.textBaseline='middle';tg.fillStyle='#000';let px0=2;for(const ch of TAG){tg.fillText(ch,px0,tc.height/2+.5);px0+=tg.measureText(ch).width+fs*sp}
  const td=tg.getImageData(0,0,tc.width,tc.height).data,tpx=[];for(let y=0;y<tc.height;y++)for(let x=0;x<tc.width;x++){const al=td[(y*tc.width+x)*4+3];if(al>40)tpx.push(x,y,al/255)}
  /* layout: lockup centred, line centred beneath, the pair sits just above the middle of the screen */
  const gapT=Math.max(18,fs*1.5),groupH=Hb+gapT+tc.height,bx=cx-W/2,by=Math.max(70,(VH-groupH)/2-VH*.06),TX=Math.round(cx-tc.width/2),TY=Math.round(by+Hb+gapT),tcy=TY+tc.height/2;
  let sd=21;const r=()=>(sd=(sd*16807)%2147483647)/2147483647;
  const P=[];const M=Math.min(pts.length/2,small?2600:5600);
  for(let i=0;i<M;i++){const j=Math.floor(r()*pts.length/2)*2;P.push({px:pts[j],py:pts[j+1],x:bx+pts[j],y:by+pts[j+1],hot:r()>.965,al:.6+r()*.35})}
  const TP=[];for(let q=0;q<tpx.length;q+=3)TP.push({x:TX+tpx[q],y:TY+tpx[q+1],al:tpx[q+2]});
  /* arms: one each side, bases low and outside the line */
  const sc=small?.62:1,th=(small?7:10);
  const outX=small?Math.min(tc.width/2-6,VW/2-46):tc.width/2+Math.max(70,Math.min(150,(VW-tc.width)/2-90));
  const baseY=Math.min(VH-26,TY+tc.height+(small?120:150));
  const AR=[-1,1].map(side=>({side,b:[cx+side*outX,baseY]}));
  AR.forEach(A=>{A.s=[A.b[0],A.b[1]-62*sc];A.J=P.filter(p=>A.side<0?p.x<cx:p.x>=cx).sort((p,q)=>A.side<0?(p.x-q.x)||(p.y-q.y):(q.x-p.x)||(p.y-q.y));
    let far=0;for(const p of A.J)far=Math.max(far,Math.hypot(p.x-A.s[0],p.y-A.s[1]));far=Math.max(far,Math.hypot(cx+A.side*tc.width*.08-A.s[0],tcy-A.s[1]));A.L=far/1.82;A.tip=[A.b[0]-A.side*A.L*.3,A.s[1]-A.L*1.2]});
  const B0=.25,B1=1.75,U0=2.05,U1=3.15,HOLD=3.75,MOVE=.85,w0=.16;
  AR.forEach(A=>A.J.forEach((p,i)=>{p.arm=A;p.del=B0+(B1-B0)*i/A.J.length}));
  const ez=f=>f<.5?4*f*f*f:1-Math.pow(-2*f+2,3)/2,cl=v=>Math.max(0,Math.min(1,v)),R=(t,a,b)=>ez(cl((t-a)/(b-a)));
  const ik=(A,T)=>{const S=A.s,dx=T[0]-S[0],dy=T[1]-S[1],dd=Math.min(Math.hypot(dx,dy),2*A.L-1),an=Math.atan2(dy,dx),of=Math.acos(dd/(2*A.L));
    const e1=[S[0]+Math.cos(an-of)*A.L,S[1]+Math.sin(an-of)*A.L],e2=[S[0]+Math.cos(an+of)*A.L,S[1]+Math.sin(an+of)*A.L],f=E=>E[1]+A.side*(E[0]-S[0])*(small?.15:.6)-((E[0]<14||E[0]>VW-14)?1e5:0);return f(e1)>f(e2)?e1:e2};
  cv=document.createElement('canvas');cv.setAttribute('aria-hidden','true');cv.style.cssText='position:fixed;left:0;top:0;width:'+VW+'px;height:'+VH+'px;z-index:100;pointer-events:auto;cursor:pointer';
  const d=Math.min(devicePixelRatio||1,2);cv.width=VW*d;cv.height=VH*d;document.body.appendChild(cv);const g=cv.getContext('2d');
  let t0=performance.now(),skip=false,outSet=false;const stop=()=>{skip=true};
  cv.addEventListener('click',stop);addEventListener('keydown',stop,{once:true});addEventListener('wheel',stop,{once:true,passive:true});addEventListener('touchstart',stop,{once:true,passive:true});
  const RN=new Float32Array(4096);for(let i=0;i<RN.length;i++)RN[i]=r();let ri=0;const nx=()=>RN[(ri++)&4095];
  const dot=(x,y,a,s=1.6)=>{g.globalAlpha=a;g.fillRect(x*d,y*d,s*d,s*d)};
  const seg=(P0,P1,a,dens=1.1)=>{const l=Math.hypot(P1[0]-P0[0],P1[1]-P0[1]),n=Math.max(2,l*dens|0);for(let i=0;i<n;i++){const u=nx();dot(P0[0]+(P1[0]-P0[0])*u+(nx()-.5)*.5,P0[1]+(P1[1]-P0[1])*u+(nx()-.5)*.5,a,1.3)}};
  const ring=(C,rr,a)=>{const n=Math.max(10,rr*5|0);for(let i=0;i<n;i++){const an=nx()*6.2832;dot(C[0]+Math.cos(an)*rr,C[1]+Math.sin(an)*rr,a,1.3)}};
  const link=(P0,P1,w,a)=>{const ux=P1[0]-P0[0],uy=P1[1]-P0[1],l=Math.hypot(ux,uy)||1,nx_=-uy/l*w,ny=ux/l*w;seg([P0[0]+nx_,P0[1]+ny],[P1[0]+nx_,P1[1]+ny],a);seg([P0[0]-nx_,P0[1]-ny],[P1[0]-nx_,P1[1]-ny],a);seg([P0[0]+nx_*.3,P0[1]+ny*.3],[P1[0]+nx_*.3,P1[1]+ny*.3],a*.35,.5)};
  function drawArm(A,T,a){if(a<=0)return;ri=A.side<0?0:2000;g.fillStyle='#15140f';const S=A.s,E=ik(A,T),Bx=A.b[0],By=A.b[1];
    seg([Bx-34*sc,By],[Bx+34*sc,By],a);seg([Bx-26*sc,By-6*sc],[Bx+26*sc,By-6*sc],a*.6);seg([Bx-12*sc,By-6*sc],[Bx-12*sc,S[1]+10*sc],a);seg([Bx+12*sc,By-6*sc],[Bx+12*sc,S[1]+10*sc],a);
    link(S,E,th*sc*.95,a);link(E,T,th*sc*.72,a);ring(S,14*sc,a);ring(E,11*sc,a);ring(T,8*sc,a);
    const ux=T[0]-E[0],uy=T[1]-E[1],l=Math.hypot(ux,uy)||1,fx=ux/l,fy=uy/l,nx2=-fy,ny2=fx;
    for(const s2 of[-1,1])seg([T[0]+nx2*s2*8*sc,T[1]+ny2*s2*8*sc],[T[0]+fx*13*sc+nx2*s2*6*sc,T[1]+fy*13*sc+ny2*s2*6*sc],a);
    g.fillStyle='#e2531c';for(const C of[S,E,T]){g.globalAlpha=a;g.beginPath();g.arc(C[0]*d,C[1]*d,2.6*d*sc+.6,0,6.2832);g.fill()}g.fillStyle='#15140f'}
  (function frame(now){let t=(now-t0)/1000;if(skip&&t<HOLD){t0-=(HOLD-t)*1000;t=HOLD;skip=false}
    const m=ez(cl((t-HOLD)/MOVE)),scl=1+(1/k-1)*m,ox=bx+(x0-bx)*m,oy=by+(y0-by)*m;
    if(t>HOLD+MOVE*.5&&!outSet){outSet=true;H.classList.add('intro-out');cv.style.pointerEvents='none'}
    g.clearRect(0,0,cv.width,cv.height);const fade=t>HOLD+MOVE?Math.max(0,1-(t-HOLD-MOVE)/.25):1;
    /* arms */
    const armA=R(t,0,.25)*(1-R(t,U1+.15,U1+.65));
    for(const A of AR){let T;
      if(t<B1+.05){const i=Math.min(A.J.length-1,Math.max(0,Math.floor((t-B0)/(B1-B0)*A.J.length))),p=A.J[i];T=t<B0?[A.b[0]-A.side*A.L*.35,A.s[1]-A.L*1.1]:[p.x,p.y+3]}
      else{const w=tc.width*(w0+(1-w0)*R(t,U0,U1)),endX=cx+A.side*(w/2+8*sc);T=t<U0?[endX,tcy]:[endX,tcy];if(t>U1)T=[endX+A.side*R(t,U1,U1+.6)*40,tcy+R(t,U1,U1+.6)*30]}
      A.tip[0]+=(T[0]-A.tip[0])*.32;A.tip[1]+=(T[1]-A.tip[1])*.32;drawArm(A,A.tip,armA)}
    /* logo particles: each one leaves the gripper and lands on its spot */
    const sz=(1.7-.8*m);
    for(const p of P){if(t<p.del)continue;const f=cl((t-p.del)/.22),e=1-Math.pow(1-f,3);if(p.sx===undefined){p.sx=p.arm.tip[0];p.sy=p.arm.tip[1]}
      let x=p.sx+(p.px*scl+ox-p.sx)*e,y=p.sy+(p.py*scl+oy-p.sy)*e;if(f>=1&&t<HOLD){x+=Math.sin(t*2+p.px)*.3;y+=Math.cos(t*1.7+p.py)*.3}
      g.globalAlpha=p.al*fade*Math.min(1,f*3);g.fillStyle=p.hot&&m<1?'#e2531c':'#15140f';g.fillRect(x*d,y*d,sz*d,sz*d)}
    /* the line, opened from the centre by the arms */
    const tf=(1-R(t,HOLD-.15,HOLD+.2))*fade;
    if(tf>0){g.fillStyle='#15140f';const w=tc.width*(w0+(1-w0)*R(t,U0,U1)),seed=R(t,B1-.1,U0);
      for(const q of TP){const dx=Math.abs(q.x-cx);if(dx>w/2)continue;const a=t<U0?seed:cl((w/2-dx)/10);g.globalAlpha=q.al*a*tf;g.fillRect(q.x*d,q.y*d,d,d)}}
    if(t>HOLD+MOVE-.1)H.classList.remove('intro');
    if(t<HOLD+MOVE+.25)requestAnimationFrame(frame);else end()})(t0);
};
go();
setTimeout(()=>{if(H.classList.contains('intro')&&!cv)end()},6000);
})();

/* replay intro: clicking the Hardsurance logo anywhere rebuilds it from particles on the home page */
document.addEventListener('click',e=>{const a=e.target.closest('a.logo');if(!a||e.metaKey||e.ctrlKey||e.shiftKey||e.button)return;e.preventDefault();location.href='index.html?intro=1'});

/* what's covered + industries switchers */
(function(){
const sw=(btnSel,panSel,extra)=>{const bs=[...document.querySelectorAll(btnSel)],ps=[...document.querySelectorAll(panSel)];
  bs.forEach((b,i)=>b.addEventListener('click',()=>{bs.forEach((x,j)=>x.setAttribute('aria-pressed',j===i));ps.forEach((p,j)=>p.classList.toggle('on',j===i));extra&&extra(i);window.dispatchEvent(new Event('hs-relayout'))}))};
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
  const fb=F.focus.getBoundingClientRect();F.a={x:fb.left-hb.left+fb.width/2,y:fb.top-hb.top+fb.height/2,w:fb.width,h:fb.height}}
const inside=(F,x,y)=>F.R.some(q=>x>q[0]&&x<q[2]&&y>q[1]&&y<q[3]);
function size(F){const b=F.host.getBoundingClientRect();F.d=Math.min(devicePixelRatio||1,2);F.w=b.width;F.h=b.height;
  F.cv.width=F.w*F.d;F.cv.height=F.h*F.d;F.cv.style.height=F.h+'px';rects(F);
  const n=Math.round((F.w<700?.4:1)*F.opt.n);F.P=[];for(let i=0;i<n;i++)F.P.push(spawn(F,true))}
function spawnS(F,init){const a=F.a,side=r()<.5?-1:1,band=a.h*.9+6;const x=init?(side<0?r()*(a.x-a.w/2):a.x+a.w/2+r()*(F.w-a.x-a.w/2)):(side<0?-6:F.w+6);
  return{x,y:a.y+(r()+r()+r()-1.5)*band,vx:-side*(14+r()*22),vy:0,s:.9+r()*1.3,al:.22+r()*.4,hot:r()<.09,ph:r()*6.28,life:.5,stream:1,y0:0}}
function spawn(F,init){if(F.opt.stream&&r()<F.opt.stream)return spawnS(F,init);const a=F.a,sx=F.opt.sx?F.w*F.opt.sx:Math.max(a.w*.8,F.w*.36),sy=F.opt.sy;let x,y;
  for(let k=0;k<20;k++){x=a.x+(r()*2-1)*sx;y=a.y+(r()+r()+r()-1.5)*sy;if(!inside(F,x,y))break}
  return{x,y,vx:0,vy:0,s:.9+r()*1.2,al:F.opt.al[0]+r()*F.opt.al[1],hot:r()<.07,ph:r()*6.28,life:init?r():0}}
function step(F,t,dt){const g=F.g,d=F.d;rects(F);g.clearRect(0,0,F.cv.width,F.cv.height);
  for(const p of F.P){if(p.stream){const a=F.a,dx=Math.abs(p.x-a.x)-a.w/2,near=Math.max(0,Math.min(1,dx/120));p.x+=p.vx*dt*(.35+.65*near);p.y+=Math.sin(t*1.3+p.ph+p.x*.02)*dt*4;
      if(dx<4||p.x<-10||p.x>F.w+10){Object.assign(p,spawnS(F,false));continue}
      const edge=Math.min(1,p.x/80,(F.w-p.x)/80);g.globalAlpha=Math.max(0,p.al*edge*Math.min(1,dx/40));g.fillStyle=p.hot?'#e2531c':'#15140f';g.fillRect(p.x*d,p.y*d,p.s*d,p.s*d);continue}
    const ang=Math.sin(p.x*.004+t*.13+p.ph)*1.4+Math.cos(p.y*.006-t*.1)*1.2;
    p.vx+=(Math.cos(ang)*9-p.vx)*dt*.8;p.vy+=(Math.sin(ang)*5-p.vy)*dt*.8;p.x+=p.vx*dt;p.y+=p.vy*dt;p.life+=dt/(16+p.ph*2);
    if(p.life>1||p.x<-10||p.x>F.w+10||p.y<-10||p.y>F.h+10)Object.assign(p,spawn(F,false));
    const hid=inside(F,p.x,p.y),fade=Math.min(1,p.life*5,(1-p.life)*5),edge=Math.min(1,p.x/60,(F.w-p.x)/60,p.y/30,(F.h-p.y)/30);
    p.k=(p.k===undefined?1:p.k)+((hid?0:1)-(p.k===undefined?1:p.k))*Math.min(1,dt*4);
    g.globalAlpha=Math.max(0,p.al*fade*edge*p.k);g.fillStyle=p.hot?'#e2531c':'#15140f';g.fillRect(p.x*d,p.y*d,p.s*d,p.s*d)}}
const hero=document.querySelector('.hero');
if(hero){const w=hero.querySelector('.wrap');field(hero,hero.querySelector('.kicker'),[...w.querySelectorAll('.kicker,h1,.lead,.actions')],{n:210,sy:46,sx:.5,al:[.16,.28],stream:.62})}
const qs=document.getElementById('quote');
if(qs&&innerWidth>=700){const w=qs.querySelector('.wrap');field(qs,w,[...w.children],{n:90,sy:240,al:[.14,.26]})}
if(!fields.length)return;
let last=performance.now(),acc=0;
(function loop(now){const dt=Math.min(.05,(now-last)/1000);last=now;acc+=dt;if(acc>1/30&&!document.hidden){fields.forEach(F=>F.vis&&step(F,now/1000,acc));acc=0}requestAnimationFrame(loop)})(last);
let rt;addEventListener('resize',()=>{clearTimeout(rt);rt=setTimeout(()=>fields.forEach(size),150)});
})();
