import * as T from 'three';

export const SAFETY_INFO=[
 {id:'Passenger_Alarm',th:'ปุ่มติดต่อพนักงาน',en:'Passenger alarm / intercom',description:'อุปกรณ์สำหรับแจ้งเหตุหรือติดต่อพนักงาน มีปุ่มและช่องลำโพง แยกจากชุดปลดล็อกประตู',note:'อ้างอิงแผงโลหะและปุ่มวงแหวนเหลืองในภาพ รายละเอียดข้อความเล็กอ่านไม่ชัด'},
 {id:'Emergency_Door_Release',th:'ชุดปลดล็อกประตูฉุกเฉิน',en:'Emergency door release',description:'อุปกรณ์สำหรับปลดล็อกประตูในกรณีฉุกเฉิน แสดงกล่อง ฝาครอบ และมือจับแยกชิ้น',note:'อ้างอิงกล่องฝาครอบใสและป้ายแดงในภาพ ไม่จำลองขั้นตอนปลดล็อก'},
 {id:'Fire_Extinguisher',th:'ถังดับเพลิง',en:'Fire extinguisher',description:'อุปกรณ์สำหรับระงับเพลิง มีตัวถัง วาล์ว สายฉีด และขายึดในจุดจัดเก็บ',note:'ภาพแสดงตำแหน่งจัดเก็บใต้เบาะ ตัวถังและวาล์วที่มองไม่เห็นใช้รูปทรงทั่วไป'},
 {id:'CCTV_Camera',th:'กล้องวงจรปิด',en:'CCTV camera',description:'กล้องโดมจำลองสำหรับมองพื้นที่ทางเดิน ติดตั้ง 4 ตัวตามแนวกึ่งกลางของแต่ละตู้ และเพิ่มในห้องคนขับหัว–ท้ายอีกห้องละ 1 ตัว',note:'อ้างอิงรูปลักษณ์กล้องจากภาพ BEM ตำแหน่งเป็นการจำลอง ไม่มีการบันทึกภาพหรือเข้าถึงกล้องของผู้ใช้'}
];

export interface SafetyItem {id:string;type:number;car:number;group:T.Group;anchor:T.Object3D;view:T.Vector3;location:string;}

export function installSafety(train:T.Group){
 const items:SafetyItem[]=[],geos:T.BufferGeometry[]=[],mats:T.Material[]=[],textures:T.Texture[]=[];
 const mat=(color:string,metalness=.1)=>{const m=new T.MeshStandardMaterial({color,metalness,roughness:.43});mats.push(m);return m;};
 const steel=mat('#b9c1c6',.7),red=mat('#b62424'),cream=mat('#e4e4da'),black=mat('#18202a'),yellow=mat('#e8b829');
 const clear=new T.MeshPhysicalMaterial({color:'#b6d7da',transparent:true,opacity:.19,depthWrite:false,roughness:.2});mats.push(clear);
 function mesh(parent:T.Object3D,name:string,geo:T.BufferGeometry,m:T.Material,p:number[]=[0,0,0]){geos.push(geo);const o=new T.Mesh(geo,m);o.name=name;o.position.set(p[0],p[1],p[2]);o.castShadow=true;parent.add(o);return o;}
 const box=(g:T.Object3D,n:string,p:number[],s:number[],m:T.Material)=>mesh(g,n,new T.BoxGeometry(s[0],s[1],s[2]),m,p);
 const cyl=(g:T.Object3D,n:string,p:number[],r:number,h:number,m:T.Material)=>mesh(g,n,new T.CylinderGeometry(r,r,h,20),m,p);
 function label(g:T.Group,text:string,y:number,w=.3){const canvas=document.createElement('canvas');canvas.width=512;canvas.height=112;const c=canvas.getContext('2d')!;c.fillStyle='#a91620';c.fillRect(0,0,512,112);c.fillStyle='white';c.font='bold 32px sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(text,256,56,484);const texture=new T.CanvasTexture(canvas);texture.colorSpace=T.SRGBColorSpace;textures.push(texture);const m=new T.MeshBasicMaterial({map:texture,toneMapped:false});mats.push(m);box(g,'Function_Label',[0,y,.079],[w,.072,.004],m);}
 function camera(g:T.Group){cyl(g,'CCTV_Base',[0,.01,0],.15,.1,cream);const dome=mesh(g,'Dome_Cover',new T.SphereGeometry(.124,24,12,0,Math.PI*2,Math.PI/2,Math.PI/2),clear,[0,-.035,0]);dome.renderOrder=3;mesh(g,'Camera_Lens',new T.SphereGeometry(.053,16,10),black,[0,-.066,.027]);}
 const names=['Car_Front','Car_Middle','Car_Rear'];
 names.forEach((name,ci)=>{
  const car=train.getObjectByName(name)!,root=new T.Group();root.name='Safety_Equipment';car.add(root);
  const fixed=[
   {type:0,p:[-7.69,2.7,-1.29],build:(g:T.Group)=>{box(g,'Mounting_Backplate',[0,0,-.06],[.32,.49,.085],steel);label(g,'CONTACT STAFF',.145);const ring=cyl(g,'Yellow_Button_Ring',[0,-.12,.023],.045,.022,yellow);ring.rotation.x=Math.PI/2;const button=cyl(g,'Call_Button',[0,-.12,.04],.031,.02,black);button.rotation.x=Math.PI/2;for(let j=0;j<6;j++)box(g,'Speaker_Grille',[0,.04-j*.014,.001],[.17,.005,.012],black);}},
   {type:1,p:[-5.64,2.93,-1.29],build:(g:T.Group)=>{box(g,'Jamb_Mounting_Spacer',[0,0,-.105],[.25,.49,.13],cream);box(g,'Mounting_Backplate',[0,0,-.06],[.25,.49,.085],steel);box(g,'Red_Label_Back',[0,.06,.005],[.20,.24,.016],red);box(g,'Release_Handle',[0,-.07,.025],[.12,.026,.043],black);box(g,'Transparent_Cover',[0,.01,.062],[.215,.33,.018],clear);for(const x of [-.117,.117])box(g,'Cover_Hinge',[x,.08,.045],[.015,.08,.025],steel);label(g,'DOOR RELEASE',.197,.23);}},
   {type:2,p:[-8.04,1.67,-1.12],build:(g:T.Group)=>{box(g,'Storage_Backplate',[0,0,-.19],[.48,.93,.13],cream);box(g,'Mounting_Base',[0,-.445,-.015],[.42,.04,.32],steel);cyl(g,'Red_Cylinder',[0,-.055,0],.118,.57,red);mesh(g,'Shoulder',new T.SphereGeometry(.118,20,12),red,[0,.23,0]).scale.set(1,.55,1);cyl(g,'Valve',[0,.32,0],.031,.13,steel);mesh(g,'Safety_Pin_Ring',new T.TorusGeometry(.022,.004,6,16),steel,[-.044,.355,.02]);box(g,'Valve_Lever',[.035,.385,0],[.16,.022,.05],black);for(const y of [-.2,.13])box(g,'Bracket',[0,y,-.125],[.3,.035,.07],steel);const path=new T.CatmullRomCurve3([new T.Vector3(.05,.34,0),new T.Vector3(.18,.23,.06),new T.Vector3(.17,-.2,.07)]);mesh(g,'Hose',new T.TubeGeometry(path,24,.016,7,false),black);label(g,'FIRE EXTINGUISHER',.47,.45);}}
  ];
  fixed.forEach(({type,p,build})=>{const g=new T.Group();g.name=SAFETY_INFO[type].id;g.position.fromArray(p);root.add(g);build(g);for(const x of [-.12,.12])for(const y of [-.2,.2]){const screw=cyl(g,'Mount_Screw',[x,y,-.009],.011,.008,black);screw.rotation.x=Math.PI/2;}const anchor=new T.Object3D();anchor.position.z=.14;g.add(anchor);const worldX=ci===2?-p[0]:p[0];items.push({id:`${ci}-${SAFETY_INFO[type].id}`,type,car:ci,group:g,anchor,view:new T.Vector3((ci-1)*20.6+worldX+.45,2.64,0),location:`ตู้ ${ci+1}`});});
  [[-.20,-.20],[.20,-.20],[-.20,.20],[.20,.20]].forEach(([x,z],n)=>{const g=new T.Group();g.name=`CCTV_Camera_${n+1}`;g.position.set(x,3.455,z);root.add(g);camera(g);const anchor=new T.Object3D();anchor.position.y=-.13;g.add(anchor);const worldX=ci===2?-x:x;items.push({id:`${ci}-CCTV_Camera-${n+1}`,type:3,car:ci,group:g,anchor,view:new T.Vector3((ci-1)*20.6+worldX+.55,2.64,z),location:`ตู้ ${ci+1} · กล้อง ${n+1} · ชุดกึ่งกลาง 2×2`});});
 });
 [{name:'Car_Front',car:0},{name:'Car_Rear',car:2}].forEach(({name,car})=>{const root=train.getObjectByName(name)!.getObjectByName('Safety_Equipment')!;const g=new T.Group();g.name='Cab_CCTV_Camera';g.position.set(-9.18,3.5,0);root.add(g);camera(g);const anchor=new T.Object3D();anchor.position.y=-.13;g.add(anchor);const worldX=car===2?9.18:-9.18;items.push({id:`${car}-Cab_CCTV_Camera`,type:3,car,group:g,anchor,view:new T.Vector3((car-1)*20.6+worldX+(car===2?-.55:.55),2.70,0),location:car===0?'ห้องคนขับตู้หัว':'ห้องคนขับตู้ท้าย'});});
 train.updateMatrixWorld(true);
 return {items,dispose(){items.forEach(i=>i.group.removeFromParent());geos.forEach(g=>g.dispose());mats.forEach(m=>m.dispose());textures.forEach(t=>t.dispose());}};
}
