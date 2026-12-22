import json
import unittest
from datetime import datetime, timedelta, timezone
from pathlib import Path
from tempfile import TemporaryDirectory

from backend import brasil as br


class BrasilTests(unittest.TestCase):
    def test_threshold_and_time(self):
        text = '1.400 Cota (cm) Última medição: <b>01/01/2026 22:45</b> Cota de Inundação &gt;= 1.400'
        row, = br.river(text, next(iter(br.RIVERS)))
        self.assertEqual(row['observedAt'], '2026-01-02T01:45:00+00:00')
        self.assertEqual(row['levelCm'], row['floodCm'])
        self.assertIn('atingida', row['value'])

    def test_buoys(self):
        text = '#STN LAT LON YYYY MM DD hh mm WSPD ATMP\nunits\n31003 -8 -30 2026 01 01 03 00 MM 27.9'
        self.assertIn('27.9 °C', next(br.pirata(text))['value'])
        self.assertFalse(list(br.simcosta('[{"Hsig":null},{"Hsig":-2}]')))

    def test_cache_and_expiry(self):
        now = datetime(2026,1,1,tzinfo=timezone.utc)
        row = dict(icaoId='SBGL',temp=32,obsTime=now.timestamp(),name='Galeão',lat=-22,lon=-43)
        def fetch(url):
            return json.dumps([row,row,dict(row,lat=120),dict(row,icaoId='XXXX')]) if url==br.METAR else '[]'
        with TemporaryDirectory() as temp:
            root = Path(temp)
            self.assertEqual(br.collect(root,now,fetch)['METAR']['count'],1)
            stale = br.collect(root,now+timedelta(hours=2),lambda _: '[]')
            self.assertTrue(stale['METAR']['items'][0]['cached'])
            self.assertFalse(br.collect(root,now+timedelta(hours=25),fetch)['METAR']['items'])

