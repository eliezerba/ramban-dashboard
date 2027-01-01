/* סיפור לכל כלי: איך כוון, מה יצא, צילומי מצב מן הטקסטים, מה מקשה, והצעות לתשובה. התוכן ב־story-q.js.
   צילומי המצב קבועים: הם מחושבים מן הנתונים בהגדרות שרשומות בסיפור, ואינם משתנים עם המתגים. */
'use strict';
(()=>{const{esc,$,pref}=R3;R3.stories={};
const ref=(s,c,from,fr,x={})=>c==='RAMBAN'?R3.href('read/'+s,{part:'ram',from,fr}):R3.pairHref(s,c,'RAMBAN',{...x,from,fr});
const X=R3.snap={
 /* מושגים מול חיבורים: מי מחזיק במושג, ובאיזו צורה הוא נכתב אצלו */
 mat:(d,L,o)=>{const gs=L.map(l=>{const g=d.groups.findIndex(z=>z.l===l);if(g<0)console.error('מושג לא נמצא',d.id,l);return g}),cs=o.cs||d.cs.filter(c=>c==='RAMBAN'||gs.some(g=>d.gn[c].has(g)));
  return`<div class="wrap"><table class="mat snapm"><thead><tr><th></th>${L.map(l=>`<th>${esc(l)}</th>`).join('')}</tr></thead><tbody>${cs.map(c=>`<tr${c==='RAMBAN'?' class="rr"':''}><td>${esc(R3.short(c))}</td>${gs.map(g=>{const n=(d.gn[c].get(g)||[]).map(i=>d.nodes[c][i]),w=n.find(z=>z.s.length)||n[0];return w?`<td class="on">${w.s.length?`<a href="${ref(d.id,c,o.from,o.fr,{at:w.s[0].join('-'),side:'a'})}">${esc(d.text[c].slice(...w.s[0]).slice(0,26))}</a>`:esc(w.l)}</td>`:g>=0&&d.groups[g].ms?.[c]?`<td class="tx"><a href="${ref(d.id,c,o.from,o.fr,{at:d.groups[g].ms[c][0].join('-'),side:'a'})}">${esc(d.text[c].slice(...d.groups[g].ms[c][0]))}</a></td>`:'<td class="z">·</td>'}).join('')}</tr>`).join('')}</tbody></table></div><p class="small muted" style="margin:8px 0 0">תא מלא: המושג נמצא ברשת של הפרשן. תא במסגרת: המילה בטקסט שלו, ולא נכנסה לרשת. לחיצה פותחת את המקום.</p>`},
 /* כמה ערכים זה מול זה, על סולם אחד */
 val:(rows,f=v=>v.toFixed(2),max)=>{const m=max||Math.max(...rows.map(r=>r[1]||0),1e-9);return`<div class="sval">${rows.map(r=>`<span>${r[0]}</span><div class="bar"><i style="width:${100*(r[1]||0)/m}%${r[2]?';background:'+r[2]:''}"></i></div><b>${r[1]==null?'אין':f(r[1])}</b>`).join('')}</div>`},
 /* לשון הרמב״ן בתוך טקסט של פרשן */
 inside:(d,c,n=520)=>{const P=R3.par(d,c,'RAMBAN').map(p=>p.a).sort((a,b)=>a[0]-b[0]),T=d.text[c],e=T.length>n?T.lastIndexOf(' ',n):T.length;let at=0;const m=[];P.forEach(([x,y])=>{x=Math.max(x,at);y=Math.min(y,e);if(y>x){m.push([x,y,'hr']);at=y}});return`<p class="stx"><b>${esc(R3.short(c))}</b> <span class="q">${R3.paint(T.slice(0,e),m)}${e<T.length?' …':''}</span></p>`},
 /* לשון הרמב״ן: מה נענה ומה לא */
 heat:(d,a=0,b=1e9)=>{const T=d.text.RAMBAN,z=Math.min(b,T.length),m=d.heat.filter(h=>h[0]>=a&&h[1]<=z&&h[2].length).map(h=>[h[0]-a,h[1]-a,'hr']);const j=[];m.forEach(x=>{const l=j.at(-1);l&&x[0]-l[1]<=2?l[1]=x[1]:j.push(x.slice())});return`<p class="stx"><span class="q">${a?'… ':''}${R3.paint(T.slice(a,z),j)}${z<T.length?' …':''}</span></p>`},
 /* כל הסעיפים של זוג על ציר אחד, והסעיף הנדון מסומן */
 dist:(a,b,s)=>{const v=R3.C.pairs[R3.pairKey(a,b)],E=Object.entries(v),x=n=>40+n*640;return`<svg viewBox="0 0 720 66" class="sdist" role="img" aria-label="הציונים של הזוג בכל הסעיפים"><path d="M40 34H680" stroke="#c9d3d9"/>${[0,.25,.5,.75,1].map(t=>`<text x="${x(t)}" y="60" text-anchor="middle" font-size="12" fill="#5c6f7b">${t}</text>`).join('')}${E.filter(e=>e[0]!==s).map(e=>`<circle cx="${x(e[1])}" cy="34" r="5" fill="#1b5e8c" opacity=".38"><title>${esc(R3.secName(e[0]))} ${e[1].toFixed(2)}</title></circle>`).join('')}<circle cx="${x(v[s])}" cy="34" r="8" fill="#a8481f"/><text x="${x(v[s])}" y="18" text-anchor="middle" font-size="14" font-weight="700" fill="#a8481f">${v[s].toFixed(2)}</text></svg>`}
};
const quote=(D,x,from,fr,ms)=>{const d=D[x.s],T=d.text[x.c],i=T.indexOf(x.t);if(i<0)console.error('ציטוט לא אותר',x.s,x.c,x.t.slice(0,50));const m=[];(x.h||[]).forEach(h=>{const k=x.t.indexOf(h);if(k<0)console.error('הדגשה לא אותרה',x.s,x.c,h);else m.push([k,k+h.length,'hl'])});
 return`<div class="sq${x.c==='RAMBAN'?' ram':''}"><b>${esc(R3.short(x.c))}${ms?`<small>${esc(R3.secName(x.s))}</small>`:''}</b><span><q class="q">${R3.paint(x.t,m)}</q> <a class="small" href="${ref(x.s,x.c,from,fr,{at:i+'-'+(i+x.t.length),side:'a'})}">לקרוא בהקשר</a></span></div>`};
R3.sq=(D,l,from,fr)=>l.map(y=>quote(D,y,from,fr,new Set(l.map(z=>z.s)).size>1)).join('');
/* טוען את הסעיפים הדרושים ומוסיף את הסיפור בסוף הדף */
let init;R3.story=async(root,id)=>{if(!init){init=1;R3.storyInit();R3.storyInitS()}const S=R3.stories[id];if(!S)return;await R3.need('cluster');await R3.need('inq');const D={};await Promise.all(S.need.map(async s=>{D[s]=await R3.load0(s)}));if(!root.isConnected)return;
 const from=S.from||'q-'+id,sid=i=>`s-${id}-${i}`,shot=(x,i)=>{const fr=sid(i),o={from,fr};return`<article class="sshot" id="${fr}"><p class="kick">${x.k}</p><h3>${x.t}</h3>${x.f?`<figure class="snap"><figcaption>צילום מצב · ${x.cap}</figcaption>${x.f(D,o)}</figure>`:''}${(x.q||[]).map(y=>quote(D,y,from,fr,new Set(x.q.map(z=>z.s)).size>1)).join('')}<p>${x.w}</p><p class="learn"><b>מה לומדים מזה.</b> ${x.l}</p></article>`};
 const ok=S.ok?S.ok():true,n=S.shots.length,el=document.createElement('section');el.className='story';el.id='story';
 R3.layer.plain(()=>{el.innerHTML=`${S.t?`<h2 class="sth">${S.t}</h2>`:''}<p class="lead">${S.lead}</p>${R3.sharpBox(id)}
 <section class="sheet step k-far" id="${sid('set')}"><p class="kick">1 · כך כיוונתי את הכלי</p>${S.set}${S.apply?`<p class="row"><button class="btn" data-sset>להחזיר את הכלי להגדרות האלה</button><span class="small muted">${ok?'הכלי למעלה מוצג עכשיו בהגדרות האלה.':'הכלי למעלה מוצג עכשיו בהגדרות אחרות. הסיפור אינו משתנה.'}</span></p>`:''}</section>
 <section class="sheet step k-far" id="${sid('out')}"><p class="kick">2 · מה יצא</p>${S.out(D)}</section>
 <section class="sheet step k-near"><p class="kick">3 · איך זה נראה בטקסטים</p>${S.shots.map(shot).join('')}</section>
 <section class="sheet step k-near"><p class="kick">4 · מה מקשה</p>${S.hard.map((x,i)=>typeof x==='string'?`<p>${x}</p>`:shot(x,n+i)).join('')}</section>
 <section class="sheet step k-sum" id="${sid('end')}"><div class="row spread"><p class="kick">5 · המסקנה, והצעות לתשובה</p><span class="lvl">${S.level||'הצעה · טרם אושרה בידי חוקר'}</span></div>${S.end}</section>`});if(R3.layer.active())el.insertAdjacentHTML('afterbegin',`<p class="conf m">המספרים וצילומי המצב בסיפור מחושבים על החילוץ המקורי, בלי ${R3.layer.name()}.</p>`);
 root.append(el);S.live?.($('#lv',el));const j=root.querySelector('.lead');if(j&&!S.from){const p=document.createElement('p');p.innerHTML=`<a class="btn" href="#" data-sgo>לקרוא את הסיפור: מה עולה מכאן, ואיך זה נראה בטקסטים</a>`;j.after(p)}
 root.addEventListener('click',R3._sclick??=e=>{if(e.target.closest('[data-sgo]')){e.preventDefault();$('#story')?.scrollIntoView({behavior:'smooth',block:'start'});return}if(!e.target.closest('[data-sset]'))return;const A=R3.stories[R3._sid]?.apply;if(!A)return;Object.assign(pref,{book:''},A.pref||{});R3.savePref();const h=A.href;if(location.hash===h)R3.render();else location.hash=h.slice(1);setTimeout(()=>scrollTo({top:0}),80)});R3._sid=id};
R3.storyBack=f=>{const k=f.slice(2);return{along:'along',clusters:'clusters'}[k]||'q/'+k};
})();
