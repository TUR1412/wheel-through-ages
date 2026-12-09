import type {CreatureProfile,V2} from './creature-profiles';
export type DriveMode='pedal'|'treadle'|'ratchet'|'reins'|'oar'|'sail'|'valve'|'balance';
export const DRIVE_MODE:Record<string,DriveMode>={default:'pedal',dawn:'treadle',bronze:'ratchet',phil:'treadle',qin:'reins',han:'reins',wei:'oar',tang:'reins',song:'oar',yuan:'reins',ming:'sail',qing:'ratchet',rep:'valve',modern:'pedal',today:'balance',epi:'sail'};
export const DRIVE_NAMES:Record<string,string>={default:'脚踏链轮 · 翼持转向索',dawn:'陶轮摇板 · 双索前轴',bronze:'棘轮踏鼓 · 铜杆调向',phil:'竹节踏板 · 风翼拉索',qin:'双舵踏板 · 拉缰转轴',han:'鞍侧摇板 · 玉马缰绳',wei:'竹弦踏轮 · 翼推琴舟橹',tang:'三彩踏架 · 瑞兽缰',song:'脚踏桨轮 · 翼撑短橹',yuan:'马鞍摇板 · 双缰',ming:'青花踏轮 · 帆索牵引',qing:'月门链轮 · 雕漆舵',rep:'踏阀活塞 · 翼推汽杆',modern:'通勤脚踏 · 链轮传动',today:'脚控姿态板 · 晶翼导流',epi:'金月踏轮 · 白翼风帆'};
const TAU=Math.PI*2,clamp=(x:number,a=0,b=1)=>Math.max(a,Math.min(b,x));
export type DriveState={mode:DriveMode;phase:number;wheelPhase:number;stroke:number;feet:[V2,V2];platforms:[V2,V2];effort:number;wingShoulder:number;wingElbow:number;wingSpread:number;bodyShift:V2;bodyLean:number; releaseGrip:boolean;surface:string; crank?:{center:V2,radius:number};};
export function driveLegLengths(p:CreatureProfile):[number,number]{const short=['dawn','bronze','qin','han','tang','ming','today','epi'].includes(p.id);return short?[Math.max(46,p.legs.lengths[0]),Math.max(46,p.legs.lengths[1])]:p.legs.lengths;}
export function sampleDrive(p:CreatureProfile,pose:any,T:number,wheelR=100):DriveState{
 const mode=DRIVE_MODE[p.id],scale=pose.scale??.83,r=pose.reaction||{},effort=clamp((pose.speed||220)/340,.35,1),phase=(pose.distance||0)/(scale*wheelR)/1.18+p.head.phase,stroke=Math.sin(phase),power=Math.cos(phase),out=p.wing.wrist[0]<p.wing.shoulder[0]?1:-1;
 const feet=p.legs.feet.map(q=>[q[0],q[1]] as V2) as [V2,V2],platforms=p.legs.feet.map(q=>[q[0],q[1]] as V2) as [V2,V2];let crank:DriveState['crank'];
 if(mode==='pedal'&&p.legs.pedal){const cr=p.legs.pedal,cp=(pose.distance||0)/(scale*wheelR)/cr.gear;for(let i=0;i<2;i++){const a=cp+(i?0:Math.PI);feet[i]=[cr.center[0]+Math.cos(a)*cr.radius,cr.center[1]+Math.sin(a)*cr.radius];}crank={center:cr.center,radius:cr.radius};}
 else {for(let i=0;i<2;i++){const sign=i?1:-1,ph=phase+(i?0:Math.PI),base=p.legs.feet[i],short=Math.hypot(p.legs.hips[i][0]-base[0],p.legs.hips[i][1]-base[1])<60,amp=mode==='balance'?16:short?20:22;feet[i]=[base[0]+Math.cos(ph)*(mode==='valve'?3:mode==='balance'?5:8),base[1]+Math.sin(ph)*amp];}}
 // A complete load/recovery stroke drives both controls and the organism. Idle remains alive.
 const amp=mode==='pedal'?.16:mode==='oar'?.32:mode==='sail'?.25:mode==='balance'?.28:mode==='reins'?.22:.24;
 const wingShoulder=out*(.035+amp*(.5+.5*Math.sin(phase-.22))+.10*clamp(r.wing||0)),wingElbow=out*(.018+.085*(.5+.5*Math.sin(phase-.65))),wingSpread=.035+.07*(.5+.5*Math.sin(phase-.5));
 return {mode,phase,wheelPhase:(pose.distance||0)/(scale*wheelR),stroke,feet,platforms,effort,wingShoulder,wingElbow,wingSpread,bodyShift:[(mode==='balance'?5:4)*stroke,-(['dawn','bronze','qin','han','tang','ming'].includes(p.id)?25:5)-(mode==='pedal'?3:5)*Math.cos(phase*2)],bodyLean:(mode==='oar'?.045:.024)*stroke,releaseGrip:p.id==='song'&&T-3>=96.35&&T-3<99.3,surface:pose.surface||'road',crank};
}
const stroke=(g:any,a:V2,b:V2,c:any,w=1)=>{g.beginPath();g.moveTo(...a);g.lineTo(...b);g.strokeStyle=c;g.lineWidth=w;g.lineCap='round';g.stroke();};
function disc(g:any,x:number,y:number,r:number,p:CreatureProfile){const gr=g.createRadialGradient(x-r*.3,y-r*.35,.1,x,y,r);gr.addColorStop(0,p.palette.light);gr.addColorStop(.45,p.palette.joint);gr.addColorStop(1,p.palette.dark);g.fillStyle=gr;g.strokeStyle=p.palette.dark;g.lineWidth=.8;g.beginPath();g.arc(x,y,r,0,TAU);g.fill();g.stroke();g.beginPath();g.arc(x,y,r*.55,0,TAU);g.strokeStyle=p.palette.light;g.stroke();}
function bar(g:any,a:V2,b:V2,w:number,p:CreatureProfile){const grad=g.createLinearGradient(a[0]-w,a[1],a[0]+w,a[1]);grad.addColorStop(0,p.palette.dark);grad.addColorStop(.4,p.palette.light);grad.addColorStop(.65,p.palette.joint);grad.addColorStop(1,p.palette.dark);stroke(g,a,b,p.palette.dark,w+1.2);stroke(g,a,b,grad,w);stroke(g,[a[0]-1,a[1]],[b[0]-1,b[1]],p.palette.light,.8);}
function rope(g:any,a:V2,b:V2,p:CreatureProfile,sag=15){g.beginPath();g.moveTo(...a);g.quadraticCurveTo((a[0]+b[0])/2,(a[1]+b[1])/2+sag,...b);g.strokeStyle=p.palette.dark;g.lineWidth=2.5;g.stroke();g.strokeStyle=p.palette.joint;g.lineWidth=1.25;g.stroke();}
/** Art coordinates. All foot and wing endpoints are the actual rig endpoints. */
export function drawDrive(g:any,p:CreatureProfile,d:DriveState,wingTip:V2,feet:Array<{foot:V2}>,wheels:any[],stage:0|1){g.save();const ws=[...wheels].sort((a,b)=>a.x-b.x),rear=ws[0],front=ws.at(-1)!,mode=d.mode;
 if(stage===0){
  if(mode!=='pedal'){
   for(let i=0;i<2;i++){const foot=d.feet[i],base=d.platforms[i],pivot:V2=[base[0]-23,base[1]+17];
    bar(g,[pivot[0]-12,pivot[1]+13],[pivot[0]+26,pivot[1]+13],5,p);bar(g,pivot,foot,5,p);disc(g,pivot[0],pivot[1],5,p);
    const wheel=i?front:rear,rotation=d.wheelPhase*(wheels.reduce((n,w)=>n+w.r,0)/wheels.length)/wheel.r,crank:V2=[wheel.x+Math.cos(rotation+(i?0:Math.PI))*wheel.r*.2,wheel.y+Math.sin(rotation+(i?0:Math.PI))*wheel.r*.2];
    bar(g,[pivot[0]+9,pivot[1]+2],crank,mode==='valve'?7:3.4,p);disc(g,crank[0],crank[1],3.7,p);
   }
  }
  if(['ratchet','treadle','reins'].includes(mode)){
   const y=Math.min(rear.y,front.y)-24;rope(g,[rear.x,y],[front.x,y],p,8);rope(g,[rear.x,y+11],[front.x,y+11],p,8);
   if(mode==='ratchet'){const cx=(rear.x+front.x)/2,cy=y+8;disc(g,cx,cy,24,p);for(let k=0;k<12;k++){const a=d.wheelPhase+k*TAU/12;stroke(g,[cx+Math.cos(a)*12,cy+Math.sin(a)*12],[cx+Math.cos(a)*23,cy+Math.sin(a)*23],p.palette.light,2);}}
  }
  if(mode==='valve'){const cx=575,cy=548;bar(g,[480,cy],[650,cy],13,p);g.fillStyle=p.palette.mid;g.strokeStyle=p.palette.dark;g.lineWidth=1;g.fillRect(cx-18,cy-19,36,38);g.strokeRect(cx-18,cy-19,36,38);bar(g,[cx+Math.sin(d.phase)*12,cy],[front.x-15,front.y-18],5,p);}
 }else{
  // Foot pads are above the near chassis: each has exactly one contacting webbed foot.
  for(let i=0;i<2;i++){if(mode==='pedal')continue;const q=d.feet[i];bar(g,[q[0]-18,q[1]+4],[q[0]+21,q[1]+4],5,p);for(let k=0;k<6;k++)stroke(g,[q[0]-14+k*6,q[1]+1],[q[0]-14+k*6,q[1]+6],p.palette.dark,.7);}
  if(d.releaseGrip){g.restore();return;}
  if(mode==='oar'&&d.surface!=='water'){
   const pivot:V2=[p.id==='song'?420:385,p.id==='song'?552:548];bar(g,pivot,wingTip,6,p);disc(g,pivot[0],pivot[1],8,p);const rearPoint:V2=[rear.x+28,rear.y-32];rope(g,pivot,rearPoint,p,12);bar(g,[rearPoint[0]-18,rearPoint[1]],[rearPoint[0]+25,rearPoint[1]],5,p);
  }else if(mode==='oar'){
   const pivot:V2=[p.id==='song'?420:385,p.id==='song'?552:548],v:V2=[wingTip[0]-pivot[0],wingTip[1]-pivot[1]],len=Math.hypot(...v)||1,tip:V2=[pivot[0]-v[0]/len*190,pivot[1]-v[1]/len*190];bar(g,wingTip,tip,7,p);disc(g,pivot[0],pivot[1],8,p);
   g.save();g.translate(...tip);g.rotate(Math.atan2(v[1],v[0])-Math.PI/2);const grad=g.createLinearGradient(-15,0,15,0);grad.addColorStop(0,p.palette.dark);grad.addColorStop(.45,p.palette.mid);grad.addColorStop(1,p.palette.light);g.fillStyle=grad;g.strokeStyle=p.palette.dark;g.beginPath();g.moveTo(-7,-8);g.quadraticCurveTo(-20,24,-15,70);g.quadraticCurveTo(0,82,15,70);g.quadraticCurveTo(20,24,7,-8);g.closePath();g.fill();g.stroke();stroke(g,[0,4],[0,65],p.palette.light,1);g.restore();
  }else if(mode==='sail'){
   const mast:V2=p.id==='ming'?[287,258]:[655,420];rope(g,wingTip,mast,p,8+Math.sin(d.phase)*6);const lower:V2=[front.x-35,front.y-85];rope(g,wingTip,lower,p,15);disc(g,mast[0],mast[1],6,p);
  }else if(mode==='balance'){
   // The wing controls a hinged crystal guide vane, the feet pressure the two boards.
   const hinge:V2=[480,508],point:V2=[wingTip[0],wingTip[1]],v:V2=[point[0]-hinge[0],point[1]-hinge[1]],ang=Math.atan2(v[1],v[0]);bar(g,hinge,point,4,p);disc(g,...hinge,7,p);g.save();g.translate(...hinge);g.rotate(ang);g.fillStyle='#abd5d577';g.strokeStyle=p.palette.light;g.lineWidth=1;g.beginPath();g.moveTo(12,0);g.lineTo(90,-18);g.lineTo(110,0);g.lineTo(90,18);g.closePath();g.fill();g.stroke();g.restore();
  }else{
   const base:V2=mode==='pedal'?[front.x-25,front.y-105]:[front.x-30,Math.min(front.y-75,p.legs.feet[1][1]+16)];
   // Continuous reins/steering cable visibly terminate in the gripping wing.
   rope(g,wingTip,base,p,mode==='reins'?28:12);rope(g,[wingTip[0]+7,wingTip[1]+4],[base[0]+7,base[1]+6],p,mode==='reins'?28:12);
   bar(g,[base[0],base[1]],[front.x,front.y-13],4,p);disc(g,base[0],base[1],5,p);
  }
  // Small material-matched clasp closes around the handle, not a detached extra hand.
  const tangent=Math.atan2(wingTip[1]-p.wing.shoulder[1],wingTip[0]-p.wing.shoulder[0]);g.save();g.translate(...wingTip);g.rotate(tangent);
  const organic=['feather','silk'].includes(p.material),grip=organic?['#f3efda','#c6d4c8','#73938d']:p.material==='glass'?['#e3f2e8','#9bcbd1','#477c94']:[p.palette.light,p.palette.mid,p.palette.dark];
  // Overlapping folded tips grow out of the existing wing vane; the handle runs through them.
  bar(g,[-4,-5],[4,5],2.6,p);for(let k=2;k>=0;k--){const yy=(k-1)*4.1,xx=-16-k*3,gr=g.createLinearGradient(xx,yy-4,7,yy+5);gr.addColorStop(0,grip[2]);gr.addColorStop(.45,grip[1]);gr.addColorStop(.72,grip[0]);gr.addColorStop(1,grip[1]);g.beginPath();g.moveTo(xx,yy-3);g.bezierCurveTo(-8,yy-5,5,yy-4,6,yy);g.quadraticCurveTo(6,yy+5,0,yy+5);g.quadraticCurveTo(2,yy+1,-3,yy+1);g.lineTo(xx,yy+2);g.closePath();g.fillStyle=gr;g.fill();g.strokeStyle=grip[2];g.lineWidth=.6;g.stroke();stroke(g,[[-12,yy-1],[-3,yy-1]],grip[0],.65);}g.restore();
 }
 g.restore();}
