import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createDemo,advanceDemo} from '../src/model.ts';
import {deviceEvents,groupDevices} from '../src/map.ts';
test('map groups every device exactly once, in stable category order',()=>{
 const devices=createDemo().devices;const groups=groupDevices(devices);
 assert.equal(groups[0].category,'Infrastructure');assert.deepEqual(groups.flatMap(g=>g.devices.map(d=>d.id)).sort(),devices.map(d=>d.id).sort());
 assert.equal(groupDevices([]).length,0);
});
test('status changes are linked by stable ID across rename and duplicate names',()=>{
 const state=advanceDemo(createDemo(),'recover');const device=state.devices[2];device.name='Renamed';state.devices[0].name='Renamed';
 const history=deviceEvents(state.events,device,state.devices);assert.equal(history.length,2);assert.ok(history.every(e=>e.deviceId===device.id));
 const legacy={...history[0],deviceId:undefined,device:'Renamed'};assert.equal(deviceEvents([legacy],device,state.devices).length,0);
});
