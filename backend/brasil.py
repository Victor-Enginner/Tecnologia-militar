"""Observações brasileiras independentes, sem chaves ou previsões."""
import json
import math
import re
import sys
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timedelta, timezone
from pathlib import Path

import httpx

UTC = timezone.utc
BRT = timezone(timedelta(hours=-3))
AIRPORTS = ('SBRB SBMO SBMQ SBEG SBSV SBFZ SBBR SBVT SBGO SBSL SBCY SBCG SBCF '
            'SBBE SBJP SBCT SBRF SBTE SBGL SBSG SBPA SBPV SBBV SBFL SBGR SBAR SBPJ').split()
METAR = 'https://aviationweather.gov/api/data/metar?ids=' + ','.join(AIRPORTS) + '&format=json'
NDBC = 'https://www.ndbc.noaa.gov/data/latest_obs/latest_obs.txt'
SIM = 'https://simcosta.furg.br/api/intrans_data?boiaID=12&type=json'
SACE = 'https://sace.sgb.gov.br/niveis/relatorio.php?apenas_grafico=sim&bacia='
# Coordenadas e identificadores dos marcadores do mapa público do SACE.
RIVERS = {
    'acre&pm=2&s=73&sr=76': ('Rio Branco · Acre', -67.80083, -9.975),
    'acre&pm=30&s=56&sr=77': ('Xapuri · Acre', -68.50638, -10.64972),
    'amazonas&pm=8&s=33&sr=106': ('Manaus · Negro', -60.02694, -3.13667),
    'taquari&pm=2&s=3&sr=4': ('Encantado · Taquari', -51.86139, -29.24361),
    'taquari&pm=1&s=1&sr=2': ('Estrela · Taquari', -51.965, -29.47166),
}


def observation(source, key, name, x, y, stamp, value, **extra):
    if not (-75 <= x <= -28 and -35 <= y <= 6):
        raise ValueError('Coordenadas inválidas')
    return dict(id=source+':'+key, source=source, name=name, x=x, y=y,
                observedAt=stamp.astimezone(UTC).isoformat(), value=value, **extra)


def metar(text):
    for row in json.loads(text):
        try:
            code, temp = row['icaoId'], row['temp']
            if code not in AIRPORTS or not -40 <= temp <= 60:
                continue
            yield observation('METAR', code, row['name'].split(',')[0]+' · '+code,
                              row['lon'], row['lat'], datetime.fromtimestamp(row['obsTime'], UTC),
                              f'{temp:g} °C · ar')
        except (ValueError, KeyError, TypeError, OverflowError, AttributeError):
            continue


def river(text, key):
    name, x, y = RIVERS[key]
    def cm(pattern):
        return int(re.search(pattern, text).group(1).replace('.', ''))
    level = cm(r'(-?[\d.]+)\s+Cota \(cm\)')
    threshold = cm(r'Cota de Inundação\s+&gt;=\s*([\d.]+)')
    if not -2000 <= level <= 6000 or not 0 < threshold <= 6000:
        raise ValueError('Cota inválida')
    raw = re.search(r'Última medição:\s*<b>([\d/: ]+)</b>', text).group(1)
    stamp = datetime.strptime(raw, '%d/%m/%Y %H:%M').replace(tzinfo=BRT)
    label = 'Cota atingida' if level >= threshold else 'Abaixo da cota'
    yield observation('SGB', key, name, x, y, stamp,
                      f'{level} cm · inundação {threshold} cm · {label}',
                      levelCm=level, floodCm=threshold, url=SACE+key)


def simcosta(text):
    for row in json.loads(text):
        h = row.get('Hsig')
        if isinstance(h, (int, float)) and 0 <= h <= 35:
            yield observation('SiMCosta', '12', 'RJ-4 · Rio de Janeiro', -43.1502167, -22.97155,
                              datetime.fromisoformat(row['timestamp'].replace('Z','+00:00')),
                              f'Onda significativa · {h:.2f} m')


def pirata(text):
    lines = text.splitlines()
    header = lines[0].split()
    for line in lines[2:]:
        parts = line.split()
        if not parts or parts[0] != '31003':
            continue
        data = dict(zip(header, parts))
        stamp = datetime(*map(int, parts[3:8]), tzinfo=UTC)
        for field, label, unit in [('WSPD', 'Vento', 'm/s'), ('ATMP', 'Ar', '°C')]:
            if data[field] == 'MM':
                continue
            value = float(data[field])
            if math.isfinite(value) and (0 <= value <= 100 if field=='WSPD' else -30 <= value <= 55):
                yield observation('PIRATA', '31003', 'Paraíba · Atlântico · 31003',
                                  float(data['LON']), float(data['LAT']), stamp,
                                  f'{label} · {value:g} {unit}')
                break


def collect(root, now, fetch=None):
    end = int(now.timestamp())
    wave = f'{SIM}&time1={end-86400}&time2={end}&params=Hsig,Avg_Wv_Dir_N'
    tasks = [('METAR', METAR, metar), ('PIRATA', NDBC, pirata), ('SiMCosta', wave, simcosta)]
    tasks.extend(('SGB', SACE+k, lambda text, key=k: river(text,key)) for k in RIVERS)
    file = root/'brasil.json'
    previous = json.loads(file.read_text(encoding='utf8')) if file.exists() else {}
    result = {}
    def run(task):
        source, url, parse = task
        try:
            if fetch:
                text = fetch(url)
            else:
                with httpx.Client(transport=httpx.HTTPTransport(retries=1), timeout=25,
                                  follow_redirects=True) as client:
                    res = client.get(url, headers={'User-Agent':'MidgardBrasil/0.8 (https://github.com/Victor-Enginner/Tecnologia-militar)'})
                res.raise_for_status()
                text = res.content.decode('utf8', errors='replace')
            rows = list(parse(text))
        except Exception as exc:
            print(source, type(exc).__name__, str(exc)[:140])
            rows = []
        return source, rows

    with ThreadPoolExecutor(max_workers=3) as pool:
        for source, rows in pool.map(run, tasks):
            records = result.setdefault(source, {})
            for item in rows:
                age = now-datetime.fromisoformat(item['observedAt'])
                if not -timedelta(minutes=5) <= age <= timedelta(hours=24):
                    continue
                key = item['id']
                if item['observedAt'] > records.get(key, {}).get('observedAt',''):
                    records[key] = item
    output = {}
    for source, expected in [('METAR',len(AIRPORTS)),('SGB',len(RIVERS)),('SiMCosta',1),('PIRATA',1)]:
        items = result[source]
        for item in items.values():
            item['receivedAt'] = now.isoformat()
        count = len(items)
        for old in previous.get(source,{}).get('items',[]):
            if now-datetime.fromisoformat(old['observedAt']) > timedelta(hours=24):
                continue
            key = old['id']
            if key not in items or old['observedAt'] > items[key]['observedAt']:
                items[key] = dict(old, cached=True)
        output[source] = dict(attempt=now.isoformat(), count=count, expected=expected,
                              items=list(items.values()))
        print(source, count, '/', expected)
    file.write_text(json.dumps(output, ensure_ascii=False, allow_nan=False)+'\n',encoding='utf8')
    return output


if __name__ == '__main__':
    state = collect(Path(sys.argv[1]), datetime.now(UTC))
    for source, group in state.items():
        if group['count'] < group['expected']:
            print(f"::warning::{source} retornou {group['count']} de {group['expected']} medições")
    sys.exit(0 if state['METAR']['count'] and state['SGB']['count'] and
             (state['SiMCosta']['count'] or state['PIRATA']['count']) else 1)

