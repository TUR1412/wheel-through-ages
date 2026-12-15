import {SCENES,artScene as sceneById,sceneAt,ride,ridePose,surfaceAt,worldPoint,type Camera,type Pose} from './world';
import type {LivingActor,LivingKind} from './living-assets';
import {sampleCreature,artToWorld} from './creatures';

/** All animation is evaluated from SONG seconds A. No timers, deltas or random state. */
export type LivingAssets={scenes?:Record<string,any>;heroes?:Record<string,any>};
export type LivingStage=0|1;
type Pt=[number,number];
type Actor=Omit<LivingActor,'svg'> & {svg?:string;image?:any};
export type ActorState={id:string;kind:LivingKind;stage:LivingStage;x:number;y:number;angle:number;sx:number;sy:number;alpha:number;light:number;trigger:number;progress:number;phase:string;cause:string;extra?:Record<string,any>};
const TAU=Math.PI*2,clamp=(v:number,a=0,b=1)=>Math.max(a,Math.min(b,v)),mix=(a:number,b:number,u:number)=>a+(b-a)*u;
const sm=(a:number,b:number,v:number)=>{const u=clamp((v-a)/(b-a));return u*u*(3-2*u);};
const fract=(v:number)=>v-Math.floor(v),hash=(v:number)=>fract(Math.sin(v*127.1+311.7)*43758.5453);
const ease=(u:number)=>sm(0,1,u);
const impulse=(A:number,t:number,rate=3)=>A<t?0:Math.exp(-(A-t)*rate);
const beats=[82.66,88.36,93.16,101.58,155.48,161.38,166.22,172.06,174.58];
const cubic=(a:Pt,b:Pt,c:Pt,d:Pt,t:number):Pt=>{const u=1-t;return [u*u*u*a[0]+3*u*u*t*b[0]+3*u*t*t*c[0]+t*t*t*d[0],u*u*u*a[1]+3*u*u*t*b[1]+3*u*t*t*c[1]+t*t*t*d[1]];};
const eraHero=(assets:LivingAssets,A:number)=>assets.heroes?.[sceneAt(A)?.id||'default']||assets.heroes?.default;
const actualPose=(A:number,assets:LivingAssets)=>ridePose(A,eraHero(assets,A));
/** Same world transform as renderer, exported for parity checks. */
export const livingPoint=worldPoint;
export function encounterTime(id:string,localX:number){const c=sceneById(id);if(!c)return 0;let lo=c.start,hi=c.end;const target=clamp(c.x+localX,c.frameX,c.frameRight);for(let i=0;i<21;i++){const mid=(lo+hi)/2;if(ride(mid)<target)lo=mid;else hi=mid;}return (lo+hi)/2;}
function contactPoint(p:Pose,local:Pt):Pt{const a=p.angle;return [p.x+local[0]*Math.cos(a)-local[1]*Math.sin(a),p.y+local[0]*Math.sin(a)+local[1]*Math.cos(a)];}
function shipMotion(A:number){return {y:3.3*Math.sin(A*1.54)+1.1*Math.sin(A*2.57),angle:.012*Math.sin(A*1.54+.25)+.005*Math.sin(A*.83)};}
function windAt(A:number,sceneId:string,x:number,p:Pose){const c=sceneById(sceneId),rx=p.x-(c?.x||0),near=Math.exp(-Math.pow((rx-x)/310,2)),beat=beats.reduce((v,t)=>v+impulse(A,t+Math.abs(rx-x)/760,1.8),0);return .26*Math.sin(A*1.27+x*.002)+.13*Math.sin(A*2.14+x*.005)+near*clamp(Math.abs(p.speed)/160,.1,1)*1.5+beat*.42;}
function wingHand(A:number,p:Pose,assets:LivingAssets):Pt{const h=eraHero(assets,A)||'tang',rig=sampleCreature(h,p,A+3),q=artToWorld(rig.wingTip,p);return [q[0],q[1]-14];}
function handoffState(A:number,a:Actor,p:Pose,assets:LivingAssets):Partial<ActorState>{
 const c=sceneById(a.meta.owner||'song'),origin=a.anchor,hand=wingHand(A,p,assets),atHand:[number,number]=[hand[0]-c.x,hand[1]],pick=sm(96.46,97.58,A),release=sm(99.08,103.84,A),base=actualPose(99.08,assets),released=wingHand(99.08,base,assets),start:Pt=[released[0]-c.x,released[1]],end:Pt=[ride(103.7)-c.x+180,244];
 let q:Pt=origin,phase='hanging';if(A>=96.46&&A<99.08){q=cubic(origin,[origin[0]-38,origin[1]-52],[atHand[0]+28,atHand[1]-20],atHand,pick);phase=pick<1?'receiving':'held';}
 if(A>=99.08){q=cubic(start,[start[0]+128,start[1]-45],[1588,380],end,release);phase=release<1?'rising':'star';}
 const morph=sm(101.58,103.84,A);return {x:q[0],y:q[1],angle:A<96.46?.045*Math.sin(A*2.1):.045*Math.sin(A*2.1)*(1-morph),sx:(1+sm(96.46,97.58,A)*.75)*(1-morph*.82),sy:(1+sm(96.46,97.58,A)*.75)*(1-morph*.82),progress:release,phase,trigger:96.46,cause:'one source lantern → receiving wing → release → star; original socket empty',extra:{morph,source:origin,pivot:A<96.46?[origin[0],origin[1]-(a.meta.hang||20)]:origin}};
}

export function actorState(a:Actor,id:string,A:number,p:Pose,assets:LivingAssets={}):ActorState{
 const m=a.meta||{},[x,y]=a.anchor,c=sceneById(id),t=encounterTime(id,x-120),age=A-t,w=windAt(A,id,x,p),s:ActorState={id:a.id,kind:a.kind,stage:a.stage,x,y,angle:0,sx:1,sy:1,alpha:1,light:1,trigger:t,progress:0,phase:'living',cause:'local wind and rider passage'};
 switch(a.kind){
  case 'bell':{const hit=t+(m.index||0)*.025,dt=A-hit,hitSwing=dt<0?0:.22*Math.sin(dt*(6.2+(m.index||0)*.15))*Math.exp(-dt*.75);s.angle=.018*Math.sin(A*2.2+x*.007)+hitSwing+w*.035;s.trigger=hit;s.progress=clamp(dt/4);s.phase=dt<0?'wind':dt<4?'ringing':'settled';s.cause='rider draft reaches each suspension in spatial order';s.extra={clapper:-s.angle*1.8};break;}
  case 'person':{const meet=sm(t-1.2,t-.1,A)*(1-sm(t+1.1,t+2.2,A)),h=m.height||42,walk=(id==='rep'||id==='modern'||id==='song')?1:.35;s.x=x+(sm(t-3,t+3,A)-.5)*h*.52*walk;s.angle=Math.sin(A*2.1+x)*.012+meet*.025;s.progress=meet;s.phase=meet>.1?'looks-and-greets':'working';s.cause='head follows the actual rider and walking feet counter-swing';s.extra={head:clamp((p.x-c.x-x)/230,-1,1)*.11*meet,leg:Math.sin(A*3.8+x)*.11*walk,arm:Math.sin(A*2.7)*.045+meet*.18,breath:Math.sin(A*2.1+x)*.007};break;}
  case 'petal':{const root=m.root as Pt,[rx,ry]=root,opening=sm(encounterTime(id,rx)-2,encounterTime(id,rx)+.5,A),outer=m.outer===true,idx=m.index||0,release=Math.max(82.66,encounterTime(id,rx)-.5)+(idx%8)*.07,duration=3.2+(idx%3)*.25,u=clamp((A-release)/duration),side=rx<960?1:-1,drift=360+(idx%7)*31,ground=Math.min(1062,1025+(idx%5)*7),outward=outer?1:.5;
   s.x=x+(x-rx)*opening*.36*outward;s.y=y+(y-ry)*opening*.36*outward;s.sx=1+opening*.12;s.sy=1+opening*.18;s.angle=w*.025;
   if(outer&&A>=release){const x0=x+(x-rx)*.36,y0=y+(y-ry)*.36;s.x=mix(x0,rx+drift,ease(u))+Math.sin(u*Math.PI)*Math.sin(idx+u*3)*12;s.y=mix(y0,ground,u)-Math.sin(Math.PI*u)*(280+(idx%4)*28);s.angle=(idx%2?1:-1)*u*2.3;s.sx=mix(1.12,.84,u);s.sy=mix(1.18,.3,u);s.phase=u<1?'falling':'settled';s.progress=u;s.extra={settled:u===1,root,ground};}
   else{s.phase=opening<1?'opening':'open';s.progress=opening;}s.trigger=release;s.cause='82.66 pressure opens source flower, 88.36 draft sheds outer petals, gravity leaves them on paving';break;}
  case 'lantern':{
   if(m.handoff){Object.assign(s,handoffState(A,a,p,assets));s.stage=1;break;}
   if(m.mode==='river'){const start=c.start,elapsed=Math.max(0,A-start),speed=2+(m.index%5)*.48;s.x=x+elapsed*speed;s.y=y+Math.sin(A*1.8+x*.03)*2;s.angle=.038*Math.sin(A*1.4+x*.04);s.cause='river current and boat wake';s.phase='floating';}
   else if(m.mode==='rising'){const elapsed=Math.max(0,A-c.start);s.x=x+Math.sin(elapsed*.2+x)*12+elapsed*.65;s.y=y-elapsed*(1.3+(m.index%3)*.45);s.angle=.04*Math.sin(A*1.1+x);s.phase='rising';}
   else{s.angle=.035*Math.sin(A*1.62+x*.009)+w*.07;s.extra={pivot:[x,y-(m.hang||18)]};}
   if(id==='tang'){const ignite=82.66+Math.abs(x-1070)/630;s.light=.52+.48*sm(ignite,ignite+.7,A)+.1*Math.sin(A*3.2+x);s.trigger=ignite;s.phase=A<ignite?'warm':'light-wave';}
   else s.light=.88+.12*Math.sin(A*2.5+x);s.cause=id==='tang'?'93.16 light passes between real suspended lamps':'local air/current and rider draft';break;
  }
  case 'boat':{const boat=shipMotion(A),scale=m.isTreasure?1:(m.size||1);s.y+=boat.y*scale;s.angle=boat.angle*(m.isTreasure?1:1.6);if(!m.isTreasure)s.x+=(sm(c.start,c.end,A)-.5)*25;s.phase='rocking';s.cause='same sea phase drives hull, mast, sail and wake';s.extra={oar:Math.sin(A*2.2+x)*.11,boat};break;}
  case 'sail':{const boat=shipMotion(A),gust=.3+.7*sm(117.26,119.4,A),pressure=gust*(.6+.22*Math.sin(A*1.54+.4)+w*.25);s.angle=boat.angle;s.y+=boat.y;s.progress=pressure;s.phase=A<119.4?'filling':'under-sail';s.cause='cloth pressure shares boat transform; each batten curves independently';s.extra={boat,pressure};break;}
  case 'water':case 'reflection':s.progress=A;s.extra={flow:A*2.4,w};s.cause='local current and wheel/boat impulse';break;
  case 'cloud':s.x+=Math.sin(A*.14+(m.index||0))*6;s.sx=1+Math.sin(A*.26)*.003;s.extra={w};s.cause='cloud lobes shear in the same breeze as rider draft';break;
  case 'grass':s.angle=0;s.extra={w};s.cause='tips flex with rider pressure while roots stay fixed';break;
  case 'train':s.x+=-75+Math.max(0,A-c.start)*4.7;s.y+=(s.x-x)*.08;s.phase='coasting';s.cause='train follows the existing viaduct continuously';break;
  case 'cycle':s.x+=(A-c.start)*2.8;s.extra={pedal:A*4.3+(m.index||x),spin:(A-c.start)*2.8/(17*(m.size||1))};s.phase='pedalling';s.cause='commuter wheels roll by travelled distance, body pedals separately';break;
  case 'rain':s.progress=fract(A*.8+(m.index||0)*.031);s.phase='falling';s.cause='rain advection; wheel contacts seed expanding puddles';break;
  default:s.angle=w*.03;
 }
 return s;
}

function path(g:any,fn:()=>void,fill?:any,stroke?:any,width=1){g.beginPath();fn();if(fill){g.fillStyle=fill;g.fill();}if(stroke){g.strokeStyle=stroke;g.lineWidth=width;g.stroke();}}
function line(g:any,a:Pt,b:Pt,color:string,width=1){path(g,()=>{g.moveTo(...a);g.lineTo(...b)},null,color,width);}
function ellipse(g:any,x:number,y:number,rx:number,ry:number,fill?:any,stroke?:any,width=1){if(rx<=0||ry<=0)return;path(g,()=>g.ellipse(x,y,rx,ry,0,0,TAU),fill,stroke,width);}
function glow(g:any,x:number,y:number,r:number,color:string,alpha:number){g.save();g.globalAlpha*=alpha;const gr=g.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,color);gr.addColorStop(1,color+'00');ellipse(g,x,y,r,r,gr);g.restore();}
function rgbaForTrain(on:number,k:number){return 'rgba(255,213,143,'+on*(k%3?.91:.55)+')';}
function image(g:any,a:Actor){if(!a.image)return;const b=a.meta.crop;if(b&&(a.meta.surfaceEdition===7||a.image.width!==1920))g.drawImage(a.image,b[0],b[1],b[2],b[3]);else g.drawImage(a.image,0,0,1920,1080);}
function piece(g:any,a:Actor,b:number[],fn?:()=>void){if(b[2]<=0||b[3]<=0)return;g.save();try{if(fn)fn();g.beginPath();g.rect(b[0],b[1],b[2],b[3]);g.clip();image(g,a);}finally{g.restore();}}
function about(g:any,x:number,y:number,a:number,sx=1,sy=1){g.translate(x,y);g.rotate(a);g.scale(sx,sy);g.translate(-x,-y);}
function actorTransform(g:any,a:Actor,s:ActorState){g.translate(s.x-a.anchor[0],s.y-a.anchor[1]);const pivot=s.extra?.pivot||a.anchor;about(g,pivot[0],pivot[1],s.angle,s.sx,s.sy);g.globalAlpha*=s.alpha;}
function drawPerson(g:any,a:Actor,s:ActorState,A:number){const [x,y]=a.anchor,h=a.meta.height||42,b=a.meta.crop||[x-h,y-h*2,h*2,h*2.2],top=b[1],bottom=b[1]+b[3],neck=y-h*.78,hips=y-h*.35,ex=s.extra||{};
 piece(g,a,[b[0],top,b[2],neck-top],()=>about(g,x,neck,ex.head||0));
 const torsoL=x-h*.10,torsoR=x+h*.12;
 piece(g,a,[b[0],neck,torsoL-b[0],hips-neck],()=>about(g,torsoL,neck,(ex.arm||0)*1.2));
 piece(g,a,[torsoL,neck,torsoR-torsoL,hips-neck],()=>about(g,x,hips,0,1,1+(ex.breath||0)));
 piece(g,a,[torsoR,neck,b[0]+b[2]-torsoR,hips-neck],()=>about(g,torsoR,neck,-(ex.arm||0)*.8));
 // Partitioned source legs: each pixel has exactly one owner, including after seek.
 piece(g,a,[b[0],hips,x-b[0],bottom-hips],()=>about(g,x-h*.04,hips,ex.leg||0));
 piece(g,a,[x,hips,b[0]+b[2]-x,bottom-hips],()=>about(g,x+h*.06,hips,-(ex.leg||0)));
}
function deform(g:any,a:Actor,A:number,mode:string,s:ActorState){const m=a.meta,b=m.zone||[0,0,1920,1080],step=mode==='water'?9:mode==='sail'?8:20;
 for(let yy=b[1];yy<b[1]+b[3];yy+=step){const hh=Math.min(step,b[1]+b[3]-yy),v=(yy-b[1])/b[3];let dx=0,dy=0,sx=1;
  if(mode==='water'){dx=Math.sin(A*1.8+yy*.105)*3.6+Math.sin(A*.7+yy*.028)*2;dy=Math.sin(A*1.32+yy*.07)*.7;}
  if(mode==='cloud'){dx=Math.sin(A*.52+yy*.024)*5+(s.extra?.w||0)*Math.sin(v*Math.PI)*5;}
  if(mode==='grass'){dx=(s.extra?.w||0)*Math.pow(1-v,1.8)*10+Math.sin(A*2.6+yy*.08)*Math.pow(1-v,2)*2;}
  if(mode==='sail'){const z=clamp((yy-a.anchor[1])/m.height),bulge=Math.sin(z*Math.PI)*(s.extra?.pressure||.6);dx=bulge*20+Math.sin(A*2.5+z*7)*bulge*3;sx=1+bulge*.07;}
  piece(g,a,[b[0],yy,b[2],hh],()=>{g.translate(dx,dy);if(sx!==1){g.translate(a.anchor[0],0);g.scale(sx,1);g.translate(-a.anchor[0],0);}});
 }
}
function drawSail(g:any,a:Actor,s:ActorState,A:number){const m=a.meta,pivot=m.boatPivot||[1440,772],boat=s.extra!.boat;g.translate(0,boat.y);about(g,pivot[0],pivot[1],boat.angle);const b=m.crop||[a.anchor[0]-m.width*.85,a.anchor[1]-5,m.width*1.45,m.height+12];deform(g,{...a,meta:{...m,zone:b}},A,'sail',s);}
function drawPetal(g:any,a:Actor,s:ActorState){const e=a.meta.ellipse;if(!e)return;g.translate(s.x,s.y);g.rotate(e.rotation+s.angle);g.scale(s.sx,s.sy);const gr=g.createLinearGradient(0,-e.ry,0,e.ry);gr.addColorStop(0,e.stroke||'#e4ae83');gr.addColorStop(.4,e.fill);gr.addColorStop(1,e.fill);ellipse(g,0,0,e.rx,e.ry,gr,e.stroke,e.width);}
function drawCycle(g:any,a:Actor,s:ActorState,A:number){const [x,y]=a.anchor,k=a.meta.size||1,centres:Pt[]=[[x-20*k,y-3*k],[x+24*k,y-3*k]],r=18*k;
 g.save();g.beginPath();g.rect(0,0,1920,1080);for(const p of centres){g.moveTo(p[0]+r,p[1]);g.arc(p[0],p[1],r,0,TAU);}g.clip('evenodd');image(g,a);g.restore();
 for(const p of centres){g.save();g.beginPath();g.arc(...p,r,0,TAU);g.clip();about(g,p[0],p[1],s.extra?.spin||0);image(g,a);g.restore();}
 // Pedal glint is attached to the source crank, not a duplicate cyclist.
 const ph=s.extra?.pedal||0;line(g,[x+5*k,y-3*k],[x+(5+6*Math.cos(ph))*k,y+(-3+6*Math.sin(ph))*k],'#dbd2af',1.1*k);
}
function drawRain(g:any,a:Actor,A:number){const grouped=!!a.meta.zone,count=grouped?115:1,seed=a.meta.index||7;g.save();const opacity=g.globalAlpha;for(let i=0;i<count;i++){const z=i+seed*7,x0=hash(z+1)*1960,y0=hash(z+9)*1000,fall=fract((A*.72+y0/1000));const x=x0-fall*75,y=280+fall*800,alpha=Math.sin(fall*Math.PI);g.globalAlpha=opacity*.24*alpha;line(g,[x,y],[x-5,y+20+hash(z+2)*13],'#c5d9c8',.8);}g.restore();}
function drawActor(g:any,a:Actor,s:ActorState,id:string,A:number,p:Pose){
 g.save();try{
  if(a.kind==='petal'){drawPetal(g,a,s);return;}
  if(a.kind==='sail'){drawSail(g,a,s,A);return;}
  if(a.kind==='rain'){drawRain(g,a,A);return;}
  actorTransform(g,a,s);
  if(a.kind==='person')drawPerson(g,a,s,A);
  else if(a.kind==='cycle')drawCycle(g,a,s,A);
  else if(a.kind==='water'||a.kind==='reflection')deform(g,a,A,'water',s);
  else if(a.kind==='cloud')deform(g,a,A,'cloud',s);
  else if(a.kind==='grass')deform(g,a,A,'grass',s);
  else{
   const morph=s.extra?.morph||0,actorAlpha=g.globalAlpha;g.globalAlpha*=1-morph;image(g,a);
   if(a.kind==='lantern'){g.globalAlpha=actorAlpha;glow(g,a.anchor[0],a.anchor[1],(a.meta.size||1)*34,'#f5cc87',s.light*.2*(1-morph));if(morph>0){g.globalAlpha*=morph;ellipse(g,a.anchor[0],a.anchor[1],4.6,4.6,'#fff0ca');line(g,[a.anchor[0]-11,a.anchor[1]],[a.anchor[0]+11,a.anchor[1]],'#eed9ab',1);}}
   if(a.kind==='bell'){const m=a.meta,yy=m.baseY-10;line(g,[a.anchor[0],a.anchor[1]+m.height*.45],[a.anchor[0]+Math.sin(s.extra?.clapper||0)*m.height*.25,yy],'#d6bd81',1.4);}
  }
 }finally{g.restore();}
}

/** Historical contacts are re-evaluated analytically, making scrubbing reversible. */
function wheelTrace(g:any,id:string,A:number,p:Pose,assets:LivingAssets){const c=sceneById(id),wet=['pro','dawn','phil','wei','song','rep','epi'].includes(id),isHere=p.x>c.x-300&&p.x<c.right+300;if(!isHere)return;
 const duration=wet?2.4:1.1;
 for(let wheel=0;wheel<2;wheel++){
  g.save();g.globalAlpha*=wet?.42:.17;g.beginPath();for(let i=0;i<=24;i++){const age=duration*(1-i/24),q=actualPose(A-age,assets),ct=q.contacts[wheel]||q.contacts[0];if(!ct)continue;const x=ct.x-c.x,y=ct.y+1;if(i===0)g.moveTo(x,y);else g.lineTo(x,y);}g.strokeStyle=wet?'#b4c5ad':'#e3c698';g.lineWidth=wet?2.5:1.2;g.stroke();g.restore();
  for(let n=0;n<8;n++){const event=Math.floor(A*4)/4-n*.25,age=A-event;if(age<0||age>1.8)continue;const q=actualPose(event,assets),ct=q.contacts[wheel]||q.contacts[0];if(!ct||ct.x<c.x||ct.x>c.right||q.surface==='air')continue;g.save();g.globalAlpha*=Math.pow(1-age/1.8,2)*(wet?.42:.16);const r=4+age*(wet?45:18);ellipse(g,ct.x-c.x,ct.y+2,r,r*(wet?.17:.08),null,wet?'#cad4b7':'#e4c693',1);g.restore();}
 }
}
function waterLife(g:any,id:string,A:number,p:Pose){const c=sceneById(id),wet=['pro','dawn','phil','han','wei','song','ming','qing','modern','today','epi'].includes(id);if(!wet)return;const min=id==='song'?883:id==='ming'?815:870,max=id==='song'?970:1015;
 g.save();g.globalAlpha*=.14;for(let k=0;k<22;k++){const x=80+hash(k+31)*1740,y=min+hash(k+48)*(max-min),near=Math.exp(-Math.pow((p.x-c.x-x)/250,2)),phase=A*(1.1+hash(k)*.3)+k*.77,width=18+hash(k+22)*65+near*20;path(g,()=>{g.moveTo(x-width*.5,y);g.quadraticCurveTo(x,y-2-Math.sin(phase)*2,x+width*.5,y)},null,'#d4ddbd',.7+near*.6);}g.restore();
}
function bellRings(g:any,actors:Actor[],states:ActorState[],A:number){for(let i=0;i<actors.length;i++){const a=actors[i],s=states[i];if(a.kind!=='bell')continue;const dt=A-s.trigger;if(dt<0||dt>2.4)continue;g.save();g.globalAlpha*=Math.exp(-dt*1.4)*.2;const x=a.anchor[0]+Math.sin(s.angle)*a.meta.height,y=a.meta.baseY;for(let k=0;k<2;k++){const r=9+dt*26+k*11;path(g,()=>g.ellipse(x,y,r,r*.4,0,.14,Math.PI-.14),null,'#d5c792',.8);}g.restore();}}
function lampTrail(g:any,actors:Actor[],states:ActorState[],id:string,A:number){if(id!=='song')return;const i=actors.findIndex(a=>a.meta.handoff);if(i<0||A<99.08)return;const s=states[i],u=sm(99.08,103.84,A);g.save();g.globalAlpha*=.28*(1-sm(103.5,104.65,A));path(g,()=>{g.moveTo(s.x-10-65*u,s.y+15+80*u);g.quadraticCurveTo(s.x-40,s.y+28,s.x,s.y)},null,'#e7cb91',1.15);g.restore();}
/** No new wing sprite: the pressure field reveals the *real* creature's lift. */
function starTrack(g:any,A:number,c:any,p:Pose,assets:LivingAssets,stage:LivingStage){if(A<155.48||A>178.7)return;const rise=sm(155.48,159.06,A),wing=sm(159.06,164.2,A),glide=sm(164.2,169.44,A),returning=sm(172.06,177.4,A),tail=1-sm(177.4,178.7,A);const contact=p.contacts.at(-1)!,root:Pt=[contact.x-c.x,contact.y],height=150*rise+82*wing-125*returning;
 if(stage===0){
  // Track is the history of actual front-wheel contacts, shaped by take-off pressure.
  const history=4.9;g.save();g.globalAlpha*=.7*tail;for(let strand=0;strand<3;strand++){path(g,()=>{for(let i=0;i<=64;i++){const age=history*(1-i/64),q=actualPose(A-age,assets),ct=q.contacts.at(-1)!,u=i/64,x=ct.x-c.x,y=ct.y-height*Math.sin(Math.PI*u*.94)*(1-returning*.5)+strand*5;const p0:[number,number]=[x,y];if(i===0)g.moveTo(...p0);else g.lineTo(...p0);}},null,strand===0?'#cadfd8':strand===1?'#749fae':'#e7e5c8',strand===0?2:1);}
  for(let i=0;i<7;i++){const age=history*(i+1)/8,q=actualPose(A-age,assets),ct=q.contacts.at(-1)!,u=1-(i+1)/8,x=ct.x-c.x,y=ct.y-height*Math.sin(Math.PI*u*.94)*(1-returning*.5);ellipse(g,x,y,2.1+rise*.7,2.1+rise*.7,'#e4eadd');}
  // Body action bends the air; these are fine pressure lines, never copied feathers.
  const rig=sampleCreature(eraHero(assets,A)||'today',p,A+3),tip=artToWorld(rig.wingTip,p),amplitude=(wing+glide*.35)*(1-returning)*(.78+Math.abs(rig.wingAngle)*.45);for(let k=0;k<5;k++){const hx=tip[0]-c.x-40-k*25,hy=tip[1]-18-k*12;g.globalAlpha=.18*amplitude*tail;path(g,()=>{g.moveTo(hx-180,hy+36);g.bezierCurveTo(hx-100,hy-20-amplitude*27,hx-20,hy-70-amplitude*34,hx+104,hy-26);},null,k%2?'#8db9c2':'#e5e9d8',.9);}
  g.restore();
 }else{const reconnect=sm(172.06,174.58,A)*(1-sm(177.4,178.7,A));if(reconnect>0){g.save();g.globalAlpha*=reconnect*.65;for(let k=0;k<3;k++){const radius=12+(1-returning)*55+k*9;ellipse(g,root[0],root[1],radius,radius*.2,null,'#c8ded7',1.1);}g.restore();}}
}
export const LIVING_CHOREOGRAPHY=[
 {id:'tang-bloom',scene:'tang',start:82.66,end:88.36,change:'source flowers open with wheel-driven air'},
 {id:'tang-fall',scene:'tang',start:88.36,end:93.16,change:'outer petals detach and settle, never reset'},
 {id:'tang-light',scene:'tang',start:82.66,end:91.80,change:'real lamp chain lights during Tang chorus'},
 {id:'song-handoff',scene:'song',start:96.46,end:99.08,change:'one source lamp enters the receiving wing'},
 {id:'song-ascent',scene:'song',start:99.08,end:103.84,change:'the same lamp is released and becomes one star'},
 {id:'today-trail',scene:'today',start:155.48,end:159.06,change:'actual wheel contacts grow a rising star track'},
 {id:'today-wing',scene:'today',start:159.06,end:164.2,change:'real wing action bends the pressure field'},
 {id:'today-glide',scene:'today',start:164.2,end:172.06,change:'track follows actual airborne pose through two heaves'},
 {id:'today-return',scene:'today',start:172.06,end:177.4,change:'pressure contracts continuously into real contact rings'},
] as const;
export function sampleLivingScene(id:string,A:number,assets:LivingAssets={}){const c=sceneById(id),p=actualPose(A,assets),actors:Actor[]=assets.scenes?.[id]?.actors||[],states=actors.map(a=>actorState(a,id,A,p,assets));return {id,A,left:c?.x,pose:p,actors:states,active:!!c&&A>=c.start&&A<=c.end,effects:assets.scenes?.[id]?.living?.effects||[],choreography:LIVING_CHOREOGRAPHY.filter(k=>k.scene===id&&A>=k.start&&A<=k.end).map(k=>k.id)};}

/** Screen context; explicitly balances every save/restore on both passes. */
export function drawLivingScene(g:any,cam:Pick<Camera,'x'|'y'|'S'|'tilt'>,A:number,assets:LivingAssets={},stage:LivingStage=0){
 if(!Number.isFinite(A)||!cam||!(cam.S>0)||(stage!==0&&stage!==1))return;
 const p=(cam as any).filmPose||actualPose(A,assets),half=1250/cam.S;
 g.save();try{g.translate(960,540);g.rotate(cam.tilt);g.scale(cam.S,cam.S);g.translate(-cam.x,-cam.y);g.lineCap='round';g.lineJoin='round';g.globalCompositeOperation='source-over';
  const weights=(cam as any).filmWeights;
  for(const c of SCENES){
   const opacity=weights?weights[c.id]||0:1;
   if(opacity<.001||(!weights&&(c.right<cam.x-half||c.x>cam.x+half)))continue;
   const scene=assets.scenes?.[c.id];if(!scene)continue;
   const actors:Actor[]=scene.actors||[],states=actors.map(a=>actorState(a,c.id,A,p,assets));
   g.save();try{g.translate(c.artX,0);g.globalAlpha*=opacity;
    if(!weights){g.beginPath();g.rect(c.x-c.artX,0,c.W,1080);g.clip();}
    if(stage===0){g.save();if(weights)g.translate(0,c.artY||0);waterLife(g,c.id,A,p);g.restore();if(p.surface==='bridge')wheelTrace(g,c.id,A,p,assets);if(c.id==='bronze')bellRings(g,actors,states,A);}
    // Boat body precedes sails; all other ordering preserves source extraction order.
    const order=actors.map((a,i)=>i).sort((i,j)=>+(actors[j].kind==='boat')-+(actors[i].kind==='boat'));
    for(const i of order){
     const actor=actors[i],s0=states[i];
     // Released flowers are in the market lane. Rooted blossoms retain the
     // near planting. Each piece is drawn exactly once, including on seeks.
     if(weights&&actor.kind==='petal'&&actor.meta.outer){
      s0.stage=0;
      if(s0.phase==='falling'){
       const f=Math.sin(s0.progress*Math.PI),index=actor.meta.index||0;
       s0.sx*=1-f*(.37+.27*Math.sin(7*s0.progress+index));s0.sy*=1-.4*f;
       s0.y+=f*(32+18*Math.sin(index*2.1));s0.x+=f*54*Math.sin(index*.94);
      }
     }
     if(s0.stage!==stage)continue;
     if(weights&&actors[i].kind==='train'){
      const s=states[i],a=actors[i],dx=-106+235*sm(161.12,168.96,A);
      s.x=a.anchor[0]+dx;s.y=a.anchor[1]+dx*.061;s.angle=dx*.00035;
     }
     g.save();if(actors[i].meta.sourceLayer!=='far')g.translate(0,c.artY||0);drawActor(g,actors[i],states[i],c.id,A,p);
     if(weights&&actors[i].kind==='train'){
      actorTransform(g,actors[i],states[i]);const lit=sm(161.5,166.5,A);
      for(let j=0;j<17;j++){
       const x=1164+j*27.2,y=647-9.1*Math.sin(Math.min(1,j/10)*Math.PI*.86)+Math.max(0,j-10)*5.2;
       g.fillStyle=rgbaForTrain(lit,j);g.fillRect(x,y+1,16.7,3.5);
      }
      glow(g,1711,698,49,'#ffdc99',lit*.48);ellipse(g,1711,698,4,1.6,'#ffe2b6');
     }g.restore();}
    if(stage===1){if(p.surface!=='bridge')wheelTrace(g,c.id,A,p,assets);lampTrail(g,actors,states,c.id,A);}
    if(c.id==='today'){g.save();if(weights)g.globalAlpha*=.24;starTrack(g,A,sceneById(c.id),p,assets,stage);g.restore();}
   }finally{g.restore();}
  }
 }finally{g.restore();}
}
