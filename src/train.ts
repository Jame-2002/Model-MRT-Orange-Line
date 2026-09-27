import * as T from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {TRAIN as C} from './config';
import {nosePanel,noseX} from './nose-geometry';

export interface DoorLeaf {group:T.Group; closed:number; direction:number; side:number;}
export interface TrainModel {root:T.Group; doors:DoorLeaf[]; cutParts:T.Group[]; cabinLights:T.PointLight[]; lightMaterial:T.MeshStandardMaterial; detailGroups:T.Group[]; seatCount:number; seatsPerRow:number; seatRowsPerSide:number; dispose:()=>void;}

export function buildTrain():TrainModel {
 const root=new T.Group();root.name='Train';const doors:DoorLeaf[]=[];const cutParts:T.Group[]=[];const detailGroups:T.Group[]=[];const cabinLights:T.PointLight[]=[];let seatCount=0;
 const geos=new Map<string,T.BufferGeometry>();const materials:T.Material[]=[];
 const mat=(name:string,color:string,metalness:number,roughness:number)=>{const m=new T.MeshStandardMaterial({color,metalness,roughness});m.name=name;materials.push(m);return m;};
 const orange=new T.MeshPhysicalMaterial({color:C.colors.orange,metalness:.18,roughness:.21,clearcoat:.95,clearcoatRoughness:.11,ior:1.48});orange.name='Orange_Paint';materials.push(orange);
 const white=new T.MeshPhysicalMaterial({color:C.colors.body,metalness:.35,roughness:.3,clearcoat:.42,clearcoatRoughness:.2});white.name='White_Metal';materials.push(white);
 const cream=new T.MeshPhysicalMaterial({color:C.colors.interior,metalness:.02,roughness:.46,clearcoat:.18,clearcoatRoughness:.28});cream.name='Interior_Panels';materials.push(cream);
 const steel=new T.MeshPhysicalMaterial({color:C.colors.steel,metalness:.94,roughness:.18,clearcoat:.15});steel.name='Stainless_Steel';materials.push(steel);
 const black=mat('Black_Rubber',C.colors.rubber,.04,.73),under=mat('Undercarriage','#303940',.68,.42);
 const red=new T.MeshPhysicalMaterial({color:C.colors.seats,metalness:.04,roughness:.25,clearcoat:.55,clearcoatRoughness:.2});red.name='Red_Seats';materials.push(red);
 const floor=mat('Green_Floor',C.colors.floor,.06,.56),blue=mat('Accessible_Bay','#1b6ca5',.05,.5);
 const microNormal=new T.TextureLoader().load('/textures/micro-normal.png'),microRough=new T.TextureLoader().load('/textures/micro-roughness.png');for(const t of [microNormal,microRough]){t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(24,4);}for(const m of [floor,red,steel]){m.normalMap=microNormal;m.normalScale.set(.07,.07);m.roughnessMap=microRough;}
 const glass=new T.MeshPhysicalMaterial({name:'Tinted_Glass',color:C.colors.glass,metalness:.08,roughness:.12,transmission:.16,thickness:.025,ior:1.48,transparent:true,opacity:.4,depthWrite:false,side:T.DoubleSide});materials.push(glass);
 const frontglass=new T.MeshPhysicalMaterial({name:'Front_Glass',color:'#06151b',metalness:.16,roughness:.18,clearcoat:.5,clearcoatRoughness:.1});materials.push(frontglass);
 const windGlass=new T.MeshPhysicalMaterial({name:'Windshield_Transparent',color:'#6e9daa',metalness:.03,roughness:.1,transmission:.24,thickness:.035,ior:1.5,transparent:true,opacity:.48,depthWrite:false,side:T.DoubleSide,clearcoat:.45,clearcoatRoughness:.08});materials.push(windGlass);
 const lamp=mat('Light_Diffuser','#f2f7ff',0,.29);lamp.emissive.set('#e8f5ff');lamp.emissiveIntensity=2;
 const frontlamp=mat('Headlight','#dceaff',.1,.19);frontlamp.emissive.set('#b9d6ff');frontlamp.emissiveIntensity=1.2;
 const group=(name:string,parent:T.Object3D)=>{const g=new T.Group();g.name=name;parent.add(g);return g;};
 function cached(key:string,fn:()=>T.BufferGeometry){if(!geos.has(key))geos.set(key,fn());return geos.get(key)!;}
 function mesh(g:T.Object3D,name:string,geo:T.BufferGeometry,m:T.Material,p:number[]=[0,0,0]){const o=new T.Mesh(geo,m);o.name=name;o.position.set(p[0],p[1],p[2]);o.castShadow=m!==glass;o.receiveShadow=true;if(m===glass)o.renderOrder=2;g.add(o);return o;}
 function box(g:T.Object3D,name:string,p:number[],s:number[],m:T.Material,r=.016){const key=`box:${s.join(',')}:${r}`;return mesh(g,name,cached(key,()=>r?new RoundedBoxGeometry(s[0],s[1],s[2],1,Math.min(r,...s.map(x=>x/3))):new T.BoxGeometry(...s as [number,number,number])),m,p);}
 function rod(g:T.Object3D,name:string,a:number[],b:number[],r:number,m:T.Material,n=10){const av=new T.Vector3(...a as [number,number,number]),bv=new T.Vector3(...b as [number,number,number]);const d=bv.sub(av);const o=mesh(g,name,cached(`c:${r}:${d.length().toFixed(4)}:${n}`,()=>new T.CylinderGeometry(r,r,d.length(),n)),m,av.addScaledVector(d,.5).toArray());o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());return o;}
 function tubeGeo(points:number[][],radius:number,closed=false){const key=`tube:${JSON.stringify(points)}:${radius}:${closed}`;return cached(key,()=>new T.TubeGeometry(new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p as [number,number,number])),closed,'centripetal'),Math.max(24,points.length*3),radius,7,closed));}
 function tube(g:T.Object3D,name:string,p:number[][],r:number,m:T.Material){return mesh(g,name,tubeGeo(p,r),m);}
 function profile(poly:number[][],depth:number,bevel=.015){const key=`profile:${JSON.stringify(poly)}:${depth}:${bevel}`;return cached(key,()=>{const shape=new T.Shape(poly.map(p=>new T.Vector2(p[0],p[1])));const geo=new T.ExtrudeGeometry(shape,{depth,bevelEnabled:bevel>0,bevelThickness:bevel,bevelSize:bevel,bevelSegments:3,steps:8,curveSegments:16});geo.translate(0,0,-depth/2);return geo;});}
 function roundRect(w:number,h:number,r:number){const shape=new T.Shape();shape.moveTo(-w/2+r,-h/2);shape.lineTo(w/2-r,-h/2);shape.quadraticCurveTo(w/2,-h/2,w/2,-h/2+r);shape.lineTo(w/2,h/2-r);shape.quadraticCurveTo(w/2,h/2,w/2-r,h/2);shape.lineTo(-w/2+r,h/2);shape.quadraticCurveTo(-w/2,h/2,-w/2,h/2-r);shape.lineTo(-w/2,-h/2+r);shape.quadraticCurveTo(-w/2,-h/2,-w/2+r,-h/2);return shape.getPoints(8).map(v=>[v.x,v.y]);}
 // Curved frontal shell: concentric surface rings with compound curvature, closed back.
 function face(g:T.Group,name:string,poly:number[][],m:T.Material,offset:number){
  const n=poly.length,rings=7,verts:number[]=[],idx:number[]=[];const cy=poly.reduce((a,p)=>a+p[1],0)/n,cz=poly.reduce((a,p)=>a+p[0],0)/n;
  for(let back=0;back<2;back++)for(let j=0;j<=rings;j++){const f=Math.max(.001,j/rings);for(const p of poly){const z=cz+(p[0]-cz)*f,y=cy+(p[1]-cy)*f;verts.push(-10.55+.2*(y-1.05)+.1*(z/1.5)**2+.035*(y-2.5)**2+offset+back*.045,y,z);}}
  const layer=(rings+1)*n;
  for(let back=0;back<2;back++)for(let j=0;j<rings;j++)for(let i=0;i<n;i++){const a=back*layer+j*n+i,b=back*layer+j*n+(i+1)%n,c=b+n,d=a+n;if(back)idx.push(a,c,b,a,d,c);else idx.push(a,b,c,a,c,d);}
  for(let i=0;i<n;i++){const a=rings*n+i,b=rings*n+(i+1)%n;idx.push(a,b,b+layer,a,b+layer,a+layer);idx.push(i,(i+1)%n,(i+1)%n+layer,i,(i+1)%n+layer,i+layer);}
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(verts,3));geo.setIndex(idx);geo.computeVertexNormals();geos.set(name+geos.size,geo);return mesh(g,name,geo,m);
 }
 function ring(g:T.Group,name:string,outer:number[][],inner:number[][],m:T.Material,offset:number){const v:number[]=[],idx:number[]=[],n=outer.length;for(const depth of [0,.045])for(const poly of [outer,inner])for(const [z,y]of poly)v.push(-10.55+.2*(y-1.05)+.10*(z/1.5)**2+.035*(y-2.5)**2+offset+depth,y,z);for(let i=0;i<n;i++){const j=(i+1)%n;idx.push(i,j,n+j,i,n+j,n+i,2*n+i,3*n+j,2*n+j,2*n+i,3*n+i,3*n+j,i,2*n+i,2*n+j,i,2*n+j,j,n+i,n+j,3*n+j,n+i,3*n+j,3*n+i);}const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(v,3));geo.setIndex(idx);geo.computeVertexNormals();geos.set(name,geo);return mesh(g,name,geo,m);}
 const seatProfile=[[.7,1.64],[.76,1.59],[1.23,1.57],[1.33,1.68],[1.34,2.19],[1.29,2.23],[1.25,2.17],[1.24,1.76],[1.17,1.69],[.81,1.71]];
 const seatGeo=profile(seatProfile,.455,.019).clone();seatGeo.rotateY(Math.PI/2);const seatV=seatGeo.attributes.position;for(let i=0;i<seatV.count;i++){const curve=Math.max(0,1-(seatV.getX(i)/.247)**2);if(seatV.getY(i)<1.79)seatV.setY(i,seatV.getY(i)-.024*curve);else seatV.setZ(i,seatV.getZ(i)-.032*curve);}seatGeo.computeVertexNormals();geos.set('Seat_Mould',seatGeo);
 const handleGeo=tubeGeo([[0,0,0],[0,-.12,-.055],[0,-.27,-.12],[0,-.36,-.1],[0,-.395,0],[0,-.36,.1],[0,-.27,.12],[0,-.12,.055]],.017,true);
 function instance(g:T.Group,name:string,geo:T.BufferGeometry,m:T.Material,poses:{p:number[],rot?:number}[]){const ins=new T.InstancedMesh(geo,m,poses.length);ins.name=name;const o=new T.Object3D();poses.forEach((v,i)=>{o.position.set(...v.p as [number,number,number]);o.rotation.y=v.rot||0;o.updateMatrix();ins.setMatrixAt(i,o.matrix);});ins.castShadow=true;ins.receiveShadow=true;ins.computeBoundingSphere();g.add(ins);return ins;}
 const mergeGroups:T.Group[]=[];
 C.centers.forEach((cx,ci)=>{
  const car=group(['Car_Front','Car_Middle','Car_Rear'][ci],root);car.position.x=cx;if(ci===2)car.rotation.y=Math.PI;
  const shellL=group('Body_Left',car),shellR=group('Body_Right',car),roof=group('Roof',car),floorG=group('Floor',car),cab=group('Cab',car),doorG=group('Passenger_Doors',car),seats=group('Seats',car),rails=group('Handrails',car),handles=group('Grab_Handles',car),bogies=group('Bogies',car),wheels=group('Wheels',car),underG=group('Undercarriage',car);
  cutParts.push(roof,ci===2?shellR:shellL); // Always remove world +Z-facing side.
  const start=ci===1?-9.9:-8.55,end=9.9,len=end-start,mid=(start+end)/2;
  box(floorG,'Floor_Structure',[mid,1.055,0],[len,.19,2.89],under);
  box(floorG,'Green_Floor',[mid,1.15,0],[len,.06,2.8],floor);
  for(const s of [-1,1])box(underG,'Side_Sill',[mid,1.22,s*1.47],[len,.16,.09],white);
  for(const x of [-4.8,-2.4,0,2.4,4.8]){box(underG,'Equipment_Box',[x,.68,0],[1.8,.42,1.45],under,.05);for(const s of [-1,1])for(let j=0;j<5;j++)box(underG,'Vent',[x,.53+j*.06,s*.733],[1.5,.015,.018],black,0);}
  for(const x of [-6.9,6.9]){
   box(bogies,'Bogie_Frame',[x,.64,0],[2.85,.27,2.05],under,.055);
   for(const a of [-.93,.93]){
    rod(wheels,'Axle',[x+a,.46,-1.15],[x+a,.46,1.15],.08,under);
    for(const s of [-1,1]){rod(wheels,'Wheel',[x+a,.46,s*1.04-.075],[x+a,.46,s*1.04+.075],.435,steel,24);rod(wheels,'Wheel_Flange',[x+a,.46,s*.95-.022],[x+a,.46,s*.95+.022],.466,under,24);rod(wheels,'Brake_Disc',[x+a,.46,s*.83-.023],[x+a,.46,s*.83+.023],.29,steel,20);box(bogies,'Brake_Caliper',[x+a+.20,.49,s*.84],[.20,.21,.14],under,.025);rod(wheels,'Wheel_Hub',[x+a,.46,s*1.15-.04],[x+a,.46,s*1.15+.04],.24,under,16);box(bogies,'Axle_Box',[x+a,.48,s*1.28],[.24,.22,.19],under,.03);rod(bogies,'Suspension',[x+a,.68,s*.98],[x+a,.99,s*.98],.115,black,12);rod(bogies,'Damper',[x+a-.3,.55,s*1.18],[x+a-.14,.98,s*1.18],.035,steel);}
   }
  }
  if(ci!==1){
   const nose=group('Nose_Aperture_Shell',cab);
   const outer=roundRect(2.94,2.98,.40).map(([z,y])=>[z,y+2.35]);
   const mask=roundRect(2.55,2.74,.22).map(([z,y])=>[z,y+2.46]);
   const exitHole=[[-.48,1.18],[.48,1.18],[.48,3.47],[-.48,3.47]];
   const windows=[-1,1].map(s=>[[s*.51,2.05],[s*1.15,2.23],[s*1.20,3.43],[s*.51,3.43]]);
   const shaped=(name:string,outline:number[][],holes:number[][][],m:T.Material,offset:number)=>{const geo=nosePanel(outline,holes,offset);geos.set(name+ci,geo);return mesh(nose,name,geo,m);};
   shaped('Orange_Nose_Perimeter',outer,[mask],orange,.035);
   // The exit is a real floor-to-header hole through every layer of the nose.
   shaped('Black_Nose_With_Three_Apertures',mask,[exitHole,...windows],frontglass,-.06);
   for(const [i,w]of windows.entries())shaped(i?'Cab_Windshield_Right':'Cab_Windshield_Left',w,[],windGlass,-.072);
   // Destination and train-run displays are installed as independent assemblies.
   for(const s of [-1,1]){
    const sideShape=new T.Shape([[-10.35,.91],[-8.6,1.1],[-8.6,3.74],[-9.91,3.78],[-10.15,3.15]].map(p=>new T.Vector2(...p as [number,number])));sideShape.holes.push(new T.Path([[-9.81,2.04],[-9.52,3.39],[-8.82,3.35],[-8.82,2.04]].map(p=>new T.Vector2(...p as [number,number]))));const sideGeo=cached('cabSideAperture',()=>{const g=new T.ExtrudeGeometry(sideShape,{depth:.07,bevelEnabled:true,bevelThickness:.018,bevelSize:.018,bevelSegments:3});g.translate(0,0,-.035);return g;});mesh(cab,'Cab_Swept_Cheek',sideGeo,orange,[0,0,s*1.37]);mesh(cab,'Cab_Inner_Liner',sideGeo,cream,[0,0,s*1.275]);
    mesh(cab,'Cab_Side_Window',profile([[-9.81,2.04],[-8.82,2.04],[-8.82,3.35],[-9.52,3.39]],.015,.015),windGlass,[0,0,s*1.37]);
    face(cab,'Swept_Lamp_Bezel',[[s*.59,1.63],[s*.93,1.94],[s*1.15,2.21],[s*1.1,1.95],[s*.68,1.64]],steel,-.09);
    face(cab,'Headlamp_LED',[[s*.65,1.69],[s*.96,1.98],[s*1.12,2.17],[s*1.04,1.97]],frontlamp,-.112);
    rod(cab,'Wiper_Base',[noseX(2.18,s*.72,-.13),2.18,s*.72],[noseX(2.18,s*.72,-.09),2.18,s*.72],.035,steel,12);tube(cab,'Wiper',[[noseX(2.18,s*.72,-.14),2.18,s*.72],[noseX(2.72,s*.81,-.14),2.72,s*.81],[noseX(3.28,s*.67,-.14),3.28,s*.67]],.014,black);
    box(cab,'Orange_Skirt',[-10.32,.97,s*1.28],[.23,.52,.3],orange,.07);
    tube(cab,'Coupler_Hose',[[-10.45,.76,s*.4],[-10.8,.29,s*.45],[-11,.27,s*.28],[-11.05,.53,s*.22]],.025,black);
   }
   for(const z of [-.93,.93])box(cab,'Cab_Partition_Side',[-8.57,2.41,z],[.085,2.46,.91],cream);
   box(cab,'Cab_Partition_Header',[-8.57,3.53,0],[.085,.20,.96],cream);
   box(floorG,'Cab_Floor_Structure',[-9.52,1.055,0],[1.97,.19,2.60],under);
   box(floorG,'Cab_Floor',[-9.52,1.15,0],[1.97,.06,2.60],floor,.008);
   box(cab,'Coupler',[-10.76,.68,0],[.92,.21,.21],under,.03);for(const z of [-.20,.20])for(const y of [.55,.83])rod(cab,'Coupler_Bolt',[-11.23,y,z],[-11.19,y,z],.023,under,8);box(cab,'Coupler_Face',[-11.11,.69,0],[.2,.43,.59],steel,.045);box(cab,'Coupler_Socket',[-11.219,.69,0],[.02,.24,.3],black,.035);
   box(roof,'Cab_Roof',[-9.28,3.77,0],[1.5,.22,2.76],orange,.1);
   for(const z of [-.70,.70])box(roof,'Cab_Ceiling_LED',[-9.24,3.645,z],[1.15,.022,.10],lamp,.006);
   const cabLight=new T.PointLight('#e5f0ff',24,3.5,2);cabLight.name='Cab_Interior_Light';cabLight.position.set(-9.20,3.42,0);car.add(cabLight);cabinLights.push(cabLight);
  }
  for(const x of (ci===1?[start,end]:[end])){for(const s of [-1,1])box(floorG,'End_Portal',[x,2.38,s*1.04],[.12,2.38,.7],cream);box(floorG,'Portal_Header',[x,3.4,0],[.15,.36,1.45],cream);}
  const spans:number[][]=[];let cursor=start;for(const x of C.doors){spans.push([cursor,x-C.doorWidth/2]);cursor=x+C.doorWidth/2;}spans.push([cursor,end]);
  const seatPoses:{p:number[],rot:number}[]=[],gripPoses:{p:number[]}[]=[];
  for(const s of [-1,1]){
   const side=s===1?shellL:shellR,windows=group('Windows',side);mergeGroups.push(windows);
   box(side,'Orange_Upper_Band',[mid,3.55,s*1.47],[len,.34,.1],orange,.035);
   box(side,'Interior_Header',[mid,3.39,s*1.37],[len,.35,.06],cream);
   for(const [k,[a,b]] of spans.entries()){
    const center=(a+b)/2,w=b-a;if(k===0){box(side,'Safety_Service_Bay_Panel',[center,2.66,s*1.405],[w,1.38,.105],cream,.018);if(ci===0&&s===1){box(floorG,'Wheelchair_Bay',[center,1.183,.95],[.83,.007,.75],blue,.05);const arc=Array.from({length:22},(_,i)=>[center+.16*Math.cos(i/21*Math.PI*1.7),1.194,.94+.16*Math.sin(i/21*Math.PI*1.7)]);tube(floorG,'Accessibility_Wheel',arc,.017,cream);tube(floorG,'Accessibility_Symbol',[[center-.07,1.195,1.13],[center-.03,1.195,.92],[center+.16,1.195,.9],[center+.25,1.195,.75]],.021,cream);rod(floorG,'Accessibility_Head',[center-.09,1.19,1.23],[center-.09,1.2,1.23],.045,cream);}}
    box(side,'Body_Lower',[center,1.64,s*1.455],[w,.67,.1],white);box(side,'Inner_Wall',[center,1.65,s*1.38],[w,.68,.045],cream);
    for(const xx of [a+.06,b-.06]){box(side,'Window_Pillar',[xx,2.66,s*1.435],[.12,1.37,.145],white);box(side,'Inner_Window_Pillar',[xx,2.66,s*1.35],[.12,1.37,.04],cream);}
    const nwin=w>2?2:1;
    for(let j=0;j<nwin;j++){
     const ww=(w-.21)/nwin-.08,x=a+.105+(j+.5)*(w-.21)/nwin;
     if(ww<.15)continue;
     for(const e of [-1,1]){box(windows,'Window_Frame',[x+e*(ww/2),2.65,s*1.462],[.043,1.23,.048],black,.01);box(windows,'Window_Frame',[x,2.65+e*.595,s*1.462],[ww,.042,.048],black,.01);}
     box(windows,'Glass',[x,2.65,s*1.462],[ww-.04,1.15,.016],glass,.03);
    }
    if(nwin===2)box(side,'Mullion',[center,2.65,s*1.425],[.085,1.24,.15],white);
    if(k!==0) {
     const count=5;
     for(let j=0;j<count;j++){const sx=center+(j-(count-1)/2)*.49;box(seats,'Seat_Base',[sx,1.46,s*1.08],[.47,.22,.43],under,.04);seatPoses.push({p:[sx,0,0],rot:s===1?Math.PI:0});}
     for(const x of [center-count*.245-.06,center+count*.245+.06])box(seats,'Seat_End_Glass',[x,2.02,s*1.08],[.018,.44,.44],glass,.05);
    }
   }
   for(const [di,x] of C.doors.entries()){
    for(const e of [-1,1])box(side,'Door_Jamb',[x+e*.755,2.25,s*1.435],[.05,2.15,.17],black,.014);
    box(floorG,'Door_Threshold',[x,1.197,s*1.4],[1.52,.027,.2],steel,0);
    box(side,'Route_Map_Placeholder',[x,3.4,s*1.328],[1.28,.16,.009],white,.005);
    const pair=group(`Door_Pair_${s}_${di}`,doorG);
    // The door assemblies follow the side during cutaway; panels genuinely slide outwards.
    side.add(pair);
    for(const dir of [-1,1]){
     const leaf=group(`Leaf_${dir}`,pair);leaf.position.set(x+dir*.37,1.22,s*1.47);doors.push({group:leaf,closed:leaf.position.x,direction:dir,side:s});
     box(leaf,'Door_Lower',[0,.37,0],[.725,.74,.06],white);box(leaf,'Door_Upper',[0,1.99,0],[.725,.2,.06],white);
     for(const e of [-1,1])box(leaf,'Door_Stile',[e*.308,1.33,0],[.11,1.13,.06],white);
     for(const e of [-1,1]){box(leaf,'Door_Gasket',[e*.252,1.33,0],[.025,1.1,.074],black,.004);box(leaf,'Door_Gasket',[0,1.33+e*.54,0],[.52,.025,.074],black,.005);}
     box(leaf,'Door_Glass',[0,1.33,0],[.482,1.06,.018],glass,.027);box(leaf,'Edge_Seal',[dir*.358,1.03,0],[.016,2.07,.078],black,.003);mergeGroups.push(leaf);
    }
    rod(rails,'Door_Pole',[x+.98,1.2,s*.81],[x+.98,3.43,s*.81],.023,steel);
   }
   rod(rails,'Overhead_Rail',[start+.2,3.23,s*.66],[end-.2,3.23,s*.66],.024,steel);
   for(let x=start+.5;x<end-.25;x+=.73){gripPoses.push({p:[x,3.19,s*.66]});rod(rails,'Rail_Mount',[x,3.23,s*.66],[x,3.57,s*.66],.015,steel,8);}
  }
  for(const x of [-4.2,.45,5.2]){rod(rails,'Center_Pole',[x,1.2,0],[x,3.53,0],.026,steel);tube(rails,'Center_Loop',[[x,1.83,0],[x,1.94,.2],[x,2.61,.2],[x,2.78,0]],.021,steel);}
  seatCount+=seatPoses.length;instance(seats,'Seat_Instances',seatGeo,red,seatPoses);instance(handles,'Grab_Handle_Instances',handleGeo,black,gripPoses);
  box(roof,'Roof_Shell',[mid,3.8,0],[len,.28,2.9],white,.12);box(roof,'Ceiling',[mid,3.58,0],[len,.13,2.75],cream,.04);
  for(const s of [-1,1])for(let x=start+.8;x<end-.5;x+=1.55){box(roof,'Ceiling_LED',[x,3.498,s*.84],[1.36,.025,.13],lamp,.007);box(roof,'HVAC_Vent',[x,3.502,s*1.15],[1.1,.025,.17],under,.01);}
  const details=group('Roof_Details',roof);detailGroups.push(details);
  for(const x of [-4.3,4.3]){box(roof,'HVAC_Housing',[x,4.01,0],[2.8,.19,1.7],white,.07);for(let j=0;j<15;j++)box(details,'HVAC_Grille',[x+(j-7)*.155,4.11,0],[.04,.016,1.36],under,0);}
  const l=new T.PointLight('#dbeeff',45,17,1.5);l.position.set(0,3.1,0);l.name='Cabin_Light';car.add(l);cabinLights.push(l);
  mergeGroups.push(shellL,shellR,roof,floorG,cab,seats,rails,bogies,wheels,underG,details);
 });
 const gangways=group('Gangways',root);for(const x of [-10.3,10.3]){box(gangways,'Gangway_Floor',[x,1.15,0],[.82,.06,1.36],floor,0);for(let i=0;i<9;i++){for(const s of [-1,1])box(gangways,'Accordion_Side',[x+(i-4)*.08,2.35,s*.81],[.045,2.32,.15],black,.015);box(gangways,'Accordion_Top',[x+(i-4)*.08,3.47,0],[.045,.1,1.7],black,.01);box(gangways,'Gangway_Tread',[x+(i-4)*.08,1.19,0],[.03,.015,1.34],steel,0);}}
 mergeGroups.push(gangways);
 // Merge only static direct children by material; named moving hierarchies remain independent.
 for(const g of mergeGroups){const batches=new Map<T.Material,T.Mesh[]>();for(const o of g.children){if(o instanceof T.Mesh && !(o instanceof T.InstancedMesh)&&!Array.isArray(o.material)){if(!batches.has(o.material))batches.set(o.material,[]);batches.get(o.material)!.push(o);}}
  for(const [m,items]of batches){if(items.length<2)continue;const parts=items.map(o=>{o.updateMatrix();const geo=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();geo.deleteAttribute('uv');return geo.applyMatrix4(o.matrix);});const merged=mergeGeometries(parts,false);parts.forEach(p=>p.dispose());if(merged){for(const o of items)g.remove(o);mesh(g,`${g.name}_${m.name}`,merged,m);geos.set(`Merged_${geos.size}`,merged);}}
 }
 root.updateMatrixWorld(true);
 return {root,doors,cutParts,cabinLights,lightMaterial:lamp,detailGroups,seatCount,seatsPerRow:5,seatRowsPerSide:4,dispose(){geos.forEach(g=>g.dispose());materials.forEach(m=>m.dispose());microNormal.dispose();microRough.dispose();}};
}

