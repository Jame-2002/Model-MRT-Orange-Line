// Visual estimates from four photographs. X = train length; Y = up; Z = side.
export const TRAIN = {
  centers: [-20.6, 0, 20.6], width: 2.98, halfLength: 9.9,
  floor: 1.18, roof: 3.79, doorHeight: 2.1,
  doors: [-6.6, -1.85, 2.9, 7.65], doorWidth: 1.48, doorTravel: .73,
  aisleHalfWidth: .46, eyeHeight: 2.64, walkMinX: -29, walkMaxX: 29,
  colors: {orange: '#ff5909', body: '#d8dee1', glass:'#16383f', seats:'#b91320',floor:'#126e62',steel:'#a6b6c0', rubber:'#11161b', interior:'#e4e5df'}
} as const;
export type Mode = 'exterior' | 'interior' | 'cutaway' | 'cab';
export type View = 'overview' | 'front' | 'side' | 'rear';
export type Quality = 'balanced' | 'high' | 'low';
export interface ExplorerState {mode:Mode; cabView:string; safety:boolean; doors:boolean; night:boolean; cabinLights:boolean; quality:Quality; car:number; view:View; reset:number;}
export const INITIAL:ExplorerState={mode:'exterior',cabView:'eye',safety:false,doors:false,night:false,cabinLights:true,quality:'balanced',car:0,view:'overview',reset:0};
