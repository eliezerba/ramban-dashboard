/* מנוע הדמיון והאשכולות: קריטריונים, צבירה לפי היקף, ואיחוד היררכי. חישוב בלבד, בלי תצוגה */
'use strict';
(()=>{
const R=R3;let K=null;R.cluster=d=>{K=d;R.K=d;d.gs={};d.groups.forEach(g=>(d.gs[g[0]]??=[]).push(g))};
const cos=(a,b)=>{let s=0,x=0,y=0;for(let i=0;i<a.length;i++){s+=a[i]*b[i];x+=a[i]*a[i];y+=b[i]*b[i]}return x&&y?s/Math.sqrt(x*y):null};
const pk=(z,a,b)=>z.P[a+'|'+b]||z.P[b+'|'+a];
const sumC=(v,cs)=>cs.reduce((s,i)=>s+v[i],0),sumE=(o,cs)=>{let s=0;for(const k in o)if(cs.includes(Math.floor(k/7))&&cs.includes(k%7))s+=o[k];return s};
const over=(s,a,b)=>a&&b?s/Math.sqrt(a*b):null;
const CR=[
{id:'content',n:'תוכן, בסך הכול',s:'תוכן',d:'ציון דמיון התוכן של הדר, שמשווה את כל הגרף של שני החיבורים לפי משמעות. זו התשובה לשאלה מי דומה למי באופן כללי.',v:(z,s,a,b)=>R.C.pairs[R.pairKey(a,b)]?.[s]??null},
{id:'concept',n:'מושגים משותפים',s:'מושגים',cat:1,d:'כמה מן המושגים של שני החיבורים הם אותם מושגים. נספרים רק סוגי המושגים שבחרת למעלה, וברירת המחדל היא המושגים הקבליים.',v:(z,s,a,b,o)=>over(sumC(pk(z,a,b)[0],o.cats),sumC(z.n[a],o.cats),sumC(z.n[b],o.cats))},
{id:'rel',n:'קשרים בין מושגים',s:'קשרים',cat:1,d:'האם שני החיבורים קושרים את אותו מושג לאותו מושג. זה מדד מחמיר: שני פרשנים יכולים להזכיר תפארת ועטרה, ורק אחד מהם יקשור ביניהן.',v:(z,s,a,b,o)=>over(sumE(pk(z,a,b)[1],o.cats),sumE(z.e[a],o.cats),sumE(z.e[b],o.cats))},
{id:'sef',n:'ספירות',s:'ספירות',d:'לאילו ספירות כל חיבור פונה באותו מקור, לפי שמותיהן וכינוייהן בטקסט עצמו.',v:(z,s,a,b)=>cos(z.s[a],z.s[b])},
{id:'cite',n:'ציטוטים ומקורות',s:'ציטוטים',d:'אילו פסוקים, חכמים וספרים שני החיבורים מביאים.',v:(z,s,a,b)=>over(sumC(pk(z,a,b)[0],[1,3]),sumC(z.n[a],[1,3]),sumC(z.n[b],[1,3]))},
{id:'lang',n:'לשון זהה',s:'לשון',d:'כמה מן הטקסט הקצר יותר מופיע מילה במילה גם אצל השני, ברצפים של ארבע מילים ומעלה. לשון שמקורה ברמב״ן אינה נספרת.',v:(z,s,a,b)=>Math.min(1,pk(z,a,b)[2]/Math.min(z.w[a],z.w[b]))},
{id:'ram',n:'תגובה לרמב״ן',s:'תגובה',d:'האם שני החיבורים מגיבים לאותן מילים של הרמב״ן, או בוחרים מקומות אחרים בדבריו.',v:(z,s,a,b)=>pk(z,a,b)[4]},
{id:'style',n:'דרך הפירוש',s:'דרך פירוש',glob:1,d:'איך הפרשן עובד: סוגי הקשרים שהוא יוצר ("רומז", "נקרא", "גורם"), שיעור המובאות מן הרמב״ן, וביטויי מסורת והסתרה. המדד משווה כל חיבור לממוצע, ולכן הוא אינו תלוי בנושא.'}];
R.CR=CR;R.crit=id=>CR.find(c=>c.id===id);
R.scopeSecs=scope=>R.C.sections.filter(s=>!scope||scope===s.id||scope===R.book(s.id)).map(s=>s.id);
const REP=['KeterShemTovMS_L','DaatChacham_Vat107_Main','UnKnownVatikan214','KenegedAsaraMaamaritMinchen40','KenegedAsaraMaamaritParis868','Comment_a_shuib_Parma_2704'];
R.members=(scope,wit)=>{const S=R.scopeSecs(scope),min=S.length>12?5:S.length>4?2:1;return R.C.commentators.filter(c=>c.id!=='RAMBAN'&&(wit||!REP.includes(c.id))&&S.filter(s=>R.C.sec[s].w[c.id]).length>=min).map(c=>c.id)};
const PR=['correspondsTo','hasPart','isCalled','causes','isA','symbolizes','explains','commentedOn','cites'];
const styleVec=(S,M)=>{const V=M.map(c=>{const p={},q=[],v={};let w=0,t=0;S.forEach(s=>{const z=K.sec[s];if(!z.p[c])return;for(const k in z.p[c]){p[k]=(p[k]||0)+z.p[c][k];t+=z.p[c][k]}w+=z.w[c];const x=R.C.quote[s]?.[c];if(x)q.push(x.q);Object.entries(R.C.voices[s]?.[c]||{}).forEach(([k,n])=>v[k]=(v[k]||0)+n)});const r=(...k)=>k.reduce((a,i)=>a+(v[i]||0),0)/Math.max(1,w);return[...PR.map(k=>(p[k]||0)/Math.max(1,t)),R.mean(q),r('heard','teacher'),r('hide','hint'),r('sages','bahir','zohar','yetsira'),r('own','maybe')]});
 const n=V[0]?.length||0;for(let j=0;j<n;j++){const m=R.mean(V.map(v=>v[j])),sd=Math.sqrt(R.mean(V.map(v=>(v[j]-m)**2)))||1;V.forEach(v=>v[j]=(v[j]-m)/sd)}return V};
R.styleNames=[...PR,'quote','trad','hide','src','own'];R.styleVec=styleVec;
/* ערך של זוג בסעיף אחד */
R.simSec=(id,s,a,b,o)=>{const z=K.sec[s],c=R.crit(id);if(c.glob||!z.w[a]||!z.w[b])return null;return c.v(z,s,a,b,o)};
R.simPair=(id,S,a,b,o)=>{const v=S.map(s=>R.simSec(id,s,a,b,o)).filter(x=>x!=null);return v.length?{v:R.mean(v),n:v.length}:null};
R.simMatrix=(id,scope,M,o)=>{const S=R.scopeSecs(scope),n=M.length,X=M.map(()=>Array(n).fill(null)),N=M.map(()=>Array(n).fill(0));
 if(id==='style'){const V=styleVec(S,M);for(let i=0;i<n;i++)for(let j=0;j<i;j++){const c=cos(V[i],V[j])??0;X[i][j]=X[j][i]=(c+1)/2;N[i][j]=N[j][i]=S.length}}
 else for(let i=0;i<n;i++)for(let j=0;j<i;j++){const p=R.simPair(id,S,M[i],M[j],o);if(p){X[i][j]=X[j][i]=p.v;N[i][j]=N[j][i]=p.n}}
 return{X,N}};
const ranks=X=>{const v=[];X.forEach((r,i)=>r.forEach((x,j)=>j<i&&x!=null&&v.push(x)));v.sort((a,b)=>a-b);return x=>x==null?null:v.filter(y=>y<x).length/Math.max(1,v.length-1)};
/* כמה קריטריונים יחד: ממוצע המקומות של הזוג בכל קריטריון */
R.combine=(ids,scope,M,o)=>{if(ids.length===1){const r=R.simMatrix(ids[0],scope,M,o);return{...r,one:1}}const A=ids.map(i=>R.simMatrix(i,scope,M,o)),F=A.map(a=>ranks(a.X)),n=M.length;return{X:M.map((_,i)=>M.map((_,j)=>{if(i===j)return null;const v=A.map((a,k)=>F[k](a.X[i][j])).filter(x=>x!=null);return v.length?R.mean(v):null})),N:M.map((_,i)=>M.map((_,j)=>Math.max(...A.map(a=>a.N[i][j]))))}};
/* איחוד היררכי לפי ממוצע הקשרים (UPGMA) */
R.linkage=X=>{const n=X.length,all=X.flatMap((r,i)=>r.filter((x,j)=>j<i&&x!=null)),fill=all.length?Math.min(...all):0;let C=X.map((_,i)=>({m:[i],h:null}));const T=[];const S=(a,b)=>{let s=0;for(const i of a.m)for(const j of b.m)s+=X[i][j]??fill;return s/(a.m.length*b.m.length)};
 while(C.length>1){let best=[-1,0,1];for(let i=0;i<C.length;i++)for(let j=i+1;j<C.length;j++){const v=S(C[i],C[j]);if(v>best[0])best=[v,i,j]}const[v,i,j]=best,u={m:[...C[i].m,...C[j].m],h:v,l:C[i],r:C[j]};T.push(u);C=C.filter((_,k)=>k!==i&&k!==j).concat(u)}return{root:C[0],T}};
R.cut=(L,k)=>{let C=[L.root];while(C.length<k){C.sort((a,b)=>(a.h??9)-(b.h??9));if(C[0].h==null)break;const x=C.shift();C.push(x.l,x.r)}return C.map(c=>c.m).sort((a,b)=>b.length-a.length)};
/* מספר האשכולות המוצע: החלוקה שבה הדמיון הפנימי בולט ביותר לעומת החיצוני (צללית ממוצעת) */
R.silh=(X,G)=>{const g=[];G.forEach((m,i)=>m.forEach(x=>g[x]=i));const all=X.flat().filter(x=>x!=null),mx=Math.max(...all,1e-9);const s=X.map((r,i)=>{const own=G[g[i]];if(own.length<2)return 0;const d=m=>1-R.mean(m.filter(j=>j!==i).map(j=>(r[j]??0)/mx)),a=d(own),b=Math.min(...G.filter((_,k)=>k!==g[i]).map(d));return(b-a)/Math.max(a,b,1e-9)});return R.mean(s)};
R.bestK=(X,L)=>{let b=[-9,2];for(const need of[2,1]){for(let k=2;k<=Math.min(7,X.length-1);k++){const G=R.cut(L,k);if(G.filter(m=>m.length>1).length<need)continue;const s=R.silh(X,G);if(s>b[0])b=[s,k]}if(b[0]>-9)break}return{k:b[1],s:b[0]}};
R.together=(G,n)=>{const t=Array.from({length:n},()=>Array(n).fill(0));G.forEach(m=>m.forEach(i=>m.forEach(j=>t[i][j]=1)));return t};
})();
