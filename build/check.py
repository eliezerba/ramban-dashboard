#!/usr/bin/env python3
"""בדיקות תקינות: הטקסטים זהים למקור, כל הגרפים נקלטו, וכל מיקום מצביע על מקום קיים."""
import json, glob, os, re
H = os.path.dirname(os.path.abspath(__file__)); D = os.path.join(os.path.dirname(H), 'data'); ROOT = os.path.dirname(os.path.dirname(H))
cfg = json.load(open(os.path.join(H, 'corpus.json'), encoding='utf8')); src = {}
for d in glob.glob(os.path.join(glob.escape(os.path.join(ROOT, 'Data', 'הדר - חבילה 1', 'E2_full_corpus', 'graphs')), 'kg_*')):
    m = re.match(r'kg_(\d+(?:_\d+)?)_(.+)', os.path.basename(d)); f = glob.glob(glob.escape(d) + '/*/*/final_knowledge_graph.json')
    if f: g = json.load(open(f[0], encoding='utf8'))['consolidated_graph']; src[m[1], cfg['rename'].get(m[2], m[2])] = (g['text'], len(g['concepts']), len(g['relation_objects']))
n = bad = pos = lost = 0
for f in glob.glob(os.path.join(D, 'sections', '*.js')):
    d = json.loads(open(f, encoding='utf8').read()[11:-3])
    for c in d['cs']:
        n += 1; t, a, b = src[d['id'], c]; T = d['text'][c]; bad += T != t or len(d['nodes'][c]) != a; lost += b - len(d['edges'][c])
        S = [z for x in d['nodes'][c] for z in x['s']] + [e[4] for e in d['edges'][c] if e[4]] + [v[:2] for v in d['voices'].get(c, [])] + [v[:2] for v in d['sf'].get(c, [])]
        pos += len(S); bad += sum(not (0 <= z[0] < z[1] <= len(T)) for z in S)
    for k, v in d['par'].items():
        a, b = k.split('|'); bad += sum(not (p[1] <= len(d['text'][a]) and p[3] <= len(d['text'][b])) for p in v)
print(n, 'טקסטים וגרפים,', pos, 'מיקומים,', bad, 'שגיאות,', lost, 'קשרים בלי מושג בקצה'); assert n == len(src) == 385 and not bad
