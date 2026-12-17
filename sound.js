// Sound effects (synthesised with Web Audio, no files to download) and a voice announcer
// that calls each ball using the browser's built-in speech. Used by index.html and overlay.html.
import {num,ov,innTot,innBalls,targetFor,timeline} from "./league.js";

let AC=null;
export function audioOn(){
  if(!AC){const C=window.AudioContext||window.webkitAudioContext;if(!C)return null;AC=new C()}
  if(AC.state==="suspended")AC.resume();
  return AC;
}
const now=()=>AC.currentTime;
function out(node,gain){const g=AC.createGain();g.gain.value=gain;node.connect(g);g.connect(AC.destination);return g}
function noise(dur){const n=Math.floor(AC.sampleRate*dur),b=AC.createBuffer(1,n,AC.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=Math.random()*2-1;const s=AC.createBufferSource();s.buffer=b;return s}
function shape(g,t0,a,peak,dur){g.gain.setValueAtTime(0.0001,t0);g.gain.exponentialRampToValueAtTime(peak,t0+a);g.gain.exponentialRampToValueAtTime(0.0001,t0+dur)}
function tone(type,f,t0,dur,peak,f2){const o=AC.createOscillator();o.type=type;o.frequency.setValueAtTime(f,t0);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t0+dur);
  const g=AC.createGain();shape(g,t0,0.02,peak,dur);o.connect(g);g.connect(AC.destination);o.start(t0);o.stop(t0+dur+0.05)}
function crowd(dur,peak,t0=now()){const s=noise(dur),bp=AC.createBiquadFilter();bp.type="bandpass";bp.frequency.value=1100;bp.Q.value=0.6;
  const g=AC.createGain();shape(g,t0,dur*0.25,peak,dur);
  const lfo=AC.createOscillator(),lg=AC.createGain();lfo.frequency.value=7;lg.gain.value=peak*0.3;lfo.connect(lg);lg.connect(g.gain);
  s.connect(bp);bp.connect(g);g.connect(AC.destination);s.start(t0);s.stop(t0+dur);lfo.start(t0);lfo.stop(t0+dur)}
function clap(t0,peak){const s=noise(0.08),hp=AC.createBiquadFilter();hp.type="highpass";hp.frequency.value=900;const g=AC.createGain();shape(g,t0,0.003,peak,0.08);s.connect(hp);hp.connect(g);g.connect(AC.destination);s.start(t0);s.stop(t0+0.09)}
function thud(t0,peak=0.9){tone("sine",120,t0,0.35,peak,45)}

const FX={
  cheer(){crowd(2.8,0.55)},
  applause(){const t=now();for(let i=0;i<70;i++)clap(t+Math.random()*2.4,0.15+Math.random()*0.25);crowd(2.6,0.12,t)},
  horn(){const t=now();[233,293,349].forEach(f=>tone("sawtooth",f,t,1.1,0.09));[233,293,349].forEach(f=>tone("sawtooth",f*1.5,t+0.55,0.8,0.05))},
  bell(){const t=now();tone("sine",880,t,1.6,0.35);tone("sine",1320,t,1.0,0.12);tone("sine",880,t+0.35,1.4,0.25)},
  drum(){const t=now();for(let i=0;i<26;i++){const s=noise(0.06),bp=AC.createBiquadFilter();bp.type="bandpass";bp.frequency.value=200;const g=AC.createGain();shape(g,t+i*0.055,0.004,0.12+i*0.02,0.06);s.connect(bp);bp.connect(g);g.connect(AC.destination);s.start(t+i*0.055);s.stop(t+i*0.055+0.07)}thud(t+1.5,1)},
  wicket(){const t=now();thud(t,1);tone("square",620,t+0.05,0.7,0.12,140);crowd(1.8,0.35,t+0.2)},
  four(){const t=now();tone("triangle",988,t,0.25,0.3);tone("triangle",1318,t+0.12,0.4,0.3);crowd(2.2,0.4,t+0.1)},
  six(){FX.horn();crowd(3,0.6,now()+0.15)},
  extra(){const t=now();tone("sine",660,t,0.25,0.25);tone("sine",660,t+0.28,0.25,0.25)},
};
export const SOUNDS=[["cheer","📣 Cheer"],["applause","👏 Applause"],["horn","📯 Horn"],["drum","🥁 Drum roll"],["bell","🔔 Bell"],["wicket","☝️ Wicket"]];
export function sfx(k){if(!audioOn())return;try{FX[k]?.()}catch(e){}}

/* ---------------- voice ---------------- */
let voice=null;
function pickVoice(){const v=speechSynthesis.getVoices();voice=v.find(x=>/en[-_]IN/i.test(x.lang))||v.find(x=>/en[-_]GB/i.test(x.lang))||v.find(x=>/^en/i.test(x.lang))||null}
if(typeof speechSynthesis!=="undefined"){pickVoice();speechSynthesis.onvoiceschanged=pickVoice}
export function speak(text){
  if(!text||typeof speechSynthesis==="undefined")return;
  if(speechSynthesis.pending)speechSynthesis.cancel();
  const u=new SpeechSynthesisUtterance(text);if(voice)u.voice=voice;u.rate=1.02;u.pitch=1;speechSynthesis.speak(u);
}

/* ---------------- what to say / play for a ball ---------------- */
/* dismissal written out for speech ("b X" reads badly aloud) */
function howSay(h,clean){if(!h)return "out";const b=h.bw?clean(h.bw):"the bowler",f=h.f?clean(h.f):"";
  return {bowled:`bowled by ${b}`,caught:f&&f!==b?`caught by ${f}, bowled ${b}`:`caught and bowled by ${b}`,stumped:`stumped${f?" by "+f:""}, bowled ${b}`,lbw:`leg before wicket, bowled ${b}`,"hit wicket":`hit wicket, bowled ${b}`,"run out":`run out${f?" by "+f:""}`}[h.k]||"out"}
export function scoreText(m,L){
  const k=m.inn.length-1,i=m.inn[k];if(!i)return `${L.tname(m.a)} versus ${L.tname(m.b)}. Match starting soon.`;
  const x=innTot(i),t=targetFor(m.inn,k),left=Math.max(0,innBalls(k)-x.b);
  const o=ov(x.b).replace(".0","");let s=`${L.tname(i.team)}, ${x.r} for ${x.w}, after ${o} over${o==="1"?"":"s"}.`;
  const r=L.result(m);if(r)return s+" "+r.txt+".";
  if(t)s+=x.r>=t?` Target reached.`:` They need ${t-x.r} from ${left} ball${left===1?"":"s"}.`;
  return s;
}
export function callBall(m,i,e,L){
  const s=e.u?.c?.s,v=s?i.bat?.[s]:null,name=s?L.clean(s):"";
  let say="",fx="";
  if(e.k==="6"){fx="six";say=`Six! ${name} moves to ${num(v?.r)}.`}
  else if(e.k==="4"){fx="four";say=`Four! ${name}, ${num(v?.r)} off ${num(v?.b)}.`}
  else if(e.k==="W"){fx="wicket";const o=i.bat?.[e.who];say=`Out! ${L.clean(e.who)}, ${howSay(o?.how,L.clean)}, for ${num(o?.r)} off ${num(o?.b)}.`}
  else if(e.k==="wd"){fx="extra";say=e.l==="wd"?"Wide ball.":`Wide, and ${e.l.replace("wd","")} runs.`}
  else if(e.k==="nb"){fx="extra";say="No ball! Free hit coming up."}
  else if(/^[235]$/.test(e.k))say=`${e.k} runs.`;
  const T=timeline(i),last=T[T.length-1];
  const legal=!/wd|nb/.test(e.l);
  if(legal&&last&&last.b%6===0&&last.b>0){fx=fx||"bell";say+=` End of over ${last.b/6}. `+scoreText(m,L)}
  else if(L.result(m)){say+=" "+L.result(m).txt+"."}
  return {say:say.trim(),fx};
}

/* Watches match updates and announces each new ball once. opts() → {voice, fx} */
export function makeAnnouncer(opts){
  let lastKey=null;
  return function(m,L){
    const k=m?m.inn.length-1:-1,i=m?.inn[k],Lg=i?.log||[],e=Lg[Lg.length-1];
    const key=m?`${m.id}|${k}|${Lg.length}`:"";const prev=lastKey;lastKey=key;
    if(prev===null||!e||key===prev)return;
    const [pm,pk,pl]=prev.split("|");
    if(pm!==m.id?Lg.length!==1:(+pk!==k||+pl>=Lg.length))return;
    if(Date.now()-num(e.t)>20000)return;
    const o=opts(),c=callBall(m,i,e,L);
    if(o.fx&&c.fx)sfx(c.fx);
    if(o.voice&&c.say)setTimeout(()=>speak(c.say),o.fx&&c.fx?700:0);
  };
}
