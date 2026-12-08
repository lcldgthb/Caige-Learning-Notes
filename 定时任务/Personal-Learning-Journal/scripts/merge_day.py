"""Merge an incremental daily JSON without losing existing entries; conflicting facts require review."""
import copy,json,pathlib,sys
from build import validate_day
def merge(old,new):
    validate_day(old); validate_day(new)
    assert old['date']==new['date'], 'Date mismatch'
    out=copy.deepcopy(old); entries={x['id']:x for x in out['entries']}
    for e in new['entries']:
        if e['id'] in entries:
            if entries[e['id']]!=e: raise ValueError('Conflicting existing ID: '+e['id']+'; retain both evidence sets for manual reconciliation')
        else: out['entries'].append(copy.deepcopy(e)); entries[e['id']]=e
    out['entries'].sort(key=lambda x:x['id'])
    return validate_day(out)
if __name__=='__main__':
    p=pathlib.Path(sys.argv[1]); incoming=json.loads(pathlib.Path(sys.argv[2]).read_text(encoding='utf-8'))
    old=json.loads(p.read_text(encoding='utf-8')) if p.exists() else dict(incoming,entries=[])
    result=merge(old,incoming); tmp=p.with_suffix('.tmp'); tmp.write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n',encoding='utf-8'); tmp.replace(p)
