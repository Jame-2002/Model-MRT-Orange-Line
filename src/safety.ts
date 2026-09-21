import * as T from 'three';
export const SAFETY_INFO=[
 {id:'Passenger_Alarm',th:'ปุ่มติดต่อพนักงาน',en:'Passenger alarm / intercom',description:'อุปกรณ์สำหรับแจ้งเหตุหรือติดต่อพนักงาน มีปุ่มและช่องลำโพง แยกจากชุดปลดล็อกประตู',note:'อ้างอิงแผงโลหะและปุ่มวงแหวนเหลืองในภาพ รายละเอียดข้อความเล็กอ่านไม่ชัด'},
 {id:'Emergency_Door_Release',th:'ชุดปลดล็อกประตูฉุกเฉิน',en:'Emergency door release',description:'อุปกรณ์สำหรับปลดล็อกประตูในกรณีฉุกเฉิน แสดงกล่อง ฝาครอบ และมือจับแยกชิ้น',note:'อ้างอิงกล่องฝาครอบใสและป้ายแดงในภาพ ไม่จำลองขั้นตอนปลดล็อก'},
 {id:'Emergency_Stop',th:'อุปกรณ์หยุดรถฉุกเฉิน',en:'Emergency stop',description:'อุปกรณ์แจ้งหรือสั่งหยุดรถในเหตุฉุกเฉินตามระบบของผู้ให้บริการ แยกจากปุ่มติดต่อพนักงาน',note:'อ้างอิงภาพแผงใต้ป้ายสีเขียว รูปร่างมือจับและรายละเอียดกลไกประมาณขึ้น'},
 {id:'Fire_Extinguisher',th:'ถังดับเพลิง',en:'Fire extinguisher',description:'อุปกรณ์สำหรับระงับเพลิง มีตัวถัง วาล์ว สายฉีด และขายึดในจุดจัดเก็บ',note:'ภาพแสดงตำแหน่งจัดเก็บใต้เบาะ ตัวถังและวาล์วที่มองไม่เห็นใช้รูปทรงทั่วไป'},
 {id:'Emergency_Ventilation_Window',th:'หน้าต่างระบายอากาศฉุกเฉิน',en:'Emergency ventilation window',description:'ส่วนหน้าต่างที่จัดไว้เพื่อระบายอากาศในสถานการณ์ฉุกเฉิน แยกบาน กรอบ และจุดปลดล็อก',note:'อ้างอิงแถบบานหน้าต่างและป้ายเหนือกระจก ไม่มีหลักฐานยืนยันกลไก จึงไม่มีการเปิดสาธิต'},
 {id:'Evacuation_Ladder',th:'บันไดอพยพ',en:'Evacuation ladder',description:'อุปกรณ์ช่วยในการอพยพ แสดงบันไดพับพร้อมจุดจัดเก็บและสายรัด',note:'ภาพเห็นตำแหน่งจัดเก็บใต้เบาะเท่านั้น รูปแบบบันไดพับและที่ยึดประมาณขึ้น'},
 {id:'Smoke_Detector',th:'อุปกรณ์ตรวจจับควัน',en:'Smoke detector',description:'อุปกรณ์ตรวจจับควันภายในห้องโดยสาร มีตัวเรือน ช่องตรวจจับ และไฟแสดงสถานะจำลอง',note:'อ้างอิงตัวเรือนกลมสีอ่อนบนเพดาน ช่องและไฟย่อยเป็นรายละเอียดประมาณ'},
 {id:'CCTV_Camera',th:'กล้องวงจรปิด',en:'CCTV camera',description:'กล้องสำหรับสังเกตพื้นที่ประตูและทางเดิน เป็นวัตถุจำลองเท่านั้น ไม่บันทึกภาพหรือเข้าถึงกล้องของผู้ใช้',note:'อ้างอิงกล้องทรงโดมบนฐานกลมจากภาพ'}
];
export interface SafetyItem {id:string;type:number;car:number;group:T.Group;anchor:T.Object3D;view:T.Vector3;}
export function installSafety(train:T.Group){
 const items:SafetyItem[]=[],geos:T.BufferGeometry[]=[],mats:T.Material[]=[],textures:T.Texture[]=[];
 const mat=(color:string,metalness=.1)=>{const m=new T.MeshStandardMaterial({color,metalness,roughness:.43});mats.push(m);return m;};
 const steel=mat('#b9c1c6',.7),red=mat('#b62424'),cream=mat('#e4e4da'),black=mat('#18202a'),yellow=mat('#e8b829'),green=mat('#228467');
 const clear=new T.MeshPhysicalMaterial({color:'#b6d7da',transparent:true,opacity:.19,depthWrite:false,roughness:.2});mats.push(clear);
 function mesh(parent:T.Object3D,name:string,geo:T.BufferGeometry,m:T.Material,p:number[]=[0,0,0]){geos.push(geo);const o=new T.Mesh(geo,m);o.name=name;o.position.set(p[0],p[1],p[2]);o.castShadow=true;parent.add(o);return o;}
 const box=(g:T.Object3D,n:string,p:number[],s:number[],m:T.Material)=>mesh(g,n,new T.BoxGeometry(s[0],s[1],s[2]),m,p);
 const cyl=(g:T.Object3D,n:string,p:number[],r:number,h:number,m:T.Material)=>mesh(g,n,new T.CylinderGeometry(r,r,h,20),m,p);
 function label(g:T.Group,text:string,y:number,w=.3,bg='#a91620'){
  const canvas=document.createElement('canvas');canvas.width=512;canvas.height=112;const c=canvas.getContext('2d')!;c.fillStyle=bg;c.fillRect(0,0,512,112);c.fillStyle='white';c.font='bold 32px sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(text,256,56,484);const texture=new T.CanvasTexture(canvas);texture.colorSpace=T.SRGBColorSpace;textures.push(texture);const m=new T.MeshBasicMaterial({map:texture,toneMapped:false});mats.push(m);box(g,'Function_Label',[0,y,.079],[w,.072,.004],m);
 }
 ['Car_Front','Car_Middle','Car_Rear'].forEach((name,ci)=>{
  const car=train.getObjectByName(name)!,root=new T.Group();root.name='Safety_Equipment';car.add(root);
  const positions=[[-7.69,2.7,-1.29],[-5.64,2.93,-1.29],[-8.14,2.61,-1.29],[-8.04,1.67,-1.12],[-5.05,2.96,-1.405],[-8.02,1.83,1.22],[-6.6,3.455,0],[-7.4,3.455,.64]];
  for(let i=0;i<8;i++){
   const g=new T.Group();g.name=SAFETY_INFO[i].id;g.position.fromArray(positions[i]);if(i===5)g.rotation.y=Math.PI;root.add(g);
   if(i===1)box(g,'Jamb_Mounting_Spacer',[0,0,-.105],[.25,.49,.13],cream);if(i<3){box(g,'Mounting_Backplate',[0,0,-.06],[i===1?.25:.32,.49,.085],steel);for(const x of [-.12,.12])for(const y of [-.2,.2]){const screw=cyl(g,'Mount_Screw',[x,y,-.009],.011,.008,black);screw.rotation.x=Math.PI/2;}}
   if(i===0){label(g,'CONTACT STAFF',.145);const ring=cyl(g,'Yellow_Button_Ring',[0,-.12,.023],.045,.022,yellow);ring.rotation.x=Math.PI/2;const button=cyl(g,'Call_Button',[0,-.12,.04],.031,.02,black);button.rotation.x=Math.PI/2;for(let j=0;j<6;j++)box(g,'Speaker_Grille',[0,.04-j*.014,.001],[.17,.005,.012],black);}
   if(i===1){box(g,'Red_Label_Back',[0,.06,.005],[.20,.24,.016],red);box(g,'Release_Handle',[0,-.07,.025],[.12,.026,.043],black);box(g,'Transparent_Cover',[0,.01,.062],[.215,.33,.018],clear);for(const x of [-.117,.117])box(g,'Cover_Hinge',[x,.08,.045],[.015,.08,.025],steel);label(g,'DOOR RELEASE',.197,.23);}
   if(i===2){label(g,'EMERGENCY STOP',.15,.30,'#166344');box(g,'Recess',[0,-.06,0],[.12,.20,.023],black);box(g,'Stop_Control',[0,-.035,.039],[.044,.12,.045],red);box(g,'Stop_Handle',[0,-.08,.064],[.12,.035,.034],black);}
   if(i===3){box(g,'Storage_Backplate',[0,0,-.19],[.48,.93,.13],cream);box(g,'Mounting_Base',[0,-.445,-.015],[.42,.04,.32],steel);cyl(g,'Red_Cylinder',[0,-.055,0],.118,.57,red);mesh(g,'Shoulder',new T.SphereGeometry(.118,20,12),red,[0,.23,0]).scale.set(1,.55,1);cyl(g,'Valve',[0,.32,0],.031,.13,steel);mesh(g,'Safety_Pin_Ring',new T.TorusGeometry(.022,.004,6,16),steel,[-.044,.355,.02]);box(g,'Valve_Lever',[.035,.385,0],[.16,.022,.05],black);for(const y of [-.2,.13])box(g,'Bracket',[0,y,-.125],[.3,.035,.07],steel);const path=new T.CatmullRomCurve3([new T.Vector3(.05,.34,0),new T.Vector3(.18,.23,.06),new T.Vector3(.17,-.2,.07)]);mesh(g,'Hose',new T.TubeGeometry(path,24,.016,7,false),black);label(g,'FIRE EXTINGUISHER',.47,.45);}
   if(i===4){for(const y of [-.2,.2])box(g,'Ventilation_Frame',[0,y,0],[1.35,.025,.025],steel);for(const x of [-.66,.66])box(g,'Ventilation_Frame',[x,0,0],[.028,.4,.025],steel);box(g,'Ventilation_Sash',[0,0,.019],[1.29,.36,.014],clear);for(const x of [-.46,.46])box(g,'Release_Latch',[x,.13,.043],[.1,.035,.024],red);label(g,'VENTILATION',.285,.55,'#166344');}
   if(i===5){box(g,'Ladder_Storage_Rack',[0,0,-.10],[.56,1.27,.13],cream);for(const x of [-.21,.21])box(g,'Folded_Side_Rail',[x,0,0],[.035,1.19,.055],steel);for(let y=-.5;y<=.51;y+=.2)box(g,'Ladder_Rung',[0,y,.014],[.43,.034,.07],steel);for(const x of [-.21,.21])cyl(g,'Folding_Hinge',[x,0,.025],.043,.055,black).rotation.x=Math.PI/2;for(const y of [-.39,.39])box(g,'Securing_Strap',[0,y,.065],[.51,.047,.018],black);label(g,'EVACUATION LADDER',.73,.55,'#166344');}
   if(i===6){cyl(g,'Ceiling_Base',[0,.015,0],.125,.09,cream);cyl(g,'Detector_Housing',[0,-.044,0],.098,.04,cream);for(let j=0;j<12;j++){const a=j*Math.PI/6;const vent=box(g,'Sensing_Vent',[Math.cos(a)*.084,-.065,Math.sin(a)*.084],[.029,.012,.012],black);vent.rotation.y=-a;}const led=mat('#4de87a');(led as T.MeshStandardMaterial).emissive.set('#27864d');mesh(g,'Status_LED',new T.SphereGeometry(.009,8,6),led,[.045,-.073,0]);}
   if(i===7){cyl(g,'CCTV_Base',[0,.01,0],.15,.1,cream);const dome=mesh(g,'Dome_Cover',new T.SphereGeometry(.124,24,12,0,Math.PI*2,Math.PI/2,Math.PI/2),clear,[0,-.035,0]);dome.renderOrder=3;mesh(g,'Camera_Lens',new T.SphereGeometry(.053,16,10),black,[0,-.066,.027]);}
   const anchor=new T.Object3D();anchor.position.set(0,i>=6?-.13:0,i>=6?0:.14);g.add(anchor);const worldX=ci===2?-positions[i][0]:positions[i][0];items.push({id:`${ci}-${SAFETY_INFO[i].id}`,type:i,car:ci,group:g,anchor,view:new T.Vector3((ci-1)*20.6+worldX+.45,2.64,0)});
  }
 });
 train.updateMatrixWorld(true);
 return {items,dispose(){items.forEach(i=>i.group.removeFromParent());geos.forEach(g=>g.dispose());mats.forEach(m=>m.dispose());textures.forEach(t=>t.dispose());}};
}
