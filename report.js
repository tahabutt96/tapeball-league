// Player statistics, ratings, profiles and match-report charts (worm, over-by-over, run sources).
// Pure functions: they take the league helpers from makeLeague(S) and return HTML strings.
import {SCHED,TEAMS,QUOTA,OVERS,num,ov,esc,howTxt,timeline,ballRuns} from "./league.js";

/* ---------------- player stats & rating ---------------- */
export function rating(o){
  const sr=o.b?o.r*100/o.b:0,econ=o.bb?o.rc*6/o.bb:0;
  const bat=o.r+o.f4+o.s6*2+(o.b>=5?(sr-100)/10:0);
  const bowl=o.w*20+o.dots+(o.bb>=6?(9-econ)*3:0);
  const field=o.ct*8+(o.st+o.ro)*10;
  return Math.max(0,Math.round(bat+bowl+field+o.potm*10));
}
export const RATING_HOW="Rating = runs + 1 per four + 2 per six + strike-rate bonus, + 20 per wicket + 1 per dot ball + economy bonus, + 8 per catch, 10 per stumping or run out, + 10 per Player of the Match.";

export function playerStats(L){
  const teamOf=p=>TEAMS.find(t=>L.roster(t.id).includes(p))?.id||"";
  const P={};
  const get=(p,t)=>P[p]||(P[p]={p,t:teamOf(p)||t,ms:new Set(),inn:0,r:0,b:0,f4:0,s6:0,outs:0,hs:0,hsNo:false,bb:0,rc:0,w:0,dots:0,best:null,ct:0,st:0,ro:0,potm:0,log:[]});
  for(const s of SCHED){
    const m=L.mdoc(s.id);if(!m.inn.length)continue;
    m.inn.slice(0,2).forEach(i=>{
      const opp=i.team===m.a?m.b:m.a;
      for(const [p,v] of Object.entries(i.bat||{})){
        if(!(num(v.b)||num(v.r)||v.out))continue;
        const o=get(p,i.team);o.ms.add(m.id);o.inn++;o.r+=num(v.r);o.b+=num(v.b);o.f4+=num(v.f4);o.s6+=num(v.s6);if(v.out)o.outs++;
        if(num(v.r)>o.hs||(num(v.r)===o.hs&&!v.out)){o.hs=num(v.r);o.hsNo=!v.out}
        o.log.push({m:m.id,n:m.n,k:"bat",txt:`${num(v.r)}${v.out?"":"*"} (${num(v.b)})`,how:v.out?howTxt(v.how,L.clean):"not out"});
        const h=v.how;
        if(v.out&&h&&h.f){const f=get(h.f,opp);f.ms.add(m.id);if(h.k==="caught")f.ct++;else if(h.k==="stumped")f.st++;else if(h.k==="run out")f.ro++}
      }
      for(const [p,v] of Object.entries(i.bowl||{})){
        if(!num(v.b))continue;
        const o=get(p,opp);o.ms.add(m.id);o.bb+=num(v.b);o.rc+=num(v.r);o.w+=num(v.w);
        if(!o.best||num(v.w)>o.best.w||(num(v.w)===o.best.w&&num(v.r)<o.best.r))o.best={w:num(v.w),r:num(v.r)};
        o.log.push({m:m.id,n:m.n,k:"bowl",txt:`${num(v.w)}-${num(v.r)} (${ov(num(v.b))})`,how:""});
      }
      for(const e of i.log||[]){const bw=e.u?.c?.bw;if(bw&&e.l==="0")get(bw,opp).dots++}
    });
    if(m.status==="done"){const pm=L.mvp(m);if(pm){get(pm,"").potm++}}
  }
  for(const o of Object.values(P)){o.mp=o.ms.size;delete o.ms;o.rating=rating(o)}
  return P;
}

export function profileHTML(o,L){
  const t=L.team(o.t),sr=o.b?(o.r*100/o.b).toFixed(1):"–",avg=o.outs?(o.r/o.outs).toFixed(1):o.inn?"–":"–",econ=o.bb?(o.rc*6/o.bb).toFixed(2):"–";
  const tile=(v,l)=>`<div class="pt"><b>${v}</b><span>${l}</span></div>`;
  return `<div class="edhead"><div><h2 style="font-size:24px">${esc(L.clean(o.p))}</h2><div class="muted"><span class="dot" style="display:inline-block;background:${t?.col||"#555"};vertical-align:-2px"></span> ${esc(L.tname(o.t))} · ${o.mp} match${o.mp===1?"":"es"}</div></div><button class="btn ghost" style="color:var(--ink);border-color:#3a3a3a" data-pfx>Close</button></div>
  <div class="prating"><b>${o.rating}</b><span>rating points</span></div>
  <h3 class="ph3">Batting</h3><div class="ptiles">${tile(o.r,"Runs")}${tile(o.b,"Balls")}${tile(o.hs+(o.hsNo?"*":""),"Best")}${tile(avg,"Average")}${tile(sr,"Strike rate")}${tile(o.f4,"Fours")}${tile(o.s6,"Sixes")}</div>
  <h3 class="ph3">Bowling</h3><div class="ptiles">${tile(ov(o.bb),"Overs")}${tile(o.w,"Wickets")}${tile(o.rc,"Runs given")}${tile(econ,"Economy")}${tile(o.best?`${o.best.w}-${o.best.r}`:"–","Best")}${tile(o.dots,"Dot balls")}</div>
  <h3 class="ph3">Fielding & awards</h3><div class="ptiles">${tile(o.ct,"Catches")}${tile(o.st,"Stumpings")}${tile(o.ro,"Run outs")}${tile(o.potm,"Player of the match")}</div>
  ${o.log.length?`<h3 class="ph3">Match by match</h3><div class="scroll"><table><tr><th>Match</th><th></th><th>Figures</th><th></th></tr>${o.log.map(x=>`<tr><td>${esc(x.n)}</td><td class="muted">${x.k==="bat"?"Bat":"Bowl"}</td><td><b>${esc(x.txt)}</b></td><td class="muted">${esc(x.how)}</td></tr>`).join("")}</table></div>`:'<p class="muted">No matches played yet.</p>'}
  <p class="muted" style="font-size:12px;margin-top:12px">${RATING_HOW}</p>`;
}

/* ---------------- match report charts ---------------- */
const SURF="#171717",GRID="#2a2a2a",MUTE="#a3a3a3",INK="#f5f5f5";
const nice=v=>{const s=[10,20,25,40,50,60,80,100,120,150,200,250,300];return s.find(x=>x>=v)||Math.ceil(v/50)*50};

function overs(i){ // per over: runs, wickets, score at end
  const T=timeline(i),O=[];
  for(const e of T){const o=O[e.ob]||(O[e.ob]={o:e.ob,r:0,w:0,end:0,wk:0,bw:e.u.c.bw||""});o.r+=ballRuns(e);if(e.k==="W")o.w++;o.end=e.r;o.wk=e.w}
  return O.filter(Boolean);
}
function sources(i){
  const s={dots:0,1:0,2:0,3:0,4:0,6:0,other:0,ext:0};
  for(const e of i.log||[]){const d=e.u.d,br=Object.values(d.bat).reduce((a,v)=>a+num(v.r),0);s.ext+=num(d.ext);
    if(br===0&&!num(d.ext)&&!/wd|nb/.test(e.l))s.dots++;else if(s[br]!==undefined&&br)s[br]+=br;else if(br)s.other+=br}
  return s;
}
const legend=(inns,L)=>`<div class="lgd">${inns.map((i,k)=>`<span><svg width="26" height="10" aria-hidden="true"><line x1="1" y1="5" x2="25" y2="5" stroke="${L.team(i.team)?.col||"#888"}" stroke-width="2.5"${k?' stroke-dasharray="6 4"':""}/></svg>${esc(L.tname(i.team))}${k?" (chasing)":" (batting first)"}</span>`).join("")}</div>`;

function worm(inns,L){
  const W=640,H=250,pl=38,pr=96,pt=12,pb=30,iw=W-pl-pr,ih=H-pt-pb;
  const maxB=Math.max(QUOTA,...inns.map(i=>timeline(i).slice(-1)[0]?.b||0));
  const maxR=nice(Math.max(10,...inns.map(i=>timeline(i).slice(-1)[0]?.r||0)));
  const X=b=>pl+b/maxB*iw,Y=r=>pt+ih-r/maxR*ih;
  let g="";
  for(let k=0;k<=4;k++){const r=maxR*k/4,y=Y(r);g+=`<line x1="${pl}" x2="${pl+iw}" y1="${y}" y2="${y}" stroke="${GRID}" stroke-width="1"/><text x="${pl-6}" y="${y+4}" text-anchor="end" font-size="11" fill="${MUTE}">${r}</text>`}
  const ovs=Math.ceil(maxB/6),step=ovs>10?Math.ceil(ovs/10):1;
  for(let o=0;o<=ovs;o+=step)g+=`<text x="${X(o*6)}" y="${H-10}" text-anchor="middle" font-size="11" fill="${MUTE}">${o}</text>`;
  g+=`<text x="${pl+iw/2}" y="${H}" text-anchor="middle" font-size="10" fill="${MUTE}">overs</text>`;
  const ends=[];
  inns.forEach((i,k)=>{const T=timeline(i),col=L.team(i.team)?.col||"#888";if(!T.length)return;
    const pts=[[0,0],...T.map(e=>[e.b,e.r])].map(([b,r])=>`${X(b).toFixed(1)},${Y(r).toFixed(1)}`).join(" ");
    g+=`<polyline points="${pts}" fill="none" stroke="${col}" stroke-width="2.5" stroke-linejoin="round"${k?' stroke-dasharray="6 4"':""}/>`;
    T.filter(e=>e.k==="W").forEach(e=>{g+=`<circle cx="${X(e.b)}" cy="${Y(e.r)}" r="5" fill="${col}" stroke="${SURF}" stroke-width="2"><title>${esc(L.tname(i.team))} · ${esc(L.clean(e.who))} out at ${e.r}/${e.w} (${ov(e.b)} ov)</title></circle><circle cx="${X(e.b)}" cy="${Y(e.r)}" r="12" fill="transparent"><title>${esc(L.clean(e.who))} out at ${e.r}/${e.w} (${ov(e.b)} ov)</title></circle>`});
    const last=T[T.length-1];ends.push({x:X(last.b),y:Y(last.r),t:`${L.tname(i.team)} ${last.r}/${last.w}`});
  });
  ends.sort((a,b)=>a.y-b.y);for(let n=1;n<ends.length;n++)if(ends[n].y-ends[n-1].y<15)ends[n].y=ends[n-1].y+15;
  ends.forEach(e=>{g+=`<text x="${Math.min(e.x+6,W-pr+6)}" y="${e.y+4}" font-size="12" font-weight="700" fill="${INK}">${esc(e.t)}</text>`});
  return `<svg viewBox="0 0 ${W} ${H}" class="chart" role="img" aria-label="Worm chart: cumulative runs by over for each innings">${g}</svg>`;
}

function manhattan(inns,L){
  const W=640,H=220,pl=38,pr=10,pt=14,pb=30,iw=W-pl-pr,ih=H-pt-pb;
  const per=inns.map(i=>overs(i));const n=Math.max(OVERS,...per.map(p=>p.length));
  const maxR=nice(Math.max(6,...per.flat().map(o=>o.r)));
  const Y=r=>pt+ih-r/maxR*ih,gw=iw/n,bw=Math.min(26,(gw-8)/inns.length-2);
  let g="";
  for(let k=0;k<=4;k++){const r=Math.round(maxR*k/4),y=Y(r);g+=`<line x1="${pl}" x2="${pl+iw}" y1="${y}" y2="${y}" stroke="${GRID}"/><text x="${pl-6}" y="${y+4}" text-anchor="end" font-size="11" fill="${MUTE}">${r}</text>`}
  for(let o=0;o<n;o++){const cx=pl+gw*o+gw/2;g+=`<text x="${cx}" y="${H-10}" text-anchor="middle" font-size="11" fill="${MUTE}">${o+1}</text>`;
    inns.forEach((i,k)=>{const d=per[k].find(x=>x.o===o);if(!d)return;const col=L.team(i.team)?.col||"#888";
      const x=cx-(inns.length*(bw+2))/2+k*(bw+2)+1,y=Y(d.r),h=pt+ih-y,rr=Math.min(4,h/2,bw/2);
      const path=h>0?`M${x},${pt+ih}V${y+rr}Q${x},${y} ${x+rr},${y}H${x+bw-rr}Q${x+bw},${y} ${x+bw},${y+rr}V${pt+ih}Z`:"";
      g+=`<g><title>Over ${o+1} · ${esc(L.tname(i.team))}: ${d.r} run${d.r===1?"":"s"}${d.w?`, ${d.w} wicket${d.w===1?"":"s"}`:""}${d.bw?` · ${esc(L.clean(d.bw))}`:""}</title>${path?`<path d="${path}" fill="${col}"${k?` fill-opacity=".55" stroke="${col}" stroke-width="1.5"`:""}/>`:""}
        ${d.w?`<text x="${x+bw/2}" y="${y-5}" text-anchor="middle" font-size="11" font-weight="800" fill="${INK}">${d.w}W</text>`:""}<rect x="${x-2}" y="${pt}" width="${bw+4}" height="${ih}" fill="transparent"/></g>`});
  }
  return `<svg viewBox="0 0 ${W} ${H}" class="chart" role="img" aria-label="Runs scored in each over, per innings">${g}</svg>`;
}

function sourceBars(i,L){
  const s=sources(i),col=L.team(i.team)?.col||"#888";
  const rows=[["Singles",s[1]],["Twos",s[2]],["Threes",s[3]],["Fours",s[4]],["Sixes",s[6]],["Extras",s.ext]].concat(s.other?[["Other",s.other]]:[]);
  const max=Math.max(1,...rows.map(r=>r[1])),tot=rows.reduce((a,r)=>a+r[1],0)||1;
  return `<div class="srcs"><div class="kicker" style="color:var(--ink)">${esc(L.tname(i.team))} · runs from</div>${rows.map(([l,v])=>`<div class="src"><span>${l}</span><i><b style="width:${v/max*100}%;background:${col}"></b></i><em>${v} <small>${Math.round(v*100/tot)}%</small></em></div>`).join("")}<div class="muted" style="font-size:13px;margin-top:4px">${s.dots} dot ball${s.dots===1?"":"s"}</div></div>`;
}

export function reportHTML(m,L){
  const inns=m.inn.slice(0,2).filter(i=>(i.log||[]).length);
  if(!inns.length)return m.inn.length?`<p class="muted">Charts appear for matches scored ball by ball.</p>`:"";
  const tbl=inns.map(i=>overs(i).map(o=>`<tr><td>${esc(L.tname(i.team))}</td><td class="n">${o.o+1}</td><td>${esc(L.clean(o.bw))}</td><td class="n">${o.r}</td><td class="n">${o.w}</td><td class="n">${o.end}/${o.wk}</td></tr>`).join("")).join("");
  return `${legend(inns,L)}
  <h4 class="ch4">Run progression (worm)</h4>${worm(inns,L)}
  <h4 class="ch4">Runs per over</h4>${manhattan(inns,L)}
  <h4 class="ch4">Where the runs came from</h4><div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(240px,1fr))">${inns.map(i=>sourceBars(i,L)).join("")}</div>
  <details style="margin-top:10px"><summary class="muted" style="cursor:pointer">Over-by-over table</summary><div class="scroll"><table><tr><th>Team</th><th class="n">Over</th><th>Bowler</th><th class="n">Runs</th><th class="n">Wkts</th><th class="n">Score</th></tr>${tbl}</table></div></details>`;
}
