/* index.html 에서 옮긴 스크립트 (2026-12-25, HTML 크기·첫 화면 속도). 순서는 원래 자리대로 defer 로 이어서 돌아요. */

window.addEventListener('scroll',()=>document.getElementById('nav').classList.toggle('scrolled',scrollY>60));
document.querySelectorAll('.nav-links a').forEach(a=>a.addEventListener('click',()=>document.getElementById('navLinks').classList.remove('open')));
const obs=new IntersectionObserver(es=>{es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('show');obs.unobserve(e.target)}})},{threshold:.12,rootMargin:'0px 0px -30px 0px'});
document.querySelectorAll('.rv').forEach(el=>obs.observe(el));
const sObs=new IntersectionObserver(es=>{es.forEach(e=>{if(e.isIntersecting){e.target.querySelectorAll('[data-t]').forEach(el=>{const t=+el.dataset.t;if(el.dataset.d)return;el.dataset.d=1;let c=0;const s=Math.max(1,Math.ceil(t/50));const i=setInterval(()=>{c+=s;if(c>=t){c=t;clearInterval(i)}el.textContent=c.toLocaleString()},25)});sObs.unobserve(e.target)}})},{threshold:.3});
document.querySelectorAll('.stat-strip-inner').forEach(el=>sObs.observe(el));
document.querySelectorAll('.grid3,.grid5,.team-grid').forEach(g=>{g.querySelectorAll('.rv').forEach((el,i)=>{el.style.transitionDelay=(i*.08)+'s'})});
setTimeout(function(){document.querySelectorAll('.bg-deco').forEach(function(el,i){setTimeout(function(){el.classList.add('show')},i*250)})},300);
var mx=0,my=0,cx=0,cy=0;var xhc=document.getElementById('xhc'),xhr=document.getElementById('xhr');
document.addEventListener('mousemove',function(e){mx=e.clientX;my=e.clientY});
function animCur(){cx+=(mx-cx)*.18;cy+=(my-cy)*.18;xhc.style.left=mx+'px';xhc.style.top=my+'px';xhr.style.left=cx+'px';xhr.style.top=cy+'px';var xhr2=document.getElementById('xhr2');if(xhr2){xhr2.style.left=mx+'px';xhr2.style.top=my+'px'}requestAnimationFrame(animCur)}animCur();
document.querySelectorAll('a,button,.card,.ch-card,.del-card,.news-card,.team-card').forEach(function(el){el.addEventListener('mouseenter',function(){xhc.classList.add('hv');xhr.classList.add('hv');var r2=document.getElementById('xhr2');if(r2)r2.classList.add('hv')});el.addEventListener('mouseleave',function(){xhc.classList.remove('hv');xhr.classList.remove('hv');var r2=document.getElementById('xhr2');if(r2)r2.classList.remove('hv')})});

// Click burst on ring
document.addEventListener('mousedown',function(){
  xhr.classList.remove('click');
  void xhr.offsetWidth;
  xhr.classList.add('click');
  setTimeout(function(){xhr.classList.remove('click')},800);
});
window.addEventListener('scroll',function(){var sy=scrollY,dh=document.documentElement.scrollHeight-innerHeight;document.getElementById('prog').style.width=((sy/dh)*100)+'%'});
var actx=null,mGain=null,pGain=null,dly=null,dlyFb=null,dlyLp=null,oscs=[],sndOn=false,curSec=-1,analyser=null;
var chords=[[261.63,329.63,392],[220,261.63,329.63],[293.66,369.99,440],[329.63,415.3,493.88],[349.23,440,523.25],[392,493.88,587.33]];
function initA(){if(actx)return;actx=new(AudioContext||webkitAudioContext)();analyser=actx.createAnalyser();analyser.fftSize=256;mGain=actx.createGain();mGain.gain.value=0;mGain.connect(analyser);analyser.connect(actx.destination);pGain=actx.createGain();pGain.gain.value=0;dly=actx.createDelay(1);dly.delayTime.value=.35;dlyFb=actx.createGain();dlyFb.gain.value=.15;dlyLp=actx.createBiquadFilter();dlyLp.type='lowpass';dlyLp.frequency.value=1000;pGain.connect(mGain);pGain.connect(dly);dly.connect(dlyLp);dlyLp.connect(dlyFb);dlyFb.connect(dly);dlyLp.connect(mGain)}
function buildPad(si){oscs.forEach(function(o){try{o.stop()}catch(e){}});oscs=[];if(!actx)return;var ch=chords[si]||chords[0];ch.forEach(function(f,i){var o=actx.createOscillator();o.type=i===0?'sine':'triangle';o.frequency.value=f*(i===2?.5:.25);o.detune.value=(i-1)*6;var g=actx.createGain();g.gain.value=i===0?.07:.025;o.connect(g);g.connect(pGain);o.start();oscs.push(o)});var sub=actx.createOscillator();sub.type='sine';sub.frequency.value=ch[0]*.125;var sg=actx.createGain();sg.gain.value=.05;sub.connect(sg);sg.connect(pGain);sub.start();oscs.push(sub)}
function sndActivate(){initA();if(actx.state==='suspended')actx.resume();sndOn=true;var now=actx.currentTime;mGain.gain.cancelScheduledValues(now);mGain.gain.setValueAtTime(mGain.gain.value,now);mGain.gain.linearRampToValueAtTime(.6,now+1.2);pGain.gain.cancelScheduledValues(now);pGain.gain.setValueAtTime(0,now);pGain.gain.linearRampToValueAtTime(1,now+1.5);var si=getSec();curSec=si;buildPad(si);document.getElementById('fieldCvs').classList.add('on');document.getElementById('waveCvs').classList.add('on');document.getElementById('tog').classList.add('active')}
function sndDeactivate(){sndOn=false;if(actx){var now=actx.currentTime;mGain.gain.cancelScheduledValues(now);mGain.gain.setValueAtTime(mGain.gain.value,now);mGain.gain.linearRampToValueAtTime(0,now+.6)}document.getElementById('fieldCvs').classList.remove('on');document.getElementById('waveCvs').classList.remove('on');document.getElementById('tog').classList.remove('active')}
function togSound(){if(sndOn)sndDeactivate();else sndActivate()}
function playRustle(){if(!sndOn||!actx)return;if(!noiseB)makeNoise();for(var i=0;i<3+Math.floor(Math.random()*3);i++){var src=actx.createBufferSource();src.buffer=noiseB;src.playbackRate.value=.8+Math.random()*.6;var hp=actx.createBiquadFilter();hp.type='highpass';hp.frequency.value=2000+Math.random()*2000;var g=actx.createGain();var now=actx.currentTime;var d=i*.04+Math.random()*.03;var dur=.05+Math.random()*.08;g.gain.setValueAtTime(0,now+d);g.gain.linearRampToValueAtTime(.025,now+d+.005);g.gain.exponentialRampToValueAtTime(.001,now+d+dur);src.connect(hp);hp.connect(g);g.connect(mGain);src.start(now+d);src.stop(now+d+dur+.05)}}
function playRattle(){if(!sndOn||!actx)return;if(!noiseB)makeNoise();for(var i=0;i<4+Math.floor(Math.random()*4);i++){var src=actx.createBufferSource();src.buffer=noiseB;src.playbackRate.value=1.5+Math.random()*.5;var bp=actx.createBiquadFilter();bp.type='bandpass';bp.frequency.value=800+Math.random()*1500;bp.Q.value=4;var g=actx.createGain();var now=actx.currentTime;var d=i*(.06+Math.random()*.05);var dur=.04+Math.random()*.04;g.gain.setValueAtTime(0,now+d);g.gain.linearRampToValueAtTime(.05,now+d+.002);g.gain.exponentialRampToValueAtTime(.001,now+d+dur);src.connect(bp);bp.connect(g);g.connect(mGain);src.start(now+d);src.stop(now+d+dur+.05)}}
var noiseB=null;function makeNoise(){if(!actx)return;var sz=actx.sampleRate*2;noiseB=actx.createBuffer(1,sz,actx.sampleRate);var d=noiseB.getChannelData(0);for(var i=0;i<sz;i++)d[i]=Math.random()*2-1}
document.querySelectorAll('.card,.ch-card,.del-card,.news-card,.team-card').forEach(function(c){c.addEventListener('mouseenter',function(){if(!actx)initA();if(actx&&actx.state==='suspended')actx.resume();if(!actx)return;var o=actx.createOscillator();o.type='sine';o.frequency.value=2000+Math.random()*1500;var g=actx.createGain();var now=actx.currentTime;g.gain.setValueAtTime(.015,now);g.gain.exponentialRampToValueAtTime(.001,now+.06);o.connect(g);g.connect(actx.destination);o.start(now);o.stop(now+.07)});c.addEventListener('click',function(){if(!actx)initA();if(actx&&actx.state==='suspended')actx.resume();if(!actx)return;var now=actx.currentTime;var o=actx.createOscillator();o.type='sine';o.frequency.value=800;var g=actx.createGain();g.gain.setValueAtTime(.05,now);g.gain.exponentialRampToValueAtTime(.001,now+.12);o.connect(g);g.connect(actx.destination);o.start(now);o.stop(now+.15);for(var i=0;i<3;i++){var t=actx.createOscillator();t.type='sine';t.frequency.value=1200+Math.random()*1800;var tg=actx.createGain();var d=i*.05+Math.random()*.03;tg.gain.setValueAtTime(0,now+d);tg.gain.linearRampToValueAtTime(.03,now+d+.002);tg.gain.exponentialRampToValueAtTime(.001,now+d+.07);t.connect(tg);tg.connect(actx.destination);t.start(now+d);t.stop(now+d+.09)}})});
function getSec(){var secs=document.querySelectorAll('section,.demo-bg,.reg-bg,.stat-strip');var cur=0;secs.forEach(function(s,i){if(s.getBoundingClientRect().top<innerHeight*.5)cur=i});return cur}
function changeSec(idx){if(!sndOn||!actx||idx===curSec)return;curSec=idx;playRustle();var now=actx.currentTime;pGain.gain.cancelScheduledValues(now);pGain.gain.setValueAtTime(pGain.gain.value,now);pGain.gain.linearRampToValueAtTime(0,now+.4);setTimeout(function(){buildPad(idx);if(actx&&sndOn){var t=actx.currentTime;pGain.gain.cancelScheduledValues(t);pGain.gain.setValueAtTime(0,t);pGain.gain.linearRampToValueAtTime(1,t+.8)}},420)}
var lsr=0,lsy=0;window.addEventListener('scroll',function(){changeSec(getSec());var now=Date.now();if(sndOn&&now-lsr>800&&Math.abs(scrollY-lsy)>150){lsr=now}lsy=scrollY});
var fc=document.getElementById('fieldCvs'),fctx=fc.getContext('2d'),pts=[];
function rsz(){fc.width=innerWidth;fc.height=innerHeight;var wc=document.getElementById('waveCvs');wc.width=innerWidth;wc.height=80}rsz();addEventListener('resize',rsz);
for(var i=0;i<40;i++)pts.push({x:Math.random()*fc.width,y:Math.random()*fc.height,r:Math.random()*1.2+.4,vx:(Math.random()-.5)*.16,vy:(Math.random()-.5)*.16,h:165+Math.random()*35,a:Math.random()*.16+.03});
function drawField(){fctx.clearRect(0,0,fc.width,fc.height);for(var i=0;i<pts.length;i++){var p=pts[i];var dx=mx-p.x,dy=my-p.y,dist=Math.sqrt(dx*dx+dy*dy);if(dist<180&&dist>0){p.vx+=dx/dist*.018;p.vy+=dy/dist*.018}p.vx*=.99;p.vy*=.99;p.x+=p.vx;p.y+=p.vy;if(p.x<0||p.x>fc.width)p.vx*=-1;if(p.y<0||p.y>fc.height)p.vy*=-1;fctx.beginPath();fctx.arc(p.x,p.y,p.r,0,Math.PI*2);fctx.fillStyle='hsla('+p.h+',70%,55%,'+p.a+')';fctx.fill();for(var j=i+1;j<pts.length;j++){var q=pts[j],d2=Math.sqrt((p.x-q.x)*(p.x-q.x)+(p.y-q.y)*(p.y-q.y));if(d2<110){fctx.beginPath();fctx.moveTo(p.x,p.y);fctx.lineTo(q.x,q.y);fctx.strokeStyle='rgba(0,210,180,'+(0.02*(1-d2/110))+')';fctx.lineWidth=.5;fctx.stroke()}}}requestAnimationFrame(drawField)}drawField();
var wc=document.getElementById('waveCvs'),wctx=wc.getContext('2d');
function drawWave(){wctx.clearRect(0,0,wc.width,wc.height);if(!analyser||!sndOn){requestAnimationFrame(drawWave);return}var buf=new Uint8Array(analyser.frequencyBinCount);analyser.getByteFrequencyData(buf);var bw=wc.width/buf.length*2.5,x=0;for(var i=0;i<buf.length;i++){var h=(buf[i]/255)*60;wctx.fillStyle='hsla('+(170+buf[i]*.3)+',70%,55%,.25)';wctx.fillRect(x,wc.height-h,bw-1,h);x+=bw;if(x>wc.width)break}requestAnimationFrame(drawWave)}drawWave();
var pc=document.getElementById('pillCvs'),pctx=pc.getContext('2d'),pills=[],flr=0;
var palettes=[{c:'#00d2b4',b:'#00e8c8'},{c:'#00e8c8',b:'#e8eef4'},{c:'#72f2de',b:'#00e8c8'},{c:'#00d2b4',b:'#e8eef4'},{c:'#00a892',b:'#72f2de'}];
function pillRsz(){pc.width=innerWidth;pc.height=innerHeight;flr=pc.height-20}pillRsz();addEventListener('resize',pillRsz);
function mkPill(x){var pl=palettes[Math.floor(Math.random()*palettes.length)],rnd=Math.random()>.7;return{x:x!==undefined?x:Math.random()*pc.width,y:-30,vx:(Math.random()-.5)*2,vy:Math.random()*1.5,rot:Math.random()*Math.PI*2,vrot:(Math.random()-.5)*.15,w:rnd?18:Math.random()*12+22,h:rnd?18:Math.random()*3+9,rnd:rnd,cc:pl.c,bc:pl.b,alpha:Math.random()*.4+.45,bounces:0,life:1}}
var spT=0;
// ═══ 4구역 비밀 멜로디 시스템 (우클릭) ═══

// ═══ 4구역 비밀 멜로디 시스템 (우클릭) ═══
// 화면을 2x2로 나눠 각 구역마다 다른 짧은 멜로디 재생
var noteFreq = {
  'C':261.63,'D':293.66,'E':329.63,'F':349.23,'G':392.00,'A':440.00,'B':493.88,
  'C5':523.25,'D5':587.33,'E5':659.25,'F5':698.46,'G5':783.99,'A5':880.00,'B5':987.77,
  'A3':220.00,'B3':246.94,'G3':196.00
};
// 각 구역별 멜로디: [음, 박자(초)]
// 각 구역별 짧은 어절 (2~3음, 1.5초 이내)
var zoneMelodies = {
  TL: { // 좌상단 — "환희의 송가" 첫 어절
    name:'Ode to Joy',
    notes:['E4','E4','F4'],  // 미-미-파
    color:'#00e8c8'
  },
  TR: { // 우상단 — "섬집 아기" 첫 어절
    name:'Korean Lullaby',
    notes:['G4','E4','C4'],  // 솔-미-도
    color:'#72f2de'
  },
  BL: { // 좌하단 — "Amazing Grace" 첫 어절
    name:'Amazing Grace',
    notes:['C4','E4','C4'],  // 도-미-도
    color:'#00d2b4'
  },
  BR: { // 우하단 — MedIT 모티프 첫 어절
    name:'MedIT Theme',
    notes:['C4','E4','G4'],  // 도-미-솔 (안정감)
    color:'#8fb3ff'
  }
};

function getZone(x, y){
  var midX = innerWidth/2, midY = innerHeight/2;
  if(x < midX && y < midY) return 'TL';
  if(x >= midX && y < midY) return 'TR';
  if(x < midX && y >= midY) return 'BL';
  return 'BR';
}

var melodyPlaying = false;
var pianoSampler = null;
var samplerReady = false;

// Tone.js Sampler 초기화 (Salamander Grand Piano - 무료 CC 라이선스)
function initSampler(){
  if(pianoSampler || typeof Tone === 'undefined') return;
  pianoSampler = new Tone.Sampler({
    urls: {
      'C4': 'C4.mp3',
      'D#4': 'Ds4.mp3',
      'F#4': 'Fs4.mp3',
      'A4': 'A4.mp3'
    },
    release: 1.2,
    baseUrl: 'vendor/audio/salamander/',
    onload: function(){samplerReady = true;}
  });
  // 볼륨 낮춤 (-12dB) - 너무 시끄럽지 않게
  var vol = new Tone.Volume(-12).toDestination();
  // 살짝 잔향 (자연스러운 공간감)
  var reverb = new Tone.Reverb({decay: 1.8, wet: 0.25}).connect(vol);
  pianoSampler.connect(reverb);
}

function playMelody(zone){
  if(melodyPlaying) return;
  if(!pianoSampler) initSampler();
  if(!samplerReady){
    // 샘플 아직 로드 안 됨 - 조용히 대기
    return;
  }
  var melody = zoneMelodies[zone];
  if(!melody) return;
  
  // Tone.js 컨텍스트 시작 (브라우저 자동재생 정책 회피)
  if(Tone.context.state !== 'running') Tone.start();
  
  melodyPlaying = true;
  var now = Tone.now();
  var noteSpacing = 0.4; // 각 음 간격 0.4초
  var noteDur = '4n';    // 4분음표 (자연스러운 길이)
  
  melody.notes.forEach(function(note, i){
    pianoSampler.triggerAttackRelease(note, noteDur, now + i * noteSpacing, 0.6);
  });
  
  // 멜로디 종료 후 잠금 해제 (음 개수 × 간격 + 여유 1초)
  var totalTime = melody.notes.length * noteSpacing * 1000 + 1000;
  setTimeout(function(){melodyPlaying = false}, totalTime);
}

function showMelodyToast(x, y, zone){
  var melody = zoneMelodies[zone];
  if(!melody) return;
  var el = document.createElement('div');
  el.textContent = melody.name;
  el.style.cssText = 'position:fixed;left:'+x+'px;top:'+y+'px;font-family:Georgia,"Times New Roman",serif;font-style:italic;font-size:1rem;font-weight:400;color:'+melody.color+';pointer-events:none;z-index:9998;transform:translate(-50%,-50%);transition:all 2s cubic-bezier(.16,1,.3,1);text-shadow:0 0 18px '+melody.color+'66;letter-spacing:.06em;opacity:.6;filter:blur(.4px);white-space:nowrap';
  document.body.appendChild(el);
  requestAnimationFrame(function(){
    el.style.transform = 'translate(-50%,-220%)';
    el.style.opacity = '0';
    el.style.filter = 'blur(2px)';
  });
  setTimeout(function(){el.remove()},2100);
}

document.addEventListener('click',function(e){
  // 좌클릭: 알약 우수수 + 약통 사운드 복원
  var bx=e.clientX,by=e.clientY;
  var count=8+Math.floor(Math.random()*8);
  for(var i=0;i<count;i++){var p=mkPill(bx+(Math.random()-.5)*40);p.y=by+Math.random()*20;p.vy=Math.random()*4+1;p.vx=(Math.random()-.5)*6;p.alpha=Math.random()*.5+.4;pills.push(p)}
  while(pills.length>40)pills.shift();
  
  // 약 사운드 (사운드 토글 OFF여도 자동 재생)
  if(!actx)initA();
  if(actx&&actx.state==='suspended')actx.resume();
  if(!actx)return;
  var now=actx.currentTime;
  
  // 1. 유리 클링크 (약병 입구 부딪히는 고음)
  var o=actx.createOscillator();o.type='sine';o.frequency.value=1200+Math.random()*600;
  var g=actx.createGain();
  g.gain.setValueAtTime(.04,now);
  g.gain.exponentialRampToValueAtTime(.001,now+.15);
  o.connect(g);g.connect(actx.destination);
  o.start(now);o.stop(now+.18);
  
  // 2. 연쇄 알약 낙하음 (5개 탁탁탁)
  for(var j=0;j<5;j++){
    var t=actx.createOscillator();t.type='sine';t.frequency.value=1800+Math.random()*2000;
    var tg=actx.createGain();var d=j*.04+Math.random()*.03;
    tg.gain.setValueAtTime(0,now+d);
    tg.gain.linearRampToValueAtTime(.025,now+d+.002);
    tg.gain.exponentialRampToValueAtTime(.001,now+d+.06);
    t.connect(tg);tg.connect(actx.destination);
    t.start(now+d);t.stop(now+d+.08);
  }
  
  // 3. 약통 래틀 (필터된 노이즈 버스트 4개)
  if(!noiseB)makeNoise();
  if(noiseB){
    for(var k=0;k<4;k++){
      var src=actx.createBufferSource();src.buffer=noiseB;
      src.playbackRate.value=1.5+Math.random()*.5;
      var bp=actx.createBiquadFilter();bp.type='bandpass';
      bp.frequency.value=800+Math.random()*1500;bp.Q.value=4;
      var gn=actx.createGain();var dd=k*(.06+Math.random()*.05);
      var dur=.04+Math.random()*.04;
      gn.gain.setValueAtTime(0,now+dd);
      gn.gain.linearRampToValueAtTime(.04,now+dd+.002);
      gn.gain.exponentialRampToValueAtTime(.001,now+dd+dur);
      src.connect(bp);bp.connect(gn);gn.connect(actx.destination);
      src.start(now+dd);src.stop(now+dd+dur+.05);
    }
  }
  // 첫 클릭 시 피아노 샘플 미리 로드 (우클릭 시 즉시 재생되도록)
  if(!pianoSampler) initSampler();
});

// ═══ RIGHT CLICK — 알약 폭발 효과만 ═══
document.addEventListener('contextmenu',function(e){
  e.preventDefault();
  var bx=e.clientX,by=e.clientY;
  
  // 알약 폭발 (방사형으로 16개)
  var count=16;
  for(var i=0;i<count;i++){
    var angle=(Math.PI*2*i/count)+Math.random()*.3;
    var speed=3+Math.random()*3;
    var p=mkPill(bx);p.y=by;
    p.vx=Math.cos(angle)*speed;
    p.vy=Math.sin(angle)*speed-1.5;
    p.vrot=(Math.random()-.5)*.3;
    p.alpha=.7+Math.random()*.3;
    pills.push(p);
  }
  while(pills.length>50)pills.shift();
});
function dPill(p){pctx.save();pctx.globalAlpha=p.alpha*p.life;pctx.translate(p.x,p.y);pctx.rotate(p.rot);if(p.rnd){var gr=pctx.createRadialGradient(-p.w*.3,-p.w*.3,0,0,0,p.w);gr.addColorStop(0,p.bc);gr.addColorStop(1,p.cc);pctx.fillStyle=gr;pctx.beginPath();pctx.arc(0,0,p.w/2,0,Math.PI*2);pctx.fill();pctx.fillStyle='rgba(255,255,255,.35)';pctx.beginPath();pctx.arc(-p.w*.2,-p.w*.2,p.w*.18,0,Math.PI*2);pctx.fill()}else{var hw=p.w/2,hh=p.h/2;pctx.fillStyle=p.cc;pctx.beginPath();pctx.arc(-hw+hh,0,hh,Math.PI/2,Math.PI*1.5);pctx.lineTo(0,-hh);pctx.lineTo(0,hh);pctx.closePath();pctx.fill();pctx.fillStyle=p.bc;pctx.beginPath();pctx.arc(hw-hh,0,hh,Math.PI*1.5,Math.PI/2);pctx.lineTo(0,hh);pctx.lineTo(0,-hh);pctx.closePath();pctx.fill();pctx.fillStyle='rgba(255,255,255,.4)';pctx.beginPath();pctx.ellipse(-p.w*.15,-hh*.4,p.w*.3,hh*.3,0,0,Math.PI*2);pctx.fill()}pctx.restore();if(p.y>flr-40){var sd=(p.y-(flr-40))/40;pctx.save();pctx.globalAlpha=sd*.2*p.life;pctx.fillStyle='#000';pctx.beginPath();pctx.ellipse(p.x,flr+8,p.w*.6,3,0,0,Math.PI*2);pctx.fill();pctx.restore()}}
function uPill(p){p.vy+=.25;p.vx*=.995;p.vy*=.998;p.x+=p.vx;p.y+=p.vy;p.rot+=p.vrot;if(p.x<p.w/2){p.x=p.w/2;p.vx*=-.7}if(p.x>pc.width-p.w/2){p.x=pc.width-p.w/2;p.vx*=-.7}if(p.y>flr){p.y=flr;if(Math.abs(p.vy)>.5){p.vy*=-.65;p.vx*=.88;p.vrot*=.7;p.bounces++;if(sndOn&&actx&&Math.abs(p.vy)>2){var o=actx.createOscillator();o.type='sine';o.frequency.value=600+Math.random()*400;var g=actx.createGain();var now=actx.currentTime;g.gain.setValueAtTime(.015,now);g.gain.exponentialRampToValueAtTime(.001,now+.08);o.connect(g);g.connect(mGain);o.start(now);o.stop(now+.1)}}else{p.vy=0;p.vrot*=.9}}if(p.bounces>4)p.life-=.008}
function drawPills(){pctx.clearRect(0,0,pc.width,pc.height);for(var i=pills.length-1;i>=0;i--){uPill(pills[i]);if(pills[i].life<=0){pills.splice(i,1);continue}dPill(pills[i])}requestAnimationFrame(drawPills)}drawPills();
