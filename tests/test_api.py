import os
import unittest
from unittest.mock import patch
from datetime import date
from fastapi.testclient import TestClient
from backend import inpe, main

DAY='2024-05-06'
HEADER='id,lat,lon,data_hora_gmt,satelite,municipio,estado\n'
CSV=(HEADER+'c4159407-a6fd-4efc-8a22-bd386b5369b9,-30,-51,2024-05-06 00:01:00,TEST,TEST,RS\n').encode()

class SourceTests(unittest.TestCase):
    def test_invalid(self):
        for raw in [b'bad', CSV.replace(b'-30,',b'-99,'),CSV.replace(b'2024-',b'2020-')]:
            with self.assertRaises(ValueError):
                inpe.parse(raw,date.fromisoformat(DAY))

@unittest.skipUnless(os.getenv('TEST_DATABASE_URL','').endswith('/midgard_test'),'Use um banco midgard_test isolado')
class DatabaseTests(unittest.TestCase):
    def setUp(self):
        env=patch.dict(os.environ,DATABASE_URL=os.environ['TEST_DATABASE_URL'])
        env.start()
        self.addCleanup(env.stop)
        self.client=self.enterContext(TestClient(main.app))
        with main.db() as conn:
            conn.execute('TRUNCATE observations')

    def history(self,x=-51):
        return self.client.get('/api/history',params={'x':x,'y':-30,'day':DAY,'km':5}).json()

    def test_spatial_history(self):
        self.assertIn('postgis',self.client.get('/api/health').json())
        rows=inpe.parse(CSV,date.fromisoformat(DAY))
        self.assertEqual(main.persist(rows),1)
        self.assertEqual(main.persist(rows),0)
        self.assertEqual(self.history()['total'],1)
        self.assertEqual(self.history(-52)['total'],0)
        self.assertEqual(self.client.get('/api/days').json(),[{'day':DAY,'count':1}])
        self.assertEqual(self.history()['items'][0]['observedAt'].replace('Z','+00:00'),DAY+'T00:01:00+00:00')

    @patch('backend.main.httpx.get')
    def test_failure_preserves_history(self,get):
        get.return_value.content=CSV
        path='/api/inpe/'+DAY
        self.assertEqual(self.client.post(path).json()['inserted'],1)
        get.return_value.content=b'not csv'
        self.assertEqual(self.client.post(path).status_code,502)
        self.assertEqual(self.history()['total'],1)

    def test_endpoints(self):
        self.assertEqual(self.client.get('/api/history?x=999&y=0&day='+DAY).status_code,422)
        self.assertEqual(self.client.get('/backend/main.py').status_code,404)
        self.assertEqual(self.client.get('/').status_code,200)
        self.assertEqual(self.client.post('/api/inpe/2999-01-01').status_code,422)
