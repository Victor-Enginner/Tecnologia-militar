"""Fontes ambientais. Só URLs fixas e campos públicos normalizados."""
from datetime import datetime, timezone
import math
import httpx
from . import inpe

QUAKES = 'https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/2.5_day.geojson'
PERIOD = {'INPE': 600, 'USGS': 300}

def earthquakes(data):
    if data.get('type') != 'FeatureCollection' or not isinstance(data.get('features'), list):
        raise ValueError('GeoJSON inválido')
    rows = []
    ids = set()
    for f in data['features']:
        p, geo, key = f['properties'], f['geometry'], f['id']
        x, y = geo['coordinates'][:2]
        if (geo['type']!='Point' or not isinstance(key,str) or not key.strip() or key in ids
                or not (-180<=x<=180 and -90<=y<=90) or not math.isfinite(p['mag'])):
            raise ValueError('Evento inválido')
        ids.add(key)
        instant = datetime.fromtimestamp(p['time']/1000, timezone.utc)
        rows.append(('USGS',key,p.get('place') or 'Sismo',str(p['mag']),instant,x,y))
    return rows

def retrieve(source, day):
    url = QUAKES if source=='USGS' else inpe.url(day)
    res = httpx.get(url, timeout=40)
    res.raise_for_status()
    return earthquakes(res.json()) if source=='USGS' else inpe.parse(res.content,day)

