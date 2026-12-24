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
    s=c.post('/api/demo/advance?scenario=recover').json(); assert s['tick']==1 and s['history'][-1]['online']==9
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
    s=c.get('/api/demo/state').json(); assert s['tick']==40 and len(s['history'])==9 and len(s['events'])==1
    assert s['history'][-1]['online']==sum(d['status']=='online' for d in s['devices'])
    assert len({e['id'] for e in s['events']})==1

def test_origin_and_host_restrictions(tmp_path):
    c=client(tmp_path/'demo.sqlite3')
    assert c.post('/api/demo/advance',headers={'Origin':'https://example.com'}).status_code==403
    assert c.get('/api/demo/state',headers={'Host':'untrusted.example'}).status_code==400
    assert c.post('/api/demo/advance',headers={'Origin':'http://127.0.0.1:8000'}).status_code==200

def test_alerts_rules_latency_discovery_acknowledge(tmp_path):
    p=tmp_path/'demo.sqlite3'; c=client(p)
    assert len(c.get('/api/alerts/rules').json())==3
    assert c.patch('/api/alerts/rules/latency',json={'thresholdMs':50}).status_code==200
    assert c.patch('/api/alerts/rules/latency',json={'thresholdMs':2}).status_code==422
    assert c.patch('/api/alerts/rules/offline',json={'thresholdMs':50}).status_code==422
    s=c.post('/api/demo/advance?scenario=latency').json();a=s['alerts'][0];assert a['kind']=='latency' and a['valueMs']==75
    assert c.post(f"/api/alerts/{a['id']}/acknowledge").json()['alerts'][0]['acknowledged']
    assert c.post('/api/alerts/999/acknowledge').status_code==404
    c.patch('/api/alerts/rules/discovery',json={'enabled':False});s=c.post('/api/demo/advance?scenario=discovery').json();assert len(s['devices'])==13 and len(s['alerts'])==1
    c.patch('/api/alerts/rules/discovery',json={'enabled':True});s=c.post('/api/demo/advance?scenario=discovery').json();assert s['alerts'][0]['kind']=='discovery' and len(s['devices'])==14
    assert client(p).get('/api/demo/state').json()==s
    s=c.post('/api/demo/reset').json();assert not s['alerts'] and len(s['devices'])==12

def test_alert_database_migrates_existing_demo(tmp_path):
    import sqlite3
    p=tmp_path/'old.sqlite3'; c=client(p);c.patch('/api/devices/demo-1',json={'notes':'keep me'})
    with sqlite3.connect(p) as db:
        db.execute('DROP TABLE alerts');db.execute('DROP TABLE alert_rules');db.execute('ALTER TABLE devices DROP COLUMN latency_ms')
    state=client(p).get('/api/demo/state').json();assert state['devices'][0]['notes']=='keep me' and state['devices'][0]['latencyMs']==12 and len(state['rules'])==3

def test_offline_rule_respects_disable(tmp_path):
    c=client(tmp_path/'a.sqlite3');c.post('/api/demo/advance');s=c.post('/api/demo/advance?scenario=switch-outage').json();assert s['alerts'][0]['kind']=='offline'
    c.post('/api/demo/reset');c.post('/api/demo/advance');c.patch('/api/alerts/rules/offline',json={'enabled':False});assert not c.post('/api/demo/advance?scenario=switch-outage').json()['alerts']

def test_manual_inventory_is_authorized_validated_separate_and_persistent(tmp_path):
    p=tmp_path/'demo.sqlite3';c=client(p);record={'name':'Example router','category':'Infrastructure','address':'192.0.2.1','notes':'Fixture only'}
    assert c.post('/api/inventory/import',json={'authorized':False,'records':[record]}).status_code==422
    assert c.post('/api/inventory/import',json={'authorized':True,'records':[{**record,'address':'8.8.8.8'}]}).status_code==422
    assert c.post('/api/inventory/import',json={'authorized':True,'records':[record,record]}).status_code==422
    result=c.post('/api/inventory/import',json={'authorized':True,'records':[record]}).json();assert result['added']==1
    saved=result['records'];assert saved[0]['key']=='ip:192.0.2.1'
    assert c.post('/api/inventory/import',json={'authorized':True,'records':[{**record,'notes':'Do not overwrite'}]}).json()['skipped']==1
    assert c.get('/api/summary').json()['total']==12 and c.get('/api/alerts').json()==[]
    c.post('/api/demo/reset');assert client(p).get('/api/inventory').json()==saved
    assert c.post('/api/inventory/clear',json={'confirm':False}).status_code==422
    assert c.post('/api/inventory/remove',json={'key':saved[0]['key']}).json()==[]
    assert c.get('/api/summary').json()['total']==12

def test_inventory_normalizes_ipv6_and_clears_only_with_consent(tmp_path):
    c=client(tmp_path/'demo.sqlite3');record={'name':'Example','address':'2001:0db8:0:0::1'}
    s=c.post('/api/inventory/import',json={'authorized':True,'records':[record]}).json();assert s['records'][0]['address']=='2001:db8::1'
    assert c.post('/api/inventory/clear',json={'confirm':True}).json()==[]
    assert c.get('/api/summary').json()['total']==12

def test_direct_offline_recovery_and_ack_all(tmp_path):
    c=client(tmp_path/'demo.sqlite3');s=c.post('/api/demo/advance?scenario=offline').json();assert s['alerts'][0]['kind']=='offline' and sum(d['status']=='offline' for d in s['devices'])==3
    s=c.post('/api/demo/advance?scenario=recover').json();assert sum(d['status']=='online' for d in s['devices'])==8
    c.post('/api/demo/advance?scenario=latency');s=c.post('/api/alerts/acknowledge-all').json();assert s['alerts'] and all(a['acknowledged'] for a in s['alerts'])


def test_status_history_keeps_stable_device_identity(tmp_path):
    p=tmp_path/'history.sqlite3'; c=client(p)
    c.patch('/api/devices/demo-3',json={'name':'Renamed server'})
    state=c.post('/api/demo/advance?scenario=recover').json()
    assert [e['deviceId'] for e in state['events']]==['demo-3','demo-3']
    assert [e['device'] for e in state['events']]==['Renamed server','Media server']
    assert client(p).get('/api/events').json()==state['events']


def test_device_samples_bounded_migrated_persistent(tmp_path):
    import sqlite3
    p=tmp_path/'samples.sqlite3'; c=client(p)
    assert len(c.get('/api/demo/state').json()['samples'])==12
    state=c.post('/api/demo/advance?scenario=offline').json()
    samples=[s for s in state['samples'] if s['deviceId']=='demo-2']
    assert [s['status'] for s in samples]==['online','offline']
    assert samples[-1]['latencyMs'] is None
    state=c.post('/api/demo/advance?scenario=discovery').json()
    assert [s['tick'] for s in state['samples'] if s['deviceId']=='demo-13']==[2]
    assert client(p).get('/api/demo/state').json()==state
    with sqlite3.connect(p) as db: db.execute('DROP TABLE device_samples')
    migrated=client(p).get('/api/demo/state').json()
    assert len(migrated['samples'])==13 and all(s['tick']==2 for s in migrated['samples'])
    from app.database import Database
    store=Database(p)
    for _ in range(170): state=store.advance()
    assert len(state['samples'])==168*13
    assert min(s['tick'] for s in state['samples'])==5
    assert len(store.reset()['samples'])==12

def test_topology_root_cause_and_independent_faults(tmp_path):
    p=tmp_path/'topology.sqlite3'; c=client(p)
    s=c.post('/api/demo/advance?scenario=ap-outage').json()
    assert s['devices'][6]['blockedBy']=='demo-11' and s['devices'][1]['status']=='online'
    s=c.post('/api/demo/advance?scenario=router-outage').json()
    assert all(d['status']!='online' for d in s['devices'])
    assert len(s['alerts'])==2 and s['alerts'][0]['deviceId']=='demo-1'
    assert len([e for e in s['events'] if e['tick']==2])>1
    assert len(set(e['id'] for e in s['events']))==len(s['events'])
    assert client(p).get('/api/demo/state').json()==s
    s=c.post('/api/demo/advance?scenario=router-recovery').json()
    assert s['devices'][1]['status']=='online' and s['devices'][6]['blockedBy']=='demo-11'
    s=c.post('/api/demo/advance?scenario=ap-recovery').json()
    assert s['devices'][6]['status']=='online' and s['devices'][2]['status']=='offline'
    s=c.post('/api/demo/advance?scenario=switch-outage').json()
    assert s['devices'][0]['status']=='online' and s['devices'][6]['blockedBy']=='demo-5'
    s=c.post('/api/demo/advance?scenario=switch-recovery').json()
    assert s['devices'][6]['status']=='online' and s['devices'][2]['status']=='offline'
    old=s['events'];s=c.post('/api/demo/advance').json();assert old==s['events']

def test_legacy_topology_migration_preserves_notes_and_inventory(tmp_path):
    import sqlite3
    p=tmp_path/'legacy.sqlite3';c=client(p);c.patch('/api/devices/demo-1',json={'notes':'keep'})
    with sqlite3.connect(p) as db:
        db.execute('ALTER TABLE devices DROP COLUMN local_status')
        db.execute('ALTER TABLE devices DROP COLUMN blocked_by')
        db.execute('ALTER TABLE events DROP COLUMN tick')
        db.execute("UPDATE devices SET status='offline' WHERE id='demo-1'")
    s=client(p).get('/api/demo/state').json()
    assert s['devices'][0]['notes']=='keep' and s['devices'][1]['blockedBy']=='demo-1'
    assert s['devices'][3]['status']=='unknown'
