import assert from 'node:assert/strict';
import {build} from 'esbuild';
import * as T from 'three';
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
await build({stdin:{contents:"export {buildTrain} from './src/train';export {installCab} from './src/cab';export {installSafety} from './src/safety';export {installDisplays} from './src/displays';export {installMaintenance} from './src/maintenance';",resolveDir:process.cwd(),loader:'ts'},bundle:true,platform:'node',format:'esm',external:['three','three/*'],outfile:'.sites-runtime/maintenance-fixture.mjs'});
const ctx=new Proxy({measureText:s=>({width:s.length*20})},{get:(o,k)=>k in o?o[k]:()=>{}});
const element=()=>({style:{},append(){},appendChild(){},setAttribute(){},remove(){},getContext:()=>ctx});
globalThis.document={createElement:element,fonts:{load:()=>Promise.resolve([]),ready:Promise.resolve()}};globalThis.Image=class{};T.TextureLoader.prototype.load=()=>new T.Texture();
const m=await import(pathToFileURL(resolve('.sites-runtime/maintenance-fixture.mjs')));const model=m.buildTrain();m.installCab(model.root);m.installSafety(model.root);m.installDisplays(model.root);model.root.updateMatrixWorld(true);let focus=0;const api=m.installMaintenance(model.root,{appendChild(){}},{addEventListener(){},removeEventListener(){}},new T.PerspectiveCamera(),{maintenanceView(p,t){assert.ok([...p,...t].every(Number.isFinite));focus++;}},()=>{});
assert.equal(new Set(api.items.map(i=>i.id)).size,api.items.length);
for(const car of [0,1,2]){api.apply(true,car);for(const sys of [0,1,2,3,4,7])assert.ok(api.items.some(i=>i.car===car&&i.system===sys));for(const i of api.items.filter(i=>i.car===car)){api.select(i.id);assert.equal(api.snapshot().selected,i.id);for(const k of ['layout','power','signal','data']){api.setLink(k);assert.equal(api.snapshot().link,k);}}}
for(const car of [0,2])for(const sys of [5,6])assert.ok(api.items.some(i=>i.car===car&&i.system===sys));
assert.equal(api.items.filter(i=>i.system===0).length,12,'12 PEA units');
assert.equal(api.items.filter(i=>i.system===2).length,14,'14 CCTV units');
const drmd=api.items.filter(i=>i.system===4);assert.equal(drmd.length,24);assert.equal(new Set(drmd.map(i=>i.reference.label)).size,24);
const find=n=>drmd.find(i=>i.reference.label==='DRMD'+n).reference;
assert.deepEqual([find(1).ip,find(8).ip,find(9).ip,find(16).ip,find(17).ip,find(24).ip],['10.51.1xx.71','10.51.1xx.78','10.51.1xx.81','10.51.1xx.88','10.51.1xx.91','10.51.1xx.98']);
assert.equal(find(17).door,'Door 12B/42');assert.equal(find(24).door,'Door 12A/52');assert.equal(find(24).dip,'00011000');
for(const c of [0,1,2]){assert.equal(api.items.filter(i=>i.car===c&&i.system===0).length,4);const cams=api.items.filter(i=>i.car===c&&i.system===2&&!['CAMERA 5','CAMERA 14'].includes(i.name)).sort((a,b)=>a.mapX-b.mapX);assert.ok(cams[3].mapX-cams[0].mapX>12);assert.deepEqual(cams.map(i=>i.name),c===0?['CAMERA 1','CAMERA 2','CAMERA 3','CAMERA 4']:c===1?['CAMERA 6','CAMERA 7','CAMERA 8','CAMERA 9']:['CAMERA 13','CAMERA 12','CAMERA 11','CAMERA 10']);}
assert.equal(api.items.filter(i=>i.system===8).length,2,'TOCP both cabs');
assert.equal(api.items.filter(i=>i.system===9).length,9,'3 L2 switches per car');
assert.equal(api.items.filter(i=>i.system===10).length,2,'L3 switches above both driver cabs');
assert.equal(api.items.filter(i=>i.system===11).length,3,'1 NVR per communication cabinet');
for(const c of [0,1,2])assert.equal(api.items.filter(i=>i.car===c&&i.system===9).length,3,`car ${c+1} L2 count`);
for(const c of [0,1,2]){const cabinet=api.items.find(i=>i.car===c&&i.system===7),cabinetL2=api.items.find(i=>i.car===c&&i.id.endsWith('L2-03')),nvr=api.items.find(i=>i.car===c&&i.system===11);assert.ok(Math.abs(cabinet.mapX)>7.5,`car ${c+1} cabinet in seat-free service bay`);assert.ok(Math.abs(cabinet.mapX-cabinetL2.mapX)<.01&&Math.abs(cabinet.mapX-nvr.mapX)<.01,`car ${c+1} rack equipment follows cabinet`);}
api.apply(false,0);assert.equal(model.root.getObjectByName('Conceptual_Communication_Links').children.length,0);api.dispose();console.log(`PASS ${api.items.length} unique equipment IDs, source counts and metadata, all selections and layout and three conceptual link layers; cleared on exit; ${focus} finite camera targets.`);
