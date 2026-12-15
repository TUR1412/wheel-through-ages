import {sceneById,surfaceAt} from './world';
import {smooth,hash,rgba,oval,line,poly} from './fx-kit';
import {cachedPaint,radiance,ramp,blend} from './film-paint';
import {silkClouds,inkRange} from './film-ink';
import {fishLantern} from './r7-festival';
const tang=sceneById('tang');
const ink='#0d1d2a',leaf='#c79555';
// Side elevation of one timber bay. Every ridge turns upwards at its tips.
function roof(g:any,x:number,y:number,w:number,h:number,lit:boolean){
 g.save();g.translate(x,y);const tile=(k:number)=>{g.moveTo(-w*.51,k);g.bezierCurveTo(-w*.42,12+k,-w*.32,-h*.33+k,-w*.25,-h+k);g.lineTo(w*.25,-h+k);g.bezierCurveTo(w*.32,-h*.33+k,w*.42,12+k,w*.51,k);};
 g.beginPath();tile(0);g.quadraticCurveTo(0,32,-w*.51,0);g.fillStyle=ramp(g,-h,12,lit?'#477072':'#29404c','#152e39',ink);g.fill();
 g.save();g.clip();for(let j=-31;j<=31;j++){
  const v=j/31;g.beginPath();g.moveTo(w*.25*v,-h);g.quadraticCurveTo(w*.33*v,-h*.14,w*.52*v,17-13*v*v);g.strokeStyle=j%7===0?'#9bb49a91':'#73939452';g.lineWidth=j%7===0?1.4:.7;g.stroke();
 }g.restore();
 g.beginPath();g.moveTo(-w*.52,-6);g.quadraticCurveTo(-w*.49,10,0,12);g.quadraticCurveTo(w*.49,10,w*.52,-6);g.strokeStyle=ink;g.lineWidth=7;g.stroke();g.strokeStyle=lit?'#e5b867':'#9c8461';g.lineWidth=1.55;g.stroke();
 line(g,[[-w*.267,-h-4],[-w*.24,-h],[w*.24,-h],[w*.267,-h-4]],lit?'#d59e57':'#819289',1.7);
 for(const d of [-1,1]){
  g.beginPath();g.moveTo(d*w*.22,-h);g.quadraticCurveTo(d*w*.29,-h+2,d*w*.273,-h-15);g.quadraticCurveTo(d*w*.244,-h-11,d*w*.22,-h);g.fillStyle='#453e36';g.fill();g.strokeStyle=leaf;g.lineWidth=1;g.stroke();
  line(g,[[d*w*.46,6],[d*w*.46,19]],leaf,.9);oval(g,d*w*.46,20,2.3,3.1,'#d49852');
 }g.restore();
}
function hall(g:any,type:number,lit:boolean){
 return cachedPaint(g,'tang:roof:'+type+':'+Number(lit),464,510,b=>{
  const floors=[2,3,1,2,4,1][type],width=[293,244,319,229,199,263][type];b.translate(232,479);b.lineJoin='round';
  b.fillStyle='#192635';b.fillRect(-width*.6,-9,width*1.2,40);
  for(let j=0;j<floors;j++){
   const w=width*(1-j*.095),h=type===4?74:88,top=-j*h-h-16,n=Math.round(w/42);
   b.fillStyle=ramp(b,top,top+h,'#0a1726',lit?'#aa4a2e':'#552c2c','#392429');b.fillRect(-w*.5,top,w,h+11);
   for(let a=0;a<n;a++){
    const x=w*(a/n-.5),u=w/n,flame=hash(a*117+j*91+type*39),fill=lit||flame>.69;
    b.fillStyle=fill?ramp(b,top+15,top+h-6,flame>.5?'#84302a':'#8b5628',flame>.5?'#f3903e':'#ffc965','#812c1f'):'#17242a';
    b.fillRect(x+4,top+16,u-8,h-22);b.fillStyle='#2c1e22ba';
    for(let m=1;m<5;m++)b.fillRect(x+4+(u-8)*m/5,top+14,1,h-19);
    for(const dy of [22,27,h-21,h-15])b.fillRect(x,top+dy,u,1.6);
    b.fillStyle=lit?'#6c2523':'#35232a';b.fillRect(x-4,top,8,h);b.fillStyle=lit?'#d66f35':'#915543';b.fillRect(x-3,top,1.2,h-3);
    b.fillStyle=leaf;b.fillRect(x-5,top+16,10,1.6);b.fillRect(x-5,top+h-8,10,2.3);
   }
   b.fillStyle=ink;b.fillRect(-w*.59,top+h-6,w*1.18,11);b.fillRect(-w*.55,top+h-21,w*1.1,3);
   for(let m=-9;m<=9;m++){const xx=m*w/17;b.fillStyle='#311d24';b.fillRect(xx-1.7,top+h-22,3.4,18);b.fillStyle=lit?'#ffc469':'#916540';b.fillRect(xx-1.9,top+h-23,3.8,1.9);}
   for(let m=-7;m<=7;m++){
    const xx=m*w/12;b.fillStyle='#5d2d24';b.fillRect(xx-6,top+3,12,13);b.fillStyle='#b57936';b.fillRect(xx-10,top+8,20,2);b.fillRect(xx-7,top+12,14,1);
   }
   roof(b,0,top-5,w*1.33,j+1===floors?54:27,lit);
  }
 });
}
function lantern(g:any,x:number,y:number,r:number,power:number,lean:number,style:number){
 const round=style===0;
 g.save();g.translate(x,y);g.rotate(lean);g.scale(r,r);
 radiance(g,0,0,5.7,5.3,'#ff6c20',power*.34);radiance(g,0,0,2.8,3.2,'#ffab3f',power*.47);
 const gr=g.createRadialGradient(-.13,.24,.07,0,0,1.37);
 gr.addColorStop(0,blend('#b75630','#fff7b5',power));gr.addColorStop(.37,blend('#a83727',round?'#ff9627':'#ffcf58',power));gr.addColorStop(.75,round?'#d63e19':'#dd5923');gr.addColorStop(1,'#692421');
 if(round)oval(g,0,0,1.06,1.07,gr,'#eca24e',.045);
 else poly(g,[[-.53,-1.12],[-.88,-.78],[-.74,.75],[-.48,1.05],[.48,1.05],[.74,.75],[.88,-.78],[.53,-1.12]],gr,'#e49c51',.047);
 for(let i=-2;i<=2;i++){const u=i*.35;g.beginPath();g.moveTo(u*.59,-.96);g.bezierCurveTo(u*1.55,-.45,u*1.55,.43,u*.56,1);g.lineWidth=.027;g.strokeStyle='#7f241c86';g.stroke();}
 for(const j of [-1,1]){g.fillStyle='#522127';g.fillRect(-.44,j*1.05-.105,.88,.21);g.fillStyle='#e7a554';g.fillRect(-.48,j*1.05-.046,.96,.061);}
 if(r>8){
  line(g,[[0,1.14],[0,1.52]],'#dda356',.059);oval(g,0,1.44,.105,.125,'#f6be58');
  for(let j=-2;j<=2;j++)line(g,[[j*.03,1.54],[j*.057-lean,2.13-.035*Math.abs(j)]],j%2?'#dc5b26':'#ab3322',.048);
 }g.restore();
}
function district(g:any,A:number,cam:any,pulse:number){
 const d=cam.x-tang.x;
 g.fillStyle=ramp(g,90,866,'#07132ff5','#12203edb','#622e3ab8','#af50397a','#5f262600');g.fillRect(0,0,1920,871);
 radiance(g,1330-d*.12,685,1320,420,'#ff6e26',.14+.43*pulse);g.save();g.globalAlpha*=.17+.12*pulse;g.drawImage(silkClouds(g),-130-d*.06,-50,2550,779);g.restore();
 inkRange(g,d*.19,732,414,554,.36,23);
 const by=735-(cam.y-510)*.26;
 for(let layer=0;layer<2;layer++){
  const step=layer?286:171,u=d*(layer?.7:.43),sz=layer?.87:.51;
  for(let k=Math.floor((u-342)/step);k<=Math.ceil((u+2310)/step);k++){
   const a=hash(k*73+layer*59),x=k*step-u+a*76,s=sz*(.83+hash(k*49+layer+33)*.38),y=by+layer*56+17*hash(k+layer*72),type=((k+layer*11)%6+6)%6;
   if(x< -259||x>2179)continue;
   const start=82.66+(k*step-2060)*.0017+layer*.45,lit=smooth(start,start+1.02,A);
   g.save();g.translate(x,y);g.scale(s,s);g.globalAlpha*=layer?.94:.48;
   g.drawImage(hall(g,type,false),-232,-479);if(lit>.002){g.globalAlpha*=lit;g.drawImage(hall(g,type,true),-232,-479);}
   g.restore();
  }
 }
 g.fillStyle=ramp(g,by+46,by+192,'#13202bed','#1b2533ee','#19203300');g.fillRect(0,by+46,1920,160);
 // Paper lanterns lift from four courtyards. Horizontal and vertical drift
 // are continuous in song time, including seeks on either side of a phrase.
 for(let k=0;k<53;k++){
  const seed=k*53+5,origin=1540+(k%4)*536+hash(seed+31)*437,s=hash(seed+4),at=77.2+hash(seed+3)*10.2,t=A-at;
  if(t<=0)continue;const x=origin-d*.61+t*(7+12*s)+Math.sin(t*.86+k)*8,y=by-36-t*(38+24*s);
  if(y>810||y<40||x< -80||x>2000)continue;
  const a=smooth(0,1,t)*smooth(150,360,y)*(.63+.3*s);
  g.save();g.globalAlpha*=a;const r=2.5+6*s*s;radiance(g,x,y,6*r,6*r,'#ff6a24',.27);
  g.translate(x,y);g.rotate(Math.sin(k+t*.71)*.09);
  poly(g,[[-r,-1.4*r],[r,-1.4*r],[r*.68,r],[-r*.68,r]],ramp(g,-r*1.4,r,'#b44029','#f89940','#fff0a2'));oval(g,0,r*.89,r*.64,r*.24,'#fff6bc');g.restore();
 }
}
function street(g:any,A:number,cam:any,assets:any,pulse:number){
 const d=cam.x-tang.x;g.save();g.translate(960,540);g.rotate(cam.tilt);g.scale(cam.S,cam.S);g.translate(-d,-cam.y);
 // Grade the older bright pavilion far enough down to let the suspended lamps read.
 const x0=tang.artX-tang.x;
 g.fillStyle=ramp(g,165,984,'#0f153800','#1417314f','#11091e7a','#2c11276b','#21101c00');g.fillRect(d-1500,80,3000,940);
 for(const lamp of assets.scenes.tang.actors){if(lamp.kind!=='lantern')continue;
  const [tx,ty]=lamp.anchor,x=tx+x0,t=82.66+Math.abs(tx-1070)/630,e=smooth(t,t+.7,A);
  if(Math.abs(x-d)>1300)continue;
  g.save();g.globalCompositeOperation='screen';radiance(g,x,ty,39+e*34,45+e*31,'#ff7e2e',.20+.46*e);radiance(g,x,ty,12,16,'#ffcc65',.36*e);g.restore();
 }
 // Each catenary and its paper shades use the same parametric curve. Posts
 // are fixed in the rear lane, and pools of reflected light follow the road.
 const poles=[[ -465,402],[90,516],[721,406],[1430,445],[1930,544],[2350,475],[2750,453],[3210,557],[3668,527],[4112,458],[4780,495],[5530,375],[6260,421]];
 const base=(x:number)=>Math.min(819,surfaceAt(tang.x+x,A).y-42);
 for(const [i,[x,h]] of poles.entries()){
  if(Math.abs(x-d)>2190)continue;
  const y=base(x);g.fillStyle='#281620';g.fillRect(x-6,h-17,12,y-h+17);g.fillStyle='#875239';g.fillRect(x-4,h-16,2,y-h+16);
  for(const v of [h-13,h-7,h+5,y-12,y-6]){g.fillStyle='#b98443';g.fillRect(x-9,v,18,2.6);}
  line(g,[[x-16,h],[x+17,h]],'#622923',5);oval(g,x,h-22,5.5,9,leaf);
  if(i===0||i===poles.length-1)continue;
  const b=poles[i+1];if(!b||i===6)continue;
  const [x1,h1]=b,span=x1-x,sag=35+span*.087;
  const height=(t:number)=>h+(h1-h)*t+4*t*(1-t)*sag;
  g.beginPath();g.moveTo(x,h);g.quadraticCurveTo((x+x1)*.5,(h+h1)*.5+2*sag,x1,h1);g.strokeStyle='#48242a';g.lineWidth=2.7;g.stroke();g.strokeStyle='#ad7541';g.lineWidth=.8;g.stroke();
  const count=Math.round(span/77);for(let j=0;j<count;j++){
   const v=(j+.5)/count,lx=x+v*span,ly=height(v),s=hash(j*31+i*17),r=10+5*s+(j%3===1?3:0),l=16+17*s+4*j%5;
   const theta=Math.sin(A*1.83+j*.5+i)*.074,delay=82.66+(lx-2820)*.00165,vivid=smooth(delay,delay+.47,A),power=.23+.73*vivid+.04*Math.sin(A*3+j);
   g.save();g.translate(lx,ly);g.rotate(theta);line(g,[[0,0],[0,l]],leaf,1.1);lantern(g,0,l+1.1*r,r,power,0,j%3===1?1:0);g.restore();
   const floor=surfaceAt(lx+tang.x,A).y+13;radiance(g,lx,floor,33+vivid*20,24,'#ff8e39',power*.32);
   for(let a=0;a<5;a++){const z=hash(i*47+j*83+a);g.fillStyle=rgba('#ffc16a',power*(.16+.32*z));g.fillRect(lx-9+19*z,floor-9+5*a,z*20+3,1.1);}
  }
 }
 g.restore();
}
function foreground(g:any,A:number,cam:any,pulse:number){
 const drift=cam.x-tang.x;
 for(const [i,wx] of [840,2300,4126,4640,6070].entries()){
  const x=960+(wx-drift)*1.32,side=Math.min(x,1920-x);
  if(side< -210||side>320)continue;
  const weight=(1-smooth(35,250,side))*smooth(-210,-110,side);g.save();g.globalAlpha*=weight*.91;
  const pendulum=.045*Math.sin(A*1.29+i),h=257+43*(i%3),r=44+(i%3)*7;
  g.translate(x,-40);g.rotate(pendulum);line(g,[[0,0],[0,h+40]],'#6c4129',4);line(g,[[1,0],[1,h+40]],'#e49e50',.9);
  lantern(g,0,h+41+r*1.11,r,.62+.32*pulse,0,i%2);g.restore();
 }
}
export function drawTang(g:any,A:number,cam:any,assets:any,layer:'distance'|'light'|'edge'){
 const pulse=smooth(82.36,84.1,A)*(1-smooth(88.9,92,A));
 if(layer==='distance'){district(g,A,cam,pulse);return;}
 // The far roofs share the dusk dissolve, the lamps on the near bank pass first.
 const clear=smooth(69.37,70.22,A)*(1-smooth(90.64,91.57,A));
 if(clear<=.001)return;g.globalAlpha*=clear;
 if(layer==='light'){
  street(g,A,cam,assets,pulse);
  fishLantern(g,A,cam);
 }else foreground(g,A,cam,pulse);
}
