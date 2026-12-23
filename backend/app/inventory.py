"""Validate explicitly supplied inventory records; never contact an address."""
from ipaddress import ip_address, ip_network
import re
from pydantic import BaseModel, ConfigDict, Field, field_validator, model_validator

NETWORKS=tuple(ip_network(n) for n in ('10.0.0.0/8','172.16.0.0/12','192.168.0.0/16','192.0.2.0/24','198.51.100.0/24','203.0.113.0/24','fc00::/7','fe80::/10','2001:db8::/32'))
MAX_INVENTORY=500

class InventoryEntry(BaseModel):
    model_config=ConfigDict(extra='forbid')
    name:str=Field(min_length=1,max_length=70)
    category:str=Field(default='Other',max_length=40)
    address:str|None=Field(default=None,max_length=45)
    notes:str=Field(default='',max_length=500)

    @field_validator('name','category',mode='before')
    @classmethod
    def clean_label(cls,value):
        if not isinstance(value,str):raise ValueError('Expected text')
        value=value.strip()
        if re.search(r'[\x00-\x1f\x7f]',value):raise ValueError('Invalid control character')
        return value

    @field_validator('notes')
    @classmethod
    def clean_notes(cls,value):
        value=value.strip()
        if re.search(r'[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]',value):raise ValueError('Invalid control character')
        return value

    @field_validator('category')
    @classmethod
    def category_default(cls,value):return value or 'Other'

    @field_validator('address',mode='before')
    @classmethod
    def validate_address(cls,value):
        if value is None:return None
        if not isinstance(value,str):raise ValueError('Expected IP literal')
        value=value.strip()
        if not value:return None
        if '%' in value or '.' in value and ':' in value:raise ValueError('Scoped or mixed-form IPv6 addresses are not supported')
        try: addr=ip_address(value)
        except ValueError as exc:raise ValueError('Address must be an IP literal') from exc
        if not any(addr.version==network.version and addr in network for network in NETWORKS):raise ValueError('Only private, local or documentation addresses are allowed')
        return str(addr)

    def key(self): return f'ip:{self.address}' if self.address else f'name:{self.name.lower()}'

class InventoryImport(BaseModel):
    model_config=ConfigDict(extra='forbid')
    authorized:bool=Field(strict=True)
    records:list[InventoryEntry]=Field(min_length=1,max_length=200)
    @model_validator(mode='after')
    def validate_import(self):
        if not self.authorized:raise ValueError('Explicit authorization required')
        keys=[record.key() for record in self.records]
        if len(set(keys))!=len(keys):raise ValueError('Duplicate record in import')
        return self

class InventoryRemove(BaseModel):
    model_config=ConfigDict(extra='forbid')
    key:str=Field(min_length=1,max_length=80)

class InventoryClear(BaseModel):
    model_config=ConfigDict(extra='forbid')
    confirm:bool=Field(strict=True)
