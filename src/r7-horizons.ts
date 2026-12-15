import {ride,sceneById,surfaceAt} from './world';
import {smooth,hash,rgba,poly,line,oval,type Point} from './fx-kit';
import {cachedPaint,noise,blend,ramp,radiance} from './film-paint';

const sin=Math.sin, cos=Math.cos;
function box(g:any,x:number,y:number,w:number,h:number,c:any){g.fillStyle=c;g.fillRect(x,y,w,h);}
function plate(g:any,id:string,x:number,y:number,w:number,h:number,paint:(p:any)=>void){
 const b=cachedPaint(g,'horizons:'+id,w,h,p=>{p.translate(-x,-y);paint(p);});g.drawImage(b,x,y);
}
// A curved stroke with an umbrella of fine, split ink marks at its tip.
function tree(g:any,x:number,y:number,h:number,dark:string,lit:string,seed:number){
 const lean=h*(hash(seed)-.5)*.48;
 for(let k=0;k<9;k++){
  const t=k/10,dx=lean*(1-t)+h*(hash(seed+k*51)-.5)*(.14+t*.93),dy=-h*(1-t*.74),r=h*(.07+.16*hash(k+seed));
  line(g,[[x,y],[x+lean*.35,y+dy*.58],[x+dx*.72,y+dy*.87],[x+dx,y+dy]],dark,Math.max(.9,h*.035));
  for(let j=0;j<33;j++){
   const a=j*2.4,b=Math.sqrt(j/32),u=x+dx+cos(a)*r*b,v=y+dy+sin(a)*r*b*.65;
   oval(g,u,v,1+r*(.12+.27*hash(k*81+j)),1+r*.135,blend(dark,lit,hash(seed+j*4)*(.5-.45*b*sin(a))));
  }
 }
}
function roof(g:any,x:number,y:number,w:number,h:number,day=false){
 const shade=day?'#405d5b':'#193d42',wall=day?'#afac8c':'#56736c';
 box(g,x-w*.42,y-h,w*.84,h,ramp(g,y-h,y,shade,wall,shade));
 for(let j=x-w*.4;j<x+w*.39;j+=w*.086){
  box(g,j,y-h,w*.016,h,shade);box(g,j+2,y-h*.73,w*.046,h*.51,hash(j)<.35?shade:day?'#ede1b69a':'#ffcc80dc');
  box(g,j,y-h*.48,w*.08,1,shade);
 }
 const lip=(t:number)=>y-h-h*(.33*Math.pow(1-t*t,3)+.17*Math.pow(t,10));
 const pts:Point[]=[];
 for(let i=-24;i<=24;i++){const t=i/24;pts.push([x+w*t*.5,lip(t)]);}
 poly(g,[[x-w*.25,y-h*1.55],...pts,[x+w*.25,y-h*1.55]],shade);
 for(let i=-23;i<=23;i+=2)line(g,[[x+w*i/96,y-h*1.55],[x+w*i/48,lip(i/24)]],'#a7b599',.84,.44);
 line(g,pts,'#b5bc9f',1.3);box(g,x-w*.26,y-h*1.55,w*.52,1.7,'#b7bca1');
}
// Broken reflections widen down-current from a specific window, hull or pier.
function water(g:any,x:number,y:number,w:number,h:number,A:number,c:string,strength=.6){
 for(let i=0;i<19;i++){
  const t=i/19,f=A*2.13+sin(i*12)+i*1.8+x,dx=w*(.4+t)*(.38*sin(f*.67)+.61*cos(i*23)),u=w*(.14+.64*hash(i+x))*(.78+.27*sin(f));
  oval(g,x+dx,y+t*h+1.3*sin(f),u,1.65-t,rgba(c,strength*(1-t)*(.7+.26*cos(f))));
 }
}
function bank(g:any,x:number,y:number,w:number,h:number,ink:string,light:string,seed:number){
 const top=(u:number)=>y-h*Math.pow(Math.max(0,sin(Math.PI*u)),.7)*(.22+.58*noise(u*9,seed)+.27*noise(u*42,seed));
 const points:Point[]=[];
 for(let i=0;i<=144;i++)points.push([x+w*i/144,top(i/144)]);
 poly(g,points,ramp(g,y-h,y,light,ink));line(g,points,light,1.6,.6);
 for(let i=0;i<380;i++){
  const t=hash(i+seed),b=top(t),v=b+hash(41+i)*(y-b),u=x+w*t;
  oval(g,u,v,Math.min(w*(1-t),1+hash(i)*w*.044),.42+hash(214+i)*1.6,rgba(i%4?light:ink,.12+.32*hash(i*3)));
 }
}
function steppe(g:any,A:number){
 plate(g,'steppe',0,405,3440,427,p=>{
  bank(p,790,642,2230,182,'#666e56','#afa273',64);
  bank(p,36,709,2190,171,'#687350','#debb78',7);
  bank(p,1560,782,1830,190,'#646c4f','#b1a063',94);
  for(let i=0;i<57;i++){
   const x=1940+hash(57+i)*840,y=674-34*sin((x-2040)/335)+hash(i)*16;
   tree(p,x,y,10+hash(63+i)*53,'#475b47','#9d9967',i);
  }
  for(let i=0;i<2400;i++){
   const x=320+hash(i)*2830,y=710+46*sin(x/203)+hash(i+73)*68,k=hash(i*5);
   poly(p,[[x,y],[x+10+7*k,y-4-9*k],[x+3,y+1]],rgba(i%3?'#e5c57a':'#3a513b',.13+.38*k));
  }
 });
 // Long grass flattens in successive gusts travelling through the pass.
 for(let j=0;j<4;j++){
  const x=[570,897,2010,2400][j],y=[765,749,755,785][j];
  water(g,x,y-30,136,26,A-.01*x,'#fbd583',.21);
  for(let i=0;i<39;i++){
   const u=x+hash(i)*245,b=y+sin(i)*13,h=15+22*hash(11+i),d=h*(.52+.29*sin(A*4-u*.024));
   line(g,[[u,b],[u+d*.34,b-h*.53],[u+d,b-h]],'#d4b66e',1,.7);
   line(g,[[u+d,b-h],[u+d*1.6,b-h-3]],'#ffdb89',2.5,.68);
  }
 }
}
function harbor(g:any,A:number){
 plate(g,'quay',1820,445,1370,364,p=>{
  bank(p,1830,733,1340,116,'#3a656d','#708a81',23);
  for(let i=0;i<22;i++)tree(p,1995+hash(i)*810,706,32+hash(i+74)*73,'#315962','#9eaf93',i);
  for(const [x,y,w,h] of [[2120,715,179,56],[2260,721,144,100],[2260,636,126,82],[2390,724,178,62],[2640,715,127,46]])roof(p,x,y,w,h,true);
  for(let i=0;i<17;i++){
   const x=1983+i*32;box(p,x,730,7,55,'#26505a');box(p,x,730,2,53,'#8aa094');
   line(p,[[x,734],[x+30,763]],'#254b59',4);
  }
  box(p,1964,725,559,14,'#34515b');box(p,1964,724,559,3,'#d0bd8b');
  for(const x of [1995,2059,2443,2507]){
   box(p,x,692,9,36,'#4f5550');box(p,x,694,2,30,'#d9ca93');
   for(let i=0;i<4;i++)box(p,x-2,700+i*3,13,2,'#b4a472');
  }
  for(const x of [1998,2446])line(p,Array.from({length:21},(_,i)=>[x+i*3.2,703+i*(20-i)*.16]),'#d4bd8a',1.7);
  for(const [x,y] of [[2100,725],[2137,725],[2118,698],[2340,725]]){
   box(p,x,y-28,35,28,ramp(p,y-28,y,'#c6ac7d','#736448'));for(let j=4;j<35;j+=23)box(p,x+j,y-28,3,28,'#514a3e');
  }
 });
 for(const [x,y,w] of [[560,783,75],[980,742,55],[1954,778,57],[2110,786,51],[2260,779,113],[2462,781,39]])water(g,x,y,w,64,A,'#f3e9bb',.48);
}
function garden(g:any,A:number){
 plate(g,'garden',430,305,2620,501,p=>{
  bank(p,444,755,781,123,'#274945','#60857a',24);
  bank(p,1711,755,1300,101,'#193d40','#5a7962',77);
  for(const [x,h] of [[676,158],[819,236],[923,160],[1014,201],[1890,247],[2035,196],[2202,277],[2276,182],[2550,216],[2700,110]])tree(p,x,713,h,'#183f40','#809579',x);
  roof(p,2451,730,280,105);roof(p,2451,647,212,83);
  for(const [x,y,w,h] of [[2070,742,175,162],[2155,752,123,232],[2275,761,148,111],[801,759,168,146]]){
   p.save();p.translate(x,y);p.scale(w/160,h/200);
   bank(p,-118,0,242,55,'#1d4240','#637865',69);
   const edge:Point[]=[[-76,0],[-47,-59],[-55,-82],[-24,-98],[-47,-157],[-16,-184],[5,-176],[38,-200],[48,-172],[16,-132],[24,-109],[57,-94],[32,-66],[61,-17],[80,0]];
   p.save();p.beginPath();for(const pt of edge)p.lineTo(...pt);p.closePath();
   for(const [u,v,r] of [[-6,-147,10],[11,-85,15],[-26,-37,8]]){p.moveTo(u+r,v);p.ellipse(u,v,r,r*1.6,.36,0,Math.PI*2);}
   p.fillStyle=ramp(p,-193,0,'#819687','#476b64','#1d3f42');p.fill('evenodd');p.clip('evenodd');
   for(let i=0;i<160;i++){
    const u=hash(i)*135-66,v=-hash(i+1)*204;
    poly(p,[[u,v],[u+7,v-13],[u+4,v+11],[u-12,v+39]],i%3?'#10373d29':'#e7eabe32');
   }p.restore();line(p,edge,'#b5c59e',1.5,.69);p.restore();
  }
  tree(p,2069,679,295,'#153d3c','#9bad77',32);
  line(p,[[2069,679],[2033,533],[2058,423],[2081,384],[2130,393]],'#264d40',6);
  line(p,[[819,713],[803,605],[817,477],[769,482]],'#27463e',5);
 });
 // Pendant leaves share a rooted branch, with a longer lag at the ends.
 for(const [x,y,s] of [[819,477,-1],[2069,384,1]]){
  const fronds=cachedPaint(g,'horizons:willow'+s,258,355,p=>{
   line(p,[[12,44],[73,7],[192,27],[233,56]],'#274841',7);
   for(let i=0;i<24;i++){
    const t=i/24,u=77+t*152,v=8+t*19+Math.max(0,t-.72)*105,h=81+hash(i+s)*198;
    for(let j=0;j<21;j++){
     const a=j/21,b=u+14*sin(a*3.6)+8*a,z=v+h*a,d=j%2?9:-8;
     line(p,[[b,z],[u+14*sin((a+.05)*3.6)+8*(a+.05),z+h*.05]],'#37584d',1);
     poly(p,[[b,z],[b+d,z+9],[b+d*.76,z+21],[b+d*.43,z+10]],['#315447','#506e54','#93a36d','#244f46'][Math.floor(hash(i+j*37)*4)]);
    }
   }
  });g.save();g.translate(x,y);g.scale(s,1);g.transform(1,0,.064*sin(A*1.95+s),1,0,0);g.drawImage(fronds,-12,-4);g.restore();
 }
 for(const x of [810,2056,2248,2451])water(g,x,763,52,42,A,x===2451?'#f0cd86':'#92bc9c',.47);
}
function station(g:any,A:number){
 plate(g,'station',298,381,2810,432,p=>{
  for(const [x,y,w] of [[310,574,843],[1720,547,977]]){
   box(p,x,765,w,32,ramp(p,765,797,'#a29471','#24454c','#20353c00'));
   const count=Math.floor(w/128),span=w/count;
   for(let i=0;i<count;i++){
    const u=x+i*span;
    box(p,u,y+3,span,y<560?213:189,ramp(p,y,769,'#112835','#40575b','#20373e'));
    for(let j=0;j<7;j++){
     const v=u+j*span/7,b=y+102-39*sin(Math.PI*j/7);
     box(p,v+3,b,span/7-5,177+y-b,ramp(p,b,740,'#45626a',hash(i*3+j)>.62?'#eabb79':'#74827b','#2a434a'));
     for(let k=b;k<y+177;k+=26)box(p,v,k,span/7,3,'#243b42');
    }
    box(p,u,y,10,765-y,'#142e38');box(p,u,y,2,765-y,'#a19a7c');box(p,u-4,744,18,22,'#19343a');
    for(const d of [-1,1])line(p,[[u+4,y+108],[u+d*10,y+75],[u+d*48,y+34]],'#152f39',6);
    const v=u+span/2;box(p,v,y+10,2,40,'#112831');oval(p,v,y+51,6,10,'#f4ce87');oval(p,v,y+47,13,4,'#453d35');radiance(p,v,y+65,53,90,'#ffbd6b',.47);
   }
   poly(p,[[x-19,y+17],[x+67,y-41],[x+w-93,y-41],[x+w+13,y+17]],ramp(p,y-41,y+17,'#607876','#243c48','#172b35'));
   for(let v=x+69;v<x+w-93;v+=11)line(p,[[v,y-40],[v-72+157*(v-x-69)/(w-162),y+17]],'#abb3a4',1,.43);
   box(p,x-19,y+17,w+32,12,'#172934');box(p,x-19,y+18,w+32,1.8,'#c3b89b');
  }
 });
 // Steam breaks over the eave from the brick stack at the station end.
 for(let i=0;i<12;i++){
  const t=(A*.34+i/12)%1;radiance(g,1849-249*t,382-102*t+15*t*sin(t*6+A),32+130*t,29+33*t,'#c2cebe',.112*sin(Math.PI*t));
 }
}
function riverCity(g:any,A:number,c:any){
 for(const x of [-1870,1670]){
  if(Math.abs(c.x-sceneById('modern').artX-x-1060)>1070+1080/c.S)continue;
  plate(g,'river'+x,x-10,386,2140,388,p=>{
   bank(p,x,745,2110,121,'#355456','#889782',x);
   for(let j=0;j<19;j++){
    const u=x+128+j*83,h=45+hash(j+x)*108,b=741-h;
    if(hash(u)<.16&&j%7!==4)continue;
    if(j%7===4){box(p,u,b-133,17,142,'#536461');for(let i=0;i<3;i++)box(p,u,b-131+i*29,17,12,'#af9e7b');}
    box(p,u,b,98,h,ramp(p,b,741,'#998f75','#526b67','#345657'));
    const pitch=hash(u*3)*39,peak=23+hash(u*4)*45;
    poly(p,[[u,b],[u+peak,b-pitch],[u+98,b]],'#48585a');line(p,[[u,b],[u+peak,b-pitch]],'#f4c28b',2.5);
    if(pitch<15){box(p,u-3,b-10,104,11,'#405458');box(p,u-3,b-10,104,2,'#d1ae75');}
    for(let k=0;k<5;k++)for(let y=b+13;y<721;y+=30)box(p,u+8+k*17,y,11,17,hash(y+k)>.72?'#ebc88b':'#3b5658');
   }
   for(let i=0;i<33;i++)tree(p,x+163+hash(i+x)*1690,742,37+hash(i+x)*75,'#304f4d','#879667',i);
  });
 }
 const x=975+(A-138)*89,y=787+sin(A*2)*2;
 water(g,x-97,y+8,125,30,A,'#ffe0a6');water(g,x+74,y+5,48,34,A,'#adc7ae');
 g.translate(x,y);g.rotate(.012*sin(A*2));
 poly(g,[[-144,-21],[101,-21],[147,-33],[118,-2],[-120,0]],'#29414a');
 line(g,[[-144,-21],[101,-21],[147,-33]],'#ffd292',3);
 for(let i=0;i<2;i++){
  const u=-113+i*66,b=-47-23*i,w=216-i*89;box(g,u,b,w,24,'#c7b899');box(g,u-7,b,w+14,4,'#4b5452');
  for(let j=4;j<w-11;j+=16)box(g,u+j,b+6,12,12,j%3?'#43575b':'#ffe3a0');
 }
 box(g,-88,-88,23,41,'#513f39');box(g,-88,-80,23,11,'#bf6845');
}
const start=ride(207.4);
function hometown(g:any,A:number,c:any){
 const center=(c.x-start)*.46;
 g.translate(c.x-center,0);
 for(const [i,[x,y,w,n]] of [[-3710,742,1550,4],[-2050,698,1140,2],[-359,744,1570,5],[1360,696,1180,3],[2380,752,2050,6],[4400,730,1230,3]].entries()){
  if(Math.abs(center-x-w/2)>1090/c.S+w*.5)continue;
  plate(g,'isle'+i,x,y-361,w,382,p=>{
   bank(p,x,y,w,145,'#173e46','#5a756c',i+37);
   for(let j=0;j<24;j++)tree(p,x+w*(.15+.7*hash(j+i)),y-26,38+hash(j+i*3)*121,'#17393e','#597773',i*8+j);
   for(let j=0;j<n;j++){
    const u=x+w*(.21+.57*j/n)+hash(j+i)*48,b=y-16-hash(i+j)*18;
    for(let k=0;k<((i===3||i===0)&&j===1?4:1);k++)roof(p,u,b-k*54,107+89*hash(i+j)-k*17,41+hash(j+i*3)*30);
   }
   bank(p,x+9,y+3,w-17,43,'#14323c','#385d59',11+i);
  });
  for(let j=0;j<n;j++)water(g,x+w*(.21+.57*j/n),y+5,39,68,A,'#e6c28a',.51);
 }
}
function paving(g:any,A:number,c:any,id:string){
 const d=1120/c.S;
 for(let i=Math.floor((c.x-d)/69);i*69<c.x+d;i++){
  const x=i*69+hash(i)*24,s=surfaceAt(x,A);
  if(s.kind==='bridge'||s.kind==='air'||x>start&&x<start+3820)continue;
  g.save();g.translate(x,s.y);g.rotate(Math.atan(s.slope));
  for(let j=0;j<5;j++){
   const u=hash(i*43+j)*54,v=6+hash(i+j)*25,w=3+hash(i*7+j)*(id==='yuan'?8:29);
   oval(g,u,v,w,1,'#0a243134');oval(g,u+3,v+1,w*.74,.74,'#e9dca34a');
  }
  if(id==='qing'||id==='ming')line(g,[[4,5],[5,13],[13,26]],'#2a454956',1.6);
  g.restore();
 }
 if(id==='rep')for(const u of [979,1487,1556,1811,2057,2206,2360])water(g,sceneById(id).artX+u,849,61,160,A,'#ffce82',.41);
}
const scenes={yuan:steppe,ming:harbor,qing:garden,rep:station,modern:riverCity,epi:hometown};
export function drawHorizons(g:any,A:number,cam:any,assets:any,layer:'distance'|'light'|'edge'){
 if(layer==='edge')return;
 for(const id of Object.keys(scenes) as (keyof typeof scenes)[]){
  const base=cam.filmWeights?.[id]||0;
  const weight=id==='epi'&&A>207?1-smooth(205,208.5,207)*(1-smooth(207,209.5,A)):base;if(weight<.001)continue;
  g.save();try{
   g.globalAlpha*=weight;g.translate(960,540);g.rotate(cam.tilt);g.scale(cam.S,cam.S);g.translate(-cam.x,-cam.y);
   if(layer==='light')paving(g,A,cam,id);
   else{
    if(id!=='epi'){const s=sceneById(id);g.translate(s.artX,s.artY);}
    g.globalAlpha*=id==='epi'?.67:.89;
    scenes[id](g,A,cam);
   }
  }finally{g.restore();}
 }
}
