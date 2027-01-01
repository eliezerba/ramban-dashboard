"""נתוני הזיקה לעיונים: לכל זוג בכל סעיף, כמה מן המושגים המשותפים נמצאים גם ברמב״ן, ואילו רצפי לשון משותפים אינם מן הרמב״ן.
שימוש: python3 build/inq.py   (קורא את data/sections ואת data/corpus.js, כותב את data/inq.js)"""
import glob, json, os, re
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'data')
def rd(p):
    s = open(p, encoding='utf8').read(); return json.JSONDecoder().raw_decode(s[s.index('{'):])[0]
C = rd(os.path.join(ROOT, 'corpus.js')); cat = {t: i for i, c in enumerate(C['cats']) for t in c['types']}
out = {}
for s in C['sections']:
    d = rd(os.path.join(ROOT, 'sections', s['id'] + '.js')); G = d['groups']
    k = lambda g: 0 if G[g].get('sf') else cat.get(G[g]['t'], 6)
    S = {c: {n['g'] for n in d['nodes'][c] if not G[n['g']].get('x')} for c in d['cs']}; R = S.get('RAMBAN', set())
    cs = [c for c in d['cs'] if c != 'RAMBAN']; P = {}
    for i, a in enumerate(cs):
        for b in cs[i + 1:]:
            r = [0] * 7
            for g in S[a] & S[b] & R: r[k(g)] += 1
            p = d['par'].get(a + '|' + b) or d['par'].get(b + '|' + a) or []
            runs = sorted((x[5] for x in p if not x[4]), reverse=True)
            if any(r) or runs: P[a + '|' + b] = [r, runs]
    nr = {}
    for c in cs:
        v = [0] * 7
        for g in S[c] & R: v[k(g)] += 1
        nr[c] = v
    # בלי מה שנמצא רק בתוך מובאות מן הרמב״ן: כמה מושגים מכל סוג נשארים, וכמה מהם ברמב״ן
    nq = {}
    for c in cs:
        q = [(x[0], x[1]) for x in d['par'].get(c + '|RAMBAN', [])] or [(x[2], x[3]) for x in d['par'].get('RAMBAN|' + c, [])]
        T = {n['g'] for n in d['nodes'][c] if not G[n['g']].get('x') and not (n['s'] and all(any(a <= z[0] and z[1] <= b for a, b in q) for z in n['s']))}
        nq[c] = [[sum(k(g) == i for g in A) for i in range(7)] for A in (T, T & R)]
    out[s['id']] = {'r': nr, 'p': P, 'q': nq}
js = 'R3.inq(' + json.dumps(out, ensure_ascii=False, separators=(',', ':')) + ');'
open(os.path.join(ROOT, 'inq.js'), 'w', encoding='utf8').write(js); print(len(js))
