import {rgba,hash,TAU,clamp,oval,poly,line,gradient,type Point} from './fx-kit';
import {radiance,ramp,blend} from './film-paint';
import {flower,stroke,finishes} from './surface-detail';
import type {CreatureProfile} from './creature-profiles';

// Finishes are chosen for the vehicle, separately from the costume.
export const coach:Record<string,[string,string,string,string,number]>={
 default:['#142329','#784a21','#f6bf6c','#fff5cd',36],dawn:['#341a14','#7e3624','#e79848','#ffdd9d',12],
 bronze:['#062831','#427568','#dfab52','#ffedaf',16],phil:['#19271d','#73753a','#e3b661','#fff0b2',12],
 qin:['#151c20','#783223','#bc8350','#fce6ae',12],han:['#103d43','#327e72','#e9bc6c','#fffbd1',10],
 wei:['#193e43','#5f794d','#cbb466','#e6f1c0',18],tang:['#351723','#913427','#e7a046','#fff2af',12],
 song:['#142b36','#614125','#b98c4b','#ffe0a8',14],yuan:['#2c201a','#773e22','#d79a4d','#ffe8b0',18],
 ming:['#092548','#134b87','#9cbed2','#fff7d7',10],qing:['#171828','#245e5b','#e7b65a','#ffefbb',12],
 rep:['#122431','#455663','#dc8e42','#ffe8b1',10],modern:['#13282e','#345a69','#b8cacc','#fff6d7',32],
 today:['#0a1733','#275d8d','#77ddeb','#fff5d4',16],epi:['#413f33','#93603c','#ebc586','#fff6ca',16]
};
function alloy(g:any,x:number,y:number,x2:number,y2:number,p:string[]|any){return gradient(g,[x,y],[x2,y2],[[0,p[0]],[.15,p[1]],[.31,p[3]],[.38,p[2]],[.69,p[1]],[.84,p[2]],[1,p[0]]]);}
function stud(g:any,x:number,y:number,r:number,s:any){
 oval(g,x+.55,y+1.04,r*1.08,r*1.11,s[0]);oval(g,x,y,r,r,alloy(g,x-r*.65,y-r,x+r*.65,y+r,s));oval(g,x-.22*r,y-.42*r,.37*r,.23*r,s[3]);
}
function arc(g:any,r:number,c:any,w:number,start=0,end=TAU){g.beginPath();g.arc(0,0,r,start,end);g.lineWidth=w;g.strokeStyle=c;g.stroke();}
export function engraveWheel(g:any,id:string,w:any){
 const p=coach[id],r=w.r,wire=id==='modern'||id==='default',pearl=id==='ming'||id==='han'||id==='epi',hover=id==='today';
 // Spin the individual metal parts with the axle. Illumination of the outside
 // rim is applied in the renderer so the virtual light stays still.
 const outer=wire?.946:id==='bronze'?.886:.953;
 const metal=alloy(g,-r,-r*.74,r*.79,r,p);
 arc(g,r*outer,p[0],r*.038);arc(g,r*outer,metal,r*.023);
 arc(g,r*(outer-.039),p[3],.95);arc(g,r*(outer-.052),p[0],1.35);
 const n=p[4];for(let j=0;j<n;j++){
  const a=TAU*j/n;g.save();g.rotate(a);
  if(wire){g.fillStyle=p[1];g.fillRect(r*.863,-1.5,r*.055,3);g.fillStyle=p[3];g.fillRect(r*.872,-.91,r*.045,.9);}
  else if(hover){
   const gr=ramp(g,-9,8,p[1],p[2],p[3],p[1]);arc(g,r*.895,gr,r*.046,-.139,.139);arc(g,r*.922,p[3],.7,-.115,.094);
   line(g,[[r*.859,-6],[r*.87,-8],[r*.939,-8]],'#122944',1.1);
  }else{
   const a=r*(outer-.018),len=TAU*r*(outer-.018)/n;
   if(id==='bronze'||id==='qin'||id==='rep'){
    g.fillStyle=p[0];g.fillRect(a-6,-3,12,6);g.fillStyle=metal;g.fillRect(a-5,-2,10,4);stud(g,a,0,2.2,p);
   }else if(pearl||id==='tang'||id==='qing'){
    stroke(g,p[2],1.1,c=>{c.moveTo(a,-len*.33);c.quadraticCurveTo(a-7,-len*.22,a,-5);c.moveTo(a,5);c.quadraticCurveTo(a-7,len*.22,a,len*.33)});
    oval(g,a,0,2.8,3.35,p[0],p[3],.82);oval(g,a-.2,-.4,1.5,2,'#42b4a5');
   }else{stud(g,a,0,2.4,p);arc(g,r*.857,p[2],1.2,.038,TAU/n*.78);}
  }g.restore();
 }
 if(!hover){
  const boss=r*(wire?.105:id==='epi'?.111:.171);
  oval(g,0,0,boss,boss,metal,p[0],1.2);arc(g,boss*.91,p[3],1.1);arc(g,boss*.77,p[0],1.45);
  for(let i=0;i<8;i++){const a=i*TAU/8;stud(g,boss*.66*Math.cos(a),boss*.66*Math.sin(a),boss*.11,p);}
  const pts:Point[]=Array.from({length:6},(_,i)=>[boss*.48*Math.cos(i*TAU/6),boss*.48*Math.sin(i*TAU/6)]);
  poly(g,pts,alloy(g,-boss*.4,-boss*.4,boss*.4,boss*.4,p),p[0],.95);oval(g,0,0,boss*.23,boss*.23,p[0],p[3],.83);
 }
}
const trim:Record<string,number[][]>={
 default:[[326,586,431,519],[431,519,538,585],[538,585,665,503],[665,503,736,586]],
 dawn:[[316,561,640,535]],bronze:[[322,526,684,523]],phil:[[279,533,665,483],[353,552,776,549]],qin:[[314,523,693,505]],han:[[350,532,618,522]],
 wei:[[365,578,642,558]],tang:[[354,548,646,546]],song:[[335,549,683,559]],yuan:[[396,498,681,509]],ming:[[313,575,718,568]],
 qing:[[371,518,727,503]],rep:[[329,560,754,559]],modern:[[300,590,481,520],[481,520,731,590],[481,520,552,590]],today:[[389,539,701,493]],epi:[[353,561,650,512]]
};
function band(g:any,p:any,v:number[],id:string){
 const [x,y,x1,y1]=v,L=Math.hypot(x1-x,y1-y),wire=id==='default'||id==='modern'||id==='phil';
 g.save();g.translate(x,y);g.rotate(Math.atan2(y1-y,x1-x));
 if(wire){
  for(const x of [10,L-20]){g.fillStyle=alloy(g,0,-6,0,6,p);g.fillRect(x,-7,13,14);for(let j=1;j<13;j+=3)line(g,[[x+j,-7],[x+j,7]],p[0],.91,.8);}
  g.restore();return;
 }
 const dark=p[0],light=p[3];const n=Math.max(4,Math.round(L/32));
 g.fillStyle=ramp(g,-6,7,rgba(p[2],.8),rgba(p[0],.82),rgba(p[1],.74),rgba(p[0],.84),rgba(p[2],.71));g.fillRect(0,-6,L,13);
 line(g,[[0,-5],[L,-5]],light,1,.93);line(g,[[0,6],[L,6]],dark,1.5,.93);
 for(let i=0;i<n;i++){
  const a=i*L/n,b=(i+1)*L/n,c=(a+b)/2;
  if(id==='ming'||id==='qing'||id==='tang'||id==='han'||id==='epi'){
   for(const d of [-1,1])stroke(g,id==='ming'?'#a6d3e6':light,.84,q=>{q.moveTo(a,0);q.quadraticCurveTo(c,d*8,b,0);});
   flower(g,c,0,4.65,5,p[1],p[2],p[3],.25);
  }else if(id==='today'){line(g,[[a,2],[a+5,-2],[b-8,-2]],p[2],1.3);oval(g,b-6,-2,1.3,1.3,light);}
  else if(id==='bronze'||id==='dawn'||id==='qin')line(g,[[a,-3],[a+7,4],[b-8,4],[b-2,-3],[a+10,-3],[a+12,.4],[b-10,.4]],p[2],1.3);
  else for(const side of [-1,1])line(g,[[a+4,side*2],[b-4,side*2]],light,1,.65);
  stud(g,a,0,2.5,p);
 }
 g.restore();
}
export function detailVehicle(g:any,p:CreatureProfile,kind:string,b:number[]){
 const id=p.id,tone=coach[id],[x,y,w,h]=b,fg=kind==='chassisFront';
 g.lineCap='round';g.lineJoin='round';radiance(g,x+w*.36,y+h*.22,w*.63,h*.54,tone[3],.22);
 radiance(g,x+w*.59,y+h,w*.68,h*.35,tone[0],.54);
 if(fg||!['ming','rep','song'].includes(id))for(const t of trim[id])band(g,tone,t,id);
 if(id==='tang'||id==='han'){
  const px=id==='han'?710:697,py=id==='han'?453:489;
  stroke(g,tone[0],7,c=>{c.moveTo(px-48,py+12);c.quadraticCurveTo(px-19,py+55,px+38,py+39);});
  stroke(g,tone[2],3.5,c=>{c.moveTo(px-48,py+12);c.quadraticCurveTo(px-19,py+55,px+38,py+39);});
  for(let i=-3;i<=3;i++)stud(g,px+10*i,py+40-((i-1)**2)*.92,3.7,tone);
  flower(g,px-10,py+39,11,7,tone[1],'#197e6b',tone[3]);
 }
 if(id==='ming'&&!fg){for(let k=0;k<6;k++){
  const x=250+k*8;stroke(g,rgba('#164471',.53),1.2,q=>{q.moveTo(x,503);q.quadraticCurveTo(315,406,307,229+k*15)});
 }}
 if(id==='rep'){
  for(let k=0;k<5;k++){const x=372+k*74;g.fillStyle=alloy(g,x-5,0,x+5,0,tone);g.fillRect(x-5,552,11,40);for(const y of [555,582])stud(g,x,y,3.6,tone);}
 }
 if(id==='modern'){
  for(const xx of [194,292]){g.fillStyle=ramp(g,461,523,'#c99045','#8d592d','#4c392c');g.fillRect(xx,430,9,80);for(let j=0;j<6;j++)oval(g,xx+4.5,450+j*12,1,1,tone[3]);}
 }
 if(id==='wei'||id==='song'||id==='today'||id==='epi'||id==='ming'){
  for(let i=0;i<3;i++)stroke(g,rgba(i===1?tone[0]:tone[3],.7),i===1?2.7:1.18,q=>{
   const yy=id==='today'?512:id==='epi'?533:id==='wei'?583:574;
   q.moveTo(172,yy+i*4-27);q.bezierCurveTo(323,yy+i*4+36,669,yy+i*4+19,860,yy+i*4-46);
  });
 }
}
