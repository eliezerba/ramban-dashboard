#!/usr/bin/env python3
"""ממיר את הסיפורים, ארבעת המחקרים והדוחות של 11.2 לקובצי עיונים ודוחות. הנוסח אינו נערך."""
import json, os
HERE = os.path.dirname(os.path.abspath(__file__)); D = os.path.join(os.path.dirname(HERE), 'depth'); OUT = os.path.join(os.path.dirname(HERE), 'data')
def load(p):
    t = open(os.path.join(D, p), encoding='utf8').read(); return json.JSONDecoder().raw_decode(t[t.find('{'):])[0]
r = load('data/research-stories.js'); a = load('research/data.js'); b = load('research/deep-data.js'); q = load('data/quant-reports.js')
o = {'stories': [{k: s[k] for k in ('number', 'title', 'thesis', 'openingSection', 'openingA', 'openingB', 'evidence', 'html', 'sourceVersion')} for s in r['stories']], 'aux': r['aux'],
     'claims': a['final_claims'], 'ev': [{k: e.get(k) for k in ('evidence_id', 'question_id', 'section', 'entity', 'start', 'end', 'quote', 'claim')} for e in a['evidence'] + b['evidence']], 'cases': a['case_reviews']}
W = lambda n, v: open(os.path.join(OUT, n + '.js'), 'w', encoding='utf8').write('R3.' + n + '(' + json.dumps(v, ensure_ascii=False, separators=(',', ':')) + ');\n')
W('studies', o); W('reports', [{'id': k, 'title': v['title'], 'group': v['group'], 'md': v['content']} for k, v in q['reports'].items()])
