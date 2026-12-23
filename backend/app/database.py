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
                'CREATE TABLE IF NOT EXISTS history (tick INTEGER PRIMARY KEY, observed_at TEXT NOT NULL, online INTEGER NOT NULL)',
                'CREATE TABLE IF NOT EXISTS events (id INTEGER PRIMARY KEY, occurred_at TEXT NOT NULL, device_id TEXT NOT NULL REFERENCES devices(id), device_name TEXT NOT NULL, previous_state TEXT NOT NULL, new_state TEXT NOT NULL)',
                'CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY KEY,value TEXT NOT NULL)',
            ): db.execute(stmt)
            if db.execute("SELECT 1 FROM settings WHERE key='tick'").fetchone() is None: self._seed(db)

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
        for table in ('observations','events','history','devices','settings'):
            db.execute(f'DELETE FROM {table}')  # table names are fixed constants
        for i,(name,category,address,status) in enumerate(DEVICES,1):
            seen = None if status=='unknown' else (BASE-timedelta(minutes=18)).isoformat() if status=='offline' else instant(0)
            ident=f'demo-{i}'
            db.execute('INSERT INTO devices VALUES(?,?,?,?,?,?,?,?)',(ident,i,name,category,address,status,seen,''))
            if seen: db.execute('INSERT INTO observations(device_id,observed_at,state) VALUES(?,?,?)',(ident,seen,status))
        for tick,count in enumerate((6,7,8,7,9,8,10,9,8),-8):
            db.execute('INSERT INTO history VALUES(?,?,?)',(tick,instant(tick),count))
        db.execute('INSERT INTO events VALUES(?,?,?,?,?,?)',(0,(BASE-timedelta(minutes=18)).isoformat(),'demo-3','Media server','online','offline'))
        db.execute('INSERT INTO settings VALUES(?,?)',('tick','0'))

    @staticmethod
    def device(row):
        return {'id':row['id'],'name':row['name'],'category':row['category'],'address':row['address'],'status':row['status'],'seen':label(row['seen_at']) if row['seen_at'] else 'Never','notes':row['notes']}

    def _state(self, db):
        devices=[self.device(row) for row in db.execute('SELECT * FROM devices ORDER BY position')]
        history=[{'time':label(row['observed_at']),'online':row['online']} for row in db.execute('SELECT * FROM history ORDER BY tick')]
        events=[{'id':row['id'],'time':label(row['occurred_at']),'device':row['device_name'],'from':row['previous_state'],'to':row['new_state']} for row in db.execute('SELECT * FROM events ORDER BY id DESC')]
        tick=int(db.execute("SELECT value FROM settings WHERE key='tick'").fetchone()[0])
        return {'devices':devices,'history':history,'events':events,'tick':tick}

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

    def advance(self):
        with self.connect(write=True) as db:
            tick=int(db.execute("SELECT value FROM settings WHERE key='tick'").fetchone()[0])+1
            pos=(tick*5+9)%len(DEVICES)+1
            device=db.execute('SELECT * FROM devices WHERE position=?',(pos,)).fetchone()
            old=device['status']; new='offline' if old=='online' else 'online'; now=instant(tick)
            db.execute('UPDATE devices SET status=?,seen_at=? WHERE id=?',(new,now,device['id']))
            db.execute('INSERT INTO observations(device_id,observed_at,state) VALUES(?,?,?)',(device['id'],now,new))
            db.execute('INSERT INTO events VALUES(?,?,?,?,?,?)',(tick,now,device['id'],device['name'],old,new))
            count=db.execute("SELECT COUNT(*) FROM devices WHERE status='online'").fetchone()[0]
            db.execute('INSERT INTO history VALUES(?,?,?)',(tick,now,count))
            db.execute("UPDATE settings SET value=? WHERE key='tick'",(str(tick),))
            db.execute('DELETE FROM history WHERE tick < ?',(tick-8,))
            db.execute('DELETE FROM events WHERE id < ?',(tick-29,))
            return self._state(db)

    def reset(self):
        with self.connect(write=True) as db:
            self._seed(db)
            return self._state(db)
