import {chapters as original,lyrics,PRE,DURATION} from './data';
import {surfaceLocal} from './stage-surfaces';
import {direction} from './choreography';
export {PRE,DURATION};
const TAU=Math.PI*2,clamp=(v:number,a=0,b=1)=>Math.max(a,Math.min(b,v)),mix=(a:number,b:number,u:number)=>a+(b-a)*u;
const smooth=(a:number,b:number,v:number)=>{const u=clamp((v-a)/(b-a));return u*u*(3-2*u);};
// Work review: one physical speed, lyric-aligned chapter windows, variable gallery widths.
export const TRAVEL_SPEED=220;
const timings:Record<string,[number,number]>={pro:[8.0,20.0],dawn:[20.6,32.35],bronze:[32.50,41.20],phil:[41.37,50.65],qin:[50.82,54.50],han:[54.67,59.55],wei:[59.72,69.35],tang:[69.52,91.80],song:[92.05,113.95],yuan:[114.04,116.60],ming:[116.68,121.78],qing:[121.84,124.42],rep:[124.48,130.24],modern:[130.32,145.14],today:[145.22,179.22],epi:[179.35,207.0]};
const focal:Record<string,[number,number]>={pro:[14,900],dawn:[28.8,1400],bronze:[36.8,1330],phil:[46.6,1280],qin:[52.6,1390],han:[56.9,1390],wei:[65.2,1300],tang:[82.7,1080],song:[108.94,1270],yuan:[115.3,1200],ming:[119.3,1220],qing:[123.1,1310],rep:[127.4,1370],modern:[139.1,1200],today:[165.0,1130],epi:[200,1130]};
export const speed=(A:number)=>TRAVEL_SPEED+80*Math.exp(-Math.pow((A-52.6)/2.0,2))+160*Math.exp(-Math.pow((A-115.3)/2.3,2))+160*Math.exp(-Math.pow((A-123.1)/2.3,2));
const TRACK_START=-3,TRACK_STEP=.02,TRACK_X:number[]=[0];for(let i=1;i<=12250;i++){const a=TRACK_START+(i-1)*TRACK_STEP;TRACK_X.push(TRACK_X[i-1]+(speed(a)+speed(a+TRACK_STEP))*TRACK_STEP/2);}const zero=TRACK_X[Math.round((8-TRACK_START)/TRACK_STEP)];
export function ride(A:number){const pos=(A-TRACK_START)/TRACK_STEP,i=clamp(Math.floor(pos),0,TRACK_X.length-2),u=clamp(pos-i),a=TRACK_START+i*TRACK_STEP;return TRACK_X[i]+speed(a)*TRACK_STEP*u+(speed(a+TRACK_STEP)-speed(a))*TRACK_STEP*u*u/2-zero;}
export const SCENES=original.map((c,i)=>{const [start,end]=timings[c.id],x=ride(start),right=ride(end),W=right-x,[at,sx]=focal[c.id],desired=ride(at)-sx;
 const cropLeft=({qin:700,han:500,yuan:800,ming:490,qing:990,rep:380} as any)[c.id];
 const artX=cropLeft!==undefined?x-cropLeft:W>=1920?clamp(desired,x,right-1920):clamp(desired,right-1920,x);
 const sourceLeft=x-artX,sourceRight=right-artX,artY=W<1600?850-(surfaceLocal(c.id,sourceLeft,0).y+surfaceLocal(c.id,sourceRight,0).y)/2:0;
 return {...c,i,start,end,x,right,cx:(x+right)/2,W,gap:(timings[original[i+1]?.id]?.[0]??end+.6)-end,artX,artY,sourceLeft,sourceRight,sourceFocus:sx};});
export const sceneById=(id:string)=>SCENES.find(c=>c.id===id)!;
export const sceneAt=(A:number)=>SCENES.find(c=>A>=c.start&&A<=c.end);
export const artScene=(id:string)=>{const c=sceneById(id);return {...c,frameX:c.x,frameRight:c.right,x:c.artX,right:c.artX+1920,cx:c.artX+960};};
const keyFrames=SCENES.flatMap(c=>[[c.start,c.x],[c.end,c.right]]);
export type Surface={y:number,slope:number,kind:string,id?:string};
function rawSurfaceAt(x:number,A:number):Surface{
 const c=SCENES.find(c=>x>=c.x&&x<=c.right);
 if(c){const local=x-c.artX,edge=130;if(local>=0&&local<=1920){const p=surfaceLocal(c.id,local,A);return {...p,y:p.y+c.artY,id:c.id};}return {y:850,slope:0,kind:'road',id:c.id};}
 const prev=[...SCENES].reverse().find(c=>c.right<x),next=SCENES.find(c=>c.x>x);
 if(prev&&next){const p=surfaceLocal(prev.id,clamp(prev.right-prev.artX,0,1920),A),q=surfaceLocal(next.id,clamp(next.x-next.artX,0,1920),A),u=clamp((x-prev.right)/(next.x-prev.right)),v=u*u*(3-2*u);return {y:mix(p.y+prev.artY,q.y+next.artY,v),slope:(q.y+next.artY-p.y-prev.artY)*6*u*(1-u)/(next.x-prev.right),kind:'road',id:'default'};}
 return {y:850,slope:0,kind:'road',id:'default'};
}
export const ROAD_JOINS=SCENES.slice(0,-1).map((c,i)=>({left:c.right-100,right:SCENES[i+1].x+100,a:c.id,b:SCENES[i+1].id}));
export function surfaceAt(x:number,A:number):Surface{
 const join=ROAD_JOINS.find(j=>x>j.left&&x<j.right);if(!join)return rawSurfaceAt(x,A);
 const a=rawSurfaceAt(join.left,A),b=rawSurfaceAt(join.right,A),span=join.right-join.left,u=(x-join.left)/span,u2=u*u,u3=u2*u,m0=clamp(a.slope,-.25,.25),m1=clamp(b.slope,-.25,.25);
 const y=(2*u3-3*u2+1)*a.y+(u3-2*u2+u)*span*m0+(-2*u3+3*u2)*b.y+(u3-u2)*span*m1;
 const slope=((6*u2-6*u)*a.y+(-6*u2+6*u)*b.y)/span+(3*u2-4*u+1)*m0+(3*u2-2*u)*m1;
 return {y,slope,kind:'road',id:sceneAt(A)?.id||'default'};
}
const pulse=(A:number,s:number,d=.8)=>Math.exp(-Math.max(0,A-s)*4/d)*smooth(s-.10,s+.08,A)*(1-smooth(s+d,s+d+.1,A));
export function reactionAt(A:number,id:string){
 const d=direction(A),breath=Math.sin(A*2.1),accent=[23.82,27.92,36.14,45.88,51.08,64.38,74.74,82.66,86.02,88.36,93.16,96.46,101.58,108.94,119.5,127.26,134.7,140.16,145.34,155.48,159.06,166.22,169.44,174.58,184.64].reduce((v,a)=>v+pulse(A,a),0);
 const chorus=id==='tang'&&A>=82.4&&A<=104||id==='today'&&A>=155.2&&A<=177.6;
 const thought=Math.sin(A*.72)*.32+Math.sin(A*1.33)*.12;
 return {look:d.active?d.look:thought*.45+accent*.16,lean:clamp(speed(A)/450,0,1)*.10+d.lean,effort:clamp(speed(A)/450,.12,1),wing:d.active?d.open:.08+accent*.24,beak:clamp(accent*.38,0,1),breath,accent:d.active?d.attack:accent,chorus:chorus?1:0};
}
export type Pose={x:number,y:number,angle:number,distance:number,speed:number,phase:number,sceneId:string,surface:string,contacts:Array<{x:number,y:number}>,reaction:ReturnType<typeof reactionAt>,scale:number};
// Geometric clearance of a circular wheel is determined by the lowest admissible
// axle position over the entire lower semicircle. On concave landings the nearest
// local tangent can be the wrong one. Heights are static in this score. Only the
// surface's scene label depends on time, so the integer samples can be shared.
const roadStart=-3600,roadHeights=new Float64Array(60000).fill(NaN);
function roadHeight(x:number,A:number){
 const n=x-roadStart;
 if(n<0||n>=roadHeights.length)return surfaceAt(x,A).y;
 if(Number.isNaN(roadHeights[n]))roadHeights[n]=surfaceAt(x,A).y;
 return roadHeights[n];
}
function wheelSupport(cx:number,r:number,A:number){
 let q=Math.round(cx),low=Infinity;
 for(let j=Math.ceil(cx-r);j<=cx+r;j++){
  const dx=j-cx,v=roadHeight(j,A)-Math.sqrt(Math.max(0,r*r-dx*dx));
  if(v<low){low=v;q=j;}
 }
 // Refine the actual spline near the global minimum, retaining the best value
 // even at a non-differentiable junction between surfaces.
 let l=Math.max(cx-r,q-1.25),h=Math.min(cx+r,q+1.25);
 for(let i=0;i<12;i++){
  const u=(l+h)*.5,dx=u-cx,bottom=Math.sqrt(Math.max(1e-9,r*r-dx*dx)),s=surfaceAt(u,A),v=s.y-bottom;
  if(v<low){low=v;q=u;}
  if(s.slope+dx/bottom>0)h=u;else l=u;
 }
 return {x:q,y:surfaceAt(q,A).y,axle:low};
}
const filmPoses=new WeakMap<object,Map<number,Pose>>();
function supportPose(A:number,h:any):Pose{
 let cache=filmPoses.get(h);if(!cache){cache=new Map();filmPoses.set(h,cache);}
 const found=cache.get(A);if(found)return {...found};
 const x=ride(A),scale=.83,ws=h.wheels,back=ws.reduce((a:any,b:any)=>a.x<b.x?a:b),front=ws.reduce((a:any,b:any)=>a.x>b.x?a:b),single=back===front;
 const f=(w:any,angle:number)=>{
  const dx=(w.x-500)*scale,dy=(w.y-690)*scale,si=Math.sin(angle),co=Math.cos(angle);
  const u=dx*co-dy*si,v=dx*si+dy*co,s=wheelSupport(x+u,w.r*scale,A);
  const slope=(x+u-s.x)/Math.max(.001,s.y-s.axle);
  return {x:s.x,y:s.y,base:s.axle-v,deriv:-slope*v-u};
 };
 // A unicycle balances above its axle. A long secant prevents a short ramp from
 // tipping the whole rig through the paving while the wheel is still behind it.
 let angle=single?.46*Math.atan((surfaceAt(x+190,A).y-surfaceAt(x-110,A).y)/300):Math.atan((surfaceAt(x+145,A).y-surfaceAt(x-145,A).y)/290);
 let rear=f(back,angle),fore=single?rear:f(front,angle);
 if(!single){
  let lo=-.95,hi=.95;
  for(let i=0;i<14&&Math.abs(fore.base-rear.base)>.0003;i++){
   const residual=fore.base-rear.base,df=fore.deriv-rear.deriv;
   if(residual>0)lo=angle;else hi=angle;
   const guess=angle-residual/df;
   angle=Number.isFinite(guess)&&guess>lo&&guess<hi?guess:(lo+hi)*.5;
   rear=f(back,angle);fore=f(front,angle);
  }
 }
 const id=h.id||h.rig?.profileId||'default',d=direction(A),hop=id==='tang'?d.jump:0;
 const pose:Pose={x,y:Math.min(rear.base,fore.base)-hop,angle:angle-(hop>0?.055*Math.sin(Math.PI*d.t/.65):0),distance:x+1900,speed:speed(A),phase:(x+1900)/90,sceneId:id,surface:hop>.01?'air':surfaceAt(x,A).kind,contacts:[rear,fore].map(q=>({x:q.x,y:q.y})),reaction:reactionAt(A,id),scale};
 if(cache.size>=1024)cache.delete(cache.keys().next().value!);cache.set(A,pose);return {...pose};
}
export function ridePose(A:number,hero?:any):Pose{
 if(hero?.filmContact&&hero.wheels?.length)return supportPose(A,hero);
 const x=ride(A),c=SCENES.find(c=>x>=c.x&&x<=c.right),id=c?.id==='pro'?'default':c?.id||'default',h=hero;
 const scale=.83,ws=[...(h?.wheels||[{x:300,y:590,r:100},{x:730,y:590,r:100}])].sort((a,b)=>a.x-b.x),rear=ws[0],front=ws.at(-1)||rear;
 let a=Math.atan(surfaceAt(x,A).slope),y=850;
 const contact=(w:any,angle:number)=>{const dx=(w.x-500)*scale,dy=(w.y-690)*scale,cx=x+dx*Math.cos(angle)-dy*Math.sin(angle),offY=dx*Math.sin(angle)+dy*Math.cos(angle),r=w.r*scale;let q=cx,ta=0;for(let k=0;k<6;k++){ta=Math.atan(surfaceAt(q,A).slope);q=cx-r*Math.sin(ta);}const sf=surfaceAt(q,A);return {x:q,y:sf.y,origin:sf.y-r*Math.cos(ta)-offY};};
 if(front!==rear&&Math.abs(front.x-rear.x)>10){for(let k=0;k<9;k++){const e=contact(front,a).origin-contact(rear,a).origin;if(Math.abs(e)<.001)break;const eps=.0001,df=((contact(front,a+eps).origin-contact(rear,a+eps).origin)-(contact(front,a-eps).origin-contact(rear,a-eps).origin))/(2*eps);if(Math.abs(df)<.001)break;a=clamp(a-e/df,-.85,.85);}}
 const q0=contact(rear,a),q1=contact(front,a);y=(q0.origin+q1.origin)/2;
 const s=surfaceAt(x,A),d=direction(A),hop=id==='tang'?d.jump:0;
 const contacts=[q0,q1].map(q=>({x:q.x,y:q.y}));
 return {x,y:y-hop,angle:a-(hop>0?.055*Math.sin(Math.PI*d.t/.65):0),distance:x+1900,speed:speed(A),phase:(x+1900)/90,sceneId:id,surface:hop>0.01?'air':s.kind,contacts,reaction:reactionAt(A,id),scale};
}
export type Camera={A:number,px:number,x:number,y:number,S:number,tilt:number,sceneId:string,beat:number,chorus:boolean,focus:string};
export function camera(T:number):Camera{
 const A=T-PRE,px=ride(A),chapter=sceneAt(A),sur=surfaceAt(px,A),beat=Math.pow(Math.max(0,Math.cos((A-56.2395)/.65016*TAU)),8),dir=direction(A);
 // Follow camera stays attached to the traveller. No snapping to painting centers.
 let S=1.015+.015*Math.sin(A*.065),x=px+185/S,y=555,tilt=0,focus='follow';
 const samples=[-.9,-.45,0,.45,.9].map(dt=>surfaceAt(ride(A+dt),A+dt).y);const ground=samples.reduce((n,y)=>n+y,0)/samples.length;y=555+(ground-900)*.40;
 if(dir.active){S+=.018*Math.sin(Math.PI*dir.u);x=px+185/S;focus=dir.mode;}
 if(A<14){const q=smooth(7.5,14,A);x=mix(sceneById('pro').artX+960,x,q);S=mix(1.07,S,q);y=mix(540,y,q);}
 if(A>197){const u=Math.max(0,A-197),x0=ride(197)+185,xEnd=sceneById('epi').artX+960;x=x0+(xEnd-x0)*(1-Math.exp(-u/Math.max(1,(xEnd-x0)/TRAVEL_SPEED)));const q=smooth(197,207,A);S=mix(S,1,q);y=mix(y,540,q);focus='closing';}
 return {A,px,x,y,S,tilt,sceneId:chapter?.id||'default',beat,chorus:dir.active,focus};
}
const ease=(u:number)=>{u=clamp(u);return u*u*(3-2*u);};
export function worldPoint(c:Pick<Camera,'x'|'y'|'S'|'tilt'>,x:number,y:number){const dx=(x-c.x)*c.S,dy=(y-c.y)*c.S;return [960+dx*Math.cos(c.tilt)-dy*Math.sin(c.tilt),540+dx*Math.sin(c.tilt)+dy*Math.cos(c.tilt)] as [number,number];}
export function visible(T:number){const c=camera(T),half=1240/c.S;return SCENES.filter(s=>s.right>c.x-half&&s.x<c.x+half).map(s=>s.id);}
export function wanted(T:number){const now=visible(T),future=visible(Math.min(DURATION,T+8)),idx=[...now,...future].map(id=>SCENES.findIndex(c=>c.id===id)),span=SCENES.slice(Math.min(...idx),Math.max(...idx)+1).map(s=>s.id);return [...new Set([...span,'default',...(T>190?['epi','dawn','bronze','han','tang','song','ming','today']:[])])];}
export const RIDE_KEYS=keyFrames;
