import * as T from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {TRAIN,type ExplorerState} from './config';
import {constrainInterior} from './collision';
export class CameraRig {
 readonly orbit:OrbitControls;private state:ExplorerState|null=null;private transition:{from:T.Vector3;to:T.Vector3;lookFrom:T.Vector3;lookTo:T.Vector3;t:number}|null=null;
 private yaw=0;private pitch=0;private keys=new Set<string>();private walk=0;private drag:{x:number;y:number;id:number}|null=null;private cleanup:(()=>void)[]=[];
 constructor(readonly camera:T.PerspectiveCamera,canvas:HTMLCanvasElement,exit:()=>void){
  this.orbit=new OrbitControls(camera,canvas);Object.assign(this.orbit,{enableDamping:true,dampingFactor:.075,minDistance:4,maxDistance:135,maxPolarAngle:Math.PI*.485});this.orbit.target.set(0,2,0);
  const listen=(target:EventTarget,name:string,fn:EventListener)=>{target.addEventListener(name,fn);this.cleanup.push(()=>target.removeEventListener(name,fn));};
  listen(window,'keydown',((e:KeyboardEvent)=>{if(this.state?.mode!=='interior'||(e.target instanceof HTMLElement&&/INPUT|SELECT|TEXTAREA|BUTTON/.test(e.target.tagName)))return;if(e.key==='Escape'){exit();return;}if(['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright'].includes(e.key.toLowerCase())){e.preventDefault();this.keys.add(e.key.toLowerCase());}}) as EventListener);
  listen(window,'keyup',((e:KeyboardEvent)=>{this.keys.delete(e.key.toLowerCase());}) as EventListener);listen(window,'blur',()=>{this.keys.clear();this.walk=0;this.drag=null;});
  listen(canvas,'pointerdown',((e:PointerEvent)=>{if(this.state?.mode!=='interior'||e.button!==0)return;this.drag={x:e.clientX,y:e.clientY,id:e.pointerId};canvas.setPointerCapture(e.pointerId);canvas.focus();}) as EventListener);
  listen(canvas,'pointermove',((e:PointerEvent)=>{if(!this.drag||this.drag.id!==e.pointerId||this.transition)return;this.yaw+=(e.clientX-this.drag.x)*.004;this.pitch=T.MathUtils.clamp(this.pitch-(e.clientY-this.drag.y)*.003,-1.15,1.15);this.drag.x=e.clientX;this.drag.y=e.clientY;}) as EventListener);
  for(const event of ['pointerup','pointercancel','lostpointercapture'])listen(canvas,event,()=>{this.drag=null;});
 }
 private go(to:T.Vector3,look:T.Vector3){const lookFrom=this.camera.position.clone().add(this.camera.getWorldDirection(new T.Vector3()).multiplyScalar(this.camera.position.distanceTo(look)));this.transition={from:this.camera.position.clone(),to,lookFrom,lookTo:look,t:0};this.orbit.enabled=false;this.keys.clear();this.walk=0;}
 apply(s:ExplorerState,aspect:number){const prev=this.state;this.state={...s};if(prev&&prev.mode===s.mode&&prev.car===s.car&&prev.view===s.view&&prev.reset===s.reset)return;
  this.orbit.enabled=s.mode!=='interior';if(s.mode==='interior'){this.yaw=s.car===2?Math.PI:0;this.pitch=0;const x=TRAIN.centers[s.car]+(s.car===2?6.8:-6.8);this.go(new T.Vector3(x,TRAIN.eyeHeight,.3),new T.Vector3(x+Math.cos(this.yaw)*10,TRAIN.eyeHeight,.3));return;}
  const c=TRAIN.centers[s.car],mobile=aspect<1;if(s.mode==='cutaway'){this.go(new T.Vector3(c-16,mobile?24:15,mobile?30:24),new T.Vector3(c,2,0));return;}
  const presets:Record<string,number[][]>={overview:mobile?[[-62,43,78],[0,1.8,0]]:[[-48,22,45],[0,1.7,0]],front:[[-37,5.1,10],[-28.6,2.2,0]],rear:[[37,5.1,-10],[28.6,2.2,0]],side:mobile?[[0,25,96],[0,2,0]]:[[0,10,60],[0,2,0]]};
  const [p,t]=presets[s.view];this.go(new T.Vector3(...p as [number,number,number]),new T.Vector3(...t as [number,number,number]));
 }
 setWalk(v:number){this.walk=v;}
 update(dt:number){if(this.transition){const tr=this.transition;tr.t=Math.min(1,tr.t+dt/1.05);const f=tr.t*tr.t*(3-2*tr.t);this.camera.position.lerpVectors(tr.from,tr.to,f);this.camera.lookAt(tr.lookFrom.clone().lerp(tr.lookTo,f));if(tr.t===1){this.transition=null;this.orbit.target.copy(tr.lookTo);this.orbit.enabled=this.state?.mode!=='interior';}return;}
  if(this.state?.mode!=='interior'){this.orbit.update();return;}
  let f=this.walk+(this.keys.has('w')||this.keys.has('arrowup')?1:0)-(this.keys.has('s')||this.keys.has('arrowdown')?1:0),r=(this.keys.has('d')||this.keys.has('arrowright')?1:0)-(this.keys.has('a')||this.keys.has('arrowleft')?1:0);const norm=Math.max(1,Math.hypot(f,r));f/=norm;r/=norm;
  const p=this.camera.position;p.x=T.MathUtils.clamp(p.x+(Math.cos(this.yaw)*f-Math.sin(this.yaw)*r)*dt*2.1,TRAIN.walkMinX,TRAIN.walkMaxX);p.z+=(Math.sin(this.yaw)*f+Math.cos(this.yaw)*r)*dt*2.1;p.y=TRAIN.eyeHeight;
  const safe=constrainInterior(p.x,p.z);p.set(safe.x,safe.y,safe.z);this.camera.lookAt(p.x+Math.cos(this.yaw)*Math.cos(this.pitch),p.y+Math.sin(this.pitch),p.z+Math.sin(this.yaw)*Math.cos(this.pitch));
 }
 dispose(){this.orbit.dispose();this.cleanup.forEach(f=>f());}
}

