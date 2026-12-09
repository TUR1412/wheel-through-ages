import {lyrics,PRE,DURATION} from './data';
import {SCENES as cs,ride,camera,visible,wanted,ridePose,surfaceAt,worldPoint,sceneAt as chapter,ROAD_JOINS} from './world';
import {drawCreature} from './creatures';
import {surfaceShadowLocal} from './stage-surfaces';
import {drawLivingScene} from './living-scenes';
import {drawKineticLyrics} from './kinetic-lyrics';
import {drawChorusProduction} from './chorus-production';
import {drawSceneEnsemble} from './scene-ensemble';
import {drawLandscapeExtension} from './landscape';
import {drawVisibleInteractions} from './visible-interactions';
import {drawWorkStory} from './stories';
import {drawCinematicFX} from './cinematic-fx';
import {drawBookendCinema} from './bookend-cinema';
export {ride,camera,visible,wanted};
export type Loaded={scenes:Record<string,any>,heroes:Record<string,any>,thumbs?:Record<string,any>};
const W=1920,H=1080,TAU=Math.PI*2,PW=1920,GAP=860,GROUND=850;
const clamp=(x:number,a=0,b=1)=>Math.max(a,Math.min(b,x));
const mix=(a:number,b:number,u:number)=>a+(b-a)*u;
const smooth=(a:number,b:number,x:number)=>{const u=clamp((x-a)/(b-a));return u*u*(3-2*u);};
const ease=(u:number)=>{u=clamp(u);return u*u*(3-2*u);};
const hash=(i:number)=>{const n=Math.sin(i*127.31+19.53)*43758.54;return n-Math.floor(n);};
function world(g:any,c:any){g.translate(960,540);g.rotate(c.tilt);g.scale(c.S,c.S);g.translate(-c.x,-c.y);}
function point(c:any,x:number,y:number){const dx=(x-c.x)*c.S,dy=(y-c.y)*c.S;return [960+dx*Math.cos(c.tilt)-dy*Math.sin(c.tilt),540+dx*Math.sin(c.tilt)+dy*Math.cos(c.tilt)];}
function shape(g:any,fn:()=>void,fill:string,stroke?:string,lw=1){g.beginPath();fn();if(fill){g.fillStyle=fill;g.fill();}if(stroke){g.strokeStyle=stroke;g.lineWidth=lw;g.stroke();}}
function radial(g:any,x:number,y:number,r:number,col:string,alpha:number){g.save();g.globalAlpha*=alpha;const gr=g.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,col);gr.addColorStop(1,col+'00');g.fillStyle=gr;g.fillRect(x-r,y-r,2*r,2*r);g.restore();}
function ellipse(g:any,x:number,y:number,rx:number,ry:number,fill:string,stroke?:string,lw=1){shape(g,()=>g.ellipse(x,y,rx,ry,0,0,TAU),fill,stroke,lw);}
function feather(g:any,x:number,y:number,len:number,angle:number,col:string,alpha=1){
 g.save();g.translate(x,y);g.rotate(angle);g.globalAlpha*=alpha;const w=len*.15,gr=g.createLinearGradient(-w,-len, w,0);gr.addColorStop(0,'#ffffff');gr.addColorStop(.3,col);gr.addColorStop(.53,'#9baea4');gr.addColorStop(.7,col);gr.addColorStop(1,'#d2c6a3');
 shape(g,()=>{g.moveTo(0,0);g.bezierCurveTo(-w*1.2,-len*.23,-w,-len*.66,0,-len);g.bezierCurveTo(w*.85,-len*.72,w*1.6,-len*.22,0,0);},gr as any);
 g.strokeStyle='#f8ecd4';g.lineWidth=Math.max(.7,len*.002);g.beginPath();g.moveTo(0,13);g.quadraticCurveTo(len*.025,-len*.45,0,-len);g.stroke();
 for(let i=4;i<53;i++){const u=i/56,yy=-len*u,span=w*Math.sin(u*Math.PI)*(.8+.2*Math.sin(u*4));g.strokeStyle=i%3===0?'#fff8e6':'#879f93';g.globalAlpha=alpha*(i%3===0?.36:.22);g.lineWidth=.6;g.beginPath();g.moveTo(2,yy);g.quadraticCurveTo(-span*.6,yy-len*.035,-span,yy-len*.085);g.moveTo(2,yy);g.quadraticCurveTo(span*.65,yy-len*.04,span,yy-len*.095);g.stroke();}
 g.restore();
}
function title(g:any,text:string,x:number,y:number,size:number,color:string,alpha=1,tracking=5,weight=600){g.save();g.globalAlpha*=alpha;g.font=`${weight} ${size}px FilmSerif, "KaiTi", serif`;g.textBaseline='middle';g.textAlign='center';const chars=[...text],ww=chars.map(ch=>g.measureText(ch).width),total=ww.reduce((a,b)=>a+b,0)+tracking*(chars.length-1);let xx=x-total/2;g.fillStyle=color;for(let i=0;i<chars.length;i++){g.fillText(chars[i],xx+ww[i]/2,y);xx+=ww[i]+tracking;}g.restore();}
function frame(g:any,c:any){
 const {x,right}=c;g.save();g.shadowColor='rgba(21,28,27,.3)';g.shadowBlur=24;g.shadowOffsetY=17;g.fillStyle='#bba777';g.fillRect(x-19,-19,c.W+38,1118);g.shadowBlur=0;g.shadowOffsetY=0;
 const gr=g.createLinearGradient(x-16,0,x+12,20);gr.addColorStop(0,'#51493c');gr.addColorStop(.25,'#cbbb8a');gr.addColorStop(.4,'#e8ddbb');gr.addColorStop(.55,'#8c7850');gr.addColorStop(1,'#d0bd89');g.strokeStyle=gr;g.lineWidth=13;g.strokeRect(x-10,-10,c.W+20,1100);g.strokeStyle='rgba(25,45,42,.55)';g.lineWidth=3;g.strokeRect(x-2,-2,c.W+4,1084);
 for(const xx of [x-12,right+12])for(const yy of [-12,1092]){ellipse(g,xx,yy,5,5,'#f0e5c6','#826941',1);}
 g.restore();
}
function gallery(g:any,c:any,T:number){
 const grad=g.createLinearGradient(0,0,0,H);grad.addColorStop(0,'#cbd2cb');grad.addColorStop(.5,'#e9e7d9');grad.addColorStop(1,'#bec8bc');g.fillStyle=grad;g.fillRect(0,0,W,H);
 g.save();world(g,c);const left=c.x-1400/c.S,right=c.x+1400/c.S;
 for(let i=0;i<cs.length-1;i++){const a=cs[i],b=cs[i+1];if(b.x<left||a.right>right)continue;
  const grad=g.createLinearGradient(a.right,0,b.x,0);grad.addColorStop(0,'rgba(80,75,57,.19)');grad.addColorStop(.5,'rgba(255,255,255,.05)');grad.addColorStop(1,'rgba(65,72,56,.17)');g.fillStyle=grad;g.fillRect(a.right,0,b.x-a.right,1080);
  g.strokeStyle='#a69b7e';g.lineWidth=1.5;g.beginPath();g.moveTo(a.right,GROUND+3);g.bezierCurveTo(a.right+(b.x-a.right)*.3,GROUND+30,b.x-(b.x-a.right)*.3,GROUND+30,b.x,GROUND+3);g.stroke();
  title(g,String(i+1).padStart(2,'0'),(a.right+b.x)/2,995,22,'#788377',.8,6,400);
 }
 g.restore();
}
function paintScene(g:any,img:any,c:any,cam:any,pass:number,T:number){
 if(!img)return;drawLandscapeExtension(g,c,cam,{scenes:{[c.id]:img}},T-PRE,pass);g.save();g.beginPath();g.rect(c.x,0,c.W,1080);g.clip();g.translate(c.artX,0);
 const draw=(im:any,dy=0)=>{if(im)g.drawImage(im,0,dy,1920,1080);};
 if(pass===0){draw(img.far);draw(img.mid,c.artY||0);}else draw(img.near,c.artY||0);g.restore();
}
function portal(g:any,c:any,T:number,front=false){
 const A=T-PRE,px=ride(A);for(const boundary of [c.x,c.right]){const d=Math.abs(px-boundary);if(d>390)continue;const u=1-d/390;g.save();g.globalAlpha=u*.8;
  const gr=g.createLinearGradient(boundary-16,0,boundary+16,0);gr.addColorStop(0,'#d4bb7900');gr.addColorStop(.45,'#f7efcb');gr.addColorStop(.55,'#fffbe0');gr.addColorStop(1,'#d4bb7900');g.fillStyle=gr;g.fillRect(boundary-16,300,32,590);
  for(let i=0;i<7;i++){const phase=(A*.4+hash(i+13))%1,xx=boundary+(front?1:-1)*phase*160,yy=400+hash(i+5)*420;feather(g,xx,yy,16+hash(i+1)*20,.6+phase,'#f2dcb7',u*(1-phase)*.65);}
  g.restore();
 }
}
function lyricInk(era:string,assets?:Loaded){const sky=assets?.scenes[era]?.palette?.sky;if(sky&&/^#[0-9a-f]{6}$/i.test(sky)){const n=parseInt(sky.slice(1),16),l=(((n>>16)&255)*.2126+((n>>8)&255)*.7152+(n&255)*.0722)/255;return l<.5?'#f5e8c5':'#243e3d';}return ['dawn','bronze','tang','qing','today','epi','modern'].includes(era)?'#f5e8c5':'#243e3d';}
function eraLabel(g:any,A:number,assets:Loaded){const c=chapter(A);if(!c||c.id==='pro'||c.id==='epi')return;const u=A-c.start,alpha=smooth(.35,1,u)*(1-smooth(3.2,4.1,u));if(alpha<=0)return;g.save();g.globalAlpha=alpha;const col=lyricInk(c.id,assets);title(g,c.title,225,130,40,col,1,7,600);title(g,c.era,225,183,18,col,.72,5,400);g.restore();}
function drawRoadJoins(g:any,A:number,cam:any,assets:Loaded){for(const j of ROAD_JOINS){if(j.right<cam.x-1300||j.left>cam.x+1300)continue;const p=assets.scenes[j.a]?.palette,q=assets.scenes[j.b]?.palette;if(!p||!q)continue;g.save();const gr=g.createLinearGradient(j.left,0,j.right,0);gr.addColorStop(0,p.light+'00');gr.addColorStop(.2,p.light+'77');gr.addColorStop(.8,q.light+'77');gr.addColorStop(1,q.light+'00');g.fillStyle=gr;g.beginPath();for(let x=j.left;x<=j.right;x+=4){const y=surfaceAt(x,A).y-4;x===j.left?g.moveTo(x,y):g.lineTo(x,y);}for(let x=j.right;x>=j.left;x-=4)g.lineTo(x,surfaceAt(x,A).y+7);g.closePath();g.fill();g.restore();}}
function contactShadows(g:any,pose:any){
 for(const q of pose.contacts){const ch=cs.find(c=>q.x>=c.x&&q.x<=c.right);const s=ch?surfaceShadowLocal(ch.id,q.x-ch.artX,0):{x:q.x,y:850,opacity:.16,radius:20,slope:0};g.save();g.translate(q.x,pose.surface==='air'?s.y+(ch?.artY||0):q.y);g.rotate(Math.atan(s.slope));g.globalAlpha=s.opacity;ellipse(g,0,3,s.radius*1.4,4.8,'#193630');g.restore();}
}
export function render(g:any,T:number,assets:Loaded){
 T=clamp(T,0,DURATION);const cam=camera(T),A=T-PRE,vis=cs.filter(c=>c.right>cam.x-1300/cam.S&&c.x<cam.x+1300/cam.S);
 g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.globalCompositeOperation='source-over';g.clearRect(0,0,W,H);gallery(g,cam,T);
 g.save();world(g,cam);for(const c of vis){frame(g,c);paintScene(g,assets.scenes[c.id],c,cam,0,T);}drawRoadJoins(g,A,cam,assets);g.restore();
 drawLivingScene(g,cam,A,assets,0);
 drawSceneEnsemble(g,A,cam,assets,0);
 drawVisibleInteractions(g,A,cam,assets,0);
 drawWorkStory(g,A,cam,assets,0);
 drawChorusProduction(g,A,cam,assets,0);
 drawCinematicFX(g,A,cam,assets,0);
 drawKineticLyrics(g,A,cam,assets,0);
 g.save();world(g,cam);
 const mainId=cam.sceneId==='pro'?'default':cam.sceneId,mainHero=assets.heroes[mainId]||assets.heroes.default;const mainPose=ridePose(A,mainHero);contactShadows(g,mainPose);
 const left=cam.x-1400/cam.S;g.save();g.beginPath();g.rect(left,-500,2800/cam.S,2300);for(const c of vis)g.rect(c.x,0,c.W,H);g.clip('evenodd');if(assets.heroes.default)drawCreature(g,assets.heroes.default,ridePose(A,assets.heroes.default),T);g.restore();
 for(const c of vis){g.save();g.beginPath();g.rect(c.x,0,c.W,H);g.clip();const hero=assets.heroes[c.id==='pro'?'default':c.id];if(hero)drawCreature(g,hero,ridePose(A,hero),T);g.restore();portal(g,c,T);paintScene(g,assets.scenes[c.id],c,cam,1,T);if(assets.scenes[c.id]?.occlusion){g.save();g.beginPath();g.rect(c.x,0,c.W,H);g.clip();g.drawImage(assets.scenes[c.id].occlusion,c.artX,c.artY||0,1920,H);g.restore();}}g.restore();
 drawLivingScene(g,cam,A,assets,1);
 drawSceneEnsemble(g,A,cam,assets,1);
 drawVisibleInteractions(g,A,cam,assets,1);
 drawWorkStory(g,A,cam,assets,1);
 drawChorusProduction(g,A,cam,assets,1);
 drawCinematicFX(g,A,cam,assets,1);
 drawKineticLyrics(g,A,cam,assets,1);eraLabel(g,A,assets);drawBookendCinema(g,T,cam,assets);
 const vign=g.createRadialGradient(960,520,620,960,540,1200);vign.addColorStop(0,'rgba(8,25,27,0)');vign.addColorStop(1,'rgba(8,25,27,.17)');g.fillStyle=vign;g.fillRect(0,0,W,H);
 const fade=Math.max(1-smooth(0,.65,T),smooth(DURATION-1.5,DURATION,T));if(fade>0){g.fillStyle=`rgba(10,28,33,${fade})`;g.fillRect(0,0,W,H);}return {T,A,cam,visible:vis.map(c=>c.id),pose:mainPose};
}
export {cs as SCENES,lyrics,PRE,DURATION};
