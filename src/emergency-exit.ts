import * as T from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {nosePanel,noseX,exitOutline} from './nose-geometry';
import type {ExplorerState} from './config';

export function installEmergencyExits(train:T.Group){
 const assemblies:{root:T.Group;doorPivot:T.Group;rampPivot:T.Group;ramp:T.Group;progress:number;car:number}[]=[];
 const geometries:T.BufferGeometry[]=[],materials:T.Material[]=[],textures:T.Texture[]=[];
 const material=(name:string,color:string,metalness=.1,roughness=.45)=>{const m=new T.MeshStandardMaterial({name,color,metalness,roughness});materials.push(m);return m;};
 const black=material('Exit_Exterior_Fascia','#0b151a',.23,.30),rubber=material('Exit_Gasket','#080c0d',0,.8),metal=material('Exit_Steel','#aab5b9',.85,.28),cream=material('Exit_Cab_Lining','#e7e7e1',.02,.5),red=material('Exit_Handle_Plate','#af252b',.12,.4),rampMat=material('Evacuation_Ramp_Surface','#1b332e',.1,.72),yellow=material('Exit_Edge_Marking','#d8d23e',.08,.48);
 const canvas=document.createElement('canvas');canvas.width=768;canvas.height=256;const ctx=canvas.getContext('2d')!;ctx.fillStyle='#174c39';ctx.fillRect(0,0,768,256);ctx.fillStyle='#ffffff';ctx.textAlign='center';ctx.font='bold 66px sans-serif';ctx.fillText('EMERGENCY EXIT',384,108);ctx.font='38px sans-serif';ctx.fillText('DEMO',384,191);const texture=new T.CanvasTexture(canvas);texture.colorSpace=T.SRGBColorSpace;textures.push(texture);const signMat=new T.MeshBasicMaterial({map:texture,toneMapped:false});materials.push(signMat);
 const group=(p:T.Object3D,name:string,pos:number[]=[0,0,0])=>{const g=new T.Group();g.name=name;g.position.fromArray(pos);p.add(g);return g;};
 const mesh=(p:T.Object3D,name:string,geo:T.BufferGeometry,mat:T.Material,pos:number[]=[0,0,0])=>{geometries.push(geo);const m=new T.Mesh(geo,mat);m.name=name;m.position.fromArray(pos);m.castShadow=m.receiveShadow=true;p.add(m);return m;};
 const box=(p:T.Object3D,name:string,pos:number[],s:number[],mat:T.Material,r=.008)=>mesh(p,name,new RoundedBoxGeometry(s[0],s[1],s[2],2,r),mat,pos);
 for(const [car,name]of [[0,'Car_Front'],[2,'Car_Rear']]as const){
  const root=group(train.getObjectByName(name)!,'Front_Emergency_Exit');
  mesh(root,'Exit_Aperture_Gasket',nosePanel([[-.48,1.18],[.48,1.18],[.48,3.47],[-.48,3.47]],[exitOutline],-.08,.07),rubber);
  const pivot=new T.Vector3(noseX(1.205,-.43,-.10),1.205,-.43);
  const doorPivot=group(root,'Emergency_Exit_Door_Pivot',pivot.toArray());
  // One opaque central leaf, lined on its inward face. No windshield behind it.
  mesh(doorPivot,'Emergency_Exit_Exterior_Leaf',nosePanel(exitOutline,[],-.10,.048).translate(-pivot.x,-pivot.y,-pivot.z),black);
  mesh(doorPivot,'Emergency_Exit_Interior_Leaf',nosePanel(exitOutline,[],-.049,.022).translate(-pivot.x,-pivot.y,-pivot.z),cream);
  const at=(y:number,z:number,offset:number)=>[noseX(y,z,offset)-pivot.x,y-pivot.y,z-pivot.z];
  box(doorPivot,'Interior_Release_Plate',at(2.12,.22,.004),[.025,.30,.21],red,.012);
  box(doorPivot,'Interior_Pull_Handle',at(2.12,.22,.075),[.04,.21,.04],metal,.015);
  for(const y of [2.035,2.205])box(doorPivot,'Handle_Standoff',at(y,.22,.040),[.07,.026,.034],metal);
  for(const y of [1.45,3.16])box(doorPivot,'Exit_Leaf_Hinge',at(y,-.422,-.055),[.09,.12,.045],metal);
  const label=mesh(doorPivot,'Interior_Exit_Sign',new T.PlaneGeometry(.62,.207),signMat,at(2.79,0,.005));label.rotation.y=Math.PI/2;label.rotateX(.24);
  box(root,'Exit_Threshold',[-10.44,1.18,0],[.32,.025,.88],metal,.005);
  const rampPivot=group(root,'Emergency_Ramp_Pivot',[-10.60,1.18,0]),ramp=group(rampPivot,'Fold_Down_Evacuation_Ramp');
  box(ramp,'Ramp_Deck',[0,1.20,0],[.075,2.40,.80],rampMat,.02);
  for(let i=0;i<12;i++)box(ramp,'Ramp_Grip_Strip',[-.044,.13+i*.19,0],[.012,.025,.72],yellow,.003);
  for(const z of [-.43,.43]){box(ramp,'Ramp_Side_Curb',[-.02,1.2,z],[.10,2.40,.055],yellow);for(const y of [.20,.72,1.24,1.76,2.24])box(ramp,'Handrail_Post',[.31,y,z],[.62,.045,.045],metal);box(ramp,'Ramp_Handrail',[.61,1.22,z],[.045,2.20,.045],metal);}
  ramp.visible=false;assemblies.push({root,doorPivot,rampPivot,ramp,progress:0,car});
 }
 return {update(state:ExplorerState,dt:number){for(const a of assemblies){const target=state.mode==='cab'&&state.emergencyExit&&state.car===a.car?1:0;a.progress=T.MathUtils.lerp(a.progress,target,1-Math.exp(-dt*3.8));if(Math.abs(a.progress-target)<.001)a.progress=target;const doorProgress=Math.min(1,a.progress*1.8),rampProgress=Math.max(0,Math.min(1,(a.progress-.28)/.72));a.doorPivot.quaternion.setFromAxisAngle(new T.Vector3(.19,1,0).normalize(),-doorProgress*Math.PI*.56);a.rampPivot.rotation.z=rampProgress*Math.PI*.66;a.ramp.visible=rampProgress>.015;}},snapshot:()=>({open:assemblies.filter(a=>a.progress>.98).map(a=>a.car),progress:assemblies.map(a=>Number(a.progress.toFixed(3))),parts:assemblies.map(a=>a.root.children.length)}),dispose(){assemblies.forEach(a=>a.root.removeFromParent());geometries.forEach(g=>g.dispose());materials.forEach(m=>m.dispose());textures.forEach(t=>t.dispose());}};
}
