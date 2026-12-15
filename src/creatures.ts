import {creatureProfile,type CreatureProfile,type V2} from './creature-profiles';
import type {RigAsset} from './creature-assets';
import {sampleDrive,drawDrive,driveLegLengths} from './driver-controls';
import {rimLight,transmission,webbing} from './r7-motion';
export type CreaturePose={x:number,y:number,angle:number,distance:number,speed:number,phase?:number,scale?:number,sceneId?:string,surface?:'road'|'bridge'|'water'|'air',contacts?:Array<{x:number,y:number}>,reaction?:{look?:number,lean?:number,effort?:number,wing?:number,beak?:number}};
export type LoadedCreature={id?:string,rig?:{profileId:string,version:number},rigSVG:RigAsset[],wheels:Array<{x:number,y:number,r:number,image?:any}>,[k:string]:any};
const TAU=Math.PI*2,clamp=(x:number,a=0,b=1)=>Math.max(a,Math.min(b,x)),mix=(a:number,b:number,t:number)=>a+(b-a)*t;
const smooth=(a:number,b:number,x:number)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t);};
const rotate=(q:V2,o:V2,a:number):V2=>{const x=q[0]-o[0],y=q[1]-o[1],c=Math.cos(a),s=Math.sin(a);return[o[0]+c*x-s*y,o[1]+s*x+c*y];};
const dist=(a:V2,b:V2)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
const transformAround=(g:any,p:V2,a:number)=>{g.translate(...p);g.rotate(a);g.translate(-p[0],-p[1]);};
export function solveLegIK(hip:V2,target:V2,upper:number,lower:number,bend=-1){const dx=target[0]-hip[0],dy=target[1]-hip[1],raw=Math.hypot(dx,dy),d=clamp(raw,Math.abs(upper-lower)+1e-6,upper+lower-1e-6),ux=raw?dx/raw:0,uy=raw?dy/raw:1,a=(upper*upper-lower*lower+d*d)/(2*d),h=Math.sqrt(Math.max(0,upper*upper-a*a)),knee:V2=[hip[0]+ux*a-uy*h*bend,hip[1]+uy*a+ux*h*bend],foot:V2=[hip[0]+ux*d,hip[1]+uy*d];return{hip,knee,foot,target,error:dist(foot,target),upperError:Math.abs(dist(hip,knee)-upper),lowerError:Math.abs(dist(knee,foot)-lower)};}
function animation(p:CreatureProfile,pose:CreaturePose,T:number,wheelR=100){const r=pose.reaction||{},effort=clamp(r.effort??.35),cue=clamp(r.wing??0),look=clamp(r.look??0,-1,1),phase=p.head.phase;
 const drive=sampleDrive(p,pose,T,wheelR);
 const breathe=p.breath.amplitude*.8*Math.sin(T*p.breath.rate+phase),lean=clamp(r.lean??0,-1,1)*.045+Math.sin(T*.81+phase)*.004+drive.bodyLean;
 const nod=p.head.amplitude*.65*(Math.sin(T*p.head.rate+phase)*.66+Math.sin(T*p.head.rate*.49+phase+1)*.34)+look*.075;
 const lift=-2-2*Math.sin(T*p.head.rate*.5+phase)-cue*3;
 const wingPhase=T*p.wing.rate+phase,upward=p.wing.wrist[0]<p.wing.shoulder[0]?1:-1,chorus=!!(r as any).chorus;
 // The folded pose is the neutral silhouette. Open away from the chassis, never through a leg or wheel.
 const shoulder=drive.wingShoulder+upward*cue*(chorus?.22:.06);
 const elbow=drive.wingElbow+upward*.035*cue,spread=drive.wingSpread+.035*cue;
 const tail=p.tail.amplitude*.6*Math.sin(wingPhase-.95)*(1+.15*cue),crank=pose.distance/((pose.scale??.83)*wheelR)/(p.legs.pedal?.gear??1);
 const period=3.5+phase*.29,cycle=((T+phase*.72)%period+period)%period;
 let blink=1-Math.exp(-Math.pow((cycle-.23)/.065,2));if(p.id==='yuan'||p.id==='rep')blink*=1-.85*Math.exp(-Math.pow((cycle-.46)/.055,2));blink=clamp(blink,.035,1);
 const chirp=Math.pow(Math.max(0,Math.sin(T*1.13+phase)),14);const beak=.012+.075*chirp+clamp(r.beak??0)*.12;
 function torsoPoint(q:V2):V2{const v:V2=[p.bodyPivot[0]+(q[0]-p.bodyPivot[0])*(1+breathe*.5)+drive.bodyShift[0],p.bodyPivot[1]+(q[1]-p.bodyPivot[1])*(1+breathe)+drive.bodyShift[1]];return rotate(v,p.bodyPivot,lean);}
 const neckPivot=torsoPoint(p.neck.pivot);
 function headPoint(q:V2):V2{const v=rotate(q,p.neck.pivot,nod+lean);return[v[0]-p.neck.pivot[0]+neckPivot[0]+look*3,v[1]-p.neck.pivot[1]+neckPivot[1]+lift];}
 function deform(q:V2):V2{const w=(1-smooth(p.neck.rigidY,p.neck.baseY,q[1]))*smooth(p.neck.x0,p.neck.x1,q[0]),a=torsoPoint(q),b=headPoint(q);return[mix(a[0],b[0],w),mix(a[1],b[1],w)];}
 function wingPoint(q:V2,el=true):V2{return torsoPoint(rotate(el?rotate(q,p.wing.elbow,elbow):q,p.wing.shoulder,shoulder));}
 const legs=p.legs.hips.map((hip,i)=>{const h=torsoPoint(hip),pedal=p.legs.pedal;let target=drive.feet[i];const dx=target[0]-h[0],dy=target[1]-h[1],length=Math.hypot(dx,dy),lengths=driveLegLengths(p),reach=(lengths[0]+lengths[1])*.975;if(length>reach)target=[h[0]+dx/length*reach,h[1]+dy/length*reach];drive.feet[i]=target;return solveLegIK(h,target,...lengths,pedal?-1:(i?1:-1));});
 return{breathe,lean,nod,lift,look,shoulder,elbow,spread,tail,crank,blink,beak,wingPhase,torsoPoint,headPoint,deform,wingPoint,neckPivot,legs,drive};}
function profileFor(hero:LoadedCreature|string){return creatureProfile(typeof hero==='string'?hero:hero.rig?.profileId||hero.id||'default');}
/** Diagnostic landmarks are in art space. World anchors use artToWorld below. */
export function sampleCreature(hero:LoadedCreature|string,pose:CreaturePose,T:number){const p=profileFor(hero),radius=typeof hero==='string'?100:hero.wheels.reduce((a,w)=>a+w.r,0)/Math.max(1,hero.wheels.length),a=animation(p,pose,T,radius),eye=a.headPoint(p.eye.slice(0,2) as V2),jawTip=a.headPoint(rotate(p.jaw.tip,p.jaw.hinge,a.beak));return{profileId:p.id,headAngle:a.nod+a.lean,wingAngle:a.shoulder,elbowAngle:a.elbow,featherSpread:a.spread,tailAngle:a.tail,crankAngle:a.crank,blink:a.blink,beakAngle:a.beak,eye,beak:jawTip,head:a.headPoint([p.eye[0]-20,p.eye[1]]),chest:a.torsoPoint([p.bodyPivot[0],p.bodyPivot[1]-145]),shoulder:a.wingPoint(p.wing.shoulder,false),elbow:a.wingPoint(p.wing.elbow),wingTip:a.wingPoint(p.wing.wrist),tailTip:a.torsoPoint(rotate([p.tail.pivot[0]-180,p.tail.pivot[1]+25],p.tail.pivot,a.tail)),drive:a.drive,legs:a.legs,footError:Math.max(...a.legs.map(l=>l.error)),worldEye:artToWorld(eye,pose),worldBeak:artToWorld(jawTip,pose),wheelAngles:typeof hero==='string'?[]:hero.wheels.map(w=>pose.distance/(w.r*(pose.scale??.83)))};}
export function artToWorld(q:V2,pose:CreaturePose):V2{const s=pose.scale??.83,x=(q[0]-500)*s,y=(q[1]-690)*s,c=Math.cos(pose.angle),n=Math.sin(pose.angle);return[pose.x+c*x-n*y,pose.y+n*x+c*y];}
const paint=(g:any,a:RigAsset)=>{if(a.image)g.drawImage(a.image,...a.box);};
function torsoTransform(g:any,p:CreatureProfile,a:ReturnType<typeof animation>){g.translate(...p.bodyPivot);g.rotate(a.lean);g.translate(a.drive.bodyShift[0],a.drive.bodyShift[1]);g.scale(1+a.breathe*.5,1+a.breathe);g.translate(-p.bodyPivot[0],-p.bodyPivot[1]);}
function headTransform(g:any,p:CreatureProfile,a:ReturnType<typeof animation>){g.translate(a.neckPivot[0]+a.look*3,a.neckPivot[1]+a.lift);g.rotate(a.nod+a.lean);g.translate(-p.neck.pivot[0],-p.neck.pivot[1]);}
const meshCache=new WeakMap<RigAsset,{src:V2[],tri:number[][]}>();
function mesh(asset:RigAsset,p:CreatureProfile){const cached=meshCache.get(asset);if(cached)return cached;const [x,y,w,h]=asset.box;const grid=(v:number,d:number,n:number,extra:number[])=>[...new Set([v,...Array.from({length:n-1},(_,i)=>v+d*(i+1)/n),...extra.filter(z=>z>v&&z<v+d),v+d])].sort((a,b)=>a-b);const xs=grid(x,w,7,[p.neck.x0,p.neck.x1]),ys=grid(y,h,8,[p.neck.rigidY,p.neck.baseY]),src:V2[]=[],tri:number[][]=[];for(const Y of ys)for(const X of xs)src.push([X,Y]);for(let j=0;j<ys.length-1;j++)for(let i=0;i<xs.length-1;i++){const q=j*xs.length+i;tri.push([q,q+1,q+xs.length],[q+1,q+xs.length+1,q+xs.length]);}const m={src,tri};meshCache.set(asset,m);return m;}
/** One source surface, continuous deformation. Portrait zone has a single rigid affine transform. */
function drawSkin(g:any,asset:RigAsset,p:CreatureProfile,a:ReturnType<typeof animation>){if(!asset.image)return;const m=mesh(asset,p),dst=m.src.map(a.deform),ct=g.getTransform(),seam=1.25/Math.max(.1,Math.hypot(ct.a,ct.b));
 const weights=m.src.map(q=>(1-smooth(p.neck.rigidY,p.neck.baseY,q[1]))*smooth(p.neck.x0,p.neck.x1,q[0]));
 const groups=[m.tri.filter(t=>t.every(i=>weights[i]===0)),m.tri.filter(t=>t.every(i=>weights[i]===1))];
 // Union each rigid region before painting: no internal seams and two image draws instead of ~150.
 for(let region=0;region<2;region++){if(!groups[region].length)continue;g.save();g.beginPath();for(const idx of groups[region]){const d=idx.map(i=>dst[i]),cx=(d[0][0]+d[1][0]+d[2][0])/3,cy=(d[0][1]+d[1][1]+d[2][1])/3;for(let k=0;k<3;k++){const dx=d[k][0]-cx,dy=d[k][1]-cy,l=Math.hypot(dx,dy),X=d[k][0]+dx/l*seam,Y=d[k][1]+dy/l*seam;k?g.lineTo(X,Y):g.moveTo(X,Y);}g.closePath();}g.clip();region?headTransform(g,p,a):torsoTransform(g,p,a);paint(g,asset);g.restore();}
 for(const idx of m.tri){if(idx.every(i=>weights[i]===0)||idx.every(i=>weights[i]===1))continue;const s=idx.map(i=>m.src[i]),d=idx.map(i=>dst[i]),[x0,y0]=s[0],[x1,y1]=s[1],[x2,y2]=s[2],den=(x1-x0)*(y2-y0)-(x2-x0)*(y1-y0);if(Math.abs(den)<1e-8)continue;const aa=((d[1][0]-d[0][0])*(y2-y0)-(d[2][0]-d[0][0])*(y1-y0))/den,bb=((d[1][1]-d[0][1])*(y2-y0)-(d[2][1]-d[0][1])*(y1-y0))/den,cc=((x1-x0)*(d[2][0]-d[0][0])-(x2-x0)*(d[1][0]-d[0][0]))/den,dd=((x1-x0)*(d[2][1]-d[0][1])-(x2-x0)*(d[1][1]-d[0][1]))/den,ee=d[0][0]-aa*x0-cc*y0,ff=d[0][1]-bb*x0-dd*y0;g.save();g.beginPath();const cx=(d[0][0]+d[1][0]+d[2][0])/3,cy=(d[0][1]+d[1][1]+d[2][1])/3;for(let k=0;k<3;k++){const dx=d[k][0]-cx,dy=d[k][1]-cy,l=Math.hypot(dx,dy),X=d[k][0]+dx/l*seam,Y=d[k][1]+dy/l*seam;k?g.lineTo(X,Y):g.moveTo(X,Y);}g.closePath();g.clip();g.transform(aa,bb,cc,dd,ee,ff);paint(g,asset);g.restore();}}
function stroke(g:any,points:V2[],color:any,width:number){g.beginPath();points.forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));g.strokeStyle=color;g.lineWidth=width;g.lineCap='round';g.lineJoin='round';g.stroke();}
function bearing(g:any,q:V2,r:number,p:CreatureProfile,angle=0){g.save();g.translate(...q);g.rotate(angle);const gr=g.createRadialGradient(-r*.3,-r*.4,0,0,0,r);gr.addColorStop(0,p.palette.light);gr.addColorStop(.45,p.palette.joint);gr.addColorStop(1,p.palette.dark);g.fillStyle=gr;g.strokeStyle=p.palette.dark;g.lineWidth=.7;g.beginPath();g.arc(0,0,r,0,TAU);g.fill();g.stroke();stroke(g,[[-r*.45,0],[r*.45,0]],p.palette.light,.8);g.restore();}
function drawLeg(g:any,l:ReturnType<typeof solveLegIK>,p:CreatureProfile,near:boolean,pedal:boolean){const w=p.legs.width*(near?1:.84);g.save();if(!near)g.globalAlpha*=.9;const points=[l.hip,l.knee,l.foot] as V2[],grad=g.createLinearGradient(l.hip[0]-4,l.hip[1],l.foot[0]+4,l.foot[1]);grad.addColorStop(0,p.palette.mid);grad.addColorStop(.35,p.palette.light);grad.addColorStop(.65,p.palette.mid);grad.addColorStop(1,p.palette.joint);
 for(let i=0;i<2;i++){const A=points[i],B=points[i+1],dx=B[0]-A[0],dy=B[1]-A[1],len=Math.hypot(dx,dy),nx=-dy/len,ny=dx/len,wa=w*(i?.42:.56),wb=w*(i?.27:.43);g.beginPath();g.moveTo(A[0]+nx*wa,A[1]+ny*wa);g.quadraticCurveTo((A[0]+B[0])/2+nx*w*.43,(A[1]+B[1])/2+ny*w*.43,B[0]+nx*wb,B[1]+ny*wb);g.lineTo(B[0]-nx*wb,B[1]-ny*wb);g.quadraticCurveTo((A[0]+B[0])/2-nx*w*.4,(A[1]+B[1])/2-ny*w*.4,A[0]-nx*wa,A[1]-ny*wa);g.closePath();g.fillStyle=grad;g.fill();g.strokeStyle=p.palette.dark;g.lineWidth=.75;g.stroke();stroke(g,[[A[0]-nx*.8,A[1]-ny*.8],[B[0]-nx*.8,B[1]-ny*.8]],p.palette.light,.95);}
 const mech=!['feather','silk'].includes(p.material);if(mech){bearing(g,l.knee,w*.58,p);const dx=l.knee[0]-l.hip[0],dy=l.knee[1]-l.hip[1];stroke(g,[[l.hip[0]+dx*.28-3,l.hip[1]+dy*.28],[l.hip[0]+dx*.7-3,l.hip[1]+dy*.7]],p.palette.joint,2);}else{g.fillStyle=p.palette.mid;g.beginPath();g.ellipse(...l.knee,w*.52,w*.4,0,0,TAU);g.fill();}
 const [x,y]=l.foot;g.fillStyle=grad;g.strokeStyle=p.palette.dark;g.lineWidth=.75;g.beginPath();g.moveTo(x-6,y-5);g.quadraticCurveTo(x+2,y-8,x+10,y-2);g.lineTo(x+18,y);g.quadraticCurveTo(x+6,y+3,x-10,y);g.closePath();g.fill();g.stroke();for(let k=0;k<3;k++)stroke(g,[[x-3+k*3,y-4],[x+5+k*5,y]],p.palette.light,.7);if(pedal){stroke(g,[[x-15,y+2],[x+17,y+2]],p.palette.dark,4);stroke(g,[[x-12,y+1],[x+14,y+1]],p.palette.joint,1.4);}g.restore();}
function drawCrank(g:any,p:CreatureProfile,a:ReturnType<typeof animation>){const c=p.legs.pedal;if(!c||a.drive.mode!=='pedal')return;const center=c.center;g.save();g.strokeStyle=p.palette.dark;g.lineWidth=3;g.beginPath();g.arc(...center,c.radius*.68,0,TAU);g.stroke();g.strokeStyle=p.palette.joint;g.lineWidth=1.2;g.stroke();for(let k=0;k<12;k++){const z=a.crank+k*TAU/12;stroke(g,[[center[0]+Math.cos(z)*c.radius*.5,center[1]+Math.sin(z)*c.radius*.5],[center[0]+Math.cos(z)*c.radius*.66,center[1]+Math.sin(z)*c.radius*.66]],p.palette.joint,1.8);}for(const l of a.legs){stroke(g,[center,l.target],p.palette.dark,4.6);stroke(g,[center,l.target],p.palette.light,1.4);}g.restore();}
function drawWing(g:any,parts:RigAsset[],p:CreatureProfile,a:ReturnType<typeof animation>,plane:'back'|'side'){const selected=parts.filter(v=>v.kind==='wingFeather'&&((v as any).plane||'side')===plane);if(!selected.length)return;g.save();torsoTransform(g,p,a);transformAround(g,p.wing.shoulder,a.shoulder);const elbow=rotate(p.wing.elbow,p.wing.shoulder,0);const wrist=rotate(p.wing.wrist,p.wing.elbow,a.elbow);if(plane==='side'&&['bronze','qin','rep','today'].includes(p.id)){stroke(g,[p.wing.shoulder,elbow,wrist],p.palette.dark,4);stroke(g,[p.wing.shoulder,elbow,wrist],p.palette.mid,2.6);}transformAround(g,p.wing.elbow,a.elbow);for(const asset of selected){const n=asset.count||1,k=asset.index||0,fan=(k/(Math.max(1,n-1))-.5)*a.spread;g.save();transformAround(g,asset.pivot||p.wing.elbow,fan+Math.sin(a.wingPhase-.12*k)*.009);paint(g,asset);g.restore();}g.restore();}
function drawCovers(g:any,parts:RigAsset[],p:CreatureProfile,a:ReturnType<typeof animation>){g.save();torsoTransform(g,p,a);transformAround(g,p.wing.shoulder,a.shoulder*.72);parts.filter(v=>v.kind==='wingCover'&&p.id!=='modern').forEach(v=>paint(g,v));if(!['feather','silk'].includes(p.material)){bearing(g,p.wing.shoulder,p.id==='rep'?16:6,p,a.shoulder);bearing(g,p.wing.elbow,4.8,p,a.elbow);}g.restore();}
/** world context in, no camera/global floor assumptions. Draw original body/parts/front nowhere. */
export function drawCreature(g:any,hero:LoadedCreature,pose:CreaturePose,T:number,pass:'all'|'back'|'front'|0|1='all'){
 if(!hero?.rigSVG?.length)return;const p=profileFor(hero),scale=pose.scale??.83,parts=hero.rigSVG,radius=hero.wheels.reduce((s,w)=>s+w.r,0)/Math.max(1,hero.wheels.length),a=animation(p,pose,T,radius),drawBack=pass==='all'||pass==='back'||pass===0,drawFront=pass==='all'||pass==='front'||pass===1;
 g.save();g.translate(pose.x,pose.y);g.rotate(pose.angle);g.scale(scale,scale);g.translate(-500,-690);
 const ornate=hero.surfaceEdition===7;
 if(drawBack){
  drawLeg(g,a.legs[0],p,false,a.drive.mode==='pedal');
  if(ornate)webbing(g,p,a.legs[0],false,a.drive.mode);
  for(const w of hero.wheels){
   if(!w.image)continue;
   const spin=pose.distance/(w.r*scale);
   g.save();g.translate(w.x,w.y);g.rotate(spin);g.drawImage(w.image,-w.r,-w.r,w.r*2,w.r*2);g.restore();
   if(ornate)rimLight(g,p,w,spin,T,pose.angle);
  }
  parts.filter(v=>v.kind==='chassisBack').forEach(v=>paint(g,v));
 }
 if(drawFront){
  if(ornate&&a.drive.mode==='pedal')transmission(g,p,a.drive,hero.wheels,a.crank,T);
  drawCrank(g,p,a);drawDrive(g,p,a.drive,a.wingPoint(p.wing.wrist),a.legs,hero.wheels,0);
  if(ornate&&a.drive.mode!=='pedal')transmission(g,p,a.drive,hero.wheels,a.crank,T);
  for(const asset of parts.filter(v=>v.kind==='tailFeather')){const k=asset.index||0,n=asset.count||1;g.save();if(p.id==='rep'&&asset.source?.startsWith('04')){headTransform(g,p,a);transformAround(g,[619,300],Math.sin(a.wingPhase-1.25)*.045);}else{torsoTransform(g,p,a);transformAround(g,p.tail.pivot,a.tail);transformAround(g,asset.pivot||p.tail.pivot,Math.sin(a.wingPhase-1.25-k*.12)*.05+(k/Math.max(n-1,1)-.5)*.065);}paint(g,asset);g.restore();}
  drawWing(g,parts,p,a,'back');for(const body of parts.filter(v=>v.kind==='body'))drawSkin(g,body,p,a);
  // Near leg has a single front owner; hide the hip root under the belly, retain the knee and pedal in front of the frame.
  if(p.id==='modern'){g.save();torsoTransform(g,p,a);transformAround(g,p.wing.shoulder,a.shoulder);parts.filter(v=>v.kind==='wingCover').forEach(v=>paint(g,v));g.restore();}drawWing(g,parts,p,a,'side');drawCovers(g,parts,p,a);
  // Lower jaw is a genuine cut-out; the opening exposes a thin mouth lining.
  g.save();headTransform(g,p,a);const tip=rotate(p.jaw.tip,p.jaw.hinge,a.beak);g.fillStyle=p.palette.dark;g.beginPath();g.moveTo(...p.jaw.hinge);g.lineTo(...p.jaw.tip);g.lineTo(...tip);g.closePath();g.fill();g.save();transformAround(g,p.jaw.hinge,a.beak);parts.filter(v=>v.kind==='jaw').forEach(v=>paint(g,v));g.restore();
  const [ex,ey,rx,ry]=p.eye;g.fillStyle=p.palette.eye;g.beginPath();g.ellipse(ex,ey,rx+.4,ry+.4,0,0,TAU);g.fill();g.save();g.translate(ex,ey);g.scale(1,a.blink);g.translate(-ex,-ey);parts.filter(v=>v.kind==='eye').forEach(v=>paint(g,v));g.restore();if(a.blink<.8){g.beginPath();g.moveTo(ex-rx*.93,ey);g.quadraticCurveTo(ex,ey+ry*.24,ex+rx*.93,ey);g.strokeStyle=p.palette.dark;g.lineWidth=1.1;g.stroke();}g.restore();
  if(p.legs.pedal&&a.drive.mode==='pedal')bearing(g,p.legs.pedal.center,6,p,a.crank);parts.filter(v=>v.kind==='chassisFront').forEach(v=>paint(g,v));
  drawDrive(g,p,a.drive,a.wingPoint(p.wing.wrist),a.legs,hero.wheels,1);
  g.save();g.beginPath();g.rect(0,a.legs[1].hip[1]+8,1000,760-a.legs[1].hip[1]);g.clip();drawLeg(g,a.legs[1],p,true,a.drive.mode==='pedal');if(ornate)webbing(g,p,a.legs[1],true,a.drive.mode);g.restore();
 }
 g.restore();
}
