// Static paint layers only. Every moving part is sampled at the requested time.
import {clamp,hash,rgba,mix} from './fx-kit';
const pages=new Map<string,any>(),cityCache=new Map<string,any>();let pixels=0;
export function cachedPaint(g:any,name:string,width:number,height:number,paint:(ctx:any)=>void){
 const key=name+':'+width+'x'+height;
 const pinned=name.startsWith('bay:');
 if(pinned&&cityCache.has(key))return cityCache.get(key);
 const old=pages.get(key);if(old){pages.delete(key);pages.set(key,old);return old;}
 const c=typeof document!=='undefined'?document.createElement('canvas'):new g.canvas.constructor(width,height);
 if(c.width!==width)c.width=width;if(c.height!==height)c.height=height;
 const ctx=c.getContext('2d');ctx.save();try{paint(ctx);}finally{ctx.restore();}
 if(pinned){cityCache.set(key,c);return c;}
 while(pages.size&&(pixels+width*height>19_000_000||pages.size>=96)){const k=pages.keys().next().value!;const p=pages.get(k);pixels-=p.width*p.height;pages.delete(k);}
 pages.set(key,c);pixels+=width*height;return c;
}
export function blend(a:string,b:string,k:number){const x=parseInt(a.slice(1),16),y=parseInt(b.slice(1),16);return '#'+[16,8,0].map(s=>Math.round(mix(x>>s&255,y>>s&255,clamp(k))).toString(16).padStart(2,'0')).join('');}
export function noise(t:number,seed=41){const n=Math.floor(t),u=t-n;return mix(hash(n*17+seed),hash((n+1)*17+seed),u*u*(3-2*u));}
export function radiance(g:any,x:number,y:number,rx:number,ry:number,c:string,a:number){if(a<.001||rx<=0||ry<=0)return;g.save();g.translate(x,y);g.scale(rx,ry);const gr=g.createRadialGradient(0,0,0,0,0,1);gr.addColorStop(0,rgba(c,a));gr.addColorStop(.22,rgba(c,a*.74));gr.addColorStop(.63,rgba(c,a*.18));gr.addColorStop(1,rgba(c,0));g.fillStyle=gr;g.fillRect(-1,-1,2,2);g.restore();}
export function ramp(g:any,y:number,end:number,...colors:string[]){const v=g.createLinearGradient(0,y,0,end);colors.forEach((c,i)=>v.addColorStop(i/(colors.length-1),c));return v;}
export function paper(g:any,x:number,y:number,w:number,h:number,amount=.17){
 // A stationary weave, not temporal noise. Equal tint on both sides of every frame.
 const t=cachedPaint(g,'paper',384,384,c=>{const im=c.createImageData(384,384);let s=10691;const r=()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296};const thread=Array.from({length:384},()=>r()-.5);for(let j=0;j<384;j++){const row=r()-.5;for(let i=0;i<384;i++){
 const p=4*(j*384+i),v=Math.floor(126+66*(r()+r()-1)+row*10+thread[i]*12+Math.sin((i+j)*Math.PI/2)*4);im.data[p]=v+4;im.data[p+1]=v;im.data[p+2]=v-4;im.data[p+3]=255;}}
 c.putImageData(im,0,0);
 });g.save();g.globalCompositeOperation='soft-light';g.globalAlpha*=amount;g.fillStyle=g.createPattern(t,'repeat');g.fillRect(x,y,w,h);g.restore();
}
