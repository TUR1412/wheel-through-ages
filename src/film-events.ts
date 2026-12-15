import {ride,ridePose,sceneAt,sceneById,worldPoint,type Camera} from './world';
import {artToWorld,sampleCreature} from './creatures';
import {direction} from './choreography';
import {clamp,mix,smooth,rgba,line,poly,oval,glow,silk,curve,gradient,type Point} from './fx-kit';

/**
 * 电影版环境事件：所有事件都以歌曲绝对秒 A 采样，没有帧增量、定时器或随机状态，
 * 因而任意 seek / 倒放 / 重复绘制得到同一画面。调用者按既有电影渲染顺序，先绘制承力结构，再叠加对应的反射和亮部。
 * 世界锚点用 worldPoint 投影到 1920×1080 屏幕；屏幕 y<350 永远裁切，留出歌词/角色安全区。
 * A 是扣除 PRE 后的歌曲时间；素材场景来自 assets.scenes[id]，角色轮/骨架来自 assets.heroes[id]。
 */
const SAFE_TOP=350,TAU2=Math.PI*2;
const fallback:Record<string,string[]>={
 bronze:['#e6cf96','#a96342','#1c3638'],qin:['#e6d6af','#aa5844','#354c46'],han:['#ead9a7','#8dbb9e','#38665e'],
 tang:['#f1cf8d','#bd5442','#292d38'],song:['#ece5d0','#8daaa1','#304647'],modern:['#d7e4da','#739fb0','#123c50'],default:['#e9dfbd','#9bb7a7','#31565b']
};
type RGBSet=[string,string,string];
const colorsFor=(assets:any,id:string):RGBSet=>{
 const p=assets?.scenes?.[id]?.palette;
 return p?[p.light||fallback[id]?.[0]||fallback.default[0],p.accent||p.gold||fallback[id]?.[1]||fallback.default[1],p.ink||fallback[id]?.[2]||fallback.default[2]] as RGBSet:(fallback[id]||fallback.default) as RGBSet;
};
const anchor=(cam:Camera,c:any,x:number,y:number):Point=>worldPoint(cam,c.artX+x,y+(c.artY||0));
const screenPose=(cam:Camera,p:{x:number;y:number}):Point=>worldPoint(cam,p.x,p.y);
const finiteHero=(assets:any,id:string)=>assets?.heroes?.[id]||assets?.heroes?.default||id;
const emit=(A:number,start:number,fadeIn:number,end:number,fadeOut:number)=>smooth(start,start+fadeIn,A)*(1-smooth(end-fadeOut,end,A));
function strikeTime(id:string,localX:number,lo:number,hi:number){
 const target=sceneById(id).artX+localX;if(ride(lo)>=target)return lo;if(ride(hi)<=target)return hi;
 let a=lo,b=hi;for(let i=0;i<24;i++){const m=(a+b)/2;if(ride(m)<target)a=m;else b=m;}return(a+b)/2;
}
function withSafeCanvas(g:any,draw:()=>void){g.save();g.beginPath();g.rect(0,SAFE_TOP,1920,1080-SAFE_TOP);g.clip();try{draw();}finally{g.restore();}}

/** 青铜钟→夯土路振动→山脊矿脉：逐口传声，而非一次性屏幕光环。 */
function bronzeResonance(g:any,A:number,cam:Camera,assets:any,pass:0|1,hero:any){
 const c=sceneById('bronze'),actors=assets?.scenes?.bronze?.actors||[],bells=actors.filter((a:any)=>a.kind==='bell').sort((a:any,b:any)=>a.anchor[0]-b.anchor[0]);
 const hitPose=ridePose(36.14,hero),source=hitPose.contacts.at(-1)||{x:hitPose.x,y:hitPose.y},tones=colorsFor(assets,'bronze');
 const ringEvents=(bells.length?bells:[{anchor:[1178,595],meta:{baseY:694,index:0,height:130}},{anchor:[1360,579],meta:{baseY:718,index:2,height:150}},{anchor:[1542,579],meta:{baseY:718,index:4,height:130}},{anchor:[1724,595],meta:{baseY:694,index:6,height:100}}]).map((b:any,i:number)=>({
  x:b.anchor[0],y:b.meta?.baseY||b.anchor[1]+100,h:b.meta?.height||120,index:b.meta?.index??i,
  hit:36.14+.10+Math.max(0,(c.artX+b.anchor[0]-source.x)/Math.max(150,hitPose.speed))
 }));
 const age=A-36.14,alive=emit(A,36.14,.16,41.05,.58);if(alive<=.002)return;
 if(pass===0){
  // 三层剪影沿青铜场景原有山势走向：声波到达前只有沉墨底色，声到后矿脉才醒。
  for(let layer=0;layer<3;layer++){
   const points:Point[]=[],base:number=layer===0?833:layer===1?780:724,n=64;
   for(let i=0;i<=n;i++){const u=i/n,x=80+u*1840,y=base-35*Math.sin(u*TAU2*1.05+layer*.6)-18*Math.sin(u*TAU2*3.7+layer*1.8)-12*Math.sin(u*19+layer);points.push(anchor(cam,c,x,y));}
   const shade=layer===0?rgba(tones[2],.17*alive):layer===1?rgba(tones[2],.11*alive):rgba(tones[1],.06*alive);
   const bottom=points.map((p,i)=>{const x=80+i/n*1840;return anchor(cam,c,x,864);});
   poly(g,[...points,...bottom.reverse()],gradient(g,[0,points[0][1]],[0,worldPoint(cam,c.artX+960,860+c.artY)[1]],[[0,rgba(tones[1],.06*alive)],[.6,shade],[1,rgba(tones[2],.17*alive)]]));
   line(g,points,tones[1],layer===2?1.0:1.45,.12*alive);
   // Sound races along the ridge; only the reached segment receives the bright mineral seam.
   for(let i=0;i<ringEvents.length;i++){
    const e=ringEvents[i],dt=A-e.hit;if(dt<0)continue;const propagation=clamp(dt*720/1840),endX=e.x+(1920-e.x)*propagation;
    const reached=clamp((endX-80)/1840);if(reached<.012)continue;
    const pulse=Math.exp(-dt*.62)*smooth(0,.09,dt),count=Math.max(2,Math.ceil(reached*n));
    if(layer===1&&pulse>.012)line(g,points.slice(Math.max(0,Math.floor((e.x-80)/1840*n)),Math.min(n+1,Math.max(0,Math.floor((e.x-80)/1840*n))+count)),tones[0],2.15,.62*pulse);
   }
  }
  // The wheel lays down the first low-frequency vibration; it climbs the actual bell rail.
  const span=Math.min(1.25,Math.max(0,age));if(span>.025){for(let w=0;w<2;w++){const pts:Point[]=[];for(let i=0;i<=24;i++){const t=36.14-span*(1-i/24),p=ridePose(t,hero),q=p.contacts[Math.min(w,p.contacts.length-1)];if(q)pts.push(screenPose(cam,q));}line(g,pts,tones[1],w?1.1:2,.16*alive);}}
 }
 if(pass===1){
  for(const e of ringEvents){const dt=A-e.hit;if(dt<0||dt>2.9)continue;const p=anchor(cam,c,e.x,e.y),energy=Math.exp(-dt*.76)*smooth(0,.08,dt)*alive;
   if(energy<.008)continue;g.save();g.globalAlpha*=energy;g.translate(...p);g.rotate(-.08);
   for(let k=0;k<3;k++){const r=16+dt*(68+k*19);g.beginPath();g.ellipse(0,0,r,r*.38,0,-Math.PI*.79,Math.PI*.79);g.strokeStyle=k===1?tones[0]:tones[1];g.lineWidth=k===1?2.0:1.1;g.globalAlpha=energy*(1-k*.2);g.stroke();}
   // Clapper and suspension shimmer are attached to the real extracted bell anchors.
   line(g,[[-4,-e.h*.72],[0,-e.h*.22],[3,0]],tones[0],.8,.7);g.restore();
  }
  // Each recorded bell strike leaves one short mineral glint on the mountain seam.
  for(const e of ringEvents){const dt=A-e.hit;if(dt<0||dt>1.8)continue;const q=anchor(cam,c,e.x,Math.max(520,e.y-70));glow(g,q[0],q[1],34+dt*24,tones[0],Math.exp(-dt*.9)*alive*.3);}
 }
}

/** 秦驰道留下实胎辙；汉丝路从实际车辙起笔，化作地理弧线。 */
function qinRoad(g:any,A:number,cam:Camera,assets:any,pass:0|1,hero:any){
 const begin=51.08,end=54.5,alpha=emit(A,begin,.35,end,.48);if(alpha<=.002)return;const tones=colorsFor(assets,'qin'),age=clamp(A-begin,0,2.65),samples=42;
 const track=(wheel:number)=>{const pts:Point[]=[];for(let i=0;i<=samples;i++){const t=A-age*(1-i/samples),p=ridePose(t,hero),q=p.contacts[Math.min(wheel,p.contacts.length-1)];if(q)pts.push(screenPose(cam,q));}return pts;};
 const rear=track(0),front=track(1);
 if(pass===0){
  line(g,rear,tones[2],12,.22*alpha);line(g,front,tones[2],12,.20*alpha);
  line(g,rear,tones[1],3.2,.30*alpha);line(g,front,tones[1],3.2,.27*alpha);
  // Abutted rammed-earth paving bars are stamped at the actual two tire contacts.
  const count=Math.min(6,Math.floor(age/.39)+1);for(let k=0;k<count;k++){const t=A-(count-1-k)*.39;if(t<begin)continue;const p=ridePose(t,hero),a=p.contacts[0],b=p.contacts.at(-1);if(!a||!b)continue;const x=screenPose(cam,a),y=screenPose(cam,b);line(g,[x,y],tones[2],7,.14*alpha);line(g,[x,y],tones[0],1.2,.37*alpha);}
 }else{
  // Tread-groove notches use the real rolling phase returned by sampleCreature.
  const stride=.56,count=Math.min(5,Math.floor(age/stride)+1),scale=cam.S||1;
  for(let k=0;k<count;k++){const t=A-(count-1-k)*stride;if(t<begin)continue;const p=ridePose(t,hero),rig=sampleCreature(hero,p,t),q=p.contacts.at(-1);if(!q)continue;const s=screenPose(cam,q),rot=p.angle+(rig.wheelAngles.at(-1)||0),w=15*scale;
   g.save();g.translate(...s);g.rotate(rot);g.globalAlpha*=alpha*.55;line(g,[[-w,-3],[w,-3]],tones[0],1.1);line(g,[[-w,3],[w,3]],tones[1],.75);g.restore();
  }
 }
 // The exhausted route recedes instead of blinking out at the chapter boundary.
}
function cubicScreen(cam:Camera,c:any,points:Point[]){return points.map(p=>anchor(cam,c,p[0],p[1]));}
function hanSilkRoad(g:any,A:number,cam:Camera,assets:any,pass:0|1,hero:any){
 const begin=54.67,fade=smooth(begin,56.9,A)*(1-smooth(58.75,59.65,A));if(fade<=.002)return;const c=sceneById('han'),tones=colorsFor(assets,'han');
 const seed=ridePose(begin,hero),source=seed.contacts[0]||{x:seed.x,y:seed.y},origin:[number,number]=[source.x-c.artX,source.y-(c.artY||0)];
 const localPaths:Point[][]=[
  [origin,[origin[0]+210,origin[1]-105],[860,615],[1060,665]],
  [[1060,665],[1230,704],[1340,520],[1580,554]],
  [[1580,554],[1690,575],[1810,650],[1900,610]],
  // A returning branch joins the oasis/road, like two legs of one trade route.
  [origin,[origin[0]+185,origin[1]-45],[930,777],[1100,724]],
  [[1100,724],[1260,667],[1450,790],[1600,748]],
 ];
 const routeTo=smooth(begin,57.25,A);
 if(pass===0){
  for(const [y0,amp,ph] of [[706,29,.2],[762,23,1.4],[624,19,2.1]] as number[][]){const pts:Point[]=[];for(let i=0;i<=38;i++){const u=i/38,x=80+u*1830,y=y0+Math.sin(u*TAU2*1.15+ph)*amp+Math.sin(u*17+ph)*6;pts.push(anchor(cam,c,x,y));}line(g,pts,tones[2],1,.14*fade);}
  // Route has a landward shadow, but no labels/stamps over the lyric band.
  for(let i=0;i<3;i++){const seg=localPaths[i];if(seg.length!==4)continue;const p=cubicScreen(cam,c,seg);const fn=(u:number)=>curve(p[0],p[1],p[2],p[3],u);silk(g,fn,8+i*1.2,tones,A*.08+i,0,routeTo,fade*.27);}
 }else{
  for(let i=0;i<localPaths.length;i++){
   const seg=localPaths[i],p=cubicScreen(cam,c,seg),fn=(u:number)=>curve(p[0],p[1],p[2],p[3],u),u0=i<2?0:.18,to=clamp((routeTo-u0)/(1-u0));
   if(to<=.01)continue;silk(g,fn,i<3?5.6:3.1,tones,A*.06+i*.37,u0,mix(u0,1,to),fade*(pass===1?.66:.48));
  }
  // Three fixed caravan stations: the pulse travels the drawn road, not a starfield of particles.
  const nodes:[[number,number],number][]=[[[1060,665],0],[[1580,554],.43],[[1600,748],.73]];
  for(const [[x,y],u] of nodes){const lit=smooth(u-.08,u+.12,routeTo)*fade;if(lit<.025)continue;const q=anchor(cam,c,x,y);glow(g,q[0],q[1],25,tones[0],lit*.2);g.save();g.globalAlpha*=lit*.65;g.beginPath();g.ellipse(q[0],q[1],7,3,0,0,TAU2);g.strokeStyle=tones[0];g.lineWidth=1;g.stroke();g.restore();}
 }
}

function lampSwing(A:number,hit:number,index:number){const age=A-hit,impulse=age<0?0:.105*Math.sin(age*4.8)*Math.exp(-age*.58);return impulse+.031*Math.sin(A*1.03+index*.61);}
function lanternActorTime(id:string,x:number){const c=sceneById(id);return strikeTime(id,x,c.start,c.end);}
function drawLantern(g:any,pivot:Point,hang:number,w:number,angle:number,lit:number,flicker:number,tones:RGBSet){
 g.save();g.translate(...pivot);g.rotate(angle);g.globalAlpha*=clamp(.30+.70*lit);g.lineCap='round';g.lineJoin='round';
 // Cord and brass hanger, at the real source lamp's suspension point.
 line(g,[[0,0],[0,Math.max(1,hang-w*.9)]],tones[2],1.15,.84);line(g,[[-w*.26,hang-w*.89],[0,hang-w*.99],[w*.26,hang-w*.89]],tones[0],1.15,.9);
 const height=w*2.5,top=hang-height*.53,bottom=hang+height*.47,waist=hang-height*.04;
 if(lit>.01)glow(g,0,hang,29+w*.9,tones[0],lit*(.24+.035*Math.sin(flicker)));
 const body=gradient(g,[-w,top],[w,bottom],[[0,rgba(tones[2],.92)],[.19,rgba(tones[0],.76+.20*lit)],[.49,rgba('#ffe0a0',.76*lit+.16)],[.81,rgba(tones[1],.72)],[1,rgba(tones[2],.94)]]);
 g.beginPath();g.moveTo(-w*.48,top+w*.12);g.quadraticCurveTo(-w*.95,waist-w*.24,-w*.56,bottom-w*.16);g.quadraticCurveTo(0,bottom+w*.16,w*.56,bottom-w*.16);g.quadraticCurveTo(w*.95,waist+w*.2,w*.48,top+w*.12);g.quadraticCurveTo(0,top-w*.12,-w*.48,top+w*.12);g.closePath();g.fillStyle=body;g.fill();g.strokeStyle=rgba(tones[2],.92);g.lineWidth=1.1;g.stroke();
 // Real object construction: crown, foot-ring, folded paper gores, waist hoops, central rib.
 for(const [y,rx,ry] of [[top,w*.5,2.2],[waist,w*.75,2.1],[bottom-w*.11,w*.58,2.5]] as number[][]){g.beginPath();g.ellipse(0,y,rx,ry,0,0,TAU2);g.strokeStyle=tones[0];g.lineWidth=y===waist?1.45:.95;g.stroke();}
 for(const s of [-1,1]){g.beginPath();g.moveTo(s*w*.42,top+2);g.quadraticCurveTo(s*w*.79,waist,s*w*.47,bottom-w*.1);g.strokeStyle=rgba(tones[0],.88);g.lineWidth=.95;g.stroke();}
 line(g,[[0,top+1],[0,bottom-w*.05]],rgba(tones[0],.82),.85);
 if(lit>.18){g.save();g.globalCompositeOperation='screen';g.globalAlpha*=lit*.48;line(g,[[-w*.37,waist-w*.42],[0,waist-w*.48],[w*.32,waist-w*.39]],'#fff2c4',1.15);g.restore();}
 line(g,[[0,bottom],[0,bottom+w*.31]],tones[1],.9,.8);oval(g,0,bottom+w*.34,1.7,2.8,tones[0]);g.restore();
}
/** 唐灯市：原画提取的真灯 actor 作为锚点，骨架/纸面暖光分盏点亮，悬垂摆动受车轮气流激发。 */
function tangLanterns(g:any,A:number,cam:Camera,assets:any,pass:0|1,hero:any){
 const begin=82.66,end=91.8,overall=emit(A,begin,.22,end,.46),c=sceneById('tang'),tones=colorsFor(assets,'tang'),scene=assets?.scenes?.tang,actors=(scene?.actors||[]).filter((a:any)=>a.kind==='lantern'&&a.meta?.mode==='chain').sort((a:any,b:any)=>a.anchor[0]-b.anchor[0]);
 const lights=actors.length?actors:Array.from({length:7},(_,i)=>({anchor:[1040+i*91.5,650+i*20],meta:{hang:28,size:1,index:i,mode:'chain'}}));
 const d=direction(A),chorus=clamp(d.active?d.gather:smooth(begin,84.2,A)*(1-smooth(end-.8,end,A)));
 if(pass===0){
  const selected=lights.filter((a:any)=>a.anchor[0]>=990&&a.anchor[0]<=1900);if(selected.length>1){const upper:Point[]=[],lower:Point[]=[];
   for(let i=0;i<selected.length;i++){const l=selected[i],x=l.anchor[0],y=l.anchor[1]-(l.meta?.hang||27);upper.push(anchor(cam,c,x,y-24));lower.push(anchor(cam,c,x,y-10));}
   line(g,upper,tones[2],3,.52*overall);line(g,upper,tones[0],.9,.65*overall);line(g,lower,tones[2],1.3,.44*overall);
   for(let i=0;i<selected.length;i++){const l=selected[i],p=anchor(cam,c,l.anchor[0],l.anchor[1]-(l.meta?.hang||27));line(g,[p,anchor(cam,c,l.anchor[0],l.anchor[1]-5)],tones[2],1.15,.54*overall);}
  }
 }
 for(const [i,l] of lights.entries()){
  const x=l.anchor[0],y=l.anchor[1],hit=lanternActorTime('tang',x),ignite=begin+Math.max(0,x-1040)/205,lit=smooth(ignite,ignite+.58,A)*(1-smooth(end-.28,end+.08,A));
  if(A<Math.min(hit-.18,ignite-.18)||A>end+.02)continue;
  const angle=lampSwing(A,hit,i)*(1+chorus*.5),pivot=anchor(cam,c,x,y-(l.meta?.hang||27)),sc=clamp(l.meta?.size||1,.65,1.08),w=(8.4+5.2*sc)*cam.S,hang=(18+11.5*sc)*cam.S;
  if(pass===0){const crown:Point=[pivot[0]+Math.sin(angle)*hang*.08,pivot[1]+Math.cos(angle)*hang*.08],center:Point=[pivot[0]+Math.sin(angle)*hang,pivot[1]+Math.cos(angle)*hang];line(g,[pivot,crown],tones[2],1.15,.62*overall);if(lit>.015)glow(g,center[0],center[1],46+22*sc,tones[0],lit*(.14+.025*Math.sin(A*3+i)));}
  else if(!actors.length)drawLantern(g,pivot,hang,w,angle,lit,A*3.2+i*.7,tones);
 }
 // Street-wide warm bounce stays below pedestrians, distinct from the lyric band.
 if(pass===1&&overall>.01){const q=anchor(cam,c,1420,852);glow(g,q[0],q[1],240,tones[0],overall*(.04+.08*chorus));}
}

/** 宋虹桥：胎面冲击沿真实桥面传至水体，墨色水脊抬升、反射桥拱后回落。 */
function songWater(g:any,A:number,cam:Camera,assets:any,pass:0|1,hero:any){
 const begin=108.94,end=113.84,fade=emit(A,begin,.12,end,.45);if(fade<=.002)return;const c=sceneById('song'),tones=colorsFor(assets,'song'),sourcePose=ridePose(begin,hero),actual=sourcePose.contacts.filter(Boolean),x0=actual.length?actual.reduce((s:number,p:any)=>s+p.x,0)/actual.length:sourcePose.x,local=x0-c.artX;
 const station=anchor(cam,c,clamp(local,0,1920),925),age=A-begin,rise=smooth(begin,110.0,A)*(1-smooth(111.45,113.7,A));
 if(pass===0){
  // Twin mechanical paths conduct each tire impulse off the stone crown into the river below it.
  for(let i=0;i<actual.length;i++){const q=actual[i],lx=q.x-c.artX,dy=925-q.y;if(dy<8)continue;const a=anchor(cam,c,lx,q.y+4),b=anchor(cam,c,lx+(i?30:-24),925),bend=anchor(cam,c,lx+(i?66:-56),q.y+dy*.56);
   const p0=a,p1=b,control=bend;const pts:Point[]=[];for(let k=0;k<=20;k++){const u=k/20,v=1-u;pts.push([v*v*p0[0]+2*v*u*control[0]+u*u*p1[0],v*v*p0[1]+2*v*u*control[1]+u*u*p1[1]]);}
   line(g,pts,tones[2],5,.08*fade);line(g,pts,tones[0],1.1,.24*fade);
  }
  // The liquid sheet is a single pressure-shaped silhouette; it grows from both tires, then drains.
  const xs:Point[]=[],top:Point[]=[],base:Point[]=[],width=790;
  for(let i=0;i<=54;i++){const u=i/54,x=clamp(local-width+2*width*u,0,1920),shape=Math.pow(Math.sin(Math.PI*u),1.35),crest=925-92*rise*shape+9*Math.sin(u*TAU2*2+A*.8)*rise*shape;top.push(anchor(cam,c,x,crest));base.push(anchor(cam,c,x,950));xs.push(anchor(cam,c,x,925));}
  poly(g,[...top,...base.reverse()],gradient(g,[0,station[1]-78],[0,station[1]+40],[[0,rgba(tones[0],.23*rise)],[.36,rgba(tones[1],.35*rise)],[1,rgba(tones[2],.34*rise)]]));
  line(g,top,tones[1],2.6,.68*rise);line(g,xs,tones[0],.8,.16*fade);
  // The bow-shaped swell picks up the actual bridge arch for a moment, like a reflected ink scroll.
  const echo:Point[]=[];for(let i=0;i<=52;i++){const u=i/52,x=clamp(local-width*.92+u*width*1.84,0,1920),arch=Math.sin(Math.PI*u);echo.push(anchor(cam,c,x,916-66*rise*Math.pow(arch,.72)+11*Math.sin(u*TAU2*1.3+A*.32)*rise*arch));}
  line(g,echo,tones[2],1.6,.24*rise);line(g,echo.map(p=>[p[0],p[1]+5]),tones[0],.85,.33*rise);
 }
 if(pass===1){
  // Two expanding contact waves are time-offset by the measured wheelbase, never emitted from a guessed center.
  for(let i=0;i<actual.length;i++){const q=actual[i],lag=i===0?0:Math.max(.15,Math.abs(actual[i].x-actual[0].x)/Math.max(150,sourcePose.speed)),t=age-lag;if(t<0||t>3.8)continue;const contactLocal=q.x-c.artX,water=anchor(cam,c,contactLocal,925),energy=Math.exp(-t*.68)*fade;
   for(let k=0;k<3;k++){const r=(16+k*12)+t*(34+k*12),a=energy*(.44-k*.105);g.save();g.globalAlpha*=a;g.beginPath();g.ellipse(water[0],water[1],r,r*.22,0,0,TAU2);g.strokeStyle=k===1?tones[0]:tones[1];g.lineWidth=k===0?1.5:.85;g.stroke();g.restore();}
   glow(g,water[0],water[1],43+t*11,tones[0],energy*.18);
  }
  // Receding brush ridges resolve into the current, not a spray of particles.
  for(let k=0;k<3;k++){const points:Point[]=[];for(let i=0;i<=30;i++){const u=i/30,x=clamp(local-610+u*1220,0,1920),h=(34+k*17)*rise*Math.sin(Math.PI*u),y=929-h+Math.sin(u*9+A*.5+k)*4*rise;points.push(anchor(cam,c,x,y));}line(g,points,k===1?tones[0]:tones[2],k===1?1.15:.8,fade*(k===1?.34:.20));}
 }
}

/** 当代：轮轴是唯一电源，脉冲依次驱动真实桥位上的低密度节点与受力杆件。 */
function modernLattice(g:any,A:number,cam:Camera,assets:any,pass:0|1,hero:any){
 const begin=134.7,end=144.25,fade=emit(A,begin,.08,end,.68);if(fade<=.002)return;const c=sceneById('modern'),tones=colorsFor(assets,'modern'),originPose=ridePose(begin,hero),rig=sampleCreature(hero,originPose,begin+3),wheels=hero?.wheels||[],rear=wheels[0],front=wheels.at(-1)||rear;
 const hub=rear?artToWorld([rear.x,rear.y],originPose):[originPose.x,originPose.y],source=worldPoint(cam,hub[0],hub[1]),contact=originPose.contacts[0]||{x:originPose.x,y:originPose.y},ground=worldPoint(cam,contact.x,contact.y);
 const rail:Point[]=[];for(let i=0;i<=40;i++){const u=i/40,x=810+u*1080,y=766-126*Math.sin(Math.PI*u)+15*Math.sin(TAU2*u);rail.push(anchor(cam,c,x,y));}
 const towers=[{x:920,top:589,base:766},{x:1250,top:515,base:640},{x:1588,top:550,base:682},{x:1840,top:650,base:742}];
 // Staged energy-front travels from the actual axle along the roadway; nodes are structural, fixed and ordered.
 const routeStart=originPose.x-c.artX,travel=A-begin;
 const nodeTime=(x:number)=>begin+Math.max(0,x-routeStart)/510;
 if(pass===0){
  // The steel remains visible at low contrast before the axle-powered wave reaches it.
  line(g,rail,tones[2],5,.22*fade);line(g,rail.map(p=>[p[0],p[1]+23]),tones[2],2,.17*fade);
  for(const t of towers){const foot=anchor(cam,c,t.x,t.base),head=anchor(cam,c,t.x,t.top),deck=anchor(cam,c,t.x,t.base+23);line(g,[foot,head,deck],tones[2],4.2,.35*fade);line(g,[foot,head],tones[1],1.05,.25*fade);
   line(g,[anchor(cam,c,t.x-17,t.top+7),anchor(cam,c,t.x+17,t.top+7)],tones[1],2,.33*fade);
  }
  // Light-weight triangulation: 10 ordered bays, each a real load path rather than repeated dots.
  for(let i=0;i<10;i++){const u=i/10,v=(i+1)/10,x0=810+u*1080,x1=810+v*1080,y0=766-126*Math.sin(Math.PI*u)+15*Math.sin(TAU2*u),y1=766-126*Math.sin(Math.PI*v)+15*Math.sin(TAU2*v),top0=678-115*Math.sin(Math.PI*u),top1=678-115*Math.sin(Math.PI*v);
   line(g,[anchor(cam,c,x0,y0+23),anchor(cam,c,x1,top1)],tones[2],1.15,.25*fade);line(g,[anchor(cam,c,x1,y1+23),anchor(cam,c,x0,top0)],tones[1],.8,.19*fade);
  }
  // Current axle seeds a visible lead from tire patch to the first load-bearing cable.
  line(g,[source,ground,anchor(cam,c,810,766)],tones[1],1.3,.24*fade);
 }
 if(pass===1){
  const built=smooth(begin,begin+.35,A)*(1-smooth(end-.65,end,A));
  for(let i=0;i<rail.length-1;i++){
   const u=(i+.5)/(rail.length-1),x=810+u*1080,onset=nodeTime(x),power=smooth(onset,onset+.34,A)*built;
   if(power<.02)continue;line(g,[rail[i],rail[i+1]],tones[0],1.25,.68*power);if(i%4===0){const p=rail[i];glow(g,p[0],p[1],23,tones[0],power*.22);oval(g,p[0],p[1],2.1,2.1,rgba(tones[0],.86*power));}
  }
  for(let i=0;i<towers.length;i++){
   const t=towers[i],onset=nodeTime(t.x),power=smooth(onset,onset+.42,A)*built;if(power<.02)continue;
   const p=anchor(cam,c,t.x,t.top),foot=anchor(cam,c,t.x,t.base),side=anchor(cam,c,t.x+13,t.top+8);
   glow(g,p[0],p[1],50,tones[0],power*.31);line(g,[foot,p,side],tones[0],1.65,.82*power);oval(g,p[0],p[1],3.1,3.1,tones[0]);
  }
  const wheelAngle=rig.wheelAngles.at(-1)||0,phase=(A-begin)*originPose.speed/Math.max(1,(front?.r||100));
  g.save();g.translate(source[0],source[1]);g.rotate(wheelAngle+phase*.015);g.globalAlpha*=fade*.58;g.beginPath();g.arc(0,0,9*cam.S,0,TAU2);g.strokeStyle=tones[0];g.lineWidth=1.15;g.stroke();line(g,[[-12,0],[12,0]],tones[0],.8);line(g,[[0,-12],[0,12]],tones[0],.8);g.restore();
  // An impulse runs outward from the axle and then is absorbed into the finished structure.
  const pulseAge=travel-(routeStart<810?(810-routeStart)/510:0),pulse= pulseAge>=0?Math.exp(-pulseAge*.6)*built:0;
  if(pulse>.01){const q=anchor(cam,c,Math.min(1890,routeStart+travel*510),720);glow(g,q[0],q[1],34,tones[0],pulse*.18);}
 }
}

/** Public renderer hook. It is deliberately independent of renderer state and all assets are optional-safe. */
export function drawFilmEvents(g:any,A:number,cam:any,assets:any,pass:0|1):void{
 if(!Number.isFinite(A)||!cam||!(cam.S>0)||(pass!==0&&pass!==1))return;
 const id=cam.sceneId||sceneAt(A)?.id||'default',hero=finiteHero(assets,id);
 withSafeCanvas(g,()=>{
  if(id==='bronze'&&A>=36.14&&A<41.2)bronzeResonance(g,A,cam,assets,pass,hero);
  else if(id==='qin'&&A>=51.08&&A<=54.5)qinRoad(g,A,cam,assets,pass,hero);
  else if(id==='han'&&A>=54.67&&A<=59.65)hanSilkRoad(g,A,cam,assets,pass,hero);
  else if(id==='tang'&&A>=82.66&&A<=92.05)tangLanterns(g,A,cam,assets,pass,hero);
  else if(id==='song'&&A>=108.94&&A<113.9)songWater(g,A,cam,assets,pass,hero);
  else if(id==='modern'&&A>=134.7&&A<=144.3)modernLattice(g,A,cam,assets,pass,hero);
 });
}
