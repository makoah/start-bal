// ---------- basis: scherm, tekst, invoer, geluid ----------
const W=320,H=224,$=i=>document.getElementById(i);
const cv=$('scherm'),g=cv.getContext('2d');g.imageSmoothingEnabled=false;
const clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t,rnd=(a=1,b)=>b===undefined?Math.random()*a:a+Math.random()*(b-a),pick=a=>a[Math.random()*a.length|0];
const gauss=()=>(Math.random()+Math.random()+Math.random()-1.5)/.75;
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const mk=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};

// instellingen bewaren (alleen voor deze browser)
const DEF={level:0,games:2,music:1,sfx:1,stem:1,lines:1,help:1,gold:0};
let opt={...DEF};
try{opt={...DEF,...JSON.parse(localStorage.getItem('startbal')||'{}')}}catch(e){}
const save=()=>{try{localStorage.setItem('startbal',JSON.stringify(opt))}catch(e){}};

// ---------- pixeltekst ----------
const FONT={b:['"Press Start 2P",monospace',8],s:['Silkscreen,monospace',8]};
const tcache=new Map();
function glyphs(str,f,c,k){
  const key=f+c+k+'|'+str;let t=tcache.get(key);if(t)return t;
  if(tcache.size>500)tcache.clear();
  const [fam,sz]=FONT[f],m=mk(4,4).getContext('2d',{willReadFrequently:true});
  m.font=sz+'px '+fam;const w=Math.max(1,Math.ceil(m.measureText(str).width)+1),h=sz+5;
  m.canvas.width=w;m.canvas.height=h;m.font=sz+'px '+fam;m.textBaseline='alphabetic';m.fillStyle='#fff';m.fillText(str,0,sz+1);
  const d=m.getImageData(0,0,w,h),o=mk(w*k,h*k),x=o.getContext('2d');x.fillStyle=c;
  for(let i=0;i<w*h;i++)if(d.data[i*4+3]>105)x.fillRect(i%w*k,(i/w|0)*k,k,k);
  t={c:o,w:w*k,h:h*k,d,iw:w,ih:h};tcache.set(key,t);return t}
// txt: f 'b' groot of 's' klein, a uitlijning 0 links 1 midden 2 rechts, o omlijning
function txt(str,x,y,{f='s',c='#fff',a=0,o=0,k=1,sh=0}={},ctx=g){
  str=String(str).toUpperCase();const t=glyphs(str,f,c,k);x=Math.round(x-(a?t.w/(3-a)*1:0));y=Math.round(y);
  if(o){const s=glyphs(str,f,o,k).c;for(const[dx,dy]of[[-1,0],[1,0],[0,-1],[0,1],[-1,-1],[1,1],[1,-1],[-1,1],[1,2],[0,2]])ctx.drawImage(s,x+dx,y+dy)}
  else if(sh)ctx.drawImage(glyphs(str,f,sh,k).c,x+k,y+k);
  ctx.drawImage(t.c,x,y);return t.w}

// ---------- invoer ----------
const BT=['l','r','u','d','a','b','c','s'];
const mkIn=()=>({h:{},p:{},src:{}});
const inp=[mkIn(),mkIn()];let two=false;
const K1={KeyA:'l',KeyD:'r',KeyW:'u',KeyS:'d',KeyF:'a',KeyG:'b',KeyH:'c'};
const K2={ArrowLeft:'l',ArrowRight:'r',ArrowUp:'u',ArrowDown:'d',Comma:'a',Period:'b',Slash:'c',Numpad1:'a',Numpad2:'b',Numpad3:'c'};
const KS={...K1,...K2,KeyZ:'a',KeyX:'b',KeyC:'c',KeyJ:'a',KeyK:'a',KeyL:'b',KeyB:'c',Space:'a'};
// naam van een knop zoals de speler hem ziet: toets op een computer, letter op een aanraakscherm
const vinger=matchMedia('(pointer:coarse)'),KL=(b,p=0)=>vinger.matches?{a:'A',b:'B',c:'C'}[b]:two?[{a:'F',b:'G',c:'H'},{a:'komma',b:'punt',c:'/'}][p][b]:{a:'Z',b:'X',c:'C'}[b];
const codeVan=e=>{if(e.code&&e.code!=='Unidentified')return e.code;const k=e.key||'';return k.length===1&&/[a-z]/i.test(k)?'Key'+k.toUpperCase():({' ':'Space',',':'Comma','.':'Period','/':'Slash'})[k]||k};
function setBtn(p,b,on,src){const i=inp[p],k=src+b;if(on){if(!i.src[k]&&!i.h[b])i.p[b]=1;i.src[k]=1}else delete i.src[k];i.h[b]=BT.some(x=>x===b)&&Object.keys(i.src).some(x=>x.slice(-1)===b)}
function key(e,on){const code=codeVan(e);
  if(e.ctrlKey||e.metaKey||e.altKey)return;
  if(on&&code==='KeyM'&&!e.repeat){opt.sfx=opt.music=opt.sfx||opt.music?0:1;save();syncMusic();return}
  if(code==='Escape'||code==='KeyP'||code==='Enter'){if(e.target.closest?.('button,a'))return;if(!e.repeat)setBtn(0,'s',on,'k');if(code==='Escape'&&on&&!e.repeat)inp[0].p.esc=1;if(on)wake();e.preventDefault();return}
  const menu=scene!=='match'||paused;let b,p=0;
  if(two&&!menu){if(K1[code])b=K1[code];else if(K2[code]){b=K2[code];p=1}}else b=KS[code];
  if(!b){return}
  if(e.target.closest?.('button,a')&&code==='Space')return;
  e.preventDefault();if(on)wake();if(!e.repeat)setBtn(p,b,on,'k'+code)}
addEventListener('keydown',e=>key(e,true));
addEventListener('keyup',e=>{key(e,false);for(const p of[0,1])for(const b of BT){const c='k'+codeVan(e);if(inp[p].src[c+b])setBtn(p,b,false,c)}});
const release=()=>{for(const i of inp){i.src={};i.h={}}};
addEventListener('blur',()=>{release();if(scene==='match'&&M&&!M.demo)paused=true});
document.addEventListener('visibilitychange',()=>{if(document.hidden){release();if(scene==='match'&&M&&!M.demo)paused=true;ac?.suspend?.();try{speechSynthesis.cancel()}catch(e){}}else ac?.resume?.()});
let padSeen=[0,0];
function pads(){let l=[];try{l=[...navigator.getGamepads?.()||[]].filter(Boolean)}catch(e){}
  l.slice(0,2).forEach((q,n)=>{const p=two&&scene==='match'?n:0,B=i=>q.buttons[i]?.pressed,x=q.axes[0]||0,y=q.axes[1]||0;
    const s={l:x<-.4||B(14),r:x>.4||B(15),u:y<-.4||B(12),d:y>.4||B(13),a:B(0),b:B(1)||B(3),c:B(2),s:B(9)};
    for(const b in s)if(!!s[b]!==!!inp[p].src['g'+n+b]){setBtn(p,b,!!s[b],'g'+n);if(s[b])wake()}})}

// ---------- geluid: kleine FM-synth ----------
let ac,mg,sg,nbuf;
function wake(){if(ac){if(ac.state==='suspended')ac.resume().catch(()=>{});return}
  try{ac=new(window.AudioContext||window.webkitAudioContext)()}catch(e){return}
  const cp=ac.createDynamicsCompressor();cp.connect(ac.destination);mg=ac.createGain();sg=ac.createGain();mg.gain.value=.34;sg.gain.value=.8;mg.connect(cp);sg.connect(cp);
  nbuf=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);const d=nbuf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
  nextT=ac.currentTime+.08;syncMusic()}
function fm(f,t,dur,vol,ratio=1,ix=2,out=sg,f2){
  const c=ac.createOscillator(),m=ac.createOscillator(),mgn=ac.createGain(),v=ac.createGain();
  c.frequency.setValueAtTime(f,t);if(f2)c.frequency.exponentialRampToValueAtTime(f2,t+dur);
  m.frequency.value=f*ratio;mgn.gain.setValueAtTime(f*ix,t);mgn.gain.exponentialRampToValueAtTime(Math.max(1,f*ix*.08),t+dur);
  v.gain.setValueAtTime(.0001,t);v.gain.linearRampToValueAtTime(vol,t+.006);v.gain.exponentialRampToValueAtTime(.0008,t+dur);
  m.connect(mgn);mgn.connect(c.frequency);c.connect(v);v.connect(out);c.start(t);m.start(t);c.stop(t+dur+.02);m.stop(t+dur+.02)}
function noise(t,dur,vol,freq,q=1,type='bandpass',out=sg,att=.003){
  const s=ac.createBufferSource(),fl=ac.createBiquadFilter(),v=ac.createGain();s.buffer=nbuf;s.loop=true;fl.type=type;fl.frequency.value=freq;fl.Q.value=q;
  v.gain.setValueAtTime(.0001,t);v.gain.linearRampToValueAtTime(vol,t+att);v.gain.exponentialRampToValueAtTime(.0006,t+dur);
  s.connect(fl);fl.connect(v);v.connect(out);s.start(t,Math.random()*.5);s.stop(t+dur+.02)}
function sfx(n,o){if(!ac||!opt.sfx)return;const t=ac.currentTime+.005;
  if(n==='hit'){const p=o.p||1;fm(390*p,t,.075,.46,1.62,2.4);fm(820*p,t,.03,.2,1,1);noise(t,.04,.35,1900*p,.8)}
  else if(n==='bounce'){fm(330,t,.07,.28,1,.6,sg,190);noise(t,.02,.1,900)}
  else if(n==='wall'){fm(150,t,.1,.4,1.5,1.2,sg,90);noise(t,.05,.25,500)}
  else if(n==='net'){noise(t,.16,.4,opt.netf||1200,.7);fm(210,t,.12,.2,2.4,3)}
  else if(n==='swish')noise(t,.11,.16,2400,1.4);
  else if(n==='squeak')fm(1500+rnd(500),t,.06,.035,1,.2,sg,1150);
  else if(n==='sel')fm(660,t,.07,.2,2,1);
  else if(n==='ok'){fm(660,t,.08,.22,2,1.4);fm(990,t+.07,.16,.22,2,1.4)}
  else if(n==='back')fm(440,t,.12,.2,2,1,sg,260);
  else if(n==='call'){fm(880,t,.07,.16,1,.5);fm(880,t+.09,.12,.16,1,.5)}
  else if(n==='bad'){fm(260,t,.16,.26,.5,2);fm(196,t+.15,.3,.26,.5,2)}
  else if(n==='cheer'){const v=.1+.16*(o||.5);for(const f of[700,1150,1900])noise(t,1+o,v,f+rnd(150),.7,'bandpass',sg,.16);for(let i=0;i<10*(o||.5)+3;i++)noise(t+.1+i*.075+rnd(.04),.03,.16,1700+rnd(900),2);if(o>.7)fm(900,t+.2,.35,.07,1,.2,sg,1900)}
  else if(n==='door'){fm(95,t,.12,.4,1.4,2);noise(t,.1,.3,300);fm(700,t+.12,.3,.03,1.01,2,sg,980)}
  else if(n==='win')[523,659,784,1047,784,1047,1319].forEach((f,i)=>{fm(f,t+i*.12,.28,.24,2,1.6);fm(f/2,t+i*.12,.22,.16,1,1)})}

// gesproken teksten: Nederlandse stem van het apparaat, anders gemompel uit de synth
let stemmen=[];const haal=()=>{try{stemmen=speechSynthesis.getVoices().filter(v=>/^nl/i.test(v.lang))}catch(e){}};haal();try{speechSynthesis.addEventListener('voiceschanged',haal)}catch(e){}
function praat(s,pt=1){if(!ac||!opt.sfx||!opt.stem)return;if(stemmen.length)try{const u=new SpeechSynthesisUtterance(s.replace(/\bff\b/,'effe').replace('lay-outen','lee-outen').replace(' - ',', '));u.voice=stemmen.find(v=>/nl.NL/i.test(v.lang))||stemmen[0];u.lang=u.voice.lang;u.pitch=pt;u.rate=1.05;u.volume=1;speechSynthesis.cancel();speechSynthesis.speak(u);return}catch(e){}
  const t=ac.currentTime+.25;[...s].forEach((c,i)=>{if(/[aeiou]/i.test(c))fm(150*pt+'aeiou'.indexOf(c.toLowerCase())*16,t+i*.06,.1,.2,2,1.6,sg,135*pt)})}

// eigen titeldeuntje, 32 stappen per deel
const N={};'C,C#,D,D#,E,F,F#,G,G#,A,A#,B'.split(',').forEach((n,i)=>{for(let o=1;o<7;o++)N[n+o]=440*2**((i-9)/12+o-4)});
const P=s=>s.trim().split(/\s+/);
const SONG=[
 {b:P('A2 . A2 A3 . A2 . G2 A2 . A2 A3 . E3 G3 A3 F2 . F2 F3 . F2 . E2 G2 . G2 G3 . D3 F3 G3'),l:P('E5 . . A4 . C5 . E5 D5 . C5 . B4 . A4 . C5 . . F4 . A4 . C5 B4 . A4 . G4 . B4 .')},
 {b:P('A2 . A2 A3 . A2 . G2 A2 . A2 A3 . E3 G3 A3 F2 . F2 F3 . F2 . C3 E2 . E2 E3 . E3 G#3 B3'),l:P('E5 . E5 . G5 . E5 . D5 . E5 . C5 . A4 . F5 . E5 . D5 . C5 . B4 . G#4 . B4 . E5 .')},
 {b:P('D3 . D3 D4 . D3 . C3 G2 . G2 G3 . G2 . B2 C3 . C3 C4 . C3 . B2 A2 . A2 A3 . G2 A2 B2'),l:P('F5 . . D5 . . A4 . D5 . B4 . G4 . B4 . E5 . . C5 . . G4 . C5 . A4 . E4 . A4 .')},
 {b:P('D3 . D3 D4 . D3 . C3 E3 . E3 E4 . E3 . D3 A2 A2 . A2 . A2 A2 . E3 . E3 . G#3 . B3 .'),l:P('F5 . A5 . G5 . F5 . E5 . G#4 . B4 . D5 . C5 . B4 . A4 . . . E5 . E5 . E5 E5 . .')}];
const ORDER=[0,0,1,0,1,2,3];let nextT=0,step=0,wantM=false;
const syncMusic=()=>{wantM=!!opt.music&&(scene!=='match'||M?.demo)};
setInterval(()=>{if(!ac||ac.state!=='running')return;if(!wantM){nextT=ac.currentTime+.1;step=0;return}
  if(nextT<ac.currentTime)nextT=ac.currentTime+.05;
  while(nextT<ac.currentTime+.16){const s=SONG[ORDER[(step/32|0)%ORDER.length]],i=step%32,d=.118,t=nextT+(i%2?.014:0);
    if(s.b[i]!=='.')fm(N[s.b[i]],t,.15,.42,1,2.6,mg);
    if(s.l[i]!=='.'){fm(N[s.l[i]],t,.26,.26,2,1.5,mg);fm(N[s.l[i]]*1.004,t+d*1.5,.2,.08,2,1,mg)}
    if(i%8===0)fm(150,t,.12,.7,1,.5,mg,45);if(i%8===4)noise(t,.12,.45,1700,.6,'bandpass',mg);if(i%2===0)noise(t,.03,.16,7000,1,'highpass',mg);
    nextT+=d;step++}},40);
