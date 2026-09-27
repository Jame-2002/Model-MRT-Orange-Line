import * as T from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import type {ExplorerState} from './config';

interface ExitAssembly {root:T.Group;doorPivot:T.Group;rampPivot:T.Group;ramp:T.Group;progress:number;car:number;}

export function installEmergencyExits(train:T.Group){
 const assemblies:ExitAssembly[]=[],geometries:T.BufferGeometry[]=[],materials:T.Material[]=[];
 const material=(name:string,color:string,metalness=.1,roughness=.45)=>{const m=new T.MeshStandardMaterial({color,metalness,roughness});m.name=name;materials.push(m);return m;};
 const orange=material('Emergency_Orange_Paint','#f45117',.18,.24),black=material('Emergency_Rubber','#11161b',.04,.72),metal=material('Emergency_Steel','#aab5b9',.88,.24),rampMat=material('Evacuation_Ramp_Surface','#1b332e',.12,.72),yellow=material('Ramp_Edge_Marking','#d8d23e',.08,.48),cream=material('Emergency_Interior_Panel','#e7e7e1',.02,.48);
 const glass=new T.MeshPhysicalMaterial({name:'Emergency_Door_Glass',color:'#102d36',metalness:.08,roughness:.16,transmission:.18,transparent:true,opacity:.72,depthWrite:false,clearcoat:.55});materials.push(glass);
 const group=(parent:T.Object3D,name:string,p:number[]=[0,0,0])=>{const g=new T.Group();g.name=name;g.position.fromArray(p);parent.add(g);return g;};
 const mesh=(parent:T.Object3D,name:string,geo:T.BufferGeometry,mat:T.Material,p:number[]=[0,0,0])=>{geometries.push(geo);const o=new T.Mesh(geo,mat);o.name=name;o.position.fromArray(p);o.castShadow=o.receiveShadow=true;parent.add(o);return o;};
 const box=(parent:T.Object3D,name:string,p:number[],s:number[],mat:T.Material,r=.012)=>mesh(parent,name,new RoundedBoxGeometry(s[0],s[1],s[2],2,r),mat,p);
 const cyl=(parent:T.Object3D,name:string,p:number[],radius:number,height:number,mat:T.Material)=>mesh(parent,name,new T.CylinderGeometry(radius,radius,height,18),mat,p);
 for(const [car,name] of [[0,'Car_Front'],[2,'Car_Rear']] as const){
  const root=group(train.getObjectByName(name)!,'Front_Emergency_Exit');
  box(root,'Exit_Left_Frame',[-10.61,2.43,-.41],[.085,2.37,.095],orange,.018);box(root,'Exit_Right_Frame',[-10.61,2.43,.41],[.085,2.37,.095],orange,.018);
  box(root,'Exit_Top_Frame',[-10.61,3.59,0],[.085,.10,.88],orange,.018);box(root,'Exit_Threshold',[-10.61,1.26,0],[.10,.12,.88],metal,.018);
  const doorPivot=group(root,'Emergency_Exit_Door_Pivot',[-10.64,1.31,-.39]);
  const door=group(doorPivot,'Emergency_Exit_Door',[0,0,.39]);
  // Frame the emergency door glazing as one assembly; no solid backing panel sits behind it.
  for(const z of [-.345,.345])box(door,'Door_Outer_Frame_Rail',[0,1.10,z],[.065,2.15,.07],black,.018);
  for(const y of [.06,2.14])box(door,'Door_Outer_Frame_Rail',[0,y,0],[.065,.07,.76],black,.018);
  box(door,'Door_Window',[-.028,1.34,0],[.008,1.42,.54],glass,.018);
  box(door,'Door_Lower_Panel',[-.018,.30,0],[.018,.42,.53],cream,.025);
  // Add the cab-facing finish to the same animated leaf so the exit reads as a
  // complete door from inside, instead of an empty opening behind the glazing.
  for(const z of [-.30,.30])box(door,'Door_Interior_Frame_Rail',[.039,1.10,z],[.018,2.03,.045],cream,.009);
  for(const y of [.105,.625,2.095])box(door,'Door_Interior_Frame_Rail',[.039,y,0],[.018,.065,.61],cream,.009);
  box(door,'Door_Interior_Lower_Panel',[.041,.30,0],[.016,.43,.53],cream,.018);
  box(door,'Door_Interior_Release_Plate',[.055,.47,0],[.018,.22,.34],orange,.012);
  box(door,'Door_Interior_Release_Grip',[.073,.49,0],[.018,.09,.18],metal,.012);
  for(const y of [.12,2.08])for(const z of [-.32,.32]){const screw=cyl(door,'Door_Interior_Fastener',[.054,y,z],.018,.009,metal);screw.rotation.z=Math.PI/2;}
  for(const y of [.27,1.94]){const hinge=cyl(door,'Door_Hinge',[.055,y,-.36],.032,.13,metal);hinge.rotation.x=Math.PI/2;}
  box(door,'Emergency_Inside_Handle',[.075,.73,.18],[.055,.28,.05],metal,.018);box(door,'Emergency_Label',[.078,.47,0],[.014,.13,.34],orange,.012);
  const rampPivot=group(root,'Emergency_Ramp_Pivot',[-10.72,1.24,0]);const ramp=group(rampPivot,'Fold_Down_Evacuation_Ramp');
  box(ramp,'Ramp_Deck',[0,1.20,0],[.075,2.40,.80],rampMat,.02);for(let i=0;i<12;i++)box(ramp,'Ramp_Grip_Strip',[-.044,.13+i*.19,0],[.012,.025,.72],yellow,.003);
  for(const z of [-.43,.43]){box(ramp,'Ramp_Side_Curb',[-.02,1.2,z],[.10,2.40,.055],yellow,.012);for(const y of [.20,.72,1.24,1.76,2.24])box(ramp,'Handrail_Post',[.31,y,z],[.62,.045,.045],metal,.012);box(ramp,'Ramp_Handrail',[.61,1.22,z],[.045,2.20,.045],metal,.012);}
  for(const z of [-.31,.31]){const pin=cyl(root,'Ramp_Hinge_Pin',[-10.73,1.24,z],.045,.18,metal);pin.rotation.x=Math.PI/2;}
  box(root,'Exit_Service_Panel',[-9.98,2.13,.82],[.08,.72,.32],cream,.025);for(const y of [1.92,2.16,2.40])box(root,'Service_Panel_Vent',[-10.025,y,.985],[.014,.025,.22],black,.004);
  ramp.visible=false;assemblies.push({root,doorPivot,rampPivot,ramp,progress:0,car});
 }
 return {update(state:ExplorerState,dt:number){for(const a of assemblies){const target=state.mode==='cab'&&state.emergencyExit&&state.car===a.car?1:0;a.progress=T.MathUtils.lerp(a.progress,target,1-Math.exp(-dt*3.8));if(Math.abs(a.progress-target)<.001)a.progress=target;const doorProgress=Math.min(1,a.progress*1.8),rampProgress=Math.max(0,Math.min(1,(a.progress-.28)/.72));a.doorPivot.rotation.y=-doorProgress*Math.PI*.48;a.rampPivot.rotation.z=rampProgress*Math.PI*.66;a.ramp.visible=rampProgress>.015;}},snapshot:()=>({open:assemblies.filter(a=>a.progress>.98).map(a=>a.car),progress:assemblies.map(a=>Number(a.progress.toFixed(3))),parts:assemblies.map(a=>a.root.children.length)}),dispose(){assemblies.forEach(a=>a.root.removeFromParent());geometries.forEach(g=>g.dispose());materials.forEach(m=>m.dispose());}};
}
