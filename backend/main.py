import asyncio
import math
import os
import time
from contextlib import asynccontextmanager
from datetime import date, datetime, timezone
from pathlib import Path

import httpx
import psycopg
from fastapi import FastAPI, HTTPException, Query
from fastapi.responses import FileResponse, StreamingResponse
from starlette.middleware.trustedhost import TrustedHostMiddleware
from . import inpe

ROOT = Path(__file__).resolve().parents[1]
START = time.monotonic()

def db():
    conn=psycopg.connect(os.environ['DATABASE_URL'], connect_timeout=5, options='-c timezone=UTC')
    conn.execute("SET TIME ZONE 'UTC'")
    return conn

@asynccontextmanager
async def lifespan(app):
    with db() as conn:
        conn.execute(Path(__file__).with_name('schema.sql').read_text(encoding='utf8'))
    yield

app=FastAPI(title='Midgard Brasil', version='0.5.0', lifespan=lifespan)
app.add_middleware(TrustedHostMiddleware, allowed_hosts=['127.0.0.1','localhost','testserver'])

@app.get('/api/health')
def health():
    with db() as conn:
        return {'postgis':conn.execute('SELECT postgis_version()').fetchone()[0]}

def persist(rows):
    with db() as conn, conn.cursor() as c:
        c.executemany('''INSERT INTO observations
            (source,external_id,place,reading,observed_at,location)
            VALUES (%s,%s,%s,%s,%s,ST_SetSRID(ST_MakePoint(%s,%s),4326))
            ON CONFLICT (source,external_id) DO NOTHING''',rows)
        return c.rowcount

@app.post('/api/inpe/{day}')
def ingest(day:date):
    if day>datetime.now(timezone.utc).date():
        raise HTTPException(422,'Escolha uma data passada ou atual em UTC.')
    try:
        res=httpx.get(inpe.url(day),timeout=35)
        res.raise_for_status()
        rows=inpe.parse(res.content,day)
    except (httpx.HTTPError,ValueError,TypeError,KeyError,AttributeError) as exc:
        raise HTTPException(502,'Arquivo INPE indisponível ou inválido. Histórico preservado.') from exc
    return {'total':len(rows),'inserted':persist(rows),'source':inpe.url(day)}

@app.get('/api/days')
def days():
    with db() as conn:
        return [{'day':d,'count':n} for d,n in conn.execute(
            'SELECT observed_at::date,count(*) FROM observations GROUP BY 1 ORDER BY 1 DESC')]

@app.get('/api/history')
def history(day:date, x:float=Query(ge=-180,le=180), y:float=Query(ge=-90,le=90),
            km:int=Query(250,ge=1,le=6000), limit:int=Query(150,ge=1,le=500)):
    sql="""SELECT source, external_id, place, reading, observed_at, received_at,
            ST_X(location),ST_Y(location),count(*) OVER()
          FROM observations WHERE observed_at >= %s::date AND observed_at < %s::date+1
          AND ST_DWithin(location::geography,ST_SetSRID(ST_MakePoint(%s,%s),4326)::geography,%s)
          ORDER BY observed_at DESC,external_id LIMIT %s"""
    with db() as conn:
        rows=conn.execute(sql,(day,day,x,y,km*1000,limit)).fetchall()
    return {'total':rows[0][-1] if rows else 0,'items':[
        dict(source=r[0],id=r[0]+':'+r[1],name=r[2],value=r[3],observedAt=r[4].astimezone(timezone.utc),
             receivedAt=r[5].astimezone(timezone.utc),x=r[6],y=r[7],type=5) for r in rows]}

@app.get('/events')
async def stream():
    async def send():
        while True:
            n=int((time.monotonic()-START)/2)
            level=round(2.5+1.8*math.sin(n*math.pi/24)**2,2)
            yield f'data: {{"seq":{n},"meters":{level}}}\n\n'
            await asyncio.sleep(2)
    return StreamingResponse(send(),media_type='text/event-stream',headers={'Cache-Control':'no-cache'})

PUBLIC={'index.html','offline.html','lab.html','map.css','atlas.js','app.js','core.js',
        'map.js','earth.js','events.js','sources/usgs.js','sources/examples.js',
        'domain/catalog.js','sources/cities.js','labels.js','brazil.js','compare.js'}

@app.get('/{path:path}',include_in_schema=False)
def static(path:str):
    path=path or 'index.html'
    if path not in PUBLIC:
        raise HTTPException(404)
    return FileResponse(ROOT/path)
