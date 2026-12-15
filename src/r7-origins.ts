import {cachedPaint, noise, radiance, ramp} from './film-paint';
import {sceneById, worldPoint} from './world';

const eras=['pro','dawn','bronze','phil','qin','han','wei'] as const;
type Era=typeof eras[number];
const {sin,cos,abs}=Math;
function ink(c:any,f:any,...p:number[]){
 c.fillStyle=f;c.beginPath();c.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.closePath();c.fill();
}
function line(c:any,f:any,w:number,...p:number[]){
 c.strokeStyle=f;c.lineWidth=w;c.beginPath();c.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.stroke();
}
function brush(c:any,f:any,x:number,y:number,u:number,v:number,X:number,Y:number,d:number){
 c.fillStyle=f;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(u,v-d,X,Y);c.quadraticCurveTo(u,v+d,x,y);c.fill();
}
function silk(c:any,x:number,w:number,...colors:string[]){
 const grad=c.createLinearGradient(x,0,x+w,0);colors.forEach((s,j)=>grad.addColorStop(j/(colors.length-1),s));return grad;
}
function box(c:any,f:any,x:number,y:number,w:number,h:number){c.fillStyle=f;c.fillRect(x,y,w,h);}
function stamp(g:any,key:string,x:number,y:number,w:number,h:number,paint:(c:any)=>void,s=1){
 const page=cachedPaint(g,'origins:'+key,Math.ceil(w*s),Math.ceil(h*s),c=>{c.scale(s,s);c.translate(-x,-y);paint(c)});
 g.drawImage(page,x,y,w,h);
}
function wood(c:any,x:number,y:number,h:number,green:string,lit:string){
 const a=x+sin(x)*h*.16;line(c,green,1+h*.022,x,y,a,y-h*.72,a-4,y-h);
 for(let j=0;j<9;j++){
  const b=a+sin(x*j)*h*.23,z=y-h*(.53+.05*j),w=(.16+.12*noise(j,x))*h;
  line(c,green,1,a,z+8,b,z);
  for(let k=-4;k<=4;k++){
   const u=b+k*w*.21,v=z+abs(k)*.85+sin(x+j*k)*2;
   brush(c,green,u-w*.4,v+2,u,v-h*.083,u+w*.45,v,h*.084);
   line(c,lit,1,u-w*.22,v-2,u,v-h*.06,u+w*.09,v-3);
  }
 }
}
// Receding earthwork. Sample the same contour for the platform, stairs and towers.
function rampart(c:any,night:boolean){
 const base=night?'#204447':'#625f53',face=night?'#456664':'#a28a65',gold=night?'#c6985a':'#e5c58a';
 const y=(x:number)=>night?617+27*cos(x*.005):537+57*sin(x*.006)+17*sin(x*.019)-38*cos(x*.002);
 const crest:number[]=[];
 for(let i=-400;i<=2320;i+=8)crest.push(i,y(i));
 ink(c,ramp(c,470,760,base,base+'ad',base+'00'),...crest,2320,771,-400,771);
 line(c,face,16,...crest);line(c,gold,1.7,...crest);
 for(let x=-390;x<2310;x+=13){const z=y(x);box(c,face,x,z-15,8,10);box(c,gold,x,z-15,8,1.4);}
 for(const x of (night?[-42,242,487,1320,1880,2110]:[55,463,845,1340,1670,2010])){
  const z=y(x),w=night?80:36+14*sin(x),h=w*(night?.86:1.35);
  ink(c,base,x-w*.94,z+26,x-w*.71,z-h,x+w*.7,z-h,x+w,z+26);
  ink(c,face,x-w*.94,z+26,x-w*.71,z-h,x+w*.24,z-h,x+w*.4,z+26);
  box(c,base,x-w*.68,z-h-23,w*1.37,23);
  for(let j=-2;j<3;j++)box(c,night?gold:face,x+j*w*.26-2,z-h-18,4,13);
  ink(c,base,x-w*1.2,z-h-20,x-w*.48,z-h-39,x+w*.48,z-h-39,x+w*1.2,z-h-20);
  line(c,gold,1,x-w*1.2,z-h-20,x-w*.48,z-h-39,x+w*.48,z-h-39);
  if(night)radiance(c,x,z-h-10,106,59,'#eda955',.48);
 }
}
function country(c:any,id:Era){
 if(id==='qin'||id==='bronze'){rampart(c,id==='bronze');return;}
 if(id==='han'){
  for(const [x,y,w] of [[-100,533,870],[1410,460,900],[596,563,720],[1910,584,910],[133,644,830]]){
   c.save();c.translate(x,y);c.scale(w/680,1);
   c.beginPath();c.moveTo(-680,196);c.bezierCurveTo(-365,183,-131,-9,0,0);c.bezierCurveTo(210,27,320,154,680,165);c.lineTo(680,340);c.lineTo(-680,340);c.fillStyle=ramp(c,0,229,'#f4d890','#c09059','#bb885200');c.fill();
   c.beginPath();c.moveTo(-215,241);c.bezierCurveTo(-98,108,-39,29,0,0);c.bezierCurveTo(210,27,320,154,680,165);c.lineTo(680,245);c.fillStyle=ramp(c,0,195,'#926449','#ab744d00');c.fill();
   for(let j=1;j<24;j++)brush(c,'#ffe5a037',-430,j*4+163,-215,j*7+32,-26,j*5+17,1.8);
   c.restore();
  }return;
 }
 if(id==='dawn'){
  for(let k=0;k<3;k++){
   const y=588+k*46;
   brush(c,k===0?'#a77952':'#835d48',-530,y+28,510,y-122+k*28,1840,y+19,69);
   brush(c,'#efc888',-530,y+27,510,y-190+k*28,1840,y+18,4);
   for(let i=0;i<8;i++){
    if((i+3*k)%4===1)continue;
    const x=60+i*114+107*k+40*sin(62*i+k),u=(x+530)/2370;
    const z=y+(28-9*u)*(1-u)+19*u*u+2*u*(1-u)*(-158+28*k)+7*sin(i+k),h=19+noise(i,23+k)*39;
    brush(c,'#67413496',x-h*.6,z,x+9,z+1,x+h*1.4,z+2,5);
    box(c,'#b58c5a',x-h*.5,z-h*.52,h,h*.55);box(c,'#503e30',x-9,z-h*.34,13,h*.36);
    ink(c,'#76563b',x-h*.74,z-h*.46,x-6,z-h*1.17,x+h*.74,z-h*.46);
    for(let j=-8;j<8;j++)line(c,j<1?'#fac27997':'#d2a56843',1.4,x-6,z-h*1.17,x+j*h*.09,z-h*.45+sin(j)*3);
    line(c,'#eed18e',1,x-12,z-h*1.25,x+5,z-h*.99);
   }
  }return;
 }
 if(id==='wei'){
  for(const [x,y,w] of [[-170,371,126],[1700,327,204],[412,349,133],[78,473,161],[2040,470,270]]){
   c.save();c.translate(x,y);const a=ramp(c,0,394,'#527967','#406758a6','#7d968600');
   ink(c,a,-w*1.7,390,-w,236,-w*.78,177,-w*.82,104,-w*.56,83,-29,0,14,6,37,29,w*.44,37,w*.53,96,w*.71,112,w,273,w*1.62,403);
   for(let i=0;i<56;i++){
    const u=(noise(i,6)*2-1)*w,v=abs(u)*1.5+noise(i,44)*110;
    ink(c,i%3?'#e9db9e20':'#244d4833',u,v,u-17,v+83,u+sin(i)*44,v+195,u-6,v+100,u+8,v+47);
   }
   wood(c,1,8,54,'#395d56','#b2bd8d');wood(c,-w*.7,103,39,'#395d56','#b2bd8d');c.restore();
  }return;
 }
 for(const [x,y,w] of [[-122,692,503],[329,641,341],[1490,667,440],[2050,607,520],[795,716,488]]){
  if(id==='pro'&&x<400)continue;
  const hue=id==='pro'?'#204746':'#435f4b';
  brush(c,hue,x-w,y,x,y-33,x+w,y+3,44);
  for(let j=-10;j<=10;j++){
   const u=x+j*w*.079,z=y-24+j*j*.21;
   wood(c,u,z,12+noise(j,x)*80,hue,'#aabd8e66');
  }
  brush(c,'#d9c99588',x-w,y,x,y+1,x+w,y+3,2);
 }
 if(id==='phil')for(const x of [-85,171,520,1600,1860,2070])bamboo(c,x,701,1.26);
}
function bamboo(c:any,x:number,y:number,s:number){
 c.save();c.translate(x,y);c.scale(s,s);
 for(let i=-2;i<=2;i++){
  const dx=sin(x+i)*13,h=193+52*cos(x*i+1);
  for(let j=0;j<6;j++){
   const u=i*17+dx*j,v=-h*j/6;
   line(c,'#395c44',5,u,v,u+dx,v-h/6);line(c,'#c8ce8d',1,u-3,v,u+dx-3,v-h/6);
   line(c,'#2e4737',2,u-4,v,u+4,v);
   if(j<2)continue;
   const d=(i+j)%2?1:-1;
   line(c,'#34513f',1,u,v,u+43*d,v-30,u+105*d,v-38);
   for(let k=0;k<9;k++){
    const a=u+(35+k*8)*d,b=v-29-k*1.2;
    brush(c,k%3?'#325643':'#84955d',a,b,a+15*d,b+7,a+d*(20+sin(k)*17),b+40*cos(k+j),7);
   }
  }
 }c.restore();
}
function distance(g:any,id:Era,t:number,pan:number){
 g.translate(pan,0);g.globalAlpha*=id==='pro'?.45:id==='phil'?.36:.62;
 stamp(g,'valley:'+id,-360,250,2640,560,c=>country(c,id),.75);
 if(id==='han'){
  for(const [x,y] of [[-100,533],[1410,460],[596,563],[1910,584]]){
   const d=sin(t*1.7+x);brush(g,ramp(g,y-37,y+20,'#ffe49900','#ffe7a8ae','#ffdc8300'),x-67,y+9,x+121,y-43+d*13,x+352+37*d,y-12,35);
  }
 }
 if(id==='pro'){
  // A single lug sail crossing behind the islands.
  g.translate(1690-20*t,711+sin(2*t)*2);g.rotate(.016*sin(t*1.8));
  ink(g,'#253c38',-97,-13,70,-8,101,-16,74,2,-78,4);line(g,'#392f29',3,-9,-9,-17,-181);
  ink(g,silk(g,-52,101,'#774f36','#deb277','#ac8056'),-56,-34,-42,-145,-13,-167,39,-119,55,-47);
  for(let j=0;j<8;j++)line(g,'#785638',1.5,-55+j*2,-35-j*15,19,-41-j*13,54-2*j,-48-j*10);
  line(g,'#253c38',1,-78,-12,-17,-179,86,-11);
 }
}

// All remaining details are in the original 1920-wide paintings' coordinates.
function kiln(g:any,t:number,x:number,y:number,s:number){
 g.save();g.translate(x,y);g.scale(s,s);
 const f=noise(t*7,x);radiance(g,0,-52,157,130,'#ff8b37',.23+.35*f);radiance(g,0,-6,171,17,'#ffb148',.3+.28*f);
 for(let j=-2;j<=2;j++){
  const u=j*20,h=33+64*noise(t*4,31+j),d=13*sin(j+4*t);
  brush(g,ramp(g,-h,0,'#ffb54a55','#ffdc7b','#fff0ae55'),u,-7,u+d,-h*.4,u+d*.6,-h,13);
 }
 // Soot clings to the flue. The upper plume shears downwind.
 const v=27*sin(1.3*t+x),w=40*noise(.63*t,x);
 for(let j=0;j<3;j++){
  g.fillStyle=ramp(g,-355,-625,'#5440352e','#e4c79d19','#f5dfc100');
  g.beginPath();g.moveTo(-38+j*9,-353);g.bezierCurveTo(-69+v-j*8,-448,34+j*13,-460,-143-w,-625);g.lineTo(-22+w,-625);g.bezierCurveTo(70+v+j*18,-457,-44+w+11*j,-422,13,-353);g.fill();
 }g.restore();
}
function bronze(g:any,t:number){
 stamp(g,'casting',1084,425,665,419,c=>{
  // Hammered inlay and patina on the wooden crossbeam, ribs and ding.
  for(let i=0;i<31;i++){
   const x=1095+21*i,y=433+.00017*(x-1450)**2;
   line(c,'#e4c37f9e',1,x,y+14,x,y,x+15,y,x+15,y+10,x+6,y+10,x+6,y+5,x+11,y+5);
  }
  for(let i=0;i<7;i++){
   const x=1178+i*91,y=730-abs(i-3)*12,h=150-abs(i-3)*19;
   brush(c,'#95c4a252',x-18,y-h*.85,x-16,y-h*.52,x-30,y-7,14);
   brush(c,'#092c2de6',x+17,y-h*.75,x+12,y-h*.32,x+27,y-11,9);
   brush(c,'#ffde918f',x-31,y-9,x,y+4,x+31,y-9,2.5);
  }
  for(let j=0;j<20;j++){
   const x=1556+j*9,y=752-.0012*(x-1645)**2;
   ink(c,'#e7bc6a83',x,y,x+6,y+1,x+3,y+10);
   brush(c,'#6ed0aa47',x,y+12,x-5,y+34,x+sin(j)*6,y+62+8*cos(j),5);
  }
 });
 const sweep=1440+340*sin(t*1.65);
 for(let i=0;i<7;i++){
  const x=1178+i*91,y=730-abs(i-3)*12,h=150-abs(i-3)*19,a=Math.exp(-(((sweep-x)/96)**2));
  if(a<.015)continue;
  g.save();g.globalAlpha*=a;const u=x+14*sin(t*6+i);
  brush(g,'#ffe6a5ad',u,y-h*.88,u-6,y-h*.41,u-2,y-9,5);radiance(g,u,y-9,38,14,'#ffdb87',.6);g.restore();
 }
}
function panels(g:any,t:number){
 stamp(g,'lacquer',1203,641,542,188,c=>{
  for(let j=0;j<4;j++){
   c.save();c.translate(1204+139*j,645);
   box(c,silk(c,0,122,'#351f20ab','#f9b86527','#4c212133','#311c21b3'),0,0,122,174);
   for(let i=0;i<4;i++){
    c.save();c.translate(i%2?110:12,i>1?161:13);c.scale(i%2?-1:1,i>1?-1:1);
    line(c,'#deaf6c',1.4,0,27,5,27,5,6,20,6,20,12,12,12,12,0,30,0);c.restore();
   }
   c.beginPath();c.rect(14,15,94,145);c.clip();
   // Four connected gilt landscapes on the original bird screens.
   for(let k=0;k<3;k++){
    const edge:number[]=[];
    for(let i=0;i<120;i+=2){const x=j*139+i;edge.push(i,145+k*14-53*noise(x*.018,60+k)-8*noise(x*.12,30));}
    ink(c,k===2?'#422523a3':'#62342c6a',...edge,120,175,0,175);line(c,'#d9aa6e9c',.9,...edge);
   }
   if(j%2)wood(c,90,137,45+7*j,'#402724b0','#ecc181a6');
   else for(let k=0;k<6;k++)brush(c,'#ffe0a26e',4,29+k*3,23,22+2*k,49+3*k,24+4*k,1.5);
   c.restore();
  }
 });
 for(const x of [393,1831]){
  g.save();g.translate(x,807);g.transform(1,0,sin(t*1.75+x)*.045,1,0,0);g.globalAlpha*=.74;
  stamp(g,'bamboo',-230,-381,460,388,c=>bamboo(c,0,0,1.31));g.restore();
 }
}
function gate(g:any,t:number){
 stamp(g,'earth',375,605,753,229,c=>{
  for(let i=7;i<19;i++){
   const x=i*58,y=721-sin(i/33*Math.PI)*54;
   box(c,ramp(c,y-26,y+63,'#967958','#806c51','#80654a00'),x,y-26,40,94);
   ink(c,'#453f33a1',x+29,y-26,x+40,y-28,x+40,y+13,x+30,y+18);
   line(c,'#edc587ac',1.4,x,y+11,x,y-27,x+40,y-27);
   for(let j=0;j<34;j++){
    const u=x+noise(j,i)*55,v=y+noise(j,4*i)*125;
    line(c,j%2?'#452d2261':'#f9d99158',.85,u,v,u+13*noise(j,3),v+sin(j));
   }
  }
 });
 for(const [x,y] of [[1188,372],[1660,381]]){
  g.save();g.translate(x,y);g.beginPath();g.moveTo(1,1);g.lineTo(78,0);g.lineTo(64,78);g.lineTo(40,64);g.lineTo(1,76);g.clip();
  const d=12*sin(t*3+x);
  box(g,silk(g,-12+d,105,'#300f157f','#f4a24c74','#48101b91','#fae0a43a','#48141cad'),0,0,80,79);
  brush(g,'#f6c16f96',0,6,33,2+d,79,6,1.8);g.restore();
 }
}
function caravan(g:any,t:number){
 stamp(g,'packing',1110,354,673,550,c=>{
  for(const [x,h,w] of [[1211,440,193],[1691,489,204]]){
   const y=838-h*.82;
   box(c,'#49382291',x-w*.36,y-14,w*.72,52);
   for(let i=-2;i<=2;i++){
    const u=x+i*w*.143;box(c,'#a67d4d',u-4,y,9,35);box(c,'#68472f',u-12,y+7,25,5);
    line(c,'#f8d494',1.5,u-13,y+5,u+12,y+5);
   }
   ink(c,'#45342156',x-67,y+78,x+66,y+78,x+67,y+138,x-67,y+96);
   for(let i=0;i<80;i++){const v=y+86+noise(i,51)*241,u=x-61+noise(i,23)*110;line(c,'#f8ce884c',1,u,v,u+18,v-1);}
  }
  for(let i=0;i<5;i++){
   c.save();c.translate(1325+i*64,854+(i%2)*6);
   brush(c,'#69502b71',-16,26,21,29,76,25,6);
   const h=31+7*sin(i*4),d=10+i;
   brush(c,'#a67245',1,-6,18,-41,57,-17,18);brush(c,'#986841',49,-9,62,-17,66,-50,12);
   line(c,'#e2b877',1.6,56,-20,63,-48,72,-53,85,-49);
   box(c,'#523721',d-3,-h-1,27,h-6);box(c,['#a9482e','#27706a','#be7c42'][i%3],d,-h,22,h-9);
   line(c,'#ecc47d',1,d,-h+4,d+11,-h+11,d+22,-h+4);line(c,'#e8ae66',1.3,d,-12,d+22,-12);
   for(let k=0;k<4;k++)line(c,'#3e4330',1,d+k*6,-10,d+k*6,-4);
   if(i<4)brush(c,'#79502d',70,-45,99,-12,127,-45,1.5);
   c.restore();
  }
 });
 for(let i=0;i<5;i++){
  const x=1389+i*64,y=820+(i%2)*6,d=3*sin(t*4+i);
  line(g,'#614425',1,x,y,x+d,y+11);ink(g,'#f2bb63',x+d,y+7,x+d-3,y+13,x+d+4,y+13);
 }
}
function grotto(g:any,t:number){
 stamp(g,'basalt',1110,332,557,496,c=>{
  for(let i=0;i<310;i++){
   const x=1145+noise(i,525)*492,y=350+abs(x-1340)*.61+noise(i,11)*239;
   if(y>593&&x>1398||y>712||x<1180&&y<425)continue;
   const h=14+noise(i,122)*81,d=sin(i)*13;
   ink(c,i%3?'#143b3926':'#d3c37732',x,y,x+8,y+h*.31,x+d,y+h,x+2,y+h*.33);
   line(c,'#ebe5ac42',.85,x,y,x+5,y+h*.34,x+d,y+h);
  }
  c.save();c.translate(1531,789);
  for(const d of [-1,1]){
   c.save();c.scale(d,1);
   for(let i=0;i<5;i++)brush(c,i%2?'#f7ce83a1':'#533a2777',5,-87+i*5,19,-65+i*5,52,-49+i*2,3);
   brush(c,'#5b372caa',38,-85,32,-54,5,-42,9);
   line(c,'#5e413174',1,4,-104,11,-105,12,-103);
   for(let i=0;i<6;i++){
    const x=6+9*i;brush(c,'#eecd80ae',x,-20,x-9,-24,x-4,-31,5);
   }
   for(let j=0;j<9;j++)line(c,'#63482d77',1,94,-j*10,104,-j*10-4,116,-j*10-3);
   c.restore();
  }
  c.restore();
 });
 radiance(g,1508,708,99,123,'#ffce76',.17+.09*sin(t));
 g.save();g.lineCap='round';g.setLineDash([23,37,4,53]);g.lineDashOffset=-t*158;
 g.strokeStyle='#fbfff1d3';g.lineWidth=3;g.beginPath();g.moveTo(1285,493);g.quadraticCurveTo(1299,582,1268,654);g.quadraticCurveTo(1251,698,1270,733);g.quadraticCurveTo(1286,779,1246,854);g.stroke();g.restore();
 radiance(g,1246,851,85,24+4*sin(t*7),'#d0f1da',.59);
}
export function drawOrigins(g:any,A:number,cam:any,assets:any,layer:'distance'|'light'|'edge'){
 // Leave the foreground entirely to the rider, existing events and titles.
 if(layer==='edge')return;
 const t=A+3;
 for(const id of eras){
  const alpha=cam.filmWeights?.[id];if(!(alpha>=.001))continue;
  const scene=sceneById(id),pan=330*Math.tanh((scene.artX+1160-cam.x)/1370);
  g.save();try{
   g.globalAlpha*=Math.min(alpha,1);g.beginPath();g.rect(0,94,1920,892);g.clip();
   if(layer==='distance'){distance(g,id,t,pan);continue;}
   if(id==='pro'){
    const x=1690+pan-20*t;
    for(let i=0;i<16;i++){
     const y=774+i*4+2*sin(2*t+i),a=x+77*cos(i*37+t*.32);
     brush(g,'#f1dc9d55',a-60,y,a,y+sin(i+t)*4,a+61,y,1.55);
    }
    continue;
   }
   const [x,y]=worldPoint(cam,scene.artX,scene.artY);g.translate(x,y);g.rotate(cam.tilt||0);g.scale(cam.S,cam.S);
   switch(id){
    case 'dawn':kiln(g,t,1462,840,1);kiln(g,t,1807,847,.7);break;
    case 'bronze':bronze(g,t);break;
    case 'phil':panels(g,t);break;
    case 'qin':gate(g,t);break;
    case 'han':caravan(g,t);break;
    case 'wei':grotto(g,t);break;
   }
  }finally{g.restore();}
 }
}
