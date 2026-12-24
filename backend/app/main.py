"""Local-only FastAPI API. No real-network provider is implemented."""
import os
from pathlib import Path
from typing import Literal
from urllib.parse import urlparse
from fastapi import FastAPI, HTTPException, Request
from fastapi.responses import JSONResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, ConfigDict, Field, model_validator
from starlette.middleware.trustedhost import TrustedHostMiddleware
from .database import Database
from .inventory import InventoryImport,InventoryRemove,InventoryClear

Status=Literal['online','offline','unknown']
RuleKind=Literal['offline','latency','discovery']
Scenario=Literal['status','offline','recover','latency','discovery','baseline','router-outage','router-recovery','switch-outage','switch-recovery','ap-outage','ap-recovery']
class RulePatch(BaseModel):
    model_config=ConfigDict(extra='forbid')
    enabled: bool|None=None
    thresholdMs: int|None=Field(default=None,ge=10,le=1000,strict=True)
    @model_validator(mode='after')
    def validate_patch(self):
        if not self.model_fields_set or any(getattr(self,key) is None for key in self.model_fields_set): raise ValueError('Provide non-null rule settings')
        return self
class DevicePatch(BaseModel):
    model_config=ConfigDict(extra='forbid')
    name: str | None=Field(default=None,min_length=1,max_length=70)
    notes: str | None=Field(default=None,max_length=500)
    @model_validator(mode='after')
    def validate_patch(self):
        if not self.model_fields_set: raise ValueError('Provide at least one field')
        if any(getattr(self,key) is None for key in self.model_fields_set): raise ValueError('Fields cannot be null')
        return self

def create_app(db_path: str|Path|None=None, *, serve_frontend: bool=True) -> FastAPI:
    app=FastAPI(title='Network Sentinel Demo API',version='0.2.0',description='Synthetic data only; no network discovery.')
    database=Database(db_path or os.environ.get('SENTINEL_DB','data/demo.sqlite3'))
    app.add_middleware(TrustedHostMiddleware, allowed_hosts=['127.0.0.1','localhost','testserver'])
    @app.middleware('http')
    async def restrict_mutations(request: Request,call_next):
        if request.url.path=='/api/inventory/import':
            length=request.headers.get('content-length')
            if length and (not length.isdecimal() or int(length)>320*1024):
                return JSONResponse({'detail':'Inventory request exceeds the size limit'},status_code=413)
        # No CORS. Reject browser mutations from unrelated origins, including an opaque Origin.
        if request.method not in ('GET','HEAD','OPTIONS'):
            origin=request.headers.get('origin')
            if origin:
                try:
                    parsed=urlparse(origin)
                    allowed=parsed.scheme in ('http','https') and parsed.hostname in ('localhost','127.0.0.1')
                except ValueError:
                    allowed=False
                if not allowed:
                    return JSONResponse({'detail':'Only local browser origins are allowed'},status_code=403)
        result=await call_next(request)
        if request.url.path.startswith('/api/'): result.headers['Cache-Control']='no-store'
        return result
    @app.get('/api/health')
    def health(): return {'status':'ok','mode':'demo'}
    @app.get('/api/demo/state')
    def state(): return database.state()
    @app.get('/api/summary')
    def summary():
        s=database.state(); counts={k:0 for k in ('online','offline','unknown')}
        for d in s['devices']: counts[d['status']]+=1
        return {'total':len(s['devices']),**counts,'last_updated':s['history'][-1]['time'],'mode':'demo'}
    @app.get('/api/devices')
    def devices(search: str='',status: Status|None=None):
        q=search.strip().casefold()
        return [d for d in database.state()['devices'] if (status is None or d['status']==status) and (not q or any(q in (d[k] or '').casefold() for k in ('name','category','address','id')))]
    @app.get('/api/devices/{device_id}')
    def device(device_id: str):
        result=database.get_device(device_id)
        if result is None: raise HTTPException(404,'Device not found')
        return result
    @app.patch('/api/devices/{device_id}')
    def update_device(device_id: str,patch: DevicePatch):
        result=database.patch(device_id,patch.model_dump(exclude_unset=True))
        if result is None: raise HTTPException(404,'Device not found')
        return result
    @app.get('/api/devices/{device_id}/observations')
    def observations(device_id: str):
        result=database.observations(device_id)
        if result is None: raise HTTPException(404,'Device not found')
        return result
    @app.get('/api/events')
    def events(): return database.state()['events']
    @app.get('/api/alerts')
    def alerts(): return database.state()['alerts']
    @app.get('/api/alerts/rules')
    def rules(): return database.state()['rules']
    @app.patch('/api/alerts/rules/{kind}')
    def update_rule(kind: RuleKind,patch:RulePatch):
        fields=patch.model_dump(exclude_unset=True)
        if 'thresholdMs' in fields and kind!='latency': raise HTTPException(422,'Only the latency rule has a threshold')
        return database.rule(kind,fields)
    @app.post('/api/alerts/acknowledge-all')
    def acknowledge_all(): return database.acknowledge_all()
    @app.post('/api/alerts/{alert_id}/acknowledge')
    def acknowledge(alert_id:int):
        result=database.acknowledge(alert_id)
        if result is None: raise HTTPException(404,'Alert not found')
        return result
    @app.post('/api/demo/advance')
    def advance(scenario:Scenario='status'): return database.advance(scenario)
    @app.post('/api/demo/reset')
    def reset(): return database.reset()
    @app.get('/api/inventory')
    def inventory(): return database.inventory()
    @app.post('/api/inventory/import')
    def import_inventory(payload:InventoryImport):
        try:return database.import_inventory(payload.records)
        except ValueError as exc:raise HTTPException(422,str(exc)) from exc
    @app.post('/api/inventory/remove')
    def remove_inventory(payload:InventoryRemove):return database.remove_inventory(payload.key)
    @app.post('/api/inventory/clear')
    def clear_inventory(payload:InventoryClear):
        if not payload.confirm:raise HTTPException(422,'Confirm inventory removal')
        return database.clear_inventory()
    # The API build can be served by the same localhost process, without CORS.
    dist=Path(__file__).resolve().parents[2]/'frontend'/'dist'
    if serve_frontend and dist.is_dir(): app.mount('/',StaticFiles(directory=dist,html=True),name='frontend')
    return app
