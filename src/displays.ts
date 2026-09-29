import * as T from 'three';
import {noseX} from './nose-geometry';
export type DisplayLanguage='th'|'en'|'alternate';
export interface DisplaySettings {thai:string;english:string;run:string;language:DisplayLanguage;brightness:number;enabled:boolean;}
export const DEFAULT_DISPLAY:DisplaySettings={thai:'สถานีตัวอย่าง',english:'DEMO STATION',run:'01252',language:'alternate',brightness:1,enabled:true};
export function installDisplays(train:T.Group){
 const textures:T.CanvasTexture[]=[],materials:T.Material[]=[],geometries:T.BufferGeometry[]=[],groups:T.Group[]=[];
 let settings={...DEFAULT_DISPLAY},disposed=false,fontReady=false,lastLanguage='',updates=0;
 const channels:Array<{canvas:HTMLCanvasElement;texture:T.CanvasTexture;material:T.MeshBasicMaterial;kind:'destination'|'run'|'side';text:string}>=[];
 function panel(root:T.Group,kind:'destination'|'run'|'side',position:number[],rotationY:number,w:number,h:number,name:string){
  const g=new T.Group();g.name=name;g.position.fromArray(position);g.rotation.y=rotationY;root.add(g);const rear=root.parent?.name==='Car_Rear';g.userData.reference={label:kind==='run'?'TNI '+(rear?2:1):kind==='side'?'SDI '+(rear?(position[2]<0?1:2):(position[2]<0?1:2)):'FDI',...(kind==='side'?{ip:rear?'10.51.1xx.224':position[2]<0?'10.51.1xx.214':'10.51.1xx.215'}:{}),note:kind==='side'&&rear?'ต้นฉบับระบุ .224 ทั้งสองฝั่ง ต้องยืนยันค่าซ้ำก่อนใช้งานจริง':'ชื่อและตำแหน่งตามภาพ; ไม่ยืนยันค่าเครือข่ายที่อ่านไม่ครบ'};
  const geo=new T.BoxGeometry(w+.07,h+.06,.065);geometries.push(geo);const housing=new T.MeshStandardMaterial({color:'#171b1f',metalness:.5,roughness:.4});materials.push(housing);const box=new T.Mesh(geo,housing);box.name='Display_Housing';g.add(box);
  const canvas=document.createElement('canvas');canvas.width=kind==='run'?640:1536;canvas.height=256;const texture=new T.CanvasTexture(canvas);texture.colorSpace=T.SRGBColorSpace;texture.generateMipmaps=false;texture.minFilter=T.LinearFilter;textures.push(texture);
  const material=new T.MeshBasicMaterial({map:texture,toneMapped:false});materials.push(material);const face=new T.PlaneGeometry(w,h);geometries.push(face);const screen=new T.Mesh(face,material);screen.name=kind==='run'?'Run_Number_LED':kind==='side'?'Side_Destination_LED':'Destination_LED';screen.position.z=.034;g.add(screen);
  const glazing=new T.MeshPhysicalMaterial({color:'#b8d4db',transparent:true,opacity:.045,depthWrite:false,roughness:.1,metalness:.05});materials.push(glazing);const cover=new T.Mesh(face,glazing);cover.name='Display_Protective_Glass';cover.position.z=.038;cover.renderOrder=4;g.add(cover);
  channels.push({canvas,texture,material,kind,text:''});
 }
 for(const name of ['Car_Front','Car_Rear']){
  const car=train.getObjectByName(name)!;const root=new T.Group();root.name='Front_Displays';car.add(root);groups.push(root);
  panel(root,'destination',[-10.135,3.62,0],-Math.PI/2,1.76,.29,'Destination_Display');
  panel(root,'run',[noseX(2.28,-.85,-.13),2.28,-.85],-Math.PI/2,.50,.22,'Train_Run_Display');
  for(const side of [-1,1])panel(root,'side',[-4.2,3.40,side*1.515],side===1?0:Math.PI,1.76,.28,`Side_Destination_Display_${side===1?'Right':'Left'}`);
 }
 function draw(c:typeof channels[number],text:string){
  const ctx=c.canvas.getContext('2d')!,w=c.canvas.width,h=c.canvas.height;ctx.fillStyle='#070a09';ctx.fillRect(0,0,w,h);ctx.fillStyle='#ffad36';ctx.textAlign='center';ctx.textBaseline='middle';
  // Bounded fitting plus wrapping keeps even very long Thai strings inside the physical panel.
  let size=174;const font=()=>`${size}px "Noto Sans Thai",Tahoma,sans-serif`;ctx.font=font();while(size>54&&ctx.measureText(text).width>w-64){size-=2;ctx.font=font();}
  if(ctx.measureText(text).width<=w-64){ctx.fillText(text,w/2,h/2+3);}else{
   size=62;ctx.font=font();const chars=Array.from(text),lines:string[]=[];let line='';for(const ch of chars){if(ctx.measureText(line+ch).width>w-64&&line){lines.push(line);line=ch;}else line+=ch;}if(line)lines.push(line);
   if(lines.length>2){size=44;ctx.font=font();lines.length=0;line='';for(const ch of chars){if(ctx.measureText(line+ch).width>w-64&&line){lines.push(line);line=ch;}else line+=ch;}if(line)lines.push(line);}
   const spacing=Math.min(86,190/Math.max(1,lines.length));lines.forEach((l,i)=>ctx.fillText(l,w/2,h/2+(i-(lines.length-1)/2)*spacing,w-64));
  }
  // Subtle dark dot gaps provide LED texture without hiding Thai marks.
  ctx.fillStyle='rgba(0,0,0,.13)';for(let x=0;x<w;x+=6)for(let y=0;y<h;y+=6)ctx.fillRect(x,y,1,1);
  c.texture.needsUpdate=true;c.text=text;updates++;
 }
 function update(now:number){if(!fontReady||disposed)return;const language=settings.language==='alternate'?(Math.floor(now/5000)%2?'en':'th'):settings.language;lastLanguage=language;for(const c of channels){const text=c.kind==='run'?settings.run:language==='th'?settings.thai:settings.english;if(c.text!==text)draw(c,text);c.material.color.setScalar(settings.enabled?Math.max(.12,settings.brightness):0);}}
 const ready=document.fonts.load('600 64px "Noto Sans Thai"','สถานีตัวอย่าง').catch(()=>[]).then(()=>document.fonts.ready).then(()=>{if(!disposed){fontReady=true;update(performance.now());}});
 return {ready,apply(s:DisplaySettings){settings={...s};update(performance.now());},update,snapshot:()=>({settings,language:lastLanguage,fontReady,textureCount:textures.length,updates,panels:channels.map(c=>({kind:c.kind,text:c.text}))}),dispose(){disposed=true;textures.forEach(t=>t.dispose());materials.forEach(m=>m.dispose());geometries.forEach(g=>g.dispose());groups.forEach(g=>g.removeFromParent());}};
}
