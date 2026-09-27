import * as T from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import type {DisplaySettings} from './displays';
import type {ExplorerState} from './config';
export const CAB_INFO=[{id:'Main_Displays',th:'จอหลักคู่',text:'จอข้อมูล DEMO แสดงสถานะประตู ไฟ ปลายทาง และเลขขบวนจากโมเดลชุดเดียวกัน'},{id:'Control_Lever',th:'คันโยกควบคุมจำลอง',text:'ด้าม ก้าน และจุดหมุนจำลองจากภาพ ไม่ใช่อุปกรณ์ควบคุมการเดินรถจริง'},{id:'Gauges',th:'มาตรวัด',text:'มาตรวัดบนแสดง 0 km/h ส่วนมาตรวัดล่างแสดงรูปลักษณ์ทั่วไป ไม่ระบุชนิดระบบ'},{id:'Telephone',th:'โทรศัพท์สื่อสาร',text:'หูโทรศัพท์และสายขดจำลอง ไม่มีการโทรหรือบันทึกเสียง'},{id:'Driver_Chair',th:'เก้าอี้คนขับ',text:'เบาะผ้าสีน้ำเงินตามภาพ ฐานและส่วนที่ถูกบังประมาณขึ้น'},{id:'Control_Buttons',th:'ปุ่มควบคุมตัวอย่าง',text:'ปุ่มและสวิตช์ตามรูปลักษณ์ในภาพ ไม่มีการสั่งงานระบบจริง'},{id:'Small_Screen',th:'จอเล็กบนโต๊ะ',text:'จอข้อมูลสาธิตแยกตัวเรือน ไม่ใช่แผนผังระบบรถจริง'},{id:'Radio',th:'อุปกรณ์สื่อสารจำลอง',text:'จอและแป้นปุ่มจำลองตามภาพ ไม่มีการเชื่อมต่อสื่อสาร'},{id:'Upper_Screen',th:'จอด้านบน',text:'จอสาธิตพร้อมขายึด ส่วนที่ภาพบังใช้รูปทรงประมาณ'}];
export function installCab(train:T.Group){
 const geos=new Map<string,T.BufferGeometry>(),mats:T.Material[]=[],textures:T.CanvasTexture[]=[],roots:T.Group[]=[],channels:{canvas:HTMLCanvasElement;texture:T.CanvasTexture;kind:string}[]=[];
 let last='',ready=false,pidReady=false,drmdReady=false;
 const referenceImage=new Image();referenceImage.onload=()=>{pidReady=true;last='';};referenceImage.src='/pid-reference.jpg';
 const drmdImage=new Image();drmdImage.onload=()=>{drmdReady=true;last='';};drmdImage.src='/drmd-reference.png';
 const material=(color:string,metalness=.1,roughness=.45)=>{const m=new T.MeshStandardMaterial({color,metalness,roughness});mats.push(m);return m;};const grey=material('#353a3e',.25),black=material('#14191b',.05,.7),metal=material('#adb9bc',.75,.27),blue=material('#173c67',0,.9),cream=material('#dddcd3',.05),red=material('#ad2024'),yellow=material('#dba929'),green=material('#2e8f56');
 const cached=(key:string,fn:()=>T.BufferGeometry)=>{if(!geos.has(key))geos.set(key,fn());return geos.get(key)!;};
 function mesh(g:T.Object3D,n:string,geo:T.BufferGeometry,m:T.Material,p:number[]=[0,0,0]){const o=new T.Mesh(geo,m);o.name=n;o.position.fromArray(p);o.castShadow=true;o.receiveShadow=true;g.add(o);return o;}
 const box=(g:T.Object3D,n:string,p:number[],s:number[],m:T.Material,r=.012)=>mesh(g,n,cached(`b${s}:${r}`,()=>new RoundedBoxGeometry(s[0],s[1],s[2],2,r)),m,p);
 const cylinder=(g:T.Object3D,n:string,p:number[],r:number,h:number,m:T.Material)=>mesh(g,n,cached(`c${r}:${h}`,()=>new T.CylinderGeometry(r,r,h,20)),m,p);
 function group(g:T.Object3D,name:string,p:number[]=[0,0,0]){const o=new T.Group();o.name=name;o.position.fromArray(p);g.add(o);return o;}
 function screen(g:T.Object3D,name:string,p:number[],w:number,h:number,kind:string,tilt=0){const root=group(g,name,p);root.rotation.y=Math.PI/2;root.rotateX(tilt);for(let p:T.Object3D|null=g;p;p=p.parent)if(p.name==='Driver_Cab_Detailed')root.scale.x=p.userData.rearCab?1:-1;box(root,'Monitor_Housing',[0,0,-.025],[w+.065,h+.065,.065],black);const canvas=document.createElement('canvas');canvas.width=1024;canvas.height=512;const texture=new T.CanvasTexture(canvas);texture.colorSpace=T.SRGBColorSpace;textures.push(texture);const m=new T.MeshBasicMaterial({map:texture,toneMapped:false});mats.push(m);mesh(root,'Demo_Screen',cached(`screen${w}:${h}`,()=>new T.PlaneGeometry(w,h)),m,[0,0,.011]);channels.push({canvas,texture,kind});for(const x of [-w/2,w/2])for(const y of [-h/2,h/2])cylinder(root,'Monitor_Screw',[x,y,.015],.007,.006,metal).rotation.x=Math.PI/2;return root;}
 for(const [ci,name]of ['Car_Front','Car_Rear'].entries()){
 const root=group(train.getObjectByName(name)!,'Driver_Cab_Detailed');roots.push(root);root.scale.z=-1;root.userData.rearCab=ci===1;
  // Uniform scaling preserves round gauges and screen proportions within the left cab bay.
  const controlsRoot=group(root,'Driver_Controls_Left',[-3.0848,.502,-.89]);controlsRoot.scale.setScalar(.68);
  const base=group(controlsRoot,'Console_Base');for(const z of [-.42,.42])box(base,'Console_Leg',[-9.79,1.525,z],[.43,1.05,.24],grey,.035);
  const desk=group(controlsRoot,'Console_Desktop');box(desk,'Desktop',[-9.64,2.10,0],[.79,.10,1.28],grey,.04);box(desk,'Desk_Front_Rubber_Edge',[-9.235,2.1,0],[.04,.08,1.22],black);box(desk,'Desktop_Joint',[-9.60,2.156,0],[.006,.007,1.18],black,.002);
  const panels=group(controlsRoot,'Console_Sloped_Panel');const main=group(panels,'Main_Displays');screen(main,'Left_Main_Screen',[-9.79,2.48,-.34],.50,.38,'doors',-.15);screen(main,'Right_Main_Screen',[-9.79,2.48,.23],.50,.38,'trip',-.15);
  box(panels,'Upper_Rubber_Rail',[-9.80,2.78,-.06],[.075,.065,1.18],black,.028);
  const buttons=group(controlsRoot,'Control_Buttons');for(let j=0;j<7;j++){const z=-.45+j*.145;const g=group(buttons,'Button_Assembly',[-9.735,2.741,z]);g.rotation.z=Math.PI/2;cylinder(g,'Button_Base',[0,0,0],.025,.017,metal);const m=j<2?red:j<5?yellow:green;const lens=cylinder(g,'Colored_Lens',[0,-.012,0],.019,.014,m);if(j===3||j===6){const lit=(m as T.MeshStandardMaterial).clone();lit.emissive.copy(lit.color);lit.emissiveIntensity=.25;mats.push(lit);lens.material=lit;}}
  const small=screen(controlsRoot,'Small_Screen',[-9.46,2.178,-.39],.38,.22,'small',-1.17);for(let j=0;j<4;j++)box(small,'Screen_Key',[-.21,j*.045-.07,.015],[.023,.024,.013],yellow,.004);
  const radio=screen(controlsRoot,'Radio',[-9.52,2.187,.39],.18,.08,'radio',-1.08);for(let j=0;j<12;j++)box(radio,'Radio_Key',[.14+j%3*.022,Math.floor(j/3)*.019-.028,.01],[.017,.013,.01],metal,.002);
  cylinder(buttons,'Mushroom_Base',[-9.4,2.18,-.16],.032,.043,black);cylinder(buttons,'Red_Mushroom',[-9.4,2.22,-.16],.043,.035,red);cylinder(buttons,'Key_Bezel',[-9.36,2.171,.02],.02,.025,metal);box(buttons,'Key_Slot',[-9.36,2.185,.02],[.025,.004,.004],black,.001);
  const lever=group(controlsRoot,'Control_Lever',[-9.37,2.166,.43]);box(lever,'Lever_Base',[0,0,0],[.19,.035,.20],black);box(lever,'Travel_Slot',[0,.022,0],[.12,.008,.024],metal,.004);const pivot=group(lever,'Lever_Pivot');cylinder(pivot,'Lever_Stem',[0,.09,0],.015,.15,metal);box(pivot,'Black_Grip',[0,.175,0],[.11,.055,.17],black,.024);
  const gauges=group(controlsRoot,'Gauges',[-9.785,2.72,.50]);box(gauges,'Right_Vertical_Panel',[-.05,-.02,0],[.10,1.25,.29],grey,.018);
  for(let i=0;i<2;i++){
   const dial=group(gauges,i===0?'Speedometer':'Generic_Gauge',[.012,.33-i*.32,0]);dial.rotation.y=Math.PI/2;
   cylinder(dial,'Gauge_Rim',[0,0,0],.123,.035,metal).rotation.x=Math.PI/2;cylinder(dial,'Gauge_Face',[0,0,.023],.108,.016,black).rotation.x=Math.PI/2;
   const glass=new T.MeshPhysicalMaterial({color:'#c7dbe0',transparent:true,opacity:.12,roughness:.16,depthWrite:false});mats.push(glass);mesh(dial,'Gauge_Glass',cached('gaugeglass',()=>new T.CircleGeometry(.106,32)),glass,[0,0,.062]);
   for(let j=0;j<=10;j++){const a=(-.75+j*.15)*Math.PI;const tick=box(dial,'Gauge_Tick',[Math.sin(a)*.086,Math.cos(a)*.086,.035],[.008,.018,.005],cream,.001);tick.rotation.z=-a;}
   const needle=group(dial,'Needle_Pivot',[0,0,.042]);needle.rotation.z=-.75*Math.PI;box(needle,'Gauge_Needle',[0,.039,0],[.006,.078,.006],i===0?cream:red,.001);cylinder(dial,'Needle_Hub',[0,0,.049],.012,.008,metal).rotation.x=Math.PI/2;
   const c=document.createElement('canvas');c.width=256;c.height=128;const ctx=c.getContext('2d')!;ctx.fillStyle='#111819';ctx.fillRect(0,0,256,128);ctx.fillStyle='#eeeecc';ctx.textAlign='center';ctx.font='38px sans-serif';ctx.fillText(i===0?'0 km/h':'DEMO',128,70);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;textures.push(t);const m=new T.MeshBasicMaterial({map:t});mats.push(m);mesh(dial,'Gauge_Unit',cached('unit',()=>new T.PlaneGeometry(.10,.04)),m,[0,-.05,.039]).scale.x=-1;
  }
  for(let j=0;j<6;j++){const sw=group(gauges,'Rotary_Switch',[.02,-.28-Math.floor(j/2)*.12,(j%2-.5)*.13]);cylinder(sw,'Switch_Bezel',[0,0,0],.037,.035,metal).rotation.z=Math.PI/2;box(sw,'Black_Rotary_Grip',[.025,0,0],[.025,.067,.024],black);box(sw,'Indicator_Stripe',[.04,0,0],[.008,.041,.008],j===0?red:yellow,.001);}
  const phone=group(controlsRoot,'Telephone',[-9.91,2.86,-.40]);box(phone,'Telephone_Cradle',[0,0,0],[.13,.033,.24],black);box(phone,'Handset_Bridge',[0,.046,0],[.05,.055,.18],black,.02);for(const z of [-.105,.105])box(phone,'Handset_End',[0,.027,z],[.10,.078,.075],black,.023);
  const points=Array.from({length:145},(_,i)=>new T.Vector3(-9.83+i*.002,2.83+Math.sin(i/144*Math.PI*24)*.019,-.59+Math.cos(i/144*Math.PI*24)*.019));mesh(phone,'Coiled_Cord',cached('cord',()=>new T.TubeGeometry(new T.CatmullRomCurve3(points),144,.004,5,false)),black).position.sub(phone.position);
  const chair=group(controlsRoot,'Driver_Chair',[-8.97,1.2,0]);cylinder(chair,'Chair_Pedestal',[0,.2,0],.085,.4,metal);box(chair,'Chair_Base',[0,.03,0],[.43,.05,.43],black,.025);box(chair,'Blue_Seat',[0,.48,0],[.42,.13,.45],blue,.05);box(chair,'Blue_Backrest',[.19,.81,0],[.09,.59,.43],blue,.045);for(const z of [-.27,.27])box(chair,'Armrest',[0,.71,z],[.31,.06,.047],black,.02);
  box(controlsRoot,'Upper_Monitor_Bracket',[-9.91,3.29,.50],[.07,.24,.08],metal);screen(controlsRoot,'Upper_Screen',[-9.855,3.44,.44],.40,.24,'upper');
  for(const z of [-1.26,1.26])box(root,'Cab_Interior_Sill',[-9.35,1.85,z],[1.33,.09,.11],cream);
  root.add(chair);chair.position.set(-9.04,1.08,-.89);
  box(root,'Emergency_Access_Clear_Zone',[-9.38,1.186,0],[2.18,.012,.82],black,.005);for(const z of [-.395,.395])box(root,'Emergency_Access_Edge',[-9.38,1.195,z],[2.18,.008,.022],yellow,.002);
  box(root,'Open_Service_Side_Panel',[-9.38,2.30,1.18],[1.20,1.58,.08],cream,.025);
 }
 // Passenger amenities use the same demonstration data, without claiming a real route map.
 for(const name of ['Car_Front','Car_Middle','Car_Rear']){
  const car=train.getObjectByName(name)!;const amenity=group(car,'Passenger_Amenities');roots.push(amenity);
  for(const side of [-1,1]){const pid=screen(amenity,'PID_Display',[-.7,3.18,side*1.30],.76,.34,'pid');pid.rotation.set(0,side===-1?0:Math.PI,0);for(const x of [-6.6,-1.85,2.9,7.65]){const route=screen(amenity,'DRMD_Reference_Display',[x,3.35,side*1.31],1.35,.27,'route');route.rotation.set(0,side===-1?0:Math.PI,0);}}
  if(name!=='Car_Front')continue;const restraint=group(amenity,'Wheelchair_Restraint',[.5,1.6,1.27]);box(restraint,'Restraint_Mount',[0,0,0],[.23,.3,.08],metal);for(const x of [-.07,.07]){box(restraint,'Belt_Reel',[x,0,-.06],[.055,.17,.07],black);box(restraint,'Securing_Belt',[x,-.17,-.075],[.022,.23,.015],black);}
 }
 document.fonts.load('600 64px "Noto Sans Thai"','สถานีตัวอย่าง').catch(()=>[]).then(()=>document.fonts.ready).then(()=>ready=true);
 return {update(state:ExplorerState,display:DisplaySettings,doorProgress:number){
  if(!ready)return;const doorLabel=doorProgress>.999?'เปิด / OPEN':doorProgress<.001?'ปิด / CLOSED':state.doors?'กำลังเปิด / OPENING':'กำลังปิด / CLOSING';const key=JSON.stringify([doorLabel,state.cabinLights,display.thai,display.english,display.run,pidReady,drmdReady]);if(key===last)return;last=key;
  channels.forEach(c=>{const ctx=c.canvas.getContext('2d')!;ctx.fillStyle='#10242c';ctx.fillRect(0,0,1024,512);
   if(c.kind==='route'&&drmdReady){ctx.drawImage(drmdImage,0,0,1024,512);ctx.fillStyle='rgba(0,0,0,.68)';ctx.fillRect(0,464,1024,48);ctx.fillStyle='#ffad36';ctx.font='bold 22px sans-serif';ctx.fillText('DRMD PHOTO REFERENCE · OTHER LINE',24,496);c.texture.needsUpdate=true;return;}
   if(c.kind==='pid'&&pidReady){ctx.fillStyle='#05070a';ctx.fillRect(0,0,1024,512);const scale=Math.min(1024/referenceImage.width,448/referenceImage.height),dw=referenceImage.width*scale,dh=referenceImage.height*scale;ctx.drawImage(referenceImage,(1024-dw)/2,(448-dh)/2,dw,dh);ctx.fillStyle='rgba(0,0,0,.82)';ctx.fillRect(0,448,1024,64);ctx.fillStyle='#ffad36';ctx.font='bold 25px sans-serif';ctx.fillText('PID REFERENCE · OTHER LINE',28,488);c.texture.needsUpdate=true;return;}
   ctx.fillStyle='#ffa83d';ctx.font='bold 52px "Noto Sans Thai",Tahoma,sans-serif';ctx.fillText('DEMO',38,72);ctx.fillStyle='#ecf2e6';ctx.font='44px "Noto Sans Thai",Tahoma,sans-serif';const lines=c.kind==='doors'?['ประตูขบวน 3 ตู้',`01 · 02 · 03  ${doorLabel}`,`ไฟภายใน ${state.cabinLights?'ON':'OFF'}`]:c.kind==='route'?['กำลังโหลดภาพอ้างอิง DRMD']:c.kind==='pid'?['กำลังโหลดภาพอ้างอิง PID']:c.kind==='radio'?['RADIO · DEMO']:c.kind==='small'?['0 km/h','สถานะจำลอง']:c.kind==='upper'?['CAB MONITOR','ไม่มีภาพกล้องจริง']:[display.thai,display.english,`RUN ${display.run}   ·   0 km/h`];lines.forEach((l,i)=>ctx.fillText(l,38,175+i*110,950));c.texture.needsUpdate=true;
  });
 },snapshot:()=>({cabs:2,screens:channels.length,textures:textures.length,pidReference:pidReady?'loaded':'loading',drmdReference:drmdReady?'loaded':'loading',sharedState:last}),dispose(){referenceImage.onload=null;referenceImage.src='';drmdImage.onload=null;drmdImage.src='';roots.forEach(r=>r.removeFromParent());geos.forEach(g=>g.dispose());mats.forEach(m=>m.dispose());textures.forEach(t=>t.dispose());}};
}

