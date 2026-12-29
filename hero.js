import * as THREE from 'three';
const canvas=document.getElementById('scene');
if(canvas){
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches,narrow=innerWidth<760;
const N=narrow?10000:17000;
let renderer=null;try{renderer=new THREE.WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:'high-performance'})}catch(e){}
if(renderer){
let seed=11;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
const gauss=()=>{let u=0,v=0;while(!u)u=rnd();while(!v)v=rnd();return Math.sqrt(-2*Math.log(u))*Math.cos(6.2832*v)};
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const unit=a=>{const l=Math.hypot(...a);return a.map(v=>v/l)};
const S=Math.sin,C=Math.cos,P=Math.max,PI=Math.PI;
const sm=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t)};

/* ---- point generators (bone-local) ---- */
const G={
 tap(a,b,r0,r1=r0){const ax=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],d=unit(ax),u=unit(Math.abs(d[1])<.9?cross([0,1,0],d):cross([1,0,0],d)),w=cross(d,u);
  return()=>{const t=rnd(),th=rnd()*6.2832,rr=(r0+(r1-r0)*t)*(1+gauss()*.03),c=Math.cos(th)*rr,s=Math.sin(th)*rr;return[a[0]+ax[0]*t+u[0]*c+w[0]*s,a[1]+ax[1]*t+u[1]*c+w[1]*s,a[2]+ax[2]*t+u[2]*c+w[2]*s]}},
 sph(c,r){return G.ell(c,r,r,r)},
 ell(c,rx,ry,rz,f){return()=>{for(let k=0;k<40;k++){const z=rnd()*2-1,th=rnd()*6.2832,s=Math.sqrt(1-z*z),j=1+gauss()*.02,p=[s*Math.cos(th),z,s*Math.sin(th)];if(!f||f(p))return[c[0]+p[0]*rx*j,c[1]+p[1]*ry*j,c[2]+p[2]*rz*j]}return c}},
 box(c,s){const A=[s[1]*s[2],s[1]*s[2],s[0]*s[2],s[0]*s[2],s[0]*s[1],s[0]*s[1]],T=A.reduce((x,y)=>x+y);
  return()=>{let r=rnd()*T,f=0;while(f<5&&r>A[f]){r-=A[f];f++}const p=[(rnd()-.5)*s[0],(rnd()-.5)*s[1],(rnd()-.5)*s[2]],ax=f>>1;p[ax]=(f&1?.5:-.5)*s[ax];return[c[0]+p[0],c[1]+p[1],c[2]+p[2]]}},
 cyl(c,r,h){return()=>{const th=rnd()*6.2832;if(rnd()<.7)return[c[0]+Math.cos(th)*r,c[1]+rnd()*h,c[2]+Math.sin(th)*r];const rr=r*Math.sqrt(rnd());return[c[0]+Math.cos(th)*rr,c[1]+(rnd()<.5?0:h),c[2]+Math.sin(th)*rr]}},
 ring(c,r,t,ax='xz'){return()=>{const th=rnd()*6.2832,rr=r+gauss()*t,a=Math.cos(th)*rr,b=Math.sin(th)*rr,n=gauss()*t*.6;return ax==='xz'?[c[0]+a,c[1]+n,c[2]+b]:[c[0]+a,c[1]+b,c[2]+n]}},
 disc(c,r){return()=>{const th=rnd()*6.2832,rr=r*Math.sqrt(rnd());return[c[0]+Math.cos(th)*rr,c[1],c[2]+Math.sin(th)*rr]}},
 rect(c,sx,sz){return()=>[c[0]+(rnd()-.5)*sx,c[1],c[2]+(rnd()-.5)*sz]},
 line(a,b,j=.005){return()=>{const t=rnd();return[a[0]+(b[0]-a[0])*t+gauss()*j,a[1]+(b[1]-a[1])*t+gauss()*j,a[2]+(b[2]-a[2])*t+gauss()*j]}},
 poly(pl,y,j=.004){const L=[0];for(let i=1;i<pl.length;i++)L.push(L[i-1]+Math.hypot(pl[i][0]-pl[i-1][0],pl[i][1]-pl[i-1][1]));
  return()=>{const d=rnd()*L[L.length-1];let i=1;while(L[i]<d)i++;const t=(d-L[i-1])/(L[i]-L[i-1]||1);return[pl[i-1][0]+(pl[i][0]-pl[i-1][0])*t+gauss()*j,y,pl[i-1][1]+(pl[i][1]-pl[i-1][1])*t+gauss()*j]}},
 dust(c,s){return()=>[c[0]+gauss()*s[0],c[1]+gauss()*s[1],c[2]+gauss()*s[2]]}};

const I=new THREE.Matrix4(),_m=new THREE.Matrix4(),_e=new THREE.Euler(),_v=new THREE.Vector3();
function J(p,x,y,z,rx=0,ry=0,rz=0){const m=p.clone().multiply(_m.makeTranslation(x,y,z));if(rx||ry||rz)m.multiply(_m.makeRotationFromEuler(_e.set(rx,ry,rz,'YXZ')));return m}
const wp=(m,x=0,y=0,z=0)=>_v.set(x,y,z).applyMatrix4(m).clone();
const ap=(e,x,y,z)=>[e[0]*x+e[4]*y+e[8]*z+e[12],e[1]*x+e[5]*y+e[9]*z+e[13],e[2]*x+e[6]*y+e[10]*z+e[14]];
const ground=[[0,G.ring([0,-1.6,0],1.45,.012),2.4],[0,G.ring([0,-1.6,0],1.85,.02),.7],[0,G.dust([0,-1.6,0],[.75,.01,.38]),2.6],[0,G.dust([0,-1.5,0],[1.3,.12,.7]),.25]];

function build(parts,bones,withGround=true){if(withGround)parts=parts.concat(ground);const W=parts.reduce((a,p)=>a+p[2],0),procs=[];
  const bone=new Uint8Array(N),pid=new Uint8Array(N),loc=new Float32Array(N*3);let i=0;
  parts.forEach((p,k)=>{const n=k===parts.length-1?N-i:Math.round(p[2]/W*N);let id=0;if(p[0]==='p'){procs.push(p[1]);id=procs.length-1}
    for(let j=0;j<n&&i<N;j++,i++){if(p[0]==='p'){bone[i]=255;pid[i]=id;loc[i*3]=rnd();loc[i*3+1]=rnd();loc[i*3+2]=rnd()}else{const q=p[1]();bone[i]=p[0];loc[i*3]=q[0];loc[i*3+1]=q[1];loc[i*3+2]=q[2]}}});
  for(let a=N-1;a>0;a--){const b=Math.floor(rnd()*(a+1));let t=bone[a];bone[a]=bone[b];bone[b]=t;t=pid[a];pid[a]=pid[b];pid[b]=t;for(let k=0;k<3;k++){t=loc[a*3+k];loc[a*3+k]=loc[b*3+k];loc[b*3+k]=t}}
  return{bone,pid,loc,bones,procs}}
function skin(R,t,out){const st=R.bones(t),M=st.map(m=>m.elements),b=R.bone,l=R.loc;
  for(let i=0;i<N;i++){const o=i*3,x=l[o],y=l[o+1],z=l[o+2];
    if(b[i]===255){const q=R.procs[R.pid[i]](t,x,y,z,M,st);out[o]=q[0];out[o+1]=q[1];out[o+2]=q[2];continue}
    const e=M[b[i]];out[o]=e[0]*x+e[4]*y+e[8]*z+e[12];out[o+1]=e[1]*x+e[5]*y+e[9]*z+e[13];out[o+2]=e[2]*x+e[6]*y+e[10]*z+e[14]}}

/* ---- industrial arm with analytic IK ---- */
function armParts(k,s){return[[k,G.cyl([0,0,0],.5*s,.22*s),8*s],[k,G.ring([0,0,0],.62*s,.01),2*s],
 [k+1,G.cyl([0,0,0],.3*s,.5*s),7*s],[k+2,G.sph([0,0,0],.26*s),6*s],[k+2,G.tap([0,0,0],[0,1*s,0],.17*s,.14*s),11*s],[k+2,G.ring([0,.5*s,0],.19*s,.005,'xz'),1.5*s],
 [k+3,G.sph([0,0,0],.2*s),4*s],[k+3,G.tap([0,0,0],[0,.9*s,0],.13*s,.1*s),8*s],
 [k+4,G.sph([0,0,0],.11*s),2*s],[k+4,G.tap([0,0,0],[0,.2*s,0],.09*s,.08*s),2*s],[k+4,G.box([0,.22*s,0],[.24*s,.05*s,.13*s]),1.4*s],
 [k+5,G.tap([0,0,0],[0,.24*s,0],.03*s,.025*s),.9*s],[k+6,G.tap([0,0,0],[0,.24*s,0],.03*s,.025*s),.9*s]]}
function ikArm(mount,target,s,grip){const L1=1*s,L2=.9*s,sh=wp(mount,0,.72*s,0),tw=target.clone().add(new THREE.Vector3(0,.44*s,0));
  const dx=tw.x-sh.x,dz=tw.z-sh.z,dy=tw.y-sh.y,d=Math.hypot(dx,dz),psi=Math.atan2(-dz,dx),D=Math.min(Math.hypot(d,dy),L1+L2-.001);
  const b=PI-Math.acos(Math.min(1,Math.max(-1,(L1*L1+L2*L2-D*D)/(2*L1*L2)))),phi=Math.atan2(d,dy)-Math.atan2(L2*S(b),L1+L2*C(b));
  const tur=J(mount,0,.22*s,0,0,psi,0),up=J(tur,0,.5*s,0,0,0,-phi),fo=J(up,0,L1,0,0,0,-b),wr=J(fo,0,L2,0,0,0,-(PI-phi-b));
  const g=grip?.06:.32;return[mount,tur,up,fo,wr,J(wr,.06*s,.24*s,0,0,0,g),J(wr,-.06*s,.24*s,0,0,0,-g)]}

/* 1 — pick-and-place arm */
const SRC=new THREE.Vector3(1.15,-.98,.45),DST=new THREE.Vector3(-1.15,-.98,.45);
function pickPath(u,a,b){const up=new THREE.Vector3(0,.55,0),K=[[0,a.clone().add(up)],[.12,a.clone().add(up)],[.26,a],[.33,a],[.46,a.clone().add(up)],[.68,b.clone().add(up)],[.8,b],[.86,b],[1,b.clone().add(up)]];
  let i=1;while(i<K.length-1&&u>K[i][0])i++;const f=sm(K[i-1][0],K[i][0],u);return K[i-1][1].clone().lerp(K[i][1],f)}
const armBot=build([...armParts(1,1),[8,G.box([0,0,0],[.28,.28,.28]),4],
 [0,G.cyl([1.15,-1.6,.45],.26,.42),3],[0,G.cyl([-1.15,-1.6,.45],.26,.42),3]],
 t=>{const P2=10,c=Math.floor(t/P2*2)%2,u=(t%(P2/2))/(P2/2),a=c?DST:SRC,b=c?SRC:DST,tgt=pickPath(u,a,b),grip=u>.29&&u<.83;
  const B=ikArm(J(I,0,-1.6,0),tgt,1,grip),box=grip?J(B[4],0,.5,0):J(I,...(u<=.29?a:b).toArray().map((v,i)=>i===1?v-.06:v));return[I,...B,box]});

/* 2 — two-arm washing station */
const PLATE=[0,-.55,-.1];
const washBot=build([...armParts(1,.82),...armParts(8,.82),
 [15,G.disc([0,0,0],.4),6],[15,G.ring([0,0,0],.4,.006),3],[15,G.ring([0,.02,0],.28,.005),1.5],[16,G.box([0,0,0],[.2,.09,.14]),2.4],
 [0,G.box([0,-1.3,-.1],[1.5,.6,1.05]),9],[0,G.ring([0,-1.0,-.1],.62,.008),1.5],
 [0,G.cyl([-1.05,-1.6,-.05],.22,.5),3],[0,G.cyl([1.05,-1.6,-.05],.22,.5),3],
 [0,G.tap([0,-1.0,-.62],[0,0,-.62],.05),1.5],[0,G.tap([0,0,-.62],[0,.02,-.3],.045),.8],
 ['p',(t,a,b,c)=>{const u=(t*1.7+a)%1;return[(b-.5)*.035,-.04-u*.5,-.28+(c-.5)*.035+u*.16]},4],
 ['p',(t,a,b,c)=>{const u=(t*1.1+a)%1,th=c*6.2832+t*.3,sp=.25+b*.55,x=C(th)*sp*u,z=S(th)*sp*u;return[PLATE[0]+x,PLATE[1]+.02+u*.55*(1-u)*1.8-u*u*.55,PLATE[2]+z]},3]],
 t=>{const plate=J(I,...PLATE,.1+S(t*.7)*.06,t*.5,S(t*.9)*.05),rim=wp(plate,-.4,0,0),cpt=wp(plate,C(t*3.2)*.17,.05,S(t*3.2)*.17);
  const L=ikArm(J(I,-1.05,-1.1,-.05),rim,.82,true),R=ikArm(J(I,1.05,-1.1,-.05),cpt,.82,true);return[I,...L,...R,plate,J(R[4],0,.34,0)]});

/* 3 — autonomous mobile robot */
const W4=[[.55,.6],[.55,-.6],[-.55,.6],[-.55,-.6]];
const amrBot=build([
 [1,G.box([0,.58,0],[1.6,.42,1.1]),22],[1,G.box([0,.86,0],[1.4,.05,.95]),6],[1,G.box([-.2,1.06,0],[.75,.34,.62]),7],
 [1,G.cyl([.45,.84,0],.05,.55),1.5],[1,G.box([.81,.6,0],[.04,.12,.75]),1.6],
 ...W4.flatMap((_,k)=>[[2+k,G.ring([0,0,0],.24,.01,'xy'),2.2],[2+k,G.line([0,-.22,0],[0,.22,0]),.5],[2+k,G.line([-.22,0,0],[.22,0,0]),.5]]),
 [6,G.cyl([0,-.06,0],.13,.12),2],[6,G.line([0,0,0],[1.9,0,0],.004),2.2],[7,G.ring([0,0,0],1,.012),4]],
 t=>{const px=S(t*.45)*1.25,pz=S(t*.9)*.45,dx=C(t*.45)*.56,dz=C(t*.9)*.4,root=J(I,px,-1.6,pz,0,Math.atan2(-dz,dx),0);
  const r=.4+((t*.6)%1)*1.8;return[I,root,...W4.map(([x,z])=>J(root,x,.24,z,0,0,-t*4)),J(root,.45,1.45,0,0,t*5,0),J(root,0,.01,0).multiply(_m.makeScale(r,1,r))]});

/* humanoid upper body (shared) — head, torso, arms with hands */
function hand(k){return[[k,G.box([0,-.06,0],[.035,.1,.085]),.7],...[-.03,-.01,.01,.03].map(z=>[k,G.tap([0,-.11,z],[0,-.2,z*1.1],.012,.009),.14]),[k,G.tap([0,-.05,.045],[0,-.12,.075],.013,.01),.12]]}
function upper(tor,head,sL,eL,hL,sR,eR,hR){return[
 [tor,G.ell([0,.56,0],.3,.28,.2),15],[tor,G.ell([0,.2,0],.2,.19,.15),6],[tor,G.box([0,.52,-.2],[.36,.42,.08]),3],[tor,G.tap([0,.78,0],[0,.97,0],.075,.065),2],[tor,G.ell([0,.56,.02],.31,.06,.205,p=>Math.abs(p[1])<.3),2],
 [head,G.ell([0,.19,0],.155,.19,.17),7],[head,G.ell([0,.2,.012],.16,.13,.175,p=>p[2]>.35),4],
 [sL,G.sph([0,0,0],.115),2.4],[sL,G.tap([0,0,0],[0,-.5,0],.092,.075),4.5],[eL,G.sph([0,0,0],.075),.7],[eL,G.tap([0,0,0],[0,-.46,0],.075,.058),3.4],...hand(hL),
 [sR,G.sph([0,0,0],.115),2.4],[sR,G.tap([0,0,0],[0,-.5,0],.092,.075),4.5],[eR,G.sph([0,0,0],.075),.7],[eR,G.tap([0,0,0],[0,-.46,0],.075,.058),3.4],...hand(hR)]}

/* 4 — bipedal humanoid, walking */
const humBot=build([[2,G.ell([0,0,0],.21,.14,.15),5],...upper(3,4,5,6,7,8,9,10),
 [11,G.tap([0,0,0],[0,-.74,0],.135,.095),7],[12,G.ell([0,0,.03],.08,.09,.075),1],[12,G.tap([0,0,0],[0,-.7,0],.095,.065),5],[13,G.ell([0,-.04,.07],.065,.045,.15),1.4],
 [14,G.tap([0,0,0],[0,-.74,0],.135,.095),7],[15,G.ell([0,0,.03],.08,.09,.075),1],[15,G.tap([0,0,0],[0,-.7,0],.095,.065),5],[16,G.ell([0,-.04,.07],.065,.045,.15),1.4]],
 t=>{const w=t*2.1,root=J(I,0,-1.6,0,0,.75+S(t*.22)*.35,0),pel=J(root,0,1.54+Math.abs(S(w))*.025,0,0,0,S(w)*.035),tor=J(pel,0,.1,0,.05,-S(w)*.1,-S(w)*.025),head=J(tor,0,.96,0,-.04,S(t*.6)*.35,0);
  const sL=J(tor,-.36,.72,0,S(w)*.32,0,.07),eL=J(sL,0,-.5,0,-.22-P(0,S(w))*.25),hL=J(eL,0,-.46,0),sR=J(tor,.36,.72,0,-S(w)*.32,0,-.07),eR=J(sR,0,-.5,0,-.22-P(0,-S(w))*.25),hR=J(eR,0,-.46,0);
  const leg=(x,ph)=>{const hp=-S(w+ph)*.36,kn=.08+Math.pow(P(0,C(w+ph)),1.4)*.8,H=J(pel,x,-.05,0,hp),K=J(H,0,-.74,0,kn),F=J(K,0,-.7,0,-(hp+kn));return[H,K,F]};
  return[I,root,pel,tor,head,sL,eL,hL,sR,eR,hR,...leg(-.12,0),...leg(.12,PI)]});

/* 5 — wheeled humanoid on a lift column, moving a tote */
const wheelBot=build([[1,G.cyl([0,0,0],.55,.3),10],[1,G.ring([0,.3,0],.55,.006),2],[1,G.ring([.56,.14,0],.14,.008,'xy'),1],[1,G.ring([-.56,.14,0],.14,.008,'xy'),1],
 [2,G.tap([0,-.1,0],[0,.6,0],.13,.1),4],[2,G.ell([0,.66,0],.2,.11,.14),4],...upper(3,4,5,6,7,8,9,10),[11,G.box([0,0,0],[.62,.26,.4]),6],[11,G.rect([0,.13,0],.6,.38),1.5]],
 t=>{const root=J(I,0,-1.6,0,0,.55+S(t*.2)*.25,0),lift=J(root,0,.38+(1-C(t*.9))*.08,0),sw=S(t*.45),tor=J(lift,0,.72,0,.12+.1*Math.abs(sw),sw*.95,0),head=J(tor,0,.96,0,.12,-sw*.4,0);
  const sL=J(tor,-.36,.72,0,-.95,0,.12),eL=J(sL,0,-.5,0,-.65),hL=J(eL,0,-.46,0,0,0,-.2),sR=J(tor,.36,.72,0,-.95,0,-.12),eR=J(sR,0,-.5,0,-.65),hR=J(eR,0,-.46,0,0,0,.2);
  return[I,root,lift,tor,head,sL,eL,hL,sR,eR,hR,J(tor,0,.36,.66)]});

/* 6 — quadruped */
const LEGS=[[.58,.26,0],[.58,-.26,PI],[-.58,.26,PI],[-.58,-.26,0]];
const quadBot=build([
 [2,G.box([0,0,0],[1.5,.36,.52]),22],[2,G.box([0,.2,0],[1,.04,.4]),3],[3,G.box([.1,0,0],[.34,.24,.3]),4],[3,G.box([.28,0,0],[.02,.12,.24]),1],
 ...LEGS.flatMap((_,k)=>[[4+k*2,G.sph([0,0,0],.1),1.2],[4+k*2,G.tap([0,0,0],[0,-.5,0],.08,.065),3.5],[5+k*2,G.tap([0,0,0],[0,-.5,0],.055,.04),2.4],[5+k*2,G.sph([0,-.52,0],.06),.6]])],
 t=>{const w=t*3.4,root=J(I,0,-1.6+S(w*2)*.025,0,0,.5+S(t*.25)*.6,0),body=J(root,0,1.0,0,0,0,S(w)*.03),head=J(body,.82,.14,0,0,S(t*.8)*.35,S(t*.5)*.1);
  const out=[I,root,body,head];LEGS.forEach(([x,z,ph])=>{const h=J(body,x,-.1,z,0,0,.45+S(w+ph)*.3);out.push(h,J(h,0,-.5,0,0,0,-.9-P(0,C(w+ph))*.45))});return out});

/* 7 — quadcopter */
const RT=[[.9,.9,1],[-.9,.9,-1],[.9,-.9,-1],[-.9,-.9,1]];
const droneBot=build([
 [1,G.box([0,0,0],[.7,.2,.7]),8],[1,G.sph([0,.1,0],.28),3],[1,G.sph([0,-.18,.22],.1),1],
 ...RT.flatMap(([x,z])=>[[1,G.tap([0,0,0],[x,.05,z],.045),2.5],[1,G.cyl([x,-.03,z],.09,.12),1],[1,G.tap([x*.28,-.1,z*.28],[x*.36,-.55,z*.36],.025),.6]]),
 ...RT.flatMap((_,k)=>[[2+k,G.tap([-.42,0,0],[.42,0,0],.03),1.5],[2+k,G.ring([0,0,0],.42,.02),1.2],[2+k,G.disc([0,0,0],.42),.6]])],
 t=>{const root=J(I,0,-.15+S(t*1.3)*.18,0,S(t*.7)*.12,t*.35,S(t*.9)*.12);return[I,root,...RT.map(([x,z,d])=>J(root,x,.14,z,0,t*22*d,0))]});

const robots=[armBot,washBot,amrBot,humBot,wheelBot,quadBot,droneBot];
renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.setClearColor(0x000000,0);
const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(30,1,.1,100);
const geo=new THREE.BufferGeometry(),bufA=new Float32Array(N*3),bufB=new Float32Array(N*3);
geo.setAttribute('position',new THREE.BufferAttribute(new Float32Array(N*3),3));
const attA=new THREE.BufferAttribute(bufA,3).setUsage(THREE.DynamicDrawUsage),attB=new THREE.BufferAttribute(bufB,3).setUsage(THREE.DynamicDrawUsage);
geo.setAttribute('aA',attA);geo.setAttribute('aB',attB);
const rr=new Float32Array(N*4);for(let i=0;i<N*4;i++)rr[i]=rnd();geo.setAttribute('aR',new THREE.BufferAttribute(rr,4));
/* transition: every particle leaves its place, disperses outward on its own heading, swirls, and settles into the next robot */
const mat=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.NormalBlending,
 uniforms:{uM:{value:0},uT:{value:0},uPx:{value:renderer.getPixelRatio()}},
 vertexShader:`attribute vec3 aA,aB;attribute vec4 aR;uniform float uM,uT,uPx;varying float vA;varying float vHot;
 void main(){
  float f=clamp((uM-aR.x*.28)/.72,0.,1.);float e=f*f*f*(f*(f*6.-15.)+10.);
  vec3 base=mix(aA,aB,e);
  vec3 out1=normalize(vec3(aR.y-.5,(aR.z-.5)*.8+.15,aR.w-.5)+normalize(aA-vec3(0.,-.3,0.)+1e-3)*.6);
  float b=sin(3.14159*f);
  float amp=(.9+aR.w*1.4)*b;
  float sw=b*(aR.y-.5)*2.2;float cs=cos(sw),sn=sin(sw);
  vec3 p=base+out1*amp;p.xz=mat2(cs,-sn,sn,cs)*p.xz;
  p+=vec3(sin(uT*.7+aR.y*6.28),sin(uT*.6+aR.z*6.28),sin(uT*.8+aR.w*6.28))*(.004+b*.06);
  vec4 mv=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mv;
  gl_PointSize=(1.05+aR.w*1.35)*uPx*(7./-mv.z)*(1.-b*.25);
  vA=(.42+.5*aR.z)*(1.-b*.4);vHot=step(.965,aR.x);}`,
 fragmentShader:`varying float vA;varying float vHot;void main(){float d=length(gl_PointCoord-.5);if(d>.5)discard;
  vec3 ink=vec3(.082,.078,.059),hot=vec3(.886,.325,.11);gl_FragColor=vec4(mix(ink,hot,vHot),vA*smoothstep(.5,.28,d));}`});
const pts=new THREE.Points(geo,mat);pts.frustumCulled=false;const group=new THREE.Group();group.add(pts);scene.add(group);
function size(){const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;renderer.setSize(w,h,false);camera.aspect=w/h;
  const tan=Math.tan(15*Math.PI/180),z=Math.max(3.05/(2*tan),(camera.aspect<1?4.9:4.1)/(2*tan*camera.aspect)),visH=2*tan*z,cy=-1.6+visH*.46;
  camera.position.set(0,cy+.35,z);camera.lookAt(0,cy,0);camera.updateProjectionMatrix()}
new ResizeObserver(size).observe(canvas);size();

/* sentence drives the robot */
const sR=document.getElementById('sRobot'),sS=document.getElementById('sSite'),sP=document.getElementById('sPeople'),plaque=document.getElementById('plaque');
const PL=[['HS-01','Six-axis arm, pick and place'],['HS-02','Two-arm cell, washing and handling'],['HS-03','Autonomous mobile robot, tote transport'],['HS-04','Bipedal humanoid, general tasks'],['HS-05','Wheeled humanoid, tote handling'],['HS-06','Quadruped, site inspection'],['HS-07','Quadcopter, aerial inspection']];
function fit(sel){const m=document.createElement('span');m.style.cssText='position:absolute;visibility:hidden;white-space:pre;font:inherit;font-weight:600;font-stretch:104%';m.textContent=sel.options[sel.selectedIndex].text;sel.parentNode.append(m);sel.style.width=(m.offsetWidth+26)+'px';m.remove()}
function label(i){plaque.style.opacity=0;setTimeout(()=>{plaque.innerHTML=`<b>${PL[i][0]}</b> · ${PL[i][1]}`;plaque.style.opacity=1},180)}
let touched=false;
sR.addEventListener('change',()=>{touched=true;fit(sR);label(+sR.value);go(+sR.value)});
[sS,sP].forEach(s=>s.addEventListener('change',()=>{touched=true;fit(s)}));
document.getElementById('sUnits').addEventListener('input',()=>{touched=true});
document.fonts.ready.then(()=>{fit(sR);fit(sS);fit(sP)});fit(sR);fit(sS);fit(sP);label(0);

const HOLD=6.5,MORPH=2.3;let ri=0,rn=0,tm=0,morphing=false,T=0,last=performance.now(),running=false,mx=0,rot=0;
function go(i){if(i===ri&&!morphing)return;if(morphing){bufA.set(bufB);ri=rn}rn=i;morphing=true;tm=0;
  if(reduced){skin(robots[rn],T,bufA);attA.needsUpdate=true;ri=rn;morphing=false;draw()}}
addEventListener('pointermove',e=>{mx=e.clientX/innerWidth-.5},{passive:true});
function draw(){group.rotation.y=.55+rot;renderer.render(scene,camera)}
function frame(now){if(!running)return;const dt=Math.min(.05,(now-last)/1000);last=now;T+=dt;tm+=dt;
  if(!morphing&&!touched&&tm>HOLD){const n=(ri+1)%robots.length;sR.value=n;fit(sR);label(n);go(n)}
  skin(robots[ri],T,bufA);attA.needsUpdate=true;
  if(morphing){skin(robots[rn],T,bufB);attB.needsUpdate=true;const x=Math.min(1,tm/MORPH);mat.uniforms.uM.value=x;
    if(x>=1){bufA.set(bufB);ri=rn;morphing=false;tm=0;mat.uniforms.uM.value=0}}
  mat.uniforms.uT.value=T;rot+=(mx*.35+Math.sin(T*.18)*.22-rot)*.03;draw();requestAnimationFrame(frame)}
function setRun(v){if(reduced){draw();return}if(v&&!running){running=true;last=performance.now();requestAnimationFrame(frame)}else if(!v)running=false}
let vis=true;new IntersectionObserver(es=>{vis=es[0].isIntersecting;setRun(vis&&!document.hidden)}).observe(canvas);
document.addEventListener('visibilitychange',()=>setRun(vis&&!document.hidden));
skin(robots[0],0,bufA);attA.needsUpdate=true;draw();setRun(true);
window.__hs={robot:i=>{ri=i;rn=i;morphing=false;tm=0;mat.uniforms.uM.value=0;skin(robots[i],T,bufA);attA.needsUpdate=true;draw()},time:v=>{T=v},m:(a,b,x)=>{running=false;ri=a;rn=b;skin(robots[a],T,bufA);skin(robots[b],T,bufB);attA.needsUpdate=attB.needsUpdate=true;mat.uniforms.uM.value=x;draw()}};
}}
