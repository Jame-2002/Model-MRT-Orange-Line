// Transcribed from user photo 20260724_094918.jpg. Positions are schematic, not measurements.
export const CAR_LABELS=['MC1 / DM1','T-car','MC2 / DM2'];
export interface ReferenceInfo {label:string;door?:string;ip?:string;subnet?:string;dip?:string;note:string;}
const DIPS=['10000000','01000000','11000000','00100000','10100000','01100000','11100000','00010000','10010000','01010000','11010000','00110000','10110000','01110000','11110000','00001000','10001000','01001000','11001000','00101000','10101000','01101000','11101000','00011000'];
export function drmdReference(car:number,side:number,index:number):ReferenceInfo {
 const number=car*8+(side===-1?index+1:8-index);const host=70+car*10+(side===-1?index+1:8-index);
 const globalDoor=car===2?12-index:car*4+index+1;const worldSide=side*(car===2?-1:1);const sideLetter=worldSide<0?'A':'B';
 const secondary=car===0?(worldSide<0?42+index*2:52+index*2):car===1?(worldSide<0?58-index*2:48-index*2):(worldSide<0?52+index*2:42+index*2);
 return {label:`DRMD${number}`,door:`Door ${globalDoor}${sideLetter}/${secondary}`,ip:`10.51.1xx.${host}`,subnet:'255.255.0.0',dip:DIPS[number-1],note:'หมายเลข ตำแหน่งเหนือประตู และค่าตารางถอดจากภาพ คง 1xx ตามต้นฉบับ; DIP เป็นข้อความอ้างอิง ไม่ใช่คำสั่งตั้งค่า'};
}
export const DRMD_TABLE=Array.from({length:3},(_,car)=>[-1,1].flatMap(side=>[0,1,2,3].map(index=>({...drmdReference(car,side,index),car})))).flat().sort((a,b)=>Number(a.label.slice(4))-Number(b.label.slice(4)));
export const PEA_POSITIONS=[{number:1,x:-5.62,z:1.29},{number:2,x:-.87,z:-1.29},{number:3,x:3.88,z:1.29},{number:4,x:8.63,z:-1.29}];
export const CAMERA_X=[-6.45,-2.25,3.7,6.65];
export const CAMERA_NUMBERS=[[1,2,3,4],[6,7,8,9],[10,11,12,13]];
