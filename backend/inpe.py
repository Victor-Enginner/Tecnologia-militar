import csv
import io
from datetime import datetime, timezone
from uuid import UUID

BASE = 'https://dataserver-coids.inpe.br/queimadas/queimadas/focos/csv/diario/Brasil/'

def url(day):
    return BASE + f'focos_diario_br_{day:%Y%m%d}.csv'

def parse(body, day):
    rows = csv.DictReader(io.StringIO(body.decode('utf-8-sig')))
    fields = {'id','lat','lon','satelite','municipio','estado','data_hora_gmt'}
    if not fields.issubset(rows.fieldnames or []):
        raise ValueError('Formato desconhecido')
    items = []
    for row in rows:
        x, y = float(row['lon']), float(row['lat'])
        when = datetime.strptime(row['data_hora_gmt'], '%Y-%m-%d %H:%M:%S').replace(tzinfo=timezone.utc)
        if not (-180 <= x <= 180 and -90 <= y <= 90) or when.date() != day:
            raise ValueError('Coordenada ou dia inválido')
        place = row['municipio'] + ' · ' + row['estado']
        items.append(('INPE', str(UUID(row['id'])), place, 'Foco de calor · '+row['satelite'], when, x, y))
    return items
