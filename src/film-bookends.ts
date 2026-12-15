import {ride,PRE,worldPoint} from './world';
import {radiance,ramp} from './film-paint';
import {lampWater} from './r7-festival';
import {clamp,mix,smooth,TAU,rgba,line,oval,gradient,metalTitle,fineText,seal,type Point} from './fx-kit';

// Opening and coda share the *actual* travelling wheel and road. No thumbnails,
// detached emblem wheel or retrospective album is constructed here.
function world(g:any,c:any){g.translate(960,540);g.rotate(c.tilt);g.scale(c.S,c.S);g.translate(-c.x,-c.y);}
const spanStart=ride(207.4),spanLength=3820;
function stoneBridge(g:any,cam:any,near:boolean){
 const x0=spanStart,len=spanLength,x1=x0+len;if(cam.x+1700/cam.S<x0||cam.x-1700/cam.S>x1)return;
 g.save();world(g,cam);
 // The front parapet only covers the lowest part of the wheel. Its posts are
 // staggered relative to the posts on the far side of the deck.
 if(near){
  line(g,[[x0,858],[x1,858]],'#32545a',5,.89);
  line(g,[[x0,856],[x1,856]],'#d0ccb0',1.8);
  g.beginPath();for(let x=x0+44;x<x1;x+=88){g.moveTo(x,856);g.lineTo(x,828);}
  g.strokeStyle='#406066';g.lineWidth=4.8;g.stroke();g.strokeStyle='#c2c6ab';g.lineWidth=2.3;g.stroke();
  line(g,[[x0,836],[x1,836]],'#304d52',4,.91);line(g,[[x0,835],[x1,835]],'#dfd5ad',1.75);
  g.beginPath();for(let x=x0+44;x<x1;x+=88){g.moveTo(x+3.2,827);g.arc(x,827,3.2,0,TAU);}g.fillStyle='#ded0a3';g.fill();
  g.restore();return;
 }
 const wall=gradient(g,[0,842],[0,1090],[[0,'#b9b99a'],[.11,'#77948a'],[.62,'#365d60'],[1,'#173e4b']]);
 g.beginPath();g.rect(x0,850,len,330);
 const arches=5,step=len/arches;for(let i=0;i<arches;i++){const c=x0+step*(i+.5),r=step*.43;g.moveTo(c-r,1180);g.lineTo(c-r,1040);g.bezierCurveTo(c-r,866,c+r,866,c+r,1040);g.lineTo(c+r,1180);g.closePath();}
 g.fillStyle=wall;g.fill('evenodd');
 // Keep the masonry joints off the open water visible through all five arches.
 g.save();g.clip('evenodd');g.globalAlpha=.19;
 for(let row=0;row<5;row++){
  const y=878+row*42;g.beginPath();g.moveTo(x0,y);g.lineTo(x1,y);
  for(let x=x0+69*(row%2);x<x1;x+=138){g.moveTo(x,y-31);g.lineTo(x,y);}
  g.strokeStyle='#a7b5a3';g.lineWidth=.8;g.stroke();
 }g.restore();
 for(let i=0;i<arches;i++){const c=x0+step*(i+.5),r=step*.43;g.beginPath();g.moveTo(c-r,1100);g.lineTo(c-r,1040);g.bezierCurveTo(c-r,866,c+r,866,c+r,1040);g.lineTo(c+r,1100);g.strokeStyle='#b4c2a8';g.lineWidth=7;g.stroke();g.strokeStyle='#244b51';g.lineWidth=2;g.stroke();
  g.beginPath();for(let k=0;k<=17;k++){const a=Math.PI+k/17*Math.PI,x=c+Math.cos(a)*r,y=1040+Math.sin(a)*142;g.moveTo(x,y);g.lineTo(c+Math.cos(a)*(r+18),1040+Math.sin(a)*166);}g.strokeStyle='#8ea89b';g.lineWidth=1.3;g.globalAlpha=.8;g.stroke();g.globalAlpha=1;
 }
 g.fillStyle=gradient(g,[0,849],[0,869],[[0,'#d1d0ab'],[.22,'#96af9b'],[1,'#3e6668']]);g.fillRect(x0-8,849,len+16,20);
 line(g,[[x0,850],[x1,850]],'#e0d7ae',2,.86);
 g.beginPath();for(let x=x0;x<x1;x+=88){g.moveTo(x,850);g.lineTo(x,810);}g.strokeStyle='#729289';g.lineWidth=3.2;g.globalAlpha=.75;g.stroke();g.beginPath();for(let x=x0;x<x1;x+=88){g.moveTo(x+5,808);g.arc(x,808,5,0,TAU);}g.fillStyle='#b8bea1';g.fill();g.globalAlpha=1;
 line(g,[[x0,821],[x1,821]],'#9fb19a',2.5,.8);
 g.restore();
}
function riverLights(g:any,A:number,cam:any,pass:0|1){
 const enter=smooth(192,199,A)*(1-smooth(229,236,A));if(enter<.003)return;
 g.save();g.globalAlpha*=enter;const drift=(ride(A)-ride(190))*.07;
 // Deliberate floating paper lanterns: a dark hull, folded paper and a reflected
 // flame. Their spacing belongs to world distance, not a screen random emitter.
 for(let i=-1;i<24;i++){
  const wx=ride(190)+i*505+Math.sin(i*2.7)*128+drift,wy=957+((i+3)%3)*32+Math.sin(A*1.3+i)*2;
  const p=worldPoint(cam,wx,wy),sz=(i%3===0?1:.7)*cam.S;
  if(p[0]<-100||p[0]>2020||p[1]<700||p[1]>1080)continue;
  if(pass===0){g.save();g.translate(...p);g.scale(sz,sz);g.rotate(Math.sin(A*.7+i)*.035);
   // Ribbed folded paper over a low dark hull; crisp panels replace per-lantern blur.
   g.fillStyle='#a77b4c';g.beginPath();g.moveTo(-22,0);g.lineTo(-11,9);g.lineTo(15,9);g.lineTo(24,-1);g.closePath();g.fill();
   radiance(g,0,-14,53,47,'#ffb035',.41+.09*Math.cos(4*A+i));
   g.fillStyle=ramp(g,-28,0,'#ec793c','#ffcf62','#f17638');g.beginPath();g.moveTo(-18,-1);g.lineTo(-12,-26);g.lineTo(11,-26);g.lineTo(18,-1);g.closePath();g.fill();
   g.fillStyle='#f2dba9';g.fillRect(-7,-24,11,19);g.fillStyle='#9c7048';g.fillRect(10,-22,2,19);line(g,[[-15,-1],[0,-26],[15,-1]],'#fff1c5',.9,.9);line(g,[[0,-26],[0,-1]],'#fff4cc',.8,.85);oval(g,0,-10,2.4,6,'#fff3c3');g.restore();
  }else {g.save();g.translate(...p);g.scale(sz,sz);lampWater(g,0,7,A+i*.5,.61);g.restore();}
 }
 g.restore();
}
function newDawn(g:any,A:number,cam:any){
 const u=smooth(217,237,A);if(u<.001)return;
 const veil=gradient(g,[0,70],[0,1000],[[0,rgba('#111f36',u*.50)],[.46,rgba('#c4a17d',u*.34)],[.74,rgba('#efc88d',u*.56)],[1,rgba('#426970',u*.08)]]);g.fillStyle=veil;g.fillRect(0,60,1920,960);
 const x=1470-42*smooth(220,240,A),y=mix(765,365,smooth(220,238,A)),r=85;
 const light=g.createRadialGradient(x,y,12,x,y,560);light.addColorStop(0,rgba('#e8c28d',u*.4));light.addColorStop(.25,rgba('#dfb47c',u*.16));light.addColorStop(1,rgba('#eac08d',0));g.fillStyle=light;g.fillRect(x-560,80,1120,920);
 g.save();g.globalAlpha*=u;oval(g,x,y,r,r,gradient(g,[x-r,y-r],[x+r,y+r],[[0,'#f1e5be'],[.5,'#d7bc8d'],[1,'#997f65']]));g.restore();
 // Rising sun is reflected in separated brush strokes, not a vertical light beam.
 const reveal=smooth(226,237,A);for(let k=0;k<24;k++){const yy=747+k*11,w=(30+k*5.3)*(1+.10*Math.sin(k*2.3+A*.2));line(g,[[x-w+Math.sin(k+A)*9,yy],[x+w,yy]],'#dbc394',1.5,reveal*(.12-k*.003));}
}
function introTitle(g:any,T:number){
 const a=smooth(1.65,2.9,T)*(1-smooth(8.5,10.8,T));if(a<.002)return;
 g.save();g.globalAlpha*=a;
 // Sparse editorial typography occupies the blank left field, never a card.
 g.textAlign='left';g.textBaseline='alphabetic';g.shadowColor='#031a23a8';g.shadowBlur=14;g.shadowOffsetY=3;
 g.fillStyle='#c5c9ac';g.font='400 19px FilmSerif,serif';g.fillText('山 河 长 镜',163,334);
 g.font='600 103px FilmSerif,"KaiTi",serif';g.fillStyle=gradient(g,[150,370],[710,476],[[0,'#f2e9c9'],[.55,'#d6c797'],[1,'#a2b6a3']]);g.fillText('一轮过千秋',151,466);
 g.shadowColor='transparent';line(g,[[163,510],[296,510]],'#dcc897',1,.76);g.font='400 17px FilmSerif,serif';g.fillStyle='#b5c4b3';g.fillText('W H E E L   T H R O U G H   A G E S',163,555);
 seal(g,180,635,30,'行',.8);g.restore();
}
function codaType(g:any,A:number){
 const a=smooth(230.7,233,A)*(1-smooth(239,240,A));if(a<.002)return;
 g.save();g.globalAlpha*=a;
 // The rider stays below-left and the sun stays right. The final title inhabits
 // the sky between them; no scene thumbnails, pseudo lyric or credit substitution.
 metalTitle(g,'一轮过千秋',860,308,106,1,11,A*.08);
 fineText(g,'作者 TUR1412',860,405,23,'#eee0b9',1,2);
 fineText(g,'联合开发 opus55 × astra',860,450,22,'#d2d9bc',1,1.5);
 seal(g,1190,491,26,'行',.9);g.restore();
}
export function drawFilmBookends(g:any,T:number,cam:any,assets:any,pass:0|1){
 const A=T-PRE;
 if(pass===0){
  if(A>191){newDawn(g,A,cam);riverLights(g,A,cam,1);riverLights(g,A,cam,0);stoneBridge(g,cam,false);}
 }else {
  if(T<11)introTitle(g,T);
  if(A>191){stoneBridge(g,cam,true);codaType(g,A);}
 }
}
