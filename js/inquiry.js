/* שאלת מחקר כמהלך: גרף חי, קריאה צמודה במקום, וחזרה לגרף. הרכיבים כלליים ועובדים על כל זוג; התוכן בקובץ נפרד לכל שאלה */
'use strict';
(()=>{const{esc,$,$$,pref}=R3;
R3.inq=d=>{R3.INQ=d};R3.inquiries={};
const ALL=[0,1,2,3,4,5,6],sum=(v,cs)=>v?cs.reduce((s,i)=>s+v[i],0):0,over=(s,a,b)=>a>0&&b>0?s/Math.sqrt(a*b):null,f2=v=>v==null?'אין':v.toFixed(2);
const LONG=5,LOW=.15;
/* זוג אחד בסעיף אחד: מושגים משותפים, עם הרמב״ן ובלעדיו, ולשון משותפת שאינה מן הרמב״ן */
R3.zikaOf=(s,a,b,cats)=>{const K=R3.K.sec[s],Z=R3.INQ[s];if(!K||!K.n[a]||!K.n[b])return null;const p=K.P[a+'|'+b]||K.P[b+'|'+a];if(!p)return null;const q=Z.p[a+'|'+b]||Z.p[b+'|'+a]||[[],[]],sh=sum(p[0],cats),inR=q[0].length?sum(q[0],cats):0,na=sum(K.n[a],cats),nb=sum(K.n[b],cats),run=q[1][0]||0;
 const o={s,sh,inR,out:sh-inR,all:over(sh,na,nb),beyond:over(sh-inR,na-sum(Z.r[a],cats),nb-sum(Z.r[b],cats)),run,words:q[1].reduce((x,y)=>x+y,0)};
 o.t=run>=LONG?((o.beyond||0)>=LOW?'both':'lang'):((o.beyond||0)>=LOW&&o.out>1?'con':o.inR?'ram':'none');return o};
const TY={both:['לשון ומושגים','אותן מילים ואותם מושגים, מעבר למה שיש ברמב״ן'],lang:['לשון, ומעט מושגים','אותן מילים, אבל ברשתות כמעט אין מושג משותף'],con:['מושגים בלי לשון','אותם מושגים, במילים אחרות'],ram:['דרך הרמב״ן','מה שמשותף נמצא כמעט כולו כבר בלשון הרמב״ן'],none:['כמעט אין זיקה','לא נמצא דבר משותף מן הסוגים שנבחרו']};
const TO=['both','lang','con','ram','none'];
const S={};const st=id=>S[id]??={open:null,sort:'torah',ram:false,t:null};
/* ציטוט מדויק: מאתר את המובאה בטקסט, ומסמן בה מילים */
const loc=(d,c,t)=>{const i=d.text[c].indexOf(t);if(i<0)console.error('ציטוט לא אותר',d.id,c,t.slice(0,40));return i};
const cite=(d,c,t,hl=[],o,from,fr)=>{const i=loc(d,c,t),m=[];hl.forEach(h=>{let k=-1;while((k=t.indexOf(h,k+1))>=0)m.push([k,k+h.length,'hl'])});const at=i+'-'+(i+t.length);return`<q class="q">${R3.paint(t,m)}</q> <a class="small" href="${R3.pairHref(d.id,c,o,{at,side:'a',from,fr})}">לקרוא בהקשר</a>`};
R3.duo=(d,x,a,b,from,fr)=>`<div class="ev2 duo">${x.t?`<div class="evt"><b>${esc(R3.secName(d.id))}</b> <span class="muted">סעיף ${R3.secNo(d.id)}</span>${x.t===true?'':'. '+x.t}</div>`:''}<div><b style="color:var(--a)">${esc(R3.short(a))}</b><br>${cite(d,a,x.a,x.ha,b,from,fr)}</div><div><b style="color:var(--b)">${esc(R3.short(b))}</b><br>${cite(d,b,x.b,x.hb,a,from,fr)}</div>${x.n?`<div class="evt rd">${x.n}</div>`:''}</div>`;
/* מה נפתח מתחת לשורה בגרף */
const close=(d,a,b,z,from)=>{const P=R3.par(d,a,b).filter(p=>!p.r).sort((x,y)=>y.n-x.n).slice(0,3),sh=R3.shared(d,a,b),inR=g=>d.gn.RAMBAN?.has(g),chip=g=>`<a class="chip ty ${R3.tc(d.groups[g])}" href="${R3.href('term/'+d.groups[g].l)}">${esc(d.groups[g].l)}</a>`,out=sh.filter(g=>!inR(g)),rm=sh.filter(inR),fr='z-'+d.id;
 const ctx=(c,o,s)=>{const t=d.text[c],lo=Math.max(0,t.lastIndexOf(' ',Math.max(0,s[0]-60))),hi=t.indexOf(' ',s[1]+60);return`<q class="q">${lo?'… ':''}${R3.paint(t.slice(lo,hi<0?t.length:hi),[[s[0]-lo,s[1]-lo,'hl']])}${hi<0?'':' …'}</q> <a class="small" href="${R3.pairHref(d.id,c,o,{at:s.join('-'),side:'a',from,fr})}">לקרוא בהקשר</a>`};
 return`${R3.why(d,a,b)}${P.length?P.map(p=>`<div class="ev2 duo"><div><b style="color:var(--a)">${esc(R3.short(a))}</b><br>${ctx(a,b,p.a)}</div><div><b style="color:var(--b)">${esc(R3.short(b))}</b><br>${ctx(b,a,p.b)}</div></div>`).join(''):'<p class="muted">אין רצף של ארבע מילים ומעלה שמשותף לשניהם ואינו ברמב״ן.</p>'}
 <div class="ev2"><div><b>מושגים משותפים שאינם ברשת של הרמב״ן</b><div class="chips" style="margin-top:6px">${out.map(chip).join('')||'<span class="muted">אין</span>'}</div></div><div><b>משותפים, ונמצאים גם ברמב״ן</b><div class="chips" style="margin-top:6px">${rm.map(chip).join('')||'<span class="muted">אין</span>'}</div></div></div>
 <p class="row"><a class="btn pri" href="${R3.pairHref(d.id,a,b,{from,fr})}">שני הטקסטים, הרשת והציונים</a><a class="btn" href="${R3.href('read/'+d.id,{from,fr})}">כל הפרשנים על הסעיף</a></p>`};
/* מפת הזיקה: שורה לכל סעיף */
R3.zika=async(el,id,a,b,after)=>{const o=st(id),L=()=>R3.C.sections.map(s=>R3.zikaOf(s.id,a,b,pref.cats)).filter(Boolean);
 const draw=async()=>{const all=L(),v=z=>o.ram?z.all:z.beyond,mx=Math.max(...all.map(z=>v(z)||0),.01),mw=Math.max(...all.map(z=>z.words),1),n=Object.fromEntries(TO.map(t=>[t,all.filter(z=>z.t===t).length]));
  let R=all.filter(z=>!o.t||z.t===o.t);if(o.sort==='con')R=R.slice().sort((x,y)=>(v(y)||0)-(v(x)||0));if(o.sort==='lang')R=R.slice().sort((x,y)=>y.words-x.words||(v(y)||0)-(v(x)||0));if(o.sort==='type')R=R.slice().sort((x,y)=>TO.indexOf(x.t)-TO.indexOf(y.t));
  const co=R3.C.commentators.filter(c=>c.id!=='RAMBAN'&&R3.C.sections.filter(s=>s.w[c.id]).length>=5).map(c=>c.id),seg=(k,l)=>`<div class="seg">${l.map(([x,t])=>`<button data-z="${k}" data-v="${x}" aria-pressed="${String(o[k])===String(x)}">${t}</button>`).join('')}</div>`;
  el.innerHTML=`<div class="zctl"><div class="row"><label>זוג <select data-zp="a" aria-label="הפרשן הראשון">${R3.options(co.filter(c=>c!==b),a)}</select></label><label>מול <select data-zp="b" aria-label="הפרשן השני">${R3.options(co.filter(c=>c!==a),b)}</select></label></div><div class="row">${seg('ram',[[false,'בלי מה שכבר ברמב״ן'],[true,'כל המשותף']])}${seg('sort',[['torah','סדר התורה'],['lang','לפי לשון'],['con','לפי מושגים'],['type','לפי סוג']])}</div></div>
  <div class="types in" role="group" aria-label="סוגי המושגים שנספרים">${R3.typeBar()}</div>
  <div class="ztypes">${TO.map(t=>`<button data-z="t" data-v="${o.t===t?'':t}" aria-pressed="${o.t===t}" class="zt-${t}" title="${TY[t][1]}"><b>${n[t]}</b> ${TY[t][0]}</button>`).join('')}</div>
  <div class="zhead"><span></span><span>מילים ברצפים משותפים</span><span>ציון המושגים${o.ram?'':', מעבר לרמב״ן'}</span><span></span></div>
  <div class="zmap">${R.map(z=>`<div class="zrow${o.open===z.s?' open':''}" id="z-${z.s}"><button data-zs="${z.s}" aria-expanded="${o.open===z.s}"><span class="zn"><b>${R3.secNo(z.s)}</b> ${esc(R3.secName(z.s))}</span><span class="zl"><i style="width:${88*z.words/mw}%"></i><em>${z.words||''}</em></span><span class="zc"><i style="width:${88*(v(z)||0)/mx}%"></i><em>${v(z)?f2(v(z)):''}</em></span><span class="zk zt-${z.t}">${TY[z.t][0]}</span></button><div class="zb"></div></div>`).join('')||'<p class="muted">אין סעיפים מן הסוג הזה.</p>'}</div>
  ${R3.how(`כל שורה היא סעיף שיש בו שני הפירושים. מימין: כמה מילים נמצאות ברצפים זהים של ארבע מילים ומעלה, בלי רצפים שמקורם ברמב״ן. משמאל: המושגים המשותפים חלקי הממוצע ההנדסי של מושגי שני הצדדים, מן הסוגים שנבחרו. "בלי מה שכבר ברמב״ן" מוריד משני הצדדים כל מושג שנמצא גם ברשת של הרמב״ן באותו סעיף. הסוג נקבע כך: לשון, כשיש רצף של ${LONG} מילים לפחות; מושגים, כשהציון מעבר לרמב״ן הוא ${LOW} לפחות. הגבולות האלה נקבעו לצורך סדר, והקריאה היא שמכריעה.`)}`;
  if(o.open)await body()};
 const body=async()=>{const r=$('#z-'+o.open,el);if(!r)return;await R3.need('fill');const d=await R3.load(o.open),z=R3.zikaOf(o.open,a,b,pref.cats);$('.zb',r).innerHTML=close(d,a,b,z,id)};
 el.onclick=e=>{const x=e.target.closest('[data-z]'),r=e.target.closest('[data-zs]'),k=e.target.closest('[data-cats],[data-cat]');
  if(k){e.stopPropagation();if(k.dataset.cats)pref.cats=k.dataset.cats==='all'?ALL.slice():[0];else{const i=+k.dataset.cat,n=pref.cats.includes(i)?pref.cats.filter(y=>y!==i):[...pref.cats,i].sort();if(!n.length)return;pref.cats=n}R3.savePref();draw().then(()=>after?.());return}if(x){const v=x.dataset.v;o[x.dataset.z]=v==='true'?true:v==='false'?false:v||null;draw()}
  if(r){const s=r.dataset.zs,was=o.open===s;$$('.zrow.open',el).forEach(k=>{k.classList.remove('open');$('button',k).setAttribute('aria-expanded','false');$('.zb',k).innerHTML=''});o.open=was?null:s;if(!was){r.parentElement.classList.add('open');r.setAttribute('aria-expanded','true');body()}}};
 el.onchange=e=>{const k=e.target.dataset.zp;if(k){e.stopPropagation();location.hash=R3.href('study/'+id,{a:k==='a'?e.target.value:a,b:k==='b'?e.target.value:b,el:'map'}).slice(1)}};
 await draw();return{open:async s=>{o.t=null;o.open=s;await draw();R3.goEl('z-'+s)}}};
/* מקומו של הזוג בין כל הזוגות, לפי אותה הגדרה */
const W=['KeterShemTov','IbnShuib','MeiratEinayim','Rabenu_Bahayii','Ricanati_Zicaron_aharon_ed','KenegedAsaraMaamaritLondon847','UnKnownEskorial','DaatChacham_Vat214_Main','SaportaOxford1645'];
R3.pairRank=(cats,ram)=>W.flatMap((a,i)=>W.slice(i+1).map(b=>{const v=R3.C.sections.map(s=>R3.zikaOf(s.id,a,b,cats)).filter(Boolean).map(z=>ram?z.all:z.beyond).filter(x=>x!=null);return{a,b,v:R3.mean(v),n:v.length}})).filter(x=>x.n>=5).sort((x,y)=>y.v-x.v);
R3.rankBox=(el,id,a,b)=>{const o=st(id),L=R3.pairRank(pref.cats,o.ram2),me=L.findIndex(x=>[x.a,x.b].includes(a)&&[x.a,x.b].includes(b)),T=L.slice(0,8);if(me>7)T.push(L[me]);
 const at=c=>{const M=R3.pairRank(c,false),k=M.findIndex(x=>[x.a,x.b].includes(a)&&[x.a,x.b].includes(b));return k<0?'אין':k+1};
 el.innerHTML=`<div class="row spread"><div class="seg"><button data-r="0" aria-pressed="${!o.ram2}">בלי מה שכבר ברמב״ן</button><button data-r="1" aria-pressed="${!!o.ram2}">כל המשותף</button></div><span class="muted small">${esc(R3.catText())}</span></div>
 <div style="margin-top:12px">${R3.bars(T.map(x=>({l:`${L.indexOf(x)+1}. ${R3.short(x.a)} ו${R3.short(x.b)} (${x.n} סעיפים)`,v:x.v,href:R3.href('study/'+id,{a:x.a,b:x.b,el:'map'}),c:L.indexOf(x)===me?'var(--b)':'#9fb6c6'})),f2)}</div>
 <p style="margin-top:12px">${me<0?'הזוג שנבחר אינו בין תשעת הפרשנים שנכללים כאן.':`<b>${esc(R3.short(a))} ו${esc(R3.short(b))}</b>, מעבר לרמב״ן: מקום ${at([0])} מתוך ${L.length} במושגים קבליים, ומקום ${at([1,2,3,4,5,6])} בכל שאר המושגים יחד.`}</p>`;
 el.onclick=e=>{const x=e.target.closest('[data-r]');if(x){o.ram2=x.dataset.r==='1';R3.rankBox(el,id,a,b)}}};
/* כרטיס טענה עם הכרעת החוקר */
R3.claimCard=(el,id,c)=>{const k='rule.'+id,v=R3.store.get(k,{d:'',t:''}),O=['טרם הוכרע','מקובל','מקובל בסייג','נדחה'];el.innerHTML=`<dl class="claim">${c.map(([t,x])=>`<dt>${t}</dt><dd>${x}</dd>`).join('')}<dt>הכרעת החוקר</dt><dd><div class="row"><select aria-label="הכרעה">${O.map(x=>`<option${x===v.d?' selected':''}>${x}</option>`).join('')}</select><button class="btn s" data-copy>העתקת הכרטיס</button><span class="small muted" role="status"></span></div><textarea aria-label="נימוק ההכרעה" placeholder="מה הכריע, ומה עוד חסר">${esc(v.t)}</textarea><p class="small muted" style="margin:4px 0 0">נשמר בדפדפן הזה בלבד.</p></dd></dl>`;
 const sv=()=>R3.store.set(k,{d:$('select',el).value,t:$('textarea',el).value});el.onchange=sv;el.oninput=sv;
 $('[data-copy]',el).onclick=async()=>{const T=document.createElement('div'),tx=h=>{T.innerHTML=h;return T.textContent.trim()},out=c.map(([t,x])=>t+': '+tx(x)).join('\n')+'\nהכרעה: '+$('select',el).value+($('textarea',el).value?'. '+$('textarea',el).value:'');let ok=true;try{await navigator.clipboard.writeText(out)}catch{const a=document.createElement('textarea');a.value=out;document.body.append(a);a.select();ok=document.execCommand('copy');a.remove()}$('[role=status]',el).textContent=ok?'הועתק':'ההעתקה לא הצליחה'}};
/* הדף */
R3.inquiry=async(root,x,q,extra)=>{const I=R3.inquiries[x.id];await R3.need('cluster');await R3.need('inq');const has=c=>c&&R3.C.by[c]&&c!=='RAMBAN',a=has(q.a)?q.a:I.a,b=has(q.b)&&q.b!==a?q.b:a!==I.b?I.b:I.a,own=(a===I.a&&b===I.b)||(a===I.b&&b===I.a);
 const D={};await Promise.all(I.need.map(async s=>{D[s]=await R3.load0(s)}));const h=R3.layer.plain(()=>I.steps(D,(s,y,fr)=>R3.duo(D[s],y,I.a,I.b,x.id,fr)));
 root.innerHTML=`<div class="study inq"><p><a href="#/studies">כל העיונים</a></p><p class="muted" style="margin:0"><b>שאלת מחקר ${I.no}</b></p><h1>${esc(x.t)}</h1><p class="lead" style="margin-top:8px">${esc(I.q)}</p>
 <section class="sheet ans"><div class="row spread"><h2>התשובה בקצרה</h2><span class="lvl">${I.level}</span></div>${I.answer}</section>${R3.sharpBox(x.id)}
 <nav class="steps" aria-label="מהלך הניתוח">${h.map((s,i)=>`<a href="${R3.href('study/'+x.id,{el:s.id})}"><small>${s.k}</small>${s.nav}</a>`).join('')}</nav>
 ${h.map((s,i)=>`<section class="sheet step k-${s.k==='גרף'?'far':s.k==='טקסט'?'near':'sum'}" id="${s.id}"><p class="kick">${i+1} · ${s.k}</p><h2>${s.t}</h2>${s.h}</section>`).join('')}${extra}</div>`;
 const Zm=$('#zmap');
 if(Zm){const note=$('#mapnote');if(note&&!own)note.innerHTML=`<p class="conf m">המפה מציגה עכשיו את ${esc(R3.short(a))} ו${esc(R3.short(b))}. שאר העיון עוסק ב${esc(R3.short(I.a))} ו${esc(R3.short(I.b))}. <a href="${R3.href('study/'+x.id,{el:'map'})}">חזרה לזוג של העיון</a></p>`;
 const m=/^z-/.test(q.el||'')?q.el.slice(2):null;if(m&&R3.C.sec[m])st(x.id).open=m;
 const Z=await R3.zika(Zm,x.id,a,b,()=>R3.rankBox($('#zrank'),x.id,a,b));if(m)st(x.id).t=null;R3.rankBox($('#zrank'),x.id,a,b);
 root.onclick=e=>{const t=e.target.closest('[data-zo]');if(t){if(!own)location.hash=R3.href('study/'+x.id,{el:'z-'+t.dataset.zo}).slice(1);else Z.open(t.dataset.zo)}}}
 I.live?.(x.id);R3.claimCard($('#zclaim'),x.id,I.claim)};
})();
