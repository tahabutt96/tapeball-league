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
export const OVERS=4, QUOTA=OVERS*6;
export const BOWLER_MAX=6; // balls one bowler may bowl (1 over)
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
function mdoc(id){const s=SCHED.find(x=>x.id===id);const d=S.m[id]||{};return {...s,...d,a:d.a||s.a,b:d.b||s.b,status:d.status||"upcoming",inn:d.inn||[]}}
function result(m){if(m.status!=="done"||m.inn.length<2)return null;const t1=innTot(m.inn[0]),t2=innTot(m.inn[1]);const A=m.inn[0].team,B=m.inn[1].team;
 if(t1.r===t2.r)return {tie:true,txt:"Match tied"};
 if(t2.r>t1.r)return {win:B,lose:A,txt:`${tname(B)} won by ${Math.max(1,roster(B).length-t2.w)} wicket${roster(B).length-t2.w===1?"":"s"}`};
 return {win:A,lose:B,txt:`${tname(A)} won by ${t1.r-t2.r} run${t1.r-t2.r===1?"":"s"}`}}
function table(){const T={};TEAMS.forEach(t=>T[t.id]={id:t.id,p:0,w:0,l:0,t:0,pts:0,rf:0,bf:0,ra:0,ba:0});
 for(const s of SCHED.filter(x=>!x.final)){const m=mdoc(s.id),r=result(m);if(!r)continue;
  m.inn.forEach((i,k)=>{const x=innTot(i),bat=T[i.team],bowl=T[m.inn[1-k].team];const all=x.w>=roster(i.team).length;const b=all?QUOTA:Math.max(1,x.b);
   bat.rf+=x.r;bat.bf+=b;bowl.ra+=x.r;bowl.ba+=b});
  [m.a,m.b].forEach(id=>T[id].p++);
  if(r.tie){T[m.a].t++;T[m.b].t++;T[m.a].pts++;T[m.b].pts++}else{T[r.win].w++;T[r.win].pts+=2;T[r.lose].l++}}
 return Object.values(T).map(x=>({...x,nrr:(x.bf?x.rf/x.bf*6:0)-(x.ba?x.ra/x.ba*6:0)})).sort((a,b)=>b.pts-a.pts||b.nrr-a.nrr)}
return {team,tname,roster,disp,clean,mdoc,result,table}}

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
