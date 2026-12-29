import * as THREE from 'three';
function makeSet(N,withPcb){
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



/* ---------- additional machines ---------- */
const ease=x=>x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2;
/* keyframe helper: list of [u, value]; holds between equal values */
function kf(K,u){let i=1;while(i<K.length-1&&u>K[i][0])i++;const a=K[i-1],b=K[i],f=ease(Math.min(1,Math.max(0,(u-a[0])/((b[0]-a[0])||1))));
  return Array.isArray(a[1])?a[1].map((v,j)=>v+(b[1][j]-v)*f):a[1]+(b[1]-a[1])*f}

/* 8 — autonomous counterbalance forklift carrying a loaded pallet */
const fkW=[[.18,.46,.23],[.18,-.46,.23],[-.66,.42,.17],[-.66,-.42,.17]];
const tire=(k,r)=>[[k,G.ring([0,0,.05],r,.006,'xy'),.7],[k,G.ring([0,0,-.05],r,.006,'xy'),.7],[k,G.ring([0,0,.05],r*.55,.004,'xy'),.25],[k,G.ring([0,0,-.05],r*.55,.004,'xy'),.25]];
const fkLines=(segs,w)=>segs.map(([a,b])=>[1,G.line(a,b,.004),w]);
const forkBot=build([
 [1,G.box([-.24,.34,0],[1.02,.34,.8]),9],[1,G.box([-.84,.46,0],[.24,.6,.84]),5.5],[1,G.box([-.84,.78,0],[.2,.06,.7]),.8],
 [1,G.box([-.5,.6,0],[.42,.14,.56]),2],[1,G.box([-.68,.8,0],[.06,.3,.4]),1],[1,G.box([.2,.56,0],[.2,.1,.7]),1.2],
 [1,G.line([-.12,.56,0],[-.24,.88,0],.006),.4],[1,G.ring([-.24,.9,0],.11,.005),.6],
 ...fkLines([[[-.66,.5,.36],[-.66,1.58,.36]],[[-.66,.5,-.36],[-.66,1.58,-.36]],[[.12,.5,.36],[.12,1.58,.36]],[[.12,.5,-.36],[.12,1.58,-.36]],
   [[-.66,1.58,.36],[.12,1.58,.36]],[[-.66,1.58,-.36],[.12,1.58,-.36]],[[-.66,1.58,.36],[-.66,1.58,-.36]],[[.12,1.58,.36],[.12,1.58,-.36]],
   [[-.47,1.58,.36],[-.47,1.58,-.36]],[[-.27,1.58,.36],[-.27,1.58,-.36]],[[-.07,1.58,.36],[-.07,1.58,-.36]]],1),
 [1,G.box([.42,1.05,.3],[.07,1.94,.09]),3],[1,G.box([.42,1.05,-.3],[.07,1.94,.09]),3],
 [1,G.box([.42,.22,0],[.05,.06,.6]),.6],[1,G.box([.42,1.2,0],[.05,.05,.6]),.5],[1,G.box([.42,2.0,0],[.05,.06,.64]),.6],
 [1,G.line([.22,.5,.3],[.4,.95,.3],.004),.3],[1,G.line([.22,.5,-.3],[.4,.95,-.3],.004),.3],[1,G.cyl([.42,.2,0],.03,1.5),.6],
 [1,G.box([-.97,.4,0],[.03,.1,.5]),.4],[1,G.cyl([-.27,1.6,0],.07,.09),.6],
 ...tire(2,.23),...tire(3,.23),...tire(4,.17),...tire(5,.17),
 [6,G.box([.02,.12,0],[.04,.2,.78]),1.6],
 ...[-.36,-.18,0,.18,.36].map(z=>[6,G.line([.02,.2,z],[.02,.82,z],.003),.35]),[6,G.line([.02,.82,-.38],[.02,.82,.38],.003),.4],[6,G.line([.02,.52,-.38],[.02,.52,.38],.003),.3],
 [6,G.box([.03,.24,.2],[.04,.48,.1]),.6],[6,G.box([.03,.24,-.2],[.04,.48,.1]),.6],
 [6,G.box([.5,.0,.2],[.94,.03,.1]),1.3],[6,G.box([.5,.0,-.2],[.94,.03,.1]),1.3],
 [6,G.box([.52,.075,0],[.88,.025,.84]),2.4],[6,G.box([.52,-.045,0],[.88,.02,.84]),1],...[-.38,0,.38].map(z=>[6,G.box([.52,.015,z],[.88,.1,.08]),.7]),
 [6,G.box([.31,.27,.21],[.4,.36,.38]),2],[6,G.box([.31,.27,-.21],[.4,.36,.38]),2],[6,G.box([.73,.27,.21],[.4,.36,.38]),2],[6,G.box([.73,.27,-.21],[.4,.36,.38]),2],
 [6,G.box([.42,.6,.1],[.56,.3,.5]),1.8],[6,G.box([.8,.6,-.18],[.3,.3,.36]),1.2]],
 t=>{const u=(t%10)/10,px=kf([[0,-.95],[.22,.05],[.62,.05],[.86,-.95],[1,-.95]],u),lift=kf([[0,.12],[.26,.12],[.42,.95],[.56,.95],[.7,.12],[1,.12]],u);
  const root=J(I,px,-1.6,0,0,0,0);return[I,root,...fkW.map(([x,z,r])=>J(root,x,r,z,0,0,-px/r)),J(root,.5,lift,0)]});

/* 9 — tugger AMR towing two carts on a loop */
const tugParts=k=>[[k,G.box([0,.27,0],[.72,.3,.52]),7],[k,G.box([-.18,.5,0],[.26,.2,.36]),2],[k,G.cyl([-.18,.6,0],.08,.07),.8],[k,G.box([.37,.22,0],[.03,.1,.4]),.6],[k,G.line([-.36,.2,0],[-.56,.2,0],.004),.4]];
const cartParts=k=>[[k,G.box([0,.28,0],[.66,.04,.5]),3],[k,G.box([0,.78,0],[.66,.04,.5]),2.4],...[[.3,.22],[.3,-.22],[-.3,.22],[-.3,-.22]].map(([x,z])=>[k,G.tap([x,.12,z],[x,.8,z],.015),.6]),
 [k,G.box([-.12,.43,0],[.3,.26,.36]),2],[k,G.box([.17,.42,0],[.24,.24,.3]),1.6],[k,G.box([0,.92,0],[.44,.24,.34]),1.8],[k,G.line([-.33,.2,0],[-.5,.2,0],.004),.3],
 [k,G.ring([.24,.07,.2],.06,.005,'xy'),.2],[k,G.ring([-.24,.07,.2],.06,.005,'xy'),.2],[k,G.ring([.24,.07,-.2],.06,.005,'xy'),.2],[k,G.ring([-.24,.07,-.2],.06,.005,'xy'),.2]];
const tugBot=build([...tugParts(1),...cartParts(2),...cartParts(3),[0,G.ring([0,-1.6,0],1.15,.006),1.2]],
 t=>{const R=1.15,th0=t*.3,out=[I];for(let k=0;k<3;k++){const th=th0-k*.66;out.push(J(I,R*C(th),-1.6,R*S(th),0,-(th+PI/2),0))}return out});

/* 10 — SCARA robot transferring parts from a conveyor to a tray */
const sA=[.95,0],sB=[.1,-1.05],L1s=.85,L2s=.75;
function scaraIK(x,z){const d=Math.min(Math.hypot(x,z),L1s+L2s-.001),a2=Math.acos((d*d-L1s*L1s-L2s*L2s)/(2*L1s*L2s)),a1=Math.atan2(-z,x)-Math.atan2(L2s*S(a2),L1s+L2s*C(a2));return[a1,a2]}
const scaraBot=build([
 [1,G.cyl([0,0,0],.32,.95),10],[1,G.cyl([0,0,0],.45,.06),2.5],
 [2,G.cyl([0,-.08,0],.2,.2),2],[2,G.box([L1s/2,0,0],[L1s+.1,.16,.3]),7],
 [3,G.cyl([0,-.07,0],.15,.16),1.5],[3,G.box([L2s/2,0,0],[L2s+.08,.13,.24]),5],[3,G.cyl([L2s,-.05,0],.1,.18),1.2],
 [4,G.tap([0,.3,0],[0,-.25,0],.035),2],[4,G.cyl([0,-.33,0],.07,.08),.8],
 [0,G.box([sA[0],-1.32,0],[.48,.06,2.9]),6],...[-1.2,0,1.2].map(z=>[0,G.box([sA[0],-1.47,z],[.44,.25,.04]),.5]),
 [0,G.box([sB[0],-1.42,sB[1]],[.6,.06,.5]),2],[0,G.line([sB[0]-.3,-1.39,sB[1]-.25],[sB[0]+.3,-1.39,sB[1]-.25]),.3],
 ...[0,1,2].map(k=>[5+k,G.box([0,0,0],[.2,.14,.2]),1.2])],
 t=>{const u=(t%4.2)/4.2,tgt=kf([[0,sA],[.18,sA],[.5,sB],[.62,sB],[.95,sA],[1,sA]],u),q=kf([[0,-.28],[.1,-.28],[.18,0],[.5,0],[.56,-.22],[.62,0],[.95,0],[1,-.28]],u);
  const[a1,a2]=scaraIK(tgt[0],tgt[1]),base=J(I,0,-1.6,0),l1=J(base,0,1.02,0,0,a1,0),l2=J(l1,L1s,.07,0,0,a2,0),quill=J(l2,L2s,q,0);
  const items=[0,1,2].map(k=>{const zz=(((t*.32+k/3)%1)*2.8-1.4);return J(I,sA[0],-1.21,zz)});return[I,base,l1,l2,quill,...items]});

/* 11 — delta picker over a conveyor */
let dP=[0,0,0];const dB=[0,1,2].map(k=>[C(k*2.094)*.48,.72,S(k*2.094)*.48]);
const dLine=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];
function dElbow(k){const b=dB[k],o=[C(k*2.094),0,S(k*2.094)];return[b[0]+o[0]*.42,b[1]-.3,b[2]+o[2]*.42]}
const deltaBot=build([
 [0,G.ring([0,.82,0],.62,.008),2.5],[0,G.disc([0,.82,0],.6),2],
 ...[[.95,.7],[-.95,.7],[.95,-.7],[-.95,-.7]].map(([x,z])=>[0,G.tap([x,-1.6,z],[x,.82,z],.03),1.2]),[0,G.line([-.95,.82,.7],[.95,.82,.7]),.5],[0,G.line([-.95,.82,-.7],[.95,.82,-.7]),.5],
 [0,G.box([0,-1.22,0],[2.9,.06,.56]),6],...[-1.2,0,1.2].map(x=>[0,G.box([x,-1.42,0],[.04,.34,.5]),.5]),
 ['p',(t,a,b,c)=>{const k=Math.floor(a*3),bb=dB[k],e=dElbow(k);return dLine(bb,e,b).map((v,i)=>v+(c-.5)*.02*(i!==1))},2.4],
 ['p',(t,a,b,c)=>{const k=Math.floor(a*3),e=dElbow(k),ang=k*2.094,tip=[dP[0]+C(ang)*.12,dP[1],dP[2]+S(ang)*.12],side=c<.5?-.04:.04,off=[-S(ang)*side,0,C(ang)*side];
   const p=dLine(e,tip,b);return[p[0]+off[0],p[1],p[2]+off[2]]},3.4],
 [1,G.ring([0,0,0],.14,.006),1],[1,G.disc([0,0,0],.12),.8],[1,G.tap([0,0,0],[0,-.12,0],.03),.4],
 ...[0,1,2,3].map(k=>[2+k,G.box([0,0,0],[.16,.1,.16]),.9])],
 t=>{const u=(t%2.4)/2.4,xz=kf([[0,[-.45,0]],[.12,[-.45,0]],[.45,[.5,.05]],[.58,[.5,.05]],[.9,[-.45,0]],[1,[-.45,0]]],u),y=kf([[0,-.95],[.12,-.95],[.2,-.55],[.38,-.55],[.45,-.95],[.58,-.95],[.66,-.55],[.84,-.55],[.9,-.95],[1,-.95]],u);
  dP=[xz[0],y,xz[1]];const plat=J(I,dP[0],dP[1],dP[2]);
  const items=[0,1,2,3].map(k=>J(I,((t*.25+k/4)%1)*2.8-1.4,-1.14,.12*(k%2?1:-1)));return[I,plat,...items]});

/* 12 — mobile manipulator moving totes between its deck and a shelf, alternating direction */
const mmShelf=[.75,-.4,0],mmDeck=[-.8,-.86,0];
const mmBot=build([
 [1,G.box([0,.33,0],[1.2,.46,.8]),11],[1,G.box([0,.58,0],[1.1,.04,.72]),3],[1,G.cyl([.5,.58,.25],.07,.08),.6],
 ...W4.map(([x,z])=>[1,G.ring([x*.82,.15,z*.62],.14,.008,'xy'),.7]),
 ...armParts(2,.7),[9,G.box([0,0,0],[.2,.2,.2]),1.6],
 [0,G.tap([1.0,-1.6,.5],[1.0,.25,.5],.03),1],[0,G.tap([1.0,-1.6,-.5],[1.0,.25,-.5],.03),1],
 ...[-1.1,-.58,-.06].map(y=>[0,G.box([.87,y,0],[.42,.04,1.05]),1.6]),[0,G.box([.86,-1.0,.3],[.2,.2,.2]),.7],[0,G.box([.86,.04,-.25],[.2,.2,.2]),.7]],
 t=>{const c=Math.floor(t/7)%2,u=(t%7)/7,root=J(I,-.35,-1.6,0,0,0,0),V=a=>new THREE.Vector3(...a),up=new THREE.Vector3(0,.3,0);
  const A=V(c?mmShelf:mmDeck),B=V(c?mmDeck:mmShelf),mid=A.clone().lerp(B,.5).add(new THREE.Vector3(0,.45,0));
  const tg=V(kf([[0,A.clone().add(up).toArray()],[.12,A.toArray()],[.2,A.toArray()],[.32,A.clone().add(up).toArray()],[.55,mid.toArray()],[.7,B.clone().add(up).toArray()],[.8,B.toArray()],[.86,B.toArray()],[1,B.clone().add(up).toArray()]],u));
  const grip=u>.18&&u<.84,B2=ikArm(J(root,.15,.6,0),tg,.7,grip),rest=u<=.18?A:B,box=grip?J(B2[4],0,.37,0):J(I,rest.x,rest.y-.06,rest.z);return[I,root,...B2,box]});

/* ================= v3: more realistic machines ================= */
/* superellipsoid surface: rounded-box shells for machined covers */
G.sel=(c,r,e=.4,f)=>()=>{for(let k=0;k<30;k++){let x=gauss(),y=gauss(),z=gauss();const l=Math.hypot(x,y,z)||1;x/=l;y/=l;z/=l;
  if(f&&!f([x,y,z]))continue;const q=v=>Math.sign(v)*Math.pow(Math.abs(v),e);return[c[0]+q(x)*r[0],c[1]+q(y)*r[1],c[2]+q(z)*r[2]]}return c};
/* open-top box (totes, trays, bins) */
G.obox=(c,s)=>{const A=[s[1]*s[2],s[1]*s[2],s[0]*s[2],s[0]*s[1],s[0]*s[1]],T=A.reduce((a,b)=>a+b);
  return()=>{let r=rnd()*T,f=0;while(f<4&&r>A[f]){r-=A[f];f++}const p=[(rnd()-.5)*s[0],(rnd()-.5)*s[1],(rnd()-.5)*s[2]];
    if(f<2)p[0]=(f?.5:-.5)*s[0];else if(f===2)p[1]=-.5*s[1];else p[2]=(f===4?.5:-.5)*s[2];return[c[0]+p[0],c[1]+p[1],c[2]+p[2]]}};
/* rectangle outline in a plane: 'xz','xy','yz' */
G.frame=(c,a,b,pl='xz')=>()=>{const per=2*(a+b);let d=rnd()*per,u,v;if(d<a){u=d-a/2;v=-b/2}else if((d-=a)<b){u=a/2;v=d-b/2}else if((d-=b)<a){u=a/2-d;v=b/2}else{d-=a;u=-a/2;v=b/2-d}
  u+=gauss()*.003;v+=gauss()*.003;return pl==='xz'?[c[0]+u,c[1],c[2]+v]:pl==='xy'?[c[0]+u,c[1]+v,c[2]]:[c[0],c[1]+u,c[2]+v]};
/* filled thin panel */
G.panel=(c,a,b,pl='xz')=>()=>{const u=(rnd()-.5)*a,v=(rnd()-.5)*b;return pl==='xz'?[c[0]+u,c[1],c[2]+v]:pl==='xy'?[c[0]+u,c[1]+v,c[2]]:[c[0],c[1]+u,c[2]+v]};
/* wheel in the xy plane (axle along z): tyre, rim, hub, spokes */
const wheel=(k,c,r,w,n=5)=>[[k,G.ring([c[0],c[1],c[2]+w/2],r,.006,'xy'),.9*r*4],[k,G.ring([c[0],c[1],c[2]-w/2],r,.006,'xy'),.9*r*4],
  [k,G.ring([c[0],c[1],c[2]+w/2],r*.62,.004,'xy'),.4*r*4],[k,G.cyl([c[0],c[1],c[2]],r*.18,0),.1],
  ...Array.from({length:n},(_,i)=>{const a=i/n*6.2832;return[k,G.line([c[0]+Math.cos(a)*r*.18,c[1]+Math.sin(a)*r*.18,c[2]+w/2],[c[0]+Math.cos(a)*r*.6,c[1]+Math.sin(a)*r*.6,c[2]+w/2],.003),.12*r*4]})];
/* rounded rectangle polyline in xz, for skirts and LED strips */
const rrect=(w,d,r,n=6)=>{const p=[],cs=[[w/2-r,d/2-r,0],[-w/2+r,d/2-r,1],[-w/2+r,-d/2+r,2],[w/2-r,-d/2+r,3]];
  cs.forEach(([x,z,q])=>{for(let i=0;i<=n;i++){const a=q*PI/2+i/n*PI/2;p.push([x+Math.cos(a)*r,z+Math.sin(a)*r])}});p.push(p[0]);return p};
/* box edges only: reads as a crisp wireframe instead of a dark solid */
G.edges=(c,sz)=>{const E=[];for(const ax of[0,1,2])for(const a of[-.5,.5])for(const b of[-.5,.5]){const p=[0,0,0],q=[0,0,0],o=[0,1,2].filter(i=>i!==ax);p[ax]=-.5;q[ax]=.5;p[o[0]]=q[o[0]]=a;p[o[1]]=q[o[1]]=b;E.push([p,q,sz[ax]])}
  const T=E.reduce((x,e)=>x+e[2],0);return()=>{let r=rnd()*T,i=0;while(i<11&&r>E[i][2]){r-=E[i][2];i++}const[p,q]=E[i],u=rnd();return[0,1,2].map(k=>c[k]+(p[k]+(q[k]-p[k])*u)*sz[k]+gauss()*.003)}};
/* box with edges emphasised and faces lightly filled */
const crate=(k,c,sz,w)=>[[k,G.edges(c,sz),w*.55],[k,G.box(c,sz),w*.45]];
/* time helpers for synced pick-and-place */
const cyc=(t,T)=>[Math.floor(t/T),(t%T)/T];
const scale0=m=>m.multiply(_m.makeScale(.001,.001,.001));

/* ---------- autonomous counterbalance forklift: no seat, roof lidar, safety light and floor scan ---------- */
const FW=[[.2,.47,.25],[.2,-.47,.25],[-.68,.43,.18],[-.68,-.43,.18]];
let fkSt={x:0};
const forkBot2=build([
 /* body: chassis, rounded counterweight, closed cab housing (no driver) */
 [1,G.edges([-.25,.34,0],[1.24,.38,.82]),2.4],[1,G.panel([-.25,.53,0],1.2,.8),.5],[1,G.edges([-.9,.52,0],[.2,.62,.8]),1.2],[1,G.frame([-1.0,.52,0],.6,.78,'yz'),.5],
 ...[.38,.52,.66].map(y=>[1,G.line([-1.02,y,-.32],[-1.02,y,.32]),.3]),
 [1,G.edges([-.42,.84,0],[.62,.62,.74]),1.4],[1,G.frame([-.11,.86,0],.42,.56,'yz'),.6],[1,G.frame([-.42,.86,.372],.5,.42,'xy'),.5],[1,G.frame([-.42,.86,-.372],.5,.42,'xy'),.5],
 /* overhead guard with slats */
 ...[[-.72,.38],[-.72,-.38],[.1,.38],[.1,-.38]].map(([x,z])=>[1,G.tap([x,.55,z],[x,1.6,z],.022),.9]),
 [1,G.frame([-.31,1.6,0],.84,.78),1.2],...[-.58,-.44,-.3,-.16,-.02].map(x=>[1,G.line([x,1.6,-.38],[x,1.6,.38],.003),.3]),
 /* autonomy kit: roof lidar, mast-top lidar, warning beacon, front 3D camera */
 [1,G.cyl([-.3,1.61,0],.085,.1),.9],[1,G.ring([-.3,1.66,0],.09,.004),.35],[1,G.ring([-.3,1.71,0],.07,.004),.3],
 [1,G.cyl([-.66,1.61,.3],.035,.08),.3],[1,G.sph([-.66,1.72,.3],.035),.3],
 [1,G.box([.36,.62,0],[.05,.08,.22]),.5],[1,G.sph([.39,.62,.06],.018),.08],[1,G.sph([.39,.62,-.06],.018),.08],
 [1,G.cyl([.47,2.04,0],.05,.06),.35],
 /* fenders and wheels */
 ...FW.map(([x,z,r])=>[1,G.sel([x,.48+r*.2,z*.98],[r*1.1,.022,.08],.5),.45]),
 ...FW.flatMap(([x,z,r],k)=>wheel(2+k,[0,0,0],r,.15).map(p=>[p[0],p[1],p[2]*.6])),
 /* mast: outer channels, inner channels, lift cylinder, chains, tilt rams */
 [1,G.edges([.47,1.05,.31],[.08,1.98,.07]),1.6],[1,G.edges([.47,1.05,-.31],[.08,1.98,.07]),1.6],
 [1,G.edges([.47,.16,0],[.06,.06,.62]),.35],[1,G.edges([.47,1.0,0],[.05,.05,.62]),.3],[1,G.edges([.47,2.02,0],[.06,.06,.66]),.35],
 [1,G.line([.2,.48,.3],[.43,.9,.3],.006),.3],[1,G.line([.2,.48,-.3],[.43,.9,-.3],.006),.3],
 [7,G.edges([.52,1.0,.24],[.05,1.9,.05]),1],[7,G.edges([.52,1.0,-.24],[.05,1.9,.05]),1],[7,G.edges([.52,1.94,0],[.05,.05,.52]),.3],
 [1,G.tap([.5,.12,0],[.5,1.3,0],.035),.5],[7,G.tap([.5,1.2,0],[.5,1.85,0],.02),.3],
 [7,G.line([.56,.2,.12],[.56,1.9,.12],.003),.25],[7,G.line([.56,.2,-.12],[.56,1.9,-.12],.003),.25],
 /* carriage, backrest, forks */
 [6,G.edges([.03,.14,0],[.04,.22,.8]),.7],...[-.36,-.18,0,.18,.36].map(z=>[6,G.line([.03,.24,z],[.03,.88,z],.003),.22]),
 [6,G.line([.03,.88,-.4],[.03,.88,.4],.003),.3],[6,G.line([.03,.56,-.4],[.03,.56,.4],.003),.22],
 ...[.2,-.2].flatMap(z=>[[6,G.edges([.05,.26,z],[.04,.5,.1]),.4],[6,G.edges([.53,.0,z],[.94,.035,.1]),.8]]),
 /* pallet: top deck boards, blocks, bottom boards */
 ...[-.36,-.18,0,.18,.36].map(z=>[6,G.edges([.53,.085,z],[.88,.02,.11]),.35]),...[-.38,0,.38].flatMap(x=>[-.38,0,.38].map(z=>[6,G.edges([.53+x,.035,z],[.1,.08,.1]),.12])),
 /* cartons, outlined, with stretch-wrap bands */
 ...[[.31,.21],[.31,-.21],[.74,.21],[.74,-.21]].flatMap(([x,z])=>[[6,G.edges([x,.25,z],[.4,.3,.4]),.6],[6,G.edges([x,.57,z],[.4,.3,.4]),.5]]),
 ...[.2,.36,.52,.66].map(y=>[6,G.frame([.53,y,0],.86,.84),.3]),
 /* safety: blue-spot projection ahead and a lidar fan on the floor */
 ['p',(t,a,b,c)=>{const d=fkSt.dir,x=fkSt.x+d*(1.25+b*.03),an=a*6.2832,r=.09*Math.sqrt(c);return[x+Math.cos(an)*r,-1.597,Math.sin(an)*r]},.5],
 ['p',(t,a,b,c)=>{const d=fkSt.dir,an=(d>0?0:PI)+(-.9+a*1.8)+S(t*4)*.06,r=.25+b*1.0;return[fkSt.x+(d>0?.6:-1.0)+Math.cos(an)*r,-1.596,-Math.sin(an)*r]},.9]],
 t=>{const u=(t%6)/6,px=kf([[0,-.95],[.16,.05],[.66,.05],[.88,-.95],[1,-.95]],u),lift=kf([[0,.12],[.18,.12],[.34,1.0],[.52,1.0],[.66,.12],[1,.12]],u);
  fkSt={x:px,dir:(u>.66&&u<.88)?-1:1};
  const root=J(I,px,-1.6,0,0,0,0);return[I,root,...FW.map(([x,z,r])=>J(root,x,r,z,0,0,-px/r)),J(root,.5,lift,0),J(root,0,P(0,lift-.55)*.8,0)]});

/* ---------- SCARA, synced: each part arrives at the pick point as the gripper lands ---------- */
const SC={T:3.2,v:.65,A:[.95,0],B:[.05,-1.05],L1:.85,L2:.75};
function scIK(x,z){const d=Math.min(Math.hypot(x,z),SC.L1+SC.L2-.001),a2=Math.acos((d*d-SC.L1*SC.L1-SC.L2*SC.L2)/(2*SC.L1*SC.L2)),a1=Math.atan2(-z,x)-Math.atan2(SC.L2*S(a2),SC.L1+SC.L2*C(a2));return[a1,a2]}
let scQ=[0,0];
const scaraBot2=build([
 [1,G.ring([0,.0,0],.36,.004),.5],[1,G.ring([0,.12,0],.36,.004),.5],[1,G.cyl([0,.3,0],.24,.62),2.4],[1,G.ring([0,.3,0],.25,.004),.3],[1,G.ring([0,.92,0],.25,.005),.6],[1,G.box([-.3,.25,0],[.1,.35,.22]),1],
 [2,G.ring([0,.02,0],.19,.004,'xz'),.4],[2,G.ring([0,-.06,0],.19,.004,'xz'),.3],[2,G.sel([SC.L1/2,.02,0],[SC.L1/2+.15,.075,.15],.7),2.4],[2,G.edges([SC.L1/2,.02,0],[SC.L1+.2,.14,.26]),.6],[2,G.line([.15,.1,0],[SC.L1-.1,.1,0],.004),.4],
 [3,G.ring([0,-.05,0],.15,.004,'xz'),.3],[3,G.sel([SC.L2/2,.03,0],[SC.L2/2+.13,.065,.13],.7),2],[3,G.edges([SC.L2/2,.03,0],[SC.L2+.16,.12,.22]),.5],[3,G.ring([SC.L2,.06,0],.1,.004,'xz'),.25],[3,G.ring([SC.L2,-.12,0],.1,.004,'xz'),.25],[3,G.box([SC.L2*.45,.1,0],[.3,.06,.12]),.6],
 [4,G.tap([0,.32,0],[0,-.3,0],.032),.9],...[.25,.15,.05,-.05,-.15].map(y=>[4,G.ring([0,y,0],.036,.003),.12]),
 [4,G.edges([0,-.34,0],[.14,.06,.1]),.4],[4,G.box([.05,-.42,0],[.025,.12,.08]),.35],[4,G.box([-.05,-.42,0],[.025,.12,.08]),.35],
 ['p',(t,a,b,c,M)=>{const p0=ap(M[1],0,.7,-.15),p1=ap(M[3],SC.L2*.3,.18,0),s=a,sag=S(PI*s)*.28;return[p0[0]+(p1[0]-p0[0])*s,p0[1]+(p1[1]-p0[1])*s+sag+(b-.5)*.02,p0[2]+(p1[2]-p0[2])*s]},1.2],
 [0,G.edges([SC.A[0],-1.33,0],[.46,.05,3.0]),1.6],[0,G.panel([SC.A[0],-1.305,0],.44,3.0),1.2],[0,G.line([SC.A[0]-.24,-1.29,-1.5],[SC.A[0]-.24,-1.29,1.5]),.6],[0,G.line([SC.A[0]+.24,-1.29,-1.5],[SC.A[0]+.24,-1.29,1.5]),.6],
 ...[-1.35,-1.05,-.75,-.45,-.15,.15,.45,.75,1.05,1.35].map(z=>[0,G.line([SC.A[0]-.22,-1.31,z],[SC.A[0]+.22,-1.31,z]),.18]),
 ...[-1.3,0,1.3].flatMap(z=>[[0,G.box([SC.A[0]-.2,-1.47,z],[.04,.26,.04]),.3],[0,G.box([SC.A[0]+.2,-1.47,z],[.04,.26,.04]),.3]]),
 [0,G.edges([SC.B[0],-1.3,SC.B[1]],[.62,.22,.5]),.9],[0,G.obox([SC.B[0],-1.3,SC.B[1]],[.62,.22,.5]),.8],[0,G.edges([SC.B[0],-1.5,SC.B[1]],[.66,.2,.54]),.5],
 ...[0,1,2,3].map(k=>[5+k,G.edges([0,0,0],[.18,.12,.18]),.7])],
 t=>{const [n,u]=cyc(t,SC.T),up=[[0,SC.A],[.1,SC.A],[.42,SC.B],[.6,SC.B],[.92,SC.A],[1,SC.A]],tgt=kf(up,u),
   q=kf([[0,-.26],[.08,-.26],[.16,0],[.42,0],[.5,-.2],[.56,-.2],[.62,0],[.9,0],[1,-.26]],u);
  const[a1,a2]=scIK(tgt[0],tgt[1]),base=J(I,0,-1.6,0),l1=J(base,0,1.02,0,0,a1,0),l2=J(l1,SC.L1,.07,0,0,a2,0),quill=J(l2,SC.L2,q,0);
  const Tin=1.35/SC.v,n2=Math.floor((t+Tin)/SC.T),items=[0,1,2,3].map(k=>{const m=Math.floor((n2-k)/4)*4+k,rel=t-m*SC.T;
    if(rel<-Tin)return scale0(J(I,SC.B[0],-1.38,SC.B[1]));
    if(rel<0){const z=rel*SC.v,g=Math.min(1,(rel+Tin)/.3);return J(I,SC.A[0],-1.24,z).multiply(_m.makeScale(g,g,g))}
    if(rel<SC.T*.08)return J(I,SC.A[0],-1.24,0);
    if(rel<SC.T*.53)return J(quill,0,-.44,0);
    const sl=[[-.14,-.12],[.14,-.12],[-.14,.12],[.14,.12]][((m%4)+4)%4],f=Math.min(1,(rel-SC.T*.53)/(SC.T*1.5)),g=1-f*.98;
    return J(I,SC.B[0]+sl[0],-1.3-f*.05,SC.B[1]+sl[1]).multiply(_m.makeScale(g,g,g))});
  return[I,base,l1,l2,quill,...items]});

/* ---------- AMR with roller top, safety lidars and a tote ---------- */
const AW=[[.42,.0,.1],[-.42,.0,.1]];
let amrSt={x:0,z:0,h:0};
/* warehouse context for the AMR: two shelving bays with totes behind the aisle, floor lane markings, a pick station */
const amrRack=()=>{const out=[],RZ=-1.18,RD=.5,RH=1.55,Y0=-1.6;
 for(const cx of[-.95,.65]){const w=1.4;
  out.push([0,G.edges([cx,Y0+RH/2,RZ],[w,RH,RD]),1.1]);
  for(const y of[.05,.55,1.05])out.push([0,G.frame([cx,Y0+y,RZ],w,RD),.35]);
  out.push([0,G.line([cx,Y0,RZ+RD/2],[cx,Y0+RH,RZ+RD/2],.002),.12]);
  for(const [i,y] of[[0,.05],[1,.55],[2,1.05]])for(let k=0;k<3;k++){if((i+k+(cx>0?1:0))%3===2)continue;const tx=cx-w/2+.25+k*.45;out.push([0,G.edges([tx,Y0+y+.13,RZ],[.36,.24,.36]),.28])}}
 for(const z of[.82,-.78])out.push([0,G.line([-1.75,Y0,z],[1.75,Y0,z],.003),.35]);
 for(let i=0;i<10;i++){const x=-1.7+i*.36;out.push([0,G.line([x,Y0,.82],[x+.18,Y0,.82],.004),.05])}
 out.push([0,G.edges([1.85,Y0+.45,.15],[.3,.9,.6]),.5],[0,G.frame([1.85,Y0+.9,.15],.3,.6),.2],[0,G.edges([1.85,Y0+1.05,.15],[.06,.3,.2]),.12]);
 return out};
const amrBot2=build([...amrRack(),
 /* chassis: outlined shell, skirt, top lip, corner bumpers */
 [1,G.edges([0,.27,0],[1.3,.3,.86]),1.5],[1,G.sel([0,.27,0],[.66,.16,.44],.85),.55],[1,G.poly(rrect(1.36,.92,.14),.12),1],[1,G.poly(rrect(1.36,.92,.14),.42),1],
 ...[[.62,.4],[-.62,.4],[.62,-.4],[-.62,-.4]].map(([x,z])=>[1,G.edges([x,.2,z],[.12,.14,.12]),.25]),
 /* side vents and service panels */
 ...[.43,-.43].flatMap(z=>[[1,G.frame([.2,.27,z],.4,.16,'xy'),.25],...[0,1,2,3,4,5].map(i=>[1,G.line([.04+i*.065,.21,z],[.04+i*.065,.33,z],.003),.06]),[1,G.frame([-.32,.27,z],.36,.18,'xy'),.2]]),
 /* front face: safety lidar window, status display with eyes, camera */
 [1,G.frame([.66,.18,0],.06,.6,'yz'),.35],[1,G.frame([.66,.32,0],.12,.36,'yz'),.3],[1,G.sph([.665,.32,.08],.014),.05],[1,G.sph([.665,.32,-.08],.014),.05],
 [1,G.edges([.66,.4,0],[.03,.04,.12]),.08],
 /* corner lidars */
 [1,G.ring([.6,.2,.36],.055,.004),.25],[1,G.ring([.6,.15,.36],.055,.004),.18],[1,G.ring([-.6,.2,-.36],.055,.004),.25],[1,G.ring([-.6,.15,-.36],.055,.004),.18],
 /* rear: charging contacts, e-stop, antenna */
 [1,G.frame([-.66,.15,0],.05,.26,'yz'),.15],[1,G.line([-.665,.15,-.08],[-.665,.15,-.02],.003),.04],[1,G.line([-.665,.15,.02],[-.665,.15,.08],.003),.04],
 [1,G.cyl([.5,.43,-.32],.035,.04),.12],[1,G.ring([.5,.48,-.32],.05,.003),.1],[1,G.line([-.55,.43,.34],[-.55,.66,.34],.003),.08],
 /* top module: roller conveyor with drive drum, side guides and photo-eye */
 [1,G.frame([0,.5,0],1.2,.8),.7],[1,G.frame([0,.46,0],1.2,.8),.3],...Array.from({length:11},(_,i)=>[1,G.line([-.55+i*.11,.52,-.36],[-.55+i*.11,.52,.36],.004),.22]),
 [1,G.tap([-.6,.51,-.36],[-.6,.51,.36],.035),.3],[1,G.edges([0,.58,.41],[1.2,.1,.02]),.25],[1,G.edges([0,.58,-.41],[1.2,.1,.02]),.25],
 [1,G.edges([.6,.6,.38],[.04,.08,.04]),.05],[1,G.edges([.6,.6,-.38],[.04,.08,.04]),.05],
 /* tote with handle slots, lid lines and contents */
 [1,G.edges([-.05,.73,0],[.62,.34,.46]),.9],[1,G.obox([-.05,.73,0],[.62,.34,.46]),.25],[1,G.frame([-.05,.86,.231],.14,.04,'xy'),.08],[1,G.frame([-.05,.86,-.231],.14,.04,'xy'),.08],
 [1,G.frame([-.05,.62,0],.6,.44),.2],[1,G.edges([-.18,.66,0],[.22,.16,.3]),.3],[1,G.edges([.08,.64,.08],[.18,.12,.2]),.25],
 /* castors */
 ...[[.5,.36],[.5,-.36],[-.5,.36],[-.5,-.36]].map(([x,z])=>[1,G.ring([x,.05,z],.05,.004,'xy'),.12]),
 ...wheel(2,[0,0,0],.1,.06,4),...wheel(3,[0,0,0],.1,.06,4),
 ['p',(t,a,b,c)=>{const s=amrSt,an=s.h+(-1.2+a*2.4)+S(t*3)*.05,r=.15+b*1.1,ox=s.x+C(s.h)*.6-S(s.h)*.36,oz=s.z-S(s.h)*.6-C(s.h)*.36;return[ox+C(an)*r,-1.595,oz-S(an)*r]},.9],
 ['p',(t,a,b,c)=>{const s=amrSt,an=s.h+PI+(-1.2+a*2.4),r=.15+b*.9,ox=s.x-C(s.h)*.6+S(s.h)*.36,oz=s.z+S(s.h)*.6+C(s.h)*.36;return[ox+C(an)*r,-1.595,oz-S(an)*r]},.6]],
 t=>{const px=S(t*.42)*1.15,pz=S(t*.84)*.4,dx=C(t*.42)*.48,dz=C(t*.84)*.34,h=Math.atan2(-dz,dx);amrSt={x:px,z:pz,h};
  const root=J(I,px,-1.6,pz,0,h,0);return[I,root,J(root,0,.1,.42,0,0,-t*5),J(root,0,.1,-.42,0,0,-t*5)]});

/* ---------- goods-to-person: robot slides under a fabric-bin pod, lifts it, brings it to a pick station, turns it, returns ---------- */
let podSt={x:0,lift:0};
const PODX=-.95,STX=.55;
const binFace=(k,y0,rows,cols,face)=>{const out=[],W=.86,H=1.6/rows;for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){const cx=-W/2+(c+.5)*W/cols,cy=y0+(r+.5)*H;
  out.push([k,face==='x'?G.frame([.44,cy,cx],H*.86,W/cols*.88,'yz'):G.frame([cx,cy,.44],W/cols*.88,H*.86,'xy'),.06]);
  out.push([k,face==='x'?G.line([.44,cy+H*.2,cx-.06],[.44,cy+H*.2,cx+.06],.002):G.line([cx-.06,cy+H*.2,.44],[cx+.06,cy+H*.2,.44],.002),.015])}return out};
const podBot=build([
 /* drive unit: low square body, bumpers, lift turntable with lift screw, status light, fiducial camera */
 [1,G.edges([0,.11,0],[.78,.18,.78]),.8],[1,G.poly(rrect(.8,.8,.1),.02),.35],[1,G.poly(rrect(.8,.8,.1),.2),.35],
 [1,G.ring([0,.21,0],.28,.003),.3],[1,G.ring([0,.21,0],.22,.003),.18],[1,G.ring([0,.21,0],.08,.003),.1],...[0,1,2,3,4,5].map(i=>{const a=i/6*6.2832;return[1,G.line([Math.cos(a)*.08,.21,Math.sin(a)*.08],[Math.cos(a)*.22,.21,Math.sin(a)*.22],.002),.03]}),
 [1,G.frame([.39,.11,0],.08,.3,'yz'),.08],[1,G.frame([-.39,.11,0],.08,.3,'yz'),.08],[1,G.ring([0,.02,0],.05,.003),.04],
 ...[.36,-.36].map(z=>[1,G.ring([0,.08,z],.07,.003,'xy'),.08]),
 /* pod: legs to the floor, base frame, fabric-bin columns on two faces */
 ...[[.44,.44],[.44,-.44],[-.44,.44],[-.44,-.44]].map(([x,z])=>[2,G.line([x,0,z],[x,1.9,z],.003),.22]),
 ...[.26,1.88].map(y=>[2,G.frame([0,y,0],.9,.9),.35]),...[.66,1.06,1.46].map(y=>[2,G.frame([0,y,0],.9,.9),.2]),
 [2,G.line([-.44,.26,-.44],[.44,.26,.44],.002),.05],[2,G.line([-.44,.26,.44],[.44,.26,-.44],.002),.05],
 ...binFace(2,.27,4,3,'x'),...binFace(2,.27,4,3,'z'),
 /* pick station: frame, monitor, pick-to-light bar, put wall, floor mat */
 [0,G.edges([STX+.76,-1.08,0],[.08,1.04,.9]),.4],[0,G.frame([STX+.71,-.72,0],.24,.36,'yz'),.18],[0,G.line([STX+.7,-.6,0],[STX+.7,-.56,0],.002),.01],
 [0,G.edges([STX+.68,-.99,0],[.05,.04,.8]),.15],...[-.3,-.1,.1,.3].map(z=>[0,G.ring([STX+.66,-.97,z],.02,.002),.01]),
 [0,G.frame([STX+.3,-1.597,0],.5,1.1),.15],
 /* floor fiducials along the route */
 ...[-1.3,-.95,-.6,-.25,.1,.45].map(x=>[0,G.frame([x,-1.598,0],.1,.1),.04]),[0,G.line([-1.35,-1.599,0],[.75,-1.599,0],.003),.15]].map(p=>[p[0],p[1],p[2]*2.6]),
 t=>{const T=10,u=(t%T)/T,
   px=kf([[0,PODX+.9],[.12,PODX],[.24,PODX],[.46,STX],[.68,STX],[.88,PODX],[.94,PODX],[1,PODX+.9]],u),
   lift=kf([[0,0],[.13,0],[.2,.12],[.88,.12],[.93,0],[1,0]],u),rot=kf([[0,0],[.48,0],[.62,PI/2],[.7,PI/2],[.86,0],[1,0]],u);
   const root=J(I,px,-1.6,0,0,0,0),pod=(u>.13&&u<.93)?J(root,0,lift,0,0,rot,0):J(I,PODX,-1.6,0,0,0,0);podSt={x:px,lift};
   return[I,root,pod]});

/* ---------- tugger train on a loop ---------- */
const TL={R:.85,L:1.1},TLEN=2*TL.L+2*PI*TL.R;
function tugPose(s){s=((s%TLEN)+TLEN)%TLEN;const R=TL.R,L=TL.L;
  if(s<L)return[-L/2+s,R,0];s-=L;if(s<PI*R){const a=s/R;return[L/2+S(a)*R,C(a)*R,-a]}s-=PI*R;if(s<L)return[L/2-s,-R,-PI];s-=L;const a=s/R;return[-L/2-S(a)*R,-C(a)*R,-PI-a]}
const TUGW=[[.24,.29,.12],[.24,-.29,.12],[-.24,.29,.1],[-.24,-.29,.1]],CARTW=[[.27,.19],[.27,-.19],[-.27,.19],[-.27,-.19]];
const wheelL=(k,r,w)=>[[k,G.ring([0,0,w/2],r,.004,'xy'),.22],[k,G.ring([0,0,-w/2],r,.004,'xy'),.16],[k,G.ring([0,0,w/2],r*.55,.003,'xy'),.08],
  ...[0,1,2].map(i=>{const a=i/3*6.2832;return[k,G.line([0,0,w/2],[Math.cos(a)*r*.55,Math.sin(a)*r*.55,w/2],.002),.04]})];
const cartP=(k)=>[
 /* roll cage: posts, base deck, mesh sides, open front, two shelves of totes */
 ...[[.29,.2],[.29,-.2],[-.29,.2],[-.29,-.2]].map(([x,z])=>[k,G.line([x,.18,z],[x,1.02,z],.003),.18]),
 [k,G.frame([0,.18,0],.62,.44),.4],[k,G.frame([0,1.02,0],.62,.44),.3],[k,G.frame([0,.6,0],.62,.44),.3],
 ...[-.2,.2].flatMap(z=>[-.2,-.1,0,.1,.2].map(x=>[k,G.line([x,.2,z],[x,1.0,z],.002),.05])),
 ...[-.2,.2].flatMap(z=>[.4,.8].map(y=>[k,G.line([-.29,y,z],[.29,y,z],.002),.05])),
 [k,G.edges([-.13,.31,0],[.26,.22,.36]),.18],[k,G.edges([.15,.3,0],[.24,.2,.34]),.16],[k,G.edges([0,.72,0],[.5,.22,.36]),.2],
 [k,G.line([.31,.13,.12],[.52,.13,0],.003),.06],[k,G.line([.31,.13,-.12],[.52,.13,0],.003),.06],[k,G.ring([.54,.13,0],.03,.003),.03],
 ...CARTW.map(([x,z])=>[k,G.line([x,.18,z],[x-.03,.1,z],.002),.03])];
const tugBot2=build([
 /* compact tow tractor: low chassis, sloped nose, sensor tower, side lights, hitch */
 [1,G.edges([-.05,.22,0],[.74,.2,.54]),.8],[1,G.frame([-.05,.32,0],.74,.54),.3],
 [1,G.line([.32,.32,-.27],[.4,.2,-.27],.003),.06],[1,G.line([.32,.32,.27],[.4,.2,.27],.003),.06],[1,G.line([.4,.2,-.27],[.4,.2,.27],.003),.08],[1,G.line([.32,.32,-.27],[.32,.32,.27],.003),.08],
 [1,G.frame([.4,.15,0],.08,.46,'yz'),.12],[1,G.ring([.36,.28,0],.05,.003),.08],[1,G.ring([.36,.24,0],.05,.003),.06],
 [1,G.edges([-.12,.5,0],[.3,.36,.3]),.4],[1,G.frame([-.12,.68,0],.3,.3),.15],[1,G.edges([.03,.6,0],[.02,.08,.18]),.05],
 [1,G.line([-.22,.68,.1],[-.22,.98,.1],.003),.06],...[.9,.94,.98].map(y=>[1,G.ring([-.22,y,.1],.03,.003),.04]),
 ...[.272,-.272].map(z=>[1,G.frame([.1,.22,z],.3,.08,'xy'),.05]),
 [1,G.edges([-.44,.14,0],[.1,.04,.14]),.05],[1,G.line([-.47,.1,0],[-.47,.2,0],.003),.02],
 ...TUGW.flatMap((_,i)=>wheelL(4+i,_[2],.06)).map(p=>[p[0],p[1],p[2]*.6]),
 ...cartP(2),...cartP(3),...[2,3].flatMap((c,ci)=>CARTW.map((_,i)=>[8+ci*4+i,G.ring([0,0,0],.05,.003,'xy'),.07])),
 [0,G.poly(Array.from({length:61},(_,i)=>{const p=tugPose(i/60*TLEN);return[p[0],p[1]]}),-1.598),.8]].map(p=>[p[0],p[1],p[2]*2.6]),
 t=>{const s=t*.35,units=[0,.8,1.6].map(o=>{const[x,z,h]=tugPose(s-o);return J(I,x,-1.6,z,0,-h,0)}),out=[I,...units];
  TUGW.forEach(([x,z,r])=>out.push(J(units[0],x,r,z,0,0,-s/r)));
  [1,2].forEach(u=>CARTW.forEach(([x,z])=>out.push(J(units[u],x-.04,.06,z,0,0,-s/.05))));return out});

/* ---------- six-wheel sidewalk delivery robot ---------- */
const DW=[[.3,.26],[0,.26],[-.3,.26],[.3,-.26],[0,-.26],[-.3,-.26]];
const delivBot=build([
 [1,G.sel([0,.38,0],[.42,.18,.28],.85),2.2],[1,G.poly(rrect(.84,.56,.12),.22),.5],[1,G.poly(rrect(.84,.56,.12),.5),.4],[1,G.line([-.42,.48,-.27],[-.42,.48,.27]),.2],
 [2,G.sel([0,.03,0],[.42,.04,.28],.8),1.4],[2,G.frame([0,.06,0],.8,.52),.5],
 [1,G.frame([.43,.42,0],.08,.36,'yz'),.3],[1,G.sph([.43,.42,.1],.025),.15],[1,G.sph([.43,.42,-.1],.025),.15],[1,G.cyl([.25,.58,.18],.03,.05),.2],
 [1,G.line([-.32,.56,-.2],[-.32,1.25,-.2],.003),.5],[1,G.panel([-.27,1.18,-.2],.1,.09,'xy'),.3],
 [3,G.edges([0,0,0],[.36,.18,.24]),.5],
 ...DW.flatMap(([x,z],k)=>[[1,G.line([x,.24,z*.9],[x,.14,z],.004),.15],...wheel(4+k,[0,0,0],.1,.06,5).map(p=>[p[0],p[1],p[2]*.4])])],
 t=>{const a=t*.32,R=1.05,px=C(a)*R,pz=S(a)*R*.55,h=Math.atan2(-C(a)*R*.55,-S(a)*R),root=J(I,px,-1.6+Math.abs(S(t*9))*.006,pz,0,h,0),
   lid=J(root,.42,.56,0,0,0,P(0,S(t*.5))*-.9),out=[I,root,lid,J(lid,-.42,-.02,0)];DW.forEach(([x,z])=>out.push(J(root,x,.1,z,0,0,-t*6)));return out});

/* ---------- delta robot, synced to the infeed and placing into a tray ---------- */
const DL={T:1.8,v:.9,rb:.42,rp:.12,L1:.5,L2:1.05,A:[-.5,.12],B:[.55,-.05]};
let dlP=[0,-.9,0],dlE=[[0,0,0],[0,0,0],[0,0,0]];
function dlSolve(P0){for(let k=0;k<3;k++){const an=k*2.0944,cr=C(an),sr=S(an),B=[cr*DL.rb,.7,sr*DL.rb],Pk=[P0[0]+cr*DL.rp,P0[1],P0[2]+sr*DL.rp],
  d=[Pk[0]-B[0],Pk[1]-B[1],Pk[2]-B[2]],rp=d[0]*cr+d[2]*sr,tp=-d[0]*sr+d[2]*cr,yp=d[1],K=(DL.L1*DL.L1+rp*rp+yp*yp+tp*tp-DL.L2*DL.L2)/(2*DL.L1),R=Math.hypot(rp,yp),ph=Math.atan2(-yp,rp),
  th=Math.acos(Math.max(-1,Math.min(1,K/R)))+ph;dlE[k]=[B[0]+cr*C(th)*DL.L1,B[1]-S(th)*DL.L1,B[2]+sr*C(th)*DL.L1]}}
const dlBase=k=>[C(k*2.0944)*DL.rb,.7,S(k*2.0944)*DL.rb];
const deltaBot2=build([
 [0,G.sel([0,.86,0],[.55,.08,.55],.5),6],[0,G.ring([0,.78,0],.5,.006),1],
 ...[0,1,2].flatMap(k=>{const a=k*2.0944,c=C(a),s=S(a);return[[0,G.box([c*.42,.72,s*.42],[.16,.12,.16]),1],[0,G.cyl([c*.42-s*.1,.66,s*.42+c*.1],.06,.12),.5]]}),
 ...[[1,1],[1,-1],[-1,1],[-1,-1]].map(([x,z])=>[0,G.box([x*.95,-.4,z*.8],[.05,2.5,.05]),1.4]),[0,G.frame([0,.9,0],1.9,1.6),1.2],
 ['p',(t,a,b,c)=>{const k=Math.floor(a*3),B0=dlBase(k),E=dlE[k];return[B0[0]+(E[0]-B0[0])*b+(c-.5)*.05,B0[1]+(E[1]-B0[1])*b+(c-.5)*.03,B0[2]+(E[2]-B0[2])*b]},3.2],
 ['p',(t,a,b,c)=>{const k=Math.floor(a*3),an=k*2.0944,cr=C(an),sr=S(an),E=dlE[k],side=c<.5?-1:1,o=[-sr*.06*side,0,cr*.06*side],
   Pk=[dlP[0]+cr*DL.rp+o[0],dlP[1],dlP[2]+sr*DL.rp+o[2]],E2=[E[0]+o[0],E[1],E[2]+o[2]];return[E2[0]+(Pk[0]-E2[0])*b,E2[1]+(Pk[1]-E2[1])*b,E2[2]+(Pk[2]-E2[2])*b]},4],
 [1,G.ring([0,0,0],.14,.005),1],[1,G.cyl([0,-.03,0],.13,.04),1],[1,G.tap([0,-.03,0],[0,-.14,0],.025),.4],[1,G.cyl([0,-.17,0],.04,.03),.2],
 [0,G.box([0,-1.3,DL.A[1]],[2.6,.05,.42]),4],...[-1.1,-.6,-.1,.4,.9].map(x=>[0,G.line([x,-1.27,DL.A[1]-.2],[x,-1.27,DL.A[1]+.2]),.15]),
 [0,G.obox([DL.B[0],-1.24,DL.B[1]-.45],[.5,.12,.4]),2],[0,G.box([DL.B[0],-1.36,DL.B[1]-.45],[.56,.1,.46]),.8],
 ...[0,1,2,3].map(k=>[2+k,G.sel([0,0,0],[.07,.035,.07],.5),.8])],
 t=>{const [n,u]=cyc(t,DL.T),A=[DL.A[0],-1.04,DL.A[1]],Bp=[DL.B[0],-1.02,DL.B[1]-.45],
   xz=kf([[0,[A[0],A[2]]],[.12,[A[0],A[2]]],[.5,[Bp[0],Bp[2]]],[.62,[Bp[0],Bp[2]]],[1,[A[0],A[2]]]],u),
   y=kf([[0,A[1]],[.12,A[1]],[.22,-.62],[.42,-.62],[.5,Bp[1]],[.62,Bp[1]],[.72,-.62],[.92,-.62],[1,A[1]]],u);
  dlP=[xz[0],y+.2,xz[1]];dlSolve(dlP);const plat=J(I,dlP[0],dlP[1],dlP[2]);
  const Tin=1.1/DL.v,n2=Math.floor((t+Tin)/DL.T),items=[0,1,2,3].map(k=>{const m=Math.floor((n2-k)/4)*4+k,rel=t-m*DL.T;
    if(rel<-Tin)return scale0(J(I,Bp[0],-1.3,Bp[2]));
    if(rel<0){const g=Math.min(1,(rel+Tin)/.25);return J(I,A[0]+rel*DL.v,-1.24,A[2]).multiply(_m.makeScale(g,g,g))}
    if(rel<DL.T*.12)return J(I,A[0],-1.24,A[2]);
    if(rel<DL.T*.6)return J(plat,0,-.21,0);
    const sl=[[-.11,-.08],[.11,-.08],[-.11,.08],[.11,.08]][((m%4)+4)%4],f=Math.min(1,(rel-DL.T*.6)/(DL.T*2.6)),g=1-f*.98;
    return J(I,Bp[0]+sl[0],-1.22,Bp[2]+sl[1]).multiply(_m.makeScale(g,g,g))});
  return[I,plat,...items]});

/* ---------- humanoid: proportions and panelling modelled on current general-purpose humanoids ---------- */
const HK=1.72;const h_=v=>v*HK;
function hHand(k,sd){return[[k,G.sel([0,h_(-.055),0],[h_(.022),h_(.045),h_(.042)],.5),.8],
 ...[-.028,-.01,.01,.028].map(z=>[k,G.tap([0,h_(-.1),h_(z)],[0,h_(-.17),h_(z*1.1)],h_(.008),h_(.006)),.18]),[k,G.tap([0,h_(-.05),h_(.04*sd)],[h_(.02),h_(-.11),h_(.06*sd)],h_(.009)),.14]]}
/* side ellipse outline (panel seams on thigh shells): plane yz at x */
G.ovalYZ=(c,ry,rz)=>()=>{const a=rnd()*6.2832;return[c[0],c[1]+Math.cos(a)*ry+gauss()*.003,c[2]+Math.sin(a)*rz]};
function hUpper(tor,head,sL,eL,hL,sR,eR,hR){return[
 /* exposed waist: stacked actuator rings and struts */
 [tor,G.tap([0,h_(.02),0],[0,h_(.17),0],h_(.06),h_(.07)),2],...[.04,.09,.14].map(y=>[tor,G.ring([0,h_(y),0],h_(.075),.004),.35]),
 [tor,G.line([h_(-.06),h_(.02),h_(.05)],[h_(-.08),h_(.2),h_(.06)],.004),.3],[tor,G.line([h_(.06),h_(.02),h_(.05)],[h_(.08),h_(.2),h_(.06)],.004),.3],
 /* chest shell over a dark frame */
 [tor,G.sel([0,h_(.34),h_(.035)],[h_(.16),h_(.14),h_(.075)],.32),12],[tor,G.frame([0,h_(.27),h_(.112)],h_(.2),h_(.05),'xy'),.4],
 [tor,G.box([0,h_(.35),h_(-.04)],[h_(.3),h_(.26),h_(.1)]),3],...[.25,.33,.41].map(y=>[tor,G.line([h_(-.15),h_(y),h_(-.09)],[h_(.15),h_(y),h_(-.09)],.003),.2]),
 [tor,G.sel([0,h_(.35),h_(-.11)],[h_(.12),h_(.12),h_(.03)],.3),2.2],[tor,G.tap([h_(-.08),h_(.45),h_(-.1)],[h_(-.08),h_(.55),h_(-.1)],h_(.004)),.12],
 [tor,G.sel([h_(-.2),h_(.45),0],[h_(.07),h_(.06),h_(.075)],.35),2.2],[tor,G.sel([h_(.2),h_(.45),0],[h_(.07),h_(.06),h_(.075)],.35),2.2],
 /* neck mechanism */
 [tor,G.tap([0,h_(.48),0],[0,h_(.6),0],h_(.03),h_(.028)),.9],...[.51,.55].map(y=>[tor,G.ring([0,h_(y),0],h_(.04),.003),.2]),
 /* helmet head with face visor and eyes */
 [head,G.sel([0,h_(.11),0],[h_(.095),h_(.12),h_(.105)],.75),7],[head,G.sel([0,h_(.105),h_(.03)],[h_(.088),h_(.08),h_(.085)],.6,p=>p[2]>.55),3.4],
 [head,(()=>()=>{const a=rnd()*6.2832;return[Math.cos(a)*h_(.072),h_(.105)+Math.sin(a)*h_(.07),h_(.1)]})(),.7],
 [head,G.sph([h_(-.03),h_(.12),h_(.112)],h_(.01)),.15],[head,G.sph([h_(.03),h_(.12),h_(.112)],h_(.01)),.15],
 [head,G.sel([h_(-.096),h_(.11),h_(-.01)],[h_(.01),h_(.055),h_(.06)],.4),.5],[head,G.sel([h_(.096),h_(.11),h_(-.01)],[h_(.01),h_(.055),h_(.06)],.4),.5],
 /* arms: shoulder actuator, upper-arm shell, exposed elbow, forearm shell, hand */
 ...[[sL,eL,hL,1],[sR,eR,hR,-1]].flatMap(([s,e,h,sd])=>[[s,G.cyl([0,h_(-.03),0],h_(.05),h_(.06)),.8],[s,G.sel([0,h_(-.14),0],[h_(.048),h_(.12),h_(.052)],.38),3.2],[s,G.tap([0,h_(-.02),h_(-.04)],[0,h_(-.26),h_(-.04)],h_(.012)),.3],
   [e,G.sph([0,0,0],h_(.04)),.6],[e,G.ring([0,0,0],h_(.05),.004,'xy'),.3],[e,G.sel([0,h_(-.12),h_(.005)],[h_(.046),h_(.11),h_(.046)],.4),2.6],...hHand(h,sd)])]}
function hLeg(hip,knee,foot){return[[hip,G.sph([0,0,0],h_(.06)),1.2],[hip,G.cyl([0,h_(-.03),h_(-.02)],h_(.055),h_(.06)),.5],
 [hip,G.sel([0,h_(-.2),h_(.012)],[h_(.075),h_(.17),h_(.08)],.38),6.5],[hip,G.ovalYZ([h_(.077),h_(-.2),h_(.015)],h_(.08),h_(.04)),.5],
 [hip,G.tap([0,h_(-.05),h_(-.07)],[0,h_(-.37),h_(-.06)],h_(.012)),.35],
 [knee,G.sph([0,0,0],h_(.048)),.9],[knee,G.line([h_(-.03),h_(-.02),h_(-.05)],[h_(-.03),h_(-.12),h_(-.06)],.004),.2],[knee,G.line([h_(.03),h_(-.02),h_(-.05)],[h_(.03),h_(-.12),h_(-.06)],.004),.2],
 [knee,G.sel([0,h_(-.17),h_(.02)],[h_(.055),h_(.15),h_(.055)],.4),5],[knee,G.tap([0,h_(-.08),h_(-.045)],[0,h_(-.33),h_(-.03)],h_(.018),h_(.012)),.6],
 [foot,G.sph([0,0,0],h_(.035)),.4],[foot,G.line([h_(-.03),0,h_(-.02)],[h_(-.03),h_(.08),h_(-.04)],.003),.15],[foot,G.line([h_(.03),0,h_(-.02)],[h_(.03),h_(.08),h_(-.04)],.003),.15],
 [foot,G.sel([0,h_(-.05),h_(.035)],[h_(.058),h_(.035),h_(.13)],.3),3],[foot,G.poly(rrect(h_(.11),h_(.26),h_(.03)).map(p=>[p[0],p[1]+h_(.035)]),h_(-.085)),.5]]}
const humBot2=build([[2,G.sel([0,0,0],[h_(.16),h_(.08),h_(.11)],.35),5],[2,G.frame([0,h_(.02),h_(.11)],h_(.18),h_(.06),'xy'),.3],...hUpper(3,4,5,6,7,8,9,10),...hLeg(11,12,13),...hLeg(14,15,16)],
 t=>{const w=t*2.0,root=J(I,0,-1.6,0,0,.4+S(t*.22)*.3,0),bob=Math.abs(S(w))*.03,pel=J(root,0,h_(.92)-.03+bob,0,0,S(w)*.06,S(w)*.03),
   tor=J(pel,0,h_(.06),0,.04,-S(w)*.12,-S(w)*.02),head=J(tor,0,h_(.58),0,-.03,S(t*.55)*.3,0);
  const sL=J(tor,h_(-.2),h_(.44),0,S(w)*.38,0,.08),eL=J(sL,0,h_(-.28),0,-.3-P(0,S(w))*.35),hL=J(eL,0,h_(-.26),0),
        sR=J(tor,h_(.2),h_(.44),0,-S(w)*.38,0,-.08),eR=J(sR,0,h_(-.28),0,-.3-P(0,-S(w))*.35),hR=J(eR,0,h_(-.26),0);
  const leg=(x,ph)=>{const s=S(w+ph),c=C(w+ph),hp=-s*.36,kn=.12+Math.pow(P(0,c),1.5)*.62,H=J(pel,x,h_(-.04),0,hp),K=J(H,0,h_(-.4),0,kn),F=J(K,0,h_(-.4),0,-(hp+kn)+P(0,-s)*.15);return[H,K,F]};
  return[I,root,pel,tor,head,sL,eL,hL,sR,eR,hR,...leg(h_(-.09),0),...leg(h_(.09),PI)]});

/* ---------- wheeled humanoid on a telescoping column ---------- */
const wheelBot2=build([
 [1,G.sel([0,.2,0],[.5,.18,.42],.8),4],[1,G.poly(rrect(1.0,.84,.16),.2),.4],[1,G.poly(rrect(1.0,.84,.16),.07),.6],[1,G.poly(rrect(.98,.82,.15),.36),.6],[1,G.cyl([.45,.25,0],.05,.06),.3],
 ...wheel(1,[.0,.12,.43],.14,.05,5),...wheel(1,[.0,.12,-.43],.14,.05,5),
 [2,G.tap([0,0,0],[0,.5,0],.13,.12),1.6],[2,G.ring([0,.0,0],.13,.004),.25],[2,G.ring([0,.5,0],.13,.004),.3],[12,G.tap([0,0,0],[0,.5,0],.1,.095),1.4],[12,G.ring([0,.5,0],.1,.004),.3],
 ...hUpper(3,4,5,6,7,8,9,10).map(p=>[p[0],p[1],p[2]*.55]),[11,G.edges([0,0,0],[.6,.26,.4]),1.2],[11,G.obox([0,0,0],[.6,.26,.4]),1.4],[11,G.edges([-.1,-.02,0],[.24,.16,.3]),.4]],
 t=>{const root=J(I,0,-1.6,0,0,.55+S(t*.2)*.25,0),c1=J(root,0,.36,0),ext=(1-C(t*.9))*.08,c2=J(c1,0,.42+ext,0),sw=S(t*.45),
   tor=J(c2,0,.46,0,.1+.08*Math.abs(sw),sw*.9,0),head=J(tor,0,h_(.58),0,.1,-sw*.35,0);
  const sL=J(tor,h_(-.2),h_(.44),0,-1.05,0,.12),eL=J(sL,0,h_(-.28),0,-.55),hL=J(eL,0,h_(-.26),0,0,0,-.2),sR=J(tor,h_(.2),h_(.44),0,-1.05,0,-.12),eR=J(sR,0,h_(-.28),0,-.55),hR=J(eR,0,h_(-.26),0,0,0,.2);
  return[I,root,c1,tor,head,sL,eL,hL,sR,eR,hR,J(tor,0,h_(.24),.68),c2]});

/* ---------- quadruped: body with bumpers and camera pods, backward knees, trot gait ---------- */
const QL=[[.42,.17,0],[.42,-.17,PI],[-.42,.17,PI],[-.42,-.17,0]],QU=.36,QD=.38;
function qIK(fx,fy){const d=Math.min(Math.hypot(fx,fy),QU+QD-.001),kn=PI-Math.acos((QU*QU+QD*QD-d*d)/(2*QU*QD)),a=Math.atan2(fx,-fy)+Math.acos((QU*QU+d*d-QD*QD)/(2*QU*d));return[a,-kn]}
const quadBot2=build([
 [2,G.sel([0,0,0],[.5,.1,.16],.3),8],[2,G.frame([0,-.1,0],.92,.3),.6],[2,G.frame([0,.0,.162],.9,.16,'xy'),.5],[2,G.frame([0,.0,-.162],.9,.16,'xy'),.5],[2,G.line([-.42,.1,0],[.42,.1,0],.004),.4],[2,G.frame([0,.1,0],.8,.22),.6],
 [2,G.sel([.53,0,0],[.04,.08,.16],.4),1.5],[2,G.sel([-.53,0,0],[.04,.08,.16],.4),1.5],
 [2,G.box([.5,.02,.11],[.04,.06,.06]),.4],[2,G.box([.5,.02,-.11],[.04,.06,.06]),.4],[2,G.box([0,0,.175],[.12,.06,.01]),.3],[2,G.box([0,0,-.175],[.12,.06,.01]),.3],
 [2,G.cyl([.3,.1,0],.05,.04),.4],[2,G.tap([.3,.14,0],[.05,.2,0],.035),.9],[2,G.tap([.05,.2,0],[.38,.24,0],.03),.7],[2,G.box([.42,.23,0],[.08,.05,.06]),.3],
 ...QL.flatMap((_,k)=>[[3+k*2,G.sph([0,0,0],.07),1.2],[3+k*2,G.cyl([0,0,-.06*(_[1]>0?-1:1)],.06,.06),.4],[3+k*2,G.sel([0,-QU/2,0],[.055,QU/2+.03,.045],.45),3.2],
   [4+k*2,G.sph([0,0,0],.04),.4],[4+k*2,G.tap([0,0,0],[0,-QD,0],.028,.02),1.6],[4+k*2,G.sph([0,-QD-.02,0],.035),.5]])],
 t=>{const w=t*3.6,h=.45+S(t*.25)*.6,root=J(I,0,-1.6+.004*S(w*2),0,0,h,0),body=J(root,0,.56,0,0,0,S(w*2)*.015),out=[I,root,body];
  QL.forEach(([x,z,ph])=>{const s=S(w+ph),c=C(w+ph),fx=-s*.12+.02,fy=-.54+P(0,c)*.11;const[a,kn]=qIK(fx,fy),H=J(body,x,-.02,z,0,0,a);out.push(H,J(H,0,-QU,0,0,0,kn))});return out});

/* ---------- autonomous satellite: bus, deployable arrays, dish, thrusters, Earth limb ---------- */
const satBot=build([
 [1,G.sel([0,0,0],[.26,.3,.26],.22),10],...[-.15,.0,.15].map(y=>[1,G.ring([0,y,0],.27,.003),.25]),[1,G.frame([0,0,.262],.4,.5,'xy'),.4],
 [1,G.cyl([.18,.3,.12],.04,.07),.3],[1,G.cyl([-.16,.3,-.1],.03,.05),.25],
 ...[[.18,.18],[.18,-.18],[-.18,.18],[-.18,-.18]].map(([x,z])=>[1,G.tap([x,-.3,z],[x*1.15,-.38,z*1.15],.015,.035),.3]),
 ...[1,-1].flatMap((sd,i)=>[[2+i,G.line([0,0,0],[sd*.25,0,0],.004),.3],...[0,1,2].flatMap(p=>{const cx=sd*(.55+p*.5);return[[2+i,G.panel([cx,0,0],.46,.62,'xy'),2.2],[2+i,G.frame([cx,0,0],.46,.62,'xy'),.7],
   ...[-.15,0,.15].map(dx=>[2+i,G.line([cx+dx,-.31,0],[cx+dx,.31,0],.002),.15]),...[-.2,-.1,0,.1,.2].map(dy=>[2+i,G.line([cx-.23,dy,0],[cx+.23,dy,0],.002),.12])]})]),
 [4,G.tap([0,0,0],[0,.18,0],.02),.3],['p',(t,a,b,c,M)=>{const r=Math.sqrt(a)*.32,an=b*6.2832;return ap(M[4],C(an)*r,.18+r*r*1.1,S(an)*r)},2.4],[4,G.ring([0,.18+.1126,0],.32,.004),.5],
 [4,G.line([.22,.3,0],[0,.48,0],.003),.15],[4,G.line([-.22,.3,0],[0,.48,0],.003),.15],[4,G.sph([0,.48,0],.025),.1],
 ['p',(t,a,b,c,M)=>{const on=P(0,S(t*1.3))>.6,len=on?.35:0;const p=ap(M[1],.18*1.15,-.38-b*len,.18*1.15);return[p[0]+(a-.5)*.04*b*(on?1:0),p[1],p[2]+(c-.5)*.04*b*(on?1:0)]},.4],
 [0,()=>{const a=-.5+rnd()*1.0;return[S(a)*4.1,-5.5+C(a)*4.1+gauss()*.004,(rnd()-.5)*.3]},2.4],
 [0,()=>{const a=-.48+rnd()*.96,r=4.18+rnd()*.06;return[S(a)*r,-5.5+C(a)*r,(rnd()-.5)*.3]},.8],
 [0,G.dust([0,.4,-.6],[1.3,.8,.2]),.35]],
 t=>{const root=J(I,0,.05+S(t*.4)*.04,0,.25+S(t*.2)*.05,t*.18,.1),dep=Math.min(1,.65+.35*(.5+.5*S(t*.35)));
  return[I,root,J(root,.26,0,0,S(t*.3)*.4,0,0).multiply(_m.makeScale(dep,1,1)),J(root,-.26,0,0,S(t*.3)*.4,0,0).multiply(_m.makeScale(dep,1,1)),J(root,0,.3,0,S(t*.5)*.4,t*.4,0)]},false);

/* ---------- site-scanning quadruped (tiles): Spot-class body, payload scanner, laser sweep, cone and rebar ---------- */
const SQL=[[.4,.2,0],[.4,-.2,PI],[-.4,.2,PI],[-.4,-.2,0]],SU=.35,SD=.37;
function sIK(fx,fy){const d=Math.min(Math.hypot(fx,fy),SU+SD-.001),kn=PI-Math.acos((SU*SU+SD*SD-d*d)/(2*SU*SD)),a=Math.atan2(fx,-fy)-Math.acos((SU*SU+d*d-SD*SD)/(2*SU*d));return[a,kn]}
const spotBot=build([
 // body shell, outlines, faces
 [1,G.sel([0,0,0],[.5,.085,.155],.9),.7],[1,G.edges([0,0,0],[1.0,.17,.31]),1.9],
 [1,G.frame([.515,-.005,0],.12,.26,'yz'),.7],[1,G.frame([-.515,-.005,0],.12,.26,'yz'),.5],
 [1,G.frame([0,0,.158],.74,.1,'xy'),.7],[1,G.frame([0,0,-.158],.74,.1,'xy'),.7],
 ...[.07,-.07].map(z=>[1,G.sph([.53,-.015,z],.022),.25]),[1,G.sph([0,-.01,.162],.02),.15],[1,G.sph([0,-.01,-.162],.02),.15],
 // top rails and payload
 ...[.1,-.1].map(z=>[1,G.line([-.36,.105,z],[.32,.105,z],.003),.45]),...[-.36,.32].flatMap(x=>[.1,-.1].map(z=>[1,G.line([x,.085,z],[x,.105,z],.003),.06])),
 [1,G.frame([-.08,.11,0],.3,.2),.45],[1,G.tap([-.08,.11,0],[-.08,.24,0],.022),.35],
 [10,G.cyl([0,0,0],.065,.11),.6],[10,G.ring([0,.11,0],.065,.002),.25],[10,G.box([.064,.055,0],[.004,.06,.03]),.15],
 ['p',(t,a,b,c,M)=>{const sw=S(t*1.1)*.75,an=sw+(a-.5)*.03,r=.45+b*1.25,o=ap(M[1],0,0,0);return[o[0]+.2+C(an)*r,-1.597,o[2]+S(an)*r]},.9],
 ['p',(t,a,b,c,M)=>{const sw=S(t*1.1)*.75,r=.45+1.25,an=sw,o=ap(M[10],0,.06,0),e=[o[0]+.2+C(an)*r,-1.597,o[2]+S(an)*r];return[o[0]+(e[0]-o[0])*a,o[1]+(e[1]-o[1])*a,o[2]+(e[2]-o[2])*a]},.25],
 // legs
 ...SQL.flatMap((q,k)=>[[2+k*2,G.ell([0,0,0],.075,.075,.06),.45],[2+k*2,G.ring([0,0,q[1]>0?.06:-.06],.07,.003,'xy'),.25],
   [2+k*2,G.sel([0,-SU/2,0],[.05,SU/2+.02,.038],.85),.35],[2+k*2,G.line([-.05,-.02,0],[-.044,-SU+.02,0],.003),.2],[2+k*2,G.line([.052,-.03,0],[.046,-SU+.02,0],.003),.2],
   [3+k*2,G.sph([0,0,0],.038),.35],[3+k*2,G.tap([0,0,0],[0,-SD,0],.026,.017),.42],[3+k*2,G.sph([0,-SD-.015,0],.038),.25]]),
 // site props: scaffold bay behind the route, cone, rebar
 ...[[-.9,-.95],[.3,-.95],[-.9,-1.45],[.3,-1.45]].map(([x,z])=>[0,G.line([x,-1.6,z],[x,-.05,z],.003),.6]),
 ...[-1.6,-1.08,-.56,-.05].flatMap(y=>[[0,G.line([-.9,y,-.95],[.3,y,-.95],.003),.5],[0,G.line([-.9,y,-1.45],[.3,y,-1.45],.002),.28],[0,G.line([-.9,y,-.95],[-.9,y,-1.45],.002),.08],[0,G.line([.3,y,-.95],[.3,y,-1.45],.002),.08]]),
 [0,G.line([-.9,-1.6,-.95],[.3,-1.08,-.95],.002),.16],[0,G.line([-.9,-1.08,-.95],[.3,-.56,-.95],.002),.16],[0,G.panel([-.3,-1.07,-1.2],1.2,.5),.12],[0,G.panel([-.3,-.55,-1.2],1.2,.5),.08],
 // site props: cone, rebar
 [0,G.tap([.98,-1.6,.5],[.98,-1.28,.5],.075,.012),.55],[0,G.frame([.98,-1.598,.5],.2,.2),.25],[0,G.ring([.98,-1.45,.5],.045,.002),.12],
 ...[0,1,2,3,4].map(i=>[0,G.line([-1.15,-1.585+(i%2)*.016,-.52-i*.035],[-.25,-1.585+(i%2)*.016,-.52-i*.035],.002),.14]),
],
 t=>{const w=t*3.2,root=J(I,0,-.955+.006*S(w*2),0,0,0,S(w*2)*.01),out=[I,root];
  SQL.forEach(([x,z,ph])=>{const s=S(w+ph),c=C(w+ph),fx=-s*.12-.02,fy=-.605+P(0,c)*.09;const[a,kn]=sIK(fx,fy),H=J(root,x,-.02,z,0,0,a);out.push(H,J(H,0,-SU,0,0,0,kn))});
  out.push(J(root,-.08,.24,0,0,t*2.4,0));return out});

/* ---------- data-centre aisle: two rows of racks, raised floor, cable tray, wheeled inspection robot with pan camera ---------- */
const DCX=[-.84,-.28,.28,.84],DCW=.54,DCD=.42,DCH=1.62,DCZ=.5,DCY=-1.6;
const dcBot=build([
 ...[1,-1].flatMap(sd=>DCX.flatMap(x=>{const z=sd*(DCZ+DCD/2),fz=sd*DCZ;return[
   [0,G.edges([x,DCY+DCH/2,z],[DCW-.02,DCH,DCD]),.95],
   ...Array.from({length:14},(_,i)=>[0,G.line([x-DCW/2+.05,DCY+.12+i*.1,fz],[x+DCW/2-.05,DCY+.12+i*.1,fz],.002),.07]),
   [0,G.frame([x,DCY+DCH/2,fz],DCW-.08,DCH-.1,'xy'),.25],
   ...[0,1,2,3,4,5].map(i=>[0,G.sph([x+DCW/2-.07,DCY+.2+i*.24,fz],.01),.03]),
   [0,G.panel([x,DCY+DCH/2,fz],DCW-.1,DCH-.14,'xy'),.09]]})),
 // raised floor tiles in the aisle
 ...[-.3,0,.3].map(z=>[0,G.line([-1.2,DCY,z],[1.2,DCY,z],.002),.2]),...Array.from({length:9},(_,i)=>[0,G.line([-1.2+i*.3,DCY,-.3],[-1.2+i*.3,DCY,.3],.002),.05]),
 ...[-1,1].map(s=>[0,G.line([-1.2,DCY,s*(DCZ+DCD+.02)],[1.2,DCY,s*(DCZ+DCD+.02)],.002),.12]),
 // overhead cable tray
 ...[-.12,.12].map(z=>[0,G.line([-1.15,DCY+DCH+.14,z],[1.15,DCY+DCH+.14,z],.003),.22]),...Array.from({length:12},(_,i)=>[0,G.line([-1.1+i*.2,DCY+DCH+.14,-.12],[-1.1+i*.2,DCY+DCH+.14,.12],.002),.025]),
 ...DCX.map(x=>[0,G.line([x,DCY+DCH+.14,0],[x,DCY+DCH,DCZ],.002),.02]),
 // robot: base, wheels, mast, camera head
 [1,G.edges([0,.12,0],[.34,.16,.26]),.75],[1,G.sel([0,.12,0],[.17,.08,.13],.85),.6],[1,G.frame([0,.205,0],.3,.22),.25],
 ...[[.12,.13],[.12,-.13],[-.12,.13],[-.12,-.13]].map(([x,z])=>[1,G.ring([x,.05,z],.05,.003,'xy'),.15]),
 [1,G.sph([.172,.13,0],.012),.05],[1,G.tap([-.05,.2,0],[-.05,.78,0],.018),.35],[1,G.ring([-.05,.5,0],.03,.002),.04],
 [2,G.edges([0,0,0],[.1,.08,.16]),.32],[2,G.ring([0,0,.08],.028,.002,'xy'),.08],[2,G.ring([0,0,-.08],.028,.002,'xy'),.08],
 ['p',(t,a,b,c,M)=>{const o=ap(M[2],0,0,0),sd=S(t*.9)>0?1:-1,an=(a-.5)*.5,r=b*.42;return[o[0]+S(an)*r,o[1]+(c-.5)*.2*b,o[2]+sd*(.08+r)]},.3],
],
 t=>{const x=S(t*.32)*.7,root=J(I,x,DCY,0,0,0,0);return[I,root,J(root,-.05,.82,0,0,S(t*.9)>0?0:PI,0)]},false);

/* ---------- embedded compute: exploded stack (fan, heatsink, thermal plate, compute module, carrier board) with camera, lidar and live traces ---------- */
const ecParts=[
 // fan + shroud
 [1,G.ring([0,0,0],.34,.003),.35],[1,G.ring([0,0,0],.1,.003),.12],[1,G.frame([0,0,0],.82,.82),.35],
 ['p',(t,a,b,c,M)=>{const bl=Math.floor(a*7),an=bl/7*6.2832+b*.55+t*3,r=.11+c*.22;return ap(M[1],C(an)*r,0,S(an)*r)},.6],
 // heatsink fins
 ...Array.from({length:13},(_,i)=>{const z=-.42+i*.07;return[2,G.frame([0,0,z],1.1,.24,'xy'),.17]}),[2,G.frame([0,-.12,0],1.12,.9),.25],
 // thermal plate
 [3,G.frame([0,0,0],.9,.7),.3],[3,G.panel([0,0,0],.9,.7),.12],
 // compute module
 [4,G.frame([0,0,0],1.0,.74),.5],[4,G.edges([-.08,.03,0],[.3,.05,.3]),.35],[4,G.panel([-.08,.055,0],.3,.3),.18],
 ...[[.26,.2],[.26,-.2],[.26,0],[-.4,.2],[-.4,-.2]].map(([x,z])=>[4,G.edges([x,.015,z],[.12,.03,.09]),.08]),
 ...Array.from({length:22},(_,i)=>[4,G.line([-.48+i*.0457,0,.37],[-.48+i*.0457,0,.33],.001),.008]),
 // carrier board
 [5,G.frame([0,0,0],1.6,1.15),.6],...[[.72,.5],[.72,-.5],[-.72,.5],[-.72,-.5]].map(([x,z])=>[5,G.ring([x,0,z],.035,.002),.05]),
 [5,G.edges([.68,.06,-.2],[.2,.12,.16]),.15],[5,G.edges([.68,.05,.08],[.2,.1,.14]),.13],[5,G.edges([.7,.04,.32],[.16,.08,.1]),.1],
 [5,G.edges([-.6,.03,-.42],[.32,.06,.12]),.1],[5,G.frame([0,.001,0],1.06,.8),.12],
 ...[[[-.55,.45],[-.55,.2],[-.2,.2]],[[.55,-.45],[.3,-.45],[.3,-.2]],[[-.7,-.1],[-.4,-.1],[-.4,.1]],[[.6,.45],[.6,.3],[.35,.3]],[[-.3,-.5],[-.3,-.35],[.1,-.35]]].map(pl=>[5,G.poly(pl,.001,.002),.08]),
 // camera (left) and lidar puck (right), with cables to the carrier
 [6,G.edges([0,0,0],[.22,.16,.14]),.28],[6,G.ring([0,0,.07],.05,.002,'xy'),.1],[6,G.ring([0,0,.07],.028,.002,'xy'),.06],
 [7,G.cyl([0,-.09,0],.14,.18),.45],[7,G.ring([0,.0,0],.145,.003),.12],[7,G.ring([0,.09,0],.12,.003),.08],
 ['p',(t,a,b,c,M)=>{const A=ap(M[6],.11,0,0),B=ap(M[5],-.8,.02,.3),u=a,s=S(u*PI)*.12;return[A[0]+(B[0]-A[0])*u,A[1]+(B[1]-A[1])*u-s,A[2]+(B[2]-A[2])*u]},.35],
 ['p',(t,a,b,c,M)=>{const A=ap(M[7],-.14,-.05,0),B=ap(M[5],.8,.02,-.35),u=a,s=S(u*PI)*.1;return[A[0]+(B[0]-A[0])*u,A[1]+(B[1]-A[1])*u-s,A[2]+(B[2]-A[2])*u]},.3],
 // data pulses travelling camera -> module
 ['p',(t,a,b,c,M)=>{const u=((a*.25+t*.35)%1),A=ap(M[6],.11,0,0),B=ap(M[5],-.8,.02,.3),s=S(u*PI)*.12;return[A[0]+(B[0]-A[0])*u,A[1]+(B[1]-A[1])*u-s+.004,A[2]+(B[2]-A[2])*u]},.12],
 [0,G.dust([0,-.4,0],[1.1,.4,.6]),.25],
];
const ecPose=tilt=>t=>{const root=J(J(I,0,-.35,0,tilt,0,0),0,0,0,0,t*.22,0),g=.78+.22*S(t*.55);
  return[I,J(root,0,1.2*g+.16,0),J(root,0,.95*g+.12,0),J(root,0,.62*g+.02,0),J(root,0,.34*g,0),J(root,0,.12,0),J(root,0,-.28,0),J(root,-1.32,-.18,.45),J(root,1.35,-.15,-.35)]};
const ecBot=build(ecParts,ecPose(0),false),ecBotH=build(ecParts,ecPose(.42),false);

/* ---------- silicon chip: exploded package (heat spreader, die with cores, substrate, solder balls, board) ---------- */
const chipBot=build([
 // integrated heat spreader (lid)
 [1,G.frame([0,0,0],1.05,1.05),.55],[1,G.panel([0,0,0],1.05,1.05),.14],[1,G.frame([0,.001,0],.86,.86),.08],
 // silicon die: outline, core grid, cache band, I/O ring
 [2,G.frame([0,0,0],.62,.62),.55],[2,G.panel([0,0,0],.62,.62),.3],
 ...[-.155,0,.155].map(x=>[2,G.line([x,.002,-.31],[x,.002,.12],.0015),.05]),...[-.155,-.03].map(z=>[2,G.line([-.31,.002,z],[.31,.002,z],.0015),.05]),
 ...Array.from({length:8},(_,i)=>{const x=-.2325+(i%4)*.155,z=(i<4?-.2325:-.0925);return[2,G.edges([x,.006,z],[.1,.012,.09]),.06]}),
 [2,G.edges([0,.006,.215],[.56,.012,.14]),.12],[2,G.frame([0,.003,0],.7,.7),.1],
 // substrate with fan-out traces from the die edge to the package edge
 [3,G.frame([0,0,0],1.25,1.25),.5],[3,G.panel([0,0,0],1.25,1.25),.16],
 ...Array.from({length:28},(_,i)=>{const side=i%4,k=Math.floor(i/4)/6-.5,a=k*.58,b=k*1.1,P=side===0?[[a,-.33],[b,-.6]]:side===1?[[a,.33],[b,.6]]:side===2?[[-.33,a],[-.6,b]]:[[.33,a],[.6,b]];return[3,G.poly(P,.001,.0015),.02]}),
 ...[[.5,.5],[-.5,.5],[.5,-.5]].map(([x,z])=>[3,G.edges([x,.01,z],[.06,.02,.04]),.02]),
 // solder ball grid
 ...Array.from({length:100},(_,i)=>[4,G.sph([-.495+(i%10)*.11,0,-.495+Math.floor(i/10)*.11],.022),.012]),
 // board: outline, mounting holes, traces, passives, connector
 [5,G.frame([0,0,0],2.2,1.6),.6],[5,G.panel([0,0,0],2.2,1.6),.1],...[[1,.7],[1,-.7],[-1,.7],[-1,-.7]].map(([x,z])=>[5,G.ring([x,0,z],.04,.002),.05]),
 ...[[[-.68,.2],[-.95,.2],[-.95,.55]],[[.68,-.2],[.9,-.2],[.9,-.55]],[[-.3,-.68],[-.3,-.75],[-.8,-.75]],[[.3,.68],[.3,.74],[.85,.74]],[[-.68,-.25],[-.85,-.25],[-.85,-.6]],[[.68,.3],[.95,.3],[.95,.6]]].map(pl=>[5,G.poly(pl,.001,.002),.06]),
 ...[[-.85,.45],[-.85,-.45],[.85,.45],[.85,-.45],[0,-.72],[0,.72]].map(([x,z])=>[5,G.edges([x,.015,z],[.08,.03,.05]),.025]),
 [5,G.edges([1.0,.04,0],[.12,.08,.5]),.12],
 // data pulses running along the board traces into the package
 ['p',(t,a,b,c,M)=>{const pl=[[-.95,.55],[-.95,.2],[-.68,.2]],u=(a*.3+t*.4)%1,seg=u<.5?0:1,f=seg?(u-.5)*2:u*2,P=pl[seg],Q=pl[seg+1];return ap(M[5],P[0]+(Q[0]-P[0])*f,.006,P[1]+(Q[1]-P[1])*f)},.06],
 ['p',(t,a,b,c,M)=>{const pl=[[.9,-.55],[.9,-.2],[.68,-.2]],u=(a*.3+t*.35+.5)%1,seg=u<.5?0:1,f=seg?(u-.5)*2:u*2,P=pl[seg],Q=pl[seg+1];return ap(M[5],P[0]+(Q[0]-P[0])*f,.006,P[1]+(Q[1]-P[1])*f)},.06],
 [0,G.dust([0,-.3,0],[1.2,.35,.7]),.22],
],
 t=>{const root=J(J(I,0,-.3,0,.5,0,0),0,0,0,0,t*.2,0),g=.8+.2*S(t*.55);
  return[I,J(root,0,1.02*g+.12,0),J(root,0,.7*g+.08,0),J(root,0,.4*g+.04,0),J(root,0,.16*g+.02,0),J(root,0,-.12,0)]},false);

/* ---------- RoboCare: six-axis arm under a slowly turning protection dome ---------- */
const CR=1.72;
const careBot=build([...armParts(1,1),[8,G.box([0,0,0],[.28,.28,.28]),3.4],
 [1,G.ring([0,.22,0],.31,.004),.8],[2,G.ring([0,.5,0],.31,.004),.7],[3,G.ring([0,0,0],.27,.004,'xy'),.7],[4,G.ring([0,0,0],.21,.004,'xy'),.6],
 [0,G.cyl([1.15,-1.6,.45],.26,.42),2.2],[0,G.cyl([-1.15,-1.6,.45],.26,.42),2.2],[0,G.ring([1.15,-1.18,.45],.26,.004),.5],[0,G.ring([-1.15,-1.18,.45],.26,.004),.5],
 ...[0,.32,.64,.98,1.3].map((e,i)=>[0,G.ring([0,-1.6+CR*S(e),0],CR*C(e),.004),i?1.1-i*.15:1.4]),
 ['p',(t,a,b)=>{const m=Math.floor(a*10),az=m/10*6.2832+t*.12,el=b*1.45;return[CR*C(el)*C(az),-1.6+CR*S(el),CR*C(el)*S(az)]},2.6],
 ['p',(t,a,b)=>{const az=t*.12+a*.35,el=b*1.45;return[CR*C(el)*C(az),-1.6+CR*S(el),CR*C(el)*S(az)]},.6]],
 t=>{const P2=10,c=Math.floor(t/P2*2)%2,u=(t%(P2/2))/(P2/2),a=c?DST:SRC,b=c?SRC:DST,tgt=pickPath(u,a,b),grip=u>.29&&u<.83;
  const B=ikArm(J(I,0,-1.6,0),tgt,1,grip),box=grip?J(B[4],0,.5,0):J(I,...(u<=.29?a:b).toArray().map((v,i)=>i===1?v-.06:v));return[I,...B,box]});

/* ---------- hero delivery robot: six-wheel sidewalk courier with lid, flag and cameras, driving to a doorstep ---------- */
const DV2=[[.32,.36],[0,.36],[-.32,.36],[.32,-.36],[0,-.36],[-.32,-.36]];
const delivBot2=build([
 // body shell and outline
 [1,G.sel([0,.42,0],[.5,.19,.34],.9),1.2],[1,G.edges([0,.42,0],[1.0,.38,.68]),1.6],
 [1,G.poly(rrect(1.02,.7,.16),.24),.5],[1,G.poly(rrect(1.0,.68,.15),.6),.45],
 // front: camera cluster, headlight strip; sides: light bars; rear: tail lights
 [1,G.frame([.505,.44,0],.26,.52,'yz'),.35],...[.13,-.13].map(z=>[1,G.ring([.51,.48,z],.03,.002,'xy'),.08]),[1,G.ring([.51,.48,0],.03,.002,'xy'),.08],
 [1,G.line([.51,.33,-.2],[.51,.33,.2],.003),.18],...[.345,-.345].map(z=>[1,G.line([-.38,.32,z],[.38,.32,z],.003),.16]),[1,G.line([-.505,.36,-.2],[-.505,.36,.2],.003),.12],
 // flag
 [1,G.line([-.4,.62,-.26],[-.4,1.62,-.26],.003),.4],[1,G.frame([-.31,1.53,-.26],.18,.12,'xy'),.25],[1,G.panel([-.31,1.53,-.26],.18,.12,'xy'),.15],
 // rocker bogies
 ...[.36,-.36].flatMap(z=>[[1,G.line([.32,.11,z],[0,.24,z],.003),.1],[1,G.line([0,.24,z],[-.32,.11,z],.003),.1]]),
 // lid
 [2,G.sel([.5,.03,0],[.5,.04,.33],.85),.5],[2,G.poly(rrect(.98,.64,.14).map(([x,z])=>[x+.5,z]),.07),.55],[2,G.line([.15,.07,-.2],[.15,.07,.2],.003),.06],
 // parcel
 [3,G.edges([0,0,0],[.42,.22,.32]),.45],[3,G.line([-.21,.11,0],[.21,.11,0],.002),.05],
 // wheels
 ...DV2.flatMap((_,k)=>wheel(4+k,[0,0,0],.11,.07,5).map(p=>[p[0],p[1],p[2]*.55])),
 // sidewalk, curb, doorstep
 ...[-.95,.95].map(z=>[0,G.line([-2.4,-1.6,z],[2.4,-1.6,z],.003),.3]),...Array.from({length:7},(_,i)=>[0,G.line([-2.4+i*.8,-1.6,-.95],[-2.4+i*.8,-1.6,.95],.002),.08]),
 [0,G.edges([0,-1.55,1.12],[4.8,.1,.16]),.45],
 [0,G.edges([2.3,-1.6+.08,0],[.35,.16,1.1]),.3],[0,G.frame([2.5,-1.6+.85,0],1.5,.8,'yz'),.45],[0,G.frame([2.5,-1.6+.85,0],1.36,.66,'yz'),.15],
 [0,G.sph([2.49,-1.6+.85,.25],.025),.04],[0,G.edges([2.55,-1.6+1.1,0],[.1,2.2,2.2]),.4],
],
 t=>{const T=12,u=(t%T)/T,px=kf([[0,-1.7],[.4,1.45],[.62,1.45],[1,-1.7]],u),open=kf([[0,0],[.43,0],[.48,1.05],[.56,1.05],[.61,0],[1,0]],u);
  const root=J(I,px,-1.6+Math.abs(S(t*9))*.004,0,0,0,0),lid=J(root,-.5,.62,0,0,0,open),parcel=J(root,0,.36+open*.12,0),out=[I,root,lid,parcel];
  DV2.forEach(([x,z])=>out.push(J(root,x,.11,z,0,0,-px/.11)));return out});

let pcbBot=null;
if(withPcb){
/* ---- inside the robot: board, AI chip, signals ---- */
const traces=[];
for(let k=0;k<7;k++){const z=-.39+k*.13,x1=.62+k*.045,zt=Math.max(-1.1,Math.min(1.1,z*2.4+(k%2?.08:-.08)));traces.push([[.5,z],[x1,z],[x1+Math.abs(zt-z)*.5,zt],[1.88,zt]]);traces.push([[-.5,z],[-x1,z],[-x1-Math.abs(zt-z)*.5,zt],[-1.88,zt]])}
for(let k=0;k<6;k++){const x=-.36+k*.145,z1=.62+k*.04;traces.push([[x,-.5],[x,-z1],[x*1.9,-1.1]]);if(k<5)traces.push([[x,.5],[x,z1],[x*2.2-.2,1.15]])}
const TL=traces.map(pl=>{const L=[0];for(let i=1;i<pl.length;i++)L.push(L[i-1]+Math.hypot(pl[i][0]-pl[i-1][0],pl[i][1]-pl[i-1][1]));return L});
function along(k,u){const pl=traces[k],L=TL[k],d=u*L[L.length-1];let i=1;while(i<L.length-1&&L[i]<d)i++;const t=(d-L[i-1])/(L[i]-L[i-1]||1);return[pl[i-1][0]+(pl[i][0]-pl[i-1][0])*t,pl[i-1][1]+(pl[i][1]-pl[i-1][1])*t]}
const MEM=[[1.2,.42],[1.2,-.42],[-1.2,.42],[-1.2,-.42]];
const caps=Array.from({length:14},(_,i)=>[(i%7)*.5-1.5+(i>6?.25:0),i>6?.95:-.92]);
const bga=[];for(let a=0;a<12;a++)for(let b=0;b<12;b++)bga.push([-.42+a*.0764,-.42+b*.0764]);
pcbBot=build([
 [1,G.line([-2,0,-1.3],[2,0,-1.3]),1.6],[1,G.line([-2,0,1.3],[2,0,1.3]),1.6],[1,G.line([-2,0,-1.3],[-2,0,1.3]),1.1],[1,G.line([2,0,-1.3],[2,0,1.3]),1.1],
 [1,G.rect([0,0,0],4,2.6),5],...[[-1.85,-1.15],[1.85,-1.15],[-1.85,1.15],[1.85,1.15]].map(([x,z])=>[1,G.ring([x,0,z],.07,.005),.3]),
 ...traces.map(pl=>[1,G.poly(pl,.005),.62]),
 ...MEM.map(([x,z])=>[1,G.box([x,.04,z],[.5,.07,.3]),1.6]),
 [1,()=>{const i=Math.floor(rnd()*40);return[-1.6+i*.082,.03,-1.22+(rnd()<.5?0:.07)]},1.6],
 ...caps.map(([x,z])=>[1,G.cyl([x,0,z],.045,.09),.2]),
 [1,()=>{const q=bga[Math.floor(rnd()*bga.length)];return[q[0]+gauss()*.006,.01,q[1]+gauss()*.006]},2.5],
 [2,G.box([0,0,0],[1.02,.07,1.02]),8],[2,G.box([0,.06,0],[.5,.04,.5]),6],[2,G.rect([0,.085,0],.42,.42),2],
 [1,G.box([1.45,.07,.85],[.7,.14,.7]),1.8],[3,G.ring([0,0,0],.28,.006),1],[3,G.sph([0,0,0],.06),.4],
 ...Array.from({length:7},(_,i)=>[3,G.line([C(i*.9)*.07,0,S(i*.9)*.07],[C(i*.9+.5)*.27,.01,S(i*.9+.5)*.27],.006),.35]),
 ['p',(t,a,b,c,M)=>{const k=Math.floor(a*traces.length),dir=k%2?1:-1,u=((t*(.18+b*.15)+c)%1+1)%1,q=along(k,dir>0?u:1-u);return ap(M[1],q[0],.03,q[1])},9],
 ['p',(t,a,b,c,M)=>{const u=(t*.35+a)%1,r=.2*Math.sqrt(b),th=c*6.2832+t*.4;return ap(M[2],C(th)*r*(1+u),.1+u*1.1,S(th)*r*(1+u))},3],
 [0,G.dust([0,0,0],[2.6,1.4,1.2]),3]],
 t=>{const board=J(I,0,-.35,0,.95,-.3,0),chip=J(board,0,.08+.16*(.5+.5*S(t*.8)),0);return[I,board,chip,J(board,1.45,.16,.85,0,t*7,0)]},false);


}
const robots=[armBot,forkBot2,scaraBot2,amrBot2,podBot,mmBot,tugBot2,delivBot2,deltaBot2,humBot2,wheelBot2,spotBot,washBot,droneBot,satBot,ecBotH,chipBot];
return{robots,pcbBot,skin,named:{arm:armBot,fork:forkBot2,scara:scaraBot2,amr:amrBot2,pod:podBot,mm:mmBot,tug:tugBot2,deliv:delivBot,delta:deltaBot2,hum:humBot2,wheel:wheelBot2,quad:quadBot2,spot:spotBot,dc:dcBot,ec:ecBot,chip2:chipBot,care:careBot,wash:washBot,drone:droneBot,sat:satBot,pcb:pcbBot}};
}
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches,narrow=innerWidth<760;

/* ================= hero: one large robot, cycling ================= */
(function(){
const canvas=document.getElementById('scene');if(!canvas)return;
const N=narrow?11000:19000;let renderer;try{renderer=new THREE.WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:'high-performance'})}catch(e){return}
const stage=canvas.parentElement;let lastW=0;
function fitStage(force){if(!force&&innerWidth===lastW)return;lastW=innerWidth;const top=stage.getBoundingClientRect().top+scrollY,bar=(document.querySelector('.botbar')||{offsetHeight:56}).offsetHeight+14;
  stage.style.height=Math.round(Math.min(760,Math.max(innerWidth<700?260:320,innerHeight-top-bar)))+'px'}
fitStage(true);addEventListener('resize',()=>fitStage(false));addEventListener('orientationchange',()=>setTimeout(()=>fitStage(true),250));
const H=makeSet(N,false),robots=H.robots,skin=H.skin;
renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.setClearColor(0x000000,0);
const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(30,1,.1,100);
const geo=new THREE.BufferGeometry(),bufA=new Float32Array(N*3),bufB=new Float32Array(N*3);
geo.setAttribute('position',new THREE.BufferAttribute(new Float32Array(N*3),3));
const attA=new THREE.BufferAttribute(bufA,3).setUsage(THREE.DynamicDrawUsage),attB=new THREE.BufferAttribute(bufB,3).setUsage(THREE.DynamicDrawUsage);
geo.setAttribute('aA',attA);geo.setAttribute('aB',attB);
let sd=7;const r2=()=>(sd=(sd*16807)%2147483647)/2147483647;const rr=new Float32Array(N*4);for(let i=0;i<N*4;i++)rr[i]=r2();geo.setAttribute('aR',new THREE.BufferAttribute(rr,4));
const mat=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.NormalBlending,
 uniforms:{uM:{value:0},uT:{value:0},uPx:{value:renderer.getPixelRatio()}},
 vertexShader:`attribute vec3 aA,aB;attribute vec4 aR;uniform float uM,uT,uPx;varying float vA;varying float vHot;
 void main(){float f=clamp((uM-aR.x*.28)/.72,0.,1.);float e=f*f*f*(f*(f*6.-15.)+10.);vec3 base=mix(aA,aB,e);
  vec3 o=normalize(vec3(aR.y-.5,(aR.z-.5)*.8+.15,aR.w-.5)+normalize(aA-vec3(0.,-.3,0.)+1e-3)*.6);float b=sin(3.14159*f);
  float sw=b*(aR.y-.5)*2.2;float cs=cos(sw),sn=sin(sw);vec3 p=base+o*(.9+aR.w*1.4)*b;p.xz=mat2(cs,-sn,sn,cs)*p.xz;
  p+=vec3(sin(uT*.7+aR.y*6.28),sin(uT*.6+aR.z*6.28),sin(uT*.8+aR.w*6.28))*(.003+b*.06);
  vec4 mv=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mv;gl_PointSize=(1.05+aR.w*1.35)*uPx*(7./-mv.z)*(1.-b*.25);
  vA=(.42+.5*aR.z)*(1.-b*.4);vHot=step(.965,aR.x);}`,
 fragmentShader:`varying float vA;varying float vHot;void main(){float d=length(gl_PointCoord-.5);if(d>.5)discard;
  vec3 ink=vec3(.082,.078,.059),hot=vec3(.886,.325,.11);gl_FragColor=vec4(mix(ink,hot,vHot),vA*smoothstep(.5,.28,d));}`});
const pts=new THREE.Points(geo,mat);pts.frustumCulled=false;const group=new THREE.Group();group.add(pts);scene.add(group);
/* auto-framing: each robot's full motion envelope is measured, then the camera is solved so the whole thing fits */
const ENV=[],tmpB=new Float32Array(N*3);
function envelope(i){if(ENV[i])return ENV[i];const ys=[],rs=[];for(let t=0;t<12;t+=.6){skin(robots[i],t,tmpB);for(let k=0;k<N;k+=9){const x=tmpB[k*3],y=tmpB[k*3+1],z=tmpB[k*3+2];ys.push(y);rs.push(Math.hypot(x,z))}}
  ys.sort((a,b)=>a-b);rs.sort((a,b)=>a-b);return ENV[i]={y0:Math.min(-1.62,ys[Math.floor(ys.length*.003)]),y1:ys[Math.floor(ys.length*.997)],r:rs[Math.floor(rs.length*.994)]}}
const V=new THREE.Vector3();
function solve(e,raw){const asp=camera.aspect,mx=asp<1?.92:asp>2.2?.72:.86,my=.86;let yc=(e.y0+e.y1)/2,z=8;
  for(let it=0;it<7;it++){camera.position.set(0,yc+(e.y1-e.y0)*.16,z);camera.lookAt(0,yc,0);camera.updateMatrixWorld();camera.updateProjectionMatrix();
    let xa=0,ya=-9,yb=9;for(let j=0;j<24;j++){const a=j/24*6.2832;for(const y of[e.y0,e.y1]){V.set(Math.cos(a)*e.r,y,Math.sin(a)*e.r).project(camera);xa=Math.max(xa,Math.abs(V.x));ya=Math.max(ya,V.y);yb=Math.min(yb,V.y)}}
    const f=Math.max(xa/mx,(ya-yb)/(2*my));yc+=(ya+yb)/2*Math.tan(15*Math.PI/180)*z*.9;z*=f}
  if(!raw){const zr=solve({y0:-1.62,y1:.75,r:2.1},true).z;if(z<zr){yc=-1.62+(.75+1.62)*.5-.2;z=zr}}
  return{z,yc,lift:(e.y1-e.y0)*.16}}
let cam={z:8,yc:0,lift:.5},camT=cam;
function aim(i){camT=solve(envelope(i))}
function applyCam(){camera.position.set(0,cam.yc+cam.lift,cam.z);camera.lookAt(0,cam.yc,0);camera.updateProjectionMatrix()}
function size(){const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;renderer.setSize(w,h,false);camera.aspect=w/h;
  aim(morphing?rn:ri);cam={...camT};applyCam();draw()}
new ResizeObserver(()=>{if(ready)size()}).observe(canvas);let ready=false;
const LB=[['Six-axis arm','Pick and place'],['Autonomous forklift','Pallet handling'],['SCARA robot','Conveyor-to-tote transfer'],['Autonomous mobile robot','Tote transport'],['Goods-to-person robot','Shelf pod transport'],['Mobile manipulator','Shelf restocking'],['Tugger AMR','Cart towing'],['Delivery robot','Last-mile delivery'],['Delta robot','High-speed picking'],['Humanoid','General tasks'],['Wheeled humanoid','Tote handling'],['Quadruped','Site inspection'],['Two-arm cell','Washing and handling'],['Autonomous drones','Aerial inspection and survey'],['Autonomous satellite','In-orbit operations'],['Embedded compute','Onboard AI computer'],['Silicon chip','AI system-on-chip']];
const idx=document.getElementById('botIdx'),nm=document.getElementById('botName'),use=document.getElementById('botUse');
function label(i){if(!nm)return;nm.textContent=LB[i][0];use.textContent=LB[i][1]}
const HOLD=5.6,MORPH=2.0;let ri=0,rn=0,tm=0,morphing=false,T=0,last=performance.now(),running=false,mx=0,rot=0,paused=false;
function go(i){i=(i+robots.length)%robots.length;if(i===ri&&!morphing)return;if(morphing){bufA.set(bufB);ri=rn}rn=i;morphing=true;tm=0;label(i);aim(i);
  if(reduced){skin(robots[rn],T,bufA);attA.needsUpdate=true;ri=rn;morphing=false;draw()}}
const pv=document.getElementById('prevBot'),nx=document.getElementById('nextBot');
pv&&(pv.onclick=()=>{go((morphing?rn:ri)-1)});nx&&(nx.onclick=()=>{go((morphing?rn:ri)+1)});
addEventListener('pointermove',e=>{mx=e.clientX/innerWidth-.5},{passive:true});
const YAW=[0,-.25,0,.5,.3,0,0,.2,0,0,0,.45,0,0,0,.35,.35];let yaw=0;
function draw(){group.rotation.y=.55+rot+yaw;renderer.render(scene,camera)}
/* component callouts: orange leader lines naming the main parts of the robot on stage */
const CO={0:[[1,[.42,.12,0],'Base'],[3,[0,0,0],'Shoulder joint'],[4,[0,0,0],'Elbow joint'],[5,[0,0,0],'Wrist'],[6,[0,.2,0],'Gripper']],
 1:[[1,'top','Overhead guard'],[7,'c','Mast'],[6,'c','Forks and pallet'],[2,'c','Drive wheel']],
 2:[[1,'top','Column'],[2,'c','Inner arm'],[3,'c','Outer arm'],[4,'c','Quill and gripper']],
 3:[[1,[-.05,.9,0],'Tote'],[1,[.42,.52,.38],'Roller deck'],[1,[.66,.32,0],'Status display'],[1,[.6,.2,.36],'Safety lidar'],[2,[0,0,0],'Drive wheel']],
 4:[[2,'top','Shelf pod'],[2,'c','Fabric bins'],[1,'c','Drive unit']],
 5:[[4,[0,0,0],'Arm shoulder'],[5,[0,0,0],'Elbow'],[7,'c','Gripper'],[9,'c','Tote'],[1,'c','Mobile base']],
 6:[[1,'top','Sensor tower'],[2,'top','Roll cage cart'],[1,'c','Tow tractor'],[4,'c','Drive wheel']],
 7:[[1,[-.4,1.55,-.26],'Safety flag'],[2,[.5,.05,0],'Cargo lid'],[1,[.51,.48,0],'Camera array'],[4,'c','Six-wheel drive']],
 8:[[0,'top','Motor housing'],[1,[0,.32,0],'Parallel arms'],[1,'c','Moving platform']],
 9:[[4,'c','Head and cameras'],[3,'c','Torso'],[7,'c','Hand'],[12,[0,0,0],'Knee actuator'],[13,'c','Foot']],
 10:[[4,'c','Head and cameras'],[3,'c','Torso'],[7,'c','Hand'],[2,'c','Lift column'],[1,'c','Wheeled base']],
 11:[[10,[0,.06,0],'Lidar scanner'],[1,[.53,-.015,0],'Stereo cameras'],[2,[0,0,0],'Hip actuator'],[3,[0,0,0],'Knee'],[3,[0,-.385,0],'Foot']],
 12:[[3,'c','Left arm'],[10,'c','Right arm'],[15,'c','Workpiece'],[16,'c','Spray head']],
 13:[[2,'c','Rotor'],[1,'c','Flight controller'],[1,'low','Landing gear']],
 14:[[2,'c','Solar array'],[1,'c','Satellite bus'],[4,'c','Antenna dish']],
 15:[[1,'c','Cooling fan'],[2,'c','Heatsink'],[4,'c','Compute module'],[5,'c','Carrier board'],[6,'c','Camera'],[7,'c','Lidar']],
 16:[[1,'c','Heat spreader'],[2,'c','Silicon die'],[3,'c','Package substrate'],[4,'c','Solder balls'],[5,'c','Circuit board']]};
const coSvg=document.createElementNS('http://www.w3.org/2000/svg','svg');coSvg.setAttribute('aria-hidden','true');
coSvg.style.cssText='position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none;overflow:visible';
canvas.parentNode.style.position='relative';canvas.parentNode.appendChild(coSvg);
const coV=new THREE.Vector3(),coM=new THREE.Matrix4();
function coAnchor(R,k,spec,st){const bb=R.bone;if(Array.isArray(spec)){coV.set(...spec).applyMatrix4(st[k]);return coV.clone()}
  let sx=0,sy=0,sz=0,n=0,best=null;for(let i=0;i<bb.length;i+=3){if(bb[i]!==k)continue;const x=bufA[i*3],y=bufA[i*3+1],z=bufA[i*3+2];
    if(spec==='c'){sx+=x;sy+=y;sz+=z;n++}else if(spec==='top'){if(!best||y>best[1])best=[x,y,z]}else if(spec==='low'){if(!best||y<best[1])best=[x,y,z]}}
  return best?new THREE.Vector3(...best):n?new THREE.Vector3(sx/n,sy/n,sz/n):null}
let coBox=null,coBoxN=0;
function coBBox(W,Hh,ox,oy){let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;const n=bufA.length/3;for(let i=0;i<n;i+=5){const y=bufA[i*3+1];if(y<-1.5)continue;coV.set(bufA[i*3],y,bufA[i*3+2]).applyMatrix4(group.matrixWorld).project(camera);
  const px=ox+(coV.x+1)/2*W,py=oy+(1-coV.y)/2*Hh;if(px<x0)x0=px;if(px>x1)x1=px;if(py<y0)y0=py;if(py>y1)y1=py}return{x0,x1,y0,y1}}
function callouts(){const L=canvas.clientWidth<560?null:CO[ri];const a=(!morphing&&L)?Math.min(1,Math.max(0,(tm-.8)/.4))*(1-Math.min(1,Math.max(0,(tm-(HOLD-.35))/.35))):0;
  if(a<=0){if(coSvg.childNodes.length)coSvg.innerHTML='';coBox=null;return}
  const W=canvas.clientWidth,Hh=canvas.clientHeight,ox=canvas.offsetLeft,oy=canvas.offsetTop,R=robots[ri],st=R.bones(T);group.updateMatrixWorld();
  if(!coBox||++coBoxN>8){coBoxN=0;const b=coBBox(W,Hh,ox,oy);coBox=coBox?{x0:coBox.x0*.7+b.x0*.3,x1:coBox.x1*.7+b.x1*.3,y0:coBox.y0*.7+b.y0*.3,y1:coBox.y1*.7+b.y1*.3}:b}
  const pts=[];for(const [k,spec,name] of L){const v=coAnchor(R,k,spec,st);if(!v)continue;v.applyMatrix4(group.matrixWorld).project(camera);pts.push({x:ox+(v.x+1)/2*W,y:oy+(1-v.y)/2*Hh,name})}
  const bx=coBox,cx=(bx.x0+bx.x1)/2;pts.sort((p,q)=>p.x-q.x);const half=Math.ceil(pts.length/2);
  const sides={L:pts.slice(0,pts.length-half).sort((p,q)=>p.y-q.y),R:pts.slice(pts.length-half).sort((p,q)=>p.y-q.y)};
  if(sides.L.length===0&&sides.R.length>2){sides.L=sides.R.splice(0,Math.floor(sides.R.length/2))}
  let h='';const fs=W<900?9.5:10.5,cw=fs*.7,gap=fs*2.3,pad=W<900?14:26;
  const need=sd=>sides[sd].length?Math.max(...sides[sd].map(p=>p.name.length*cw))+pad+18:0,roomL=bx.x0-ox,roomR=ox+W-bx.x1;
  if(roomL<need('L')||roomR<need('R')){/* not enough white space at the sides: set the labels in a row above the scene */
    const P=pts.slice().sort((p,q)=>p.x-q.x),n=P.length,top=Math.max(oy+16,bx.y0-24),span=Math.min(W-40,Math.max(bx.x1-bx.x0,n*120)),x0=ox+W/2-span/2;
    P.forEach((p,i)=>{const lx=n===1?ox+W/2:x0+span*i/(n-1),ly=top-(i%2)*(fs*1.9);
      h+=`<circle cx="${p.x}" cy="${p.y}" r="3.2" fill="#fff" stroke="#e2531c" stroke-width="1.6"/><path d="M${p.x} ${p.y-3} L${lx} ${ly+6}" fill="none" stroke="#e2531c" stroke-width="1" stroke-opacity=".85"/>`+
        `<text x="${lx}" y="${ly}" text-anchor="middle" font-family="JetBrains Mono,monospace" font-size="${fs}" letter-spacing=".08em" fill="#e2531c">${p.name.toUpperCase()}</text>`});
    coSvg.style.opacity=a;coSvg.innerHTML=h;return}
  for(const sd of['L','R']){const P=sides[sd];if(!P.length)continue;const dir=sd==='L'?-1:1;
    const tw=Math.max(...P.map(p=>p.name.length*cw*1.08))+8;
    let col=sd==='L'?bx.x0-pad:bx.x1+pad;col=sd==='L'?Math.max(col,ox+tw+14):Math.min(col,ox+W-tw-14);
    const top=Math.max(oy+10,bx.y0),bot=Math.min(oy+Hh-10,bx.y1),ys=P.map(p=>Math.min(bot,Math.max(top,p.y)));
    for(let i=1;i<ys.length;i++)ys[i]=Math.max(ys[i],ys[i-1]+gap);const over=ys[ys.length-1]-bot;if(over>0)for(let i=0;i<ys.length;i++)ys[i]-=over;for(let i=0;i<ys.length;i++)ys[i]=Math.max(ys[i],top+i*gap);
    P.forEach((p,i)=>{const ly=ys[i],ex=col-dir*12;
      h+=`<circle cx="${p.x}" cy="${p.y}" r="3.2" fill="#fff" stroke="#e2531c" stroke-width="1.6"/><path d="M${p.x+dir*3} ${p.y} L${ex} ${ly} H${col}" fill="none" stroke="#e2531c" stroke-width="1" stroke-opacity=".9"/>`+
        `<text x="${col+dir*6}" y="${ly+3.5}" text-anchor="${sd==='L'?'end':'start'}" font-family="JetBrains Mono,monospace" font-size="${fs}" letter-spacing=".08em" fill="#e2531c">${p.name.toUpperCase()}</text>`})}
  coSvg.style.opacity=a;coSvg.innerHTML=h}

function frame(now){if(!running)return;const dt=Math.min(.05,(now-last)/1000);last=now;T+=dt;tm+=dt;
  if(!morphing&&!paused&&tm>HOLD)go(ri+1);
  skin(robots[ri],T,bufA);attA.needsUpdate=true;
  if(morphing){skin(robots[rn],T,bufB);attB.needsUpdate=true;const x=Math.min(1,tm/MORPH);mat.uniforms.uM.value=x;if(x>=1){bufA.set(bufB);ri=rn;morphing=false;tm=0;mat.uniforms.uM.value=0}}
  {const k=.045;yaw+=(YAW[morphing?rn:ri]-yaw)*.03;cam.z+=(camT.z-cam.z)*k;cam.yc+=(camT.yc-cam.yc)*k;cam.lift+=(camT.lift-cam.lift)*k;applyCam()}mat.uniforms.uT.value=T;rot+=(mx*.3+Math.sin(T*.16)*.2-rot)*.03;draw();callouts();requestAnimationFrame(frame)}
function setRun(v){if(reduced){draw();return}if(v&&!running){running=true;last=performance.now();requestAnimationFrame(frame)}else if(!v)running=false}
let vis=true;new IntersectionObserver(es=>{vis=es[0].isIntersecting;setRun(vis&&!document.hidden)}).observe(canvas);
document.addEventListener('visibilitychange',()=>setRun(vis&&!document.hidden));
ready=true;size();skin(robots[0],0,bufA);attA.needsUpdate=true;label(0);draw();setRun(true);
window.__hs={robot:i=>{ri=i;rn=i;morphing=false;tm=0;mat.uniforms.uM.value=0;aim(i);cam={...camT};yaw=YAW[i];applyCam();skin(robots[i],T,bufA);attA.needsUpdate=true;label(i);draw()},time:v=>{T=v},dbg:()=>JSON.stringify({cam,camT,env:ENV.map(e=>e&&{y0:+e.y0.toFixed(2),y1:+e.y1.toFixed(2),r:+e.r.toFixed(2)}),ri,rn,asp:camera.aspect})};
})();

/* ================= tiles: small stipple renders, drawn on 2D canvases ================= */
(function(){
const cvs=[...document.querySelectorAll('canvas.mini')];if(!cvs.length)return;
function mkSet(n){const TS=makeSet(n,true),buf=new Float32Array(n*3),alpha=new Float32Array(n),hot=new Uint8Array(n);let sd=3;const r2=()=>(sd=(sd*16807)%2147483647)/2147483647;for(let i=0;i<n;i++){alpha[i]=.35+r2()*.5;hot[i]=r2()>.965?1:0}return{n,TS,buf,alpha,hot}}
const small=mkSet(narrow?1700:2600),bigSet=cvs.some(c=>c.classList.contains('big'))?mkSet(narrow?7000:11000):null;
let sd=9;const r2=()=>(sd=(sd*16807)%2147483647)/2147483647;
const pitch=.3,cp=Math.cos(pitch),sp=Math.sin(pitch);let cy=Math.cos(.62),sy=Math.sin(.62);const setYaw=y=>{cy=Math.cos(y);sy=Math.sin(y)};
const proj=(x,y,z,o)=>{const X=x*cy+z*sy,Z=-x*sy+z*cy;o[0]=X;o[1]=-(y*cp+Z*sp)};
const tiles=cvs.map(cv=>{const S=cv.classList.contains('big')?bigSet:small,{n,TS,buf}=S,R=TS.named[cv.dataset.bot];if(!R)return null;const yw=parseFloat(cv.dataset.yaw||'.62');setYaw(yw);const xs=[],ys=[],o=[0,0];
  for(let t=0;t<14;t+=.7){TS.skin(R,t,buf);for(let i=0;i<n;i+=5){if(buf[i*3+1]<-1.5)continue;proj(buf[i*3],buf[i*3+1],buf[i*3+2],o);xs.push(o[0]);ys.push(o[1])}}
  xs.sort((a,b)=>a-b);ys.sort((a,b)=>a-b);const q=(a,p)=>a[Math.floor(a.length*p)];
  return{cv,R,S,yw,ctx:cv.getContext('2d'),bx:[q(xs,.015),q(xs,.985)],by:[q(ys,.002),q(ys,.996)],vis:false,t:r2()*10}});
function resize(){tiles.forEach(T=>{if(!T||!T.cv.clientWidth)return;const d=Math.min(devicePixelRatio,2),w=T.cv.clientWidth,h=T.cv.clientHeight;T.cv.width=w*d;T.cv.height=h*d;T.d=d;
  const sx=(w*d*(T.S===bigSet?.78:.86))/(T.bx[1]-T.bx[0]),sy=(h*d*.84)/(T.by[1]-T.by[0]);T.s=Math.min(sx,sy);T.ox=w*d/2-(T.bx[0]+T.bx[1])/2*T.s;T.oy=h*d/2-(T.by[0]+T.by[1])/2*T.s;paint(T)})}
const o=[0,0];
function paint(T){const {n,TS,buf,alpha,hot}=T.S,c=T.ctx,W=T.cv.width,Hh=T.cv.height,f=T.S===bigSet?Math.min(1,Math.sqrt(W*Hh/(T.d*T.d*620*340))):1,dot=(T.S===bigSet?1.35:1.15)*T.d*(.72+.28*f),fa=.6+.4*f,ha=.9*(.4+.6*f),hs=f<.8?3:1;c.clearRect(0,0,W,Hh);setYaw(T.yw);TS.skin(T.R,T.t,buf);
  c.fillStyle='#15140f';for(let i=0;i<n;i++){if(hot[i])continue;proj(buf[i*3],buf[i*3+1],buf[i*3+2],o);c.globalAlpha=(buf[i*3+1]<-1.5?alpha[i]*.3:alpha[i])*fa;c.fillRect(o[0]*T.s+T.ox,o[1]*T.s+T.oy,dot,dot)}
  c.fillStyle='#e2531c';for(let i=0;i<n;i++){if(!hot[i]||i%hs)continue;proj(buf[i*3],buf[i*3+1],buf[i*3+2],o);c.globalAlpha=ha;c.fillRect(o[0]*T.s+T.ox,o[1]*T.s+T.oy,dot,dot)}c.globalAlpha=1}
const io=new IntersectionObserver(es=>es.forEach(e=>{const T=tiles.find(x=>x&&x.cv===e.target);if(T)T.vis=e.isIntersecting}),{rootMargin:'80px'});
tiles.forEach(T=>T&&io.observe(T.cv));new ResizeObserver(resize).observe(document.body);resize();addEventListener('hs-relayout',()=>requestAnimationFrame(resize));
let last=performance.now(),acc=0;
function loop(now){const dt=Math.min(.1,(now-last)/1000);last=now;acc+=dt;if(acc>=1/30&&!document.hidden){tiles.forEach(T=>{if(T&&T.vis&&T.cv.offsetParent&&(!T.cv.classList.contains('cv-c')||T.cv.classList.contains('on'))){if(!T.cv.width)resize();T.t+=acc;paint(T)}});acc=0}requestAnimationFrame(loop)}
if(!reduced)requestAnimationFrame(loop);
})();

/* ================= quote: particles assemble a certificate frame and seal around the form ================= */
(function(){
const sec=document.getElementById('quote'),cv=document.getElementById('qcv'),card=document.querySelector('.qcard');if(!sec||!cv||!card)return;
const ctx=cv.getContext('2d');const M=narrow?2400:4400;let P=[],d=1,started=false,t0=0,raf=0,vis=false;
let sd=5;const r2=()=>(sd=(sd*16807)%2147483647)/2147483647;
let MK=null;  /* the Hardsurance mark, sampled from the header logo */
(function(){const s=document.querySelector('.top .logo svg');if(!s)return;const c=s.cloneNode(true),W=240,H=Math.round(240*390/512);c.setAttribute('width',W);c.setAttribute('height',H);c.setAttribute('xmlns','http://www.w3.org/2000/svg');
  const im=new Image();im.onload=()=>{const o=document.createElement('canvas');o.width=W;o.height=H;const g=o.getContext('2d');g.drawImage(im,0,0);const D=g.getImageData(0,0,W,H).data,pts=[];
    for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(D[(y*W+x)*4+3]>150){const vx=x/W*512,vy=y/H*390;pts.push([(x-W/2)/(W/2),(y-H*256/390)/(W/2),Math.hypot(vx-256,vy-256)<40?1:0])}
    MK=pts;layout()};im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(c.outerHTML.replace(/currentColor/g,'#000'))})();
function targets(){const sr=sec.getBoundingClientRect(),cr=card.getBoundingClientRect();const x0=cr.left-sr.left,y0=cr.top-sr.top,w=cr.width,h=cr.height,rad=18;
  const per=(off)=>{const X=x0-off,Y=y0-off,W=w+off*2,Hh=h+off*2,r=rad+off;const L=2*(W+Hh-4*r)+2*Math.PI*r;let s=r2()*L;
    const segs=[[W-2*r,(u)=>[X+r+u,Y]],[Math.PI*r/2,(u)=>{const a=-Math.PI/2+u/r;return[X+W-r+Math.cos(a)*r,Y+r+Math.sin(a)*r]}],[Hh-2*r,(u)=>[X+W,Y+r+u]],[Math.PI*r/2,(u)=>{const a=u/r;return[X+W-r+Math.cos(a)*r,Y+Hh-r+Math.sin(a)*r]}],
      [W-2*r,(u)=>[X+W-r-u,Y+Hh]],[Math.PI*r/2,(u)=>{const a=Math.PI/2+u/r;return[X+r+Math.cos(a)*r,Y+Hh-r+Math.sin(a)*r]}],[Hh-2*r,(u)=>[X,Y+Hh-r-u]],[Math.PI*r/2,(u)=>{const a=Math.PI+u/r;return[X+r+Math.cos(a)*r,Y+r+Math.sin(a)*r]}]];
    for(const[len,f]of segs){if(s<=len)return f(s);s-=len}return[X,Y]};
  const R=narrow?42:54,sx=x0+w/2,sy=y0;
  return P.map((p,i)=>{const k=p.k;p.mk=0;p.ring=null;if(k<.42)return per(14);if(k<.62)return per(24);
    if(k<.665){const a=r2()*6.2832,rr=R+(r2()-.5)*1.2;p.ring={a,rr,cx:sx,cy:sy,dir:1};return[sx+Math.cos(a)*rr,sy+Math.sin(a)*rr]}
    if(k>=.9&&k<.93){let a=r2()*6.2832;a=Math.floor(a/.21)*.21+r2()*.13;const rr=R*1.24+(r2()-.5)*1.2;p.ring={a,rr,cx:sx,cy:sy,dir:-1};return[sx+Math.cos(a)*rr,sy+Math.sin(a)*rr]}
    if(k<.9){if(!MK){const a=r2()*6.2832;return[sx+Math.cos(a)*R,sy+Math.sin(a)*R]}const q=MK[Math.floor(r2()*MK.length)];p.mk=1;return[sx+q[0]*R*.7,sy+q[1]*R*.7]}
    const a=r2()*6.2832,rr=Math.sqrt(r2());return[x0+w/2+Math.cos(a)*rr*(w*.75),y0+h/2+Math.sin(a)*rr*(h*.8)]})}
function layout(){d=Math.min(devicePixelRatio,2);cv.width=sec.clientWidth*d;cv.height=sec.clientHeight*d;
  if(!P.length)for(let i=0;i<M;i++)P.push({k:r2(),sx:r2()*sec.clientWidth,sy:r2()*sec.clientHeight,del:r2()*.5,a:.35+r2()*.5,hot:r2()>.94});
  const T=targets();P.forEach((p,i)=>{p.tx=T[i][0];p.ty=T[i][1]});draw(started?99:0)}
function draw(t){ctx.clearRect(0,0,cv.width,cv.height);const rot=t*.15;
  for(const p of P){const f=reduced?1:Math.min(1,Math.max(0,(t-p.del)/1.6)),e=f<.5?4*f*f*f:1-Math.pow(-2*f+2,3)/2;
    let x=p.sx+(p.tx-p.sx)*e,y=p.sy+(p.ty-p.sy)*e;
    if(p.ring&&!reduced){const g=p.ring,an=g.a+g.dir*t*.32,rx=g.cx+Math.cos(an)*g.rr,ry=g.cy+Math.sin(an)*g.rr;x=p.sx+(rx-p.sx)*e;y=p.sy+(ry-p.sy)*e}
    else if(f>=1&&!p.mk){x+=Math.sin(t*.8+p.k*40)*.5;y+=Math.cos(t*.7+p.k*31)*.5}
    const seal=(p.k>=.62&&p.k<.9)||!!p.ring;ctx.globalAlpha=p.k>=.9?p.a*.35:p.mk?.92:seal?Math.min(1,p.a+.25):p.a;ctx.fillStyle=p.hot&&!seal?'#e2531c':'#15140f';const z=(p.mk?1.45:seal?1.4:1.3)*d;ctx.fillRect(x*d,y*d,z,z)}ctx.globalAlpha=1}
function loop(now){if(!vis)return;const t=(now-t0)/1000;draw(t);raf=requestAnimationFrame(loop)}
new IntersectionObserver(es=>{vis=es[0].isIntersecting;if(vis){if(!started){started=true;t0=performance.now()}if(!reduced)raf=requestAnimationFrame(loop);else draw(99)}else cancelAnimationFrame(raf)},{threshold:.25}).observe(sec);
new ResizeObserver(layout).observe(sec);layout();
})();

