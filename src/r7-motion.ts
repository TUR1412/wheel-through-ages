import {TAU,clamp,rgba,oval,line,gradient,poly,type Point} from './fx-kit';
import {radiance,ramp} from './film-paint';
import {direction} from './choreography';
import type {CreatureProfile} from './creature-profiles';

// A travelling highlight reflects the sky in a fixed direction. The engraved
// surface turns underneath it. Positions below are in the wheel's local units.
function arc(g:any,x:number,y:number,r:number,a:number,b:number,col:any,w:number){
 g.beginPath();g.arc(x,y,r,a,b);g.strokeStyle=col;g.lineWidth=w;g.stroke();
}
const nightRim=new Set(['today','ming','song','modern','wei']);
export function rimLight(g:any,p:CreatureProfile,w:any,angle:number,T:number,lean:number){
 const r=w.r,d=direction(T-3),cold=nightRim.has(p.id),sky=cold?'#daffff':'#ffebaf',metal=cold?'#618ba6':'#d5a060';
 const ax=-2.12-lean+.14*Math.sin(T*.74+w.x*.013),s=clamp(.50+.25*Math.sin(angle*2+.7)+.19*d.gather+.15*d.attack);
 const a=p.id==='bronze'?.89:p.id==='default'?.944:.958;
 g.save();g.translate(w.x,w.y);g.lineCap='round';
 for(const [start,len,source] of [[ax,.75,sky],[ax+Math.PI,.46,metal]] as [number,number,string][]){
  const x=Math.cos(start),y=Math.sin(start),key=g.createLinearGradient((x-y*len)*r,(y+x*len)*r,(x+y*len)*r,(y-x*len)*r);
  key.addColorStop(0,rgba(source,0));key.addColorStop(.33,rgba(source,.26*s));key.addColorStop(.5,rgba(source,.52+s*.4));key.addColorStop(.67,rgba(source,.26*s));key.addColorStop(1,rgba(source,0));
  arc(g,0,0,r*a,start-len,start+len,key,Math.max(1.16,r*.025));arc(g,0,0,r*(a-.055),start-len*.77,start+len*.77,key,.94);
 }
 const x=r*a*Math.cos(ax),y=r*a*Math.sin(ax);g.save();g.translate(x,y);g.rotate(ax+Math.PI/2);g.globalCompositeOperation='screen';
 radiance(g,0,0,r*.26,4.4,sky,(.14+.21*s));g.restore();
 // The toroidal drive has an open centre. Its index and pick-up only follow
 // the thin inner race, leaving the central void clear.
 if(p.id==='today'){
  const n=w.r>90?8:5;
  for(let i=0;i<n;i++){
   const b=i*TAU/n+angle,lit=Math.max(0,Math.cos(b-ax));if(lit<.1)continue;
   arc(g,0,0,r*.878,b-.105,b+.105,rgba('#c0ffff',lit*lit*.89),1.8);
  }
 }else{
  const rr=r*(p.id==='default'||p.id==='modern'?.087:.121);
  arc(g,0,0,rr,-2.65,-.6,rgba(sky,.79),1.2);arc(g,0,0,rr,.18,2.55,rgba('#131c21',.62),1.3);
 }g.restore();
}
function roller(g:any,c:Point,r:number,phase:number,p:CreatureProfile,n:number){
 const [x,y]=c;g.save();g.translate(x,y);
 const rim=gradient(g,[-r,-r],[r,r],[[0,'#263639'],[.24,p.palette.joint],[.38,'#fff4c4'],[.65,p.palette.dark],[.9,p.palette.joint],[1,'#20292c']]);
 arc(g,0,0,r*.76,0,TAU,'#17282d',r*.31);arc(g,0,0,r*.76,0,TAU,rim,r*.22);
 for(let k=0;k<n;k++){
  const phi=TAU*k/n+phase,x=Math.cos(phi),y=Math.sin(phi);
  line(g,[[x*r*.86,y*r*.86],[x*r,y*r]],rim,r*.115);
  if(k%4===0)line(g,[[x*r*.2,y*r*.2],[x*r*.71,y*r*.71]],rim,r*.132);
 }
 oval(g,0,0,r*.34,r*.34,rim,'#15262a',.9);oval(g,0,0,r*.18,r*.18,'#4d5346','#d8c699',.8);
 g.restore();
}
// The two straight parts of an open chain are common tangents. Pitch and
// link velocity are shared by the rear sprocket and the larger chainwheel.
export function chainGeometry(rear:{x:number,y:number},p:CreatureProfile){
 const cr=p.legs.pedal!, [x,y]=cr.center,rx=rear.x,ry=rear.y,gear=cr.gear||1;
 const R=cr.radius*.68,r=R/gear,L=Math.hypot(x-rx,y-ry);
 if(L<=R+r)throw Error('Sprockets overlap in '+p.id);
 const a=Math.atan2(y-ry,x-rx),b=Math.acos((r-R)/L),upper=a-b,lower=a+b;
 const at=(x:number,y:number,r:number,t:number):Point=>[x+r*Math.cos(t),y+r*Math.sin(t)];
 const straight=Math.sqrt(L*L-(R-r)**2),length=2*straight+R*2*b+r*(TAU-2*b);
 const links=Math.round(length/(TAU*R/24));
 return {rx,ry,x,y,r,R,gear,upper,lower,length,pitch:length/links,links,
  rearTop:at(rx,ry,r,upper),rearBase:at(rx,ry,r,lower),frontTop:at(x,y,R,upper),frontBase:at(x,y,R,lower)};
}
function chain(g:any,rear:any,p:CreatureProfile,phase:number){
 const q=chainGeometry(rear,p),{rx,ry,x,y,r,R,gear,upper,lower,pitch}=q;
 g.save();roller(g,[rx,ry],r,phase*gear,p,Math.round(24/gear));roller(g,[x,y],R,phase,p,24);
 // The larger chainwheel has more than half a turn in contact. The two arc
 // sweeps add up to one turn. The straight runs share the same outward normals.
 g.beginPath();g.moveTo(...q.rearTop);g.lineTo(...q.frontTop);
 g.arc(x,y,R,upper,lower);g.lineTo(...q.rearBase);g.arc(rx,ry,r,lower,upper+TAU);g.closePath();
 g.lineJoin='round';g.lineCap='butt';g.strokeStyle='#142329';g.lineWidth=3.95;g.stroke();
 g.strokeStyle=p.palette.joint;g.lineWidth=2.46;g.stroke();
 g.setLineDash([pitch*.59,pitch*.41]);g.lineDashOffset=-(phase*R)%pitch;
 g.strokeStyle='#f9e5b4';g.lineWidth=1.35;g.stroke();g.restore();
}
export function transmission(g:any,p:CreatureProfile,drive:any,wheels:any[],crank:number,T:number){
 const rear=wheels[0];
 if(drive.mode==='pedal'&&p.legs.pedal){chain(g,rear,p,crank);return;}
 if(!['ratchet','treadle','valve','reins'].includes(drive.mode))return;
 g.save();g.lineCap='round';
 for(let i=0;i<2;i++){
  const [x,y]=drive.platforms[i],px=x-23,py=y+17,[fx,fy]=drive.feet[i],len=Math.hypot(fx-px,fy-py);
  g.save();g.translate(px,py);g.rotate(Math.atan2(fy-py,fx-px));
  const c=ramp(g,-3,3,'#26373c',p.palette.light,p.palette.joint,p.palette.dark);
  for(const u of [.28,.39,.72]){g.fillStyle=c;g.fillRect(u*len,-3.7,2.4,7.4);}
  oval(g,0,0,4.3,4.3,c,'#112832',.76);line(g,[[-1.9,0],[1.9,0]],'#242822',.8);g.restore();
 }
 if(drive.mode==='valve'){
  const col=ramp(g,527,568,'#776453','#f7cd87','#92583a','#462e22');
  for(let k=0;k<5;k++){g.fillStyle=col;g.fillRect(558+7*k,531,4,34);}
  const t=drive.stroke;oval(g,575,538,11,11,'#493426','#c69a65',2);oval(g,575,538,9,9,'#eee5bf');
  line(g,[[575,538],[575+6*Math.sin(t*.68+.12),538-6*Math.cos(t*.68+.12)]],'#953830',1.8);oval(g,575,538,1.8,1.8,'#754130');
 }
 g.restore();
}
// Tapered toe shadows and miniature knuckles follow the exact IK joints.
export function webbing(g:any,p:CreatureProfile,leg:any,near:boolean,mode:string){
 const [x,y]=leg.foot,[kx,ky]=leg.knee;const w=p.legs.width;
 const z=mode==='balance'?.67:1,ink='#192e34';g.save();g.globalAlpha*=near?.97:.69;
 g.translate(x,y);g.scale(z,z);const skin=gradient(g,[-1,-8],[2,2],[[0,p.palette.mid],[.47,p.palette.light],[1,p.palette.joint]]);
 g.beginPath();g.moveTo(-8,-1);g.quadraticCurveTo(-5,-6,-3,-7);g.quadraticCurveTo(8,-6,19,-.2);g.quadraticCurveTo(4,1.7,-8,-1);g.fillStyle=skin;g.fill();
 for(let i=0;i<3;i++){
  const end=3+i*7;line(g,[[-1+i*.6,-4],[end-4,-2.3],[end,0]],ink,.91,.64);
  line(g,[[end-2,-1.6],[end+.3,-.55]],p.palette.light,.92,.92);
 }
 g.restore();g.save();g.translate(kx,ky);g.rotate(Math.atan2(y-ky,x-kx));
 for(const f of [.43,.58,.74]){const x=f*Math.hypot(y-ky,leg.foot[0]-kx),h=w*(.48-.16*f);line(g,[[x,-h],[x+.65,h]],ink,.86,.71);line(g,[[x+1.06,-h],[x+1.71,h]],p.palette.light,.77,.8);}
 g.restore();
}
