import * as T from 'three';
export type DisplayLanguage='th'|'en'|'alternate';
export interface DisplaySettings {thai:string;english:string;run:string;language:DisplayLanguage;brightness:number;enabled:boolean;}
export const DEFAULT_DISPLAY:DisplaySettings={thai:'สถานีตัวอย่าง',english:'DEMO STATION',run:'01252',language:'alternate',brightness:1,enabled:true};
export function installDisplays(train:T.Group){
 const textures:T.CanvasTexture[]=[],materials:T.Material[]=[],geometries:T.BufferGeometry[]=[],groups:T.Group[]=[];
 let settings={...DEFAULT_DISPLAY},disposed=false,fontReady=false,lastLanguage='',updates=0;
 const channels:Array<{canvas:HTMLCanvasElement;texture:T.CanvasTexture;material:T.MeshBasicMaterial;kind:'destination'|'run';text:string}>=[];
 for(const name of ['Car_Front','Car_Rear']){
  const car=train.getObjectByName(name)!;const root=new T.Group();root.name='Front_Displays';car.add(root);groups.push(root);
  for(const kind of ['destination','run'] as const){
   const g=new T.Group();g.name=kind==='destination'?'Destination_Display':'Train_Run_Display';g.position.set(kind==='destination'?-10.135:-10.435,kind==='destination'?3.62:2.19,kind==='destination'?0:-.64);g.rotation.y=-Math.PI/2;root.add(g);
   const w=kind==='destination'?1.76:.61,h=kind==='destination'?.29:.25;
   const geo=new T.BoxGeometry(w+.07,h+.06,.065);geometries.push(geo);const housing=new T.MeshStandardMaterial({color:'#171b1f',metalness:.5,roughness:.4});materials.push(housing);const box=new T.Mesh(geo,housing);box.name='Display_Housing';g.add(box);
   const canvas=document.createElement('canvas');canvas.width=kind==='destination'?1536:640;canvas.height=256;const texture=new T.CanvasTexture(canvas);texture.colorSpace=T.SRGBColorSpace;texture.generateMipmaps=false;texture.minFilter=T.LinearFilter;textures.push(texture);
   const material=new T.MeshBasicMaterial({map:texture,toneMapped:false});materials.push(material);const face=new T.PlaneGeometry(w,h);geometries.push(face);const screen=new T.Mesh(face,material);screen.name=kind==='destination'?'Destination_LED':'Run_Number_LED';screen.position.z=.034;g.add(screen);
   // The small display has its own transparent glazing in front of the LED insert.
   const glazing=new T.MeshPhysicalMaterial({color:'#b8d4db',transparent:true,opacity:.045,depthWrite:false,roughness:.1,metalness:.05});materials.push(glazing);const cover=new T.Mesh(face,glazing);cover.name='Display_Protective_Glass';cover.position.z=.038;cover.renderOrder=4;g.add(cover);
   channels.push({canvas,texture,material,kind,text:''});
  }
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
