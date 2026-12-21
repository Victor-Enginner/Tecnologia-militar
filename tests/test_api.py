import os
import unittest
from unittest.mock import patch
from datetime import date
from fastapi.testclient import TestClient
from backend import inpe, main, worker
import uuid
import psycopg
from psycopg import sql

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
        schema='test_'+uuid.uuid4().hex
        connect=main.db
        with connect() as conn:
            conn.execute(sql.SQL('CREATE SCHEMA {}').format(sql.Identifier(schema)))
        def cleanup():
            with connect() as conn:
                conn.execute(sql.SQL('DROP SCHEMA {} CASCADE').format(sql.Identifier(schema)))
        self.addCleanup(cleanup)
        def isolated():
            conn=connect()
            conn.execute(sql.SQL('SET search_path TO {}, public').format(sql.Identifier(schema)))
            return conn
        self.enterContext(patch.object(main,'db',isolated))
        self.enterContext(patch.object(worker,'db',isolated))
        # Public may already contain production tables. Force creation in this schema.
        with isolated() as conn:
            schema_sql=main.ROOT.joinpath('backend/schema.sql').read_text()
            conn.execute(schema_sql.replace('CREATE TABLE IF NOT EXISTS','CREATE TABLE'))
        self.client=self.enterContext(TestClient(main.app))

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

    @patch('backend.worker.retrieve')
    def test_worker_recovers(self,get):
        day=date.fromisoformat(DAY)
        get.return_value=inpe.parse(CSV,day)
        self.assertTrue(worker.collect('INPE',day))
        first=self.client.get('/api/collector').json()['sources']['INPE']
        get.side_effect=TimeoutError()
        self.assertFalse(worker.collect('INPE',day))
        failed=self.client.get('/api/collector').json()['sources']['INPE']
        self.assertEqual(failed['success'],first['success'])
        self.assertEqual(failed['problem'],'TimeoutError')
        get.side_effect=None
        self.assertTrue(worker.collect('INPE',day))
        self.assertEqual(self.history()['total'],1)

    @patch('backend.worker.retrieve')
    def test_quakes_are_separate(self,get):
        now=main.datetime.now(main.timezone.utc)
        get.return_value=[('USGS','abc','Teste','3.5',now,-51,-30)]
        worker.collect('USGS',now.date())
        self.assertEqual(self.client.get('/api/quakes').json()['features'][0]['id'],'abc')
        self.assertEqual(self.client.get('/api/days').json(),[])
