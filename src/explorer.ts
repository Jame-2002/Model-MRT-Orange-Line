import * as T from 'three';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {buildTrain} from './train';
import {CameraRig} from './camera';
import {TRAIN,INITIAL,type ExplorerState} from './config';
export function createExplorer(host:HTMLDivElement,onReady:()=>void,onError:(s:string)=>void,onExit:()=>void){
 const renderer=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'});renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1;renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
 const canvas=renderer.domElement;canvas.tabIndex=0;canvas.setAttribute('aria-label','โมเดลรถไฟสามมิติ ลากเพื่อหมุนหรือมองรอบ');host.appendChild(canvas);
 const scene=new T.Scene();scene.background=new T.Color('#293039');scene.fog=new T.Fog('#293039',90,180);const camera=new T.PerspectiveCamera(42,1,.045,250);camera.position.set(-48,22,45);
 const pmrem=new T.PMREMGenerator(renderer),room=new RoomEnvironment(),env=pmrem.fromScene(room,.03);scene.environment=env.texture;scene.environmentIntensity=.7;room.dispose();pmrem.dispose();
 const sky=new T.HemisphereLight('#e2edff','#576267',2);scene.add(sky);const sun=new T.DirectionalLight('#fff3df',3.3);sun.position.set(-22,30,16);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-42,right:42,top:26,bottom:-26,near:1,far:90});sun.shadow.bias=-.0003;sun.shadow.normalBias=.025;scene.add(sun);const rim=new T.DirectionalLight('#abcaff',1.6);rim.position.set(15,12,-20);scene.add(rim);
 const groundGeo=new T.BoxGeometry(78,.2,12),groundMat=new T.MeshStandardMaterial({color:'#394149',roughness:.83,metalness:.06}),ground=new T.Mesh(groundGeo,groundMat);ground.position.y=-.14;ground.receiveShadow=true;scene.add(ground);
 const grid=new T.GridHelper(100,40,'#53606a','#35414c');grid.position.y=-.25;grid.material.transparent=true;grid.material.opacity=.28;scene.add(grid);
 const model=buildTrain();scene.add(model.root);const rig=new CameraRig(camera,canvas,onExit);let state={...INITIAL},doorProgress=0,nightProgress=0,lightProgress=1,disposed=false,ready=false,previous=performance.now();
 const resize=()=>{const {width,height}=host.getBoundingClientRect();if(!width||!height)return;camera.aspect=width/height;camera.updateProjectionMatrix();renderer.setSize(width,height);};const ro=new ResizeObserver(resize);ro.observe(host);resize();
 const lost=(e:Event)=>{e.preventDefault();onError('การแสดงผลสามมิติหยุดชั่วคราว กรุณาโหลดหน้าเว็บใหม่');};canvas.addEventListener('webglcontextlost',lost);
 const apply=(s:ExplorerState)=>{const q=s.quality!==state.quality;state={...s};rig.apply(s,camera.aspect);model.cutParts.forEach(p=>p.visible=s.mode!=='cutaway');renderer.setPixelRatio(Math.min(devicePixelRatio,innerWidth<760?1.25:s.quality==='high'?2:s.quality==='low'?1:1.5));renderer.shadowMap.enabled=s.quality!=='low';if(q){sun.shadow.mapSize.setScalar(s.quality==='high'?2048:1024);sun.shadow.map?.dispose();sun.shadow.map=null;renderer.shadowMap.needsUpdate=true;model.root.traverse(o=>{if(o instanceof T.Mesh)(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>m.needsUpdate=true);});}resize();};apply(state);
 const dayColor=new T.Color('#293039'),nightColor=new T.Color('#080e19');const temp=new T.Vector3();let lastDiagnostic=0;
 renderer.setAnimationLoop(()=>{if(disposed)return;const now=performance.now(),dt=Math.min((now-previous)/1000,.05);previous=now;const smooth=1-Math.exp(-dt*6);doorProgress=T.MathUtils.lerp(doorProgress,state.doors?1:0,smooth);nightProgress=T.MathUtils.lerp(nightProgress,state.night?1:0,smooth);lightProgress=T.MathUtils.lerp(lightProgress,state.cabinLights?1:0,smooth);
  for(const d of model.doors){d.group.position.x=d.closed+d.direction*TRAIN.doorTravel*doorProgress;d.group.position.z=d.side*(1.47+.075*Math.min(1,doorProgress*5));}
  model.lightMaterial.emissiveIntensity=lightProgress*2.8;model.cabinLights.forEach(l=>l.intensity=lightProgress*(state.mode==='interior'?9:22));sun.intensity=T.MathUtils.lerp(2.6,.08,nightProgress);sky.intensity=T.MathUtils.lerp(1.25,.16,nightProgress);rim.intensity=T.MathUtils.lerp(1.6,.38,nightProgress);scene.environmentIntensity=T.MathUtils.lerp(.7,.2,nightProgress);(scene.background as T.Color).lerpColors(dayColor,nightColor,nightProgress);(scene.fog as T.Fog).color.copy(scene.background as T.Color);
  rig.update(dt);model.detailGroups.forEach(g=>g.visible=state.quality!=='low'&&camera.position.distanceTo(g.getWorldPosition(temp))<70);renderer.render(scene,camera);if(import.meta.env.DEV&&now-lastDiagnostic>400){host.dataset.sceneState=JSON.stringify(snapshot());lastDiagnostic=now;}if(!ready){ready=true;onReady();}
 });
 const snapshot=()=>({state:{...state},doorProgress,nightProgress,lightProgress,camera:camera.position.toArray(),cameraDirection:camera.getWorldDirection(new T.Vector3()).toArray(),cutVisibility:model.cutParts.map(p=>p.visible),doorPositions:model.doors.map(d=>({x:d.group.position.x,closed:d.closed,direction:d.direction,z:d.group.position.z})),cabLights:model.cabinLights.map(l=>l.intensity),emissive:model.lightMaterial.emissiveIntensity,sun:sun.intensity,cars:model.root.children.filter(c=>c.name.startsWith('Car_')).length,triangles:renderer.info.render.triangles,drawCalls:renderer.info.render.calls});
 return {apply,walk:(v:number)=>rig.setWalk(v),snapshot,dispose(){disposed=true;renderer.setAnimationLoop(null);ro.disconnect();rig.dispose();canvas.removeEventListener('webglcontextlost',lost);model.dispose();groundGeo.dispose();groundMat.dispose();grid.geometry.dispose();grid.material.dispose();env.dispose();renderer.dispose();canvas.remove();}};
}
export type Explorer=ReturnType<typeof createExplorer>;


