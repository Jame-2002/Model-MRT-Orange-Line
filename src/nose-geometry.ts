import * as T from 'three';

// One surface definition shared by the body, aperture and moving exit leaf.
export const noseX=(y:number,z:number,offset=0)=>-10.55+.2*(y-1.05)+.10*(z/1.5)**2+.035*(y-2.5)**2+offset;
export function nosePanel(outline:number[][],holes:number[][][]=[],offset=0,depth=.045){
 const shape=new T.Shape(outline.map(([z,y])=>new T.Vector2(z,y)));
 holes.forEach(points=>shape.holes.push(new T.Path(points.map(([z,y])=>new T.Vector2(z,y)))));
 const geo=new T.ExtrudeGeometry(shape,{depth,bevelEnabled:false,steps:1,curveSegments:16});
 const p=geo.attributes.position;
 for(let i=0;i<p.count;i++){const z=p.getX(i),y=p.getY(i),d=p.getZ(i);p.setXYZ(i,noseX(y,z,offset)+d,y,z);}
 // Mapping (z,y,depth) to (x,y,z) reverses handedness.
 const indices:number[]=[];for(let i=0;i<p.count;i+=3)indices.push(i+2,i+1,i);
 geo.setIndex(indices);geo.computeVertexNormals();return geo;
}
export const exitOutline=[[-.43,1.205],[.43,1.205],[.43,3.435],[-.43,3.435]];
