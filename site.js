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

/* first visit: particles draw the Hardsurance logo, then it settles into the header */
(function(){
const H=document.documentElement;let VB=false;try{const q=new URLSearchParams(location.search);VB=q.get('iv')!=='a';if(q.has('iv')){q.delete('iv');history.replaceState(null,'',location.pathname+(q.toString()?'?'+q:'')+location.hash)}}catch(e){}
if(!H.classList.contains('intro'))return;
const logo=document.querySelector('.top .logo'),svg=logo&&logo.querySelector('svg');
const end=()=>{H.classList.remove('intro','intro-out');cv&&cv.remove()};let cv=null;
if(!logo||!svg){end();return}
const go=async()=>{
  const innerWidth=document.documentElement.clientWidth||window.innerWidth,innerHeight=window.innerHeight;
  try{await document.fonts.ready}catch(e){}
  const lr=logo.getBoundingClientRect(),sr=svg.getBoundingClientRect(),tn=[...logo.childNodes].find(n=>n.nodeType===3&&n.textContent.trim());
  const rg=document.createRange();rg.selectNodeContents(tn);const tr=rg.getBoundingClientRect(),st=getComputedStyle(logo);
  const x0=Math.min(lr.left,sr.left),y0=Math.min(sr.top,tr.top),hw=Math.max(sr.right,tr.right)-x0,hh=Math.max(sr.bottom,tr.bottom)-y0;
  const W=Math.min(innerWidth*(innerWidth<700?.86:.6),760),k=W/hw,Hb=hh*k,bx=(innerWidth-W)/2,fs0=Math.max(12,Math.min(24,W*.034)),by=(innerHeight-(Hb+Math.max(16,fs0*1.2)+fs0*2.2))/2-innerHeight*.04;
  /* draw the logo large, offscreen, and sample it */
  const PAD=24,o=document.createElement('canvas');o.width=Math.ceil(W)+PAD*2;o.height=Math.ceil(Hb)+PAD*2;const c=o.getContext('2d');c.translate(PAD,PAD);
  const s=svg.cloneNode(true);s.setAttribute('width',sr.width*k);s.setAttribute('height',sr.height*k);s.setAttribute('xmlns','http://www.w3.org/2000/svg');
  const img=new Image();img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(s.outerHTML.replace(/currentColor/g,'#15140f'));
  try{await img.decode()}catch(e){end();return}
  c.drawImage(img,(sr.left-x0)*k,(sr.top-y0)*k,sr.width*k,sr.height*k);
  c.fillStyle='#15140f';c.font=`${st.fontWeight} ${parseFloat(st.fontSize)*k}px ${st.fontFamily}`;c.textBaseline='middle';c.fillText(tn.textContent.trim(),(tr.left-x0)*k,(tr.top-y0+tr.height/2)*k);
  const im=c.getImageData(0,0,o.width,o.height).data,pts=[];
  for(let y=0;y<o.height;y+=1)for(let x=0;x<o.width;x+=1)if(im[(y*o.width+x)*4+3]>140)pts.push(x-PAD,y-PAD);
  /* tagline: a tracked, uppercase mono nameplate centred under the wordmark, with hairline rules to its ends */
  const TAG='AI-NATIVE MGA FOR PHYSICAL AI',mono=(getComputedStyle(H).getPropertyValue('--mono')||'monospace').trim(),tc=document.createElement('canvas'),tg=tc.getContext('2d');
  const wmL=bx+(tr.left-x0)*k,wmW=(tr.right-tr.left)*k,narrowT=innerWidth<700,plateW0=Math.round(Math.min(W,innerWidth-24));let plateW=plateW0;
  let plateW2=0,fs=Math.max(12,Math.min(24,W*.034)),sp=narrowT?.06:.14;const textW=f=>{tg.font=`700 ${f}px ${st.fontFamily}`;let w=0;for(const ch of TAG)w+=tg.measureText(ch).width+f*sp;return w-f*sp};
  let tw=textW(fs);const room=plateW0*(narrowT?.96:.8);if(tw>room){fs*=room/tw;tw=textW(fs)}
  plateW=Math.ceil(tw)+6;tc.width=plateW+2;tc.height=Math.ceil(fs*2.2);tg.font=`700 ${fs}px ${st.fontFamily}`;tg.textBaseline='middle';tg.fillStyle='#000';
  const cy0=Math.round(tc.height/2),tl=Math.round((plateW-tw)/2);let cx1=tl;for(const ch of TAG){tg.fillText(ch,cx1,cy0+.5);cx1+=tg.measureText(ch).width+fs*sp}
  const gapR=Math.round(fs*1.1);
  const td0=0,td=tg.getImageData(0,0,tc.width,tc.height).data,tpx=[];for(let y=0;y<tc.height;y++)for(let x=0;x<tc.width;x++){const al=td[(y*tc.width+x)*4+3];if(al>36)tpx.push(x,y,al/255)}
  const tx0=Math.round((innerWidth-plateW)/2),ty0=by+Hb+Math.max(16,fs*1.2);
  const ez=f=>f<.5?4*f*f*f:1-Math.pow(-2*f+2,3)/2;
  const small=innerWidth<700,P=[];let sd=21;const r=()=>(sd=(sd*16807)%2147483647)/2147483647;
  const M=Math.min(pts.length/2,small?2600:5200);
  for(let i=0;i<M;i++){const j2=Math.floor(r()*pts.length/2)*2,a=r()*6.2832,rad=Math.max(innerWidth,innerHeight)*(.35+r()*.5);
    P.push({px:pts[j2],py:pts[j2+1],x:bx+pts[j2],y:by+pts[j2+1],hot:r()>.96,al:.55+r()*.4,jx:(r()-.5)*6,jy:(r()-.5)*6,fx:innerWidth/2+Math.cos(a)*rad,fy:innerHeight/2+Math.sin(a)*rad*.7,del:r()*(VB?.25:.5)})}
  /* tagline particles: every inked pixel, so the words read solid */
  const TX=Math.round(tx0),TY=Math.round(ty0),TP=[];for(let q=0;q<tpx.length;q+=3)TP.push({x:TX+tpx[q],y:TY+tpx[q+1],tx:tpx[q],src:P[Math.floor(r()*P.length)],al:tpx[q+2],jx:(r()-.5)*6,jy:(r()-.5)*6});
  /* A: arms print the logo, tagline rises out of it.  B: logo gathers from particles, arms print the tagline. */
  const JOB=VB?[]:P,W0=VB?.9:.12,W1=VB?2.6:1.55,FLY=.32,HOLD=VB?4.5:4.7,MOVE=.85,ASM=VB?1.0:1.4;
  /* B: the line forms on the left, then one arm pulls it from the front while the other pushes from behind */
  const SH=tc.width*(small?.14:.38),G0=1.5,G1=2.9,clamp=v=>Math.max(0,Math.min(1,v));
  const lineOff=t=>-SH*(1-ez(clamp((t-G0)/(G1-G0))));
  const rowBottom=VB?ty0+tc.height:by+Hb,LB=Math.min(innerHeight-24,rowBottom+(small?110:(VB?150:190)));
  const AR=[{side:-1,b:[Math.max(small?30:70,bx-(small?6:60)),LB]},{side:1,b:[Math.min(innerWidth-(small?30:70),bx+W+(small?6:60)),LB]}];
  const cx=innerWidth/2;
  if(VB){TP.forEach(q=>{q.fx=TX-SH+(r()-.5)*tc.width*1.2;q.fy=TY+tc.height/2+(r()-.5)*(small?160:260);q.del=.7+(q.tx/tc.width)*.4+r()*.1});}
  const ends=[[TX-SH,TY],[TX,TY],[TX+tc.width-SH,TY],[TX+tc.width,TY]];
  if(VB){const lb=Math.min(innerHeight-24,TY+tc.height+(small?120:180));AR[0].b=[TX-SH-(small?20:90),lb];AR[1].b=[TX+tc.width+(small?20:90),lb]}
  AR.forEach(A=>{A.w0=W0;A.w1=W1;A.J=JOB.filter(p=>A.side<0?p.x<cx:p.x>=cx).sort((p,q)=>A.side<0?(p.x-q.x)||(p.y-q.y):(q.x-p.x)||(p.y-q.y));
    A.J.forEach((p,i)=>{p.arm=A;p.del=W0+(W1-W0)*i/A.J.length});
    A.s=VB?[A.b[0],TY-(small?6:14)]:[A.b[0],A.b[1]-(small?46:78)];A.fit=()=>{let far=0;(VB?(A.side<0?ends.slice(0,2):ends.slice(2)).map(e=>({x:e[0]+(A.side<0?-8:8),y:e[1]-(small?40:62)})):A.J).forEach(p=>{far=Math.max(far,Math.hypot(p.x-A.s[0],p.y-A.s[1]))});A.L=far/(VB?1.45:1.72)};A.fit();
    if(VB){const grab=A.side<0?-(small?3:5):tc.width+(small?3:5);A.hold=t=>t>G0-.08&&t<G1+.02;A.goal=t=>{if(t<G0-.45||t>G1+.15)return[A.b[0]-A.side*A.L*.22,A.b[1]-A.L*1.3];const lift=t<G0-.1?(G0-.1-t)*90:t>G1?(t-G1)*160:0;return[TX+grab+lineOff(t),TY+tc.height/2+thick*.35-lift]}}
    A.tip=[A.b[0]-A.side*A.L*.3,A.b[1]-A.L*1.1];
    const n=small?900:1800;A.pts=[];for(let i=0;i<n;i++){const k=r();A.pts.push({k,u:r(),w:r()*2-1,a:r()*6.2832,e:r()<.72,al:.6+r()*.35})}});
  if(!VB)TP.forEach(q=>{q.del=1.95+(q.tx/tc.width)*.45+r()*.12});
  const ik=(A,T)=>{const B=A.s,dx=T[0]-B[0],dy=T[1]-B[1],dd=Math.min(Math.hypot(dx,dy),2*A.L-1),an=Math.atan2(dy,dx),of=Math.acos(dd/(2*A.L));
    const e1=[B[0]+Math.cos(an-of)*A.L,B[1]+Math.sin(an-of)*A.L],e2=[B[0]+Math.cos(an+of)*A.L,B[1]+Math.sin(an+of)*A.L];if(VB)return e1[1]>e2[1]?e1:e2;return e1[1]<e2[1]?e1:e2};
  cv=document.createElement('canvas');cv.setAttribute('aria-hidden','true');cv.style.cssText='position:fixed;inset:0;width:100%;height:100%;z-index:100;pointer-events:auto;cursor:pointer';
  const d=Math.min(devicePixelRatio,2);cv.width=innerWidth*d;cv.height=innerHeight*d;document.body.appendChild(cv);const g=cv.getContext('2d');
  const eo=f=>1-Math.pow(1-f,3);let t0=performance.now(),skip=false,outSet=false;
  const stop=()=>{skip=true};cv.addEventListener('click',stop);addEventListener('keydown',stop,{once:true});addEventListener('wheel',stop,{once:true,passive:true});addEventListener('touchstart',stop,{once:true,passive:true});
  const thick=small?10:19;
  /* keep every part of both arms on screen: sweep the motion, push a base inward by any overflow */
  {const th0=small?10:19,MG=small?6:18;for(let it=0;it<4;it++)AR.forEach(A=>{let mn=1e9,mx=-1e9;const ex=x=>{mn=Math.min(mn,x);mx=Math.max(mx,x)};ex(A.b[0]-th0*2.6);ex(A.b[0]+th0*2.6);
    for(let tt=0;tt<6;tt+=.04){const T=A.goal?A.goal(tt):[A.b[0],A.b[1]-A.L*1.2],Wr=[T[0],T[1]-th0*1.95],E=ik(A,Wr);ex(E[0]-th0*1.3);ex(E[0]+th0*1.3);ex(T[0]-th0*1.7);ex(T[0]+th0*1.7)}
    let dx=0;if(mn<MG)dx=MG-mn;else if(mx>innerWidth-MG)dx=innerWidth-MG-mx;if(Math.abs(dx)>.5){A.b[0]+=dx;A.s[0]+=dx;A.fit();A.tip=[A.b[0]-A.side*A.L*.3,A.b[1]-A.L*1.1]}})}
  {const cx2=innerWidth/2,dd=Math.min(cx2-AR[0].b[0],AR[1].b[0]-cx2);AR.forEach(A=>{const nx2=cx2+A.side*dd,dx=nx2-A.b[0];if(Math.abs(dx)>.5){A.b[0]+=dx;A.s[0]+=dx;A.fit();A.tip=[A.b[0]-A.side*A.L*.3,A.b[1]-A.L*1.1]}});if(AR[0].b[1]!==AR[1].b[1]){const yb=Math.max(AR[0].b[1],AR[1].b[1]);AR.forEach(A=>{A.b[1]=yb})}}
  /* industrial arm in side profile, drawn as stippled linework: bolted base, turret, motor housings, ribbed links, cable, parallel gripper */
  const RN=new Float32Array(4096);for(let i=0;i<RN.length;i++)RN[i]=r();
  function drawArm(A,t,alpha){if(alpha<=0)return;
    const i=Math.min(A.J.length-1,Math.max(0,Math.floor((t-A.w0)/(A.w1-A.w0)*A.J.length))),p=A.J[i]||{x:0,y:0},
      goal=A.goal?A.goal(t):t<A.w0?[A.b[0]-A.side*A.L*.55,A.b[1]-A.L*1.05]:t>A.w1+.05?[A.b[0]-A.side*A.L*.45,A.b[1]-A.L*1.1]:[p.x,p.y-thick*.5];
    A.tip[0]+=(goal[0]-A.tip[0])*.3;A.tip[1]+=(goal[1]-A.tip[1])*.3;
    const th=thick,tool=th*1.95,T=A.tip,Wr=[T[0],T[1]-tool],E=ik(A,Wr),B=A.b,S=A.s,hold=A.hold?A.hold(t):false;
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
    /* base: floor plate with anchor bolts, turntable, column with shading lines and a band */
    const by0=B[1],bt=B[1]-th*.42;poly([[B[0]-th*2.6,by0],[B[0]+th*2.6,by0],[B[0]+th*2.35,bt],[B[0]-th*2.35,bt]]);
    for(const x of[-2.05,-1.3,1.3,2.05])circ([B[0]+x*th,B[1]-th*.2],th*.1,.95,2);
    const tb=bt-th*.32;poly([[B[0]-th*1.65,bt],[B[0]+th*1.65,bt],[B[0]+th*1.45,tb],[B[0]-th*1.45,tb]],.85);line([B[0]-th*1.5,bt-th*.16],[B[0]+th*1.5,bt-th*.16],.4);
    const tt=S[1]+th*.55,cw=th*1.05;poly([[B[0]-cw,tb],[B[0]+cw,tb],[B[0]+cw,tt],[B[0]-cw,tt]]);
    line([B[0]-cw*.55,tb],[B[0]-cw*.55,tt],.32);line([B[0]+cw*.62,tb],[B[0]+cw*.62,tt],.5);
    for(const f of[.18,.21])line([B[0]-cw,tb+(tt-tb)*f],[B[0]+cw,tb+(tt-tb)*f],.6);
    /* service cable up the column */
    line([B[0]+cw+th*.22,tb],[B[0]+cw+th*.22,tt+th*.4],.55);for(let f=.15;f<.95;f+=.2){const y=tb+(tt-tb)*f;line([B[0]+cw,y],[B[0]+cw+th*.34,y],.7)}
    /* gas-spring counterbalance from the column to the upper arm */
    {const ua=U(S,E),pa=[B[0]-A.side*cw*.2,tt+th*1.25],pb=[S[0]+ua[0]*ua[2]*.34-ua[1]*th*1.15*(-A.side),S[1]+ua[1]*ua[2]*.34+ua[0]*th*1.15*(-A.side)];
      const v=U(pa,pb),mid=[pa[0]+v[0]*v[2]*.56,pa[1]+v[1]*v[2]*.56];capsule(pa,mid,th*.22,th*.22);line(mid,pb,.9);line(at(mid,v,0,[0,th*.08]),at(pb,v,0,[0,th*.08]),.5);circ(pa,th*.16,.9);circ(pb,th*.14,.9)}
    /* J1/J2 shoulder: twin-ring housing with a motor pack behind */
    const ua=U(S,E);motor(S,[-ua[0],-ua[1]],th*1.2,th*1.25);
    capsule(S,E,th*1.02,th*.74);
    circ(S,th*1.28);circ(S,th*1.02,.6);circ(S,th*.62,.8);bolts(S,th*.82,8);
    /* cable along the upper arm with clips */
    {const o=[-ua[1]*th*1.3*A.side,ua[0]*th*1.3*A.side];let prev=null;for(let k=0;k<=24;k++){const f=k/24,sag=Math.sin(Math.PI*f)*th*.28,P=[S[0]+(E[0]-S[0])*f+o[0],S[1]+(E[1]-S[1])*f+o[1]+sag];if(prev)line(prev,P,.55,1.2);prev=P;
      if(k%6===3)line(P,[P[0]-o[0]*.45,P[1]-o[1]*.45],.75)}}
    /* J3 elbow with its own motor and the forearm, J4 roll band near the elbow */
    const uf=U(E,Wr);motor(E,[-uf[0],-uf[1]],th*.85,th*.9);
    capsule(E,Wr,th*.7,th*.46);
    for(const s of[th*1.25,th*1.45])line(at(E,uf,0,[s,-th*.68]),at(E,uf,0,[s,th*.68]),.7);
    circ(E,th*.95);circ(E,th*.62,.65);bolts(E,th*.78,6);
    /* J5 knuckle and J6 flange */
    circ(Wr,th*.56);circ(Wr,th*.32,.7);bolts(Wr,th*.44,4);
    /* tool: flange, gripper body with pneumatic cylinder, sensor, serrated fingers */
    const fy=Wr[1]+th*.48;poly([[Wr[0]-th*.78,fy],[Wr[0]+th*.78,fy],[Wr[0]+th*.78,fy+th*.18],[Wr[0]-th*.78,fy+th*.18]]);
    const gy=fy+th*.18,gh=th*.5;poly([[Wr[0]-th*.62,gy],[Wr[0]+th*.62,gy],[Wr[0]+th*.62,gy+gh],[Wr[0]-th*.62,gy+gh]]);
    line([Wr[0]-th*.45,gy+gh*.5],[Wr[0]+th*.45,gy+gh*.5],.5);fill([Wr[0]+th*.3,gy+gh*.5],th*.07,.9,4);
    poly([[Wr[0]-A.side*th*.62,gy+th*.06],[Wr[0]-A.side*th*.98,gy+th*.06],[Wr[0]-A.side*th*.98,gy+th*.34],[Wr[0]-A.side*th*.62,gy+th*.34]],.85);
    const gap=hold?th*.16:th*.36,fy0=gy+gh,fl=tool-(fy0-Wr[1]);
    line([Wr[0]-th*.55,fy0],[Wr[0]+th*.55,fy0],.8);
    for(const s2 of[-1,1]){const fx=Wr[0]+s2*gap;poly([[fx-th*.1,fy0],[fx+th*.1,fy0],[fx+th*.1,fy0+fl],[fx-th*.1,fy0+fl]],.95);
      for(let z=1;z<4;z++)line([fx-s2*th*.1,fy0+fl*(.55+z*.1)],[fx-s2*th*.18,fy0+fl*(.55+z*.1)],.85)}
    /* joint centres */
    g.fillStyle='#e2531c';for(const C of [S,E,Wr])fill(C,th*.13,1,10);
    if(!A.goal&&t>A.w0&&t<A.w1+.05)for(let n=0;n<8;n++){const a2=n*.785+t*10;dot(T[0]+Math.cos(a2)*2.5,T[1]+th*.15+Math.sin(a2)*2.5,.9)}
    g.fillStyle='#15140f'}
  const fromArm=p=>{if(p.sx===undefined){p.sx=p.arm.tip[0]+p.jx*.4;p.sy=p.arm.tip[1]+thick*.2+p.jy*.4}};
  (function frame(now){let t=(now-t0)/1000;if(skip&&t<HOLD){t0-=(HOLD-t)*1000;t=HOLD;skip=false}
    const m=ez(Math.min(1,Math.max(0,(t-HOLD)/MOVE))),sc=1+(1/k-1)*m,ox=bx+(x0-bx)*m,oy=by+(y0-by)*m;
    if(t>HOLD&&!outSet){outSet=true;H.classList.add('intro-out');cv.style.pointerEvents='none'}
    g.clearRect(0,0,cv.width,cv.height);const fade=t>HOLD+MOVE?Math.max(0,1-(t-HOLD-MOVE)/.25):1,sz=(1.7-0.8*m)*d;
    const armA=VB?clamp((t-.1)/.35)*(1-clamp((t-(G1+.35))/.45)):Math.min(1,Math.max(0,(t-(W0-.35))/.3))*(1-Math.min(1,Math.max(0,(t-(W1+.3))/.45)));g.fillStyle='#15140f';AR.forEach(A=>drawArm(A,t,armA));
    /* logo */
    for(const p of P){let x,y,f;
      if(!VB){if(t<p.del)continue;f=Math.min(1,(t-p.del)/FLY);const e=eo(f);fromArm(p);x=p.sx+(p.px*sc+ox-p.sx)*e;y=p.sy+(p.py*sc+oy-p.sy)*e}
      else{f=Math.min(1,Math.max(0,(t-p.del)/ASM));const e=ez(f);x=p.fx+(p.px*sc+ox-p.fx)*e;y=p.fy+(p.py*sc+oy-p.fy)*e}
      if(f>=1&&t<HOLD){x+=Math.sin(t*2+p.px)*.35;y+=Math.cos(t*1.7+p.py)*.35}
      g.globalAlpha=p.al*fade*Math.min(1,f*2.5);g.fillStyle=p.hot&&m<1?'#e2531c':'#15140f';g.fillRect(x*d,y*d,sz,sz)}
    /* tagline */
    g.fillStyle='#15140f';const tfade=(1-Math.min(1,Math.max(0,(t-HOLD)/.35)))*fade,tz=d;
    if(tfade>0)for(const q of TP){if(t<q.del)continue;let x,y;
      if(VB){const f=clamp((t-q.del)/.7),e=eo(f),lag=(1-q.tx/tc.width)*.09,off=lineOff(t-lag),moving=t>G0&&t<G1+.1;
        const tx=q.x+off,ty=q.y;x=f>=1?tx:q.fx+(tx-q.fx)*e;y=f>=1?ty:q.fy+(ty-q.fy)*e;
        if(moving){const s=Math.sin(Math.PI*clamp((t-G0)/(G1-G0)));y+=Math.sin(q.tx*.05+t*9)*s*1.2}
        g.globalAlpha=q.al*tfade*Math.min(1,f*2.5)}
      else{const f=Math.min(1,(t-q.del)/.5),e=eo(f),sx=bx+q.src.px,sy=by+q.src.py;x=f>=1?q.x:sx+(q.x-sx)*e;y=f>=1?q.y:sy+(q.y-sy)*e-Math.sin(Math.PI*f)*14;g.globalAlpha=q.al*tfade*Math.min(1,f*2.5)}
      g.fillRect(x*d,y*d,tz,tz)}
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
