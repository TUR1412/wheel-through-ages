import {sceneById,surfaceAt} from './world';
import {smooth,clamp,rgba,hash,mix,oval,line,poly,type Point} from './fx-kit';
import {cachedPaint,radiance,ramp,noise,blend} from './film-paint';

// The river and the Milky Way echo each other. The sky moves by 1/18 of
// the camera travel. Each district is fixed to the opposite bank.
const bay=sceneById('today');
function skyMap(g:any){
 return cachedPaint(g,'bay:galaxy',1440,610,b=>{
  // Paint one field of interlocking dust lanes at half resolution. Bilinear
  // value noise is sampled from a small deterministic lattice at several scales.
  const lut=new Float32Array(65536);for(let i=0;i<lut.length;i++)lut[i]=hash(i+1082);
  function n(x:number,y:number){const ix=Math.floor(x),iy=Math.floor(y),u=x-ix,v=y-iy,a=u*u*(3-2*u),d=v*v*(3-2*v),i=(ix&255)+(iy&255)*256;return mix(mix(lut[i],lut[(i+1)&65535],a),mix(lut[(i+256)&65535],lut[(i+257)&65535],a),d);}
  const cloud=b.createImageData(1440,610),buf=cloud.data;
  function spine(x:number){return 76+x*.304+Math.sin(x*.0048-.3)*42;}
  for(let y=0;y<610;y++)for(let x=0;x<1440;x++){
   const offset=spine(x),r=(y-offset),a=x*.008,s=r*.012;
   const f=n(a,s)*.48+n(a*2.15,s*2.15)*.26+n(a*4.43,s*4.43)*.16+n(a*9,s*9)*.10;
   const t=r+(f-.5)*146+16*Math.sin(x*.015),d=t*.027;
   const w=.4*n(a*4+2,d)+.26*n(a*8,d*2)+.18*n(a*16,d*4)+.11*n(a*32,d*8)+.05*n(a*64,d*16);
   const halo=Math.exp(-t*t/22500),streak=Math.exp(-t*t/2900),rift=Math.exp(-Math.pow((t+8+(w-.5)*72)/13,2));
   const light=clamp((w*.8+f*.68-.35)*1.65),h=light*halo,flare=streak*light*light*(1-rift*.89),core=flare*(.44+.56*n(a*.85,3));
   const k=(y*1440+x)*4;
   buf[k]=9+36*h+118*core;buf[k+1]=28+121*h+57*flare;buf[k+2]=58+142*h+18*flare;buf[k+3]=255*clamp(h*.85+flare*.56);
  }b.putImageData(cloud,0,0);
  // Spatial concentration comes from the dust column. No frame-to-frame reseeding.
  for(let i=0;i<12300;i++){
   const x=hash(77+i*4)*1440,y=i<8800?spine(x)+(hash(i*4+78)+hash(i*4+79)-1)*115:hash(i*4+80)*595;
   const flux=hash(i*7+15),k=flux**9,r=.27+k*.62;
   b.fillStyle=i%7===1?'#fecf98':'#ddf4ff';b.globalAlpha=.18+flux*.76;
   if(i%163===0){radiance(b,x,y,5,5,'#d7ebff',.58);oval(b,x,y,1.1,1.1,'#fff6db');}
   else b.fillRect(x,y,r,r);
  }b.globalAlpha=1;
 });
}
function night(g:any,A:number,cam:any,progress:number,first:number,second:number){
 const y=678-(cam.y-515)*.22,band=first*.62+second*.38,shade=ramp(g,60,y+166,'#030f28','#0b2443','#20536df8','#598391b5','#24465a89','#254c6100');
 g.save();g.fillStyle=shade;g.fillRect(0,0,1920,y+166);g.restore();
 const x=-455-progress*.054,up=67*Math.sin(.09*(A-151))+first*69+second*75;
 const map=skyMap(g);g.save();g.globalCompositeOperation='screen';g.globalAlpha*=.13+first*.56+second*.64;g.drawImage(map,x,-110-up,2880,1100);g.restore();
 // The skyline warms progressively from the west as the chorus enters.
 radiance(g,1420-progress*.075,y-10,1150,205,'#e99871',.16+.23*band);
 radiance(g,260+progress*.11,y-72,720,146,'#62ceda',.16+.22*band);
 // Parallax for the moon is deliberately much slower than the opposite bank.
 const moon=[1810-progress*.01,162+Math.sin(A*.12)*6],mr=36+cam.S*4;
 if(moon[0]>-340&&moon[0]<2260){
  const [x0,y0]=moon;const opacity=.9*smooth(100,330,354);g.save();g.globalAlpha*=opacity;
  radiance(g,x0,y0,235,235,'#f7eac0',.24);radiance(g,x0,y0,86,86,'#f0deaa',.37);
  oval(g,x0,y0,mr,mr,ramp(g,y0-mr,y0+mr,'#fff8d7','#fbe1b0','#dcbf95'));
  g.restore();
 }
 // Thin lit strata along the distant hills.
 for(let i=0;i<4;i++){
  const x0=380+i*510-progress*.11;const top=y-14-i*10;g.beginPath();g.moveTo(x0-800,y+35);
  for(let j=-40;j<=40;j++){const x=x0+j*20,v=(x+progress*.11)*.008;
   g.lineTo(x,top-(.25+noise(v*.51,74+i)*.53+noise(v*2,19+i)*.21)*Math.max(0,128-Math.abs(j)*3));}
  g.lineTo(x0+800,y+65);g.closePath();g.fillStyle=ramp(g,y-120,y+42,'#20425c87','#173b54b4','#17384900');g.fill();
 }
}
const CELL=844,SHORE=408;
function district(g:any,tile:number,awake:boolean){
 return cachedPaint(g,'bay:district'+tile+(awake?':lit':':stone'),CELL,SHORE+10,b=>{
  const r=(i:number)=>hash(i+tile*20933+764);
  function block(x:number,w:number,h:number,k:number,level:number){
   const f=SHORE-h,side=Math.round(w*(.19+.2*r(k))),front=x+w-side,depth=level===0;
   const base=depth?'#254961':'#0c253d',sky=depth?'#547185':'#325578',shade=depth?'#25435a':'#101f38';
   const tone=mix(.12,.54,r(k+1));const tint=blend(sky,'#855c61',tone*r(k+104));
   if(!awake){
    b.fillStyle=ramp(b,f,SHORE,blend(base,tint,tone),base,shade);b.fillRect(x,f,w,h);
    b.fillStyle=ramp(b,f,SHORE,blend(base,shade,.7),shade);b.fillRect(front,f,side,h);
    b.fillStyle=depth?'#7498a346':'#90c6d270';b.fillRect(x,f,1.1,h*.88);b.fillRect(x,f,w,1);
    if(h>95){
     const a=x+w*.17,wh=w*.61,dh=3+r(k+27)*11;
     b.fillStyle=base;b.fillRect(a,f-dh,wh,dh);b.fillStyle='#a9d9df4d';b.fillRect(a,f-dh,wh,1);
     if(h>152){b.fillStyle=shade;b.fillRect(a+wh*.37,f-dh-15,1.5,16);b.fillStyle='#ff988c';b.fillRect(a+wh*.37,f-dh-15,1.5,1.7);}
    }
    if(!depth){b.fillStyle='#040e2240';for(let yy=f+6;yy<SHORE-6;yy+=6)b.fillRect(x,yy,w,1);}
   }
   if(awake&&!depth)b.clearRect(x,f,w,h);
   const dx=depth?3.8:6,dy=depth?4:6,dx1=depth?2:3.6,dy1=depth?1:2.2;
   for(let j=0,yy=f+4;yy<=SHORE-3;j++,yy+=dy){
    const row=r(k+j*83),cold=r(k+4)>.66;
    for(let i=0,xx=x+2;xx<x+w-dx1-1;xx+=dx,i++){
     const seed=k+j*147+i*43,v=r(seed);
     if(v<.28+(row<.45?.37:.04))continue;
     const hot=r(seed+351)>.34;if(hot!==awake)continue;
     b.fillStyle=cold?(v>.68?'#bbf7f3':'#78c7e0'):(v>.69?'#ffe4a0':'#eb9a66');
     b.globalAlpha=(depth?.52:.88)*(xx>front?.55:1)*(.48+row*.52)*(hot?1:.56);b.fillRect(xx,yy,dx1,dy1);
    }
   }b.globalAlpha=1;
   if(awake&&h>145){
    b.fillStyle=r(k+3)>.45?'#ffd187':'#a3ebf9';b.fillRect(x+1,f,front-x-2,2);b.fillRect(front-2,f+2,1.4,h*.59);
    radiance(b,(x+front)/2,f,w*1.1,15,'#a6e7ff',.18);
   }
  }
  for(let band=0;band<2;band++){
   let x=0;for(let k=0;x<CELL-8;k++){
    const seed=k*509+band*5734,w=Math.min(CELL-x,Math.round((band?23:9)+r(seed+12)*(band?57:34)));
    const ridge=noise((tile*CELL+x)/230,167),h=Math.round(14+(ridge*.7+.3)*(band?236:136)*Math.pow(r(seed+192),1.48));
    block(x,w,h,seed,band);x+=w+Math.round(r(seed+42)*(band?8:2));
   }
  }
  if(!awake){b.fillStyle='#0a2035';b.fillRect(0,SHORE-8,CELL,17);b.fillStyle='#a98e6999';b.fillRect(0,SHORE-5,CELL,1.3);}
  for(let j=0;j<58;j++){const xx=j*14.4+r(j)*4;if(r(j*4+126)>(awake?.62:.27))continue;
   b.fillStyle=awake?'#ffe9af':'#e5aa72';b.fillRect(xx,SHORE-6,3,1.7);
   if(awake&&j%4===0)radiance(b,xx,SHORE-6,23,11,'#e89846',.57);
  }
 });
}
// Two offset ribbons support the same bridge. Cable endpoints and road lights
// share the deck function so that no lamp floats as the camera pans or rises.
function highBridge(g:any,A:number,e:number){
 const deck=(x:number)=>689+.000024*(x-5650)**2;
 const steel='#142c40',edge='#8fb2bb';
 for(const [x,h] of [[5360,261],[5955,197]]){
  const y=deck(x),top=y-h;
  for(const s of [-1,1]){
   g.beginPath();for(let k=0;k<13;k++){const u=(k+1)/13,xx=x+s*(30+u*(s>0?253:249));g.moveTo(x+s*5,top+12+u*44);g.lineTo(xx,deck(xx)-3);}g.lineWidth=.95;g.strokeStyle=rgba('#dfd7bb',.46+.32*e);g.stroke();
  }
  for(const s of [-1,1]){poly(g,[[x+s*21,803],[x+s*5,top],[x+s*2,top],[x+s*8,803]],steel);line(g,[[x+s*20,798],[x+s*5,top+2]],edge,1.6);}
  for(let j=0;j<3;j++){const wide=12+j*3;line(g,[[x-wide,top+45+j*71],[x+wide,top+45+j*71]],steel,5);}
  poly(g,[[x-29,794],[x+29,794],[x+40,809],[x-40,809]],steel);g.fillStyle='#41606d';g.fillRect(x-37,808,74,5);
  radiance(g,x,top,27,27,'#ffc382',.41+.39*e);oval(g,x,top,2.5,2.5,'#fff6cb');
 }
 for(let k=-2;k<=9;k++){
  const x=4940+k*170,y=deck(x);if(x>5030&&x<6240)continue;
  poly(g,[[x-11,y],[x+11,y],[x+5,y+25],[x+7,810],[x-7,810],[x-5,y+25]],steel);
 }
 const pts:Point[]=[];for(let x=4540;x<=6920;x+=28)pts.push([x,deck(x)]);
 line(g,pts,steel,13);line(g,pts.map(([x,y])=>[x,y-6] as Point),edge,2);line(g,pts.map(([x,y])=>[x,y+2] as Point),'#ab8772',1.1);
 // A west-to-east ignition wave follows the actual bridge deck over the second chorus.
 // Every fixture remains anchored to the same parabolic roadway; no moving light texture.
 for(let i=0;i<65;i++){const x=4550+i*36,y=deck(x)-6,u=clamp((x-4550)/2304),start=165.9+u*1.48,phase=smooth(start,start+.24,A);
  g.fillStyle=rgba('#ffe6ac',.1+.9*phase);g.fillRect(x,y-5,1.7,6);if(phase>.01){radiance(g,x,y-5,10+2*phase,7,'#ffb759',phase*(.38+.2*e));oval(g,x,y-5,1.8,1.6,'#fff4ce');}}
 for(let j=0;j<9;j++){const x=4430+((A*58+hash(414+j)*2500)%2500),y=deck(x)-9;g.fillStyle='#ffdf95';g.fillRect(x,y,8,1.9);radiance(g,x+4,y,14,4,'#ffc475',.65);}
}
function shoreline(g:any,A:number,cam:any,delta:number,first:number,second:number){
 const plane=.55,u=delta*plane+1940,shore=743;
 const min=u-1100/cam.S,max=u+1100/cam.S;
 g.save();g.translate(960,540);g.rotate(cam.tilt);g.scale(cam.S,cam.S);g.translate(-u,-cam.y);
 g.fillStyle=ramp(g,shore,shore+218,'#0d2b43','#13425a','#061c33');g.fillRect(min,shore,max-min,500);
 for(let k=Math.floor(min/CELL);k<=Math.floor(max/CELL);k++){
  const x=k*CELL,base=district(g,k,false),lamps=district(g,k,true);
  const on=smooth(155.24+(x-3170)*.002,156.69+(x-3170)*.002,A),e=(.12+.88*on)*(.74+.26*first+.13*second);
  g.save();g.drawImage(base,x,shore-SHORE);g.globalAlpha*=clamp(e);g.drawImage(lamps,x,shore-SHORE);g.restore();
  // Reflection is sampled from the matching lit quay. Shorter slices near the
  // bank give way to longer drifting troughs as the viewing angle steepens.
  g.save();g.translate(x,shore+3);
  for(let j=0;j<24;j++){const from=j*3.8+j*j*.18,h=4.1+j*.36,off=(.77+j*.23)*Math.sin(j*9.8-A*2.8);
   g.save();g.globalAlpha*=clamp((.86-j*.032)*e);g.drawImage(lamps,0,SHORE-from-h,CELL,h,off,from*.89,CELL,h*.93);g.restore();}
  g.restore();
  for(let i=0;i<96;i++){const s=k*981+i,xx=x+hash(s+84)*CELL,t=hash(s+140),yy=shore+14+t*t*166;
   g.fillStyle=rgba(i%5===0?'#ffc987':'#76c7dd',(.09+.16*e)*(.73+.27*Math.sin(i+A*2)));g.fillRect(xx+Math.sin(i+A)*6,yy,4+t*hash(s+12)*44,.6+t);}
 }
 if(max>4540&&min<6920){g.save();g.translate(0,-67);highBridge(g,A,second);g.restore();}
 g.restore();
}
// A line of light stays on the deck rather than moving with the bird.
function railLighting(g:any,A:number,cam:any){
 g.save();g.translate(960,540);g.rotate(cam.tilt);g.scale(cam.S,cam.S);g.translate(-cam.x,-cam.y);
 const path:Point[]=[];const half=1100/cam.S;
 for(let x=Math.floor((cam.x-half)/6)*6;x<=cam.x+half+6;x+=6)path.push([x,surfaceAt(x,A).y]);
 const band=(dy:number,w:number,c:string)=>line(g,path.map(([x,y])=>[x,y+dy] as Point),c,w);
 band(11,23,'#122535');band(4,9,'#405e70');band(0,2.2,'#acdad9');band(11,1.5,'#9d845d');band(19,2,'#233b51');
 for(let x=Math.floor((cam.x-half)/112)*112;x<cam.x+half+112;x+=112){
  const sf=surfaceAt(x,A);g.save();g.translate(x,sf.y);g.rotate(Math.atan(sf.slope));const m=clamp((A-155.48-(x-bay.x-2257)/340)*2);
  g.fillStyle=rgba('#f7d396',.33+.55*m);g.fillRect(-8,12,16,2.6);radiance(g,0,13,29,12,'#e7a85e',m*.46);g.restore();
 }
 g.restore();
 const e=smooth(161.1,163.15,A)*(1-smooth(169.92,171.4,A));if(e<.003)return;
 g.save();g.translate(960,540);g.rotate(cam.tilt);g.scale(cam.S,cam.S);g.translate(bay.artX-cam.x,-cam.y);g.globalAlpha*=e;
 for(let i=0;i<=46;i++){const t=i/46,x=886+870*t+200*t*t,y=687-184*t+236*t*t+14;
  const phase=smooth(162.6+t*3,163.08+t*3,A);if(phase<=0)continue;
  radiance(g,x,y,14,6,'#f0aa52',.62*phase);g.fillStyle=rgba('#ffe8b0',.94*phase);g.fillRect(x-1.4,y-1,3,1.9);
 }
 g.restore();
}
// Prepare the procedural negative before the song clock starts. These are the
// nine opposite-bank tiles reached by the camera, including its dissolve margins.
// The cache still has a synchronous path for direct seeks and offscreen renders.
export function warmCityPaint(g:any){
 skyMap(g);
 for(let cell=0;cell<=8;cell++){district(g,cell,false);district(g,cell,true);}
}
export function drawCity(g:any,A:number,cam:any,layer:'distance'|'light'|'edge'){
 const first=smooth(154.98,157.55,A)*(1-smooth(160.2,164.6,A)),second=smooth(165.8,167.86,A)*(1-smooth(171.2,177.39,A));
 if(layer==='distance'){
  const d=cam.x-bay.x;night(g,A,cam,d,first,second);shoreline(g,A,cam,d,first,second);
 }else if(layer==='light')railLighting(g,A,cam);
}
