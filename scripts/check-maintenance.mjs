import assert from 'node:assert/strict';
import {build} from 'esbuild';
import * as T from 'three';
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
await build({stdin:{contents:"export {buildTrain} from './src/train';export {installCab} from './src/cab';export {installSafety} from './src/safety';export {installDisplays} from './src/displays';export {installMaintenance} from './src/maintenance';",resolveDir:process.cwd(),loader:'ts'},bundle:true,platform:'node',format:'esm',external:['three','three/*'],outfile:'.sites-runtime/maintenance-fixture.mjs'});
const ctx=new Proxy({measureText:s=>({width:s.length*20})},{get:(o,k)=>k in o?o[k]:()=>{}});
const element=()=>({style:{},appendChild(){},setAttribute(){},remove(){},getContext:()=>ctx});
globalThis.document={createElement:element,fonts:{load:()=>Promise.resolve([]),ready:Promise.resolve()}};globalThis.Image=class{};T.TextureLoader.prototype.load=()=>new T.Texture();
const m=await import(pathToFileURL(resolve('.sites-runtime/maintenance-fixture.mjs')));const model=m.buildTrain();m.installCab(model.root);m.installSafety(model.root);m.installDisplays(model.root);model.root.updateMatrixWorld(true);let focus=0;const api=m.installMaintenance(model.root,{appendChild(){}},{addEventListener(){},removeEventListener(){}},new T.PerspectiveCamera(),{maintenanceView(p,t){assert.ok([...p,...t].every(Number.isFinite));focus++;}},()=>{});
assert.equal(new Set(api.items.map(i=>i.id)).size,api.items.length);
for(const car of [0,1,2]){api.apply(true,car);for(const sys of [0,1,2,3,4,7])assert.ok(api.items.some(i=>i.car===car&&i.system===sys));for(const i of api.items.filter(i=>i.car===car)){api.select(i.id);assert.equal(api.snapshot().selected,i.id);for(const k of ['power','signal','data']){api.setLink(k);assert.equal(api.snapshot().link,k);}}}
for(const car of [0,2])for(const sys of [5,6])assert.ok(api.items.some(i=>i.car===car&&i.system===sys));api.apply(false,0);assert.equal(model.root.getObjectByName('Conceptual_Communication_Links').children.length,0);api.dispose();console.log(`PASS ${api.items.length} unique equipment IDs, all 8 systems, all selections and three link layers; cleared on exit; ${focus} finite camera targets.`);
