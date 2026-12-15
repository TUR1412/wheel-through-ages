import {rgba,gradient,oval,line,poly,hash,type Point} from './fx-kit';
import {ramp,blend} from './film-paint';
const pal:Record<string,[string,string,string,string,string]>={
 pro:['#b99a6d','#48645c','#253b3b','#f0d9a9','#739689'],dawn:['#d7a167','#a15233','#523228','#ffe0a2','#875d38'],
 bronze:['#bda06d','#58785c','#283c37','#f2d28a','#789078'],phil:['#c7a777','#536a4d','#233c36','#e6ce93','#727750'],
 qin:['#d7b478','#67715c','#303932','#e7c989','#795b3a'],han:['#d0b481','#73917a','#344d3c','#f0d89c','#829775'],
 wei:['#c8bc93','#698477','#304442','#f0ead5','#82998b'],tang:['#ddb778','#964d36','#40272b','#ffe5ae','#cb8045'],
 song:['#c9b18b','#597166','#2b4140','#e8debd','#8da994'],yuan:['#c9a66f','#8c7647','#3d4333','#e8d09a','#a98b53'],
 ming:['#d7bf93','#4d7686','#243f52','#f1e6c5','#82aab5'],qing:['#d7b484','#57735d','#243c35','#eed7a3','#8dac89'],
 rep:['#c6b291','#536c6b','#273e48','#ede2c3','#92a5a0'],modern:['#cdb98c','#536f71','#243e48','#eee1bd','#98b2ab'],
 today:['#c6bc9d','#517d88','#213e55','#e8ecd8','#8bbec1'],epi:['#cabb98','#567064','#263d3d','#f1e5c5','#9caa87']
};

// People stand on the same foot line as their source. Height is measured in
// world units. Robe, sash, collar, fingers, hat, shoes share that coordinate frame.
export function r7Person(g:any,x:number,y:number,A:number,era:string,pose:string,phase:number,height:number,source=false){
 const [skin,coat,ink,leaf,edge]=pal[era]||pal.pro,work=pose==='work',rowing=pose==='row';
 const age=hash(phase*137+24),style=hash(phase*327+56),civil=['rep','modern','today'].includes(era),robe=!civil&&era!=='dawn'&&era!=='yuan';
 const stride=source?0:Math.sin(A*3.7+phase),step=pose==='walk'?stride*12:0;
 const col=blend(coat,age>.66?leaf:age>.36?edge:ink,.14+.33*style),silk=era==='tang'||era==='qing',hemy=robe?-10:-31;
 const facing=source&&age>.57?-1:1;
 g.save();g.translate(x,y);g.scale(height/100*facing,height/100);g.lineJoin='round';g.lineCap='round';
 if(!source)oval(g,0,0,24,2.9,'#0a21274a');
 for(const side of [-1,1]){
  const foot=side*(6+step),lift=pose==='walk'?Math.max(0,side*Math.cos(A*3.7+phase))*4.1:0,knee=side*6+step*.37;
  poly(g,[[side*6-5,-42],[side*6+5,-42],[knee+4,-21],[foot+3,-4-lift],[foot-3,-4-lift],[knee-4,-19]],side<0?ink:blend(ink,col,.36));
  line(g,[[foot-1,-3-lift],[foot+5,-2.2-lift]],ink,4.2);line(g,[[foot-3,-1-lift],[foot+7,-1.1-lift]],leaf,.95,.8);
 }
 g.translate(0,-Math.abs(step)*.08);g.rotate(work?.1+.055*Math.sin(A*2.2+phase):rowing?.09*Math.cos(A*2.2+phase):.024*stride);
 const cloth=gradient(g,[-16,-70],[17,-29],[[0,edge],[.25,col],[.57,blend(col,ink,.32)],[.83,col],[1,ink]]);
 const flare=robe?17:13;
 g.beginPath();g.moveTo(-5,-78);g.bezierCurveTo(-16,-75,-10,-60,-12,-47);g.quadraticCurveTo(-12,-27,-flare,hemy);g.quadraticCurveTo(1,hemy+6,flare,hemy-1);g.quadraticCurveTo(7,-49,12,-62);g.quadraticCurveTo(14,-74,5,-78);g.closePath();g.fillStyle=cloth;g.fill();g.strokeStyle=ink;g.lineWidth=1.25;g.stroke();
 for(let j=-2;j<=2;j++){g.beginPath();g.moveTo(j*3,-47);g.quadraticCurveTo(j*4,-31,j*5.7,hemy+1);g.lineWidth=j%2?1.7:1;g.strokeStyle=rgba(j%2?ink:leaf,.56);g.stroke();}
 line(g,[[-flare,hemy],[0,hemy+2.4],[flare,hemy-1]],leaf,1.7,.85);line(g,[[-6,-77],[4,-65],[9,-74]],leaf,3.4);line(g,[[9,-75],[-8,-52]],silk?'#ffc881':edge,2.7);
 g.fillStyle=era==='tang'?'#b84932':ink;g.fillRect(-12,-49,24,5);g.fillStyle=leaf;g.fillRect(3,-49,5,3.7);
 if(robe){g.beginPath();g.moveTo(10,-44);g.quadraticCurveTo(-1,-30,12+stride*4,-22);g.quadraticCurveTo(4,-32,8,-44);g.fillStyle=leaf;g.fill();}
 const raise=pose==='greet'?28+7*stride:work?13+6*stride:rowing?5+8*Math.sin(A*2.2+phase):0;
 for(const side of [-1,1]){
  const a:Point=[8*side,-68],el:Point=[side*14-side*step*.64,-51-(side>0?raise*.34:0)],hand:Point=[side*(source?19:24)-side*step*.65,-42-(side>0?raise:0)];
  g.save();g.translate(...a);const dx=el[0]-a[0],dy=el[1]-a[1],hx=hand[0]-a[0],hy=hand[1]-a[1];
  g.beginPath();g.moveTo(-4,-1);g.quadraticCurveTo(dx-6,dy,hx-3,hy-1);g.lineTo(hx+3,hy);g.quadraticCurveTo(dx+7,dy+5,5,-2);g.quadraticCurveTo(0,-6,-4,-1);g.fillStyle=ramp(g,-3,21,edge,col,ink);g.fill();g.strokeStyle=ink;g.lineWidth=.92;g.stroke();
  line(g,[[hx-3,hy-3],[hx+3,hy-3]],leaf,1.7);oval(g,hx,hy,2.5,3,skin);g.restore();if(rowing&&side>0)line(g,[hand,[-34,25-raise]],'#74593a',2.6);
 }
 g.fillStyle=skin;g.fillRect(-2,-83,6,8);oval(g,1,-86,7.6,9.4,gradient(g,[-5,-92],[7,-78],[[0,leaf],[.53,skin],[1,'#854430']]));
 poly(g,[[7,-89],[10,-85],[7,-84]],skin);oval(g,5.3,-87.2,1.2,1,ink);line(g,[[5,-82],[7,-82]],'#723626',.8);
 g.beginPath();g.moveTo(-6,-78);g.bezierCurveTo(-16,-91,0,-103,9,-90);g.quadraticCurveTo(0,-93,-2,-84);g.lineTo(-3,-80);g.closePath();g.fillStyle=ink;g.fill();
 if(civil||era==='qin'){oval(g,1,-93,9.3,4.2,ink);line(g,[[-7,-91],[13,-90]],edge,2);}
 else if((work||rowing||era==='yuan')&&style>.36){poly(g,[[-17,-89],[-3,-99],[4,-99],[19,-89]],ramp(g,-99,-88,leaf,coat,ink));line(g,[[-17,-89],[18,-89]],leaf,.94);}
 else{oval(g,-4,-96,4.5,4,ink);if(silk||style>.48){line(g,[[-11,-95],[4,-94]],leaf,1.6);oval(g,-8,-95,2.4,2.7,'#f3b054');}}
 g.restore();
}
export function riverBird(g:any,x:number,y:number,size:number,A:number,phase:number,palette:string[]){
 const wave=A*(3.7+.54*hash(phase*9))+phase,up=Math.sin(wave),lag=Math.sin(wave-.7),angle=.062*Math.cos(wave);
 g.save();g.translate(x,y+up*2.1);g.rotate(angle);g.scale(size,size);
 for(const d of [-1,1]){
  if(d===1){
   poly(g,[[-7,-1],[-29,-4],[-24,0],[-31,3],[-5,3]],palette[1]);
   g.beginPath();g.moveTo(-18,0);g.quadraticCurveTo(-1,7,18,1);g.quadraticCurveTo(24,-7,27,-3);g.lineTo(38,-5);g.bezierCurveTo(24,-9,19,-11,11,-4);g.quadraticCurveTo(-4,-7,-18,0);g.fillStyle=palette[0];g.fill();oval(g,23,-6,1.3,1.2,palette[2]);
  }
  const tipX=d*24-15,ty=-(13+29*lag)*(d>0?1:.73),joint=-13-12*up;
  g.beginPath();g.moveTo(4,1);g.quadraticCurveTo(d*5,joint+4,d*15,joint);g.quadraticCurveTo(d*22,joint-2,tipX,ty);
  for(let i=0;i<5;i++){const t=i/5;g.lineTo(tipX-3-i*2,ty*(1-t)+joint*t+4);g.lineTo(tipX-6-i*2,ty*(1-t)+joint*t+2);}
  g.quadraticCurveTo(-11,joint+2,-9,1);g.closePath();g.fillStyle=d<0?palette[1]:ramp(g,-31,4,palette[0],palette[1]);g.fill();
 }g.restore();
}
