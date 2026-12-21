"""Cria arquivos diários somente com os campos ambientais permitidos."""
from datetime import datetime, timedelta, timezone
from pathlib import Path
import json
import sys

from .feeds import QUAKES, retrieve
from .inpe import url

def save(root, source, day, rows, collected):
    folder=root/source.lower()
    folder.mkdir(parents=True,exist_ok=True)
    target=folder/f'{day}.jsonl'
    data={}
    if target.exists():
        for line in target.read_text(encoding='utf8').splitlines():
            item=json.loads(line)
            data[item['id']]=item
    for src,key,place,reading,observed,x,y in rows:
        if src!=source or observed.date()!=day:
            raise ValueError('Lote incompatível')
        data[key]={'id': key,'source':src,'place':place,'reading':reading,
                   'utc':observed.isoformat(),'lon':x,'lat':y}
    with target.open('w',encoding='utf8') as out:
        for key in sorted(data):
            print(json.dumps(data[key],ensure_ascii=False,separators=(',',':')),file=out)
    return len(data)

def snapshot(root,now):
    root.mkdir(parents=True,exist_ok=True)
    meta=root/'status.json'
    states=json.loads(meta.read_text(encoding='utf8')) if meta.exists() else {}
    if 'files' not in states:
        states['files']={}
        for code in ('INPE','USGS'):
            states['files'][code]={p.stem:len(p.read_bytes().splitlines())
                                   for p in (root/code.lower()).glob('*.jsonl')}
    today=now.date()
    failed=[]
    for name,source,day in [('INPE','INPE',today),('USGS','USGS',today),
                            ('INPE_PREV','INPE',today-timedelta(days=1))]:
        state=states.setdefault(name,{})
        if name=='INPE_PREV' and state.get('day')==str(day) and state.get('success') and not state.get('error'):
            continue
        state.update(attempt=now.isoformat())
        try:
            rows=retrieve(source,day)
            groups={}
            for row in rows:
                groups.setdefault(row[4].date(),[]).append(row)
            for d,group in groups.items():
                states['files'][source][str(d)]=save(root,source,d,group,now)
            states['files'][source].setdefault(str(day),0)
            state.update(success=now.isoformat(),day=str(day),count=len(rows),error=None,
                         latest=max((r[4].isoformat() for r in rows),default=None),
                         url=QUAKES if source=='USGS' else url(day))
            print(name,len(rows))
        except Exception as exc:
            state['error']=type(exc).__name__
            print(name,state['error'])
            failed.append(name)
    meta.write_text(json.dumps(states,ensure_ascii=False,indent=2)+'\n',encoding='utf8')
    return failed

if __name__=='__main__':
    failures=snapshot(Path(sys.argv[1]),datetime.now(timezone.utc))
    sys.exit(1 if failures else 0)
