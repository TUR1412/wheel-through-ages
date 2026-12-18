// The print plate is frozen in docs so different system font fallbacks never
// change a release asset on a CI runner. Regenerate deliberately with Bun.
import {createCanvas, loadImage} from '@napi-rs/canvas';
import {writeFileSync} from 'node:fs';
import {harness} from './render';
import {drawCreature} from '../src/creatures';
import {inkCliff, silkClouds} from '../src/film-ink';
import {paper, radiance, ramp} from '../src/film-paint';
import {rand} from '../src/art';
import {materials} from './doc-svg-art';
import {landscapeDefs, sprig, flock, use} from './doc-landscape';

const film=await harness();
await film.prepare('default');
const W=1200,H=1680,cv=createCanvas(2*W,2*H),g=cv.getContext('2d');
g.scale(2,2);
const rng=rand(1412),gold='#f1cd8d',ivory='#fff1c9',tau=2*Math.PI;
function line(x:number,y:number,u:number,v:number,color:string,width=1){
  g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.strokeStyle=color;g.lineWidth=width;g.stroke();
}
function caption(s:string,x:number,y:number,size:number,tracking:number,fill:any,face='FilmSerif, SimSun, serif',weight=400){
  g.save();g.font=`${weight} ${size}px ${face}`;g.textAlign='left';g.textBaseline='middle';g.fillStyle=fill;
  const letters=Array.from(s),w=letters.map(ch=>g.measureText(ch).width);
  let left=x-(w.reduce((a,b)=>a+b,0)+(letters.length-1)*tracking)/2;
  letters.forEach((ch,i)=>{g.fillText(ch,left,y);left+=w[i]+tracking;});g.restore();
}
async function ornament(markup:string){
  const svg=`<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 ${W} ${H}" width="${2*W}" height="${2*H}">${materials()}${landscapeDefs()}${markup}</svg>`;
  g.drawImage(await loadImage(Buffer.from(svg)),0,0,W,H);
}
function ring(x:number,y:number,r:number,color:string,width=1){
  g.beginPath();g.arc(x,y,r,0,tau);g.strokeStyle=color;g.lineWidth=width;g.stroke();
}
function dot(x:number,y:number,r:number,color:string){
  g.beginPath();g.arc(x,y,r,0,tau);g.fillStyle=color;g.fill();
}
g.fillStyle=ramp(g,0,1210,'#06172a','#0e3443','#18555c','#8fa993','#d2b889');g.fillRect(0,0,W,H);
radiance(g,690,806,740,660,'#fdcf84',.68);
for(let i=0;i<860;i++){
  const x=rng()*W,y=rng()*790;
  if(x>135&&x<1060&&y<362) continue;
  dot(x,y,.27+rng()**5*1.12,i%4===0?'#ffdd9886':'#d9e2c881');
}
// A wheel of sixteen bearings around a single moon.
const mx=625,my=868,R=346;
g.save();g.translate(mx,my);
for(const r of [R+14,R+26,R+44,R+49,R+88]) ring(0,0,r,r===R+44?'#ffe2a096':'#ffe2a050',r===R+44?1.35:.68);
for(let i=0;i<192;i++){
  const a=tau*i/192;const x=Math.cos(a),y=Math.sin(a),r=R+27;
  line(x*r,y*r,x*(r+(i%12?i%3?4:9:17)),y*(r+(i%12?i%3?4:9:17)),'#ffeac299',.9);
  if(i%12===0){dot(x*(R+49),y*(R+49),4.3,'#ffdd90');ring(x*(R+49),y*(R+49),7.9,'#ffe8b588');}
}
const moon=g.createRadialGradient(-114,-150,36,0,0,R);moon.addColorStop(0,'#fff7d0');moon.addColorStop(.71,'#f2d9a2');moon.addColorStop(1,'#e6ae6f');
g.beginPath();g.arc(0,0,R,0,tau);g.fillStyle=moon;g.fill();g.clip();
for(let i=0;i<2100;i++){const x=(rng()-.5)*710,y=(rng()-.5)*710;line(x,y,x+3+rng()*26,y-.6,'#95512913',.4+rng()*.72);}
g.globalAlpha=.24;g.drawImage(silkClouds(g),-510,-298,1430,494);g.restore();
ring(mx,my,R,ivory,1.75);
function cliff(k:number,x:number,y:number,w:number,h:number,opacity:number){g.save();g.globalAlpha=opacity;g.drawImage(inkCliff(g,k),x,y,w,h);g.restore();}
cliff(3,-255,460,775,677,.64);cliff(1,690,448,820,650,.69);
cliff(2,-226,621,880,587,.76);cliff(4,372,645,840,561,.82);
g.save();g.globalAlpha=.34;g.drawImage(silkClouds(g),-195,669,1720,380);g.restore();
cliff(5,-285,715,755,490,1);cliff(2,758,612,748,610,.96);
g.fillStyle=ramp(g,896,1690,'#17424700','#234d4e','#0a313f','#061b29','#081d29');g.fillRect(0,896,W,784);
for(let i=0;i<970;i++){
  const x=rng()*W,y=1080+Math.pow(rng(),1.6)*430;
  line(x,y,x+3+rng()**2*55,y+.2,Math.abs(x-610)<190?'#e7ba6c54':'#9bc4b538',.36+rng()*.93);
}
for(let i=0;i<175;i++){
  const x=615+(rng()-.5)*340*rng(), y=1071+rng()*364;
  line(x,y,x+4+rng()*29,y-.12,'#ffdc8990',.5+rng());
}
await ornament(`${flock(795,521,.96)}${flock(151,605,.60)}
  <path d="M0 1049Q99 986 194 1055T360 1090H0ZM848 1095Q916 1040 997 1049T1200 991V1095Z" fill="#143a40"/>
  ${use('tower','translate(1063 1051) scale(1.17)')}${use('pine','translate(1176 1045) scale(1.35)')}
  ${use('pine','translate(999 1058) scale(.60)')}${use('pine','translate(78 1033) scale(1.46)')}${use('pine','translate(117 1042) scale(.85)')}
  ${use('cloud','translate(849 727) scale(1.28 .8)',.6)}${use('cloud','translate(-80 832) scale(1.3 .82)',.65)}`);
for(let i=0;i<95;i++){
  const x=1044+(rng()-.5)*110,y=1096+rng()*82;
  line(x,y,x+rng()*21,y,'#ffbf6f4f',1.2);
}
// Three stone arches with real openings onto the river.
const road=1202;
g.save();g.beginPath();g.rect(-1,road+5,W+2,245);
for(const x of [96,600,1104]){
  g.moveTo(x-211,1450);g.bezierCurveTo(x-201,1181,x+201,1181,x+211,1450);g.closePath();
}
g.fillStyle=ramp(g,road,1447,'#9c956e','#255050','#143540','#091f2d');g.fill('evenodd');g.clip('evenodd');
for(let row=1;row<12;row++){
  const y=road+row*20;line(0,y,W,y,'#e8c08634');
  for(let i=-1;i<=12;i++){const x=i*104+(row%2)*53;line(x,y,x,y-19,'#dac89225');}
}
g.restore();
for(const x of [96,600,1104]){
  for(const [n,color] of [[0,'#14323d'],[4,'#91aa91'],[10,'#e2bf75'],[15,'#487270']] as const){
    g.beginPath();g.moveTo(x-211-n,1450);g.bezierCurveTo(x-201-n,1181-n,x+201+n,1181-n,x+211+n,1450);
    g.lineWidth=n===0?10:1.7;g.strokeStyle=color;g.stroke();
  }
}
line(0,road+4,W,road+4,'#082332',16);line(0,road+2,W,road+2,'#fed98b',4);line(0,road+10,W,road+10,'#cab075',1.5);
for(let i=0;i<25;i++){
  const x=i*50;line(x,road-34,x,road-1,'#173638',5);line(x+1,road-34,x+1,road-1,'#c5b785',1.8);dot(x,road-35,4,'#f2d495');
  if(i%3===1)radiance(g,x,road-34,23,24,'#ffbd53',.73);
}
line(0,road-27,W,road-27,'#21383b',4);line(0,road-28,W,road-28,'#f4d897',1.35);
const pose={x:566,y:road,scale:1.20,angle:0,distance:2018,speed:220,sceneId:'default',reaction:{look:.05,lean:.04,wing:.34,effort:.5}};
g.save();g.shadowColor='#061e2a9e';g.shadowBlur=14;g.shadowOffsetY=5;
drawCreature(g,film.assets.heroes.default,pose,9.33);g.restore();
for(const [x,y,z] of [[142,1383,.82],[540,1393,.54],[689,1348,.44],[996,1418,.95],[845,1470,.42],[375,1455,.36]]){
  g.save();g.translate(x,y);g.scale(z,z);radiance(g,0,-9,51,58,'#ff9a37',.95);
  g.fillStyle='#b36b32';g.beginPath();g.moveTo(-20,0);g.lineTo(21,0);g.lineTo(12,7);g.lineTo(-14,7);g.fill();
  g.fillStyle=ramp(g,-24,1,'#f19848','#ffdc7b','#fff7c6');g.fillRect(-10,-22,20,21);line(-5,-21,-5,0,'#ab5827',.9);line(5,-21,5,0,'#ab5827',.9);
  for(let i=0;i<10;i++)line(-8+rng()*8,11+i*4,5+rng()*11,11+i*4,'#ffbf6c77',1.1);
  g.restore();
}
g.fillStyle=ramp(g,1340,H,'#071f2c00','#071f2ce8','#081a28');g.fillRect(0,1340,W,H-1340);
await ornament(`${sprig(-21,1310,1.18,21)}${sprig(1228,1300,1.24,-13,true)}${sprig(-39,413,.85,-10)}${sprig(1230,376,.72,9,true)}`);
paper(g,0,0,W,H,.105);
// Title and colophon are set separately so the English and Chinese baselines do not collide.
caption('WHEEL THROUGH AGES',600,108,23,8.2,'#e4d6af','Georgia, serif');
line(166,108,325,108,'#d4b67696');line(875,108,1034,108,'#d4b67696');
caption('一轮过千秋',603,252,160,18,'#061a26','FilmSerif, serif',600);
caption('一轮过千秋',600,248,160,18,ramp(g,160,336,'#fff7d5','#f6e1ac','#dab477'),'FilmSerif, serif',600);
caption('山河长镜',600,382,29,14,ivory);
g.save();g.translate(1058,194);g.rotate(-.045);g.fillStyle='#ad3b2d';g.fillRect(0,0,52,67);g.strokeStyle='#edbc7a';g.strokeRect(4,4,44,59);caption('行',26,33,35,0,'#ffe2ad');g.restore();
line(90,1503,1110,1503,'#dcba795f');caption('作者  TUR1412       /       联合开发  opus55 × astra',600,1553,24,2.1,ivory);
caption('FIRST EDITION     /     v1.0.0     /     04:03',600,1610,14,3.4,'#d2bf95','Georgia, serif');
for(const [pad,color] of [[27,'#e2bf79ae'],[34,'#e2bf7940']] as const){g.strokeStyle=color;g.lineWidth=1.3;g.strokeRect(pad,pad,W-2*pad,H-2*pad);}
for(const x of [27,W-27])for(const y of [27,H-27]){g.save();g.translate(x,y);g.rotate(Math.PI/4);g.fillStyle=gold;g.fillRect(-4,-4,8,8);g.restore();}
let q=94,bytes=cv.encodeSync('jpeg',q);
while(bytes.length>=790000&&q>52)bytes=cv.encodeSync('jpeg',q-=2);
if(bytes.length>=800000) throw Error('Poster exceeds image budget');
writeFileSync('docs/first-edition.jpg',bytes);
console.log({width:cv.width,height:cv.height,quality:q,bytes:bytes.length});
