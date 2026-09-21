import fs from 'node:fs';import zlib from 'node:zlib';
fs.mkdirSync('public/textures',{recursive:true});
function crc(b){let c=0xffffffff;for(const x of b){c^=x;for(let i=0;i<8;i++)c=(c>>>1)^((c&1)?0xedb88320:0);}return (c^0xffffffff)>>>0;}
function chunk(type,data){const t=Buffer.from(type),size=Buffer.alloc(4),sum=Buffer.alloc(4);size.writeUInt32BE(data.length);sum.writeUInt32BE(crc(Buffer.concat([t,data])));return Buffer.concat([size,t,data,sum]);}
for(const kind of ['normal','roughness']){const w=128,header=Buffer.alloc(13);header.writeUInt32BE(w,0);header.writeUInt32BE(w,4);header[8]=8;header[9]=2;const pixels=Buffer.alloc((w*3+1)*w);let seed=63;for(let y=0;y<w;y++)for(let x=0;x<w;x++){seed=(seed*1664525+1013904223)>>>0;const n=(seed>>>24)/255,idx=y*(w*3+1)+1+x*3;const rgb=kind==='normal'?[127+Math.round((n-.5)*8),128+Math.round((n-.5)*8),255]:[220+n*24,220+n*24,220+n*24];rgb.forEach((v,c)=>pixels[idx+c]=v);}fs.writeFileSync(`public/textures/micro-${kind}.png`,Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),chunk('IHDR',header),chunk('IDAT',zlib.deflateSync(pixels)),chunk('IEND',Buffer.alloc(0))]));}
console.log('Generated original micro normal / roughness textures.');
