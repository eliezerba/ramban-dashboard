/* רשתות: רשת המושגים של שני טקסטים, ורשת הפרשנים של סעיף */
'use strict';
R3.graph=(()=>{const{esc}=R3;
function relax(P,L,{w,h,it=260,pull=()=>null,len=90,rep=5200}){
 for(let k=0;k<it;k++){const t=1-k/it;for(let i=0;i<P.length;i++){const a=P[i];for(let j=i+1;j<P.length;j++){const b=P[j];let dx=a.x-b.x,dy=(a.y-b.y)*1.7,d2=dx*dx+dy*dy+.1;const f=Math.min(26,rep/d2)*t,d=Math.sqrt(d2);a.x+=dx/d*f;a.y+=dy/d*f;b.x-=dx/d*f;b.y-=dy/d*f}}
  for(const l of L){const a=P[l[0]],b=P[l[1]],dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)||1,f=(d-len*(l[2]||1))/d*.07*t;a.x+=dx*f;a.y+=dy*f;b.x-=dx*f;b.y-=dy*f}
  for(const a of P){const q=pull(a);if(q!=null)a.x+=(q-a.x)*.16;a.y+=(h/2-a.y)*.008;a.x=Math.max(a.m,Math.min(w-a.m,a.x));a.y=Math.max(24,Math.min(h-26,a.y))}}
 // הפרדת תוויות
 for(let k=0;k<60;k++)for(let i=0;i<P.length;i++)for(let j=i+1;j<P.length;j++){const a=P[i],b=P[j],ox=a.m+b.m+6-Math.abs(a.x-b.x),oy=38-Math.abs(a.y-b.y);if(ox>0&&oy>0){const s=a.y<b.y?-1:1;a.y=Math.max(24,Math.min(h-26,a.y+s*oy/2));b.y=Math.max(24,Math.min(h-26,b.y-s*oy/2))}}
}
const cut=(s,n=20)=>s.length>n?s.slice(0,n-1)+'…':s;
/* מושגים: scope = קבוצות מותרות לכל צד. צומת משותף יושב באמצע, ומושג של צד אחד יושב בצד שלו.
   ram = להוסיף את רשת הרמב״ן; rel = סוג קשר אחד. צבע הצומת = סוג המושג, חזק כשהוא משותף ובהיר כשהוא של צד אחד; המסגרת והקשת = של מי */
const SC={a:'#1b5e8c',b:'#a8481f',r:'#44535e'};
const RAM=(d,a,b)=>a!=='RAMBAN'&&b!=='RAMBAN'&&d.gn.RAMBAN&&!R3.C.sec[d.id].bad?d.gn.RAMBAN:null;
function concepts(d,a,b,{scope,limit=24,mode='both',ram=false,rel='',labels=false,W=640,minH=420,maxH=860}={}){
 const M=new Map(),R=RAM(d,a,b);const add=(c,side)=>{for(const g of d.gn[c].keys()){if(!R3.show(d.groups[g]))continue;if(scope&&!(side==='r'?(scope.a?.has(g)||scope.b?.has(g)):scope[side]?.has(g)))continue;let o=M.get(g);if(!o)M.set(g,o={g,a:0,b:0,r:0,d:0});o[side]=1}};
 add(a,'a');if(b)add(b,'b');if(ram&&R)add('RAMBAN','r');[[a,'a'],[b,'b']].forEach(([c,sd])=>c&&d.layered&&d.gn[c].forEach((ix,g)=>{const o=M.get(g);if(o&&ix.every(i=>d.nodes[c][i].f||d.nodes[c][i].m))o.add=1}));M.forEach(o=>{o.inR=!!R?.has(o.g)});
 const E=[],rels={},und={},L0=[[a,'a']];if(b)L0.push([b,'b']);if(ram&&R)L0.push(['RAMBAN','r']);
 for(const[c,side]of L0){const N=d.nodes[c],seen=new Map();d.edges[c].forEach((e,i)=>{const x=N[e[0]].g,y=N[e[2]].g;if(x===y||!M.has(x)||!M.has(y)||e[1]==='appearsIn'||e[1]==='mentions')return;rels[e[1]]=(rels[e[1]]||0)+1;if(rel&&e[1]!==rel)return;const k=Math.min(x,y)+'>'+Math.max(x,y);if(seen.has(k)){seen.get(k).es.push(i);return}const o={s:x,t:y,k,side,c,es:[i],p:e[1]};seen.set(k,o);(und[k]??=new Set()).add(side);E.push(o)})}
 E.forEach(e=>{e.sh=und[e.k].has('a')&&und[e.k].has('b');M.get(e.s).d++;M.get(e.t).d++});
 let V=[...M.values()];if(rel)V=V.filter(v=>v.d);
 if(mode==='shared')V=V.filter(v=>v.a&&v.b);if(mode==='a')V=V.filter(v=>v.a||(ram&&v.r&&!v.b));if(mode==='b')V=V.filter(v=>v.b||(ram&&v.r&&!v.a));
 const score=v=>(v.a&&v.b?60:0)+(d.groups[v.g].sf?14:0)+(v.a||v.b?6:0)+v.d;V.sort((p,q)=>score(q)-score(p));const avail=V.length,ro=v=>v.r&&!v.a&&!v.b;V=ram&&R?[...V.filter(v=>!ro(v)).slice(0,limit),...V.filter(ro).slice(0,limit>60?400:limit>24?20:8)]:V.slice(0,limit);
 const at=new Map(V.map((v,i)=>[v.g,i])),top=V.some(v=>v.r&&!v.a&&!v.b),H=Math.max(minH,Math.min(maxH,V.length*(W>900?15:24)+(top?120:60)));
 const u=W/600,col=v=>!b&&!(ram&&R)?null:v.q??=(v.a&&v.b||(!v.a&&!v.b)?W/2:v.a?W*.8:W*.2)+((v.k%(W>900?5:3))-(W>900?2:1))*(v.a&&v.b?58:v.a||v.b?66:W/7);
 V.forEach((v,i)=>{const L=cut(d.groups[v.g].l);v.L=L;v.m=Math.max(24,L.length*4.6);v.k=i;v.x=(col(v)??W/2)+((i*37)%60-30);v.y=v.r&&!v.a&&!v.b?50:30+((i*97)%(H-60))});
 const K=E.filter(e=>at.has(e.s)&&at.has(e.t)&&(mode==='both'||mode==='shared'||e.side===mode||e.side==='r'));relax(V,K.map(e=>[at.get(e.s),at.get(e.t)]),{w:W,h:H,pull:b||(ram&&R)?col:()=>null,len:(b?100:120)*Math.sqrt(u)});
 if(V.length>1){const y0=Math.min(...V.map(v=>v.y)),y1=Math.max(...V.map(v=>v.y)),h2=Math.min(H-74,Math.max(y1-y0,V.length*22)),t0=(H-h2)/2-6;V.forEach(v=>v.y=t0+(v.y-y0)/Math.max(1,y1-y0)*h2)}
 const off={a:12,b:-12,r:30},line=(e,i)=>{const p=V[at.get(e.s)],q=V[at.get(e.t)],dx=q.x-p.x,dy=q.y-p.y,l=Math.hypot(dx,dy)||1,o=off[e.side],mx=(p.x+q.x)/2-dy/l*o,my=(p.y+q.y)/2+dx/l*o,tt=R3.short(e.c)+': '+d.groups[e.s].l+' '+R3.C.relations[e.p]+' '+d.groups[e.t].l;return`<path class="edge" data-e="${i}" data-s="${e.s}" data-t="${e.t}" data-tip="${esc(tt)}" d="M${p.x.toFixed(1)} ${p.y.toFixed(1)}Q${mx.toFixed(1)} ${my.toFixed(1)} ${q.x.toFixed(1)} ${q.y.toFixed(1)}" stroke="${SC[e.side]}" stroke-width="${e.sh?5:e.es.length>1?2.6:1.7}" stroke-opacity="${e.sh?.95:.6}"${e.side==='r'?' stroke-dasharray="6 5"':''}/>`+(labels?`<text class="el" x="${((p.x+q.x)/2-dy/l*o/2).toFixed(1)}" y="${((p.y+q.y)/2+dx/l*o/2+4).toFixed(1)}" text-anchor="middle" style="fill:${SC[e.side]}">${esc(R3.C.relations[e.p])}</text>`:'')};
 const svg=`<svg class="g" viewBox="0 0 ${W} ${H}" role="group" aria-label="רשת המושגים">${K.map(line).join('')}${V.map(v=>{const G=d.groups[v.g],ow=v.a&&v.b?'both':v.a?'a':v.b?'b':'r',ty=R3.catCol[R3.cat(G.t,G.sf)],f=ow==='both'?ty:R3.tint(ty,.36),st=ow==='both'?'#16222c':SC[ow],r=7+Math.min(7,Math.sqrt(v.d)*1.7);return`<g class="node" data-g="${v.g}" tabindex="0" role="button" aria-label="${esc(G.l)}"><circle cx="${v.x.toFixed(1)}" cy="${v.y.toFixed(1)}" r="${r.toFixed(1)}" fill="${f}" stroke="${st}" stroke-width="${ow==='both'?2.8:2.4}"${v.add?' stroke-dasharray="4 3"':''}/>${v.inR?`<circle cx="${v.x.toFixed(1)}" cy="${v.y.toFixed(1)}" r="3.4" fill="${ow==='both'?'#fff':'#16222c'}" pointer-events="none"/>`:''}<text x="${v.x.toFixed(1)}" y="${(v.y+r+15).toFixed(1)}" text-anchor="middle">${esc(v.L)}</text></g>`}).join('')}</svg>`;
 return{svg:V.length?svg:'',E:K,V,total:M.size,avail,rels,hasR:!!R}}
function works(d,min=.12){ // רשת הפרשנים של הסעיף
 const W=760,H=440,V=d.cs.map((c,i)=>({c,m:46,x:W/2+Math.cos(i/d.cs.length*6.28)*260,y:H/2+Math.sin(i/d.cs.length*6.28)*160})),ix=new Map(d.cs.map((c,i)=>[c,i]));
 const all=[...Object.entries(d.raw).map(([k,v])=>[...k.split('|'),v[0]]),...Object.entries(d.al).map(([c,v])=>['RAMBAN',c,v,1])].filter(e=>ix.has(e[0])&&ix.has(e[1])),K=all.filter(e=>e[2]>=min);
 relax(V,all.map(e=>[ix.get(e[0]),ix.get(e[1]),1.05-Math.min(.9,e[2]*1.3)]).filter(e=>e[2]<1),{w:W,h:H,len:250,rep:9000});
 return`<svg class="g" viewBox="0 0 ${W} ${H}" role="group" aria-label="רשת הפרשנים בסעיף">${K.map(e=>{const p=V[ix.get(e[0])],q=V[ix.get(e[1])];return`<path class="edge" data-pair="${esc(e[0]+'|'+e[1])}" data-t="${esc(R3.short(e[0])+' ו'+R3.short(e[1])+': '+e[2].toFixed(2))}" d="M${p.x} ${p.y}L${q.x} ${q.y}" ${e[3]?'stroke-dasharray="7 5"':''} stroke="${e[3]?'#16222c':'#51616d'}" stroke-opacity="${Math.min(.95,.18+e[2])}" stroke-width="${1+e[2]*9}"/>`}).join('')}${V.map(v=>`<g class="node" data-work="${esc(v.c)}" tabindex="0" role="button"><circle cx="${v.x}" cy="${v.y}" r="${v.c==='RAMBAN'?14:10}" fill="${v.c==='RAMBAN'?'#16222c':'#fff'}" stroke="#16222c" stroke-width="2"/><text x="${v.x}" y="${v.y+28}" text-anchor="middle">${esc(R3.short(v.c))}</text></g>`).join('')}</svg>`}
return{concepts,works}})();
