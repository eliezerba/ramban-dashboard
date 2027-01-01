"""מתאים את מנוע 11.2 לגרסה 3: מראה אחיד, צבעי סוגים אחידים, ובלי קפיצות. החישובים והנתונים אינם משתנים.
שימוש: python3 depth.py <תיקיית 11.2 המקורית> <ramban-dashboard_3/depth>"""
import colorsys, os, re, sys
SRC, OUT = sys.argv[1:3]
rd = lambda n: open(os.path.join(SRC, n), encoding='utf8').read()
wr = lambda n, s: open(os.path.join(OUT, n), 'w', encoding='utf8').write(s)
def rep(s, a, b, n=1):
    assert s.count(a) == n, (s.count(a), a[:90]); return s.replace(a, b)

# ---------- app.js ----------
s = rd('app.js')
CAT = {'#7b3fa0': 'KabbalisticConcept TheologicalConcept SpiritualEntity', '#0b8583': 'BiblicalQuotation BiblicalSource', '#c2307a': 'BiblicalFigure', '#7d5a3c': 'RabbinicAuthority MidrashicOrRabbinicWork TalmudicSource KabbalisticWork Book', '#4f8a1c': 'HalakhicConcept ReligiousPractice LegalReference', '#5b6b76': 'TraditionOrAttribution CommentaryTypeOrMethod', '#a88a00': 'PhysicalObject Place OtherConcept HistoricalEventOrPeriod Unknown'}
s, n = re.subn(r"const TYPE_COLOR_MAP = \{.*?\};", 'const TYPE_COLOR_MAP = {' + ','.join(f"{t}:'{c}'" for c, ts in CAT.items() for t in ts.split()) + '};', s, count=1, flags=re.S); assert n == 1
s = rep(s, "    tab: 'reports',\n", "    tab: new URLSearchParams(location.search).get('tab') || 'reports',\n")
s = rep(s, "  const nameMap = PACK.nameMap || {};\n", "  const nameMap = PACK.nameMap || {};\n" + "  const tabScroll={},tabKey={},INNER='.table-wrap,.heatmap-shell,.text-card-body,.metric-heat-table,.network-detail';\n")
# ציור חוזר בלי ריקון, ובלי לאבד את הגלילה, את הפוקוס ואת מה שנפתח
V = {'Journey': 'journey', 'Commentator': 'commentator', 'Clusters': 'clusters', 'DispersionLab': 'dispersion', 'Corpus': 'corpus', 'Witnesses': 'witnesses', 'Reports': 'reports', 'DataQA': 'data'}
for f, v in V.items():
    s, n = re.subn(r"(async )?function render%s\(\)\s*\{" % f, lambda m: f"function render{f}(){{return steady('{v}',render{f}0)}}\n  {m[1] or ''}function render{f}0(){{", s, count=1); assert n == 1, f
s, n = re.subn(r"root\.innerHTML\s*=\s*skeleton\(", "if(!root.childElementCount)root.innerHTML=skeleton(", s); assert n >= 3, n
s = rep(s, "  function switchTab(tab) {\n    state.tab = tab;\n", r"""  // ---------- גרסה 3: יציבות ----------
  const stateKey=()=>{const{tab,...x}=state;return JSON.stringify(x)};
  function steady(view,fn){
    const root=els.views[view],seen=!!root.childElementCount,h=root.offsetHeight;
    const inner=[...root.querySelectorAll(INNER)].map(e=>[e.scrollTop,e.scrollLeft]),open=[...root.querySelectorAll('details')].map(e=>e.open),f=document.activeElement,fid=f&&root.contains(f)?f.id:'';
    if(h)root.style.minHeight=h+'px';
    const slow=setTimeout(()=>root.classList.add('is-busy'),350);
    const done=()=>{clearTimeout(slow);root.classList.remove('is-busy');
      if(seen){root.querySelectorAll(INNER).forEach((e,i)=>{if(inner[i]){e.scrollTop=inner[i][0];e.scrollLeft=inner[i][1]}});const D=root.querySelectorAll('details');if(D.length===open.length)D.forEach((e,i)=>{if(open[i])e.open=true});if(fid)document.getElementById(fid)?.focus({preventScroll:true})}
      try{decorateDashboardHelp(root)}catch(e){}
      requestAnimationFrame(()=>requestAnimationFrame(()=>{root.style.minHeight=''}))};
    let r;try{r=fn()}catch(e){done();throw e}
    if(r&&r.then)return r.finally(done);done();return r;
  }
  function tell(){if(parent!==window)parent.postMessage({r3:'tab',tab:state.tab},'*')}
  async function showTab(tab){if(!els.views[tab]||tab===state.tab)return;const key=stateKey();if(tabKey[tab]===key&&els.views[tab].childElementCount){setTab(tab);scrollTo({top:tabScroll[tab]||0,behavior:'instant'});scheduleViewportRefresh();return}const y=tabScroll[tab]||0;await switchTab(tab);scrollTo({top:y,behavior:'instant'})}
  addEventListener('message',e=>{if(e.source===parent&&e.data?.r3==='show')showTab(e.data.tab)});
  function setTab(tab) {
    tabScroll[state.tab]=scrollY;tabKey[state.tab]=stateKey();
    state.tab = tab;
""")
s = rep(s, "    updateContextBarVisibility();\n    return renderActive();\n  }", "    updateContextBarVisibility();\n    tell();\n  }\n  async function switchTab(tab) {\n    const moved=tab!==state.tab;setTab(tab);if(moved)scrollTo({top:0,behavior:'instant'});\n    return renderActive();\n  }")
# init: הכרטיסייה הנכונה כבר בציור הראשון
s = rep(s, "    setupInfoSystem();\n    renderActive();\n  }", "    setupInfoSystem();\n    if(!els.views[state.tab])state.tab='journey';\n    Object.entries(els.views).forEach(([k,v])=>v.classList.toggle('is-active',k===state.tab));updateContextBarVisibility();\n    Promise.resolve(renderActive()).finally(()=>{if(parent!==window)parent.postMessage({r3:'ready',tab:state.tab},'*')});\n  }")
s = rep(s, 'const a=[246,241,232],b=[132,67,43];', 'const a=[238,243,246],b=[15,61,92];')
s = rep(s, 'behavior:\'smooth\'});}));', 'behavior:\'instant\'});}));')
# גלגלת מעל הרשת גוללת את הדף. הגדלה בגלגלת רק עם Ctrl או ⌘
s = rep(s, "svg.addEventListener('wheel',ev=>{ev.preventDefault();", "svg.addEventListener('wheel',ev=>{if(!ev.ctrlKey&&!ev.metaKey)return;ev.preventDefault();")
s = rep(s, "t.setAttribute('x',r+5);t.setAttribute('y','4');", "t.setAttribute('x','0');t.setAttribute('y',r+2);t.setAttribute('dy','1em');t.setAttribute('text-anchor','middle');")
s = rep(s, '(H-145)/bh', '(H-60)/bh'); s = rep(s, 'ty=(H-40)/2-', 'ty=H/2-')
# תוויות הרשת נשארות קריאות בכל הגדלה
s = rep(s, "scale(${zoom})`)}\n", "scale(${zoom})`);const rs=Math.min((svg.clientWidth||W)/W,(svg.clientHeight||H)/H)||1,k=zoom*rs;viewport.style.setProperty('--nl',Math.max(11,Math.min(30,12.5/k)).toFixed(1)+'px');viewport.style.setProperty('--el',Math.max(9,Math.min(24,10.5/k)).toFixed(1)+'px');viewport.classList.toggle('dense',nodes.length>45&&k<.95)}\n")
s = rep(s, "g.setAttribute('class','net-node');", "g.setAttribute('class','net-node'+((degree.get(n.id)||0)<3?' minor':''));")
s = rep(s, "    state.tab = tab;\n    els.tabs", "    state.tab = tab;setTimeout(()=>{livePinned=false;document.getElementById('liveChartTooltip')?.classList.remove('is-visible','is-pinned')},0);\n    els.tabs")
wr('app.js', s)

# ---------- app.css ----------
c = rd('app.css')
def hx(m):
    h = m[1]; h = ''.join(x * 2 for x in h) if len(h) == 3 else h
    if len(h) != 6: return m[0]
    r, g, b = (int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)); H, L, S = colorsys.rgb_to_hls(r, g, b)
    if L > .985 or L < .02 or S > .5 and L < .8: return m[0]
    r, g, b = colorsys.hls_to_rgb(204 / 360, L, min(S, .28)); return '#%02x%02x%02x' % tuple(round(x * 255) for x in (r, g, b))
c = re.sub(r'#([0-9a-fA-F]{3,6})\b', hx, c)
SIZE = {7: 11, 8: 12, 9: 13, 10: 13.5, 11: 14, 12: 14.5, 12.5: 15, 13: 15, 14: 15.5}
def rule(m):
    sel, body = m[1], m[2]
    if re.search(r'svg|text|chart-label|axis|bar-label|bar-value|dendro|net-edge-label|term-info|info-button|\bhm-', sel) and 'text-card' not in sel: return m[0]
    return sel + '{' + re.sub(r'font-size:([0-9.]+)px', lambda k: f"font-size:{SIZE.get(float(k[1]), float(k[1])):g}px", body) + '}'
c = re.sub(r'([^{}]+)\{([^{}]*)\}', rule, c)
c = c.replace('html{scroll-behavior:smooth}', 'html{scroll-behavior:auto}')
wr('app.css', c)
# עמוד ארבע שאלות המחקר
t = rd('research/style.css'); T = ':root{'
assert t.startswith(T)
t = re.sub(r'#([0-9a-fA-F]{3,6})\b', hx, t).replace('html{scroll-behavior:smooth;', 'html{scroll-behavior:auto;')
FF = '@font-face{font-family:"%s";src:url(../../assets/fonts/%s-hebrew-%s-normal.woff2);font-weight:%s;unicode-range:U+0590-05FF,U+FB1D-FB4F}'
t = t.replace('#126b69', '#0f3d5c').replace('#247583', '#1b5e8c')
t = ''.join(FF % x for x in [('Frank Ruhl R3', 'frank-ruhl-libre', 400, 400), ('Frank Ruhl R3', 'frank-ruhl-libre', 700, 700), ('Assistant R3', 'assistant', 400, 400), ('Assistant R3', 'assistant', 700, 700)]) + t + '\n:root{--ink:#16222c;--muted:#51616d;--paper:#eef1f2;--line:#cfd8dc;--teal:#0f3d5c;--soft:#e3e9eb}body{font-family:"Assistant R3",Arial,sans-serif}h1,h2,h3{font-family:"Frank Ruhl R3","David",serif;letter-spacing:0}h1{font-size:36px}h2{font-size:27px}section{background:#fff;box-shadow:none}.topbar{background:#16222c}\n'
wr('research/style.css', t)
wr('theme.css', '''/* המראה של גרסה 3 על מנוע 11.2 */
@font-face{font-family:"Frank Ruhl R3";src:url(../assets/fonts/frank-ruhl-libre-hebrew-400-normal.woff2);font-weight:400;unicode-range:U+0590-05FF,U+FB1D-FB4F}
@font-face{font-family:"Frank Ruhl R3";src:url(../assets/fonts/frank-ruhl-libre-hebrew-700-normal.woff2);font-weight:700;unicode-range:U+0590-05FF,U+FB1D-FB4F}
@font-face{font-family:"Assistant R3";src:url(../assets/fonts/assistant-hebrew-400-normal.woff2);font-weight:400;unicode-range:U+0590-05FF,U+FB1D-FB4F}
@font-face{font-family:"Assistant R3";src:url(../assets/fonts/assistant-hebrew-600-normal.woff2);font-weight:600;unicode-range:U+0590-05FF,U+FB1D-FB4F}
@font-face{font-family:"Assistant R3";src:url(../assets/fonts/assistant-hebrew-700-normal.woff2);font-weight:700;unicode-range:U+0590-05FF,U+FB1D-FB4F}
@font-face{font-family:"Assistant R3";src:url(../assets/fonts/assistant-latin-400-normal.woff2);font-weight:400;unicode-range:U+0000-024F,U+2000-206F}
@font-face{font-family:"Assistant R3";src:url(../assets/fonts/assistant-latin-700-normal.woff2);font-weight:700;unicode-range:U+0000-024F,U+2000-206F}
:root{--ink:#16222c;--muted:#51616d;--paper:#eef1f2;--card:#fff;--line:#cfd8dc;--deep:#16222c;--deep2:#0f3d5c;--accent:#0f3d5c;--accent2:#51616d;--text-layer:#51616d;--net-layer:#51616d;--quant-layer:#51616d;--soft:#e3e9eb;--shadow:none;--radius:10px;--text:"Frank Ruhl R3","Frank Ruhl Libre","David",serif;font-family:"Assistant R3","Assistant","Segoe UI",Arial,sans-serif}
html{scrollbar-gutter:stable;overflow-anchor:none;scroll-padding-top:calc(var(--workspace-sticky-height,58px) + 14px)}body{background:var(--paper);font-family:inherit;line-height:1.5}
.site-header,.october-status,body>footer,.main-tabs{display:none!important}
#app{max-width:1560px;margin:0 auto;padding:18px 24px 60px}.workspace-sticky{background:#fff;box-shadow:none;border-bottom:1px solid var(--line);backdrop-filter:none}.workspace-sticky:has(.context-bar.is-hidden){border:0}
.workspace-sticky .context-bar{background:#fff;border:0;max-width:1560px;margin:0 auto;padding:8px 24px;align-items:end}.context-bar label{font-size:14px;color:var(--muted)}.context-bar select{border-radius:7px;border-color:#9fb0ba;font-size:16px;padding:7px 10px}
h1,h2,h3,h4{font-family:var(--text);letter-spacing:0;line-height:1.25}.panel h2{font-size:24px}
.panel,.cluster-hero,.dispersion-hero,.chart-box,.metric-card,.text-card,.journey-step,.cluster-subnav,.dispersion-sticky-controls{background:#fff!important;box-shadow:none!important;border-radius:10px!important;backdrop-filter:none!important}
.layer-section,.layer-network,.layer-quant{border-top-width:1px!important;border-top-color:var(--line)!important}
.text-card-body,.tagged-text{font-family:var(--text)!important;font-size:19px!important;line-height:1.8!important}
.eyebrow{letter-spacing:0;text-transform:none;font-size:13.5px}
.net-node text{font-size:var(--nl,12px)!important}.net-edge-label{font-size:var(--el,10px)!important}.dense .minor text,.dense .net-edge-label{opacity:0}.dense .minor:hover text,.dense .minor.is-hot text,.dense .net-edge.is-hot+.net-edge-label{opacity:1}
.notice,.live-chart-tooltip{color:var(--ink)}.live-chart-tooltip{background:#16222c;color:#fff;font-size:14px}
.network-canvas,.cluster-network-host{height:auto!important;min-height:0!important}.network-canvas>svg{display:block;width:100%!important;height:clamp(430px,68vh,720px)!important}.cluster-network-host>svg{display:block;width:100%!important;height:clamp(400px,58vh,610px)!important}.network-legend-panel{position:static!important;max-height:none!important;margin:0 10px 10px;box-shadow:none!important}.network-sample-note{position:static!important;padding:4px 12px}
.tab-view{transition:opacity .12s}.tab-view.is-busy{opacity:.55}
:focus-visible{outline:3px solid #e0a100;outline-offset:2px}
.workspace-sticky .context-bar{align-items:start!important}.workspace-sticky .context-status{padding-top:32px}.badge+h3,.badge+h4{margin-inline-start:8px}
@media(max-width:720px){#app{padding:12px 12px 40px}.workspace-sticky .context-status{padding-top:4px}.workspace-sticky .context-bar{padding:8px 12px}}
''')

# ---------- index.html ----------
h = rd('index.html')
h = re.sub(r'<style>\.site-header.*?</body>', '</body>', h, flags=re.S)
h = rep(h, '<link rel="stylesheet" href="./app.css" />', '<link rel="stylesheet" href="./app.css" /><link rel="stylesheet" href="./theme.css" />')
h = h.replace('class="tab-view is-active"', 'class="tab-view"')
wr('index.html', h)

# ---------- research: כפתורי המובאות עובדים גם כשפותחים את הקובץ מן המחשב ----------
for f in ('view.js', 'bridge.js'):
    p = os.path.join(OUT, 'research', f); t = open(p, encoding='utf8').read()
    if "location.protocol" not in t:
        t = t.replace("location.origin==='null'", "(location.protocol==='file:'||location.origin==='null')").replace("location.origin!=='null'", "location.protocol!=='file:'&&location.origin!=='null'")
        open(p, 'w', encoding='utf8').write(t)
