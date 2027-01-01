/* שכבות מעל נתוני המקור: השלמת חילוץ בין קטעים מקבילים (data/fill.js), ותיקונים ידניים (data/fixes.js ומה שנשמר בדפדפן).
   נתוני המקור אינם משתנים. כששכבה דלוקה נבנה עותק של הסעיף, וכל מה שנגזר ממנו מחושב מחדש. ציון התוכן של הדר אינו מחושב מחדש. */
'use strict';
(()=>{const R=R3,{store,pref}=R,NO=['appearsIn','mentions'];let F=null,ship={},base=null,on='';const L={};
R.fill=d=>{F=d;R.FL=d};R.fixes=d=>{ship=d||{}};
const mine=()=>store.get('fixes',{}),ct=g=>R.cat(g.t,g.sf),fam=c=>R.C.by[c].family;
const ops=s=>pref.fix===false?[]:[...(ship[s]||[]),...(mine()[s]||[])];
const find=(d,l)=>d.groups.findIndex(g=>g.l===l&&!g.x);
/* הצומת הקרוב ביותר למקום מסוים, מבין צומתי המושג */
const near=(N,g,at)=>{let b=-1,m=1e9;N.forEach((n,i)=>{if(n.g!==g)return;const k=n.s.length?Math.min(...n.s.map(z=>Math.abs(z[0]-at))):1e8;if(b<0||k<m){b=i;m=k}});return b};
const addNode=(d,c,g,s,x)=>{const G=d.groups[g],o=x.from!=null?d.nodes[x.from][x.i]:null;d.nodes[c].push({l:o?.l||G.l,t:o?.t||G.t,d:o?.d||'',s,g,...(x.from!=null?{f:x.from}:{m:1})})};
/* בונה עותק של הסעיף עם השלמות (fl) ותיקונים (op) */
const build=(raw,fl,op)=>{const d={...raw,nodes:{},edges:{},groups:raw.groups.map(g=>({...g,ms:g.ms&&{...g.ms}}))};d.cs.forEach(c=>{d.nodes[c]=raw.nodes[c].slice();d.edges[c]=raw.edges[c].slice()});
 if(fl){const no=new Set(op.filter(o=>o.k==='no').map(o=>o.c+'|'+o.l));fl.n.forEach(([c,g,s,from,i])=>no.has(c+'|'+d.groups[g].l)||addNode(d,c,g,s,{from,i}));(fl.o||[]).forEach(([c,g,s,from,i])=>addNode(d,c,g,s,{from,i}));fl.e.forEach(([c,g,r,h,z,from])=>{const a=near(d.nodes[c],g,z[0]),b=near(d.nodes[c],h,z[0]);if(a>=0&&b>=0)d.edges[c].push([a,r,b,d.text[c].slice(...z),z,from])})}
 op.forEach(o=>{if(o.k==='add'){if(!d.nodes[o.c])return;let g=find(d,o.l);if(g<0){g=d.groups.length;d.groups.push({l:o.l,t:o.t,n:0,c:[],r:0,new:1})}const have=d.nodes[o.c].find(n=>n.g===g);if(have){const i=d.nodes[o.c].indexOf(have);if(!have.s.some(z=>z[0]===o.s[0]&&z[1]===o.s[1]))d.nodes[o.c][i]={...have,s:[...have.s,o.s]}}else addNode(d,o.c,g,[o.s],{})}
  else if(o.k==='del'){const g=find(d,o.l);if(g<0||!d.nodes[o.c])return;const t=d.groups.length;d.groups.push({...d.groups[g],x:1,n:0,c:[],r:0,ms:undefined});const ix=new Set();d.nodes[o.c]=d.nodes[o.c].map((n,i)=>n.g===g?(ix.add(i),{...n,g:t}):n);d.edges[o.c]=d.edges[o.c].map(e=>ix.has(e[0])||ix.has(e[2])?[e[0],'appearsIn',e[2],e[3],e[4]]:e)}
  else if(o.k==='merge'){const a=find(d,o.a),b=find(d,o.b);if(a<0||b<0||a===b)return;d.cs.forEach(c=>{d.nodes[c]=d.nodes[c].map(n=>n.g===a?{...n,g:b}:n)});if(!d.groups[b].sf&&d.groups[a].sf)d.groups[b].sf=d.groups[a].sf;d.groups[b].mg=[...(d.groups[b].mg||[]),o.a]}});
 R.prep(d);d.groups.forEach((g,i)=>{const c=d.cs.filter(c=>d.gn[c].has(i));g.c=c;g.r=c.includes('RAMBAN')?1:0;g.n=new Set(c.filter(x=>x!=='RAMBAN').map(fam)).size;if(g.ms){for(const x of c)delete g.ms[x];if(!Object.keys(g.ms).length)delete g.ms}});
 d.layered=1;return d};
/* הנתונים המצרפיים של סעיף אחד. אותן הגדרות כמו ב־build/inq.py וב־build/fixsef.py */
const vec=(d,A)=>{const v=Array(7).fill(0);for(const g of A)v[ct(d.groups[g])]++;return v};
const recalc=d=>{const G=d.groups,S={},E={},z=base.sec[d.id],q0=base.inq[d.id],ram=new Set();d.cs.forEach(c=>{S[c]=new Set([...d.gn[c].keys()].filter(g=>!G[g].x));const N=d.nodes[c];E[c]=new Set(d.edges[c].filter(e=>!NO.includes(e[1])).map(e=>[N[e[0]].g,N[e[2]].g]).filter(([x,y])=>x!==y&&S[c].has(x)&&S[c].has(y)).map(([x,y])=>Math.min(x,y)+'-'+Math.max(x,y)))});(S.RAMBAN||[]).forEach(g=>ram.add(g));
 const arc=A=>{const o={};for(const k of A){const[x,y]=k.split('-').map(g=>ct(G[g])),i=Math.min(x,y)*7+Math.max(x,y);o[i]=(o[i]||0)+1}return o},and=(A,B)=>[...A].filter(x=>B.has(x)),co=d.cs.filter(c=>c!=='RAMBAN'),k={...z,n:{},e:{},P:{}};
 d.cs.forEach(c=>{k.n[c]=vec(d,S[c]);k.e[c]=arc(E[c])});for(const p in z.P){const[a,b]=p.split('|');k.P[p]=[vec(d,and(S[a],S[b])),arc(and(E[a],E[b])),...z.P[p].slice(2)]}
 const I={...q0,r:{},p:{},q:{}};co.forEach((a,i)=>{I.r[a]=vec(d,and(S[a],ram));const q=R.par(d,a,'RAMBAN').map(p=>p.a),T=new Set(d.nodes[a].filter(n=>S[a].has(n.g)&&!(n.s.length&&n.s.every(s=>q.some(w=>w[0]<=s[0]&&s[1]<=w[1])))).map(n=>n.g));I.q[a]=[vec(d,T),vec(d,and(T,ram))];
  co.slice(i+1).forEach(b=>{const r=vec(d,and(S[a],S[b]).filter(g=>ram.has(g))),runs=(q0.p[a+'|'+b]||[0,[]])[1];if(runs.length||r.some(x=>x))I.p[a+'|'+b]=[r,runs]})});
 const ov=()=>{const o=base.ov[d.id];if(!o)return o;const f=(a,b)=>S[a].size&&S[b].size?and(S[a],S[b]).length/Math.sqrt(S[a].size*S[b].size):0;return[R.mean(co.map(c=>f('RAMBAN',c))),R.mean(co.flatMap((a,i)=>co.slice(i+1).filter(b=>fam(a)!==fam(b)).map(b=>f(a,b))))]};
 const core=[],grp=[];G.forEach((g,i)=>{if(g.x||!g.c.length)return;if(g.n>=3){const ix=g.c.filter(c=>c!=='RAMBAN').map(c=>R.C.by[c].i);core.push([d.id,i,g.l,g.n,g.r,g.ms?.RAMBAN?1:0,g.t,g.sf||'',ix])}if(g.c.length>1)grp.push([d.id,i,g.l,ct(g),g.c.map(c=>R.C.by[c].i)])});
 return{sec:k,inq:I,ov:ov(),core,grp}};
const key=s=>{const f=pref.fill&&F?.[s]?1:0,o=ops(s);return f||o.length?(f?'f':'')+JSON.stringify(o):''};
const get=(s,raw)=>{const k=key(s);if(!k)return raw;if(L[s]?.k!==k)L[s]={k,d:build(raw,pref.fill?F?.[s]:null,ops(s))};return L[s].d};
/* מצב הנתונים המצרפיים: המקורי, או זה שחושב עם השכבות */
let now=null;const put=m=>{if(!m)return;R.K.sec=m.sec;R.INQ=m.inq;R.C.ov=m.ov;R.C.core=m.core;R.K.groups=m.groups;R.K.gs={};m.groups.forEach(g=>(R.K.gs[g[0]]??=[]).push(g))};
const grab=()=>({sec:R.K.sec,inq:R.INQ,ov:R.C.ov,core:R.C.core,groups:R.K.groups});
const layer=R.layer={get,
 active:()=>!!pref.fill||Object.keys({...ship,...mine()}).some(s=>ops(s).length),
 async mount(){if(pref.fill)await R.need('fill');const S=layer.active()?R.C.sections.map(s=>s.id).filter(key):[],k=S.map(s=>s+key(s)).join(';');if(k===on)return;await R.need('cluster');await R.need('inq');base??=grab();now=null;
  if(S.length)now=await layer.model(S,s=>R.load(s));
  put(now||base);on=k},
 /* נתונים מצרפיים שבהם הסעיפים שברשימה מחושבים מחדש */
 async model(S,ld){await R.need('cluster');await R.need('inq');base??=grab();const m={sec:{...base.sec},inq:{...base.inq},ov:{...base.ov},core:null,groups:null},set=new Set(S),C=[],G=[];const D=await Promise.all(S.map(ld));D.forEach(d=>{const x=recalc(d);m.sec[d.id]=x.sec;m.inq[d.id]=x.inq;m.ov[d.id]=x.ov;C.push(...x.core);G.push(...x.grp)});m.core=[...base.core.filter(r=>!set.has(r[0])),...C];m.groups=[...base.groups.filter(r=>!set.has(r[0])),...G];return m},
 withModel(m,f){put(m);try{return f()}finally{put(now||base)}},
 /* מריץ חישוב על נתוני המקור, גם כששכבה דלוקה */
 plain(f){if(!now)return f();put(base);try{return f()}finally{put(now)}},
 recalcTest:async()=>{await R.need('cluster');await R.need('inq');base??=grab();const o=[];for(const s of R.C.sections){const d=R.prep({...await R.load0(s.id)}),x=recalc(d),z=base.sec[s.id],same=(a,b)=>JSON.stringify(a)===JSON.stringify(b),so=o=>Object.fromEntries(Object.entries(o).sort());for(const c in z.n)if(!same(z.n[c],x.sec.n[c])||!same(so(z.e[c]),so(x.sec.e[c])))o.push([s.id,'n/e',c]);for(const p in z.P)if(!same(z.P[p][0],x.sec.P[p][0])||!same(so(z.P[p][1]),so(x.sec.P[p][1])))o.push([s.id,'P',p]);for(const k of['r','p','q'])if(!same(so(base.inq[s.id][k]),so(x.inq[k])))o.push([s.id,'inq',k]);if(base.ov[s.id]&&base.ov[s.id].some((v,i)=>Math.abs(v-x.ov[i])>.0006))o.push([s.id,'ov',base.ov[s.id],x.ov]);const A=base.core.filter(r=>r[0]===s.id).map(r=>r.slice(0,6).join()).sort(),B=x.core.map(r=>r.slice(0,6).join()).sort();if(!same(A,B))o.push([s.id,'core',A.length,B.length])}return o},
 /* סעיף אחד שכבר נטען, לפי בחירה מפורשת של שכבות */
 make(s,{fill,fix}){const raw=R.raw0(s),o=fix?[...(ship[s]||[]),...(mine()[s]||[])]:[];return fill||o.length?build(raw,fill?F?.[s]:null,o):raw},
 data:s=>F?.[s],ops:()=>mine(),shipped:()=>ship,
 add(s,o){const m=mine();(m[s]??=[]).push({...o,at:new Date().toISOString().slice(0,16)});store.set('fixes',m);pref.fix=true;R.savePref()},
 undo(s,i){const m=mine();m[s]?.splice(i,1);if(m[s]&&!m[s].length)delete m[s];store.set('fixes',m)},
 count:()=>Object.values(mine()).reduce((n,l)=>n+l.length,0)+Object.values(ship).reduce((n,l)=>n+l.length,0),
 bar:()=>`<span class="lay"><button class="tg" role="switch" data-layer="fill" aria-checked="${!!pref.fill}" title="מושג שחולץ בצד אחד של קטע זהה נוסף גם בצד השני"><i></i>השלמת חילוץ</button>${layer.count()?`<button class="tg" role="switch" data-layer="fix" aria-checked="${pref.fix!==false}"><i></i>תיקונים ידניים (${layer.count()})</button>`:''}</span>`,
 name:()=>[pref.fill?'השלמת החילוץ':'',pref.fix!==false&&layer.count()?'התיקונים הידניים':''].filter(Boolean).join(' ו'),
 export:()=>'/* תיקוני חילוץ ידניים. להנחה ב־data/fixes.js כדי שיחולו אצל כולם */\nR3.fixes('+JSON.stringify((()=>{const o={};for(const m of[ship,mine()])for(const s in m)o[s]=[...(o[s]||[]),...m[s]];return o})(),null,1)+');\n',
 import(t){const j=JSON.parse(t.slice(t.indexOf('{'),t.lastIndexOf('}')+1)),m=mine(),id=o=>JSON.stringify([o.k,o.c,o.l,o.s,o.a,o.b]);let n=0;for(const s in j){if(!R.C.sec[s]||!Array.isArray(j[s]))throw 0;const have=new Set([...(ship[s]||[]),...(m[s]||[])].map(id));j[s].forEach(o=>{if(!['add','del','merge','no'].includes(o.k)||(o.k==='merge'?!o.a||!o.b:!R.C.by[o.c]||!o.l)||(o.k==='add'&&!(Array.isArray(o.s)&&o.s.length===2)))throw 0;if(!have.has(id(o))){(m[s]??=[]).push(o);n++}})}store.set('fixes',m);return n}};
document.addEventListener('click',e=>{const x=e.target.closest('[data-layer]');if(!x)return;const k=x.dataset.layer;if(k==='fill')pref.fill=!pref.fill;else pref.fix=pref.fix===false;R.savePref();const y=scrollY;R.render().then(()=>scrollTo(0,y))});
})();
