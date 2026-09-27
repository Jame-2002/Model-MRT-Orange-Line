import assert from 'node:assert/strict';
import {build} from 'esbuild';
import * as T from 'three';
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
import {mkdirSync} from 'node:fs';
mkdirSync('.sites-runtime',{recursive:true});
await build({stdin:{contents:"export {buildTrain} from './src/train';export {installCab} from './src/cab';export {installEmergencyExits} from './src/emergency-exit';export {INITIAL} from './src/config';",resolveDir:process.cwd(),loader:'ts'},bundle:true,platform:'node',format:'esm',external:['three','three/*'],outfile:'.sites-runtime/nose-fixture.mjs'});
globalThis.document={createElement:()=>({width:0,height:0,getContext:()=>({fillRect(){},fillText(){},measureText:s=>({width:s.length*30})})}),fonts:{load:()=>Promise.resolve([]),ready:Promise.resolve()}};
globalThis.Image=class{};
T.TextureLoader.prototype.load=()=>new T.Texture();
const {buildTrain,installCab,installEmergencyExits,INITIAL}=await import(pathToFileURL(resolve('.sites-runtime/nose-fixture.mjs')));
const model=buildTrain(),cab=installCab(model.root),exits=installEmergencyExits(model.root);
let checks=0;
const visible=o=>{for(let p=o;p;p=p.parent)if(!p.visible)return false;return true;};
for(const car of [0,2]){
 const center=car===0?-20.6:20.6,dir=car===0?1:-1;
 const hits=(y,z)=>{model.root.updateMatrixWorld(true);return new T.Raycaster(new T.Vector3(center-8.10*dir,y,z*dir),new T.Vector3(-dir,0,0),0,3.75).intersectObject(model.root,true).filter(h=>visible(h.object));};
 for(const x of [-10.35,-9.8,-9.1,-8.57,-8.30]){
  model.root.updateMatrixWorld(true);
  const floors=new T.Raycaster(new T.Vector3(center+x*dir,1.40,0),new T.Vector3(0,-1,0),0,.3).intersectObject(model.root,true).filter(h=>visible(h.object));
  assert.ok(floors.length&&floors[0].point.y>=1.175&&floors[0].point.y<=1.205,'Missing/stepped cab passage floor at '+x);
 }
 for(const open of [false,true]){
  for(let i=0;i<250;i++)exits.update({...INITIAL,mode:'cab',car,emergencyExit:open},.05);
  for(const y of [1.35,1.7,2.1,2.8,3.25])for(const z of [-.28,0,.28]){
   const h=hits(y,z);checks++;
   if(open)assert.equal(h.length,0,`Car ${car}: open corridor blocked at y=${y}, z=${z}: ${h.map(v=>v.object.name)}`);
   else assert.ok(h.length&&h[0].object.name.startsWith('Emergency_Exit_'),`Car ${car}: closed door missing/obstructed: ${h.map(v=>v.object.name)}`);
  }
 }
}
console.log(`PASS: ${checks} rays across both cabs; closed doors occlude the opening, open doors leave the passage clear; 10 floor probes confirm continuous support.`);
cab.dispose();exits.dispose();model.dispose();
