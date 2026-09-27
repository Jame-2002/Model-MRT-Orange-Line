import {TRAIN} from './config';
export function constrainInterior(x:number,z:number){
 x=Math.max(TRAIN.walkMinX,Math.min(TRAIN.walkMaxX,x));
 const width=Math.abs(x)>28.75?.30:Math.abs(x-10.3)<.65||Math.abs(x+10.3)<.65?.38:TRAIN.aisleHalfWidth;
 z=Math.max(-width,Math.min(width,z));
 for(const [ci,c]of TRAIN.centers.entries())for(const lx of [-4.2,.45,5.2]){
  const pole=c+(ci===2?-lx:lx),offset=ci===2?-.06:.06,dx=x-pole,dz=z-offset,d=Math.hypot(dx,dz);
  if(d<.23){x=pole+dx/Math.max(d,.001)*.23;z=offset+(d<.001?.23:dz/d*.23);}
 }
 return {x:Math.max(TRAIN.walkMinX,Math.min(TRAIN.walkMaxX,x)),y:TRAIN.eyeHeight,z:Math.max(-width,Math.min(width,z))};
}
