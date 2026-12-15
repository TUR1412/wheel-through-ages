// Same painted assets and articulated rider as the gallery cut. A single camera,
// a shared terrain and one owner per object keep the film layers registered.
import {SCENES,ridePose,sceneAt,PRE,DURATION,surfaceAt} from './world';
import {litCreature,type RiderHook} from './r7-light';
import {surfaceShadowLocal} from './stage-surfaces';
import {drawLivingScene} from './living-scenes';
import {drawSceneEnsemble} from './scene-ensemble';
import {drawSet,finishFrame,roadLight} from './film-direction';
import {drawVisibleInteractions} from './visible-interactions';
import {drawFilmStory} from './film-stories';
import {filmCamera} from './film-camera';
import {filmWeight} from './film-planes';
import {drawFilmLyrics} from './film-lyrics';
import {drawFilmLandscape} from './film-landscape';
import {drawFilmEvents} from './film-events';
import {drawFilmBookends} from './film-bookends';
import {clamp,smooth,rgba,oval} from './fx-kit';

const W=1920,H=1080,BAR=94;
function inWorld(g:any,cam:any,paint:()=>void){
 g.save();try{g.translate(960,540);g.rotate(cam.tilt);g.scale(cam.S,cam.S);g.translate(-cam.x,-cam.y);paint();}finally{g.restore();}
}
function scenery(g:any,cam:any,assets:any,pass:0|1|2){
 inWorld(g,cam,()=>{
  for(const c of SCENES){
   const alpha=cam.filmWeights[c.id];if(!alpha)continue;
   const s=assets.scenes[c.id],y=c.artY||0;
   if(!s)throw Error(`场景未就绪 ${c.id}`);
   const half=1100/cam.S,core=c.artX+W>cam.x-half&&c.artX<cam.x+half;
   g.save();g.globalAlpha*=alpha;
   if(pass===0){
    if(core&&s.far){g.save();g.globalAlpha*=.90;g.drawImage(s.far,c.artX,0,W,H);g.restore();}
    // Extensions cover only the extra world width. Original plates keep their
    // source scale, including the short Qin, Yuan and Qing chapters.
    if(s.continuation&&c.right>cam.x-half&&c.x<cam.x+half){
     const pigment:Record<string,number>={today:.22,song:.32,tang:.47,epi:.42,modern:.66};
     g.globalAlpha*=pigment[c.id]??1;g.drawImage(s.continuation,c.x,0,c.W,H);
    }
   }else if(pass===2){
    if(core&&s.mid)g.drawImage(s.mid,c.artX,y,W,H);
   }else if(core){
    if(s.near)g.drawImage(s.near,c.artX,y,W,H);
    if(s.occlusion)g.drawImage(s.occlusion,c.artX,y,W,H);
   }
   g.restore();
  }
 });
}
// The bike follows the exact contact spline. Preserve the authored bridge crowns
// and maglev rail. Show the path through long extensions and mixed plate edges.
function route(g:any,A:number,cam:any){
 inWorld(g,cam,()=>{
  const half=1030/cam.S,step=6,left=Math.floor((cam.x-half)/step)*step,right=cam.x+half;
  let run:number[][]=[],kind='';
  function flush(){
   if(run.length<2)return;
   const air=kind==='air',bridge=kind==='bridge';
   const band=(dy:number,width:number,color:string)=>{g.beginPath();for(const [i,p] of run.entries())i?g.lineTo(p[0],p[1]+dy):g.moveTo(p[0],p[1]+dy);g.lineWidth=width;g.strokeStyle=color;g.stroke();};
   if(air){band(0,5,'#284b6499');band(0,1.6,'#c4e8e3ca');}
   else if(!bridge){band(4,22,'#17353523');band(0,12,'#d6c99b22');band(0,1.25,'#e4d6a77a');band(12,.95,'#122d3655');}
  }
  for(let x=left;x<=right+step;x+=step){const sf=surfaceAt(x,A);if(sf.kind!==kind){flush();run=run.slice(-1);kind=sf.kind;}run.push([x,sf.y]);}flush();
 });
}
function contacts(g:any,p:any,A:number,hero:any){
 for(const q of p.contacts.slice(0,hero.wheels.length)){
  const sf=surfaceAt(q.x,A),c=SCENES.find(s=>s.id===sf.id);
  const shadow=c?surfaceShadowLocal(c.id,q.x-c.artX,A):null;
  const levitating=sf.kind==='air'&&shadow&&c;
  const y=levitating?shadow!.y+c!.artY:q.y;
  const radius=shadow?.radius||20,opacity=(shadow?.opacity||.2)*(p.surface==='air'&&!levitating?.52:1);
  g.save();g.translate(q.x,y);g.rotate(Math.atan(levitating?shadow!.slope:sf.slope));
  oval(g,0,2,radius*1.7,4.4,rgba('#10272d',opacity*.57));
  oval(g,0,.6,radius,.98,rgba('#10272d',opacity));g.restore();
 }
}
function chapterWhisper(g:any,A:number){
 const c=sceneAt(A);if(!c||['epi','pro'].includes(c.id))return;
 const t=A-c.start,a=smooth(.12,.6,t)*(1-smooth(2.25,2.85,t));if(a<.002)return;
 const bright=['song','wei','han','ming','phil','modern','yuan'].includes(c.id);
 g.save();g.globalAlpha*=a*.93;g.textAlign='left';g.textBaseline='alphabetic';g.shadowBlur=4;g.shadowColor=bright?'#e2e5cc':'#102633';g.fillStyle=bright?'#2e4847':'#d8d9b9';g.font='400 16px FilmSerif,serif';g.fillText(`${String(c.i).padStart(2,'0')}　${c.era}`,91,137);g.fillStyle=bright?'#1d383a':'#f2e4c3';g.font='500 26px FilmSerif,"KaiTi",serif';g.fillText(c.title,91,174);g.fillRect(91,188,Math.min(128,[...c.title].length*16),1);g.restore();
}
function filmBars(g:any){g.fillStyle='#071923';g.fillRect(0,0,W,BAR);g.fillRect(0,H-BAR,W,BAR);}
export function renderCinematicFilm(g:any,T:number,assets:any,observeRider?:RiderHook){
 T=clamp(T,0,DURATION);
 const A=T-PRE,base=filmCamera(T,assets),id=base.sceneId,key=id==='pro'?'default':id;
 const hero=assets.heroes[key];
 if(!hero?.rigSVG?.length||!hero.wheels?.length)throw Error(`造型未就绪 ${key}`);
 // Match cut on the route. Blending two independent rigs used to expose both
 // sets of legs, wheels and beaks for 400 ms during every change of costume.
 const pose=ridePose(A,hero);pose.sceneId=key;
 const weights:Record<string,number>={};
 for(const c of SCENES){const v=filmWeight(c,A);if(v>.001)weights[c.id]=v;}
 const cam={...base,filmPose:pose,filmWeights:weights};
 g.save();try{
  g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.globalCompositeOperation='source-over';g.fillStyle='#09242e';g.fillRect(0,0,W,H);
  drawFilmLandscape(g,A,cam,assets,0);
  scenery(g,cam,assets,0);
  drawSet(g,A,cam,assets,'distance');
  scenery(g,cam,assets,2);
  route(g,A,cam);
  drawFilmBookends(g,T,cam,assets,0);
  drawLivingScene(g,cam,A,assets,0);
  drawSceneEnsemble(g,A,cam,assets,0);
  drawVisibleInteractions(g,A,cam,assets,0);
  drawFilmStory(g,A,cam,assets,0);
  // Architectural lights, bell strikes and trade routes belong to the set.
  // Draw their highlights after the corresponding geometry, before the rider.
  const setHighlights=id==='modern'||id==='han'||id==='bronze'||id==='tang'||id==='song';
  drawFilmEvents(g,A,cam,assets,0);
  if(setHighlights)drawFilmEvents(g,A,cam,assets,1);
  drawSet(g,A,cam,assets,'light');
  roadLight(g,A,cam,pose,hero);
  // Contact shadow, wheels, chassis and articulated rider have one pose.
  inWorld(g,cam,()=>contacts(g,pose,A,hero));
  litCreature(g,cam,pose,hero,T,observeRider);
  scenery(g,cam,assets,1);
  drawLivingScene(g,cam,A,assets,1);
  drawSceneEnsemble(g,A,cam,assets,1);
  drawVisibleInteractions(g,A,cam,assets,1);
  drawFilmStory(g,A,cam,assets,1);
  drawFilmLandscape(g,A,cam,assets,1);
  if(!setHighlights)drawFilmEvents(g,A,cam,assets,1);
  drawSet(g,A,cam,assets,'edge');
  finishFrame(g,A,cam);
  drawFilmBookends(g,T,cam,assets,1);
  chapterWhisper(g,A);drawFilmLyrics(g,A,cam);filmBars(g);
  const fade=Math.max(1-smooth(0,.55,T),smooth(241.6,243,T));if(fade>.002){g.fillStyle=rgba('#05141b',fade);g.fillRect(0,0,W,H);}
 }finally{g.restore();}
 return {T,A,cam,pose,hero:key,visible:Object.keys(weights),mode:'continuous-film'};
}
