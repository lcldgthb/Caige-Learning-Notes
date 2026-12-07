"""Validate daily source data and deterministically rebuild all views. Python 3, stdlib only."""
import json, pathlib, datetime, re, sys
ROOT = pathlib.Path(__file__).resolve().parents[1]
STATUSES = {'completed':'已完成练习','discussed':'已讨论','in_progress':'学习中','follow_up':'待巩固','planned':'计划'}
def validate_day(d):
    assert d['schema_version'] == 1 and d['timezone'] == 'Asia/Shanghai'
    datetime.date.fromisoformat(d['date'])
    seen=set()
    for e in d['entries']:
        assert re.fullmatch(r'[a-z0-9-]+',e['id']) and e['id'] not in seen, 'Duplicate/invalid ID'
        seen.add(e['id'])
        assert e['status'] in STATUSES and e['topic'] and e['title'] and e['detail']
        assert e['evidence'] and all(s['source'].startswith(('https://github.com/','codex://threads/')) and s['excerpt'] for s in e['evidence'])
        if 'attempt' in e: assert type(e['attempt']) is int and e['attempt'] > 0 and e['status']=='completed'
    return d
def load():
    meta=json.loads((ROOT/'data/meta.json').read_text(encoding='utf-8'))
    days=[]; ids=set()
    for p in sorted((ROOT/'data/days').glob('*.json')):
        d=validate_day(json.loads(p.read_text(encoding='utf-8')))
        assert p.stem == d['date']
        for e in d['entries']:
            assert e['id'] not in ids, 'Duplicate global ID'
            ids.add(e['id'])
        days.append(d)
    return dict(meta,days=days)
def artifacts(data):
    raw=json.dumps(data,ensure_ascii=False,indent=2)+'\n'
    safe=raw.replace('<','\\u003c').replace('>','\\u003e').replace('&','\\u0026')
    html=(ROOT/'scripts/template.html').read_text(encoding='utf-8').replace('<!-- JOURNAL_DATA -->',safe)
    es=[(d['date'],e) for d in data['days'] for e in d['entries']]
    lines=['# Personal Learning Journal','',f"核实截至：{data['verified_as_of']}（Asia/Shanghai）。覆盖窗口：{data['coverage_start']} 至 {data['coverage_end']}。",'',f"共 {len(es)} 条记录，{sum(e['status']=='completed' for _,e in es)} 条已完成练习。讲解不等于掌握；缺记录不等于未学习。",'','[打开交互档案](index.html) · [结构化快照](data/journal.json)','','## 按日汇总','']
    for d in reversed(data['days']):
        lines += ['### '+d['date'],'']
        for e in d['entries']: lines.append(f"- **{e['topic']}｜{e['title']}**（{STATUSES[e['status']]}）：{e['detail']}")
        lines.append('')
    lines+=['## 数据边界','']+['- '+x for x in data['limitations']]
    return {'data/journal.json':raw,'index.html':html,'SUMMARY.md':'\n'.join(lines)+'\n'}
if __name__=='__main__':
    files=artifacts(load())
    if '--check' in sys.argv:
        for name,content in files.items(): assert (ROOT/name).read_text(encoding='utf-8')==content, 'Stale generated file: '+name
        print('OK: schema, evidence, unique IDs, dates, HTML/JSON/Markdown consistency')
    else:
        for name,content in files.items(): (ROOT/name).write_text(content,encoding='utf-8')
        print('Built index.html, journal.json, SUMMARY.md')
