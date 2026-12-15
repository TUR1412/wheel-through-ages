// Festival procession and its reflection on the stone: painted from the pole
// upwards. All phases are absolute song seconds and all bearings are local.
import {smooth,hash,rgba,oval,line,poly,gradient,type Point} from './fx-kit';
import {radiance,ramp,cachedPaint} from './film-paint';
import {r7Person} from './r7-people';
import {sceneById,surfaceAt} from './world';
const tang=sceneById('tang'),gold='#ffd891',wine='#602436';
function profile(b:any){
 b.beginPath();b.moveTo(-109,3);b.bezierCurveTo(-72,-21,-34,-71,39,-55);b.bezierCurveTo(73,-50,98,-26,108,-7);b.quadraticCurveTo(113,-1,101,1);b.quadraticCurveTo(114,8,98,13);b.bezierCurveTo(38,62,-34,42,-89,18);b.lineTo(-113,17);b.closePath();
}
function brocade(g:any){
 return cachedPaint(g,'festival:brocade',560,306,b=>{
  b.scale(2,2);b.translate(136,84);b.lineJoin='round';b.lineCap='round';
  profile(b);b.fillStyle=ramp(b,-57,42,'#7a1931','#ed4e22','#ffaf38','#fff0a0','#cf4926');b.fill();b.save();b.clip();
  radiance(b,-9,12,106,56,'#fff7b3',.84);radiance(b,62,-20,43,56,'#ffb329',.63);
  for(let i=0;i<13;i++){
   const x=-106+i*13.7;
   const band=gradient(b,[x-9,0],[x+7,0],[[0,'#69162843'],[.22,'#fde1a73e'],[.92,'#ffa94900'],[1,'#8019243e']]);
   b.fillStyle=band;b.fillRect(x-9,-60,16,124);
  }
  for(let row=0;row<8;row++)for(let j=0;j<13;j++){
   const x=39-j*13-(row%2)*6.5,y=-50+row*11-(j-4)*.8;
   b.beginPath();b.moveTo(x+1,y-8);b.bezierCurveTo(x-14,y-4,x-13,y+6,x+.5,y+7);b.quadraticCurveTo(x+5,y,x+1,y-8);
   b.fillStyle=ramp(b,y-8,y+7,'#78142780',row<3?'#fb692670':'#fffdd712','#ffc2625c');b.fill();b.strokeStyle=rgba(gold,.73);b.lineWidth=.79;b.stroke();
   b.beginPath();b.moveTo(x-6,y-4);b.quadraticCurveTo(x-12,y,x-6,y+3);b.strokeStyle='#c7311c93';b.lineWidth=.92;b.stroke();
  }
  for(let i=0;i<9;i++){
   const x=43-i*17;b.beginPath();b.moveTo(x,-63);b.quadraticCurveTo(x-16,4,x+4,58);b.strokeStyle='#74332674';b.lineWidth=1.22;b.stroke();b.strokeStyle='#fff6bf91';b.lineWidth=.46;b.stroke();
  }
  b.beginPath();b.moveTo(47,-64);b.bezierCurveTo(80,-21,73,2,36,39);b.lineTo(139,66);b.lineTo(138,-63);b.closePath();b.fillStyle=ramp(b,-55,40,'#ae2024','#ff782a','#fdb544','#fed67c');b.fill();b.strokeStyle=wine;b.lineWidth=3.1;b.stroke();b.strokeStyle=gold;b.lineWidth=1.4;b.stroke();
  for(let i=0;i<6;i++){b.beginPath();b.moveTo(46+i*2,-41);b.quadraticCurveTo(72+i,-5,42+i*2,24);b.strokeStyle=i%2?'#ffe086b3':'#ae221f94';b.lineWidth=1.2;b.stroke();}
  for(let i=0;i<1600;i++){const x=hash(i*67)*220-110,y=hash(i*43)*115-60;b.fillStyle=rgba(i%3?'#ffe29a':'#912719',.095);b.fillRect(x,y,1+hash(i)*5,.55);}
  b.restore();profile(b);b.strokeStyle='#9c3322';b.lineWidth=3.7;b.stroke();b.strokeStyle=gold;b.lineWidth=1.5;b.stroke();
  oval(b,78,-17,13,12,'#af311b',gold,2);oval(b,78,-17,9.4,9.5,'#fff3a7');oval(b,80,-18,7.6,7.5,'#193136');oval(b,82,-21,2.1,2.1,'#fff9dc');
  for(const sign of [-1,1]){b.beginPath();b.moveTo(103,5);b.bezierCurveTo(129,5+sign*5,129,19+sign*18,90,31+sign*16);b.strokeStyle='#e99443';b.lineWidth=1.8;b.stroke();}
 });
}
function silkFin(g:any,x:number,y:number,angle:number,w:number,h:number,back:boolean){
 g.save();g.translate(x,y);g.rotate(angle);g.scale(w/100,h/55);
 g.beginPath();g.moveTo(0,0);g.bezierCurveTo(-39,-1,-74,-13,-105,-50);g.quadraticCurveTo(-54,-30,-33,-51);g.quadraticCurveTo(-16,-42,0,0);g.closePath();
 g.fillStyle=ramp(g,-51,2,back?'#bd5244':'#188587',back?'#fe7b37':'#2d6460','#ef9b41');g.fill();g.strokeStyle='#fed785';g.lineWidth=1.55;g.stroke();
 g.save();g.clip();for(let j=0;j<11;j++){
  g.beginPath();g.moveTo(-4,-3);g.quadraticCurveTo(-24-4*j,-14,-25-j*10,-61);g.strokeStyle=j%2?'#f9da8d':'#922d2b6b';g.lineWidth=1.12;g.stroke();
 }g.restore();g.restore();
}
export function fishLantern(g:any,A:number,cam:any){
 // The lantern bearer shares the traveler's world pace, so the procession stays on its own clear road lane instead of crossing the hero's silhouette.
 const t=A-84.1,wx=tang.x+3890+t*285,foot=Math.min(815,surfaceAt(wx,A).y);
 if(Math.abs(wx-cam.x)>1540/cam.S)return;
 const stride=Math.sin(t*4.1),lift=smooth(82.53,84.22,A)*(1-smooth(88.42,90.7,A));
 const dx=34+11*Math.sin(t*1.46),dy=-159-42*lift+2.4*stride;
 const strength=.47+.44*lift+.052*Math.sin(t*6.74);
 g.save();g.translate(960,540);g.rotate(cam.tilt);g.scale(cam.S,cam.S);g.translate(wx-cam.x,foot-cam.y);
 radiance(g,dx,-60,112,84,'#ff7c28',.15*strength);
 // The carrier's existing ground plane is the support; keep only the soft contact shadow.
 oval(g,-1,2,39,3.6,'#0a15193d');
 line(g,[[14,-20],[dx,dy+10]],'#351e1a',4.1);line(g,[[13,-20],[dx-1,dy+10]],'#e0af65',1.42);
 r7Person(g,0,0,A,'tang','walk',1.7,90);
 const hand=14+(dx-14)*48/(-dy-30);
 line(g,[[5,-57],[17,-52],[hand,-68]],'#ee9858',5.9);oval(g,hand,-68,3.2,3.8,'#fac580');
 const stone=surfaceAt(wx,A).y-foot;
 for(let i=0;i<19;i++){
  const x=dx-102+hash(227+i)*178,y=stone-9+hash(722+i)*32;oval(g,x,y,7+15*hash(i),.55+hash(i+4),rgba('#ffb55c',strength*(.09+.13*hash(i))));
 }
 radiance(g,dx,stone,111,25,'#ff7a19',.22*strength);
 g.translate(dx,dy);g.rotate(-.105+.049*Math.sin(t*1.7));g.scale(.89,.89);
 radiance(g,-15,3,217,129,'#ff5b16',strength*.39);radiance(g,25,1,146,82,'#ffc232',strength*.29);
 silkFin(g,18,-44,-.2,86,46,false);
 g.save();g.translate(-99,11);g.rotate(.19*Math.sin(t*2.3-.7));silkFin(g,0,0,.14,93,69,true);silkFin(g,0,0,-.29,99,-61,true);
 // Two tapered strips of silk follow the articulated tail with a short delay.
 for(const sign of [-1,1]){
  const wave=(u:number):Point=>[-26-186*u,sign*(14+21*u)+u*25*Math.sin(7*u-2*t)];
  const edge=Array.from({length:28},(_,i)=>wave(i/27));poly(g,[...edge,...edge.map(([x,y],i)=>[x,y+sign*(1-i/27)*13] as Point).reverse()],sign===1?'#b83926d4':'#e68935ed');line(g,edge,'#ffd784',.95);
 }g.restore();
 g.drawImage(brocade(g),-136,-84,280,153);silkFin(g,29,6,-.13+.14*Math.sin(t*2.94),62,-37,false);
 g.globalCompositeOperation='screen';radiance(g,1,1,99,48,'#ffb62f',strength*.36);g.restore();
}
// Oar contact measured after the hull angle and the oar joint. Each displaced
// patch stays behind in the current as the sampan drifts past the traveller.
function blade(A:number){
 const u=A-96.46,free=smooth(96.46,98.15,A),angle=-.26+.5*Math.sin(A*1.9+.5),heel=free*Math.sin(u*1.7)*.011;
 const x=-166+59*Math.cos(angle)-71*Math.sin(angle),y=-52+59*Math.sin(angle)+71*Math.cos(angle);
 return {x:x*Math.cos(heel)-y*Math.sin(heel)+free*u*22,y:x*Math.sin(heel)+y*Math.cos(heel)+free*Math.sin(2.3*u)*2,drift:free*u*22};
}
export function oarWake(g:any,A:number){
 const now=blade(A);g.save();g.translate(-now.drift,0);g.lineCap='round';
 for(let j=0;j<15;j++){
  const stamp=(Math.floor(A*7)-j)/7,age=A-stamp,q=blade(stamp),immersion=smooth(-5,10,q.y),energy=immersion*smooth(0,.17,age)*(1-smooth(.38,1.89,age));
  if(energy<.003)continue;
  const x=q.x-24*age,r=6+age*63,y=4+age*6+Math.sin(stamp*5)*2;
  g.save();g.globalAlpha*=energy;
  for(const side of [-1,1]){
   const a=side>0?.12:Math.PI+.16;g.beginPath();g.ellipse(x,y,r,r*.114,.02,a,a+1.26);
   g.lineWidth=1.5;g.strokeStyle='#e8f4caaf';g.stroke();g.beginPath();g.ellipse(x,y+2,r,r*.113,.02,a+.07,a+1.52);g.lineWidth=1.03;g.strokeStyle='#123f42ab';g.stroke();
  }g.restore();
 }
 g.restore();
}
export function lampWater(g:any,x:number,water:number,A:number,energy:number){
 if(energy<.006)return;
 g.save();g.globalCompositeOperation='screen';g.globalAlpha*=energy;
 radiance(g,x,water+9,71,56,'#ffaf43',.47);
 for(let j=0;j<23;j++){
  const u=j/23,ph=1.63*A+j*2.19,xx=x+(3+22*u)*Math.sin(ph),y=water+4+u*76+Math.sin(ph*.31)*2;
  oval(g,xx,y,(1.5+hash(231+j)*16)*(.9+.22*Math.sin(ph)),1.3-u*.81,rgba(j%2?'#ffc054':'#fff9b8',(.92-.81*u)*(.85+.15*Math.cos(ph*1.7))));
 }g.restore();
}
