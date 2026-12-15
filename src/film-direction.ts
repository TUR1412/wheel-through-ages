import {drawCity} from './film-city';
import {drawOrigins} from './r7-origins';
import {drawHorizons} from './r7-horizons';
import {drawSong} from './film-song';
import {drawTang} from './film-tang';
import {weather} from './film-ink';
import {direction} from './choreography';
import {worldPoint,ridePose,surfaceAt} from './world';
import {paper,radiance} from './film-paint';
import {rgba} from './fx-kit';
export type SetLayer='distance'|'light'|'edge';
export function drawSet(g:any,A:number,cam:any,assets:any,layer:SetLayer){
 const weights=cam.filmWeights;
 if(layer==='distance')weather(g,A,cam,assets);
 drawOrigins(g,A,cam,assets,layer);
 drawHorizons(g,A,cam,assets,layer);
 for(const id of ['tang','song','today']){
  const a=weights[id];if(!a||a<.001)continue;
  g.save();try{
   g.globalAlpha*=a;
   if(id==='today')drawCity(g,A,cam,layer);
   if(id==='song')drawSong(g,A,cam,assets,layer);
   if(id==='tang')drawTang(g,A,cam,assets,layer);
  }finally{g.restore();}
 }
}
const colors:Record<string,string>={pro:'#e1c78c',dawn:'#ffbc75',bronze:'#f4c780',phil:'#dad1a4',qin:'#d99757',han:'#e5c584',wei:'#c6e9c7',tang:'#ffb25b',song:'#b8dbc6',yuan:'#e2ad71',ming:'#b5e9fa',qing:'#d3d49b',rep:'#eab775',modern:'#f6d5a2',today:'#8de2f4',epi:'#ffe39a'};
export function roadLight(g:any,A:number,cam:any,p:any,hero:any){
 if(A<3)return;const id=cam.sceneId,d=direction(A),strength=d.active?.55+.3*d.gather+.15*d.beat:.22+.35*p.reaction.accent;
 const c=colors[id]||'#ecd9a7';
 // Sample the trail of the rear axle in world space. On bridges and in flight
 // the road surface itself determines the shape of the reflected highlight.
 g.save();g.globalCompositeOperation='screen';
 for(const [i,q] of p.contacts.slice(0,hero.wheels.length).entries()){
  const sf=surfaceAt(q.x,A);if(sf.kind==='air'&&id==='tang')continue;
  const [x,y]=worldPoint(cam,q.x,q.y);g.save();g.translate(x,y+2);g.rotate(Math.atan(sf.slope)+cam.tilt);
  const r=cam.S*hero.wheels[i].r*p.scale;
  radiance(g,0,2,r*1.39,r*.24,c,.17*strength);radiance(g,0,1,r*.6,4.3,c,.47*strength);g.restore();
 }
 if(d.active||id==='ming'||id==='epi'){
  const pts=[];for(let j=0;j<=16;j++){const t=A-(16-j)*.055,contact=ridePose(t,hero).contacts[0];if(!contact)continue;pts.push(worldPoint(cam,contact.x,contact.y+3));}
  if(pts.length>2){const a=pts[0],b=pts.at(-1)!,color=g.createLinearGradient(a[0],a[1],b[0],b[1]);color.addColorStop(0,rgba(c,0));color.addColorStop(1,rgba(c,.38*strength));
   g.strokeStyle=color;g.lineWidth=1.9;g.beginPath();pts.forEach((v,i)=>i?g.lineTo(...v):g.moveTo(...v));g.stroke();}
 }
 g.restore();
}
export function finishFrame(g:any,A:number,cam:any){
 const night=['today','tang','bronze','epi','rep'].includes(cam.sceneId),v=g.createRadialGradient(890,510,340,890,510,1210);
 v.addColorStop(0,'#06122200');v.addColorStop(.67,'#06122209');v.addColorStop(1,'#06122250');g.save();g.fillStyle=v;g.fillRect(0,94,1920,892);paper(g,0,94,1920,892,night?.19:.22);g.restore();
}
