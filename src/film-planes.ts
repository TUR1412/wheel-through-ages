import {SCENES} from './world';
import {smooth,clamp} from './fx-kit';

type Scene=(typeof SCENES)[number];
export type FilmLayer='far'|'mid'|'near'|'occlusion'|'continuation';
// Keep neighbouring terrain and actors on the same dissolve, including short eras.
export function filmWeight(c:Scene,A:number){
 const prev=SCENES[c.i-1],next=SCENES[c.i+1];
 const a=prev?(prev.end+c.start)*.5:c.start-1;
 const b=next?(c.end+next.start)*.5:c.end;
 const enter=prev?smooth(a-.85,a+.85,A):smooth(4,7.8,A);
 const exit=next?1-smooth(b-.85,b+.85,A):1-smooth(205,208.5,A);
 return enter*exit;
}
// Mask the actual ends of each original plate once when it is decoded. The
// continuation is world-width and receives the same treatment in its own units.
export function filmPlate(im:any,layer:FilmLayer,create:(w:number,h:number)=>any){
 if(!im)return null;
 const w=im.width,h=im.height,c=create(w,h),g=c.getContext('2d');
 g.drawImage(im,0,0,w,h);g.globalCompositeOperation='destination-in';
 const edge=Math.min(w*.22,layer==='far'?355:layer==='continuation'?150:layer==='occlusion'?80:154);
 const ramp=(horizontal:boolean,lo:number,hi:number)=>{
  const length=horizontal?w:h,grad=g.createLinearGradient(0,0,horizontal?w:0,horizontal?0:h);
  for(const t of [0,.125,.25,.375,.5,.625,.75,.875,1])grad.addColorStop(lo*t/length,`rgba(255,255,255,${lo?smooth(0,1,t):1})`);
  for(const t of [0,.125,.25,.375,.5,.625,.75,.875,1])grad.addColorStop(clamp(1-hi*(1-t)/length),`rgba(255,255,255,${hi?1-smooth(0,1,t):1})`);
  g.fillStyle=grad;g.fillRect(0,0,w,h);
 };
 ramp(true,edge,edge);
 // Wide shots reveal the top and bottom of source art. Keep the contact band
 // opaque, particularly the bridge rail, and blend beyond it into the valley.
 if(layer==='far')ramp(false,168,270);
 else if(layer!=='occlusion')ramp(false,30,layer==='near'?43:56);
 g.globalCompositeOperation='source-over';return c;
}
