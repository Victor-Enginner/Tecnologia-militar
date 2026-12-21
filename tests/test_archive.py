from datetime import datetime, timezone
from pathlib import Path
from tempfile import TemporaryDirectory
import json
import unittest
from unittest.mock import patch
from backend import archive, feeds


class ArchiveTests(unittest.TestCase):
    @patch('backend.archive.retrieve')
    def test_repeat_and_partial_failure(self, fetch):
        now=datetime(2026,12,21,1,tzinfo=timezone.utc)
        def fixture(source,day):
            return [(source,'abc','Teste','3',now.replace(day=day.day),-51,-30)]
        fetch.side_effect=fixture
        with TemporaryDirectory() as tmp:
            root=Path(tmp)
            self.assertFalse(archive.snapshot(root,now))
            self.assertFalse(archive.snapshot(root,now))
            today=root/'inpe/2026-12-21.jsonl'
            self.assertTrue((root/'inpe/2026-12-20.jsonl').exists())
            self.assertEqual(len(today.read_text().splitlines()),1)
            fetch.side_effect=TimeoutError()
            self.assertIn('INPE',archive.snapshot(root,now))
            self.assertEqual(json.loads(today.read_text())['id'],'abc')
            state=json.loads((root/'status.json').read_text())['INPE']
            self.assertEqual(state['success'],now.isoformat())
            self.assertEqual(state['error'],'TimeoutError')
            files=json.loads((root/'status.json').read_text())['files']
            self.assertEqual(files['INPE'],{'2026-12-20':1,'2026-12-21':1})

    def test_quake_validation(self):
        item={'id':'abc','properties':{'time':1000,'mag':3.2},
              'geometry':{'type':'Point','coordinates':[-40,-10]}}
        data={'type':'FeatureCollection','features':[item]}
        self.assertEqual(feeds.earthquakes(data)[0][4].timestamp(),1)
        data['features'].append(item)
        with self.assertRaises(ValueError):
            feeds.earthquakes(data)

