import {sceneById,surfaceAt} from './world';
import {smooth,hash,rgba,oval,line,poly,type Point} from './fx-kit';
import {cachedPaint,radiance,ramp,noise,blend} from './film-paint';
import {inkRange,inkPine,silkClouds} from './film-ink';
import {lampWater,oarWake} from './r7-festival';
import {actorState} from './living-scenes';
const chapter=sceneById('song');
const waterline=658;
// The same crop anchor that belongs to the hand-off actor is the hook of
// this boat. No second lamp sprite is present on the hull or in its reflection.
function sampan(g:any){
 return cachedPaint(g,'song:reed-boat',456,236,b=>{
  b.translate(215,181);
  b.lineJoin='round';b.lineCap='round';
  // Curved reed hood and its dark open end.
  const hood=ramp(b,-105,-14,'#122e34','#3f5651','#203d42','#0c252e');
  b.beginPath();b.moveTo(-129,-23);b.bezierCurveTo(-128,-77,-117,-99,-84,-103);b.quadraticCurveTo(-39,-108,45,-97);b.quadraticCurveTo(87,-89,96,-16);b.closePath();b.fillStyle=hood;b.fill();
  b.save();b.clip();for(let j=0;j<62;j++){
   const x=-151+j*3.9;b.beginPath();b.moveTo(x,-19);b.quadraticCurveTo(x-9,-72,x+15,-109);b.strokeStyle=rgba('#bfbd96',j%8===0?.53:.17);b.lineWidth=j%8===0?2:.6;b.stroke();
  }for(let j=0;j<10;j++){const y=-98+j*7;line(b,[[-132,y],[-33,y-3],[81,y+3]],'#ced6b1',.55,.24);}b.restore();
  b.beginPath();b.moveTo(-134,-20);b.bezierCurveTo(-135,-125,-67,-137,-63,-19);b.closePath();b.fillStyle='#0c242c';b.fill();b.lineWidth=3;b.strokeStyle='#a48c60';b.stroke();
  b.fillStyle=ramp(b,-73,-24,'#533f2c','#c78c49','#543b31');b.fillRect(-119,-71,42,45);
  for(let i=0;i<6;i++){b.fillStyle='#2b3631';b.fillRect(-118+i*8,-71,2.6,46);}
  line(b,[[-116,-52],[-78,-52]],'#382d2b',3);radiance(b,-102,-43,62,48,'#f5c678',.24);
  // Lacquered gunwale, three planks and a painted bow.
  b.beginPath();b.moveTo(-207,-50);b.bezierCurveTo(-131,-16,99,-21,219,-56);b.quadraticCurveTo(202,-15,161,-4);b.quadraticCurveTo(55,9,-154,-1);b.quadraticCurveTo(-188,-6,-207,-50);b.closePath();b.fillStyle=ramp(b,-56,2,'#c99a58','#72533c','#163137','#0c2229');b.fill();
  b.strokeStyle='#182b2e';b.lineWidth=2;b.stroke();
  for(let i=0;i<3;i++){b.beginPath();b.moveTo(-204+i*12,-48+i*11);b.bezierCurveTo(-120,-16+i*8,106,-22+i*8,216-i*12,-54+i*12);b.strokeStyle=i===0?'#e4c188':i===1?'#ba7543':'#476160';b.lineWidth=i===0?3:1.3;b.stroke();}
  for(let i=0;i<5;i++)line(b,[[-42+i*20,-23],[-42+i*20,-39]],'#a48e69',2);
  line(b,[[-49,-40],[46,-39]],'#1c3939',4);line(b,[[-49,-41],[46,-40]],'#dbc48a',1);
  // Lantern upright, arm and hook: local hook (161,-139), world y=662.
  line(b,[[121,-36],[121,-139],[166,-139]],'#263c39',4.3);line(b,[[123,-40],[123,-137],[165,-137]],'#ba9b69',1.2);line(b,[[121,-110],[143,-138]],'#44544a',3);
  line(b,[[161,-139],[161,-128]],'#a87844',1.6);oval(b,161,-127,2.3,2.6,'#b28852');
  // A boatman seated against the stern. Motion of the oar is drawn separately.
  poly(b,[[-185,-42],[-175,-74],[-161,-82],[-150,-79],[-138,-41]],ramp(b,-80,-40,'#9f7951','#5d4536','#273635'));
  oval(b,-162,-86,7.1,9,'#927458');poly(b,[[-185,-86],[-164,-100],[-140,-89],[-166,-87]],'#725a3b','#b79860',1);
  line(b,[[-170,-73],[-180,-59],[-167,-51]],'#bf9e68',5);line(b,[[-152,-75],[-153,-63],[-166,-52]],'#866142',5);
 });
}
function riverBoat(g:any,A:number,cam:any,assets:any){
 const a=assets.scenes.song.actors.find((t:any)=>t.meta.handoff);if(!a)return;
 const socket=chapter.artX+a.anchor[0],leave=smooth(96.46,98.15,A),enter=smooth(91.2,95.12,A),u=A-96.46;
 // She rocks against her mooring, then drifts downstream after the transfer.
 const x=socket-161+leave*(u*22),y=a.anchor[1]+109.4+leave*Math.sin(2.3*u)*2;
 if(Math.abs(x-cam.x)>1100/cam.S+350)return;
 g.save();g.translate(960,540);g.rotate(cam.tilt);g.scale(cam.S,cam.S);g.translate(x-cam.x,y-cam.y);
 const sprite=sampan(g),move=leave*Math.sin(u*1.7)*.011;
 for(let j=0;j<24;j++){
  const v=j/24,dx=(2+v*13)*Math.sin(j*2.77+A*2.24),h=2.6+v*6;
  g.save();g.globalAlpha*=(1-v)**2*.43;g.drawImage(sprite,0,170-j*6,456,6,dx-215,4+j*3.52,456,h);g.restore();
 }
 radiance(g,0,3,245,12,'#052631',.63);
 oarWake(g,A);
 const light=actorState(a,'song',A,cam.filmPose,assets);
 const lightX=chapter.artX+light.x-x;
 const intensity=enter*(1-smooth(99.08,101.65,A))*(.88+.12*Math.sin(A*5.18));
 lampWater(g,lightX,7,A,intensity);
 const oar=-.26+.5*Math.sin(A*1.9+.5);g.save();g.rotate(move);g.drawImage(sprite,-215,-181);
 g.save();g.translate(-166,-52);g.rotate(oar);line(g,[[-9,-12],[56,69]],'#534c38',3.2);poly(g,[[36,42],[44,43],[67,68],[56,75]],'#38483f');g.restore();g.restore();
 radiance(g,161,-109,99,94,'#ffad49',.40*(1-smooth(96.46,96.99,A))*enter);
 for(let j=0;j<17;j++){const t=j/17,z=hash(49+j),sx=-223+z*445+8*Math.sin(j+A*1.64),sy=2+t*t*54;line(g,[[sx-19,sy],[sx+25*z,sy-.44]],j%3?'#d2ead4':'#244343',1.1,.59*(1-t));}
 g.restore();
}
function riverTown(g:any,k:number){
 return cachedPaint(g,'song:shore'+k,820,380,b=>{
  const r=(i:number)=>hash(k*3027+i);b.translate(0,362);
  const bank=ramp(b,-25,13,'#768a70','#395953','#83aca3');
  b.fillStyle=bank;b.fillRect(0,-12,820,25);
  for(let i=0;i<78;i++){const x=i*10.75;inkPine(b,x,-4,.8+2.7*noise(x/119,k+61)*r(i),i,'#41695d');}
  function hall(x:number,w:number,h:number,i:number){
   const y=-h,d=w*.17,c=r(i+63)>.74?'#c99a69':'#e1dabc';
   b.fillStyle=ramp(b,y,-7,'#626e5c',c,'#b5b393');b.fillRect(x,y,w,h-7);
   poly(b,[[x+w,y],[x+w+d,y+12],[x+w+d,-7],[x+w,-7]],'#86937d');
   const nf=h>73?2:1;
   for(let l=0;l<nf;l++){
    const top=y+9+l*h/nf;const n=Math.max(3,Math.ceil(w/16));
    for(let j=0;j<n;j++){const xx=x+4+j*(w-6)/n,ww=(w-11)/n-2;
     b.fillStyle=r(j*37+i*53+l)>.83?'#b08251':'#24413e';b.fillRect(xx,top,ww,h/nf*.45);b.fillStyle='#788977';b.fillRect(xx+ww*.49,top,1,h/nf*.45);b.fillRect(xx,top+h/nf*.27,ww,.8);
    }
    b.fillStyle='#414e42';b.fillRect(x-2,top+h/nf*.49,w+5,2.3);
   }
   for(let j=0;j<4;j++){b.fillStyle='#56473b';b.fillRect(x+w*j/3-1,y,2,h-5);}
   // Curved eave silhouette with a sheltered shadow and a second, receding roof plane.
   const e=h*.24+4;b.beginPath();b.moveTo(x-15,y-2);b.quadraticCurveTo(x+6,y+1,x+17,y-e);b.lineTo(x+w-10,y-e);b.quadraticCurveTo(x+w-1,y-7,x+w+d+15,y+4);b.quadraticCurveTo(x+w*.32,y+11,x-15,y-2);b.fillStyle=ramp(b,y-e,y+7,'#536659','#173638','#233231');b.fill();
   b.strokeStyle='#253532';b.lineWidth=1.8;b.stroke();
   for(let j=0;j<19;j++){const t=j/18;b.strokeStyle='#91a38c82';b.lineWidth=.62;b.beginPath();b.moveTo(x+17+(w-27)*t,y-e+2);b.quadraticCurveTo(x+12+(w-13)*t,y-5,x-8+(w+14)*t,y+1+4*Math.sin(t*3.14));b.stroke();}
   line(b,[[x+11,y-e-1],[x+w-6,y-e-1]],'#334b41',2.4);
  }
  if(k===0||k===3){b.save();b.translate(k===0?668:696,-14);for(let j=0;j<6;j++){const w=86-j*9;hall(-w*.5,w,38,20+j);b.translate(0,-40);}line(b,[[0,0],[0,-28]],'#293f3c',2);oval(b,0,-20,3,5,'#776242');b.restore();}
  for(let j=0;j<8;j++){
   const x=11+92*j+r(j+58)*33;if(j===3||r(60+j)<.22)continue;
   hall(x,69+43*r(45+j),46+62*r(83+j),j);
  }
  for(let cluster=0;cluster<6;cluster++){
   const x=r(72+cluster)*765+20,h=36+44*r(200+cluster);line(b,[[x,-5],[x+4,-h]],'#183533',3);
   for(let j=0;j<125;j++){const t=r(cluster*83+j+994)*6.283,a=r(j*3+cluster*72+845)**.5;
    const xx=x+Math.cos(t)*a*43,yy=-h+Math.sin(t)*a*28;
    oval(b,xx,yy,3+r(j+65)*7,2+r(j+125)*5,blend('#163e3b','#a2a971',r(j+277)*.54+.23*Math.cos(t)));}
  }
  b.fillStyle='#2a4139';b.fillRect(0,-8,820,4);b.fillStyle='#c6b997';b.fillRect(0,-6,820,.9);
 });
}
function bankAndWater(g:any,A:number,cam:any){
 const d=cam.x-chapter.x,sky=waterline-(cam.y-494)*.31,bloom=smooth(92.92,94.9,A)*(1-smooth(98,104,A));
 g.fillStyle=ramp(g,24,sky+115,'#c2cfc4','#ede5c9','#f3e5c7e0','#c8d9bec2','#88a89e99');g.fillRect(0,0,1920,sky+115);
 radiance(g,1380-d*.083,396,738,381,'#fff4ca',.48+.25*bloom);
 inkRange(g,d*.103+1238,sky-46,433,580,.54,11);
 inkRange(g,d*.185-40,sky+89,542,727,.83,17);
 const mist=silkClouds(g);g.save();g.globalAlpha*=.86;g.drawImage(mist,-66-d*.06,sky-359,2460,373);g.restore();
 const cx=1310-d*.047,cy=sky-226;
 radiance(g,cx,cy,202,139,'#fff8cf',.63);oval(g,cx,cy,42,42,ramp(g,cy-42,cy+42,'#fff8dc','#f5c48dd9','#ed9d7255'));
 g.fillStyle=ramp(g,sky-30,sky+354,'#acc3b5','#61978b','#356e67','#143f46');g.fillRect(0,sky-30,1920,560);
 const u=d*.455+89,cell=820;
 for(let k=Math.floor(u/cell);k<=Math.floor((u+1920)/cell);k++){
  const x=k*cell-u,bank=riverTown(g,k);g.save();g.globalAlpha*=.77;g.drawImage(bank,x,sky-362);g.restore();
  for(let j=0;j<30;j++){const v=j/30,off=(.9+v*10)*Math.sin(j*2.2-A*1.82);
   g.save();g.globalAlpha*=.42*(1-v)**1.7;g.drawImage(bank,0,355-j*7,820,7,off+x,sky+j*5.71,821,6);g.restore();}
 }
 radiance(g,cx,sky+28,277,157,'#fff8c1',.26+.27*bloom);
 const move=d*.71;for(let k=Math.floor(move/160)-1;k<=Math.ceil((1920+move)/160)+1;k++)for(let j=0;j<31;j++){
  const n=k*71+j,z=hash(n+422),x=k*160+hash(n+1)*157-move+(3+8*z)*Math.sin(A*1.45+n),y=sky+9+z*z*344,hot=Math.exp(-Math.pow((x-cx)/(82+z*101),2));
  g.fillStyle=rgba(hot>.36?'#fff5c1':j%3?'#c4e4cb':'#123e41',(.08+.28*hash(n+72)+.59*hot)*(.68+.28*Math.sin(A*2+n*3)));
  g.fillRect(x,y,1+hash(n+98)*(16+z*51),.55+1.5*z);
 }
}
function branch(g:any,x:number,y:number,s:number,A:number){
 g.save();g.translate(x,y);g.scale(s,s);
 g.beginPath();g.moveTo(-187,-83);g.bezierCurveTo(-117,-35,-112,20,-26,27);g.quadraticCurveTo(59,21,113,49);g.quadraticCurveTo(57,30,-30,36);g.bezierCurveTo(-110,39,-135,17,-187,-21);g.closePath();g.fillStyle='#193732';g.fill();
 for(let j=0;j<21;j++){
  const x0=-105+10*j,y0=30+j*.3-23*Math.exp(-j*.52),h=65+hash(41+j)*167,lean=(j-9)*4+Math.sin(A*.85+j*.46)*14;
  const point=(v:number):Point=>[x0+lean*v*(2-v)+Math.sin(v*5+j*.1)*6,y0+h*v];
  line(g,Array.from({length:13},(_,k)=>point(k/12)),'#273e30',1.5,.82);
  for(let k=0;k<15;k++){const t=(k+.5)/16,[x,y]=point(t),side=k%2?1:-1,len=9+hash(k*41+j)*23;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+14*side,y+4,x+side*9,y+len);g.quadraticCurveTo(x+side*6,y+10,x,y);g.fillStyle=k%3===0?'#456645':'#254e40';g.fill();}
 }g.restore();
}
function bankPath(g:any,cam:any,A:number){
 const left=cam.x-1450,right=cam.x+1450;
 g.save();g.translate(960,540);g.rotate(cam.tilt);g.scale(cam.S,cam.S);g.translate(-cam.x,-cam.y);
 // Join the timber quay to both feet of the stone bridge in world space.
 const lane=(lo:number,hi:number)=>{
  const a=Math.max(left,lo),b=Math.min(right,hi);if(b<=a)return;
  const track:Point[]=[[a,surfaceAt(a,A).y]];for(let x=6*Math.floor(a/6)+6;x<b;x+=6)track.push([x,surfaceAt(x,A).y]);track.push([b,surfaceAt(b,A).y]);
  for(let x=Math.ceil(a/198)*198;x<b;x+=198){
   const y=surfaceAt(x,A).y;
   g.fillStyle='#173d3b';g.fillRect(x-8,y+18,16,138);g.fillStyle='#678376';g.fillRect(x-7,y+20,3,140);
   for(const dir of [-1,1])line(g,[[x,y+62],[x+dir*34,y+18]],'#37514a',5);
  }
  for(const [dy,weight,c]of [[13,24,'#193534'],[8,13,'#5e5d46'],[2,5,'#9e8358'],[0,1.4,'#ead8aa'],[16,2,'#a0966e']] as [number,number,string][])line(g,track.map(([x,y])=>[x,y+dy] as Point),c,weight);
  for(let x=Math.ceil(a/62)*62;x<b;x+=62){const y=surfaceAt(x,A).y;g.fillStyle='#393828';g.fillRect(x,y+1,1.4,12);oval(g,x+5,y+10,1.4,1.4,'#b8976b');}
 };
 const pier=(x0:number,x1:number,exit:boolean)=>{
  if(x0>right||x1<left)return;
  const crown:Point[]=[];
  for(let x=x0;x<x1;x+=3)crown.push([x,surfaceAt(x,A).y]);
  crown.push([x1,surfaceAt(x1,A).y]);
  const end=crown.at(-1)![1],bottom=Math.max(946,end+70);
  g.save();g.beginPath();for(const [j,[x,y]] of crown.entries())j?g.lineTo(x,y):g.moveTo(x,y);
  g.lineTo(x1,bottom);g.lineTo(x0,bottom);g.closePath();g.clip();
  g.fillStyle=ramp(g,crown[0][1],bottom,'#b7aa85','#837b60','#495b4b','#254943','#28595300');g.fillRect(x0,650,x1-x0,410);
  for(let row=0;row<9;row++){
   const y=778+row*21;g.fillStyle='#182f3260';g.fillRect(x0,y,x1-x0,1.55);g.fillStyle='#ffe9ac69';g.fillRect(x0,y+1.5,x1-x0,.9);
   for(let x=x0+26*(row%2);x<x1;x+=51){g.fillStyle='#2d383269';g.fillRect(x,y,1.4,21);g.fillStyle=rgba('#f0dbb2',.026+.07*hash(x+row));g.fillRect(x+2,y+3,46,16);}
  }g.restore();
  for(const [dy,c,w] of [[6,'#555343',11],[3,'#bfa77e',6],[0,'#f0deb4',1.4],[14,'#d6bc88',1.4]] as [number,string,number][])line(g,crown.map(([x,y])=>[x,y+dy] as Point),c,w);
  const px=exit?x1-12:x0+12,py=surfaceAt(px,A).y;
  g.fillStyle='#425047';g.fillRect(px-6,py-24,12,26);g.fillStyle='#cab893';g.fillRect(px-5,py-24,6,26);g.fillRect(px-8,py-26,16,4);oval(g,px,py-28,4,4,'#dac398');
 };
 lane(left,chapter.artX+1009);lane(chapter.artX+1796,right);
 pier(chapter.artX+177,chapter.artX+330,false);pier(chapter.artX+1770,chapter.artX+1931,true);
 g.restore();
}
export function drawSong(g:any,A:number,cam:any,assets:any,layer:'distance'|'light'|'edge'){
 if(layer==='distance'){bankAndWater(g,A,cam);riverBoat(g,A,cam,assets);}
 if(layer==='light')bankPath(g,cam,A);
 if(layer==='edge'){
  const travel=cam.x-chapter.x;
  for(const x of [350,2415,4750]){const xx=960+(x-travel)*1.26;const edge=1-smooth(72,345,Math.min(xx,1920-xx));if(edge<.01||xx< -215||xx>2135)continue;
   g.save();g.globalAlpha*=edge*.86;branch(g,xx,72,.95,A);g.restore();}
 }
}
