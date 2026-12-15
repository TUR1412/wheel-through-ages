import {worldPoint,sceneById} from './world';
import {drawCreature,sampleCreature} from './creatures';
import {smooth,rgba} from './fx-kit';
import {radiance} from './film-paint';


// One transparent lighting surface per presentation canvas. Geometry is drawn
// once. Reflection and falloff are composited against the result's alpha.
const pool=new WeakMap<object,{c:any,b:any}>();
function surface(g:any){
 const previous=pool.get(g.canvas);if(previous)return previous;
 const c=typeof document==='undefined'?new g.canvas.constructor(1920,1080):document.createElement('canvas');
 if(c.width!==1920)c.width=1920;if(c.height!==1080)c.height=1080;
 const b=c.getContext('2d'),entry={c,b};pool.set(g.canvas,entry);return entry;
}
const dyes:Record<string,[string,string,string]>={
 pro:['#f8da99','#092533','#75c1b6'],dawn:['#ffbb50','#350a15','#ea7123'],bronze:['#ffe79b','#051927','#19b490'],
 phil:['#ecce70','#0c1923','#68b781'],qin:['#efd4a4','#262028','#be603f'],han:['#ffe095','#123451','#45ced0'],
 wei:['#eee5c8','#042837','#a1e9df'],tang:['#ffcd65','#39081b','#ff792e'],song:['#ffecbd','#11243d','#50c3ba'],
 yuan:['#ffc672','#32222e','#daa151'],ming:['#ffffec','#0e205b','#6cc7f2'],qing:['#ffe098','#0a2235','#16b89f'],
 rep:['#ffdb85','#0c182c','#719fb9'],modern:['#ffdfb1','#17263d','#77c3c4'],today:['#e8fdff','#121c45','#45c5ff'],epi:['#fff1b7','#12263f','#ffcc73']
};
const pulse=(t:number,a:number,b:number,c:number,d:number)=>smooth(a,b,t)*(1-smooth(c,d,t));
function rake(g:any,x:number,y:number,angle:number,w:number,h:number,hue:string,energy:number){
 if(energy<.003)return;g.save();g.translate(x,y);g.rotate(angle);
 const gr=g.createLinearGradient(-w,0,w,0);for(const [k,u] of [[0,0],[.32,.18],[.46,.69],[.50,.97],[.54,.72],[.68,.17],[1,0]])gr.addColorStop(k,rgba(hue,energy*u));
 g.fillStyle=gr;g.fillRect(-w,-h,2*w,2*h);g.restore();
}
function finish(b:any,A:number,cam:any,pose:any,hero:any){
 const id=cam.sceneId,[warm,shade,cool]=dyes[id];
 const m=pose.scale||.83,ox=pose.x-sceneById(id).artX;
 b.save();b.globalCompositeOperation='source-atop';b.translate(960,540);b.rotate(cam.tilt);b.scale(cam.S,cam.S);b.translate(pose.x-cam.x,pose.y-cam.y);b.rotate(pose.angle);b.scale(m,m);b.translate(-500,-690);
 // Overhead key, reflected river light and a cool shadow in the undercarriage.
 const fill=b.createLinearGradient(0,80,0,703);fill.addColorStop(0,rgba(warm,.16));fill.addColorStop(.36,rgba(warm,.018));fill.addColorStop(.61,rgba(shade,.032));fill.addColorStop(.77,rgba(shade,.16));fill.addColorStop(.91,rgba(cool,.042));fill.addColorStop(1,rgba(shade,.24));b.fillStyle=fill;b.fillRect(-100,-160,1250,1000);
 const scatter=.14+.06*Math.cos(A*1.25);radiance(b,789,311,249,215,warm,scatter);radiance(b,336,478,320,76,cool,.16);
 if(id==='tang'){
  const power=pulse(A,79.1,82.87,89.76,91.73),x=pose.x-sceneById('tang').x;
  for(const station of [721,1430,1930,2350,2750,3210,3668,4112,4780]){
   const litX=500+(station-x)/m;
   if(litX< -490||litX>1560)continue;
   radiance(b,litX,268,292,383,'#ffbc45',.12+.19*power);rake(b,litX,360,.34,98,611,'#fff3ad',.08+.19*power);
  }
  radiance(b,537,455,234,162,'#ff5c1c',power*.16);
  radiance(b,500+(3890+(A-84.1)*45+34-x)/m,350,288,198,'#ff813b',power*.25);
 }else if(id==='song'){
  const candle=pulse(A,96.39,97.58,99.08,100.19);
  if(candle>.001){const [x,y]=sampleCreature(hero,pose,A+3).wingTip; radiance(b,x,y-14/m,158,181,'#ffb849',candle*.63);}
  for(let j=0;j<3;j++)rake(b,444,570+Math.sin(A*2.17+j)*18+j*19,Math.PI*.5+.08*Math.cos(A+j),13,540,'#cffcf1',.22);
 }else if(id==='today'){
  const flash=pulse(A,155.37,156.06,158.43,161.03)+pulse(A,165.85,166.58,168.85,172.4);
  const sweep= A<163?smooth(155.48,159.06,A):smooth(166.22,169.44,A);
  rake(b,-125+1220*sweep,345,-.46,148,816,'#e4fbff',.52*flash);
  rake(b,-185+1220*sweep,345,-.46,26,816,'#9bf7ff',.46*flash);
  radiance(b,457,394,240,156,'#72e2f8',.22*flash);radiance(b,765,525,190,82,'#ffce79',.40*pulse(A,162.7,164.87,166.41,167.96));
 }else if(id==='epi'){
  const dawn=smooth(218,237,A);radiance(b,650,371,379,358,'#ffbb65',.23*dawn);
  rake(b,1140-1450*smooth(197.42,202.77,A),340,.29,163,632,'#fff5d7',.35);
 }else{
  const x=id==='dawn'?1462:id==='bronze'?1467:id==='rep'?1439:id==='ming'?1433:1068;
  const reflect=500+(x-ox)/m;
  if(id==='dawn'||id==='rep')radiance(b,reflect,512,387,319,cool,id==='dawn'?.51:.19);
  const dynamic=['ming','bronze','qing','rep','modern','han'].includes(id);
  rake(b,reflect,357,.28,dynamic?137:229,762,warm,dynamic?.25:.12);
 }
 b.restore();
}
export type RiderHook=(b:any)=>any;
export function litCreature(g:any,cam:any,pose:any,hero:any,T:number,hook?:RiderHook){
 const {c,b}=surface(g),source=hook?hook(b):b;
 b.clearRect(0,0,1920,1080);source.save();
 try{source.translate(960,540);source.rotate(cam.tilt);source.scale(cam.S,cam.S);source.translate(-cam.x,-cam.y);drawCreature(source,hero,pose,T);}finally{source.restore();}
 finish(b,T-3,cam,pose,hero);
 const [px,py]=worldPoint(cam,pose.x,pose.y),s=cam.S*pose.scale;
 const left=Math.max(0,Math.floor(px-s*954-8)),top=Math.max(0,Math.floor(py-s*1040-8));
 const right=Math.min(1920,Math.ceil(px+s*954+8)),bottom=Math.min(1080,Math.ceil(py+s*454+8));
 if(right<=left||bottom<=top)throw Error('Rider outside frame at '+T);
 const w=right-left,h=bottom-top;
 g.save();g.shadowColor='#04142173';g.shadowBlur=4.8*Math.min(1.2,s);g.shadowOffsetX=1;g.shadowOffsetY=3;
 g.drawImage(c,left,top,w,h,left,top,w,h);g.restore();
}
