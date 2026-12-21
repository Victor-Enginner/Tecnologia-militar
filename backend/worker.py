"""Coletor independente do servidor HTTP. Intervalos em segundos."""
import argparse
import logging
import time
from datetime import datetime, timezone, timedelta
from pathlib import Path
from tempfile import gettempdir

from .feeds import PERIOD, retrieve
from .main import db, persist, init_schema

def collect(source, day, key=None):
    key=key or source
    with db() as lock:
        if not lock.execute('SELECT pg_try_advisory_xact_lock(hashtext(%s))',(key,)).fetchone()[0]:
            return
        try:
            rows=retrieve(source,day)
            with lock.transaction():
                persist(rows,lock)
                lock.execute("""INSERT INTO feed_state(name,attempt,success,amount,problem)
                    VALUES (%s,clock_timestamp(),clock_timestamp(),%s,NULL)
                    ON CONFLICT(name) DO UPDATE SET attempt=excluded.attempt,
                    success=excluded.success,amount=excluded.amount,problem=NULL""",(key,len(rows)))
            logging.info('%s %s registros',key,len(rows))
            return True
        except Exception as exc:
            problem=type(exc).__name__
            lock.execute("""INSERT INTO feed_state(name,attempt,problem) VALUES(%s,clock_timestamp(),%s)
                         ON CONFLICT(name) DO UPDATE SET attempt=excluded.attempt,problem=excluded.problem""",
                         (key,problem))
            logging.warning('%s falhou: %s',key,problem)
            return False

def run(once=False):
    init_schema()
    due={k:0 for k in PERIOD}
    yesterday_checked=None
    last_day=None
    while True:
        day=datetime.now(timezone.utc).date()
        if day!=last_day:
            due['INPE']=0
            last_day=day
        ok=True
        for source,interval in PERIOD.items():
            if time.monotonic()<due[source]:
                continue
            success=collect(source,day)
            ok=ok and success is not False
            due[source]=time.monotonic()+(interval if success else 60)
        if yesterday_checked!=day:
            if collect('INPE',day-timedelta(days=1),'INPE_PREV'):
                yesterday_checked=day
            elif not once:
                time.sleep(45)
        if once:
            return ok
        (Path(gettempdir())/'midgard-heartbeat').touch()
        time.sleep(10)

if __name__=='__main__':
    parser=argparse.ArgumentParser()
    parser.add_argument('--once',action='store_true')
    logging.basicConfig(level=logging.INFO,format='%(asctime)s %(message)s')
    logging.getLogger('httpx').setLevel(logging.WARNING)
    raise SystemExit(0 if run(parser.parse_args().once) else 1)

