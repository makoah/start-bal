// ---------- schermen ----------
var scene='title';let hotz=[],sel={},clock=0,idle=0,T=null,cfg={c:[0,1],venue:0},back='title',flash=0;
const go=(s)=>{scene=s;flash=calm?0:.12;idle=0;hotz=[];for(const i of inp)i.p={};syncMusic();two=s==='match'&&!!M&&!M.demo&&!M.p[1].cpu};
const tap=(x,y,w,h,f)=>hotz.push({x,y,w,h,f});
const shade=(a,c='#140a26')=>{g.fillStyle=c;g.globalAlpha=a;g.fillRect(0,0,W,H);g.globalAlpha=1};
const bgv=(i,a)=>{g.drawImage(VEN[i].bg,0,0);shade(a)};

// logo: wit met blauw, en het balletje als punt
let logoC;function logo(){if(logoC)return logoC;const t=glyphs('Startbal!','b','#fff',1),k=4,c=mk(t.iw*k+40,t.ih*k+26),x=c.getContext('2d');const on=(i,j)=>i>=0&&j>=0&&i<t.iw&&j<t.ih&&t.d.data[(j*t.iw+i)*4+3]>105&&!(i>=64&&j>=7);
  const ea=f=>{for(let j=0;j<t.ih;j++)for(let i=0;i<t.iw;i++)if(on(i,j))f(i*k+16-Math.round((j-9)*1.3)+(i/8|0)*1-2,j*k+6+Math.round(-Math.sin((i/8|0)/8*3.14)*7)+8)};
  ea((X,Y)=>{x.fillStyle='#12092a';x.fillRect(X-3,Y-3,k+6,k+12)});ea((X,Y)=>{x.fillStyle='#f4f8ff';x.fillRect(X-2,Y-2,k+4,k+4)});ea((X,Y)=>{x.fillStyle='#123a9c';x.fillRect(X-1,Y-1,k+2,k+7)});
  ea((X,Y)=>{for(let q=0;q<k;q++){const yy=Y+q,l=(yy-8)/34;x.fillStyle=l<.3?'#ffffff':l<.48?'#dcecff':l<.56?'#4a86f0':l<.8?'#8cc0ff':'#e8f4ff';x.fillRect(X,yy,k,1)}});
  return logoC=c}
function bigBall(x,y,r){for(let j=-r-1;j<=r+1;j++)for(let i=-r-1;i<=r+1;i++){const d=Math.hypot(i,j);if(d<=r+1){const s=(i+j)/r;g.fillStyle=d>r?'#3a1420':s<-.75?'#fff0d8':s<-.3?'#ffb060':s<.55?'#ff7a10':'#c8440a';g.fillRect(x+i|0,y+j|0,1,1)}}}

function list(id,items,x,y,w,step=15){ // verticale keuzelijst
  let k=sel[id]??0;const P_=inp[0].p,Q=inp[1].p;if(P_.u||Q.u){k=(k+items.length-1)%items.length;sfx('sel')}if(P_.d||Q.d){k=(k+1)%items.length;sfx('sel')}sel[id]=k;
  items.forEach((it,i)=>{const Y=y+i*step,on=i===k;g.fillStyle=on?'#1f4fd8':'rgba(20,10,38,.72)';g.fillRect(x,Y,w,step-2);if(on){g.fillStyle='#8cc0ff';g.fillRect(x,Y,w,1);bigBall(x+8,Y+(step-3)/2|0,3)}
    txt(it.t,x+16,Y+(step-15)/2,{c:on?'#fff':'#d8cfee'});if(it.v!==undefined)txt(it.v,x+w-5,Y+(step-15)/2,{a:2,c:on?'#ffe25a':'#ffb060'});
    tap(x,Y,w,step-1,()=>{sel[id]=i;it.f(1)})});
  const it=items[k];if(P_.a||P_.s||Q.a)it.f(1);else if(it.lr&&(P_.l||P_.r))it.f(P_.l?-1:1)}
const backBtn=f=>{txt(KL('b')+': terug',8,H-14,{c:'#c8b8e8'});tap(0,H-20,70,20,f);if(inp[0].p.b||inp[0].p.esc){sfx('back');f()}};
const head=(s)=>{g.fillStyle='#1f4fd8';g.fillRect(0,0,W,17);g.fillStyle='#8cc0ff';g.fillRect(0,17,W,1);g.fillStyle='#ff7a10';g.fillRect(0,18,W,2);txt(s,160,3,{f:'b',a:1,sh:'#12245c'})};

const SC={
 title(dt){g.drawImage(VEN[0].bg,0,0);shade(.3);
  g.fillStyle='rgba(20,10,38,.34)';for(let y=150;y<H;y++)for(let x=(y&1);x<W;x+=2)if(BAY[(y&3)*4+(x&3)]<(y-150)/4.6)g.fillRect(x,y,1,1);
  const tt=clock%2.4,b1=Math.sin(clock*2)*1.2;
  figure(g,CH_[0],{act:'swing',t:.5,sd:1,by:1.56,time:clock,smile:1,mx:1,mv:.25,run:.8},52,237+b1,88,false);
  figure(g,CH_[1],{act:'ready',smile:1,time:clock*.8},270,237-b1,88,false);
  g.drawImage(logo(),7,8);const bx=300,by=51;bigBall(bx,by-Math.abs(Math.sin(clock*3))*(calm?0:6)|0,6);
  txt('Gangtennis uit het studentenhuis',160,58,{a:1,c:'#ffe9b0',o:'#2a1238'});
  list('title',[{t:'Huistoernooi',f:()=>{sfx('ok');cfg={mode:'cup',c:[cfg.c[0],0],venue:0,slot:0};go('pick')}},{t:'Vrije partij',f:()=>{sfx('ok');cfg={mode:'free',c:cfg.c,venue:cfg.venue,slot:0};go('pick')}},{t:'Met z’n tweeën',f:()=>{sfx('ok');cfg={mode:'duo',c:cfg.c,venue:cfg.venue,slot:0};go('pick')}},{t:'Spelregels',f:()=>{sfx('ok');go('rules')}},{t:'Instellingen',f:()=>{sfx('ok');back='title';go('opts')}}],97,122,126,16);
  if(opt.gold)txt('Gouden ontstoppers: '+opt.gold,160,205,{a:1,c:'#ffe25a',o:'#2a1238'});
  idle+=dt;if(idle>24){const i=Math.random()*8|0;mkMatch({c:[i,(i+1+(Math.random()*7|0))%8],venue:Math.random()*3|0,games:2,level:2,cpu:[true,true],demo:true});M.onEnd=()=>go('title');go('match')}},
 opts(){bgv(2,.66);head('Instellingen');const t=(k)=>({v:opt[k]?'aan':'uit',lr:1,f:()=>{opt[k]=opt[k]?0:1;save();sfx('sel');syncMusic();lines()}});
  list('opts',[{t:'Niveau',v:['Eerstejaars','Ouderejaars','Huisoudste'][opt.level],lr:1,f:d=>{opt.level=(opt.level+d+3)%3;save();sfx('sel')}},{t:'Setlengte',v:opt.games+' games',lr:1,f:d=>{const a=[1,2,4,6];opt.games=a[(a.indexOf(opt.games)+d+4)%4];save();sfx('sel')}},{t:'Landingskruisje',...t('help')},{t:'Muziek',...t('music')},{t:'Geluid',...t('sfx')},{t:'Stemmen huisgenoten',...t('stem')},{t:'Beeldlijnen',...t('lines')},{t:'Klaar',f:()=>{sfx('back');go(back)}}],50,32,220,20);backBtn(()=>go(back))},
 rules(){bgv(1,.76);head('Spelregels');const r=['De muren spelen mee. De achtermuur is uit.','De bal mag één keer stuiten in je eigen vak.','Serveren heet hier startbal: schuin, en','tussen net en servicelijn. Twee kansen.','Telling als bij tennis: 15, 30, 40, game.'];r.forEach((s,i)=>txt(s,160,28+i*12,{a:1,c:i%2?'#e8dcff':'#fff'}));
  [[KL('a'),'Klap','Hard en vlak. Hoge bal? Smash!','#ff5a3a'],[KL('b'),'Lob','Hoog en veilig, over een netspeler heen.','#f0c62c'],[KL('c'),'Bandje','Via de zijmuur. Richting = welke muur.','#3aa0f0']].forEach(([k,n,d,c],i)=>{const y=98+i*27;g.fillStyle='rgba(20,10,38,.8)';g.fillRect(14,y,292,24);g.fillStyle=c;g.fillRect(14,y,24,24);txt(k,27,y+4,{f:'b',a:1,c:'#1c1230'});txt(n,46,y-1,{c});txt(d,46,y+10,{c:'#e8dcff'})});
  txt('Richten: houd een pijl vast terwijl je slaat.',160,181,{a:1,c:'#ffe25a'});txt('Omhoog is diep, omlaag is kort.',160,192,{a:1,c:'#ffe25a'});backBtn(()=>go('title'));if(inp[0].p.a||inp[0].p.s){sfx('ok');go('title')}},
 pick(){bgv(2,.7);const s=cfg.slot,nm=cfg.mode==='duo'?['Speler 1','Speler 2'][s]:s?'Kies je tegenstander':'Kies je huisgenoot';head(nm);let k=cfg.c[s];const P_=inp[0].p,Q=inp[1].p,mv=d=>{k=(k+d+8)%8;sfx('sel')};if(P_.l||Q.l)mv(-1);if(P_.r||Q.r)mv(1);if(P_.u||Q.u||P_.d||Q.d)mv(4);cfg.c[s]=k;
  const ok=()=>{if(s===1&&cfg.c[1]===cfg.c[0]){sfx('bad');return}sfx('ok');if(cfg.mode==='cup'){newCup();go('cup')}else if(!s){cfg.slot=1;if(cfg.c[1]===cfg.c[0])cfg.c[1]=(cfg.c[0]+1)%8;inp[0].p={};inp[1].p={}}else go('venue')};
  for(let i=0;i<8;i++){const x=8+i%4*46,y=26+(i/4|0)*46,on=i===k;g.fillStyle=on?((clock*6|0)%2?'#fff':'#ff7a10'):'#1c1230';g.fillRect(x,y,44,44);g.drawImage(portrait(i),x+2,y+2);if(s&&i===cfg.c[0]){g.fillStyle='rgba(20,10,38,.7)';g.fillRect(x+2,y+2,40,40);txt('P1',x+23,y+15,{a:1,c:'#ffe25a'})}tap(x,y,45,45,()=>{if(cfg.c[s]===i)ok();else{cfg.c[s]=i;sfx('sel')}})}
  const c=CH_[k];g.fillStyle=c.bg;g.fillRect(196,26,116,124);g.fillStyle='rgba(255,255,255,.1)';for(let y=26;y<150;y+=4)g.fillRect(196,y,116,1);g.fillStyle='rgba(20,10,38,.35)';g.fillRect(196,134,116,16);const ct=clock%2.2;figure(g,c,{act:ct<1.1?'ready':'swing',t:clamp((ct-1.1)/.7,0,1),sd:-1,by:1.2,time:clock,smile:1},250,145,60,false);
  panel(8,122,184,78);txt(c.n,14,125,{f:'b',c:'#ffe25a'});txt(c.st,14,136,{c:'#e8dcff'});[['Snelheid',c.v],['Kracht',c.k],['Controle',c.c]].forEach(([n,v],i)=>{txt(n,14,148+i*11,{c:'#fff'});for(let j=0;j<5;j++){g.fillStyle=j<v?'#ff7a10':'#3a2a5c';g.fillRect(84+j*20,153+i*11,18,6);if(j<v){g.fillStyle='#ffc070';g.fillRect(84+j*20,153+i*11,18,1)}}});
  txt('“'+c.q+'”',160,182+20,{a:1,c:'#fff'});g.fillStyle='#1f4fd8';g.fillRect(196,154,116,46);g.fillStyle='#8cc0ff';g.fillRect(196,154,116,1);txt(KL('a')+': kies',254,164,{a:1,c:'#fff',f:'b'});txt(c.n,254,178,{a:1,c:'#ffe25a'});tap(196,26,116,174,ok);
  if(P_.a||P_.s||Q.a)ok();if(P_.b||P_.esc){sfx('back');if(s)cfg.slot=0;else go('title')}tap(0,H-20,70,20,()=>{if(s)cfg.slot=0;else go('title')});txt(KL('b')+': terug',8,H-12,{c:'#c8b8e8'})},
 venue(){bgv(cfg.venue,.6);head('Kies je gang');const P_=inp[0].p,mv=d=>{cfg.venue=(cfg.venue+d+3)%3;sfx('sel')};if(P_.l)mv(-1);if(P_.r)mv(1);const ok=()=>{sfx('ok');start({c:cfg.c,venue:cfg.venue,level:opt.level,cpu:[false,cfg.mode!=='duo']},()=>go('result'))};
  VEN.forEach((v,i)=>{const x=10+i*102,on=i===cfg.venue,y=on?44:50;g.fillStyle=on?'#ff7a10':'#1c1230';g.fillRect(x-2,y-2,100,71);g.drawImage(v.bg,0,0,W,H,x,y,96,67);if(!on){g.fillStyle='rgba(20,10,38,.5)';g.fillRect(x,y,96,67)}tap(x,44,98,76,()=>{if(cfg.venue===i)ok();else{cfg.venue=i;sfx('sel')}})});
  const v=VEN[cfg.venue];txt(v.n,160,130,{f:'b',a:1,c:'#ffe25a',o:'#2a1238'});txt(v.sub,160,146,{a:1});txt('Net van dwarse matrassen',160,158,{a:1,c:'#e8dcff'});txt(KL('a')+': spelen',160,182,{a:1,c:'#9fe8ff'});tap(100,176,120,22,ok);backBtn(()=>{cfg.slot=1;go('pick')});if(P_.a||P_.s)ok()},
 vs(dt){const[a,b]=cfg.vs.c,o=CH_[b];for(const[i,x]of[[a,0],[b,160]])g.drawImage(grad(CH_[i].bg),x,0);g.fillStyle='#140a26';for(let y=0;y<H;y++)g.fillRect(160-((y-112)*.16|0)-2,y,4,1);
  cfg.vt+=dt;const k=calm?0:Math.max(0,1-cfg.vt*3);figure(g,CH_[a],{act:'ready',time:clock,smile:1},78-k*120,246,104,false);figure(g,o,{act:'ready',time:clock+1},242+k*120,246,104,false);
  g.fillStyle='rgba(20,10,38,.82)';g.fillRect(0,168,W,56);txt(CH_[a].n,78,172,{f:'b',a:1,c:'#ffe25a'});txt(o.n,242,172,{f:'b',a:1,c:'#ff9a4a'});txt('“'+o.q+'”',160,188,{a:1});txt((cfg.vs.round!==undefined?['Kwartfinale','Halve finale','Finale'][cfg.vs.round]+' - ':'')+VEN[cfg.vs.venue].n,160,203,{a:1,c:'#9fe8ff'});txt('VS',162,22,{f:'b',a:1,k:3,c:'#fff',o:'#c8372d'});
  const ok=()=>{sfx('ok');const e=cfg.end;mkMatch({...cfg.vs,games:opt.games});M.onEnd=e;two=!cfg.vs.cpu[1];go('match');two=!cfg.vs.cpu[1];sfx('cheer',.6)};tap(0,0,W,H,ok);if(cfg.vt>.4&&(inp[0].p.a||inp[0].p.s||inp[1].p.a))ok()},
 match(dt){const P_=inp[0].p;if(M.demo){if(Object.keys(P_).length){sfx('ok');go('title');return}}else if(P_.s||P_.esc||inp[1].p.s){paused=!paused;sel.pause=0;inp[0].p={};inp[1].p={};sfx('sel')}
  if(!paused){acc+=dt;let f=1;while(acc>=ST){tick(ST);acc-=ST;if(f){f=0;inp[0].p={};inp[1].p={}}if(scene!=='match')return}if(f)keep=true}
  drawMatch();if(paused){shade(.55);txt('Pauze',160,50,{f:'b',a:1,k:2,c:'#ffe25a',o:'#2a1238'});list('pause',[{t:'Doorgaan',f:()=>{paused=false;sfx('ok')}},{t:'Instellingen',f:()=>{back='match';sfx('ok');go('opts')}},{t:'Stoppen',f:()=>{sfx('back');go(M.round!==undefined?'cup':'title')}}],90,92,140,20)}},
 result(){const w=M.w,c=M.p[w],l=M.p[1-w];bgv(M.venue,.62);head('Uitslag');figure(g,c.ch,{act:'win',time:clock,smile:1},60,196,66,false);figure(g,l.ch,{act:'lose',time:clock},268,196,56,false);
  txt(c.ch.n+' wint!',160,32,{f:'b',a:1,c:'#ffe25a',o:'#2a1238'});txt(c.g+' - '+l.g,160,52,{f:'b',a:1,k:2,o:'#2a1238'});const a=M.p[0].st,b=M.p[1].st;
  txt(M.p[0].ch.n,124,84,{a:2,c:'#ffe25a'});txt(M.p[1].ch.n,196,84,{c:'#ff9a4a'});[['Punten',a.win,b.win],['Aces',a.ace,b.ace],['Bandjes',a.bank,b.bank]].forEach(([n,p,q],i)=>{const y=98+i*13;g.fillStyle='rgba(20,10,38,.6)';g.fillRect(100,y+2,120,11);txt(n,160,y,{a:1,c:'#e8dcff'});txt(p,106,y);txt(q,214,y,{a:2})});txt('Langste rally: '+M.best,160,140,{a:1,c:'#9fe8ff'});
  const again=()=>{const m=M;start({c:m.c,venue:m.venue,level:opt.level,cpu:m.cpu},m.onEnd)};list('res',[{t:'Nog een keer',f:()=>{sfx('ok');again()}},{t:'Menu',f:()=>{sfx('ok');go('title')}}],108,164,104,17)},
 cup(){bgv(T.round>2?2:T.round,.72);head('Huistoernooi');const X=[8,92,172,246],Y=[[0,1,2,3,4,5,6,7].map(i=>28+i*20),[0,1,2,3].map(i=>38+i*40),[58,138],[98]];
  g.fillStyle='#8a78b8';for(let r=0;r<3;r++)Y[r].forEach((y,i)=>{const x=X[r]+[74,70,66][r],ny=Y[r+1][i>>1]+7;g.fillRect(x,y+7,6,1);g.fillRect(x+6,Math.min(y+7,ny),1,Math.abs(ny-y-7)+1);g.fillRect(x+6,ny,X[r+1]-x-6,1)});
  T.rows.forEach((row,r)=>row.forEach((i,j)=>{const x=X[r],y=Y[r][j],w=[74,70,66,68][r],me=i===T.me;g.fillStyle=i===null?'rgba(20,10,38,.7)':me?'#1f4fd8':'#2c2050';g.fillRect(x,y,w,15);if(i!==null){g.drawImage(portrait(i),8,4,26,26,x+1,y+1,13,13);txt(CH_[i].kn||CH_[i].n,x+18,y,{c:me?'#ffe25a':'#fff'})}else txt('?',x+w/2,y,{a:1,c:'#8a78b8'})}));
  const op=T.round<3&&!T.out?T.rows[T.round][T.rows[T.round].indexOf(T.me)^1]:null;const play=()=>{sfx('ok');start({c:[T.me,op],venue:T.round,level:opt.level,cpu:[false,true],round:T.round},w=>{if(w===0){advance();go(T.round===3?'trophy':'cup')}else{T.out=true;go('cup')}})};
  if(T.out){txt(CH_[T.me].n+' ligt eruit. Herkansing?',160,186,{a:1,c:'#ff9a4a',o:'#2a1238'});const r=()=>{T.out=false;sfx('ok')};txt(KL('a')+': opnieuw spelen',160,200,{a:1,c:'#9fe8ff'});tap(60,184,200,36,r);if(inp[0].p.a||inp[0].p.s){r();inp[0].p={}}}
  else if(op!==null){txt(['Kwartfinale','Halve finale','Finale'][T.round]+' tegen '+CH_[op].n,160,186,{a:1,c:'#ffe25a',o:'#2a1238'});txt(KL('a')+': spelen op '+VEN[T.round].n,160,200,{a:1,c:'#9fe8ff'});tap(60,184,200,36,play);if(inp[0].p.a||inp[0].p.s)play()}
  if(scene==='cup')backBtn(()=>go('title'))},
 trophy(){g.drawImage(VEN[2].bg,0,0);shade(.35);for(let i=0;i<46;i++){const x=(i*71+Math.sin(clock+i)*9)%W,y=(i*37+clock*(26+i%5*7))%H;g.fillStyle=['#ff7a10','#ffe25a','#1f4fd8','#fff','#e03a5a'][i%5];if(!calm||i%2)g.fillRect(x,y,2,i%3+1)}
  figure(g,CH_[T.me],{act:'win',time:clock*.7,smile:1},160,207,58,false);begin(60,90);ontstopper(30,56,-Math.PI/2,70);outline();cur.x.putImageData(cur.im,0,0);g.drawImage(cur.c,42,96);g.drawImage(cur.c,218,96);txt('Kampioen!',160,24,{f:'b',a:1,k:2,c:'#ffe25a',o:'#2a1238'});txt(CH_[T.me].n+' wint de Gouden Ontstopper',160,46,{a:1,o:'#2a1238'});txt('en hoeft een maand niet te schrobben.',160,57,{a:1,o:'#2a1238'});txt(KL('a')+': terug naar de gang',160,208,{a:1,c:'#9fe8ff',o:'#2a1238'});tap(0,0,W,H,()=>go('title'));if(inp[0].p.a||inp[0].p.s){sfx('ok');go('title')}}};

const gc={};function grad(h){if(gc[h])return gc[h];const c=mk(160,H),x=c.getContext('2d'),b=hex(h);for(let y=0;y<H;y++)for(let i=0;i<160;i++){const d=(BAY[(y&3)*4+(i&3)]/16-.47)*34;x.fillStyle='rgb('+b.map(v=>q9(v*(1.35-y/H*.95)+d))+')';x.fillRect(i,y,1,1)}return gc[h]=c}
function start(o,end){cfg.vs=o;cfg.end=end;cfg.vt=0;go('vs')}
function newCup(){const me=cfg.c[0],boss=me===0?1:me===1?0:7,o=[0,1,2,3,4,5,6,7].filter(i=>i!==me&&i!==boss).sort(()=>Math.random()-.5);const r=[me,...o.slice(0,3)],q=o.slice(3);if(me!==7)q.push(boss);q.sort(()=>Math.random()-.5);T={me,boss,round:0,out:false,rows:[[...r,...q],[null,null,null,null],[null,null],[null]]}}
function advance(){const r=T.rows[T.round],n=T.rows[T.round+1];for(let i=0;i<r.length;i+=2){const[a,b]=[r[i],r[i+1]],pw=c=>CH_[c].v+CH_[c].k+CH_[c].c+rnd(4);n[i/2]=a===T.me||b===T.me?T.me:a===(T.boss??7)||b===(T.boss??7)?T.boss??7:pw(a)>pw(b)?a:b}T.round++;if(T.round===3){opt.gold++;save();sfx('win');sfx('cheer',1)}}

// ---------- lus, formaat, aanraking ----------
let acc=0,lastT=0,keep=false;const ST=1/120;
function frame(t){requestAnimationFrame(frame);if(document.hidden)return;const dt=Math.min(.05,(t-lastT)/1000||0);lastT=t;run(dt);if(!vinger.matches)toetsen()}
function run(dt){clock+=dt;pads();hotz=[];keep=false;const s0=scene;if(Object.keys(inp[0].p).length)idle=0;SC[scene](dt);if(!keep||scene!==s0)for(const i of inp)i.p={};if(flash>0){flash-=dt;shade(clamp(flash/.12,0,1))}}
cv.addEventListener('pointerdown',e=>{window.focus();wake();idle=0;const r=cv.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*W,y=(e.clientY-r.top)/r.height*H;if(scene==='match'){if(M.demo){go('title');return}if(!paused)return}for(let i=hotz.length;i--;){const h=hotz[i];if(x>=h.x&&x<h.x+h.w&&y>=h.y&&y<h.y+h.h){h.f(1);return}}});
function fit(){const st=$('tv'),o=$('kast'),dp=devicePixelRatio||1,cs=getComputedStyle(o),pw=parseFloat(cs.paddingLeft)*2,aw=st.clientWidth-pw,ah=Math.max(150,st.clientHeight-20-$('toets').offsetHeight-parseFloat(cs.paddingTop)-parseFloat(cs.paddingBottom));
  let k=Math.min(aw/W,ah/H)*dp;{const f=Math.floor(k+.02);k=f/k>.88?f:Math.floor(k*8)/8}k/=dp;cv.style.width=W*k+'px';cv.style.height=H*k+'px';$('glas').style.setProperty('--px',k+'px')}
function lines(){$('glas').classList.toggle('lijnen',!!opt.lines)}
new ResizeObserver(fit).observe($('tv'));new ResizeObserver(fit).observe($('toets'));
// toetsen in beeld: lichten op als je ze indrukt
let tmode='',tkeys=[];
const PIJL={l:'←',u:'↑',d:'↓',r:'→'},KLEUR={a:'#ff6a4a',b:'#f0c62c',c:'#5ab4ff',s:'#b9b0cc'};
const cap_=(p,b,t)=>`<button tabindex="-1" data-p="${p}" data-k="${b}" style="--k:${KLEUR[b]||'#f4ead0'}" aria-label="${t}">${t}</button>`;
const groep=(p,ks,lab)=>`<span class="gr">${ks.map(([b,t])=>cap_(p,b,t)).join('')}<em>${lab}</em></span>`;
function toetsen(){const duo=scene==='match'&&two,spel=scene==='match'&&!paused&&!M?.demo,fo=document.hasFocus(),m=!fo&&!duo?'klik':duo&&spel?'duo'+M.p[0].i+M.p[1].i:spel?'spel':scene==='vs'?(cfg.mode==='duo'?'vsduo':'spel'):'menu';
  if(m!==tmode){tmode=m;const pj=Object.entries(PIJL),w=[['u','W'],['l','A'],['d','S'],['r','D']],nm=i=>CH_[i].kn||CH_[i].n,two_=(a,b)=>`<div class="rij"><b>${a}</b>${groep(0,w,'lopen')}${groep(0,[['a','F']],'klap')}${groep(0,[['b','G']],'lob')}${groep(0,[['c','H']],'bandje')}</div><div class="rij"><b>${b}</b>${groep(1,pj,'lopen')}${groep(1,[['a',',']],'klap')}${groep(1,[['b','.']],'lob')}${groep(1,[['c','/']],'bandje')}</div>`;
    $('toets').innerHTML=m==='klik'?'<div class="rij"><strong>Klik eerst op het spel, dan doen de toetsen het</strong></div>':m.startsWith('duo')?two_(nm(M.p[0].i),nm(M.p[1].i)):m==='vsduo'?two_(nm(cfg.c[0]),nm(cfg.c[1])):m==='spel'?`<div class="rij">${groep(0,pj,'lopen, richten')}${groep(0,[['a','Z']],'klap')}${groep(0,[['b','X']],'lob')}${groep(0,[['c','C']],'bandje')}${groep(0,[['s','Enter']],'pauze')}</div>`:`<div class="rij">${groep(0,pj,'bewegen')}${groep(0,[['a','Z']],'kiezen')}${groep(0,[['b','X']],'terug')}</div>`;
    tkeys=[...$('toets').querySelectorAll('button')].map(e=>[e,+e.dataset.p,e.dataset.k])}
  for(const[e,p,b]of tkeys){const on=!!inp[p].h[b];if(e._on!==on)e.classList.toggle('in',e._on=on)}}
$('toets').addEventListener('pointerdown',e=>{e.preventDefault();window.focus();wake();const t=e.target.closest('button');if(!t)return;const p=+t.dataset.p,b=t.dataset.k;setBtn(p,b,true,'m');const up=()=>{setBtn(p,b,false,'m');removeEventListener('pointerup',up);removeEventListener('pointercancel',up)};addEventListener('pointerup',up);addEventListener('pointercancel',up)});
// aanraakknoppen
const held=new Map();
function dpad(e){const r=$('kruis').getBoundingClientRect(),x=(e.clientX-r.left)/r.width*2-1,y=(e.clientY-r.top)/r.height*2-1,d=Math.hypot(x,y);return d<.2?[]:[x<-.38*d?'l':x>.38*d?'r':'',y<-.38*d?'u':y>.38*d?'d':''].filter(Boolean)}
const setPad=(id,bs)=>{const o=held.get(id)||[];for(const b of o)if(!bs.includes(b))setBtn(0,b,false,'t'+id);for(const b of bs)if(!o.includes(b))setBtn(0,b,true,'t'+id);held.set(id,bs);for(const b of['l','r','u','d'])$('kruis').classList.toggle(b,!!inp[0].h[b])};
$('kruis').addEventListener('pointerdown',e=>{e.preventDefault();wake();$('kruis').setPointerCapture(e.pointerId);setPad(e.pointerId,dpad(e))});
$('kruis').addEventListener('pointermove',e=>{if(held.has(e.pointerId))setPad(e.pointerId,dpad(e))});
for(const n of['pointerup','pointercancel','lostpointercapture'])$('kruis').addEventListener(n,e=>{if(held.has(e.pointerId)){setPad(e.pointerId,[]);held.delete(e.pointerId)}});
document.querySelectorAll('[data-b]').forEach(b=>{const k=b.dataset.b;b.addEventListener('pointerdown',e=>{e.preventDefault();wake();b.setPointerCapture(e.pointerId);b.classList.add('in');setBtn(0,k,true,'q'+k)});for(const n of['pointerup','pointercancel','lostpointercapture'])b.addEventListener(n,()=>{b.classList.remove('in');setBtn(0,k,false,'q'+k)});b.addEventListener('click',e=>{if(e.detail===0){wake();inp[0].p[k]=1}});b.addEventListener('contextmenu',e=>e.preventDefault())});

// stand bewaren als de pagina een nieuwe versie krijgt
const state=()=>({T,cfg:{mode:cfg.mode,c:cfg.c,venue:cfg.venue,slot:0},m:scene==='match'&&!M.demo&&!M.over?{c:M.c,venue:M.venue,games:M.games,level:M.level,cpu:M.cpu,round:M.round,score:{g:[M.p[0].g,M.p[1].g],srv:M.srv}}:null});
async function boot(d){d=d||{};try{await Promise.race([Promise.all([document.fonts.load('8px "Press Start 2P"','Aé!'),document.fonts.load('8px Silkscreen','Aé!')]),new Promise(r=>setTimeout(r,2500))])}catch(e){}
  VEN.forEach(bakeVenue);lines();fit();
  if(d.cfg)cfg={...cfg,...d.cfg};if(d.T)T=d.T;
  if(d.m){mkMatch(d.m);M.onEnd=d.m.round!==undefined&&T?w=>{if(w===0){advance();go(T.round===3?'trophy':'cup')}else{T.out=true;go('cup')}}:()=>go('result');go('match');two=!d.m.cpu[1];paused=true}
  $('laad').remove();requestAnimationFrame(frame)}
const hot=window.claude?.hot;hot?.snapshot?.(state);hot?.ready?hot.ready(boot):boot(hot?.data);
