/* ליבה: טעינת נתונים, כתובות, עזרים ורכיבים משותפים */
'use strict';
window.R3=(()=>{
const S={},wait={};let C=null,T=null,ST=null,RP=null;
const $=(q,r=document)=>r.querySelector(q),$$=(q,r=document)=>[...r.querySelectorAll(q)];
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
function script(src){return wait[src]??=new Promise((ok,no)=>{const s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=()=>{delete wait[src];no(new Error('הקובץ '+src+' לא נטען'))};document.head.append(s)})}
const api={
 $,$$,esc,script,
 section(d){S[d.id]=prep(d)},corpus(d){C=d;d.by={};d.commentators.forEach((c,i)=>{c.i=i;d.by[c.id]=c});d.sec={};d.sections.forEach((s,i)=>{s.i=i;d.sec[s.id]=s});api.C=d},
 terms(d){T=d;api.T=d},studies(d){ST=d;api.ST=d},reports(d){RP=d;api.RP=d},
 async load0(id){if(!S[id])await script('data/sections/'+id+'.js');return S[id]},raw0:id=>S[id],async load(id){const d=await api.load0(id);return api.layer?api.layer.get(id,d):d},
 async need(n){if(!api[{terms:'T',studies:'ST',reports:'RP',cluster:'K',inq:'INQ',fill:'FL'}[n]])await script('data/'+n+'.js')}
};
api.prep=d=>prep(d);function prep(d){d.fam=c=>C.by[c].family;d.gn={};for(const c of d.cs){d.gn[c]=new Map();d.nodes[c].forEach((n,i)=>{if(!d.gn[c].has(n.g))d.gn[c].set(n.g,[]);d.gn[c].get(n.g).push(i)})}return d}
// ---------- העדפות ומחברת ----------
const mem={};const store={get(k,f){try{const v=localStorage.getItem('r3.'+k);return v==null?(k in mem?mem[k]:f):JSON.parse(v)}catch{return k in mem?mem[k]:f}},set(k,v){mem[k]=v;try{localStorage.setItem('r3.'+k,JSON.stringify(v))}catch{}}};
const pref=store.get('pref2',{cats:[0]});if(!Array.isArray(pref.cats)||!pref.cats.length)pref.cats=[0];api.store=store;api.pref=pref;api.savePref=()=>store.set('pref2',pref);
const catI={};api.cat=(t,sf)=>{if(sf)return 0;if(!Object.keys(catI).length)C.cats.forEach((c,i)=>c.types.forEach(x=>catI[x]=i));return catI[t]??6};
api.isKab=g=>api.cat(g.t,g.sf)===0;api.showT=(t,sf)=>pref.cats.includes(api.cat(t,sf));
api.show=g=>!g.x&&api.showT(g.t,g.sf);
api.catCol=['#7b3fa0','#0b8583','#c2307a','#7d5a3c','#4f8a1c','#5b6b76','#a88a00'];(()=>{const e=document.createElement('style');e.textContent=api.catCol.map((c,i)=>`.t${i}{--tc:${c}}`).join('');document.head.append(e)})();api.tint=(h,p)=>'#'+[1,3,5].map(i=>Math.round(255-(255-parseInt(h.slice(i,i+2),16))*p).toString(16).padStart(2,'0')).join('');api.kabOnly=()=>pref.cats.length===1&&pref.cats[0]===0;api.allCats=()=>pref.cats.length===7;
api.catText=()=>api.kabOnly()?'מושגים קבליים בלבד':api.allCats()?'כל סוגי המושגים':api.list(pref.cats.map(i=>C.cats[i].name),7);
api.typeBar=()=>`<b>אילו מושגים נספרים</b><div class="seg"><button data-cats="0" aria-pressed="${api.kabOnly()}">קבליים בלבד</button><button data-cats="all" aria-pressed="${api.allCats()}">כולם</button></div><span class="muted small ors">או לפי סוג:</span>${C.cats.map((c,i)=>`<button class="tg" role="switch" style="--tc:${api.catCol[i]}" data-cat="${i}" aria-checked="${pref.cats.includes(i)}"><i></i>${c.name}</button>`).join('')}`;
api.name=c=>C.by[c].name;api.short=c=>C.by[c].short;api.secName=id=>C.sec[id].n;api.secNo=id=>id.replace('_','.');
api.books=['בראשית','שמות','ויקרא','במדבר','דברים'];api.book=id=>C.sec[id].v.split(' ')[0];
// ---------- כתובות ----------
api.href=(p,q={})=>'#/'+p+(Object.keys(q).filter(k=>q[k]!=null&&q[k]!=='').length?'?'+Object.entries(q).filter(([,v])=>v!=null&&v!=='').map(([k,v])=>k+'='+encodeURIComponent(v)).join('&'):'');
api.parse=()=>{const [p,q='']=location.hash.replace(/^#\/?/,'').split('?');return{p:p.split('/').filter(Boolean).map(decodeURIComponent),q:Object.fromEntries(new URLSearchParams(q))}};
api.pairHref=(s,a,b,more={})=>{const{part,...m}=more;return api.href('pair/'+s,{a,b,...m})};
api.readHref=(s,a,b,more={})=>more.g!=null||(more.part&&more.part!=='work')||(!a&&!b)?api.href('read/'+s,more):api.pairHref(s,a,b,more);
// ---------- ספירות ----------
const SF={'כתר':['#fff','#16222c'],'חכמה':['#cfe3ee','#12384d'],'בינה':['#cde8dc','#123f2d'],'חסד':['#e8edf0','#16222c'],'גבורה':['#c8412f','#fff'],'תפארת':['#f0c93a','#3a2c00'],'נצח':['#e9b7a2','#4a1c08'],'הוד':['#d6b98a','#3d2a08'],'יסוד':['#8f6bb0','#fff'],'עטרה':['#1d4f80','#fff']};
api.sefColor=s=>SF[s]?.[0]||'#fff';
api.sef=(s,extra='',tag='span')=>`<${tag} class="sef" style="--s:${SF[s][0]};--si:${SF[s][1]}" ${extra}>${esc(s)}</${tag}>`;
api.sefOrder=['כתר','חכמה','בינה','חסד','גבורה','תפארת','נצח','הוד','יסוד','עטרה'];
// ---------- מספרים ומשפטים ----------
api.pairKey=(a,b)=>[a,b].sort().join('|');
api.raw=(d,a,b)=>d.raw[api.pairKey(a,b)];
api.list0=(l,one,many)=>l.length===1?one:many;
api.par=(d,a,b)=>{const x=d.par[a+'|'+b];if(x)return x.map(p=>({a:[p[0],p[1]],b:[p[2],p[3]],r:p[4],n:p[5]}));const y=d.par[b+'|'+a];return y?y.map(p=>({a:[p[2],p[3]],b:[p[0],p[1]],r:p[4],n:p[5]})):[]};
api.shared=(d,a,b)=>[...d.gn[a].keys()].filter(g=>d.gn[b].has(g)&&api.show(d.groups[g]));
api.mean=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:0;
api.bookFilter=(id)=>!pref.book||api.book(id)===pref.book;
api.list=(a,n=3)=>{a=a.slice(0,n);return a.length<2?a.join(''):a.slice(0,-1).join(', ')+' ו'+(/^[א-ת]/.test(a.at(-1).replace(/<[^>]*>/g,''))?'':'־')+a.at(-1)};
api.count=(n,one,many)=>n===1?one:n+' '+many;
api.neigh=(d,c,g)=>{const s=new Set();const N=d.nodes[c];d.edges[c].forEach(e=>{const x=N[e[0]].g,y=N[e[2]].g;if(x===y)return;if(x===g)s.add(y);if(y===g)s.add(x)});return s};
api.differ=(d,a,b)=>api.shared(d,a,b).map(g=>{const x=api.neigh(d,a,g),y=api.neigh(d,b,g),i=[...x].filter(z=>y.has(z)).length;return{g,x,y,i}}).filter(o=>o.x.size>1&&o.y.size>1&&!o.i).sort((p,q)=>q.x.size+q.y.size-p.x.size-p.y.size);
api.sefs=(d,c)=>{const m={};(d.sf?.[c]||[]).forEach(z=>{const s=C.sefirot[z[2]];(m[s]??=[]).push(z)});return m};
api.affinity=(d,a,b)=>{ // משפט הזיקה, נבנה מתבנית
 const sh=api.shared(d,a,b),r=api.raw(d,a,b),pr=api.par(d,a,b).filter(p=>!p.r),sameFam=C.by[a].family===C.by[b].family;const out=[];
 if(sameFam)out.push('שני עדי נוסח של אותו חיבור, ולכן הדמיון ביניהם צפוי.');
 else if(a==='RAMBAN'||b==='RAMBAN'){const o=a==='RAMBAN'?b:a,l=Object.entries(d.al).sort((x,y)=>y[1]-x[1]),k=l.findIndex(x=>x[0]===o)+1;if(k)out.push(`מקום ${k} מתוך ${l.length} בקרבת התוכן לרמב״ן בסעיף הזה.`)}
 else if(r){const all=Object.entries(d.raw).filter(([k])=>{const[x,y]=k.split('|');return C.by[x]&&C.by[y]&&C.by[x].family!==C.by[y].family}).map(([,v])=>v[0]).sort((x,y)=>y-x),rank=all.findIndex(v=>v<=r[0])+1;
  if(all.length>3)out.push('לפי תוכן הגרף כולו: '+(rank<=Math.max(1,all.length*.12)?`מן הזוגות הקרובים ביותר בסעיף (מקום ${rank} מתוך ${all.length}).`:rank<=all.length/2?`קרובים יותר ממחצית הזוגות בסעיף (מקום ${rank} מתוך ${all.length}).`:`רחוקים יחסית לזוגות אחרים בסעיף (מקום ${rank} מתוך ${all.length}).`))}
 const big=sh.map(g=>d.groups[g]).sort((x,y)=>(y.sf?1:0)-(x.sf?1:0)||y.n-x.n);
 out.push(sh.length?`${sh.length===1?'מושג משותף אחד':sh.length+' מושגים משותפים'}, ${sh.length===1?'':'בהם '}${api.list(big.map(g=>g.l))}.`:'לא נמצאו מושגים משותפים'+(api.allCats()?'.':' מן הסוגים שנבחרו.'));
 if(pr.length&&a!=='RAMBAN'&&b!=='RAMBAN')out.push(`${pr.length===1?'רצף לשון משותף אחד':pr.length+' רצפי לשון משותפים'} שאינם מן הרמב״ן.`);
 const A=Object.keys(api.sefs(d,a)),B=Object.keys(api.sefs(d,b)),oa=A.filter(x=>!B.includes(x)),ob=B.filter(x=>!A.includes(x));
 if(A.length&&B.length&&(oa.length||ob.length))out.push(`הספירות שונות בחלקן: ${[oa.length?'רק ב'+api.short(a)+' '+api.list(oa):'',ob.length?'רק ב'+api.short(b)+' '+api.list(ob):''].filter(Boolean).join('; ')}.`);
 if(pr.length&&(a==='RAMBAN'||b==='RAMBAN'))out.push(`${pr.length===1?'מובאה אחת':pr.length+' מובאות'} מלשון הרמב״ן.`);
 const df=api.differ(d,a,b);if(df.length)out.push(`המושג "${d.groups[df[0].g].l}" נקשר אצלם לדברים אחרים.`);
 return out};
api.neutral=(d,a,b)=>{ // לפני ואחרי נטרול סוגי מושגים, לפי מקומו של הזוג בסעיף
 if(api.allCats()||a==='RAMBAN'||b==='RAMBAN')return'';const z=api.K.sec[d.id],all=[0,1,2,3,4,5,6],fam=c=>C.by[c].family,val=(x,y,c)=>api.simSec('concept',d.id,x,y,{cats:c}),co=d.cs.filter(c=>c!=='RAMBAN'),P=co.flatMap((x,i)=>co.slice(i+1).filter(y=>fam(x)!==fam(y)).map(y=>[x,y]));if(P.length<4||fam(a)===fam(b))return'';
 const rk=c=>{const v=val(a,b,c);return v==null?null:[v,P.filter(p=>(val(...p,c)??-1)>v).length+1]},o=rk(all),n=rk(pref.cats);if(!o)return'';if(!n)return'במושגים מן הסוגים שנבחרו אין די חומר להשוואה.';const m=(o[1]-n[1])/P.length;return`<b>נטרול:</b> כשכל הסוגים נספרים, הזוג במקום ${o[1]} מתוך ${P.length} בשיעור המושגים המשותפים. בסוגים שנבחרו הוא במקום ${n[1]}. ${Math.abs(m)<.15?'התמונה נשארה דומה.':m>0?'הקרבה התחזקה.':'הקרבה נחלשה.'}`};
// ---------- טקסט מסומן ----------
api.paint=(text,marks)=>{ // marks: [start,end,class,group?]
 const cut=new Set([0,text.length]);marks.forEach(m=>{cut.add(m[0]);cut.add(m[1])});const p=[...cut].sort((a,b)=>a-b);let h='';
 const sorted=marks.slice().sort((x,y)=>x[0]-y[0]);
 for(let i=0;i<p.length-1;i++){const a=p[i],b=p[i+1],cl=new Set(),gs=new Set();let ty=null;for(const m of sorted){if(m[0]>a)break;if(m[1]>=b){if(m[2]&&/\bt\d/.test(m[2])){if(!ty||m[1]-m[0]<ty[1]-ty[0])ty=m}else m[2]&&m[2].split(' ').forEach(c=>cl.add(c));if(m[3]!=null)gs.add(m[3])}}if(ty)ty[2].split(' ').forEach(c=>cl.add(c));
  const t=esc(text.slice(a,b));h+=`<span data-o="${a}"${cl.size?` class="${[...cl].join(' ')}"`:''}${gs.size?` data-g="${[...gs].join(' ')}"`:''}>${t}</span>`}
 return h};
api.offset=(root,node,off)=>{const sp=(node.nodeType===3?node.parentElement:node).closest('[data-o]');return sp&&root.contains(sp)?+sp.dataset.o+(node.nodeType===3?off:0):null};
api.sentence=(t,a,b,pad=70)=>{let s=Math.max(t.lastIndexOf('.',a-1),t.lastIndexOf('\n',a-1),t.lastIndexOf(':',a-1))+1,e=[t.indexOf('.',b),t.indexOf('\n',b)].filter(x=>x>=0);e=e.length?Math.min(...e)+1:t.length;
 if(a-s>pad){const k=t.indexOf(' ',a-pad);s=k>0&&k<a?k+1:s}if(e-b>pad){const k=t.lastIndexOf(' ',b+pad);e=k>b?k:e}return[s,e]};
api.kwic=(d,c,spans,max=2,pad=70)=>{const t=d.text[c],out=[];let last=-1;for(const z of spans){if(z[0]<last)continue;const[s,e]=api.sentence(t,z[0],z[1],pad);last=e;const inner=spans.filter(x=>x[0]>=s&&x[1]<=e).map(x=>[x[0]-s,x[1]-s,'hot']);
  out.push(`<a class="q" style="color:inherit;text-decoration:none" title="לקרוא במקום" href="${api.readHref(d.id,c,'',{at:z[0]+'-'+z[1]})}">${s>0?'… ':''}${api.paint(t.slice(s,e).trim(),inner.map(x=>{const lead=t.slice(s,e).length-t.slice(s,e).trimStart().length;return[x[0]-lead,x[1]-lead,x[2]]}))}${e<t.length?' …':''}</a>`);if(out.length>=max)break}return out.join('<br>')};
api.lens=(d,g,only)=>{ // מושג אחד אצל כולם, זה מתחת לזה
 const G=d.groups[g],cs=d.cs.filter(c=>(!only||only.includes(c)||c==='RAMBAN'));
 const line=c=>{const ix=d.gn[c].get(g),name=`<b class="n">${esc(api.short(c))}</b>`;
  if(!ix){const ms=G.ms?.[c];if(ms)return`<div class="ln"><div>${name}<div class="small muted">בטקסט, אך לא חולץ</div></div><div>${api.kwic(d,c,ms)}</div></div>`;return c==='RAMBAN'?`<div class="ln"><div>${name}</div><div class="muted">המושג אינו מופיע בלשון הרמב״ן כאן.</div></div>`:''}
  const sp=ix.flatMap(i=>d.nodes[c][i].s).sort((x,y)=>x[0]-y[0]);const rel=[];d.edges[c].forEach(e=>{const x=d.nodes[c][e[0]],y=d.nodes[c][e[2]];if((x.g===g)!==(y.g===g)&&!['appearsIn','mentions'].includes(e[1]))rel.push(`${esc(x.l)} <span class="muted">${esc(C.relations[e[1]])}</span> ${esc(y.l)}`)});
  return`<div class="ln"><div>${name}</div><div>${sp.length?api.kwic(d,c,sp):`<span class="muted">${esc(d.nodes[c][ix[0]].d)}</span>`}${rel.length?`<div class="small" style="margin-top:4px">בגרף: ${[...new Set(rel)].slice(0,4).join('; ')}</div>`:''}</div></div>`};
 return`<div class="lens"><div class="row spread"><h3>${esc(G.l)} ${G.sf&&G.sf!==G.l?api.sef(G.sf):''}</h3><a class="btn s" href="${api.href('term/'+G.l)}">היכן עוד בקורפוס</a></div>${G.h?'<p class="small muted">כולל צורות שזוהו כקרובות במשמעות: '+esc([...new Set(d.cs.flatMap(c=>(d.gn[c].get(g)||[]).map(i=>d.nodes[c][i].l)))].slice(0,8).join(', '))+'.</p>':''}${cs.map(line).join('')}</div>`};
// ---------- רכיבי ממשק ----------
api.kabToggle=()=>'';
api.bookPick=()=>`<label class="small">חומש <select data-book><option value="">כל התורה</option>${api.books.map(b=>`<option${pref.book===b?' selected':''}>${b}</option>`).join('')}</select></label>`;
api.how=t=>`<details><summary>איך יודעים?</summary><p style="margin-top:8px">${t}</p></details>`;
api.options=(cs,sel,none)=>(none!=null?`<option value="">${none}</option>`:'')+cs.map(c=>`<option value="${esc(c)}"${c===sel?' selected':''}>${esc(api.name(c))}</option>`).join('');
api.tc=g=>'t'+api.cat(g.t,g.sf);api.pairev=(d,a,b,A,B,t='')=>`<div class="ev2">${t?`<div class="evt">${t}</div>`:''}<div><b style="color:var(--a)">${esc(api.short(a))}</b><br>${A}</div><div><b style="color:var(--b)">${esc(api.short(b))}</b><br>${B}</div></div>`;
api.seclink=(s,a,b,more)=>`<a href="${api.readHref(s,a,b,more)}">${esc(api.secName(s))} (${api.secNo(s)})</a>`;
api.bars=(rows,fmt=v=>v)=>{const m=Math.max(...rows.map(r=>r.v),1e-9);return`<div class="bars">${rows.map(r=>`<a href="${r.href}">${esc(r.l)}</a><div class="bar"><i style="width:${100*r.v/m}%;${r.c?'background:'+r.c:''}"></i></div><span class="small">${fmt(r.v,r)}</span>`).join('')}</div>`};
api.scatter=(pts,{x,y,w=720,h=430,xl,yl,corners=[]})=>{const xs=pts.map(p=>p.x),ys=pts.map(p=>p.y),x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys),px=(x1-x0)*.08||.1,py=(y1-y0)*.09||.1,X=v=>50+(v-x0+px)/(x1-x0+2*px)*(w-70),Y=v=>h-44-(v-y0+py)/(y1-y0+2*py)*(h-64);
 const used=[],dots=pts.map(p=>[X(p.x),Y(p.y)]);return`<svg class="g" viewBox="0 0 ${w} ${h}" style="direction:ltr;max-width:900px" role="img" aria-label="${esc(xl+' מול '+yl)}"><path d="M50 16V${h-44}H${w-16}" fill="none" stroke="#9fb0ba"/><text x="${w/2}" y="${h-10}" text-anchor="middle" font-size="14">${esc(xl)}</text><text transform="translate(18 ${h/2-20}) rotate(-90)" text-anchor="middle" font-size="14">${esc(yl)}</text>${corners.map((c,i)=>`<text x="${i%2?w-24:60}" y="${i<2?28:h-54}" text-anchor="${i%2?'end':'start'}" font-size="13" style="fill:#51616d">${esc(c)}</text>`).join('')}${pts.map(p=>{const cx=X(p.x),cy=Y(p.y);const hw=p.l.length*3.6+3,cand=[[0,-11],[0,21],[hw+10,4],[-hw-10,4],[0,-25],[0,35],[hw+8,-12],[-hw-8,-12],[hw+8,18],[-hw-8,18],[0,-39],[0,49]].map(k=>[cx+k[0],cy+k[1]]),bad=k=>used.filter(u=>Math.abs(u[0]-k[0])<hw+u[2]&&Math.abs(u[1]-k[1])<14).length*3+dots.filter(u=>Math.abs(u[0]-k[0])<hw+5&&u[1]>k[1]-17&&u[1]<k[1]+8).length+(k[0]-hw<46||k[0]+hw>w||k[1]>h-46?4:0),t=cand.reduce((m,k)=>bad(k)<bad(m)?k:m,cand[0]),tx=t[0],ty=t[1];used.push([tx,ty,hw]);return`<a href="${p.href}"><circle cx="${cx}" cy="${cy}" r="${p.r||6}" fill="${p.c||'#1b5e8c'}" stroke="#fff" stroke-width="1.5"><title>${esc(p.t||p.l)}</title></circle><text x="${tx}" y="${ty}" text-anchor="middle" font-size="13">${esc(p.l)}</text></a>`}).join('')}</svg>`};
api.tip=(t,x,y)=>{let e=$('.tip');if(!t){e?.remove();return}if(!e){e=document.createElement('div');e.className='tip';document.body.append(e)}e.textContent=t;e.style.left=Math.min(innerWidth-310,x+12)+'px';e.style.top=y+16+'px'};
return api})();
