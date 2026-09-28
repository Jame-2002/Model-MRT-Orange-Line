// Visual estimates from four photographs. X = train length; Y = up; Z = side.
export const TRAIN = {
  centers: [-20.6, 0, 20.6], width: 2.98, halfLength: 9.9,
  floor: 1.18, roof: 3.79, doorHeight: 2.1,
  doors: [-6.6, -1.85, 2.9, 7.65], doorWidth: 1.48, doorTravel: .73,
  aisleHalfWidth: .46, eyeHeight: 2.64, walkMinX: -30.30, walkMaxX: 30.30,
  colors: {orange: '#f45117', body: '#e1e5e6', glass:'#102d36', seats:'#b51222',floor:'#0e675d',steel:'#aab5b9', rubber:'#11161b', interior:'#e7e7e1'}
} as const;
export type Mode = 'exterior' | 'interior' | 'cutaway' | 'cab' | 'maintenance';
export type View = 'overview' | 'front' | 'side' | 'rear';
export type Quality = 'balanced' | 'high' | 'low';
export interface ExplorerState {mode:Mode; cabView:string; emergencyExit:boolean; safety:boolean; doors:boolean; night:boolean; cabinLights:boolean; quality:Quality; car:number; view:View; reset:number;}
export const INITIAL:ExplorerState={mode:'exterior',cabView:'eye',emergencyExit:false,safety:false,doors:false,night:false,cabinLights:true,quality:'balanced',car:0,view:'overview',reset:0};

