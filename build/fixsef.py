"""תיקון זיהוי הספירות בנתונים. בזיהוי המקורי הושמטו אותיות אהו״י, ולכן "לבנה" נקראה "בינה", "החסיד" נקרא "חסד" ו"צדק" נקרא "צדיק".
הקובץ מסיר את הזיהויים האלה, ומחשב מחדש את מה שנגזר מהם: ident, core, וקטורי הספירות, הקטגוריות והקשתות.
שימוש: python3 build/fixsef.py && python3 build/inq.py   (אפשר להריץ שוב בלי נזק)"""
import glob, json, os, re, stat
from collections import Counter
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'data')
LABEL = set('לבנה הלבנה צדק עץ חכם החסיד הגבירה גבור גדלו חסדיו צדיקי מלך מלכו מלכותו הקשה'.split())
SPAN = {2: r'.*לבנה"?|בונה|ובונה|שבנה|בנה|כשבנה|בנוהו|בניה|בינייהו|תבינהו', 3: r".*חסיד.*", 4: r'הגבירה', 6: r'נצחי|מנצחי|למנצח', 8: r'[ול]*ה?צדק|צדיקי'}
def rd(p):
    s = open(p, encoding='utf8').read(); i = s.index('(') + 1; o, e = json.JSONDecoder().raw_decode(s[i:]); return s[:i], o, s[i + e:]
def wr(p, x):
    os.chmod(p, os.stat(p).st_mode | stat.S_IWUSR)
    open(p, 'w', encoding='utf8').write(x[0] + json.dumps(x[1], ensure_ascii=False, separators=(',', ':')) + x[2])
def main():
    cp, kp, tp = (os.path.join(ROOT, n) for n in ('corpus.js', 'cluster.js', 'terms.js'))
    CF, KF, TF = rd(cp), rd(kp), rd(tp); C, K = CF[1], KF[1]; cat = {t: i for i, c in enumerate(C['cats']) for t in c['types']}
    ident, ng, ns = [], 0, 0
    for s in C['sections']:
        p = os.path.join(ROOT, 'sections', s['id'] + '.js'); pre, rest = open(p, encoding='utf8').read().split('{', 1)
        d, e = json.JSONDecoder().raw_decode('{' + rest); tail = ('{' + rest)[e:]; G = d['groups']; ch = 0
        gone = {i for i, g in enumerate(G) if g['l'] in LABEL}
        for i in gone:
            if G[i].pop('sf', None): ng += 1; ch = 1
        for c, l in (d.get('sf') or {}).items():
            T = d['text'][c]
            def ok(z):
                t = T[z[0]:z[1]]
                if z[2] in SPAN and re.fullmatch(SPAN[z[2]], t): return False
                return not (t in ('גדולה', 'וגדולה') and not re.match(r'\s+ו(פחד|גבורה)', T[z[1]:z[1] + 12]))
            n = [z for z in l if ok(z)]
            if len(n) != len(l): ns += len(l) - len(n); d['sf'][c] = n; ch = 1
        if d.get('ident'):
            new = []
            for x in d['ident']:
                by = {c: [z for z in v if z[1] not in gone] for c, v in x['by'].items()}; by = {c: v for c, v in by.items() if v}
                if by: new.append({'g': x['g'], 'by': by, 'v': len({z[0] for v in by.values() for z in v})})
            if new != d['ident']: d['ident'] = new; ch = 1
            keep = {x['g']: x for x in new}
            for r in C['ident']:
                if r[0] == s['id'] and r[1] in keep: ident.append([r[0], r[1], r[2], r[3], {c: sorted({z[0] for z in v}) for c, v in keep[r[1]]['by'].items()}])
        if ch: wr(p, (pre, d, tail))
        k = K['sec'][s['id']]; ct = lambda g: 0 if G[g].get('sf') else cat.get(G[g]['t'], 6)
        S, E = {}, {}
        for c in d['cs']:
            N = d['nodes'][c]; S[c] = {n['g'] for n in N if not G[n['g']].get('x')}
            E[c] = {tuple(sorted((N[x[0]]['g'], N[x[2]]['g']))) for x in d['edges'][c] if x[1] not in ('appearsIn', 'mentions') and N[x[0]]['g'] != N[x[2]]['g'] and N[x[0]]['g'] in S[c] and N[x[2]]['g'] in S[c]}
        vec = lambda A: [sum(ct(g) == i for g in A) for i in range(7)]
        arc = lambda A: {str(a): n for a, n in Counter(min(ct(x), ct(y)) * 7 + max(ct(x), ct(y)) for x, y in A).items()}
        for c in d['cs']:
            k['n'][c] = vec(S[c]); k['e'][c] = arc(E[c]); v = [0] * 10
            for z in (d.get('sf') or {}).get(c, []): v[z[2]] += 1
            if c in k['s'] or any(v): k['s'][c] = v
        for key, q in k['P'].items():
            a, b = key.split('|'); q[0] = vec(S[a] & S[b]); q[1] = arc(E[a] & E[b])
        for r in C['core']:
            if r[0] == s['id'] and r[1] in gone: r[7] = ''
    print('קבוצות שתוקנו', ng, 'מופעים שהוסרו', ns, 'זיהויים', len(C['ident']), '→', len(ident)); C['ident'] = ident
    for t in TF[1]:
        if t[0] in LABEL: t[2] = ''
    wr(cp, CF); wr(kp, KF); wr(tp, TF)
if __name__ == '__main__': main()
