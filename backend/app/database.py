"""SQLite persistence for synthetic demo observations only."""
from contextlib import contextmanager
from datetime import datetime, timedelta, timezone
from pathlib import Path
import sqlite3

DEVICES = [
    ('Home router','Infrastructure','192.0.2.1','online'), ('Workstation','Computer','192.0.2.10','online'),
    ('Media server','Server','192.0.2.21','offline'), ('Printer','Peripheral',None,'unknown'),
    ('Lab switch','Infrastructure','192.0.2.2','online'), ('NAS','Server','192.0.2.30','online'),
    ('Laptop','Computer','192.0.2.41','online'), ('Smart display','IoT','192.0.2.52','online'),
    ('Guest device','Computer',None,'unknown'), ('Lab VM','Server','192.0.2.61','online'),
    ('Access point','Infrastructure','192.0.2.3','online'), ('Backup host','Server','192.0.2.72','offline'),
]
BASE = datetime(2000,1,1,16,tzinfo=timezone.utc)
STATES = ('online','offline','unknown')
RULES = (('offline',1,None),('latency',1,100),('discovery',1,None))

def instant(tick: int) -> str:
    return (BASE + timedelta(hours=tick)).isoformat()

def label(timestamp: str) -> str:
    return datetime.fromisoformat(timestamp).strftime('%H:%M')

class Database:
    def __init__(self, path: str | Path):
        self.path = Path(path)
        self.path.parent.mkdir(parents=True, exist_ok=True)
        with self.connect(write=True) as db:
            for stmt in (
                'CREATE TABLE IF NOT EXISTS devices (id TEXT PRIMARY KEY, position INTEGER NOT NULL UNIQUE, name TEXT NOT NULL, category TEXT NOT NULL, address TEXT, status TEXT NOT NULL CHECK(status IN (\'online\',\'offline\',\'unknown\')), seen_at TEXT, notes TEXT NOT NULL DEFAULT \'\')',
                'CREATE TABLE IF NOT EXISTS observations (id INTEGER PRIMARY KEY, device_id TEXT NOT NULL REFERENCES devices(id), observed_at TEXT NOT NULL, state TEXT NOT NULL CHECK(state IN (\'online\',\'offline\',\'unknown\')))',
                'CREATE TABLE IF NOT EXISTS device_samples (tick INTEGER NOT NULL, device_id TEXT NOT NULL REFERENCES devices(id), status TEXT NOT NULL, latency_ms INTEGER, PRIMARY KEY(tick,device_id))',
                'CREATE TABLE IF NOT EXISTS history (tick INTEGER PRIMARY KEY, observed_at TEXT NOT NULL, online INTEGER NOT NULL)',
                'CREATE TABLE IF NOT EXISTS events (id INTEGER PRIMARY KEY, occurred_at TEXT NOT NULL, device_id TEXT NOT NULL REFERENCES devices(id), device_name TEXT NOT NULL, previous_state TEXT NOT NULL, new_state TEXT NOT NULL)',
                'CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY KEY,value TEXT NOT NULL)',
                'CREATE TABLE IF NOT EXISTS alert_rules (kind TEXT PRIMARY KEY, enabled INTEGER NOT NULL, threshold_ms INTEGER)',
                'CREATE TABLE IF NOT EXISTS alerts (id INTEGER PRIMARY KEY, kind TEXT NOT NULL, device_id TEXT NOT NULL REFERENCES devices(id), device_name TEXT NOT NULL, occurred_at TEXT NOT NULL, value_ms INTEGER, acknowledged INTEGER NOT NULL DEFAULT 0)',
                'CREATE TABLE IF NOT EXISTS manual_inventory (key TEXT PRIMARY KEY, name TEXT NOT NULL, category TEXT NOT NULL, address TEXT, notes TEXT NOT NULL)',
            ): db.execute(stmt)
            columns={r['name'] for r in db.execute('PRAGMA table_info(devices)')}
            if 'latency_ms' not in columns:
                db.execute('ALTER TABLE devices ADD COLUMN latency_ms INTEGER')
                db.execute("UPDATE devices SET latency_ms=12+(position-1)*2 WHERE status='online'")
            if db.execute("SELECT 1 FROM settings WHERE key='tick'").fetchone() is None: self._seed(db)
            else:
                db.executemany('INSERT OR IGNORE INTO alert_rules VALUES(?,?,?)',RULES)
                if db.execute('SELECT 1 FROM device_samples LIMIT 1').fetchone() is None:
                    self._snapshot(db,int(db.execute("SELECT value FROM settings WHERE key='tick'").fetchone()[0]))

    @contextmanager
    def connect(self, write: bool=False):
        db = sqlite3.connect(self.path, timeout=10)
        db.row_factory = sqlite3.Row
        db.execute('PRAGMA foreign_keys=ON')
        try:
            db.execute('BEGIN IMMEDIATE' if write else 'BEGIN')
            yield db
            db.commit()
        except Exception:
            db.rollback()
            raise
        finally:
            db.close()

    def _seed(self, db: sqlite3.Connection):
        for table in ('alerts','alert_rules','observations','events','history','device_samples','devices','settings'):
            db.execute(f'DELETE FROM {table}')  # table names are fixed constants
        for i,(name,category,address,status) in enumerate(DEVICES,1):
            seen = None if status=='unknown' else (BASE-timedelta(minutes=18)).isoformat() if status=='offline' else instant(0)
            ident=f'demo-{i}'
            db.execute('INSERT INTO devices(id,position,name,category,address,status,seen_at,notes,latency_ms) VALUES(?,?,?,?,?,?,?,?,?)',(ident,i,name,category,address,status,seen,'',12+(i-1)*2 if status=='online' else None))
            if seen: db.execute('INSERT INTO observations(device_id,observed_at,state) VALUES(?,?,?)',(ident,seen,status))
        for tick,count in enumerate((6,7,8,7,9,8,10,9,8),-8):
            db.execute('INSERT INTO history VALUES(?,?,?)',(tick,instant(tick),count))
        db.execute('INSERT INTO events VALUES(?,?,?,?,?,?)',(0,(BASE-timedelta(minutes=18)).isoformat(),'demo-3','Media server','online','offline'))
        db.execute('INSERT INTO settings VALUES(?,?)',('tick','0'))
        db.executemany('INSERT INTO alert_rules VALUES(?,?,?)',RULES)
        self._snapshot(db,0)

    @staticmethod
    def _snapshot(db,tick):
        db.execute("INSERT INTO device_samples SELECT ?,id,status,CASE WHEN status='online' THEN latency_ms ELSE NULL END FROM devices",(tick,))
        db.execute('DELETE FROM device_samples WHERE tick<=?',(tick-168,))

    @staticmethod
    def device(row):
        return {'id':row['id'],'name':row['name'],'category':row['category'],'address':row['address'],'status':row['status'],'seen':label(row['seen_at']) if row['seen_at'] else 'Never','notes':row['notes'],'latencyMs':row['latency_ms']}

    def _state(self, db):
        devices=[self.device(row) for row in db.execute('SELECT * FROM devices ORDER BY position')]
        history=[{'time':label(row['observed_at']),'online':row['online']} for row in db.execute('SELECT * FROM history ORDER BY tick')]
        events=[{'id':row['id'],'time':label(row['occurred_at']),'device':row['device_name'],'deviceId':row['device_id'],'from':row['previous_state'],'to':row['new_state']} for row in db.execute('SELECT * FROM events ORDER BY id DESC')]
        tick=int(db.execute("SELECT value FROM settings WHERE key='tick'").fetchone()[0])
        rules=[{'kind':row['kind'],'enabled':bool(row['enabled']),'thresholdMs':row['threshold_ms']} for row in db.execute('SELECT * FROM alert_rules ORDER BY rowid')]
        alerts=[{'id':row['id'],'kind':row['kind'],'deviceId':row['device_id'],'device':row['device_name'],'time':label(row['occurred_at']),'valueMs':row['value_ms'],'acknowledged':bool(row['acknowledged'])} for row in db.execute('SELECT * FROM alerts ORDER BY id DESC')]
        samples=[{'tick':r['tick'],'deviceId':r['device_id'],'status':r['status'],'latencyMs':r['latency_ms']} for r in db.execute('SELECT * FROM device_samples ORDER BY tick, CAST(SUBSTR(device_id,6) AS INTEGER)')]
        return {'devices':devices,'samples':samples,'history':history,'events':events,'tick':tick,'rules':rules,'alerts':alerts}

    def state(self):
        with self.connect() as db: return self._state(db)

    def get_device(self, ident):
        with self.connect() as db:
            row=db.execute('SELECT * FROM devices WHERE id=?',(ident,)).fetchone()
            return self.device(row) if row else None

    def observations(self, ident):
        with self.connect() as db:
            if db.execute('SELECT 1 FROM devices WHERE id=?',(ident,)).fetchone() is None: return None
            return [dict(row) for row in db.execute('SELECT observed_at,state FROM observations WHERE device_id=? ORDER BY observed_at DESC,id DESC',(ident,))]

    def patch(self, ident, fields):
        with self.connect(write=True) as db:
            if db.execute('SELECT 1 FROM devices WHERE id=?',(ident,)).fetchone() is None: return None
            for key in ('name','notes'):
                if key in fields: db.execute(f'UPDATE devices SET {key}=? WHERE id=?',(fields[key],ident))
            return self._state(db)

    def _add_alert(self, db, tick, kind, device_id, name, now, value=None):
        rule=db.execute('SELECT enabled FROM alert_rules WHERE kind=?',(kind,)).fetchone()
        if rule and rule['enabled']:
            db.execute('INSERT INTO alerts(id,kind,device_id,device_name,occurred_at,value_ms) VALUES(?,?,?,?,?,?)',(tick,kind,device_id,name,now,value))
            db.execute('DELETE FROM alerts WHERE id NOT IN (SELECT id FROM alerts ORDER BY id DESC LIMIT 100)')

    def rule(self, kind, fields):
        with self.connect(write=True) as db:
            if db.execute('SELECT 1 FROM alert_rules WHERE kind=?',(kind,)).fetchone() is None: return None
            if 'enabled' in fields: db.execute('UPDATE alert_rules SET enabled=? WHERE kind=?',(int(fields['enabled']),kind))
            if 'thresholdMs' in fields: db.execute('UPDATE alert_rules SET threshold_ms=? WHERE kind=?',(fields['thresholdMs'],kind))
            return self._state(db)

    def acknowledge(self, ident):
        with self.connect(write=True) as db:
            row=db.execute('SELECT 1 FROM alerts WHERE id=?',(ident,)).fetchone()
            if row is None:return None
            db.execute('UPDATE alerts SET acknowledged=1 WHERE id=?',(ident,))
            return self._state(db)

    def acknowledge_all(self):
        with self.connect(write=True) as db:
            db.execute('UPDATE alerts SET acknowledged=1')
            return self._state(db)

    def advance(self, scenario='status'):
        with self.connect(write=True) as db:
            tick=int(db.execute("SELECT value FROM settings WHERE key='tick'").fetchone()[0])+1
            now=instant(tick); total=db.execute('SELECT COUNT(*) FROM devices').fetchone()[0]
            if scenario in ('status','offline','recover'):
                if scenario=='status':
                    pos=(tick*5+9)%total+1; device=db.execute('SELECT * FROM devices WHERE position=?',(pos,)).fetchone()
                elif scenario=='offline': device=db.execute("SELECT * FROM devices WHERE status='online' ORDER BY position LIMIT 1").fetchone()
                else: device=db.execute("SELECT * FROM devices WHERE status!='online' ORDER BY position LIMIT 1").fetchone()
                if device:
                    pos=device['position']; old=device['status']; new='offline' if old=='online' else 'online'
                    db.execute('UPDATE devices SET status=?,seen_at=?,latency_ms=? WHERE id=?',(new,now,12+(pos-1)*2 if new=='online' else None,device['id']))
                    db.execute('INSERT INTO observations(device_id,observed_at,state) VALUES(?,?,?)',(device['id'],now,new))
                    db.execute('INSERT INTO events VALUES(?,?,?,?,?,?)',(tick,now,device['id'],device['name'],old,new))
                    if new=='offline': self._add_alert(db,tick,'offline',device['id'],device['name'],now)
            elif scenario=='latency':
                threshold=db.execute("SELECT threshold_ms FROM alert_rules WHERE kind='latency'").fetchone()[0]
                device=db.execute("SELECT * FROM devices WHERE status='online' AND COALESCE(latency_ms,0)<=? ORDER BY position LIMIT 1",(threshold,)).fetchone()
                if device:
                    value=threshold+25
                    db.execute('UPDATE devices SET latency_ms=?,seen_at=? WHERE id=?',(value,now,device['id']))
                    db.execute('INSERT INTO observations(device_id,observed_at,state) VALUES(?,?,?)',(device['id'],now,'online'))
                    self._add_alert(db,tick,'latency',device['id'],device['name'],now,value)
            elif scenario=='discovery' and total<40:
                pos=total+1; ident=f'demo-{pos}';name=f'Demo device {pos}'
                db.execute('INSERT INTO devices(id,position,name,category,address,status,seen_at,notes,latency_ms) VALUES(?,?,?,?,?,?,?,?,?)',(ident,pos,name,'Simulated',f'192.0.2.{100+pos}','online',now,'',15))
                db.execute('INSERT INTO observations(device_id,observed_at,state) VALUES(?,?,?)',(ident,now,'online'))
                db.execute('INSERT INTO events VALUES(?,?,?,?,?,?)',(tick,now,ident,name,'unknown','online'))
                self._add_alert(db,tick,'discovery',ident,name,now)
            self._snapshot(db,tick)
            count=db.execute("SELECT COUNT(*) FROM devices WHERE status='online'").fetchone()[0]
            db.execute('INSERT INTO history VALUES(?,?,?)',(tick,now,count))
            db.execute("UPDATE settings SET value=? WHERE key='tick'",(str(tick),))
            db.execute('DELETE FROM history WHERE tick < ?',(tick-8,))
            db.execute('DELETE FROM events WHERE id NOT IN (SELECT id FROM events ORDER BY id DESC LIMIT 30)')
            return self._state(db)

    def reset(self):
        with self.connect(write=True) as db:
            self._seed(db)
            return self._state(db)

    @staticmethod
    def _inventory(db):
        return [dict(row) for row in db.execute('SELECT key,name,category,address,notes FROM manual_inventory ORDER BY rowid')]

    def inventory(self):
        with self.connect() as db:return self._inventory(db)

    def import_inventory(self, records):
        from .inventory import MAX_INVENTORY
        with self.connect(write=True) as db:
            existing=self._inventory(db);keys={r['key'] for r in existing};added=[r for r in records if r.key() not in keys]
            if len(existing)+len(added)>MAX_INVENTORY:raise ValueError(f'Inventory supports at most {MAX_INVENTORY} devices')
            db.executemany('INSERT INTO manual_inventory(key,name,category,address,notes) VALUES(?,?,?,?,?)',[(r.key(),r.name,r.category,r.address,r.notes) for r in added])
            return {'records':self._inventory(db),'added':len(added),'skipped':len(records)-len(added)}

    def remove_inventory(self,key):
        with self.connect(write=True) as db:
            db.execute('DELETE FROM manual_inventory WHERE key=?',(key,))
            return self._inventory(db)

    def clear_inventory(self):
        with self.connect(write=True) as db:
            db.execute('DELETE FROM manual_inventory')
            return self._inventory(db)
