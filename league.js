// Shared by index.html (site + scorer) and overlay.html (OBS). Edit teams / schedule here.
export const FIREBASE_CONFIG={apiKey:"AIzaSyCcStK479UEOYlY_uiTgVa0A7uZSNmGpTY",authDomain:"tapeball-league.firebaseapp.com",projectId:"tapeball-league",storageBucket:"tapeball-league.firebasestorage.app",messagingSenderId:"617570189415",appId:"1:617570189415:web:e625202da012c9361054c2"};
export const TEAMS=[
 {id:"thu",name:"Thunder",col:"#FFC400",p:["Altaf bhai (C)","Abrar bhai","Momin","Sarim","Shaiq Feroz","Kashif bhai son","Zeeshan","Imran"]},
 {id:"str",name:"Strikers",col:"#FF4A3D",p:["Ahad bhai (C)","Zain bhai","Ali Raza","Shuja","Jawwad","Fahad","Konain","Noman Ejaz"]},
 {id:"war",name:"Warriors",col:"#3D7BFF",p:["Faheem bhai (C)","Areeb","Taha","Nisar","Kashan","Shaheer","Illiyan Shah"]},
 {id:"tit",name:"Titans",col:"#22C55E",p:["Noel bhai (C)","Owais bhai","Noor bhai","Shawir","Adeel","Daniyal","Ali Hassan","Omer"]}];
export const SCHED=[
 {id:"M1",n:"Match 1",t:"9:05 PM",a:"thu",b:"str"},{id:"M2",n:"Match 2",t:"9:30 PM",a:"war",b:"tit"},
 {id:"M3",n:"Match 3",t:"9:55 PM",a:"thu",b:"war"},{id:"M4",n:"Match 4",t:"10:20 PM",a:"str",b:"tit"},
 {id:"M5",n:"Match 5",t:"10:45 PM",a:"thu",b:"tit"},{id:"M6",n:"Match 6",t:"11:10 PM",a:"str",b:"war"},
 {id:"F",n:"Final",t:"11:35 PM",a:"",b:"",final:true}];
export let OVERS=4, QUOTA=OVERS*6;
/* The league (teams, schedule, overs) can be edited by admins in the app: Firestore doc x/league.
   Until someone saves one, these built-in defaults are used. */
export const DEFAULT_LEAGUE=JSON.parse(JSON.stringify({teams:TEAMS,sched:SCHED,overs:4,bowlMax:1}));
const okId=v=>typeof v==="string"&&/^[\w-]{1,24}$/.test(v),okCol=v=>typeof v==="string"&&/^#[0-9a-f]{6}$/i.test(v);
const validLeague=c=>c&&Array.isArray(c.teams)&&Array.isArray(c.sched)&&c.teams.every(t=>t&&okId(t.id)&&okCol(t.col)&&typeof t.name==="string")
  &&c.sched.every(m=>m&&okId(m.id)&&(m.a===""||okId(m.a))&&(m.b===""||okId(m.b)));
export function applyLeague(cfg){const c=validLeague(cfg)?cfg:DEFAULT_LEAGUE;
 TEAMS.splice(0,TEAMS.length,...JSON.parse(JSON.stringify(c.teams)).map(t=>({p:[],...t})));
 SCHED.splice(0,SCHED.length,...JSON.parse(JSON.stringify(c.sched)));
 OVERS=Math.max(1,parseInt(c.overs)||4);QUOTA=OVERS*6;BOWLER_MAX=Math.max(1,parseInt(c.bowlMax)||1)*6}
export const leagueNow=()=>({teams:JSON.parse(JSON.stringify(TEAMS)),sched:JSON.parse(JSON.stringify(SCHED)),overs:OVERS,bowlMax:BOWLER_MAX/6});
/* innings 0-1 = the match, 2-3 = super over (1 over, 2 wickets) */
export const INN_LABEL=["1st innings","2nd innings","Super Over 1","Super Over 2"];
export const innBalls=k=>k>=2?6:QUOTA;
export const innOvers=k=>k>=2?1:OVERS;
export const targetFor=(inn,k)=>k%2===1&&inn[k-1]?innTot(inn[k-1]).r+1:null;
export let BOWLER_MAX=6; // balls one bowler may bowl (set from the league's "max overs per bowler")
export const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
export const ov=b=>Math.floor(b/6)+"."+(b%6);
export const toBalls=s=>{s=String(s||"0").trim();const [o,r]=s.split(".");return (parseInt(o)||0)*6+Math.min(5,parseInt(r)||0)};
export const num=v=>Math.max(0,parseInt(v)||0);
export function innTot(i){if(!i)return null;const bats=Object.values(i.bat||{}),bw=Object.values(i.bowl||{});
 const r=bats.reduce((a,x)=>a+num(x.r),0)+num(i.ext),w=bats.filter(x=>x.out).length,b=bw.reduce((a,x)=>a+num(x.b),0);return {r,w,b}}
/* helpers that depend on live data (S.m, S.extra, S.names) */
export function makeLeague(S){
const team=id=>TEAMS.find(t=>t.id===id);
const tname=id=>team(id)?.name||"TBD";
const roster=id=>{const t=team(id);return t?[...t.p,...(S.extra[id]||[])]:[]};
const disp=n=>S.names[n]?S.names[n]+(n.endsWith(" (C)")?" (C)":""):n;
const clean=n=>disp(n).replace(" (C)","");
function mdoc(id){const s=SCHED.find(x=>x.id===id)||{id,n:id,t:"",a:"",b:""};const d=S.m[id]||{};return {...s,...d,a:d.a||s.a,b:d.b||s.b,status:d.status||"upcoming",inn:d.inn||[]}}
function result(m){if(m.status!=="done"||m.inn.length<2)return null;const t1=innTot(m.inn[0]),t2=innTot(m.inn[1]);const A=m.inn[0].team,B=m.inn[1].team;
 if(t1.r===t2.r){if(m.inn[3]){const s1=innTot(m.inn[2]),s2=innTot(m.inn[3]),X=m.inn[2].team,Y=m.inn[3].team;
   if(s1.r!==s2.r){const W=s2.r>s1.r?Y:X;return {win:W,lose:W===X?Y:X,so:true,txt:`${tname(W)} won the Super Over`}}return {tie:true,so:true,txt:"Tied, Super Over tied too"}}
  return {tie:true,txt:"Match tied"}}
 if(t2.r>t1.r)return {win:B,lose:A,txt:`${tname(B)} won by ${Math.max(1,roster(B).length-t2.w)} wicket${roster(B).length-t2.w===1?"":"s"}`};
 return {win:A,lose:B,txt:`${tname(A)} won by ${t1.r-t2.r} run${t1.r-t2.r===1?"":"s"}`}}
function table(){const T={};TEAMS.forEach(t=>T[t.id]={id:t.id,p:0,w:0,l:0,t:0,pts:0,rf:0,bf:0,ra:0,ba:0});
 for(const s of SCHED.filter(x=>!x.final)){const m=mdoc(s.id),r=result(m);if(!r)continue;
  m.inn.slice(0,2).forEach((i,k)=>{const x=innTot(i),bat=T[i.team],bowl=T[m.inn[1-k].team];const all=x.w>=roster(i.team).length;const b=all?QUOTA:Math.max(1,x.b);
   bat.rf+=x.r;bat.bf+=b;bowl.ra+=x.r;bowl.ba+=b});
  [m.a,m.b].forEach(id=>T[id].p++);
  if(r.tie){T[m.a].t++;T[m.b].t++;T[m.a].pts++;T[m.b].pts++}else{T[r.win].w++;T[r.win].pts+=2;T[r.lose].l++}}
 return Object.values(T).map(x=>({...x,nrr:(x.bf?x.rf/x.bf*6:0)-(x.ba?x.ra/x.ba*6:0)})).sort((a,b)=>b.pts-a.pts||b.nrr-a.nrr)}
function mvp(m){const sc={};for(const i of m.inn.slice(0,2)){for(const [p,x] of Object.entries(i.bat||{}))sc[p]=(sc[p]||0)+num(x.r)+num(x.s6)*2+num(x.f4);for(const [p,x] of Object.entries(i.bowl||{}))sc[p]=(sc[p]||0)+num(x.w)*20-Math.max(0,num(x.r)-num(x.b)*1.5)/2}
 let best=null;for(const [p,v] of Object.entries(sc))if(!best||v>best[1])best=[p,v];return m.potm||best?.[0]||""}
return {team,tname,roster,disp,clean,mdoc,result,table,mvp}}

/* ---- ball-by-ball engine ----
   Each tap updates the same bat/bowl/ext totals the rest of the site already reads,
   and appends to innings.log with what it changed, so Undo is exact.
   innings.cur = {s: striker, n: non-striker, bw: bowler, pbw: last over's bowler, fh: free hit, solo: last batter alone} */
export const WKINDS=["bowled","caught","run out","stumped","hit wicket","lbw"];
export function addBall(i,e){
 const c=i.cur||(i.cur={});i.log=i.log||[];i.bat=i.bat||{};i.bowl=i.bowl||{};
 const before=innTot(i).b,prev=JSON.parse(JSON.stringify(c));
 const x=e.x||"",r=num(e.r),w=e.w||null,legal=x!=="wd"&&x!=="nb";
 let batR=0,bowlR=0,ext=0;
 if(x==="wd"){ext=1+r;bowlR=1+r}else if(x==="nb"){ext=1;batR=r;bowlR=1+r}else if(x==="b"||x==="lb"){ext=r}else{batR=r;bowlR=r}
 const d={bat:{},bowl:{},ext,out:""};
 if(c.s)d.bat[c.s]={r:batR,b:x==="wd"?0:1,f4:batR===4?1:0,s6:batR===6?1:0};
 if(c.bw)d.bowl[c.bw]={b:legal?1:0,r:bowlR,w:w&&w.k!=="run out"?1:0};
 for(const [p,v] of Object.entries(d.bat)){const o=i.bat[p]||(i.bat[p]={});for(const k in v)o[k]=num(o[k])+v[k]}
 for(const [p,v] of Object.entries(d.bowl)){const o=i.bowl[p]||(i.bowl[p]={});for(const k in v)o[k]=num(o[k])+v[k]}
 i.ext=num(i.ext)+ext;
 let l=x==="wd"?(r?`${r+1}wd`:"wd"):x==="nb"?(r?`nb+${r}`:"nb"):x==="b"?`${r}b`:x==="lb"?`${r}lb`:String(r);
 let out="";
 if(w){out=(w.who==="n"?c.n:c.s)||"";if(out){const o=i.bat[out]||(i.bat[out]={});o.out=true;o.how={k:w.k,bw:c.bw||"",f:w.f||""}}d.out=out;l=(w.k==="run out"&&r?r:"")+"W"}
 const sw=()=>{if(c.n)[c.s,c.n]=[c.n,c.s]};
 if(r%2===1)sw();
 if(out){if(c.s===out)c.s=null;else if(c.n===out)c.n=null}
 c.fh=x==="nb"?true:legal?false:!!c.fh;
 if(legal&&(before+1)%6===0){sw();c.pbw=c.bw||null;c.bw=null}
 if(!c.s&&c.solo&&c.n){c.s=c.n;c.n=null}
 i.log.push({l,ob:Math.floor(before/6),k:w?"W":batR===6?"6":batR===4?"4":x||String(r),who:out,t:Date.now(),u:{c:prev,d}});
}
export function undoBall(i){const e=(i.log||[]).pop();if(!e)return false;const d=e.u.d;
 for(const [p,v] of Object.entries(d.bat)){const o=i.bat[p];if(o)for(const k in v)o[k]=Math.max(0,num(o[k])-v[k])}
 for(const [p,v] of Object.entries(d.bowl)){const o=i.bowl[p];if(o)for(const k in v)o[k]=Math.max(0,num(o[k])-v[k])}
 i.ext=Math.max(0,num(i.ext)-d.ext);
 if(d.out&&i.bat[d.out]){i.bat[d.out].out=false;delete i.bat[d.out].how}
 i.cur=e.u.c;return true}
/* labels of the over in progress (or the one just finished, until the next ball) */
export function thisOver(i){const L=i?.log||[];if(!L.length)return [];const o=L[L.length-1].ob;return L.filter(x=>x.ob===o).map(x=>x.l)}
export function howTxt(h,clean){if(!h)return "out";const b=h.bw?clean(h.bw):"",f=h.f?clean(h.f):"";
 switch(h.k){case"bowled":return `b ${b}`;case"caught":return f?(f===b?`c & b ${b}`:`c ${f} b ${b}`):`caught b ${b}`;case"stumped":return f?`st ${f} b ${b}`:`st b ${b}`;
  case"lbw":return `lbw b ${b}`;case"hit wicket":return `hit wkt b ${b}`;case"run out":return f?`run out (${f})`:"run out";default:return "out"}}

/* replay the log: score after each ball, for fall-of-wickets and over recaps */
export function ballRuns(e){const d=e.u.d;return num(d.ext)+Object.values(d.bat).reduce((a,v)=>a+num(v.r),0)}
export function timeline(i){let r=0,b=0,w=0;return (i?.log||[]).map(e=>{r+=ballRuns(e);if(e.l!=="wd"&&!/wd|nb/.test(e.l))b++;if(e.k==="W")w++;return {...e,r,b,w}})}

/* ---- overlay colour themes: a = accent, ai = text on accent, b1/b2 = bar gradient, ink/mute = text, edge = border ---- */
export const THEMES={
 classic:{name:"Stadium Gold",a:"#ffc400",ai:"#111",b1:"#141414",b2:"#050505",ink:"#fff",mute:"#b5b5b5",edge:"#c8930a"},
 red:{name:"Fire Red",a:"#ff3b3b",ai:"#fff",b1:"#24090b",b2:"#0a0203",ink:"#fff",mute:"#d6b9bb",edge:"#d22b2b"},
 blue:{name:"Ocean Blue",a:"#38a1ff",ai:"#04121f",b1:"#0d1d3a",b2:"#050b18",ink:"#fff",mute:"#aebdd6",edge:"#2f7bff"},
 green:{name:"Pitch Green",a:"#34d27a",ai:"#03200f",b1:"#0c2a19",b2:"#03120a",ink:"#fff",mute:"#a9cdb7",edge:"#1fa75a"},
 white:{name:"Daylight",a:"#111111",ai:"#ffffff",b1:"#ffffff",b2:"#eceff3",ink:"#111",mute:"#5b6470",edge:"#c9ced6"},
 night:{name:"Floodlights",a:"#b77cff",ai:"#16052e",b1:"#1d1236",b2:"#0b0616",ink:"#fff",mute:"#c2b6da",edge:"#8b4dff"},
 sunset:{name:"Sunset",a:"#ff8a1f",ai:"#1f0d00",b1:"#2a140a",b2:"#100602",ink:"#fff",mute:"#dcc0ab",edge:"#e0700f"},
 maroon:{name:"Club Maroon",a:"#efc983",ai:"#3a0d14",b1:"#521122",b2:"#26060d",ink:"#fff",mute:"#dfbfc5",edge:"#c9a05d"},
 teal:{name:"Teal & Copper",a:"#e08b47",ai:"#1a0a00",b1:"#0f4140",b2:"#062322",ink:"#fff",mute:"#a9cbc9",edge:"#c8732f"}};
const hexRgb=h=>{h=String(h||"#000").replace("#","");if(h.length===3)h=h.replace(/./g,"$&$&");const n=parseInt(h,16)||0;return [n>>16&255,n>>8&255,n&255]};
const lum=h=>{const [r,g,b]=hexRgb(h);return (r*299+g*587+b*114)/1000};
const mix=(h,t,f)=>"#"+hexRgb(h).map((c,i)=>Math.round(c+(hexRgb(t)[i]-c)*f).toString(16).padStart(2,"0")).join("");
/* theme = {preset} or {preset:"custom", p1: accent colour, p2: background colour} */
export function themeVars(th){
 if(th&&th.preset==="custom"&&th.p1&&th.p2){const light=lum(th.p2)>150;
  return {a:th.p1,ai:lum(th.p1)>150?"#111":"#fff",b1:th.p2,b2:mix(th.p2,light?"#ffffff":"#000000",.45),ink:light?"#111":"#fff",mute:light?"#555":mix(th.p2,"#ffffff",.65),edge:mix(th.p1,"#000000",.2)}}
 const t=THEMES[th?.preset]||THEMES.classic;const {name,...v}=t;return v}
