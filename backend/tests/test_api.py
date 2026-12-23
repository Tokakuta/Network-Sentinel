from concurrent.futures import ThreadPoolExecutor
from fastapi.testclient import TestClient
from app.main import create_app

def client(path): return TestClient(create_app(path,serve_frontend=False))

def test_seed_and_filter(tmp_path):
    c=client(tmp_path/'demo.sqlite3'); assert c.get('/api/health').json()=={'status':'ok','mode':'demo'}
    assert c.get('/api/summary').json()=={'total':12,'online':8,'offline':2,'unknown':2,'last_updated':'16:00','mode':'demo'}
    assert len(c.get('/api/devices',params={'search':'server','status':'offline'}).json())==2
    assert c.get('/api/devices',params={'status':'nonsense'}).status_code==422
    assert c.get('/api/devices/missing').status_code==404
    assert c.get('/api/devices/missing/observations').status_code==404
    assert c.get('/api/demo/state').headers['cache-control']=='no-store'

def test_persistence_validation_reset(tmp_path):
    p=tmp_path/'demo.sqlite3'; c=client(p)
    assert c.patch('/api/devices/demo-3',json={'name':'Lab server','notes':'Fixture note'}).status_code==200
    assert c.patch('/api/devices/demo-3',json={'status':'online'}).status_code==422
    assert c.patch('/api/devices/demo-3',json={'name':None}).status_code==422
    assert c.patch('/api/devices/demo-3',json={'notes':'x'*501}).status_code==422
    assert c.patch('/api/devices/missing',json={'notes':'x'}).status_code==404
    assert client(p).get('/api/devices/demo-3').json()['notes']=='Fixture note'
    s=c.post('/api/demo/advance').json(); assert s['tick']==1 and s['history'][-1]['online']==9
    assert s['events'][0]['device']=='Lab server' and s['events'][0]['from']=='offline' and s['events'][0]['to']=='online'
    assert c.get('/api/devices/demo-3').json()['status']=='online'
    assert len(c.get('/api/devices/demo-3/observations').json())==2
    assert client(p).get('/api/demo/state').json()==s
    assert c.post('/api/demo/reset').json()['tick']==0
    assert c.get('/api/devices/demo-3').json()['notes']==''

def test_rolling_history_and_concurrent_mutations(tmp_path):
    c=client(tmp_path/'demo.sqlite3')
    with ThreadPoolExecutor(max_workers=4) as pool:
        responses=list(pool.map(lambda _: c.post('/api/demo/advance'),range(40)))
    assert all(r.status_code==200 for r in responses)
    s=c.get('/api/demo/state').json(); assert s['tick']==40 and len(s['history'])==9 and len(s['events'])==30
    assert s['history'][-1]['online']==sum(d['status']=='online' for d in s['devices'])
    assert len({e['id'] for e in s['events']})==30

def test_origin_and_host_restrictions(tmp_path):
    c=client(tmp_path/'demo.sqlite3')
    assert c.post('/api/demo/advance',headers={'Origin':'https://example.com'}).status_code==403
    assert c.get('/api/demo/state',headers={'Host':'untrusted.example'}).status_code==400
    assert c.post('/api/demo/advance',headers={'Origin':'http://127.0.0.1:8000'}).status_code==200
