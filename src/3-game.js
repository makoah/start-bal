// ---------- de wedstrijd ----------
const GR=9.8,BR=.07,TEMPO=[1.3,1.14,1],LVL=[0,.42,.85];
let M=null,paused=false;
const newB=()=>({x:0,y:1,z:0,vx:0,vy:0,vz:0,n:0,last:0,serve:false,net:false,live:false,tr:[]});
// natuurkunde; geeft vlaggen terug: 1 muur 2 net 4 vloer 8 achtermuur
function phys(b,dt,v){let e=0;const pz=b.z;b.vy-=GR*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.z+=b.vz*dt;
  if(Math.abs(b.x)>WX-BR){b.x=Math.sign(b.x)*(WX-BR);b.vx*=-.9;e|=1}
  if((pz-NZ)*(b.z-NZ)<=0&&pz!==NZ&&b.y<NETH&&!b.net){b.z=NZ+Math.sign(pz-NZ)*.08;b.vz*=-.12;b.vx*=.25;b.vy=Math.min(b.vy,.4);b.net=true;e|=2}
  if(b.y<BR&&b.vy<0){b.y=BR;b.vy=-b.vy*v.e;if(b.vy<.5)b.vy=0;b.vx*=v.f;b.vz*=v.f;e|=4}
  if(b.z>ZB-.1||b.z<-2.3){b.z=clamp(b.z,-2.3,ZB-.1);b.vz*=-.45;e|=8}
  return e}

function mkMatch(o){ // o: {c:[i,j], venue, games, level, cpu:[bool,bool], demo, round}
  const pl=o.c.map((c,s)=>({i:c,ch:CH_[c],s,dir:s?-1:1,x:0,z:s?12.3:-.3,vx:0,vz:0,run:0,sw:null,sd:1,act:'ready',at:0,cpu:o.cpu[s],pts:0,g:0,ai:{},st:{ace:0,win:0,bank:0}}));
  M={...o,v:VEN[o.venue],p:pl,b:newB(),srv:o.srv??(Math.random()<.5?0:1),ph:'intro',t:0,tb:false,sec:0,msg:null,bub:null,door:0,rally:0,best:0,shake:0,netw:0,tm:0,kmh:0,over:false,mark:null,np:0,tempo:TEMPO[o.level]};
  if(o.score){pl[0].g=o.score.g[0];pl[1].g=o.score.g[1];M.srv=o.score.srv}
  if(!M.v.bg)bakeVenue(M.v);opt.netf=M.v.netf;paused=false;M.ph='intro';place();return M}
// huisgenoten achter de deur
const ZEG=['Koffie? Ja lekker','Bier-die?','Alleen nog ff lay-outen','Hoezo Filmnet?','Mag ik er langs?','Zijn jullie hier nog steeds?','Ha ha - leuk hoor'];
const MATES=[{skin:'#f7c9a4',hair:'#f0a0c0',hs:'krul',top:'#7ac0e0',bot:'#7ac0e0',jas:1,bare:1,fem:1,pt:1.35},{skin:'#f0bf96',hair:'#d8b048',hs:'warrig',top:'#3f8a5c',top2:'#f0e0a0',bot:'#3a4a78',lang:1,pt:.8},{skin:'#8c5634',hair:'#1c1420',hs:'krul',top:'#e8b82a',bot:'#2b2f55',lang:1,glas:1,pt:.95},{skin:'#f3c6a0',hair:'#5a2c1c',hs:'bob',top:'#c84a8a',bot:'#4a3a6a',lang:1,fem:1,pt:1.2}];
let bag=[],mateI=0;
function mate(){if(M.door>0)return;if(!bag.length)bag=[...ZEG].sort(()=>Math.random()-.5);const s=bag.pop();mateI=(mateI+1+(Math.random()*3|0))%4;bubble(s,2.6);praat(s,MATES[mateI].pt)}
const say=(s,c='#ffe25a',d=1.5,big=1)=>{M.msg={s,c,d,t:0,big}};
const bubble=(s,d=2)=>{M.bub={s,t:d};if(!M.door)sfx('door');M.door=Math.max(M.door,d+.3)};

function place(){const s=M.srv,o=1-s,right=M.np%2===0,sg=right?1:-1;const A=M.p[s],B=M.p[o];
  A.hx=sg*1.1*A.dir;A.hz=s?12.35:-.35;B.hx=-sg*2*A.dir;B.hz=o?12.4:-.35;
  for(const p of M.p){p.sw=null;p.ai={}}M.box=-sg*A.dir;M.b=newB();M.b.last=s;M.mark=null}
function startServe(){M.ph='serve';M.t=0;M.rally=0;const A=M.p[M.srv];A.act='ready';M.p[1-M.srv].act='ready';A.ai.wait=rnd(.9,1.6);say(M.sec?'Tweede startbal':'Startbal!',M.sec?'#fff':'#ff9a2a',1.1);sfx('call')}

// baan berekenen naar (tx,tz) in T seconden, met genoeg ruimte over het net
function launch(b,tx,tz,T,clear,bank,low){for(let i=0;i<60;i++){const vz=(tz-b.z)/T,vy=(BR-b.y+.5*GR*T*T)/T,tn=(NZ-b.z)/vz;if(tn<=0)break;const yn=b.y+vy*tn-.5*GR*tn*tn;if(low){if(yn<clear)break;T*=.96}else{if(yn>=clear)break;T+=.025}}
  b.vz=(tz-b.z)/T;b.vy=(BR-b.y+.5*GR*T*T)/T;
  if(bank){const w=WX-BR;b.vx=bank*((w-b.x*bank)+(w-tx*bank)/.9)/T}else b.vx=(tx-b.x)/T;return T}

function strike(p,type,ax,az,q,str=0){const b=M.b,c=p.ch,o=M.p[1-p.s],h=b.y,sv=b.serve&&M.ph==='toss';
  let tx,dep,T,bank=0;const near=Math.abs(p.z-NZ)<3.4,smash=type==='a'&&h>1.65&&!sv;
  const sig=(.16+(5-c.c)*.075)*(1+(1-q)*2.1)+str*.35;
  if(sv){const sd=M.box;tx=sd*(ax?clamp(2+ax*sd*1.5,.6,3.5):2.1);dep=type==='b'?2.1:2.65;T=type==='b'?1.02:lerp(.86,.66,(c.k-1)/4)-.04*q;T*=lerp(1,M.tempo,.8);if(type==='c'){bank=sd;tx=sd*rnd(1.3,2.4);T+=.12}
    const e=sig*(M.sec?.6:.95);tx+=gauss()*e*.8;dep+=gauss()*e*.62+(q<.35?rnd(-.2,.9):0)}
  else{tx=ax?ax*3:clamp(p.x*.35+rnd(-.6,.6),-2.6,2.6);dep=az>0?5.15:az<0?2:4.1;
    if(type==='b'){T=1.5;dep=az<0?3.4:4.8}else if(type==='c'){bank=ax||Math.sign(p.x-o.x)||1;tx=bank*rnd(.2,2.6);T=lerp(1.12,.9,(c.k-1)/4);M.p[p.s].st.bank++}
    else{T=lerp(1.02,.78,(c.k-1)/4)-.06*q;if(az<0)T+=.14;if(smash)T=near?.46:.68}
    T*=lerp(1,M.tempo,type==='b'?.35:.9);tx+=gauss()*sig;dep+=gauss()*sig*.8}
  let bad=q<.2&&Math.random()<.45;if(p.cpu&&!sv){bad=Math.random()<.25-.15*aiL(p)+Math.min(.22,M.rally*.011)+str*.25}if(p.cpu&&sv&&!M.sec&&Math.random()<.3-.14*aiL(p))dep+=rnd(.3,1.3);if(bad&&!sv&&Math.random()<.62){bad=false;dep+=rnd(1.2,2.4)}T=launch(b,clamp(tx,-3.75,3.75),NZ+p.dir*Math.max(.7,dep),T,sv||!bad?NETH+.13:NETH-.12,bank,!sv&&bad);
  b.n=0;b.last=p.s;b.net=false;b.live=true;b.serve=sv;b.bank=!!bank;b.tr=[];M.rally++;M.best=Math.max(M.best,M.rally);M.kmh=Math.round(Math.hypot(b.vx,b.vy,b.vz)*3.6);
  sfx('hit',{p:(type==='b'?.82:smash?1.25:1)*lerp(1.1,.9,(c.k-1)/4)});if(smash){say('Smash!','#ff7a3a',.6);if(!calm)M.shake=.16}
  // landingspunt en nieuwe taak voor de ander
  const k={...b,tr:0};let pth=[],t=0;while(t<3.2&&k.n<2){const e=phys(k,1/60,M.v);t+=1/60;if(e&4){k.n++;if(k.n===1)M.mark={x:k.x,z:k.z,s:1-p.s}}if(e&2)break;if(e&8&&k.n)break;pth.push([t,k.x,k.y,k.z,k.n])}
  o.ai={path:pth,react:rnd(.12,.24)+(1-aiL(o))*.26,t:0,seen:false};p.ai={};
  if(M.rally===7||M.rally===15)mate()}
const aiL=p=>clamp(LVL[M.level]+(M.round||0)*.12+(p.i===7?.06:0),0,1.05);

function swing(p,type){if(p.sw)return;p.sw={type,t:0,hit:false};const b=M.b,d=clamp((p.z-b.z)/(b.vz||1),0,.6),fx=b.x+b.vx*d;p.sd=(fx-p.x)>=0?1:-1;p.act=b.y>1.6&&b.vy<1.5&&Math.abs(b.z-p.z)<2?'smash':'swing';p.by=1;p.sw.fx=fx;sfx('swish')}

function think(p,dt){const b=M.b,L=aiL(p),a=p.ai,o=M.p[1-p.s],I={x:0,z:0,ax:0,az:0};
  if(M.ph==='serve'&&M.srv===p.s&&M.t>a.wait){toss(p);a.sw=rnd(.5,.62)+gauss()*.07*(1-L);return I}
  if(M.ph==='toss'&&M.srv===p.s){if(M.t>a.sw){servehit(p,M.sec||Math.random()<.2?'b':Math.random()<.14?'c':'a',pick([-1,0,1]))}return I}
  if(M.ph!=='rally')return I;
  let gx=clamp(b.x*.22,-1,1),gz=p.s?12.1:-.1;
  if(b.last!==p.s&&a.path){a.t+=dt;if(a.t>a.react){
      if(!a.tg){const sp=speed(p);let best=null,bs=1e9;for(const[t,x,y,z,n]of a.path){if(n<1||y<.35||y>1.75)continue;const pz=z-p.dir*.3;if(p.s?pz<6.8||pz>12.9:pz>5.2||pz<-.9)continue;const need=Math.max(0,Math.hypot(Math.abs(x-p.x)-.5,pz-p.z))/sp+a.react,s=Math.max(0,need-t)*10+Math.abs(y-1)*.5+t*.25;if(s<bs){bs=s;best=[t,x,y,pz]}}
        if(!best){a.path=null;return I}const side=best[1]>p.x?1:-1;a.tg=best;a.ox=-side*.48+gauss()*.3*(1-L);a.type=choose(p,o,L);}
      gx=a.tg[1]+a.ox;gz=a.tg[3];const left=a.tg[0]-a.t;if(left<.15&&!p.sw&&b.live){p.aim=a.type;swing(p,a.type[0])}}else{gx=p.x;gz=p.z}}
  const dx=gx-p.x,dz=gz-p.z;I.x=Math.abs(dx)>.08?clamp(dx*4,-1,1):0;I.z=Math.abs(dz)>.08?clamp(dz*4,-1,1):0;return I}
function choose(p,o,L){const away=o.x>0?-1:1,r=Math.random(),ax=Math.random()<.4+L*.4?away:pick([-1,0,1]),net=Math.abs(o.z-NZ)<3.6;
  if(net&&r<.45)return['b',ax,0];if(r<.16+L*.1)return['c',-ax||1,0];if(r<.3)return['b',ax,0];if(r<.36+L*.05)return['a',ax,-1];return['a',ax,Math.random()<.35?1:0]}
const speed=p=>(4.55+p.ch.v*.34)*(p.cpu?.58+aiL(p)*.42:1.06);
const AIM=(p,I)=>p.cpu&&p.aim?[p.aim[1],p.aim[2]]:[I.r?1:I.l?-1:0,((I.u?1:0)-(I.d?1:0))*p.dir];

function toss(p){M.ph='toss';M.t=0;p.act='toss';p.at=0;sfx('sel');const b=M.b;b.serve=true}
function servehit(p,type,ax){const b=M.b,q=clamp(1-Math.abs(M.t-.56)/.34,0,1);p.act='serve';p.at=.42;strike(p,type,ax,0,q);M.ph='rally';M.t=0;p.sw={type,t:.2,hit:true}}

function movep(p,dt){const I=inp[p.s].h,P_=inp[p.s].p,b=M.b;let mx=0,mz=0;p.at+=dt;
  if(p.cpu){const a=think(p,dt);mx=a.x;mz=a.z}
  else{mx=(I.r?1:0)-(I.l?1:0);mz=(I.u?1:0)-(I.d?1:0);if(mx&&mz){mx*=.74;mz*=.74}
    const k=P_.a?'a':P_.b?'b':P_.c?'c':0;
    if(k){if(M.ph==='serve'&&M.srv===p.s&&M.t>.25){toss(p)}else if(M.ph==='toss'&&M.srv===p.s&&M.t>.12){servehit(p,k,(I.r?1:0)-(I.l?1:0))}else if(M.ph==='rally'&&b.last!==p.s)swing(p,k)}}
  const wait=M.ph==='serve'||M.ph==='toss';
  if(wait){if(p.s===M.srv){if(M.ph==='serve'&&!p.cpu)p.x=clamp(p.x+mx*2.4*dt,Math.min(p.hx*.3,p.hx*2.6),Math.max(p.hx*.3,p.hx*2.6));else if(M.ph==='serve')p.x+=(p.hx-p.x)*Math.min(1,6*dt);p.vx=mx;p.vz=0;p.run+=Math.abs(mx)*dt*9;mz=0;p.mv=M.ph==='serve'&&Math.abs(mx)?.6:0;p.mx=mx;return}}
  if(M.ph==='between'||M.ph==='intro'){const dx=p.hx-p.x,dz=p.hz-p.z,d=Math.hypot(dx,dz);if(d>.06){mx=dx/d;mz=dz/d}else mx=mz=0;if(d<.4){mx*=d/.4;mz*=d/.4}}
  let sp=speed(p);if(M.ph==='between'||M.ph==='intro')sp=4.6;if(M.ph==='point')sp*=.35;
  if(p.sw&&!p.sw.hit){sp*=.55;if(!p.cpu||1){const gap=p.sw.fx-p.x,ad=Math.abs(gap);if(ad>.55&&ad<1.7)p.x+=Math.sign(gap)*2.6*dt}}
  p.vx+=(mx*sp-p.vx)*Math.min(1,13*dt);p.vz+=(mz*sp-p.vz)*Math.min(1,13*dt);p.x=clamp(p.x+p.vx*dt,-3.65,3.65);p.z=p.s?clamp(p.z+p.vz*dt,6.75,12.9):clamp(p.z+p.vz*dt,-.85,5.25);
  const v=Math.hypot(p.vx,p.vz);p.run+=v*dt*3.1;p.mv=clamp(v/3,0,1);p.mx=v>.2?p.vx/v:0;
  if(M.v===VEN[0]&&v>4&&Math.random()<dt*1.1&&M.ph==='rally')sfx('squeak');
  const s=p.sw;if(s){s.t+=dt;
    if(!s.hit&&b.live&&b.last!==p.s&&M.ph==='rally'){const dx=b.x-p.x,dz=b.z-p.z,fr=dz*p.dir,ok=Math.abs(dx)<1.22&&Math.abs(dz)<.85&&b.y<2.45;
      if(ok&&(fr<.34||s.t>.2)&&!(b.serve&&b.n===0)){const q=clamp(1-Math.max(0,Math.abs(s.t-.15)-.07)/.2,0,1),str=Math.max(0,Math.abs(dx)-.85);s.hit=true;s.t=.0;p.sd=dx>=0?1:-1;p.by=b.y;p.at=0;const[ax,az]=AIM(p,I);const qq=p.cpu?rnd(.45,1):q;strike(p,s.type,ax,az,qq,str);p.q=qq}}
    if(s.hit?s.t>.34:s.t>.4){if(!s.hit)s.late=1;if(s.hit||s.t>.6){p.sw=null;if(M.ph==='rally')p.act='ready'}}}}

function fault(why){const s=M.srv;M.b.live=false;if(!M.sec){M.sec=1;say(why==='net'?'Net!':'Fout!','#fff',1);sfx('bad');M.ph='point';M.t=0;M.next='again'}else{M.sec=0;point(1-s,'Dubbele fout')}}
function point(w,why){const p=M.p[w],o=M.p[1-w];M.b.live=false;M.ph='point';M.t=0;M.next='score';M.w=w;M.np++;M.sec=0;p.st.win++;say(why,why==='Ace!'||why==='Raak!'?'#ffe25a':'#fff',1.05);
  const hype=clamp(.25+M.rally*.07,0,1);if(why==='Uit!'||why==='Net!'||why==='Dubbele fout')sfx('bad');sfx('cheer',hype);
  // telling
  p.pts++;let won=false;if(M.tb)won=p.pts>=7&&p.pts-o.pts>=2;else won=p.pts>=4&&p.pts-o.pts>=2;
  if(won){p.g++;p.pts=o.pts=0;M.np=0;M.tbs=0;const n=M.games,end=M.tb||(p.g>=n&&p.g-o.g>=2);M.srv=M.tb?M.srv:1-M.srv;M.call='Game '+p.ch.n;if(end){M.next='end';M.over=true}else if(p.g===n&&o.g===n){M.tb=true;M.call='Tiebreak!'}}
  else if(M.tb){if(M.np%2===1)M.srv=1-M.srv;M.call=M.p[0].pts+' - '+M.p[1].pts}
  else{const a=M.p[M.srv].pts,b=M.p[1-M.srv].pts,T=['0','15','30','40'];M.call=a>=3&&b>=3?(a===b?'Deuce':'Voordeel '+(a>b?M.p[M.srv]:M.p[1-M.srv]).ch.n):a===b?T[a]+' gelijk':T[a]+' - '+T[b]}}
const ptTxt=s=>{const a=M.p[s].pts,b=M.p[1-s].pts;if(M.tb)return''+a;if(a>=3&&b>=3)return a>b?'V':'40';return['0','15','30','40'][Math.min(3,a)]};

function tick(dt){const b=M.b;M.t+=dt;M.tm+=dt;if(M.msg&&(M.msg.t+=dt)>M.msg.d)M.msg=null;if(M.bub&&(M.bub.t-=dt)<0)M.bub=null;const d0=M.door;M.door=Math.max(0,M.door-dt);M.shake=Math.max(0,M.shake-dt);M.netw=Math.max(0,M.netw-dt*2);
  for(const p of M.p)movep(p,dt);
  if(M.ph==='intro'){if(M.t>.9)startServe()}
  else if(M.ph==='serve'){const p=M.p[M.srv],m=p.s?-1:1;b.x=p.x-m*.14;b.y=1.15;b.z=p.z+p.dir*.15;if(!p.cpu&&M.t>14){/* wacht rustig */}}
  else if(M.ph==='toss'){const p=M.p[M.srv],m=p.s?-1:1,t=M.t;b.x=p.x+m*.05;b.z=p.z+p.dir*.25;b.y=1.5+5*t-.5*GR*t*t;if(b.y<1.2){M.ph='serve';M.t=.2;p.act='ready';p.ai.wait=.8}}
  else if(M.ph==='rally'||M.ph==='point'){if(b.vx||b.vz||b.vy||b.y>BR){const pz=b.z;b.tr.push([b.x,b.y,b.z]);if(b.tr.length>14)b.tr.shift();const vv=Math.abs(b.vy),e=phys(b,dt,M.v);
      if(e&1)sfx('wall');if(e&4&&vv>1)sfx('bounce');if(e&4&&M.v.wob){b.vx+=gauss()*M.v.wob*.5}
      if(b.live&&M.ph==='rally'){const L=b.last,R_=1-L,sideOk=L?b.z<NZ:b.z>NZ;
        if(e&2){sfx('net');M.netw=1;if(b.serve)fault('net');else if(b.n===0)point(R_,'Net!');}
        else if(e&4){b.n++;if(b.n===1){const inn=sideOk&&b.z>-.1&&b.z<LEN+.1,box_=!b.serve||((L?b.z>LEN-SVC-.08:b.z<SVC+.08)&&b.x*M.box>-.08);if(!inn||!box_){if(b.serve)fault('uit');else point(R_,sideOk?'Uit!':'Net!')}}
          else{const ace=b.serve;if(ace)M.p[L].st.ace++;point(L,ace?'Ace!':'Raak!')}}
        else if(e&8){if(b.n===0){if(b.serve)fault('uit');else point(R_,'Uit!')}else{if(b.serve)M.p[L].st.ace++;point(L,b.serve?'Ace!':'Raak!')}}}}
    if(M.ph==='point'){if(M.next==='score'||M.next==='end'){const w=M.p[M.w],l=M.p[1-M.w];if(M.t>.25){if(!w.sw)w.act='win';if(!l.sw)l.act='lose'}}
      if(M.t>(M.next==='again'?1:1.35)){for(const p of M.p){p.act='ready';p.sw=null}M.mark=null;
        if(M.next==='again'){place();M.ph='between';M.t=.5}
        else{M.p[M.w].act='ready';say(M.call,'#9fe8ff',M.next==='end'?2:1.3);sfx('call');if(M.next==='end'){M.ph='end';M.t=0;M.p[M.w].act='win';M.p[1-M.w].act='lose';sfx('win');sfx('cheer',1)}else{place();M.ph='between';M.t=0;if(Math.random()<.45)mate()}}}}}
  else if(M.ph==='between'){if(M.t>1.45)startServe()}
  else if(M.ph==='end'){if(M.t>3.2&&!M.done){M.done=1;M.onEnd?.(M.w)}}}

// ---------- wedstrijd tekenen ----------
function shadow(x,z,r){const[sx,sy,s]=proj(x,0,z),a=r*s,b=Math.max(1,a*.34);g.fillStyle='rgba(20,10,40,.42)';for(let j=-Math.round(b);j<=Math.round(b);j++){const w=Math.round(a*Math.sqrt(Math.max(0,1-j*j/(b*b+.01))));if(w)g.fillRect(Math.round(sx)-w,Math.round(sy)+j,w*2,1)}}
function drawP(p){const[sx,sy,s]=proj(p.x,0,p.z);shadow(p.x,p.z,.34);let act=p.act,t=0;if(act==='swing'||act==='smash'){const w=p.sw;t=w?(w.hit?.5+clamp(w.t/.3,0,1)*.5:clamp(w.t/.15,0,1)*.32):1}else if(act==='toss')t=M.t;else if(act==='serve')t=clamp(p.at/.5,0,1);
  if(act==='serve'&&p.at>.62){p.act=act='ready'}
  figure(g,p.ch,{act,t,sd:p.sd,by:p.by,mx:p.mx,mv:p.mv,run:p.run,time:M.tm+p.s*.4,hold:M.ph==='serve'&&M.srv===p.s},sx,sy,s*1.04,!p.s)}
function drawBall(){const b=M.b;if(M.ph==='serve'||M.ph==='between'||M.ph==='intro'||M.ph==='end')return;if(M.ph==='toss'&&M.t<.09)return;
  const c=['#7a2a1a','#b84a14','#e8661a'];b.tr.forEach((q,i)=>{if(i%3||!b.live)return;const[x,y,s]=proj(...q);g.fillStyle=c[clamp(i/5|0,0,2)];const r=s>25&&i>6?2:1;g.fillRect(Math.round(x-r/2),Math.round(y-r/2),r,r)});
  const[x,y,s]=proj(b.x,b.y,b.z),r=Math.max(1.75,.098*s),R=Math.ceil(r+1);
  for(let j=-R;j<=R;j++)for(let i=-R;i<=R;i++){const d=Math.hypot(i,j);if(d<=r+.95){g.fillStyle=d>r?'#3a1420':(i+j<-r*.5?'#ffc88a':i+j>r*.75?'#d84a0a':'#ff7a10');g.fillRect(Math.round(x)+i,Math.round(y)+j,1,1)}}}
function drawNet(){const[x,y]=proj(-WX,0,NZ),c=M.v.netc,w=M.netw;if(w>0&&!calm){for(let a=0;a<c.c.width;a+=4)g.drawImage(c.c,a,0,4,c.h,Math.round(x)+a+Math.round(Math.sin(a*.3+M.tm*40)*w*1.2),Math.round(y-c.h)+Math.round(Math.cos(a*.2+M.tm*34)*w),4,c.h)}else g.drawImage(c.c,Math.round(x),Math.round(y-c.h))}
function drawUmp(){const[x,y]=proj(-3.62,0,NZ+.35);const b=M.b,R=(a,q,w,h,c)=>{g.fillStyle=c;g.fillRect(a|0,q|0,w,h)};const X=Math.round(x),Y=Math.round(y);
  for(let i=0;i<26;i++){R(X-5-i*.16+4,Y-26+i,1,1,'#d8dbe4');R(X+3+i*.22,Y-26+i,1,1,'#8e94a2')}for(let i=0;i<4;i++)R(X-3-i*.8,Y-21+i*6,8+i*2,1,'#d8dbe4');
  figure(g,UMP,{act:'sit',norac:1,look:clamp((b.x+3.6)/3,-.4,1.6),time:M.tm},X+1,Y-21,20,false)}
const UMP={skin:'#f3c6a0',hair:'#3a2418',hs:'warrig',top:'#e8533a',bot:'#3a4a78',lang:1,glas:1};
function drawDoor(){if(M.door<=0)return;const X=M.v.bd,[x,y]=proj(X,0,ZB),[x2,y2]=proj(X+1,2.1,ZB),w=Math.round(x2-x);g.fillStyle='#241430';g.fillRect(x|0,y2|0,w+1,y-y2|0);g.fillStyle='#f0b848';g.fillRect((x|0)+1,(y2|0)+1,w-1,(y-y2|0)-1);g.fillStyle='#f8dc88';g.fillRect((x|0)+1,(y2|0)+1,w-1,8);
  figure(g,MATES[mateI],{act:'lose',norac:1,time:M.tm},x+w/2,y,16.5,false);}
function drawBub(){if(!M.bub||M.door<=0)return;const[x0]=proj(M.v.bd+.5,0,ZB),s=M.bub.s,wd=t=>glyphs(t.toUpperCase(),'s','#241430',1).w;let l=[s];if(wd(s)>108){const m=s.length/2,p=[...s].map((c,i)=>c===' '?i:-99).reduce((a,i)=>Math.abs(i-m)<Math.abs(a-m)?i:a,-99);l=[s.slice(0,p),s.slice(p+1)]}
  const W_=Math.max(...l.map(wd)),h=l.length*10+3,bx=Math.round(clamp(x0-W_/2,117,230-W_)),by=33-h,tx=Math.round(x0);g.fillStyle='#241430';g.fillRect(bx-5,by-1,W_+9,h+2);g.fillRect(tx-3,by+h,6,3);g.fillRect(tx-1,by+h+2,3,2);g.fillStyle='#fff';g.fillRect(bx-4,by,W_+7,h);g.fillRect(tx-2,by+h,4,2);g.fillRect(tx-1,by+h+2,1,1);l.forEach((t,i)=>txt(t,bx+W_/2,by-1+i*10,{c:'#241430',a:1}))}
function panel(x,y,w,h){g.fillStyle='#f4ead0';g.fillRect(x,y,w,h);g.fillStyle='#1c1230';g.fillRect(x+1,y+1,w-2,h-2);g.fillStyle='#3a2a5c';g.fillRect(x+2,y+2,w-4,1)}
function hud(){panel(4,4,106,29);for(const s of[1,0]){const p=M.p[s],y=s?6:18;g.fillStyle=CH_[p.i].bg;g.fillRect(7,y+2,4,8);if(M.srv===s&&M.ph!=='end'){g.fillStyle='#ff7a10';g.fillRect(13,y+4,3,3)}txt(p.ch.n,18,y-1,{c:s===0&&!p.cpu?'#ffe25a':'#fff'});txt(p.g,86,y-1,{c:'#9fe8ff',a:2});txt(ptTxt(s),107,y-1,{c:'#ff9a4a',a:2})}
  const x=W-84;panel(x,4,80,29);txt(M.v.n,W-7,5,{a:2,c:'#fff'});txt(M.kmh?M.kmh+' km/u':'- km/u',W-7,17,{a:2,c:'#9fe8ff'})}
function drawMatch(){const ox=M.shake>0?Math.round(Math.sin(M.tm*90)*2):0;g.save();g.translate(0,ox);g.drawImage(M.v.bg,0,0);drawDoor();
  const b=M.b;if(opt.help&&M.mark&&b.live&&b.n===0&&!M.p[M.mark.s].cpu){const[x,y]=proj(M.mark.x,0,M.mark.z),X=Math.round(x),Y=Math.round(y),k=M.tm*8%2|0;g.fillStyle='#ff9a2a';for(const q of[-1,1]){g.fillStyle='#5a1a10';g.fillRect(X+q*(6+k)-2,Y,5,2);g.fillRect(X-1,Y+q*(3+k),3,2);g.fillStyle='#ff9a2a';g.fillRect(X+q*(6+k)-2,Y,4,1);g.fillRect(X-1,Y+q*(3+k),2,1)}g.fillStyle='#ffe25a';g.fillRect(X-1,Y,3,1)}
  const bb=b.y>0&&M.ph!=='serve'&&M.ph!=='between'&&M.ph!=='intro'&&M.ph!=='end';if(bb)shadow(b.x,b.z,.12);
  const far=b.z>NZ;const q=M.p[1];
  if(far&&b.z>q.z)drawBall();drawP(q);if(far&&b.z<=q.z)drawBall();drawUmp();drawNet();{const[x,y]=proj(3.35,0,NZ-.4);cat(x,y,b.x<-1?-1:b.z>9?0:0,M.tm)}
  const n=M.p[0];if(!far&&b.z>n.z)drawBall();drawP(n);if(!far&&b.z<=n.z)drawBall();
  g.restore();hud();drawBub();
  if(M.msg){const m=M.msg,k=m.s.length>15?1:2,pop=calm?0:Math.max(0,1-m.t*9)*10;txt(m.s,160,92-pop-(k-1)*4,{f:'b',c:m.c,a:1,o:'#2a1238',k})}
  const S=M.p[M.srv];if(!S.cpu&&M.ph==='serve'&&M.t>.9&&!M.demo)txt((two?S.ch.n+', ':'')+'Druk '+KL('a',S.s)+': bal opgooien',160,S.s?38:206,{a:1,o:'#2a1238'});
  if(!S.cpu&&M.ph==='toss')txt('Nog eens '+KL('a',S.s)+': sla!',160,S.s?38:206,{a:1,c:M.t>.4&&M.t<.72?'#ffe25a':'#fff',o:'#2a1238'});
  if(M.demo&&(M.tm*1.5|0)%2)txt('Demo - druk op start',160,206,{a:1,c:'#ffe25a',o:'#2a1238'})}
