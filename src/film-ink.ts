// Cut ink washes into irregular escarpments. All contours, fine strokes and
// scrub live in the mountain's local space. Only the camera moves the plate.
import {hash,mix,clamp,rgba,oval,line,smooth} from './fx-kit';
import {cachedPaint,noise,ramp,radiance} from './film-paint';
import {sceneById,worldPoint} from './world';
export function inkPine(g:any,x:number,y:number,z:number,seed:number,c:string){
 g.save();g.translate(x,y);g.scale(z,z);const lean=hash(seed)*13-8;
 g.fillStyle=c;g.beginPath();g.moveTo(-1.2,2);g.quadraticCurveTo(lean+1,-12,lean-.8,-26);g.lineTo(lean+1,-27);g.quadraticCurveTo(lean+2,-13,1.4,2);g.fill();
 for(let j=0;j<6;j++){
  const u=j/6,dir=(j%2===0?1:-1),w=(7+hash(seed*3+j)*7)*(1-.65*u),ax=lean*(.62+.38*u),ay=-7-u*20;
  line(g,[[ax,ay+3],[ax+w*.4*dir,ay-1],[ax+w*dir,ay-3]],c,1.15);
  for(let i=0;i<5;i++){const v=i/5;oval(g,ax+w*dir*(.2+v),ay-4-v*1.3-hash(i+j*13+seed)*2.6,w*.38,1.4+hash(seed+i*14)*1.7,c);}
 }g.restore();
}
export function inkCliff(g:any,variant:number){
 return cachedPaint(g,'ink:cliff:'+variant,720,540,b=>{
  const seed=297*variant+49,r=(i:number)=>hash(seed+i),spine: number[]=[],trees:number[]=[];
  const crests=[.22+r(7)*.16,.425+r(8)*.16,.65+r(9)*.14],h=[.43+r(11)*.42,.84+r(21)*.13,.33+r(31)*.52];
  for(let x=0;x<=720;x++){
   const p=x/720,warp=(noise(x/28,seed+22)-.5)*.032+(noise(x/5,seed+15)-.5)*.008;
   const elev=Math.max(...crests.map((v,i)=>h[i]*Math.exp(-Math.pow(Math.abs((p-v+warp)/(.089+.053*r(i+32))),1.37+r(63+i)*2.6))));
   const z=.14+noise(x/108,seed)*.095+elev*.72+(noise(x/37,seed+2)-.5)*.07+(noise(x/8,seed+3)-.5)*.031+(noise(x/2.4,seed+4)-.5)*.012;
   spine.push(508-470*z*Math.min(smooth(0,.28,p),1-smooth(.76,1,p)));
  }
  b.beginPath();b.moveTo(0,518);for(let x=0;x<=720;x++)b.lineTo(x,spine[x]);b.lineTo(720,540);b.lineTo(0,540);b.closePath();
  b.save();b.clip();b.fillStyle=ramp(b,45,524,'#062b36db','#143f44d9','#245556b8','#29555570','#42706c00');b.fillRect(0,0,720,540);
  for(let i=0;i<135;i++){
   const x=Math.floor(8+r(331+i)*703),y=spine[x]-8+r(1202+i)*48,w=4+r(710+i)*74,h=59+r(492+i)*316,dx=(x-383)*.32-17+r(i*65+1)*38;
   b.fillStyle=ramp(b,y,y+h,i%3?'#011c2c42':'#a8c9b646',i%3?'#011e2927':'#c0d7b330','#20454700');b.beginPath();b.moveTo(x,y);
   for(let j=1;j<=14;j++){const t=j/14;b.lineTo(x+dx*t+(r(i*91+j)-.5)*w*.24+Math.sin(t*4+i)*w*.24,y+t*h);}
   b.lineTo(x+dx+w*.8,y+h);b.quadraticCurveTo(x+w*.49,y+h*.28,x+w*.38,y-17);b.fill();
  }
  for(let i=0;i<1950;i++){
   const x=Math.floor(18+r(1022+i)*675),y=spine[x]+r(i*137+24)**1.7*235,len=5+r(116+i)*65,skew=len*((x-356)/850-.16),a=r(i*8+3);
   b.strokeStyle=i%3===0?rgba('#c1d1aa',a*.22):rgba('#071f29',a*.24);b.lineWidth=.33+r(i*5+3)*1.2;
   b.beginPath();b.moveTo(x,y);b.quadraticCurveTo(x+skew*.22+4*a,y+len*.58,x+skew,y+len);b.stroke();
  }
  b.restore();for(let i=0;i<122;i++){const x=Math.floor(50+617*r(i+551));if(spine[x]>404||Math.abs(spine[x-3]-spine[x+3])>12)continue;trees.push(x);}
  for(const x of trees)inkPine(b,x,spine[x]+4,.15+r(x+74)*.65,seed+x,'#06313baf');
  b.globalCompositeOperation='destination-in';b.fillStyle=ramp(b,160,507,'#fff','#fffffff8','#ffffffc2','#ffffff50','#ffffff00');b.fillRect(0,0,720,540);
 });
}
export function inkRange(g:any,scroll:number,base:number,height:number,period:number,alpha:number,seed:number){
 const start=Math.floor(scroll/period)-2,end=Math.ceil((1920+scroll)/period)+1;
 for(let k=start;k<=end;k++){
  const x=k*period+(hash(k+seed)-.5)*period*.38-scroll,w=period*(1.68+.54*hash(seed+k*61)),h=height*(.62+.53*hash(seed+k*4+36));
  if(x+w*.52<0||x-w*.52>1920)continue;
  g.save();g.globalAlpha*=alpha*(.8+hash(seed+k*77)*.2);g.drawImage(inkCliff(g,((k+seed)%5+5)%5),x-w*.5,base-h,w,h);g.restore();
 }
}
export function silkClouds(g:any){
 return cachedPaint(g,'ink:clouds',1536,410,b=>{
  const image=b.createImageData(1536,410),d=image.data;
  const lut=Float32Array.from({length:8192},(_,i)=>hash(i*7.81+529));
  function n(x:number,y:number){const a=Math.floor(x),v=Math.floor(y),u=x-a,w=y-v,i=(a+v*128)&8191,t=u*u*(3-2*u),s=w*w*(3-2*w);return mix(mix(lut[i],lut[(i+1)&8191],t),mix(lut[(i+128)&8191],lut[(i+129)&8191],t),s);}
  for(let y=0;y<410;y++)for(let x=0;x<1536;x++){
   const u=x/190,v=y/59,q=n(u*1.6,v*.9),h=v+q*.72,a=.48*n(u,h)+.29*n(u*2.6,h*2.2)+.14*n(u*6.5,h*4.7)+.09*n(u*14,h*10);
   const j=4*(1536*y+x);d[j]=251;d[j+1]=243;d[j+2]=214;d[j+3]=Math.round(242*clamp((a-.25)*1.54)**2*smooth(0,80,y)*(1-smooth(310,409,y)));
  }b.putImageData(image,0,0);
 });
}
export function weather(g:any,A:number,cam:any,assets:any){
 const fade=(1-(cam.filmWeights.song||0))*(1-(cam.filmWeights.tang||0))*(1-(cam.filmWeights.today||0));if(fade<.001||cam.S>=2)return;
 const d=cam.x*.077,epi=smooth(178,185,A),early=1-smooth(9,14,A),u=clamp((2-cam.S)*1.5)*fade;
 g.save();g.globalAlpha*=u;
 const v=clamp((cam.y-500)*.24,-50,70),h=683-v,cl=silkClouds(g),dusk=smooth(216,236,A);
 const drift=230+140*Math.sin(d*.0017+A*.012);
 g.save();g.globalAlpha*=.18+epi*.2+early*.19;g.drawImage(cl,-drift,h-643,2450,660);g.restore();
 if(early>.001)radiance(g,895,520,970,345,'#ffcc8d',.22*early);
 if(epi>.01){
  g.save();g.globalAlpha*=epi;g.fillStyle=ramp(g,120,770,'#091a4133','#0c2b3b08','#3a848444','#0b354f11');g.fillRect(0,0,1920,800);
  radiance(g,1410,632,1020,218,'#ebb97f',.19+.27*dusk);g.restore();
 }
 const opening=smooth(194,198,A)*(1-smooth(203.9,208.5,A));
 inkRange(g,d,h+28,395+early*68-144*opening,531,.26+.12*epi+.15*early,68);
 inkRange(g,d*2.3,h+112,353-94*opening,637,.38+epi*.11,113);
 // Preserve the painted lunar disk and its original projection, allowing only thin mist over it.
 const strength=cam.filmWeights.epi||0,far=assets.scenes.epi?.far;
 if(strength>0&&far){
  const c=sceneById('epi'),[cx,cy]=worldPoint(cam,c.artX+1377,224),r=92*cam.S;
  if(cx>-300&&cx<2220){
   g.save();g.globalAlpha*=strength; radiance(g,cx,cy,r*2.9,r*2.9,'#ffe4a1',.12);
   g.translate(cx,cy);g.rotate(cam.tilt);g.scale(cam.S,cam.S);g.beginPath();g.arc(0,0,91.6,0,Math.PI*2);g.clip();
   g.drawImage(far,-1377,-224,1920,1080);g.restore();
  }
 }
 g.save();g.globalAlpha*=.22+.23*early+.19*epi;g.drawImage(cl,drift-522,h-243,2490,345);g.restore();
 if(epi>.03){
  const waterTop=clamp(h+69,680,801);g.save();g.globalAlpha*=.67*epi;g.fillStyle=ramp(g,waterTop-19,1000,'#1a434700','#184453c0','#071d33ed');g.fillRect(0,waterTop-19,1920,420);
  const s=cam.x*.42;for(let k=Math.floor(s/130)-1;k<=Math.ceil((s+1920)/130);k++)for(let j=0;j<20;j++){
   const seed=53*k+j*101,dy=hash(seed+2),x=k*130+hash(seed+3)*130-s+Math.sin(A+seed)*6,y=waterTop+dy*278;
   g.fillStyle=rgba(j%7===0?'#ffce90':'#b7dcce',(.065+.14*hash(seed))*(.76+.24*Math.sin(A*1.4+seed)));g.fillRect(x,y,3+hash(seed+4)*72*dy,.5+dy*.86);
  }g.restore();
 }
 g.restore();
}
