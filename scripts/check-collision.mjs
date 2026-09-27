import assert from 'node:assert/strict';
import {build} from 'esbuild';
const result=await build({entryPoints:['src/collision.ts'],bundle:true,write:false,format:'esm',platform:'node'});
const {constrainInterior}=await import('data:text/javascript;base64,'+Buffer.from(result.outputFiles[0].text).toString('base64'));
let checks=0;
for(const x of [-100,-29,-24.8,-10.3,0,.45,10.3,29,100])for(const z of [-100,-.46,0,.06,.46,100]){
 const p=constrainInterior(x,z);assert.ok(Number.isFinite(p.x)&&Number.isFinite(p.z));assert.ok(p.x>=-30.30&&p.x<=30.30);assert.ok(Math.abs(p.z)<=.46);assert.equal(p.y,2.64);checks++;
}
for(const x of [-10.3,10.3])assert.ok(Math.abs(constrainInterior(x,9).z)<=.38);
const pole=constrainInterior(.45,.06);assert.ok(Math.hypot(pole.x-.45,pole.z-.06)>=.229);
console.log(`PASS: ${checks} boundary inputs, both gangways, pole center, and fixed eye height.`);
