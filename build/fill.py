"""השלמת חילוץ בין קטעים מקבילים. כשאותן מילים כתובות אצל שני חיבורים, ומושג או קשר חולץ רק אצל אחד מהם, הוא נרשם כהשלמה אצל השני.
נתוני המקור אינם משתנים. התוצאה היא שכבה נפרדת, data/fill.js, והממשק מדליק ומכבה אותה.
כללים: (1) רק רצף מילים זהה שכבר נמצא ב־par, ובו מספר מילים שווה בשני הצדדים. (2) המושג כולו בתוך הרצף. (3) לא משלימים במקום שבו כבר חולץ מושג אחר
על אותן מילים; המקרה נרשם ברשימת "זיהוי שונה" ומחכה להכרעת אדם. (4) קשר מושלם רק כששני קצותיו והציטוט שלו בתוך הרצף. (5) אין שרשור: משלימים רק ממה שחולץ במקור.
(6) לא מעתיקים סימון שאינו מתאים ללשון שתחתיו, כמו ראשי תיבות שסומנו על מילה רגילה.
שימוש: python3 build/fill.py"""
import json, os, re
from difflib import SequenceMatcher
from collections import Counter
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'data')
SKIP = ('appearsIn', 'mentions')
def rd(p):
    s = open(p, encoding='utf8').read(); return json.JSONDecoder().raw_decode(s[s.index('{'):])[0]
FIN = str.maketrans('ךםןףץ', 'כמנפצ')
def norm(t): return re.sub(r'[^א-ת ]', '', t.translate(FIN)).strip()
def fits(label, text):
    if re.search(r'[א-ת]["״\'׳][א-ת]?', label) and not re.search(r'["״\'׳]', text): return False
    a, b = norm(label), norm(text); p = a[1:] if re.match('[הובלכמש]', a) and len(a) > 2 else a; return bool(a and b) and (a in b or p in b or SequenceMatcher(None, a, b, autojunk=False).ratio() >= .7)
def words(t, a, b): return [(a + m.start(), a + m.end()) for m in re.finditer(r'\S+', t[a:b])]
def section(d, bad):
    G = d['groups']; add, edge, diff = {}, {}, {}
    have = {c: {n['g'] for n in d['nodes'][c]} for c in d['cs']}
    occ = {c: [(z[0], z[1], n['g']) for n in d['nodes'][c] for z in n['s']] for c in d['cs']}
    pairs = {c: {frozenset((d['nodes'][c][e[0]]['g'], d['nodes'][c][e[2]]['g'])) for e in d['edges'][c] if e[1] not in SKIP} for c in d['cs']}
    runs = []
    for k, P in d['par'].items():
        a, b = k.split('|')
        if bad and 'RAMBAN' in (a, b): continue
        for p in P:
            A, B = words(d['text'][a], p[0], p[1]), words(d['text'][b], p[2], p[3])
            if len(A) == len(B): runs += [(a, b, A, B, p[5]), (b, a, B, A, p[5])]
    runs.sort(key=lambda r: -r[4])
    def project(A, B, ta, tb, z):
        ix = [i for i, w in enumerate(A) if w[0] < z[1] and w[1] > z[0]]
        if not ix or z[0] < A[0][0] or z[1] > A[-1][1]: return None
        i, j = ix[0], ix[-1]; s, e = B[i][0], B[j][1]
        if ta[A[i][0]:A[i][1]] == tb[B[i][0]:B[i][1]]: s += z[0] - A[i][0]
        if ta[A[j][0]:A[j][1]] == tb[B[j][0]:B[j][1]]: e -= A[j][1] - z[1]
        return [s, e] if s < e else [B[i][0], B[j][1]]
    for a, b, A, B, n in runs:
        ta, tb = d['text'][a], d['text'][b]
        for i, x in enumerate(d['nodes'][a]):
            g = x['g']
            if G[g].get('x') or g in have[b]: continue
            for z in x['s']:
                w = project(A, B, ta, tb, z)
                if not w or not fits(G[g]['l'], tb[w[0]:w[1]]) and not fits(x['l'], tb[w[0]:w[1]]): continue
                hit = [o for o in occ[b] if o[0] < w[1] and o[1] > w[0] and not G[o[2]].get('x')]
                if hit:
                    o = min(hit, key=lambda o: abs(o[0] - w[0]) + abs(o[1] - w[1])); diff.setdefault((b, g), [b, g, w, o[2], a, i, (2 if fits(G[g]['l'], G[o[2]]['l']) else 1) if o[0] == w[0] and o[1] == w[1] else 0]); continue
                add.setdefault((b, g), [b, g, [], a, i, n]); 
                if w not in add[b, g][2]: add[b, g][2].append(w)
    for key in add: diff.pop(key, None)
    # מושג שכבר יש לחיבור, ובמקום הזה לא סומן: מוסיפים את ההופעה בלבד. הציון אינו משתנה, והרשת של קטע מסומן נשלמת
    more = {}
    for a, b, A, B, n in runs:
        for i, x in enumerate(d['nodes'][a]):
            g = x['g']
            if G[g].get('x') or g not in have[b]: continue
            for z in x['s']:
                w = project(A, B, d['text'][a], d['text'][b], z)
                if not w or not fits(x['l'], d['text'][b][w[0]:w[1]]) or any(o[0] < w[1] and o[1] > w[0] and o[2] == g for o in occ[b]): continue
                m = more.setdefault((b, g), [b, g, [], a, i])
                if not any(q[0] < w[1] and q[1] > w[0] for q in m[2]): m[2].append(w)
    full = {c: have[c] | {g for (b, g) in add if b == c} for c in d['cs']}
    for a, b, A, B, n in runs:
        ta, tb = d['text'][a], d['text'][b]; lo, hi = A[0][0], A[-1][1]
        for ei, e in enumerate(d['edges'][a]):
            x, y = d['nodes'][a][e[0]], d['nodes'][a][e[2]]; gx, gy = x['g'], y['g']
            if e[1] in SKIP or gx == gy or G[gx].get('x') or G[gy].get('x'): continue
            if gx not in full[b] or gy not in full[b] or frozenset((gx, gy)) in pairs[b]: continue
            if not all(any(lo <= z[0] and z[1] <= hi for z in N['s']) for N in (x, y)): continue
            if not e[4]: continue
            w = project(A, B, ta, tb, e[4])
            if not w: continue
            k = (b, frozenset((gx, gy)))
            if k not in edge: edge[k] = [b, gx, e[1], gy, w, a, ei]
    return list(add.values()), list(edge.values()), list(diff.values()), list(more.values())
def main():
    C = rd(os.path.join(ROOT, 'corpus.js')); out = {}; N = Counter()
    for s in C['sections']:
        d = rd(os.path.join(ROOT, 'sections', s['id'] + '.js')); a, e, f, o = section(d, s.get('bad'))
        N['n'] += len(a); N['e'] += len(e); N['d'] += len(f); N['same'] += sum(x[6] > 0 for x in f); N['samename'] += sum(x[6] == 2 for x in f)
        N['nodes'] += sum(len({n['g'] for n in d['nodes'][c]}) for c in d['cs'])
        N['o'] += sum(len(x[2]) for x in o)
        if a or e or f or o: out[s['id']] = {'n': a, 'e': e, 'd': f, 'o': o}
    js = 'R3.fill(' + json.dumps(out, ensure_ascii=False, separators=(',', ':')) + ');'
    open(os.path.join(ROOT, 'fill.js'), 'w', encoding='utf8').write(js); print(dict(N), len(js))
if __name__ == '__main__': main()
