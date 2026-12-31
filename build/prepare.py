#!/usr/bin/env python3
"""תהליך ההכנה של גרסה 3.
קורא את הטקסטים והגרפים (חבילה 1) ואת הציונים (חבילה 3) וכותב קובצי נתונים מוכנים לדפדפן.
אינו משנה שום קובץ מקור. הרצה: python3 prepare.py
"""
import json, re, glob, os, csv, collections as C, sys
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(HERE)); OUT = os.path.join(os.path.dirname(HERE), 'data')
G1 = os.path.join(ROOT, 'Data', 'הדר - חבילה 1', 'E2_full_corpus', 'graphs')
P3 = os.path.join(ROOT, 'Data', 'הדר - חבילה 3 - לאחר תיקונים', 'scholar_package', 'נתונים')
os.makedirs(os.path.join(OUT, 'sections'), exist_ok=True)
cfg = json.load(open(os.path.join(HERE, 'corpus.json'), encoding='utf8'))
FIX = cfg['rename']; COMM = cfg['commentators']; SECT = cfg['sections']; ORDER = [c['id'] for c in COMM]; FAM = {c['id']: c['family'] for c in COMM}

# ---------- לשון ----------
FIN = str.maketrans('ךםןףץ', 'כמנפצ')
TOK = re.compile(r"[א-ת][א-ת\u0591-\u05c7\"'״׳]*")
def base(w):
    w = re.sub('[\u0591-\u05c7]', '', w); ab = w[-1] in "'׳"
    return re.sub("[\"'״׳]", '', w).translate(FIN), ab
ABBR = {k.translate(FIN): v.translate(FIN) for k, v in cfg['abbreviations'].items()}
def slim(w):
    return w[0] + re.sub('[יו]', '', w[1:]) if len(w) > 3 else w
def forms(raw):
    """כל הצורות שבהן ייתכן שמילה מהטקסט מייצגת מושג: עם אותיות השימוש ובלעדיהן."""
    w, ab = base(raw); out = set(); pre = [w]
    x = w
    while len(x) > 2 and x[0] in 'והבלמשכד' and len(pre) < 4: x = x[1:]; pre.append(x)
    for p in pre:
        if ab and p in ABBR: out.add(slim(ABBR[p]))
        out.add(slim(p))
    if not ab: out |= {slim(ABBR[p]) for p in pre if p in ABBR and p in ('הקבה','יי','יתע')}
    return out
SEFKEY = {}
def ktok(raw):
    w, ab = base(raw)
    if ab:
        for p in (w, w[1:]):
            if p in ABBR: return slim(ABBR[p])
    if w in ABBR: return slim(ABBR[w])
    if len(w) > 3 and w[0] == 'ו': w = w[1:]
    if len(w) > 3 and w[0] == 'ה': w = w[1:]
    s = slim(w)
    if s not in SEFKEY and len(w) > 3 and w[0] in 'בלמכש' and slim(w[1:]) in SEFKEY: return slim(w[1:])
    return s
def key(label): return ' '.join(ktok(m.group()) for m in TOK.finditer(label))
for sef, names in cfg['sefirot'].items():
    for n in names:
        for m in TOK.finditer(n): pass
        SEFKEY[key(n)] = sef

class Text:
    def __init__(s, t):
        s.t = t; s.m = list(TOK.finditer(t)); s.n = len(s.m); s.f = [forms(m.group()) for m in s.m]; s.k = [slim(base(m.group())[0]) for m in s.m]
        s.k = [(x[1:] if len(x) > 3 and x[0] == 'ו' else x) for x in s.k]
        s.pos = C.defaultdict(list)
        for i, f in enumerate(s.f):
            for x in f: s.pos[x].append(i)
    def span(s, i, j): return [s.m[i].start(), s.m[j - 1].end()]
    def find(s, label, cap=10):
        ks = [ktok(m.group()) for m in TOK.finditer(label)]
        if not ks: return []
        r = []; last = -1
        for i in s.pos.get(ks[0], ()):
            if i <= last: continue
            if i + len(ks) <= s.n and all(ks[d] in s.f[i + d] for d in range(1, len(ks))): r.append(s.span(i, i + len(ks))); last = i + len(ks) - 1
            if len(r) >= cap: break
        return r
    def evidence(s, ev):
        best = None
        for part in re.split(r'\.\.\.|…', ev):
            ks = [m.group() for m in TOK.finditer(part)]; ks = [ktok(x) for x in ks]
            if not ks: continue
            for a in range(len(ks)):
                if best and len(ks) - a <= best[1] - best[0]: break
                for i in s.pos.get(ks[a], ()):
                    d = 1
                    while a + d < len(ks) and i + d < s.n and ks[a + d] in s.f[i + d]: d += 1
                    if (best is None or d > best[1] - best[0]): best = (i, i + d, len(ks))
        if best and (best[1] - best[0] >= 3 or best[1] - best[0] == best[2]): return s.span(best[0], best[1])
        return None

def runs(A, B, n):
    """רצפים מילוליים משותפים, מורחבים עד הסוף, בלי חפיפה."""
    ix = C.defaultdict(list)
    for j in range(B.n - n + 1): ix[tuple(B.k[j:j + n])].append(j)
    out = []; i = 0
    while i <= A.n - n:
        best = None
        for j in ix.get(tuple(A.k[i:i + n]), ()):
            d = n
            while i + d < A.n and j + d < B.n and A.k[i + d] == B.k[j + d]: d += 1
            if best is None or d > best[1]: best = (j, d)
        if best: out.append((i, best[0], best[1])); i += best[1]
        else: i += 1
    return out

# ---------- קריאת המקורות ----------
S = C.defaultdict(dict); seen = 0
for d in sorted(glob.glob(os.path.join(glob.escape(G1), 'kg_*'))):
    x = re.match(r'kg_(\d+(?:_\d+)?)_(.+)', os.path.basename(d)); f = glob.glob(glob.escape(d) + '/*/*/final_knowledge_graph.json')
    if not f: continue
    S[x[1]][FIX.get(x[2], x[2])] = json.load(open(f[0], encoding='utf8'))['consolidated_graph']; seen += 1
RAW = C.defaultdict(dict)
for r in csv.DictReader(open(os.path.join(P3, 'כל_הזוגות_מדורגים.csv'), encoding='utf-8-sig')):
    a, b = sorted((FIX.get(r['comm_a'], r['comm_a']), FIX.get(r['comm_b'], r['comm_b'])))
    RAW[r['section']][a + '|' + b] = [round(float(r['raw']), 4), round(float(r['within_section_z']), 2) if r['within_section_z'] else None]
HG = C.defaultdict(list)
for r in csv.DictReader(open(os.path.join(P3, 'מושגים_משותפים_לרבים.csv'), encoding='utf-8-sig')): HG[r['section']].append([x.strip() for x in r['labels'].split('|') if x.strip()])

AL = {}
for f in glob.glob(os.path.join(glob.escape(os.path.join(ROOT, 'Data', 'הדר - חבילה 1', 'E3_comparative_analysis', 'pairwise')), '*.json')):
    j = json.load(open(f, encoding='utf8')); AL[j['section']] = {FIX.get(k, k): round(v['align'], 4) for k, v in j.get('vs_ramban', {}).items()}
VO = [(v['id'], v['kind'], re.compile(v['re'])) for v in cfg['voices']]
GEN = {key(x) for x in cfg['generic']}; KAB = set(cfg['kabbalistic_types']); IDP = set(cfg['identifying_relations'])
sid = lambda s: [int(z) for z in s.split('_')]
CAT = {t: i for i, c in enumerate(cfg['categories']) for t in c['types']}
clus = {'sec': {}, 'groups': []}
corpus = {'sections': [], 'pairs': {}, 'core': [], 'ident': [], 'voices': {}, 'quote': {}, 'silent': {}, 'al': {}, 'ov': {}}; index = {}; qa = C.Counter()

for s in sorted(S, key=sid):
    graphs = S[s]; cs = [c for c in ORDER if c in graphs]; assert len(cs) == len(graphs), set(graphs) - set(cs)
    T = {c: Text(graphs[c]['text']) for c in cs}
    # איחוד מושגים: אותה מילה, קיצור, או קבוצה של הדר
    par = {}
    def fd(x):
        while par.setdefault(x, x) != x: par[x] = par[par[x]]; x = par[x]
        return x
    how = {}
    N = {}
    for c in cs:
        N[c] = []; ids = {}
        for x in graphs[c]['concepts']:
            k = key(x['prefLabel']) or x['prefLabel']; fd(k)
            sp = T[c].find(x['prefLabel'])
            for al in x['altLabels']:
                if len(sp) < 10: sp += [z for z in T[c].find(al) if z not in sp]
            ids[x['id']] = len(N[c]); N[c].append({'l': x['prefLabel'], 'k': k, 't': x['entity_type'], 'd': x['conceptDescription'], 's': sorted(sp)[:12]})
            qa['concepts'] += 1; qa['located'] += bool(sp)
        E = []
        for r in graphs[c]['relation_objects']:
            a, b = ids.get(r['subject_id']), ids.get(r['object_id']); qa['relations'] += 1
            if a is None or b is None: qa['dangling'] += 1; continue
            ev = r['evidence_text'] or ''; q = T[c].evidence(ev); qa['evidence'] += bool(q); qa['selfloop'] += a == b
            E.append([a, r['predicate'], b, ev, q or 0])
        N[c] = (N[c], E)
    keys = {n['k'] for c in cs for n in N[c][0]}
    for g in HG.get(s, []):
        ks = [k for k in dict.fromkeys(key(l) for l in g) if k in keys]
        sefs = {SEFKEY.get(k) for k in ks} - {None}
        if len(sefs) > 1: qa['hadar_group_split'] += 1; continue   # קבוצה שמערבת שתי ספירות אינה מאוחדת
        for k in ks[1:]: how[k] = 'h'; par[fd(k)] = fd(ks[0])
    gid = {}; GR = []
    for c in cs:
        for i, n in enumerate(N[c][0]):
            r = fd(n['k']); 
            if r not in gid: gid[r] = len(GR); GR.append({'L': C.Counter(), 'T': C.Counter(), 'm': C.defaultdict(list), 'ks': set()})
            g = GR[gid[r]]; g['L'][n['l']] += 1; g['T'][n['t']] += 1; g['m'][c].append(i); g['ks'].add(n['k']); n['g'] = gid[r]
    groups = []
    for g in GR:
        fams = {FAM[c] for c in g['m'] if c != 'RAMBAN'}; lab = g['L'].most_common(1)[0][0]
        lab = min((l for l, k in g['L'].items() if k == g['L'].most_common(1)[0][1]), key=len)
        o = {'l': lab, 't': g['T'].most_common(1)[0][0], 'n': len(fams), 'c': [c for c in cs if c in g['m']], 'r': int('RAMBAN' in g['m'])}
        sf = {SEFKEY[k] for k in g['ks'] if k in SEFKEY}
        if len(sf) == 1: o['sf'] = sf.pop()
        if len(g['ks']) > 1: o['h'] = 1
        if any(k in GEN for k in g['ks']) and 'sf' not in o: o['x'] = 1
        if len(fams) >= 2 or (fams and o['r']):
            ms = {}
            for c in cs:
                if c not in g['m']:
                    sp = [z for l in list(g['L'])[:6] if len(key(l)) > 2 for z in T[c].find(l, 4)]
                    if sp: ms[c] = sorted(map(list, {tuple(z) for z in sp}))[:4]
            if ms: o['ms'] = ms
        groups.append(o)
    for c in cs:
        for n in N[c][0]: n.pop('k')
    # מקבילות
    inR = {}
    P = {}
    if 'RAMBAN' in cs:
        for c in cs[0:]:
            if c != 'RAMBAN':
                inR[c] = set()
                for i, j, d in runs(T[c], T['RAMBAN'], 4): inR[c] |= set(range(i, i + d))
    for ai, a in enumerate(cs):
        for b in cs[ai + 1:]:
            q = []
            for i, j, d in runs(T[a], T[b], 4):
                cov = 0 if a == 'RAMBAN' or b == 'RAMBAN' else sum(x in inR.get(a, ()) for x in range(i, i + d)) / d
                q.append(T[a].span(i, i + d) + T[b].span(j, j + d) + [int(cov > .6), d])
            if q: P[a + '|' + b] = q
    # תגובה למילות הרמב״ן, מצוטט ומחודש
    st = {}; heat = []
    if 'RAMBAN' in cs and s not in cfg['ramban_text_wrong']:
        R = T['RAMBAN']; who = [set() for _ in range(R.n)]
        rg = {n['g'] for n in N['RAMBAN'][0]}
        for c in cs:
            if c == 'RAMBAN': continue
            cov = set()
            for i, j, d in runs(R, T[c], 3): cov |= set(range(i, i + d))
            for i in cov: who[i].add(c)
            cg = {n['g'] for n in N[c][0]}
            for n in N['RAMBAN'][0]:
                if n['g'] in cg:
                    for a, b in n['s'][:4]:
                        for i, m in enumerate(R.m):
                            if m.start() >= a and m.end() <= b: who[i].add(c)
            # מושגי הרמב״ן שהפרשן דן בהם גם מחוץ למובאות
            free = 0
            qs = [T[c].m[i].start() for i in inR[c]]; qs = set(qs)
            for g in cg & rg:
                if any(z[0] not in qs for n in N[c][0] if n['g'] == g for z in n['s']): free += 1
            st[c] = {'w': T[c].n, 'q': round(len(inR[c]) / max(1, T[c].n), 3), 'rc': round(len(cov) / max(1, R.n), 3), 'cs': round(len(cg & rg) / max(1, len(rg)), 3), 'cf': round(free / max(1, len(rg)), 3)}
        i = 0
        while i < R.n:
            j = i
            while j + 1 < R.n and who[j + 1] == who[i]: j += 1
            heat.append(R.span(i, j + 1) + [[cs.index(c) for c in cs if c in who[i]]]); i = j + 1
    # ספירות שנזכרות בטקסט עצמו, בשמן או בכינוי
    sfm = {}
    for c in cs:
        z = {}
        for sf, names in cfg['sefirot'].items():
            for nm in sorted(names, key=len, reverse=True):
                for a, b in T[c].find(nm, 40):
                    if not any(x < b and y > a for x, y in z): z[(a, b)] = [a, b, list(cfg['sefirot']).index(sf), int(nm in cfg['proper'])]
        if z: sfm[c] = sorted(z.values())
    voices = {}
    for c in cs:
        v = []
        for vid, kind, rx in VO:
            if vid in cfg['voice_skip'].get(c, []): continue
            for m in rx.finditer(T[c].t): v.append([m.start(), m.end(), vid])
        if v: voices[c] = sorted(v)
    # זיהויים: מונח -> מה הוא, אצל כל פרשן
    ident = C.defaultdict(lambda: C.defaultdict(list))
    for c in cs:
        nn, ee = N[c]
        for ei, (a, p, b, ev, q) in enumerate(ee):
            if p not in IDP or a == b: continue
            for x, y in ((a, b), (b, a)):
                gx, gy = nn[x]['g'], nn[y]['g']; sf = groups[gy].get('sf')
                if gx == gy or not sf: continue
                if groups[gx].get('sf') == sf: continue
                ident[gx][c].append([sf, gy, ei])
    IT = []
    for g, by in ident.items():
        o = groups[g]
        fams = {FAM[c] for c in by if c != 'RAMBAN'}
        if len(fams) >= 2 or (o['r'] and fams):
            IT.append({'g': g, 'by': by, 'v': len({x[0] for c in by for x in by[c]})})
    IT.sort(key=lambda o: (-groups[o['g']]['r'], -len(o['by'])))
    # חפיפת מושגים: אותו מדד לשני הצירים, מול הרמב״ן ובין הפרשנים
    gs = {c: {n['g'] for n in N[c][0] if not groups[n['g']].get('x')} for c in cs}
    ovl = lambda a, b: len(gs[a] & gs[b]) / max(1, (len(gs[a]) * len(gs[b])) ** .5)
    co = [c for c in cs if c != 'RAMBAN']; ir = [ovl(c, 'RAMBAN') for c in co]; it2 = [ovl(a, b) for i, a in enumerate(co) for b in co[i + 1:] if FAM[a] != FAM[b]]
    al = {} if s in cfg['ramban_text_wrong'] else AL.get(s, {})
    sec = {'al': al, 'id': s, 'cs': cs, 'text': {c: T[c].t for c in cs}, 'nodes': {c: N[c][0] for c in cs}, 'edges': {c: N[c][1] for c in cs}, 'groups': groups, 'par': P, 'raw': RAW.get(s, {}), 'heat': heat, 'st': st, 'voices': voices, 'ident': IT, 'sf': sfm}
    open(os.path.join(OUT, 'sections', s + '.js'), 'w', encoding='utf8').write('R3.section(' + json.dumps(sec, ensure_ascii=False, separators=(',', ':')) + ');\n')
    # שכבת האשכולות: לכל זוג ערך בסיס נפרד לכל קריטריון
    catg = [0 if 'sf' in g else CAT[g['t']] for g in groups]; NC = len(cfg['categories'])
    ok = [not g.get('x') for g in groups]
    G_ = {c: {n['g'] for n in N[c][0] if ok[n['g']]} for c in cs}
    E_ = {c: {tuple(sorted((N[c][0][e[0]]['g'], N[c][0][e[2]]['g']))) for e in N[c][1] if e[1] not in ('appearsIn', 'mentions')} for c in cs}
    E_ = {c: {e for e in v if e[0] != e[1] and ok[e[0]] and ok[e[1]]} for c, v in E_.items()}
    cnt = lambda S: [sum(catg[g] == k for g in S) for k in range(NC)]
    def ecnt(S):
        o = C.Counter(); 
        for a, b in S: x, y = sorted((catg[a], catg[b])); o[x * NC + y] += 1
        return dict(o)
    RT = {c: set() for c in cs}
    if heat:
        for i, w in enumerate(who):
            for c in w: RT[c].add(i)
    Z = {'c': cs, 'n': {}, 'e': {}, 'w': {}, 's': {}, 'p': {}, 'P': {}}
    for c in cs:
        Z['n'][c] = cnt(G_[c]); Z['e'][c] = ecnt(E_[c]); Z['w'][c] = T[c].n
        sv = [0] * len(cfg['sefirot'])
        for z in sfm.get(c, []): sv[z[2]] += 1
        Z['s'][c] = sv; Z['p'][c] = dict(C.Counter(e[1] for e in N[c][1] if e[1] not in ('appearsIn', 'mentions', 'relatedTo')))
    for i, a in enumerate(cs):
        for b in cs[i + 1:]:
            q = P.get(a + '|' + b, []); u = RT[a] | RT[b]
            Z['P'][a + '|' + b] = [cnt(G_[a] & G_[b]), ecnt(E_[a] & E_[b]), sum(x[5] for x in q if not x[4]), sum(x[5] for x in q), round(len(RT[a] & RT[b]) / len(u), 3) if u and 'RAMBAN' not in (a, b) else None]
    clus['sec'][s] = Z
    for gi, g in enumerate(groups):
        if len(g['c']) >= 2 and ok[gi]: clus['groups'].append([s, gi, g['l'], catg[gi], [ORDER.index(c) for c in g['c']]])
    # שכבת הקורפוס
    nf = len({FAM[c] for c in cs if c != 'RAMBAN'}); meta = SECT[s]
    corpus['sections'].append({'id': s, 'v': meta[0], 'n': meta[1], 'cs': cs, 'nf': nf, 'bad': int(s in cfg['ramban_text_wrong']), 'ng': int(not gs.get('RAMBAN')), 'w': {c: T[c].n for c in cs}, 'lemma': ' '.join(T['RAMBAN'].t.split()[:9]) if 'RAMBAN' in cs else ''})
    for k, v in RAW.get(s, {}).items(): corpus['pairs'].setdefault(k, {})[s] = v[0]
    for gi, g in enumerate(groups):
        if g['n'] >= 3 and not g.get('x'): corpus['core'].append([s, gi, g['l'], g['n'], g['r'], int('RAMBAN' in g.get('ms', {})), g['t'], g.get('sf', ''), [cs.index(c) for c in g['c'] if c != 'RAMBAN']])
    for it in IT:
        corpus['ident'].append([s, it['g'], groups[it['g']]['l'], groups[it['g']]['r'], {c: sorted({x[0] for x in v}) for c, v in it['by'].items()}])
    corpus['voices'][s] = {c: dict(C.Counter(x[2] for x in v)) for c, v in voices.items()}
    corpus['quote'][s] = st; corpus['al'][s] = al; corpus['ov'][s] = [round(sum(ir) / len(ir), 3), round(sum(it2) / len(it2), 3)] if ir and it2 and gs['RAMBAN'] else None
    if heat:
        R = T['RAMBAN']; tot = sum(b - a for a, b, _ in heat); corpus['silent'][s] = round(sum(b - a for a, b, w in heat if not w) / tot, 3)
    for c in cs:
        for n in N[c][0]:
            k = key(n['l']); e = index.setdefault(k, [C.Counter(), C.Counter(), {}]); e[0][n['l']] += 1; e[1][n['t']] += 1; e[2].setdefault(s, []); 
            if ORDER.index(c) not in e[2][s]: e[2][s].append(ORDER.index(c))
ix = [[v[0].most_common(1)[0][0], v[1].most_common(1)[0][0], SEFKEY.get(k, ''), v[2]] for k, v in index.items() if k]
ix.sort(key=lambda x: -sum(len(z) for z in x[3].values()))
corpus['commentators'] = COMM; corpus['relations'] = cfg['relations']; corpus['types'] = cfg['types']; corpus['kab'] = cfg['kabbalistic_types']; corpus['voicesDef'] = [{k: v[k] for k in ('id', 'kind', 'name')} for v in cfg['voices']]; corpus['cats'] = cfg['categories']; corpus['generic'] = cfg['generic']; corpus['sefirot'] = list(cfg['sefirot']); corpus['qa'] = dict(qa, graphs=seen)
open(os.path.join(OUT, 'corpus.js'), 'w', encoding='utf8').write('R3.corpus(' + json.dumps(corpus, ensure_ascii=False, separators=(',', ':')) + ');\n')
open(os.path.join(OUT, 'cluster.js'), 'w', encoding='utf8').write('R3.cluster(' + json.dumps(clus, ensure_ascii=False, separators=(',', ':')) + ');\n')
open(os.path.join(OUT, 'terms.js'), 'w', encoding='utf8').write('R3.terms(' + json.dumps(ix, ensure_ascii=False, separators=(',', ':')) + ');\n')
print(seen, 'גרפים,', len(S), 'סעיפים', dict(qa)); assert seen == 385
