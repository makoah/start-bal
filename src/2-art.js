// ---------- wereld en projectie ----------
const F=430,D=13,CH=8,HY=-60,WX=4,ZB=13.5,WHT=3,LEN=12,NZ=6,NETH=.92,SVC=9.3;
const proj=(x,y,z)=>{const s=F/(z+D);return[160+x*s,HY+(CH-y)*s,s]};
const hex=h=>[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)];
const q9=v=>clamp(Math.round(v/36.43),0,7)*36.43|0; // 3 bits per kleur, net als toen
const u32=(r,gg,b)=>(255<<24|q9(b)<<16|q9(gg)<<8|q9(r))>>>0;
const rampc=new Map();
function ramp(h){let r=rampc.get(h);if(!r){const c=hex(h),m=(t,k)=>u32(...c.map((v,i)=>lerp(v,t[i],k)));r=[m([255,250,220],.38),m([0,0,0],0),m([40,16,70],.42)];rampc.set(h,r)}return r}

// ---------- sprites: gevormde ledematen met licht van linksboven ----------
let bw=0,bh=0,px=new Uint32Array(1),INK=u32(30,16,40);
const bufs={};let cur;
function begin(w,h){const k=w+'x'+h;cur=bufs[k]||(bufs[k]=(()=>{const c=mk(w,h),x=c.getContext('2d'),im=x.createImageData(w,h);return{c,x,im,p:new Uint32Array(im.data.buffer)}})());px=cur.p;bw=w;bh=h;px.fill(0)}
function cap(x1,y1,r1,x2,y2,r2,rp,ol){
  if(ol){cap(x1,y1,r1+ol,x2,y2,r2+ol,[INK,INK,INK])}
  const m=Math.max(r1,r2)+1,x0=Math.max(0,Math.min(x1,x2)-m|0),X=Math.min(bw-1,Math.max(x1,x2)+m),y0=Math.max(0,Math.min(y1,y2)-m|0),Y=Math.min(bh-1,Math.max(y1,y2)+m),dx=x2-x1,dy=y2-y1,L=dx*dx+dy*dy||1e-6;
  for(let y=y0;y<=Y;y++)for(let x=x0;x<=X;x++){const t=clamp(((x-x1)*dx+(y-y1)*dy)/L,0,1),ex=x-x1-dx*t,ey=y-y1-dy*t,r=r1+(r2-r1)*t,d=ex*ex+ey*ey;if(d<=r*r){const s=(ex*.55+ey*.6)/r;px[y*bw+x]=rp[s<-.36?0:s<.3?1:2]}}}
function ell(cx,cy,rx,ry,a,rp,flat){const R=Math.max(rx,ry)+1,ca=Math.cos(a),sa=Math.sin(a);
  for(let y=Math.max(0,cy-R|0);y<=Math.min(bh-1,cy+R);y++)for(let x=Math.max(0,cx-R|0);x<=Math.min(bw-1,cx+R);x++){const ex=x-cx,ey=y-cy,u=(ex*ca+ey*sa)/rx,v=(-ex*sa+ey*ca)/ry;if(u*u+v*v<=1){const s=(ex*.55+ey*.6)/R;px[y*bw+x]=flat!==undefined?rp[flat]:rp[s<-.3?0:s<.34?1:2]}}}
function box(cx,cy,hw,hh,a,c){const R=Math.hypot(hw,hh)+1,ca=Math.cos(a),sa=Math.sin(a);
  for(let y=Math.max(0,cy-R|0);y<=Math.min(bh-1,cy+R);y++)for(let x=Math.max(0,cx-R|0);x<=Math.min(bw-1,cx+R);x++){const ex=x-cx,ey=y-cy;if(Math.abs(ex*ca+ey*sa)<=hw&&Math.abs(-ex*sa+ey*ca)<=hh)px[y*bw+x]=c}}
function dot(x,y,w,h,c){x=Math.round(x);y=Math.round(y);for(let j=0;j<h;j++)for(let i=0;i<w;i++)if(x+i>=0&&x+i<bw&&y+j>=0&&y+j<bh)px[(y+j)*bw+x+i]=c}
function outline(){const s=px.slice();for(let y=0;y<bh;y++)for(let x=0;x<bw;x++){const i=y*bw+x;if(!s[i]&&((x&&s[i-1])||(x<bw-1&&s[i+1])||(y&&s[i-bw])||(y<bh-1&&s[i+bw])))px[i]=INK}}

const CH_=[
 {n:'Mik Ordie',kn:'Mik',st:'Kamer 1, eind van de gang',q:'Startbal! Ben je er klaar voor?',v:4,k:3,c:3,skin:'#f5c8a2',hair:'#7a4a26',hs:'halflang',top:'#d8333f',top2:'#f4f4ee',bot:'#3a5a9c',bg:'#3a6ea5'},
 {n:'Brakoah',st:'Kamer 2, naast de trap',q:'Nog één potje dan. De laatste.',v:3,k:4,c:3,skin:'#d49268',hair:'#1a1420',hs:'flat',top:'#2a2c48',top2:'#ff8a2a',bot:'#ece6d6',bg:'#a8642c'},
 {n:'Femke',st:'Diergeneeskunde, 3e jaar',q:'Ik ben al bij de bal. Jij ook?',v:5,k:2,c:3,skin:'#f7c9a4',hair:'#c4431f',hs:'staart',top:'#17a08c',bot:'#24324f',fem:1,bg:'#8c3b2c'},
 {n:'Dewi',st:'Industrieel Ontwerpen, 2e jaar',q:'Ik raak de brievenbus op tien meter.',v:3,k:2,c:5,skin:'#d79d68',hair:'#1c1626',hs:'bob',top:'#f0c62c',bot:'#b5354f',fem:1,bg:'#4d4388'},
 {n:'Bram',st:'Scheikunde, 5e jaar',q:'Niet aan mijn jas komen. Echt niet.',v:3,k:3,c:4,skin:'#f3c6a0',hair:'#7a4a24',hs:'warrig',top:'#f4f6fa',jas:1,bot:'#5a6a86',glas:1,bg:'#6a7f94'},
 {n:'Joyce',st:'Rechten, 4e jaar',q:'Artikel 1: ik win.',v:2,k:4,c:4,skin:'#8c5634',hair:'#241418',hs:'afro',top:'#8a3fb0',bot:'#f0ead8',fem:1,band:'#f0c62c',bg:'#b07a2c'},
 {n:'Thijs',st:'Filosofie, 8e jaar',q:'Bestaat de bal als niemand slaat?',v:4,k:2,c:4,skin:'#f0bf96',hair:'#8f6a3a',hs:'lang',beard:'#8f6a3a',top:'#a33a4a',jas:1,bot:'#a33a4a',bare:1,bg:'#3f5f5c'},
 {n:'Ruud',st:'Huisoudste, 14e jaar',q:'Eerst winnen, dan pas de afwas.',v:4,k:5,c:4,skin:'#e9a982',hair:'#4a3830',hs:'kaal',snor:'#4a3830',top:'#f0ece0',hemd:1,bot:'#c22f3a',lang:1,breed:1,bg:'#2c2438'}];

const ik=(a,b,l1,l2,s)=>{let dx=b[0]-a[0],dy=b[1]-a[1],d=Math.hypot(dx,dy)||1e-4;const m=(l1+l2)*.995;if(d>m){b=[a[0]+dx/d*m,a[1]+dy/d*m];dx=b[0]-a[0];dy=b[1]-a[1];d=m}const x=(l1*l1-l2*l2+d*d)/(2*d),h=Math.sqrt(Math.max(0,l1*l1-x*x))*s;return[[a[0]+dx/d*x-dy/d*h,a[1]+dy/d*x+dx/d*h],b]};
const armIk=(a,b,q)=>{let dx=b[0]-a[0],dy=b[1]-a[1],d=Math.hypot(dx,dy)||1e-4;if(d>.545){b=[a[0]+dx/d*.545,a[1]+dy/d*.545];dx=b[0]-a[0];dy=b[1]-a[1];d=.545}const l=Math.min(.28,d*.6),h=Math.sqrt(Math.max(0,l*l-d*d/4)),mx=a[0]+dx/2,my=a[1]+dy/2,e=[1,-1].map(s=>[mx-dy/d*h*s,my+dx/d*h*s]),c=p=>p[1]-q*p[0]*.8;return[c(e[0])<c(e[1])?e[0]:e[1],b]};
const kf=(t,a,b,c)=>{const e=x=>x*x*(3-2*x);return t<.5?a.map((v,i)=>lerp(v,b[i],e(t*2))):b.map((v,i)=>lerp(v,c[i],e(t*2-1)))};

// figuur tekenen: back=true is op de rug gezien (voorste speler)
function figure(ctx,ch,o,sx,sy,s,back){
  const w=Math.ceil(3.2*s)|1,h=Math.ceil(3*s);begin(w,h);
  const ox=w/2,oy=h-Math.ceil(.16*s)-1,X=x=>ox+x*s,Y=y=>oy-y*s,m=back?1:-1,ol=s>25?.9:.55;
  const mx=o.mx||0,mv=o.mv||0,ph=o.run||0,act=o.act||'ready',t=o.t||0,sd=o.sd||m,tm=o.time||0;
  const sk=ramp(ch.skin),ha=ramp(ch.hair),tp=ramp(ch.top),bt=ramp(ch.bot),br=ch.breed?1.22:1,fm_=ch.fem?.92:1;
  let cr=act==='win'?.02:act==='lose'?.06:act==='toss'||act==='serve'?.03:act==='sit'?.46:.12+Math.sin(tm*5)*.015*(1-mv);
  let jy=act==='win'?Math.abs(Math.sin(tm*7))*.22:act==='serve'?Math.sin(Math.min(1,t)*Math.PI)*.12:0;
  const lean=mx*.1*mv+(act==='swing'?sd*.07*(1-t):0),hip=[lean*.3,.93-cr+jy+Math.abs(Math.sin(ph))*.03*mv],cY=hip[1]+.42,chst=[lean,cY],hd=[lean*1.4+(act==='lose'?.03:0),cY+(act==='lose'?.31:.37)];
  // benen
  const A=Math.abs(mx),lx=act==='sit'?.16:lerp(.2,.1,mv*(1-A)),feet=[-1,1].map((q,i)=>{const a=ph+(i?Math.PI:0);return act==='sit'?[q*.17,jy+.1]:[q*lerp(lx,.05,mv*A)+Math.sin(a)*.34*mv*A*Math.sign(mx||1)+lean*.4,jy+Math.max(0,Math.cos(a))*(A>.5?.16:.26)*mv]});
  const leg=i=>{const q=i?1:-1,hp=[hip[0]+q*.1*br,hip[1]],[kn,ft]=ik(hp,[feet[i][0],feet[i][1]+.07],.45,.43,A>.5&&mv>.3?Math.sign(mx)*1:q);
    const lr=ch.lang?bt:sk;cap(X(kn[0]),Y(kn[1]),.068*s,X(ft[0]),Y(ft[1]),.05*s,lr,ol);
    if(!ch.lang&&!ch.bare)cap(X(lerp(kn[0],ft[0],.72)),Y(lerp(kn[1],ft[1],.72)),.056*s,X(ft[0]),Y(ft[1]),.056*s,ramp('#f4f4f4'));
    cap(X(hp[0]),Y(hp[1]),.1*br*s,X(lerp(hp[0],kn[0],ch.lang?1:.72)),Y(lerp(hp[1],kn[1],ch.lang?1:.72)),.085*br*s,bt,ol);
    if(!ch.lang)cap(X(lerp(hp[0],kn[0],.8)),Y(lerp(hp[1],kn[1],.8)),.072*s,X(kn[0]),Y(kn[1]),.066*s,sk);
    const sh=ch.bare?sk:ramp(i%2?'#e9e9ee':'#e9e9ee');cap(X(ft[0]-.02),Y(ft[1]-.02),.058*s,X(ft[0]+(back?.02*q:.05*q)),Y(ft[1]-.035),.062*s,sh,ol)};
  // armen
  let Hn,On,ra;
  if(act==='swing'){const c=clamp((o.by||1)-cY,-.62,.5);const R=kf(t,[.5,.08,.95],[.56,clamp(c,-.5,.35),.05+clamp(c,-.5,.3)*.9],[-.26,.22,2.2]);Hn=[lean+sd*R[0],cY+R[1]];ra=sd>0?R[2]:Math.PI-R[2];On=sd===m?[lean-m*lerp(.16,.44,Math.min(1,t*2)),cY-.1]:[lean-m*lerp(.3,.42,Math.min(1,t*2)),cY-lerp(.2,.36,Math.min(1,t*2))]}
  else if(act==='smash'||act==='serve'){const R=kf(t,[.3,.26,-1.3],[.1,.56,1.55],[-.34,-.28,3.7]);Hn=[lean+m*R[0],cY+R[1]];ra=m>0?R[2]:Math.PI-R[2];On=[lean-m*lerp(.16,.3,t),cY+lerp(.52,-.25,Math.min(1,t*1.6))]}
  else if(act==='toss'){const k=Math.min(1,t*3.2);Hn=[lean+m*lerp(.2,.32,k),cY+lerp(-.2,.22,k)];ra=m>0?lerp(1,-1.1,k):Math.PI-lerp(1,-1.1,k);On=[lean-m*.17,cY+lerp(-.22,.56,k)]}
  else if(act==='win'){Hn=[m*.34,cY+.5+Math.sin(tm*14)*.04];ra=Math.PI/2-m*.3;On=[-m*.34,cY+.5]}
  else if(act==='lose'){Hn=[m*.26,cY-.55];ra=-Math.PI/2+m*.25;On=[-m*.25,cY-.56]}
  else if(act==='sit'){Hn=[m*.2,cY-.36];ra=0;On=[-m*.22,cY-.36]}
  else{const b=Math.sin(tm*5)*.02,sw=Math.sin(ph)*.12*mv;Hn=[lean+m*.4+sw,cY-.17+b];ra=Math.PI/2-m*(.42+Math.sin(tm*2.5)*.1);On=[lean-m*.2-sw,cY-.22+b]}
  const arm=(q,h_)=>{const sh=[chst[0]+q*.19*br,cY+.05],[e,hh]=armIk(sh,h_,q);const bare=ch.hemd;
    cap(X(e[0]),Y(e[1]),.05*br*s,X(hh[0]),Y(hh[1]),.042*s,ch.jas?tp:sk,ol);cap(X(sh[0]),Y(sh[1]),.078*br*s,X(lerp(sh[0],e[0],ch.jas?1:.7)),Y(lerp(sh[1],e[1],ch.jas?1:.7)),.066*br*s,bare?sk:tp,ol);
    if(!ch.jas)cap(X(lerp(sh[0],e[0],.75)),Y(lerp(sh[1],e[1],.75)),.054*br*s,X(e[0]),Y(e[1]),.05*br*s,sk);ell(X(hh[0]),Y(hh[1]),.055*s,.055*s,0,sk);return hh};
  const racketArm=()=>{const hh=arm(m,Hn);if(!o.norac)racket(X(hh[0]),Y(hh[1]),-ra,s,ol,o.gold);ell(X(hh[0]),Y(hh[1]),.055*s,.055*s,0,sk)};
  const otherArm=()=>{const hh=arm(-m,On);if(o.hold)ballAt(X(hh[0]),Y(hh[1]+.06),s)};
  const torso=()=>{cap(X(chst[0]-.1*br),Y(cY),.135*s,X(hip[0]-.06*br),Y(hip[1]+.06),.115*s,tp,ol);cap(X(chst[0]+.1*br),Y(cY),.135*s,X(hip[0]+.06*br),Y(hip[1]+.06),.115*s,tp,ol);cap(X(chst[0]-.1*br),Y(cY),.135*s*fm_,X(hip[0]),Y(hip[1]+.05),.14*s*br,tp);cap(X(chst[0]+.07*br),Y(cY-.01),.14*s,X(hip[0]+.03),Y(hip[1]+.05),.13*s*br,tp);
    if(ch.top2)box(X(lerp(hip[0],chst[0],.55)),Y(lerp(hip[1],cY,.6)),.2*s,.045*s,0,ramp(ch.top2)[1]);
    if(ch.jas){cap(X(hip[0]-.05),Y(hip[1]),.15*s,X(hip[0]-.08),Y(hip[1]-.3),.14*s,tp,ol);cap(X(hip[0]+.05),Y(hip[1]),.15*s,X(hip[0]+.08),Y(hip[1]-.3),.14*s,tp,ol);cap(X(hip[0]),Y(hip[1]+.1),.17*s,X(hip[0]),Y(hip[1]-.28),.17*s,tp);
      if(!back)dot(X(hip[0]),Y(cY+.05),Math.max(1,.02*s),.74*s|0,tp[2]);if(ch.bare)box(X(hip[0]),Y(hip[1]+.1),.21*s,.035*s,0,ramp('#f0e2c0')[1])}
    else if(!ch.lang)box(X(hip[0]),Y(hip[1]),.17*s*br,.03*s,0,bt[1]);
    if(ch.hemd&&s>25){dot(X(chst[0]-.15*br),Y(cY+.13),Math.max(1,.05*s),.1*s|0,tp[0]);dot(X(chst[0]+.1*br),Y(cY+.13),Math.max(1,.05*s),.1*s|0,tp[0])}};
  const R=.172*s,hx=X(hd[0]),hy=Y(hd[1]+.06);
  const krul=(l,r)=>{for(const[a,b]of l){if(s>25)ell(hx+a*R,hy+b*R,R*r+.7,R*r+.7,0,[INK,INK,INK])}for(const[a,b]of l)ell(hx+a*R,hy+b*R,R*r,R*r,0,ha)};
  const flat=()=>{const tp_=hy-R*1.55,bt_=hy-R*.5,w_=R*1.08;for(let y=Math.round(tp_);y<=bt_;y++){const k=(y-tp_)/(bt_-tp_),hw=w_*lerp(1.04,.97,k);for(let x=Math.round(hx-hw);x<=hx+hw;x++)dot(x,y,1,1,ha[k<.16||x<hx-hw*.72?0:x>hx+hw*.55?2:1])}};
  const head=()=>{const lk=o.look||0;
    if(back)cap(X(chst[0]),Y(cY+.1),.065*s,hx,hy,.06*s,sk);
    if(!back){if(ch.hs==='lang')cap(hx,hy,R*1.14,hx,hy+R*1.25,R*1.1,ha,ol);if(ch.hs==='bob')cap(hx,hy,R*1.16,hx,hy+R*.45,R*1.14,ha,ol);if(ch.hs==='staart')cap(hx+R*.7,hy-R*.4,R*.35,hx+R*1.25+mx*-3*mv,hy+R*.9,R*.28,ha,ol);if(ch.hs==='afro')ell(hx,hy-R*.35,R*1.55,R*1.4,0,ha);if(ch.hs==='halflang'){cap(hx,hy-R*.2,R*1.2,hx,hy+R*.75,R*1.2,ha,ol);krul([[-1.2,-.5],[1.2,-.5],[-1.35,.1],[1.35,.1],[-1.35,.7],[1.35,.7],[-1.1,1.25],[1.1,1.25]],.42)}}
    if(!back)cap(X(chst[0]),Y(cY+.08),.062*s,hx,hy,.06*s,[sk[1],sk[2],sk[2]]);
    cap(hx,hy-R*.1,R+ol,hx,hy+R*.16,R*.94+ol,[INK,INK,INK]);cap(hx,hy-R*.1,R,hx,hy+R*.16,R*.94,sk);
    if(back){ // achterhoofd
      if(ch.hs==='kaal'){cap(hx-R*.5,hy+R*.45,R*.48,hx+R*.5,hy+R*.45,R*.48,ha)}
      else if(ch.hs==='afro'){ell(hx,hy-R*.3,R*1.6+ol,R*1.45+ol,0,[INK,INK,INK]);ell(hx,hy-R*.3,R*1.6,R*1.45,0,ha)}
      else if(ch.hs==='halflang'){cap(hx,hy-R*.2,R*1.15,hx,hy+R*.9,R*1.1,ha,ol);krul([[-.7,-.95],[.1,-1.15],[.8,-.85],[-1.2,-.3],[1.2,-.3],[-1.25,.35],[1.25,.35],[-.5,-.3],[.4,-.4],[-1.05,1],[1.05,1],[-.1,.35],[-.6,.85],[.5,.8],[0,1.45],[-.65,1.5],[.65,1.5]],.4)}
      else if(ch.hs==='flat'){cap(hx,hy-R*.3,R*1.04,hx,hy+R*.3,R*.9,ha);flat()}
      else if(ch.hs==='lang'){cap(hx,hy-R*.15,R*1.16,hx,hy+R*1.5,R*1.02,ha,ol)}
      else if(ch.hs==='bob'){cap(hx,hy-R*.15,R*1.16,hx,hy+R*.5,R*1.12,ha,ol)}
      else{cap(hx,hy-R*.2,R*1.08,hx,hy+R*.25,R*.9,ha);if(ch.hs==='staart')cap(hx,hy-R*.2,R*.42,hx-mx*R*1.4*mv+Math.sin(ph)*R*.3,hy+R*1.7,R*.24,ha,ol);if(ch.hs==='krul')for(const[a,b]of[[-.8,-.6],[.8,-.6],[0,-1],[-.9,.1],[.9,.1]])ell(hx+a*R,hy+b*R,R*.42,R*.42,0,ha);if(ch.hs==='warrig')for(const[a,b]of[[-.7,-1],[.1,-1.25],[.8,-.9]])cap(hx+a*R*.6,hy+b*R*.6,R*.4,hx+a*R*1.2,hy+b*R*1.1,R*.12,ha)}}
    else{const ex=R*.42,u=s>25?Math.max(1,Math.round(s*.032)):1,dy=hy+R*.12;
      if(ch.beard){cap(hx-R*.5,hy+R*.62,R*.42,hx+R*.5,hy+R*.62,R*.42,ramp(ch.beard));if(ch.hs==='lang')cap(hx,hy+R*.8,R*.5,hx,hy+R*1.35,R*.3,ramp(ch.beard))}
      if(ch.hs==='kaal'){ell(hx-R*.95,hy+R*.1,R*.22,R*.42,0,ha);ell(hx+R*.95,hy+R*.1,R*.22,R*.42,0,ha)}
      else if(ch.hs==='halflang')krul([[-.75,-.8],[-.2,-1.05],[.4,-1],[.85,-.7],[-1.05,-.3],[1.08,-.25],[-1.15,.3],[1.15,.3],[-1.1,.85],[1.1,.85]],.36);
      else if(ch.hs==='flat'){cap(hx-R*.95,hy-R*.5,R*.16,hx-R*.97,hy+R*.1,R*.12,ha);cap(hx+R*.95,hy-R*.5,R*.16,hx+R*.97,hy+R*.1,R*.12,ha);flat()}
      else if(ch.hs==='bob'){cap(hx-R*.75,hy-R*.65,R*.5,hx+R*.75,hy-R*.65,R*.5,ha);cap(hx-R*.98,hy-R*.5,R*.28,hx-R*1.0,hy+R*.6,R*.24,ha);cap(hx+R*.98,hy-R*.5,R*.28,hx+R*1.0,hy+R*.6,R*.24,ha)}
      else if(ch.hs==='lang'){cap(hx-R*.55,hy-R*.8,R*.45,hx-R*1.0,hy+R*.7,R*.26,ha);cap(hx+R*.55,hy-R*.8,R*.45,hx+R*1.0,hy+R*.7,R*.26,ha)}
      else{cap(hx-R*.55,hy-R*.75,R*.48,hx+R*.6,hy-R*.75,R*.48,ha);if(ch.hs==='krul')for(const a of[-.9,-.4,.15,.7])ell(hx+a*R,hy-R*.95,R*.38,R*.38,0,ha);if(ch.hs==='warrig')for(const a of[-.8,-.1,.6])cap(hx+a*R*.7,hy-R*.8,R*.36,hx+a*R*1.3+R*.2,hy-R*1.45,R*.1,ha);if(ch.hs==='afro')cap(hx-R*.7,hy-R*.95,R*.6,hx+R*.7,hy-R*.95,R*.6,ha)}
      // gezicht
      const lo=lk*R*.16,W_=u32(255,255,255);
      if(s>40){const eh=Math.max(2,Math.round(R*.26)),ew=Math.max(2,Math.round(R*.28));for(const q of[-1,1]){const x=hx+q*ex+lo-ew/2;dot(x,dy-eh/2,ew,eh,W_);dot(x+(ew-u)/2+lo*.7,dy-eh/2+(eh-u)/2,Math.max(u,ew*.5|0),Math.max(u,eh*.7|0),INK);dot(x-(q<0?1:0),dy-eh/2-u-Math.round(R*.1),ew+1,u,ch.hs==='kaal'?ramp(ch.hair)[1]:ha[2])}
        dot(hx+lo*1.6-u/2,dy+R*.2,u+1,Math.max(1,R*.16|0),sk[2]);
        if(ch.snor)cap(hx-R*.36,hy+R*.6,R*.15,hx+R*.36,hy+R*.6,R*.15,ramp(ch.snor));
        else{const mo=act==='win'||o.smile;dot(hx-R*.26,hy+R*.62,R*.52|0,u,u32(120,30,40));if(mo)dot(hx-R*.18,hy+R*.62+u,R*.36|0,u,W_)}
        if(ch.fem){for(const q of[-1,1])dot(hx+q*ex+lo+q*ew*.5-(q<0?1:0),dy-eh/2,1,1,INK)}}
      else{for(const q of[-1,1])dot(hx+q*ex+lo-.5,dy-.5,1,s>25?2:1,INK);if(ch.snor)dot(hx-R*.4,hy+R*.6,Math.max(2,R*.8|0),1,ramp(ch.snor)[1]);else if(s>25)dot(hx-R*.2,hy+R*.62,Math.max(1,R*.4|0),1,u32(130,40,40))}
      if(ch.glas){const c=u32(30,40,70),rr=Math.max(1,Math.round(R*.36));if(s>40)for(const q of[-1,1]){const x=Math.round(hx+q*ex*1.05+lo),y=Math.round(dy);for(let i=-rr;i<=rr;i++){dot(x+i,y-rr,1,1,c);dot(x+i,y+rr,1,1,c);dot(x-rr,y+i,1,1,c);dot(x+rr,y+i,1,1,c)}}if(s>40)dot(hx-R*.1+lo,dy,R*.25|0,1,c);else dot(hx-R*.75,dy+1,R*1.5|0,1,c)}}
    if(ch.band)box(hx,hy-R*(ch.hs==='afro'?.62:.5),R*1.02,Math.max(.6,R*.15),0,ramp(ch.band)[1])};
  // tekenvolgorde: wat aan de voorkant van het lijf zit, verdwijnt bij een rugaanzicht
  const front=back&&(act==='ready'||act==='toss'&&t<.12||(act==='swing'||act==='smash'||act==='serve')&&t>.72);
  if(back){if(front){otherArm();racketArm()}leg(0);leg(1);torso();if(act==='toss'||act==='serve'||act==='smash'){head();if(!front){otherArm();racketArm()}}else{if(!front){otherArm();racketArm()}head()}}
  else{leg(0);leg(1);const up=act==='win'||act==='lose';if(up){otherArm();racketArm()}torso();head();if(!up){otherArm();racketArm()}}
  outline();cur.x.putImageData(cur.im,0,0);ctx.drawImage(cur.c,Math.round(sx-ox),Math.round(sy-oy))}

function ballAt(x,y,s){const r=Math.max(1.6,.085*s);ell(x,y,r+.8,r+.8,0,[INK,INK,INK]);ell(x,y,r,r,0,ramp('#ff7a10'))}
// het Startbal-racket: wit, met Start! in het blauw
const MARK=['.###..#............#..#','#.....#............#..#','#....###..##..#.#.###.#','.##...#.....#.##...#..#','...#..#...###.#....#..#','...#..#..#..#.#....#...','###...##..###.#....##.#'];
const MINI=['##.#.#.#.#','.###.##..#','##.#.#.#..'];
function racket(x,y,a,s,ol,gold){
  const c=Math.cos(a),q=Math.sin(a),at=d=>[x+c*d*s,y+q*d*s],wt=ramp(gold?'#f2c02c':'#ffffff'),bl=ramp('#1f4fd8');
  let p=at(-.07),e=at(.12);cap(p[0],p[1],.032*s,e[0],e[1],.032*s,bl,ol);p=at(.1);e=at(.24);cap(p[0],p[1],.03*s,e[0],e[1],.07*s,wt,ol);
  const m=at(.39),rx=.215*s,ry=.19*s;ell(m[0],m[1],rx+ol,ry+ol,a,[INK,INK,INK]);ell(m[0],m[1],rx,ry,a,[wt[0],wt[0],s>25?u32(200,208,232):wt[0]]);
  const f=q>.35?-1:1,big=s>48,M_=big?MARK:MINI,mw=M_[0].length,mh=M_.length,k=big?Math.max(1,ry*1.62/mw):1;
  if(s<25){const r=[-q*f,c*f];for(let i=-1.5;i<=1.5;i+=.5)dot(m[0]+r[0]*i-.5,m[1]+r[1]*i-.5,1,1,bl[1]);return}
  for(let Yy=m[1]-rx|0;Yy<=m[1]+rx+1;Yy++)for(let Xx=m[0]-rx|0;Xx<=m[0]+rx+1;Xx++){const ex=Xx-m[0],ey=Yy-m[1],u=(ex*-q+ey*c)*f/k+mw/2,v=-(ex*c+ey*q)*f/k+mh/2;if(M_[Math.floor(v)]?.[Math.floor(u)]==='#'&&Xx>=0&&Yy>=0&&Xx<bw&&Yy<bh)px[Yy*bw+Xx]=bl[1]}}
function ontstopper(x,y,a,s){const c=Math.cos(a),q=Math.sin(a),at=d=>[x+c*d*s,y+q*d*s];cap(...at(-.45),.03*s,...at(.3),.03*s,ramp('#f2c02c'),.8);cap(...at(.3),.07*s,...at(.46),.19*s,ramp('#f0b020'),.9);ell(...at(.5),.05*s,.2*s,a,ramp('#a8701a'),1)}

// ---------- muren, deuren en rommel (texturen in meters) ----------
const PM=48;
function tex(len,ht,fn){const c=mk(Math.round(len*PM),Math.round(ht*PM)),x=c.getContext('2d');x.imageSmoothingEnabled=false;
  const R=(X,Y,w,h,col)=>{x.fillStyle=col;x.fillRect(Math.round(X*PM),Math.round((ht-Y-h)*PM),Math.round(w*PM),Math.round(h*PM))};
  const C=(X,Y,r,col)=>{x.fillStyle=col;x.beginPath();x.arc(X*PM,(ht-Y)*PM,r*PM,0,7);x.fill()};
  const L=(pts,w,col)=>{x.strokeStyle=col;x.lineWidth=w*PM;x.lineCap='round';x.lineJoin='round';x.beginPath();pts.forEach(([a,b],i)=>x[i?'lineTo':'moveTo'](a*PM,(ht-b)*PM));x.stroke()};
  const G=(X,Y,w,h,col)=>{x.fillStyle=col;x.beginPath();const p=[[X,Y],[X+w,Y],[X+w,Y+h],[X,Y+h]];p.forEach(([a,b],i)=>x[i?'lineTo':'moveTo'](a*PM,(ht-b)*PM));x.fill()};
  const Tt=(s,X,Y,size,col)=>{x.fillStyle=col;x.font=size*PM+'px "Press Start 2P",monospace';x.textAlign='center';x.fillText(s,X*PM,(ht-Y)*PM)};
  fn({R,C,L,G,Tt,x,len,ht});return{c,d:x.getImageData(0,0,c.width,c.height).data,w:c.width,h:c.height}}
const PR={
 deur:(t,X,col,nr,st)=>{const{R,C,Tt}=t;R(X-.08,0,1.16,2.2,'#f4ead0');R(X-.04,0,1.08,2.14,'#b9a67e');R(X,0,1,2.1,col);R(X+.12,1.2,.3,.7,'rgba(0,0,0,.22)');R(X+.58,1.2,.3,.7,'rgba(0,0,0,.22)');R(X+.12,.2,.3,.8,'rgba(0,0,0,.22)');R(X+.58,.2,.3,.8,'rgba(0,0,0,.22)');R(X+.14,1.18,.3,.7,'rgba(255,255,255,.12)');R(X+.6,1.18,.3,.7,'rgba(255,255,255,.12)');C(X+.9,1.05,.05,'#f6d860');if(nr)Tt(nr,X+.5,1.96,.14,'#fff6d8');if(st)st(t,X)},
 poster:(t,X,Y,w,h,k)=>{const{R,C,G,L}=t;R(X-.03,Y-.03,w+.06,h+.06,'#241a30');if(k===0){R(X,Y,w,h,'#f05a28');C(X+w/2,Y+h*.55,w*.32,'#ffe08a');R(X,Y,w,h*.22,'#2c1b52');R(X+w*.15,Y+h*.07,w*.7,h*.06,'#ffe08a')}else if(k===1){R(X,Y,w,h,'#1f7a8c');for(let i=0;i<5;i++)L([[X+.05,Y+.1+i*h/6],[X+w*.35,Y+.2+i*h/6],[X+w*.65,Y+.06+i*h/6],[X+w-.05,Y+.16+i*h/6]],.035,i%2?'#f7f2d8':'#ffb14a')}else if(k===2){R(X,Y,w,h,'#f4ead0');C(X+w*.35,Y+h*.6,w*.2,'#d8333f');C(X+w*.62,Y+h*.4,w*.24,'#2a5fc4');R(X+w*.15,Y+h*.12,w*.7,h*.05,'#241a30')}else{R(X,Y,w,h,'#e8e8e8');for(let i=0;i<7;i++)for(let j=0;j<4;j++)R(X+.06+j*w*.23,Y+.06+i*h*.12,w*.17,h*.07,(i*3+j)%5?'#9fb4c8':'#d8333f')}},
 fiets:(t,X,col)=>{const{C,L,x}=t,w=(a)=>{L(Array.from({length:25},(_,i)=>[a+Math.cos(i/24*6.283)*.33,.35+Math.sin(i/24*6.283)*.33]),.055,'#1c1622');L([[a-.3,.35],[a+.3,.35]],.014,'#b8b4c0');L([[a,.05],[a,.65]],.014,'#b8b4c0')};w(X+.35);w(X+1.4);L([[X+.35,.35],[X+.75,.35],[X+.62,.95],[X+.35,.35]],.05,col);L([[X+.75,.35],[X+1.2,.95],[X+.64,.88]],.05,col);L([[X+1.4,.35],[X+1.18,1.1],[X+1.05,1.15]],.05,col);L([[X+.5,1],[X+.74,1]],.07,'#1c1622')},
 kapstok:(t,X)=>{const{R,L,G}=t;R(X,1.75,1.5,.1,'#7a4a2a');['#c8372d','#2a5fc4','#e8c23a','#3a7d5c'].forEach((c,i)=>{const a=X+.06+i*.36;R(a+.05,.95-i%2*.15,.28,.8+i%2*.15,c);R(a,1.0,.08,.6,c);R(a+.05,.95-i%2*.15,.08,.8+i%2*.15,'rgba(0,0,0,.2)')})},
 radiator:(t,X)=>{const{R}=t;R(X,.15,1.4,.62,'#e9e2cc');for(let i=0;i<9;i++)R(X+.05+i*.152,.18,.04,.56,'#a89f86')},
 bord:(t,X)=>{const{R,Tt,L}=t;R(X,1.25,1.2,.95,'#8f8f98');R(X+.05,1.3,1.1,.85,'#fafaf4');Tt('ROOSTER',X+.6,1.98,.1,'#d8333f');for(let i=0;i<4;i++){R(X+.12,1.82-i*.13,.36,.05,'#2c2438');L([[X+.65+i%3*.13,1.82-i*.13],[X+.7+i%3*.13,1.88-i*.13]],.03,'#2a5fc4')}},
 blusser:(t,X)=>{const{R,C}=t;R(X,.8,.2,.55,'#d8232f');R(X+.05,1.35,.1,.12,'#241a30');R(X,.95,.2,.14,'#f4ead0')},
 meter:(t,X)=>{const{R,C}=t;R(X,1.1,.8,.95,'#6a6f7c');R(X+.06,1.16,.68,.83,'#8e94a2');C(X+.4,1.72,.17,'#f4f4ee');R(X+.28,1.3,.24,.12,'#241a30');R(X+.38,1.72,.03,.13,'#d8333f')},
 krant:(t,X)=>{const{R}=t;for(let i=0;i<7;i++)R(X+(i%3)*.02,i*.06,.5,.06,i%2?'#e6e2d2':'#c4bfae')},
 kist:(t,X)=>{const{R}=t;['#c8372d','#2f8f4a','#e8b82a'].forEach((c,i)=>{R(X,i*.32,.5,.3,c);R(X+.14,i*.32+.16,.22,.08,'rgba(0,0,0,.45)');R(X,i*.32,.5,.05,'rgba(0,0,0,.25)')})},
 raam:(t,X)=>{const{R,G}=t;R(X-.08,1,1.36,1.5,'#f4ead0');R(X,1.08,1.2,1.34,'#2c4a8c');R(X,1.08,1.2,.5,'#e88a4a');R(X,1.4,1.2,.3,'#a85a7a');R(X+.2,1.08,.22,.5,'#2c2048');R(X+.6,1.08,.3,.36,'#2c2048');R(X+.57,1.08,.06,1.34,'#f4ead0');R(X,1.7,1.2,.06,'#f4ead0')}};

const planten=(t,X,Y)=>{const{R,L}=t;R(X,Y,.3,.26,'#c4622d');for(let i=-3;i<4;i++)L([[X+.15,Y+.26],[X+.15+i*.07,Y+.5],[X+.15+i*.14,Y+.62-Math.abs(i)*.05]],.05,i%2?'#3f9a55':'#2a7344')};
const VEN=[
 {n:'Begane grond',sub:'Tegels: snel en hard',e:.76,f:.86,net:0,netf:380,g0:'#12303c',
  floor:(x,z)=>{const a=(Math.floor(x/1)+Math.floor(z/1))&1,ux=Math.abs((x%1+1)%1-.5),uz=Math.abs((z%1+1)%1-.5);if(ux>.475||uz>.475)return[104,112,126];return a?[176,190,196]:[140,158,172]},
  wall:(t,s)=>{const{R}=t;R(0,0,t.len,3,'#f0dfae');R(0,0,t.len,1.05,'#1c6470');for(let i=0;i<t.len;i+=.28)R(i,.12,.03,.86,'#124650');R(0,1.02,t.len,.1,'#f4ead0');R(0,1,t.len,.03,'#8f7f58');R(0,0,t.len,.13,'#0e343c');R(0,2.82,t.len,.06,'#cdb988')},
  L:t=>{PR.kapstok(t,3.6);PR.deur(t,6.2,'#c2452f','1');PR.fiets(t,7.9,'#e8b82a');PR.meter(t,10.4);PR.deur(t,12.2,'#c2452f','2');PR.poster(t,14.4,1.3,.8,1.1,0);PR.kist(t,14.4)},
  Rr:t=>{PR.poster(t,.8,1.35,.8,1.05,1);PR.deur(t,2.4,'#2a5a9c','3');PR.bord(t,4.3);PR.radiator(t,4.2);PR.fiets(t,6.2,'#d8333f');PR.deur(t,8.8,'#2a5a9c','4');PR.krant(t,10.3);PR.poster(t,10.9,1.3,.75,1.05,2);PR.blusser(t,12.2)},
  B:t=>{const{R,C,G}=t;R(2.7,0,1.7,2.95,'#f4ead0');R(2.85,0,1.4,2.2,'#7c2433');R(3,1.1,.5,.95,'#f3d98a');R(3.6,1.1,.5,.95,'#f3d98a');R(3,.2,.5,.7,'#5c1826');R(3.6,.2,.5,.7,'#5c1826');R(3.3,.98,.5,.07,'#f0c040');R(2.85,2.28,1.4,.55,'#7fc4d8');for(let i=0;i<5;i++)G(2.85+i*.28,2.28,.14,.55,['#e8533a','#f0c040','#3f9a7a','#2a5fc4','#e8533a'][i]);planten(t,1.9,0);PR.deur(t,5.6,'#b8763a','W');PR.blusser(t,7.2)},bd:5.6-4},
 {n:'Tweede etage',sub:'Tapijt: traag, lage stuit',e:.66,f:.72,net:1,netf:380,g0:'#2a1a3c',
  floor:(x,z,n)=>{const d=((Math.floor(x*1.25)+Math.floor(z*1.25))&3)===0,k=n*16-8;return Math.abs(x)>3.55?[92+k,50+k,92+k]:d?[150+k,96+k,158+k]:[132+k,82+k,146+k]},
  wall:(t)=>{const{R,L,C}=t;R(0,0,t.len,3,'#e8c97a');for(let i=0;i<t.len;i+=.5)for(let j=0;j<6;j++){C(i+(j%2)*.25+.1,.35+j*.5,.07,'#c99a4a');C(i+(j%2)*.25+.1,.35+j*.5,.035,'#f4e0a8')}R(0,0,t.len,.16,'#6a3a24');R(0,2.84,t.len,.08,'#a87a3a')},
  L:t=>{PR.deur(t,3.2,'#4a8a6a','11');PR.poster(t,4.8,1.3,.85,1.1,1);PR.deur(t,6.3,'#4a8a6a','12');PR.bord(t,8);PR.kist(t,8.3);PR.poster(t,9.7,1.4,.7,.95,2);PR.deur(t,11.2,'#4a8a6a','13');PR.kapstok(t,13.2)},
  Rr:t=>{PR.deur(t,.9,'#b04a6a','14');PR.poster(t,2.5,1.3,.85,1.1,3);PR.radiator(t,2.4);PR.deur(t,4.4,'#b04a6a','15');PR.kapstok(t,6);PR.krant(t,7.8);PR.poster(t,7.8,1.3,.8,1.1,0);PR.deur(t,9.3,'#b04a6a','16');PR.poster(t,11,1.35,.8,1,2)},
  B:t=>{const{R,L}=t;R(.5,0,3.2,2.9,'#8a5a34');for(let i=0;i<9;i++){R(.6+i*.33,i*.3,3.1-i*.33,.3,i%2?'#b88048':'#a06c3a');R(.6+i*.33,i*.3+.25,3.1-i*.33,.06,'#e0b070')}L([[.55,1],[3.2,2.95]],.09,'#5c3420');for(let i=0;i<8;i++)L([[.7+i*.33,.3+i*.3],[.7+i*.33,1.15+i*.24]],.04,'#5c3420');PR.deur(t,5.3,'#3a6ea5','K');PR.poster(t,4.2,1.4,.7,.95,1);planten(t,7.1,0)},bd:5.3-4},
 {n:'De zolder',sub:'Planken: stuit alle kanten op',e:.74,f:.8,net:2,netf:380,g0:'#1a2238',wob:.5,
  floor:(x,z,n)=>{const p=Math.floor((x+4)/.5),k=((p*37)%5-2)*6+n*8-4,u=((x+4)%.5)/.5,e=((z+p*1.7)%4+4)%4;if(u<.06||e<.06)return[66,78,102];return[120+k,140+k,160+k]},
  wall:(t)=>{const{R}=t;R(0,0,t.len,3,'#a85a42');for(let j=0;j<20;j++)for(let i=0;i<t.len/.32+1;i++){const k=(i*7+j*13)%6;R(i*.32+(j%2)*.16-.16,j*.15+.012,.3,.125,['#b8664a','#a4553c','#c07254','#964a36','#b05f44','#a85a42'][k])}for(let i=1;i<t.len;i+=3)R(i,0,.22,3,'#6a4228'),R(i,0,.06,3,'#94643c');R(0,2.75,t.len,.25,'#6a4228');R(0,0,t.len,.12,'#4a2c1c')},
  L:t=>{PR.kist(t,3.4);PR.poster(t,4.5,1.25,.85,1.1,2);PR.raam(t,5.7);PR.fiets(t,5.4,'#4ab0a0');PR.kist(t,8.4);PR.kist(t,8.95);PR.raam(t,8.6);PR.poster(t,11,1.3,.8,1.1,0);PR.krant(t,11.2);PR.deur(t,13.6,'#5a7a9c','Z')},
  Rr:t=>{PR.deur(t,1.5,'#5a7a9c','Y');PR.kapstok(t,4.4);PR.raam(t,7.4);PR.krant(t,7.5);PR.kist(t,8.3);PR.poster(t,9.2,1.3,.8,1.05,3);PR.raam(t,10.8);PR.fiets(t,10.2,'#d8333f')},
  B:t=>{const{R,C,L}=t;C(2.2,2.05,.62,'#6a4228');C(2.2,2.05,.52,'#f0a050');C(2.2,1.9,.3,'#ffe08a');R(2.17,1.5,.06,1.1,'#6a4228');R(1.65,2.02,1.1,.06,'#6a4228');R(3.4,0,1.1,.9,'#7a5a3a');R(3.5,.1,.9,.3,'#94704a');R(3.5,.48,.9,.3,'#94704a');R(3.6,.9,.6,.5,'#3a3a48');R(3.66,.96,.4,.38,'#7fc4d8');PR.deur(t,5.6,'#8a5a34','WC');PR.kist(t,7.2);planten(t,.8,0)},bd:5.6-4}];

const BAY=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
function bakeVenue(v){
  const wl=tex(16.5,3,t=>{v.wall(t);v.L({...t})}),wr=tex(16.5,3,t=>{v.wall(t);v.Rr(t)}),wb=tex(8,3,t=>{v.wall(t);v.B(t)});
  const c=mk(W,H),x=c.getContext('2d'),im=x.createImageData(W,H),g0=hex(v.g0);
  const sm=(t,u,vv)=>{const i=(clamp((3-vv)*PM|0,0,t.h-1)*t.w+clamp(u*PM|0,0,t.w-1))*4;return[t.d[i],t.d[i+1],t.d[i+2]]};
  const tape=(X,z)=>{const j=Math.sin(X*9+z*7)*.012,a=.05+j;if(Math.abs(z-.0)<a*1.3||Math.abs(z-LEN)<a*1.6)return 1;if((Math.abs(z-(LEN-SVC))<a||Math.abs(z-SVC)<a*1.3))return 1;if(Math.abs(X)<.045+j&&z>LEN-SVC&&z<SVC)return 1;return 0};
  const at=(sx,sy)=>{const X=(sx-160)*(ZB+D)/F,Yb=CH-(sy-HY)*(ZB+D)/F;
    if(Math.abs(X)<=WX&&Yb>=0&&Yb<=3){const p=sm(wb,X+4,Yb),k=.8+.2*(Yb/3);return p.map(q=>q*k)}
    if(sy>HY){const z=F*CH/(sy-HY)-D,fx=(sx-160)*(z+D)/F;if(Math.abs(fx)<=WX&&z<=ZB){let p=v.floor(fx,z,Math.random());if(tape(fx,z))p=[246,240,214];
        let k=.8+.26*Math.exp(-((z-3)**2)/7-fx*fx/9)+.22*Math.exp(-((z-9.5)**2)/5-fx*fx/7);k*=1-.34*Math.exp(-(4-Math.abs(fx))*3);k*=1-.3*Math.exp(-(ZB-z)*1.6);if(z>NZ-.5&&z<NZ+.02)k*=.62;return p.map(q=>q*k)}}
    if(sx!==160){const z=WX*F/Math.abs(sx-160)-D,Y=CH-(sy-HY)*(z+D)/F;if(Y>=0&&Y<=3&&z<=ZB){const p=sx<160?sm(wl,z+3,Y):sm(wr,ZB-z,Y);const k=(sx<160?.98:.76)*(.78+.22*Math.exp(-((z-3)**2)/8)+.14*Math.exp(-((z-9.5)**2)/6))*(Y<.25?.75+Y:1);return p.map(q=>q*k)}}
    const zt=F*5/(sy-HY)-D,xt=(sx-160)*(zt+D)/F;if(Math.abs(xt)<=4.3&&zt<=13.85&&zt>-3)return[214,196,160];
    const b=((sx+sy)>>2&3)===0?1.22:1;return g0.map(q=>q*b)};
  for(let y=0;y<H;y++)for(let X=0;X<W;X++){let r=0,gg=0,b=0;for(const[i,j]of[[.2,.3],[.7,.15],[.35,.8],[.85,.65]]){const p=at(X+i,y+j);r+=p[0];gg+=p[1];b+=p[2]}
    const d=(BAY[(y&3)*4+(X&3)]/16-.47)*20,i=(y*W+X)*4;im.data[i]=q9(r/4+d);im.data[i+1]=q9(gg/4+d);im.data[i+2]=q9(b/4+d);im.data[i+3]=255}
  x.putImageData(im,0,0);v.bg=c;v.netc=bakeNet(v.net);return c}

// ---------- het net ----------
// vier matrassen op hun lange kant, dwars door de gang
function bakeNet(v){const s=F/(NZ+D),w=Math.round(8*s),h=28,c=mk(w,h),x=c.getContext('2d'),R=(a,b,q,r,col)=>{x.fillStyle=col;x.fillRect(Math.round(a),Math.round(b),q,r)},top=h-Math.round(NETH*s);
  const M4=[['#f2eee2','#6f94c8','#c4c2cc'],['#f3dcc8','#d08a90','#c4a498'],['#ece2b8','#b89a52','#bcac7c'],['#dce8e4','#5f9c94','#a4b8b6']];
  for(let i=0;i<4;i++){const n=(i+v)%4,[base,st,dk]=M4[n],a=Math.round(i*w/4),b=Math.round((i+1)*w/4),mw=b-a-1,t0=top+[0,1,0,1][(i+v)%4];
    const edge=X=>{const r=Math.min(X,mw-1-X);return(r===0?3:r===1?1:0)+Math.round(Math.sin(X/mw*Math.PI)*.9*(i%2))};
    for(let X=0;X<mw;X++){const y0=t0+edge(X),y1=h-(X===0||X===mw-1?2:0);R(a+X,y0,1,y1-y0,'#2a1c38');if(X===0||X===mw-1)continue;
      for(let y=y0+1;y<y1-1;y++){const d=y-y0;let col=base;if(d<4)col=d===1?'#ffffff':base;else if(d===4)col=dk;
        else if(n===0)col=X%5<2?st:base;else if(n===1)col=(X+(d>>1))%9<2&&d%6<3?st:base;else if(n===2)col=(X+d)%10===0||(X-d+60)%10===0?st:base;else col=X%8===0?st:X%8===4?dk:base;
        if(X>mw-4||y>y1-4)col=d<4?dk:col===st?st:dk;R(a+X,y,1,1,col)}}
    for(let q=0;q<4;q++){R(a+6+q*10,t0+10,2,2,'#3a2a4c');R(a+6+q*10,t0+10,1,1,'#fff')}
    if(n===1){R(a+27,t0+13,6,4,'#d8b088');R(a+28,t0+12,4,6,'#d8b088')}if(n===2)R(a+16,t0+2,7,2,'#fff'),R(a+17,t0+3,4,1,'#d8333f')}
  return{c,h,top}}

const CAT=['.X....X..','.XX..XX..','.XXXXXX..','.XeXXeX..','.XXnnXX..','..XXXX...','.XXXXXXX.','.XXwwXXX.','.XXwwXXXX','.XX..XX.X'];
function cat(x,y,look,tm){x|=0;y|=0;CAT.forEach((r,j)=>[...r].forEach((c,i)=>{if(c==='.')return;g.fillStyle=c==='e'?'#ffe25a':c==='n'?'#f0a0a0':c==='w'?'#f4f4f4':(j%3===1&&j>5?'#c86a1c':'#4a4456');g.fillRect(x+i+(j<6?look:0),y-10+j,1,1)}));g.fillStyle='#4a4456';g.fillRect(x+9+(Math.sin(tm*2)>0?1:0),y-6,1,4)}

const portr=new Map();
function portrait(i,w=40,hp=40){const k=i+'_'+w;if(portr.has(k))return portr.get(k);const c=mk(w,hp),x=c.getContext('2d'),ch=CH_[i],b=hex(ch.bg);
  for(let y=0;y<hp;y++){x.fillStyle='rgb('+b.map(v=>q9(v*(1.25-y/hp*.7)))+')';x.fillRect(0,y,w,1)}
  const s=w*1.6;figure(x,ch,{act:'lose',norac:1,smile:i!==7},w/2-.03*s,hp*.53+s*1.66,s,false);portr.set(k,c);return c}
