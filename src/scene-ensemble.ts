import {SCENES,sceneAt,ride,ridePose,surfaceAt,worldPoint} from './world';
import {sampleCreature} from './creatures';
import {r7Person,riverBird} from './r7-people';
const TAU=Math.PI*2,clamp=(x:number,a=0,b=1)=>Math.max(a,Math.min(b,x)),sm=(a:number,b:number,x:number)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t);};
const hash=(i:number)=>{const t=Math.sin(i*127.17+65.7)*43758.545;return t-Math.floor(t);};
const colors:Record<string,string[]>={pro:['#e4e9cc','#729d96','#294e53'],dawn:['#edbd80','#b7653d','#563d2c'],bronze:['#edcf87','#6f9d88','#214d4b'],phil:['#e0cf95','#9d5944','#2c5147'],qin:['#e6b981','#a54e38','#324f4e'],han:['#e2d5a2','#76ae91','#3a6d5d'],wei:['#e9dfbf','#9bbaa5','#456d64'],tang:['#f0cb81','#ce7959','#305b56'],song:['#e8ddba','#9db59c','#4c7d72'],yuan:['#dfc385','#a18a56','#466455'],ming:['#eaf0df','#7ba6b7','#315c7e'],qing:['#e5cf95','#91b18b','#416d5e'],rep:['#dacba8','#a69e7f','#345b62'],modern:['#ebca8a','#9b9f77','#3f6d65'],today:['#d5ede6','#81b6c3','#2c6377'],epi:['#eee2b8','#b4c697','#4f877d']};
function path(g:any,d:(g:any)=>void,fill:any,stroke?:any,w=1){g.beginPath();d(g);if(fill){g.fillStyle=fill;g.fill();}if(stroke){g.strokeStyle=stroke;g.lineWidth=w;g.stroke();}}
function ellipse(g:any,x:number,y:number,rx:number,ry:number,c:any,stroke?:string,w=1){path(g,()=>g.ellipse(x,y,Math.max(.01,rx),Math.max(.01,ry),0,0,TAU),c,stroke,w);}
function line(g:any,a:number[],b:number[],color:any,w=1){g.strokeStyle=color;g.lineWidth=w;g.lineCap='round';g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1]);g.stroke();}
function gradient(g:any,x:number,y:number,w:number,h:number,c:string[]){const gr=g.createLinearGradient(x,y,x+w,y+h);gr.addColorStop(0,c[0]);gr.addColorStop(.45,c[1]);gr.addColorStop(1,c[2]);return gr;}
function ribbon(g:any,x:number,y:number,len:number,w:number,A:number,phase:number,c:string){const top=[],bot=[];for(let i=0;i<=20;i++){const u=i/20,dy=Math.sin(u*7-A*2.4+phase)*12*u;top.push([x-len*u,y+dy-w*(1-u*.6)]);bot.push([x-len*u,y+dy+w*(1-u*.6)]);}path(g,()=>{g.moveTo(...top[0]);top.slice(1).forEach(p=>g.lineTo(...p));bot.reverse().forEach(p=>g.lineTo(...p));g.closePath();},c);g.save();g.globalAlpha=.45;g.strokeStyle='#f4e7b6';g.lineWidth=.9;g.beginPath();top.forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));g.stroke();g.restore();}
function flower(g:any,x:number,y:number,r:number,A:number,c:string[],opening=1){g.save();g.translate(x,y);for(let ring=0;ring<2;ring++)for(let k=0;k<8;k++){g.save();g.rotate(k/8*TAU+ring*.27);const len=r*(ring?.63:1)*(.65+.35*opening),w=r*.28;path(g,()=>{g.moveTo(0,0);g.bezierCurveTo(-w,-len*.25,-w*.9,-len,.0,-len);g.bezierCurveTo(w,-len,w,-len*.2,0,0);},gradient(g,-w,-len,2*w,len,[c[0],c[1],c[2]]),c[0],.6);line(g,[0,0],[0,-len*.85],c[0],.6);g.restore();}ellipse(g,0,0,r*.18,r*.18,c[0]);for(let k=0;k<9;k++){const a=k/9*TAU;ellipse(g,Math.cos(a)*r*.11,Math.sin(a)*r*.11,1.6,1.6,c[2]);}g.restore();}
function lantern(g:any,x:number,y:number,r:number,A:number,c:string[],ph=0){g.save();g.translate(x,y);g.rotate(Math.sin(A*1.8+ph)*.05);const gr=gradient(g,-r,-r,r*2,r*2.7,[c[0],c[1],c[2]]);ellipse(g,0,0,r,r*1.4,gr,c[0],.8);for(let k=-2;k<=2;k++){g.beginPath();g.ellipse(0,0,r*(Math.abs(k)+1)/3,r*1.4,0,-Math.PI/2,Math.PI/2);g.strokeStyle=c[0];g.lineWidth=.65;g.stroke();}g.fillStyle=c[2];g.fillRect(-r*.5,-r*1.5,r,.22*r);g.fillRect(-r*.5,r*1.3,r,.2*r);line(g,[0,r*1.5],[Math.sin(A*2+ph)*3,r*2.2],c[0],1);g.restore();}
function legacyFigure(g:any,x:number,y:number,s:number,A:number,pose:'work'|'walk'|'greet'|'row',c:string[],ph=0){g.save();g.translate(x,y);g.scale(s,s);const walk=pose==='walk'?Math.sin(A*3.8+ph)*11:pose==='row'?Math.sin(A*2.2+ph)*4:0,lean=pose==='work'?Math.sin(A*2+ph)*.07:walk*.002;g.rotate(lean);
 line(g,[-5,-23],[-7+walk,0],c[2],5);line(g,[6,-23],[8-walk,0],c[2],5);const robe=gradient(g,-15,-69,30,54,c);path(g,()=>{g.moveTo(-7,-67);g.quadraticCurveTo(-20,-52,-19,-18);g.quadraticCurveTo(0,-11,20,-18);g.quadraticCurveTo(15,-60,7,-67);g.closePath();},robe,c[2],.7);for(let k=-1;k<=1;k++)line(g,[k*7,-61],[k*11,-22],c[0],.8);ellipse(g,1,-77,8,10,gradient(g,-7,-87,16,20,['#ead1a8','#b89e79','#826b50']));ellipse(g,-1,-85,9,5,c[2]);ellipse(g,-2,-91,4,4,c[2]);const arm=pose==='greet'?-27-Math.sin(A*3+ph)*8:pose==='row'?Math.sin(A*2.2+ph)*18+10:pose==='work'?Math.sin(A*2+ph)*9+11:8;line(g,[10,-60],[25,-48-arm],c[1],6);line(g,[-10,-60],[-26,-44-walk*.5],c[1],6);ellipse(g,25,-48-arm,3,3,'#d4b486');if(pose==='row')line(g,[25,-48-arm],[-28,27+arm],c[0],2.5);g.restore();}
function legacyBird(g:any,x:number,y:number,s:number,A:number,phase:number,c:string[]){g.save();g.translate(x,y);g.scale(s,s);const flap=Math.sin(A*4.3+phase);ellipse(g,0,0,18,7,gradient(g,-18,-9,36,18,c));path(g,()=>{g.moveTo(10,-3);g.quadraticCurveTo(19,-13,26,-7);g.lineTo(40,-4);g.lineTo(23,-2);g.closePath();},c[0],c[2],.8);ellipse(g,25,-7,1.3,1.5,c[2]);for(const side of [-1,1]){path(g,()=>{g.moveTo(-4,0);g.quadraticCurveTo(-15-side*5,-16-flap*14,side*31,-17-flap*22);g.lineTo(side*21,-8-flap*10);g.lineTo(0,5);g.closePath();},c[1],c[0],.6);}g.restore();}
function fish(g:any,x:number,y:number,s:number,A:number,c:string[]){g.save();g.translate(x,y);g.scale(s,s);g.rotate(Math.sin(A*1.5)*.06);ellipse(g,0,0,28,9,gradient(g,-28,-9,56,18,c));path(g,()=>{g.moveTo(-23,0);g.lineTo(-44,-13+Math.sin(A*6)*4);g.lineTo(-38,0);g.lineTo(-44,13+Math.sin(A*6)*4);g.closePath();},c[1],c[0],.5);for(let k=0;k<6;k++)path(g,()=>g.ellipse(-17+k*7,0,5,6,0,-1.2,1.2),null,c[0],.6);ellipse(g,18,-2,2,2,c[2]);g.restore();}
function boat(g:any,x:number,y:number,s:number,A:number,c:string[],sail=false,figure=legacyFigure){g.save();g.translate(x,y+Math.sin(A*1.7+x*.01)*3);g.rotate(Math.sin(A*1.7+x*.01)*.018);g.scale(s,s);path(g,()=>{g.moveTo(-82,-9);g.quadraticCurveTo(0,8,86,-12);g.lineTo(63,17);g.quadraticCurveTo(0,31,-61,17);g.closePath();},gradient(g,-80,-10,160,40,c),c[0],1.2);for(let k=0;k<4;k++)path(g,()=>{g.moveTo(-70+k*5,2+k*4);g.quadraticCurveTo(0,18+k*3,72-k*5,k*4);},null,c[0],.7);
 if(sail){line(g,[4,-2],[4,-133],c[2],4);const fill=gradient(g,-55,-130,100,110,[c[0],c[1],c[0]]),bulge=8+Math.sin(A*1.7)*6;path(g,()=>{g.moveTo(6,-131);g.quadraticCurveTo(-47,-108,-55,-18);g.quadraticCurveTo(-10,-34,5,-29);g.closePath();},fill,c[2],1);for(let k=0;k<5;k++){g.beginPath();g.moveTo(5,-120+k*19);g.quadraticCurveTo(-16-bulge,-110+k*19,-48,-35+k*2);g.strokeStyle=c[2];g.lineWidth=.7;g.stroke();}}else{path(g,()=>{g.moveTo(-38,-7);g.quadraticCurveTo(-40,-69,0,-69);g.quadraticCurveTo(40,-66,38,-7);g.closePath();},gradient(g,-38,-69,76,62,c),c[0],1);for(let k=0;k<9;k++){g.beginPath();g.moveTo(-32+k*8,-7);g.quadraticCurveTo(-30+k*7,-60,-6+k*3,-66);g.strokeStyle=c[2];g.lineWidth=.75;g.stroke();}}figure(g,57,-9,.6,A,'row',c,x*.01);g.restore();}
function pot(g:any,x:number,y:number,h:number,c:string[],A:number){g.save();g.translate(x,y);const w=h*.52;const gr=gradient(g,-w*.5,-h,w,h,c);path(g,()=>{g.moveTo(-w*.32,0);g.bezierCurveTo(-w*.65,-h*.4,-w*.45,-h*.65,-w*.19,-h*.85);g.lineTo(-w*.2,-h);g.lineTo(w*.2,-h);g.lineTo(w*.19,-h*.85);g.bezierCurveTo(w*.45,-h*.65,w*.65,-h*.4,w*.32,0);g.closePath();},gr,c[2],1.2);ellipse(g,0,-h,w*.2,h*.025,c[2],c[0],.8);for(let j=0;j<3;j++){g.beginPath();g.ellipse(0,-h*(.26+j*.19),w*(.45-j*.04),h*.03,0,0,TAU);g.strokeStyle=j%2?c[0]:c[2];g.lineWidth=2;g.stroke();}for(let k=0;k<7;k++){const xx=-w*.4+k*w*.12;line(g,[xx,-h*.55],[xx+w*.06,-h*.66],c[2],1.3);}g.restore();}
function banner(g:any,x:number,y:number,h:number,A:number,c:string[],near:number){line(g,[x,y],[x,y-h],c[2],4);const len=h*(.48+near*.18);g.save();g.translate(x,y-h+12);g.rotate(-near*.12);ribbon(g,len,0,len,h*.13,A,near*1.7,c[1]);for(let k=0;k<4;k++)line(g,[len*.2+k*8,-h*.07],[len*.2+k*8,h*.07],c[0],.8);g.restore();ellipse(g,x,y-h-3,5,7,c[0],c[2],.8);}
function mechanism(g:any,x:number,y:number,r:number,A:number,c:string[]){g.save();g.translate(x,y);g.rotate(A*.9);for(let k=0;k<16;k++){g.save();g.rotate(k*TAU/16);path(g,()=>{g.moveTo(-4,-r+4);g.lineTo(-5,-r-5);g.lineTo(5,-r-5);g.lineTo(4,-r+4);},c[1],c[0],.8);g.restore();}ellipse(g,0,0,r,r,null,c[2],9);ellipse(g,0,0,r-3,r-3,null,c[0],1.5);for(let k=0;k<8;k++){const a=k*TAU/8;line(g,[Math.cos(a)*8,Math.sin(a)*8],[Math.cos(a)*(r-6),Math.sin(a)*(r-6)],c[1],5);line(g,[Math.cos(a)*8-1,Math.sin(a)*8],[Math.cos(a)*(r-6)-1,Math.sin(a)*(r-6)],c[0],1);}ellipse(g,0,0,11,11,gradient(g,-10,-10,20,20,c),c[2],1);g.restore();}
function camel(g:any,x:number,y:number,s:number,A:number,c:string[],ph=0){g.save();g.translate(x,y);g.scale(s,s);const fill=gradient(g,-45,-110,150,120,c);path(g,()=>{g.moveTo(-42,-28);g.lineTo(-37,-53);g.quadraticCurveTo(-26,-94,-11,-57);g.quadraticCurveTo(9,-99,25,-57);g.quadraticCurveTo(36,-42,45,-47);g.quadraticCurveTo(44,-83,55,-100);g.quadraticCurveTo(64,-117,76,-106);g.lineTo(93,-98);g.lineTo(89,-89);g.lineTo(71,-90);g.quadraticCurveTo(65,-78,65,-38);g.quadraticCurveTo(57,-14,28,-19);g.lineTo(-34,-14);g.closePath();},fill,c[2],1);for(let i=0;i<4;i++){const bx=i<2?-29:31,sw=Math.sin(A*3.3+ph+i*1.7)*13;line(g,[bx,-21],[bx+sw*.45,8],c[1],5);line(g,[bx+sw*.45,8],[bx+sw,34],c[2],3);line(g,[bx+sw,34],[bx+sw+6,35],c[0],3);}path(g,()=>{g.moveTo(-42,-35);g.quadraticCurveTo(-58,-20,-55,8+Math.sin(A*2)*5);},null,c[2],3);g.fillStyle=c[2];g.fillRect(-33,-48,60,8);for(const xx of [-28,12]){path(g,()=>{g.moveTo(xx,-43);g.lineTo(xx+20,-43);g.lineTo(xx+23,-12);g.lineTo(xx-3,-12);g.closePath();},c[1],c[0],1);line(g,[xx+2,-36],[xx+17,-18],c[2],.8);line(g,[xx+17,-36],[xx+2,-18],c[2],.8);}ellipse(g,77,-103,1.5,1.5,c[2]);g.restore();}
function horse(g:any,x:number,y:number,s:number,A:number,c:string[],ph=0){g.save();g.translate(x,y);g.scale(s,s);path(g,()=>{g.moveTo(-35,-38);g.quadraticCurveTo(-5,-62,36,-43);g.lineTo(47,-76);g.quadraticCurveTo(61,-91,69,-67);g.lineTo(86,-58);g.lineTo(82,-49);g.lineTo(61,-50);g.lineTo(43,-17);g.quadraticCurveTo(2,-8,-32,-24);g.closePath();},gradient(g,-35,-80,110,70,c),c[2],1);for(let i=0;i<4;i++){const base=i<2?-24:33,phase=A*4+ph+i*Math.PI*.62,swing=Math.sin(phase)*17;line(g,[base,-23],[base+swing*.45,-2],c[i%2?1:2],5);line(g,[base+swing*.45,-2],[base+swing,21],c[2],3.4);line(g,[base+swing,21],[base+swing+6,21],c[0],3);}path(g,()=>{g.moveTo(-34,-34);g.quadraticCurveTo(-65,-20,-58,2+Math.sin(A*3)*8);},null,c[2],5);ellipse(g,67,-68,1.8,2,c[2]);g.fillStyle=c[1];g.fillRect(-12,-48,38,7);g.restore();}
export const ENSEMBLE_PLAN:Record<string,string[]>={pro:['wind reeds','river fish','returning birds'],dawn:['potter kick wheel','kiln draft embers','river fish and basket carriers'],bronze:['bronze casting carousel','beating metal artisan','chime procession banners'],phil:['bamboo breeze','study table leaves','travelling reader'],qin:['war banner draft','axle cart team','hooves dust'],han:['travelling camel caravan','silk ribbons','oasis birds'],wei:['water mill cascade','bamboo drafts','wading birds'],tang:['flower market procession','silk lamp strings','dancer ribbons'],song:['oared ferries','awning drips','fish wake and merchants'],yuan:['post horses','wind pennants','grass waves'],ming:['harbor skiffs','mooring ropes','sea birds and wake'],qing:['lotus pond','screen window shadows','garden visitors'],rep:['umbrella walkers','steam cart','wet wheel reflections'],modern:['pedalling commuters','riverside workshop','bridge pennants'],today:['solar tracking panels','orbital instruments','transit light response'],epi:['boat lantern journey','white birds','riverside procession']};
export type EnsembleGroup={x:number,depth:number,role:'work'|'carrier'|'visitor',phase:number};
const layoutCache=new Map<string,EnsembleGroup[]>();
export function ensembleLayout(c:any):EnsembleGroup[]{const key=c.id+':'+c.W;if(layoutCache.has(key))return layoutCache.get(key)!;const n=Math.max(2,Math.min(8,Math.ceil(c.W/720))),step=c.W/n,groups=Array.from({length:n},(_,k)=>({x:c.x+step*(k+.5)+(hash(k+c.i*57)-.5)*step*.24,depth:[.80,1,.89,1.07][(k+c.i)%4],role:(['work','carrier','visitor'] as const)[(k+c.i)%3],phase:k*1.3+c.i}));layoutCache.set(key,groups);return groups;}
function basket(g:any,x:number,y:number,w:number,h:number,c:string[]){const fill=gradient(g,x-w/2,y-h,w,h,[c[0],c[1],c[2]]);path(g,()=>{g.moveTo(x-w*.5,y-h);g.lineTo(x-w*.35,y);g.quadraticCurveTo(x,y+5,x+w*.35,y);g.lineTo(x+w*.5,y-h);g.closePath();},fill,c[2],1);for(let k=0;k<5;k++)path(g,()=>{const yy=y-h+5+k*h*.17;g.moveTo(x-w*.45,yy);g.quadraticCurveTo(x,yy+4,x+w*.45,yy);},null,c[2],.65);for(let k=-2;k<=2;k++)line(g,[x+k*w*.15,y-h+2],[x+k*w*.11,y],c[0],.8);path(g,()=>{g.moveTo(x-w*.4,y-h);g.quadraticCurveTo(x,y-h*1.85,x+w*.4,y-h);},null,c[2],2);}
function support(g:any,x:number,y:number,w:number,c:string[]){g.save();g.globalAlpha=.22;ellipse(g,x+20,y+4,w*.58,5,c[2]);g.restore();path(g,()=>{g.moveTo(x-w*.5,y-2);g.lineTo(x+w*.55,y-3);g.lineTo(x+w*.62,y+4);g.lineTo(x-w*.54,y+6);g.closePath();},c[1],c[2],.65);g.save();g.globalAlpha=.4;line(g,[x-w*.45,y-1],[x+w*.5,y-2],c[0],1);g.restore();}
// Anchors use the original quay, furnace and stair coordinates. Motion stays
// in world space and is independent of the screen position of the hero.
const shoulderDepth:Record<string,[number,number]>={
 dawn:[90,.84],bronze:[0,.76],phil:[98,.81],qin:[113,.82],han:[96,.82],
 wei:[110,.76],yuan:[92,.82],rep:[90,.84],modern:[0,.73],qing:[84,.82],tang:[78,.63],song:[84,.65],epi:[50,.60]
};
function _tangBank(x:number){return 805+39*sm(-70,120,x)*(1-sm(590,1000,x))+35*sm(950,1150,x)*(1-sm(1760,1910,x));}
function quayTop(x:number){
 // Exact x inversion of the two quadratics in modern / waterside-quay.
 const [x0,y0,mx,my,x1,y1]=x<911?[-20,837,430,806,911,835]:[911,835,1453,859,1960,792];
 const dx=clamp(x,x0,x1)-x0,half=mx-x0;
 const t=dx/(half+Math.sqrt(half*half+(x0-2*mx+x1)*dx));
 return (1-t)*(1-t)*y0+2*t*(1-t)*my+t*t*y1;
}
export function quayLane(x:number){
 const core=sm(-12,155,x)*(1-sm(1760,1920,x));
 return 832+core*(quayTop(x)+18-832);
}
export function shoulderPose(c:any,x:number,A:number,depth:number,role='work'){
 const [offset,scale]=shoulderDepth[c.id]||[12,1],local=x-c.artX;
 if(c.id==='modern')return {y:quayLane(local),size:scale*depth};
 if(c.id==='bronze'){
  if(role==='carrier')return {y:859,size:depth*.68};
  const base=local<500?836:859;
  return {y:base-61,size:depth*.76};
 }
 const inPlate=sm(0,320,local)*(1-sm(1610,1920,local));
 const contact=surfaceAt(x,A).y;
 const setback=22+(offset-22)*inPlate;
 return {y:contact-setback+(depth-.92)*21,size:depth*scale};
}
function raisedWorkshop(g:any,x:number,y:number,col:string[],size:number){
 const left=x-78,right=x+137,h=61/size;
 g.save();const wall=g.createLinearGradient(0,y,0,y+h);
 wall.addColorStop(0,'#4c6251');wall.addColorStop(1,'#263f3c');
 path(g,()=>{g.moveTo(left,y);g.lineTo(right,y);g.lineTo(right+9,y+h);g.lineTo(left-9,y+h);g.closePath()},wall,'#958d65',1.2);
 g.fillStyle='#193c3a';g.fillRect(left-15,y+h-6,right-left+30,8);
 line(g,[left-15,y+h-6],[right+15,y+h-6],'#b9ad7f',1.1);
 for(let i=0;i<5;i++){const xx=left+10+i*42;line(g,[xx,y+7],[xx+1,y+h-9],col[1],.9);}
 for(const v of [.33,.65])line(g,[left,y+h*v],[right,y+h*v],'#829079',.95);
 g.fillStyle=col[2];g.fillRect(left-2,y-2,right-left+4,6);
 line(g,[left,y-2],[right,y-2],col[0],1.5);g.restore();
}
// The distant commuter uses the same fixed ground as both tyres. The silhouette
// is intentionally smaller than the rider and distinct from a toothed wheel.
function commuter(g:any,c:any,x:number,y:number,size:number,distance:number){
 const radius=14,axle=21,local=x-c.artX;
 const a=quayLane(local+size*(68-axle)),b=quayLane(local+size*(68+axle));
 const tilt=Math.atan2(b-a,2*axle*size),phase=distance/(radius*size);
 g.save();g.translate(x+68,(a+b-2*y)/(2*size)+y);g.rotate(tilt);
 const dark='#263f42',metal='#b2bf9f',shirt='#698277';
 ellipse(g,0,1.4,37,2.2,'rgba(21,48,48,.26)');
 for(const cx of [-axle,axle]){
  ellipse(g,cx,-radius,radius,radius,null,dark,2.2);ellipse(g,cx,-radius,radius-2,radius-2,null,metal,.75);
  for(let i=0;i<4;i++){const t=phase+i*Math.PI/4,dx=Math.cos(t)*12,dy=Math.sin(t)*12;
   line(g,[cx-dx,-radius-dy],[cx+dx,-radius+dy],'#829b8a',.6);}
 }
 const joint=[1,-15],hip=[-6,-38];
 for(const a of [[-21,-14,-8,-35],[-8,-35,1,-15],[1,-15,-21,-14],[1,-15,14,-36],[14,-36,-8,-35],[14,-36,21,-14],[14,-36,12,-42],[12,-42,21,-42]]){
  line(g,a.slice(0,2),a.slice(2),dark,2);line(g,a.slice(0,2),a.slice(2),metal,.85);
 }
 line(g,[-13,-37],[-3,-37],dark,3);
 for(const side of [-1,1]){const t=phase*.48+(side>0?Math.PI:0),foot=[joint[0]+Math.cos(t)*6,joint[1]+Math.sin(t)*6],knee=[5+Math.cos(t)*3,-27+Math.sin(t)*5];
  const shade=side<0?'#40595a':dark;line(g,hip,knee,shade,4.2);line(g,knee,foot,shade,3);line(g,foot,[foot[0]+5,foot[1]],dark,2);line(g,foot,joint,metal,1.3);
 }
 const shoulder=[1,-54+Math.sin(phase*.96)*1.1];line(g,hip,shoulder,shirt,10);line(g,shoulder,[10,-44],dark,3);line(g,[10,-44],[18,-42],dark,2.6);
 ellipse(g,4,shoulder[1]-7,5,6,'#ac9b74',dark,.8);ellipse(g,3,shoulder[1]-10,5.4,3.3,dark);g.restore();
}
function quayApproaches(g:any,c:any){
 // Extend the quay up to the entrances of the painted strip on either side.
 for(const [from,to] of [[c.x-40,c.artX+185],[c.artX+1755,c.right+35]]){
  const tint=g.createLinearGradient(from,0,to,0);tint.addColorStop(0,'#4b6a5e00');tint.addColorStop(.17,'#587564cf');tint.addColorStop(.84,'#587564cf');tint.addColorStop(1,'#4b6a5e00');
  const points:number[][]=[];for(let x=from;x<=to;x+=12)points.push([x,quayLane(x-c.artX)]);
  path(g,()=>{for(const [i,[x,y]]of points.entries())i?g.lineTo(x,y-11):g.moveTo(x,y-11);for(const [x,y]of points.reverse())g.lineTo(x,y+8);g.closePath()},tint);
 }
}
export function drawSceneEnsemble(g:any,A:number,cam:any,assets:any,stage:0|1){const hero=assets.heroes[cam.sceneId==='pro'?'default':cam.sceneId]||assets.heroes.default;if(!hero)return;const pose=cam.filmPose||ridePose(A,hero),drive=sampleCreature(hero,pose,A+3).drive,downstroke=.38+.62*Math.max(0,Math.cos(drive.phase));g.save();g.translate(960,540);g.rotate(cam.tilt);g.scale(cam.S,cam.S);g.translate(-cam.x,-cam.y);
 for(const c of SCENES){
  const layer=cam.filmWeights,alpha=layer?layer[c.id]||0:1;
  if(alpha<.001||c.right<cam.x-1350/cam.S||c.x>cam.x+1350/cam.S)continue;
  const col=colors[c.id],W=c.W,focus=(A-c.start)/(c.end-c.start);
  const figure:typeof legacyFigure=layer?((ctx,x,y,size,time,pose,_col,ph=0)=>r7Person(ctx,x,y,time,c.id,pose,ph,92*size)):legacyFigure;
  const bird=layer?riverBird:legacyBird;
  g.save();g.globalAlpha*=alpha;if(!layer){g.beginPath();g.rect(c.x,0,W,1080);g.clip();}
  // Groups are planted along the route, not attached to camera. Passage triggers a response.
  const groups=ensembleLayout(c);
  if(layer&&stage===0&&c.id==='modern')quayApproaches(g,c);
  for(let k=0;k<groups.length;k++){
   const item=groups[k],travels=(item.role==='carrier'&&['dawn','bronze','phil','tang','rep','modern'].includes(c.id))||['qin','han','yuan','modern'].includes(c.id);
   const walkSpeed=['qin','han','yuan'].includes(c.id)?17:c.id==='modern'?14:8,elapsed=Math.max(0,A-c.start);
   let startX=item.x;
   if(layer&&c.id==='bronze')startX=c.artX+[386,824,1746][k];
   if(layer&&c.id==='modern')startX=c.artX+[-455,489,711,1750,2075][k];
   const x=travels?Math.min(c.right-110,startX+elapsed*walkSpeed):startX;
   const near=Math.exp(-Math.pow((pose.x-x)/330,2))*downstroke,r=hash(k+c.i*31),ph=item.phase;
   const back=layer&&stage===0&&shoulderDepth[c.id]?shoulderPose(c,x,A,item.depth,item.role):null;
   const y=layer&&c.id==='song'?817:layer&&c.id==='tang'?(_tangBank(x-c.artX)):back?.y??(surfaceAt(x,A).y-12+(item.depth-.86)*85),size=back?.size??item.depth;
   const extent=layer&&c.id==='today'?2500:1300;
   if(x<cam.x-extent/Math.min(1,cam.S)||x>cam.x+extent/Math.min(1,cam.S))continue;
   if(stage===0){
    // The riverside vendors belong to the stone wharf, never to the channel.
    if(layer&&c.id==='song'&&(x<c.artX||x>c.artX+505))continue;
    if(layer&&c.id==='today'){
     // Place visitors and instruments on the observation quay, behind the rail.
     const land=799+.000018*(x-c.artX-1330)**2,fy=Math.min(812,land);
     g.save();g.translate(x,fy);g.scale(.48,.48);g.globalAlpha*=.79;
     if([0,1,6,7].includes(k)){
      const half=(k===0||k===6)?124:70;
      g.fillStyle=gradient(g,0,0,0,36,['#516d78','#16374d','#112534']);g.fillRect(-half,0,half*2,14);
      for(const xx of [-half+14,0,half-14])g.fillRect(xx,8,6,86);
      line(g,[-half,-3],[half,-3],'#cfbe94',2);
     }
     if(k===0||k===6){
      support(g,-10,0,225,col);figure(g,-61,0,.88,A,'work',col,ph);
      for(let j=0;j<2;j++){
       const xo=14+j*72;line(g,[xo,-1],[xo,-46],col[2],4);g.save();g.translate(xo,-55);g.rotate(-.2+.055*Math.sin(A*.37+ph));
       g.fillStyle=gradient(g,-31,-18,60,36,['#88acba','#296184','#1c3551']);g.fillRect(-31,-18,62,36);
       for(let z=0;z<5;z++)line(g,[-30+z*15,-18],[-30+z*15,18],col[1],1);line(g,[-31,0],[31,0],col[1],1);g.restore();
      }
     }else if(k===1||k===7){support(g,0,0,125,col);figure(g,2,0,.94,A,'greet',col,ph);figure(g,23,0,.67,A,'walk',col,ph+2);}
     g.restore();
     if(k===2||k===5)for(let j=0;j<4;j++)bird(g,x-365+98*j+Math.max(0,A-c.start)*38,419+Math.sin(j*1.7)*32+Math.sin(A*.6+j)*11,.26+j*.042,A,ph+j*.91,col);
     continue;
    }
    g.save();g.translate(x,y);g.scale(size,size);g.translate(-x,-y);
    if(back){g.globalAlpha*=.86;if(c.id==='bronze'&&item.role!=='carrier')raisedWorkshop(g,x,y,col,size);}
    if(['pro','wei','song','ming','qing','epi'].includes(c.id)&&!(c.id==='song'&&A>=92.8&&A<=104.1)){const by=930+(k%2)*45,bx=Math.min(c.right-65,x+Math.max(0,A-c.start)*(3+k%3));boat(g,bx,by,.45+(k%3)*.11,A,col,c.id==='ming',figure);for(let j=0;j<4;j++){g.save();g.globalAlpha=.24;g.strokeStyle=col[0];g.lineWidth=1;g.beginPath();g.ellipse(bx-20-j*15,by+15,25+j*19,4+j*1.4,0,0,Math.PI);g.stroke();g.restore();}}
    if(['dawn','bronze','phil','qin','han','yuan','tang','rep','modern','today'].includes(c.id)){
     const workshop=item.role==='work'&&['dawn','bronze','phil','tang','today'].includes(c.id);if(workshop&&!(back&&c.id==='bronze'))support(g,x+38,y,185,col);
     ellipse(g,x-30,y+2,23,3,'rgba(25,49,43,.2)');figure(g,x-33,y,.82+(k%2)*.12,A,item.role==='carrier'?'walk':c.id==='dawn'||c.id==='bronze'?'work':near>.25?'greet':'walk',col,ph);
     if(item.role==='carrier'&&['dawn','bronze','phil','tang','rep','modern'].includes(c.id)){const sway=Math.sin(A*2.1+ph)*3;line(g,[x-67,y-43+sway],[x+20,y-43-sway],col[2],3);basket(g,x-62,y-5+sway,25,31,col);basket(g,x+15,y-5-sway,28,34,col);if(c.id==='dawn')pot(g,x+80,y,58,col,A);if(c.id==='phil'){for(let j=0;j<7;j++)line(g,[x+49+j*4,y-38],[x+50+j*4,y-2],col[0],2.5);}if(c.id==='tang'){flower(g,x+17,y-37-sway,18,A,col,.7+near*.3);lantern(g,x-61,y-48,7,A,col,ph);}}
     else if(c.id==='dawn'){
     const tx=x+31,ty=y-34,phase=A*2.6+near;line(g,[tx,ty],[tx,y+5],col[2],7);ellipse(g,tx,ty,39,9,gradient(g,tx-39,ty-9,78,18,col),col[2],1.2);for(let j=0;j<7;j++){const a=phase+j*TAU/7;line(g,[tx,ty],[tx+Math.cos(a)*34,ty+Math.sin(a)*7],col[0],.9);}pot(g,tx,ty-5,52+near*6,col,A);line(g,[x-13,y-44],[tx-14,ty-25+Math.sin(A*2)*4],col[1],4);line(g,[x-36,y-6],[tx,y-3],col[2],3);ellipse(g,x-36,y-6,6,3,col[0]);pot(g,x+94,y+1,67,col,A);
     for(let j=0;j<8;j++){const u=(A*.45+j/8)%1;g.save();g.globalAlpha=(1-u)*.32*(.35+near);ellipse(g,tx+42+Math.sin(u*5+j)*u*14,y-14-u*85,1.2+u*2,1.2,col[0]);g.restore();}
    }
     else if(c.id==='bronze'){mechanism(g,x+58,y-55,49,A*.65,col);line(g,[x+58,y-7],[x+58,y+4],col[2],8);const strike=(Math.sin(A*3.2+ph)+1)/2,hx=x+12,hy=y-62-strike*27;line(g,[x-8,y-45],[hx,hy],col[1],4);line(g,[hx,hy],[hx+16,hy-21],col[2],3);g.save();g.translate(hx+16,hy-21);g.rotate(-.35);g.fillStyle=gradient(g,-11,-6,22,12,col);g.fillRect(-11,-6,22,12);g.strokeStyle=col[0];g.strokeRect(-11,-6,22,12);g.restore();for(let j=0;j<6;j++)ellipse(g,x+35+j*10,y-117,3,4,col[0]);banner(g,x+111,y,170,A,col,near);}
     else if(c.id==='phil'){g.fillStyle=col[2];g.fillRect(x+5,y-36,115,7);for(const z of [15,105])line(g,[x+z,y-30],[x+z,y+8],col[1],5);for(let j=0;j<9;j++)line(g,[x+11+j*11,y-37],[x+12+j*11,y-52],col[0],4);ribbon(g,x+100,y-65,80,4,A,ph,col[0]);}
     else if(['qin','han','yuan'].includes(c.id)){if(c.id==='han'){camel(g,x+73,y-25,.85,A,['#e1c99a','#b39a6d','#5b6653'],ph);ribbon(g,x+104,y-87,120,7,A,ph,col[1]);}else {horse(g,x+73,y-19,.85,A,['#d5b985','#95774e','#485b4e'],ph);if(c.id==='yuan')figure(g,x+72,y-55,.55,A,'greet',col,ph);}banner(g,x+140,y,180,A,col,near);}
     else if(c.id==='tang'){for(let j=0;j<(A>=82.35&&A<=91.8?1:4);j++){const lx=x-120+j*74;line(g,[lx,y-135],[lx,y-118],col[2],1.2);lantern(g,lx,y-100,11+(j%2)*3,A,col,ph+j);}line(g,[x-150,y-146],[x+148,y-129],col[0],1.1);flower(g,x+80,y-29,29,A,col,near);ribbon(g,x+15,y-45,100,5,A,ph,col[1]);}
     else if(c.id==='rep'){g.save();g.translate(x+50,y-68);g.rotate(Math.sin(A+ph)*.025);path(g,()=>{g.moveTo(-43,0);g.quadraticCurveTo(-30,-33,0,-38);g.quadraticCurveTo(31,-33,43,0);g.quadraticCurveTo(20,-8,0,0);g.quadraticCurveTo(-20,-8,-43,0);},gradient(g,-43,-40,86,40,col),col[0],1);for(let j=-2;j<=2;j++)path(g,()=>{g.moveTo(0,-38);g.quadraticCurveTo(j*14,-20,j*19,0);},null,col[0],.6);line(g,[0,-38],[0,56],col[2],2);g.restore();}
     else if(c.id==='modern'&&back){commuter(g,c,x,y,size,x-startX);}
     else if(c.id==='modern'){mechanism(g,x+50,y-18,23,A,col);mechanism(g,x+115,y-18,23,A,col);line(g,[x+50,y-18],[x+76,y-55],col[1],4);line(g,[x+76,y-55],[x+112,y-52],col[1],4);line(g,[x+112,y-52],[x+115,y-18],col[1],4);line(g,[x+50,y-18],[x+92,y-18],col[1],3);line(g,[x+76,y-55],[x+92,y-18],col[1],3);figure(g,x+83,y-50,.63,A,'work',col,ph);}
     else if(c.id==='today'){const angle=.08*Math.sin(A*.4+ph)+near*.12;g.save();g.translate(x+75,y-56);g.rotate(angle);path(g,()=>{g.moveTo(-48,-24);g.lineTo(52,-13);g.lineTo(43,25);g.lineTo(-55,13);g.closePath();},gradient(g,-50,-25,100,50,col),col[0],1.2);for(let j=0;j<6;j++)line(g,[-43+j*16,-21+j*1.7],[-49+j*16,14+j*1.7],col[0],.7);for(let j=0;j<3;j++)line(g,[-50,-12+j*12],[47,-2+j*12],col[0],.7);g.restore();line(g,[x+75,y-31],[x+75,y+4],col[1],5);}
    }
    if(c.id==='wei'){const wy=y+34;mechanism(g,x+95,wy-31,42,A*.8+near*.5,col);line(g,[x+95,wy+12],[x+95,wy+43],col[2],6);g.save();g.globalAlpha=.36;for(let j=0;j<7;j++){const u=(A*.6+j/7)%1;path(g,()=>{g.moveTo(x+125,wy-25);g.quadraticCurveTo(x+157,wy+u*40,x+168+u*15,wy+u*76);},null,col[0],1.1);}g.restore();}
    if(['pro','han','wei','ming','qing','epi','today'].includes(c.id))for(let j=0;j<3;j++){const t=A*.36+ph+j*.9,bx=x+(j-1)*65+Math.sin(t)*48,by=430+hash(k*7+j+c.i)*210+Math.cos(t*.7)*15;bird(g,bx,by,.5+hash(j+k)*.35,A,ph+j,col);}
    if(c.id==='song'){figure(g,x+95,y,.85,A,near>.2?'greet':'work',col,ph);const canopyY=y-104;line(g,[x+65,y],[x+65,canopyY],col[2],3);line(g,[x+200,y],[x+200,canopyY],col[2],3);path(g,()=>{g.moveTo(x+55,canopyY);g.lineTo(x+210,canopyY);g.lineTo(x+220,canopyY+24);g.quadraticCurveTo(x+135,canopyY+35,x+45,canopyY+24);g.closePath();},col[1],col[0],1);for(let j=0;j<9;j++)line(g,[x+60+j*16,canopyY],[x+51+j*18,canopyY+25],col[2],.8);for(let j=0;j<6;j++){ellipse(g,x+80+j*19,y-33,8,3,col[0]);const fall=((A*.7+j*.17)%1);g.save();g.globalAlpha=.28;line(g,[x+55+j*27,canopyY+29+fall*75],[x+52+j*27,canopyY+38+fall*75],col[0],.8);g.restore();}}
    if(c.id==='qing'){flower(g,x+65,988,22,A,col,.55+near*.45);figure(g,x-40,y,.9,A,'walk',col,ph);g.save();g.translate(x+90,y-15);const swing=.18+near*.48;for(const side of [-1,1]){g.save();g.translate(side*30,0);g.scale(1-swing*.5,1);g.fillStyle=col[2];g.fillRect(side<0?-45:0,-125,45,125);g.strokeStyle=col[0];g.lineWidth=1;for(let i=0;i<5;i++)line(g,[side<0?-40:4,-118+i*24],[side<0?-5:40,-118+i*24],col[0],1);for(let i=0;i<3;i++)line(g,[side<0?-36+i*14:8+i*14,-118],[side<0?-36+i*14:8+i*14,-8],col[1],1);g.restore();}g.restore();}
    if(c.id==='epi'){for(let j=0;j<3;j++){figure(g,x+(j-1)*42,y,.7,A,'walk',col,ph+j);lantern(g,x+(j-1)*42+17,y-43,7,A,col,ph+j);}}
    g.restore();
   }else{
    if(['dawn','song','ming','qing','epi'].includes(c.id)){
     const f=A*.6+k,fx=x+Math.sin(f)*55+near*86,fy=990+Math.cos(f*.7)*6-near*(c.id==='dawn'?42:22);g.save();g.globalAlpha=.55;fish(g,fx,fy,.5,A+ph,col);g.restore();for(let j=0;j<4;j++){const yy=1020-j*13;g.save();g.globalAlpha=.13+near*.15;line(g,[x-75,yy],[x+66+Math.sin(A+j)*16,yy],col[0],1);g.restore();}
    }
    if(['dawn','bronze','qin','han','yuan'].includes(c.id)){for(let j=0;j<7;j++){const age=((A*.5+hash(j+k))%1),xx=x-80+age*120,yy=866-age*(30+near*60);g.save();g.globalAlpha=(1-age)*near*.45;ellipse(g,xx,yy,2+age*5,1.4+age*2,col[0]);g.restore();}}
    if(['phil','wei','yuan','qing'].includes(c.id))for(let j=0;j<6;j++){const root=x+j*13-38,wind=Math.sin(A*2+ph+j*.3)*10+near*14;path(g,()=>{g.moveTo(root,1080);g.quadraticCurveTo(root+wind*.6,1030,root+wind,985-j*4);},null,col[2],2);path(g,()=>{g.moveTo(root+wind*.4,1035);g.quadraticCurveTo(root+wind+25,1012,root+wind+38,1017);g.quadraticCurveTo(root+12,1031,root+wind*.4,1035);},col[1]);}
    if(c.id==='rep')for(let j=0;j<9;j++){const u=(A*.55+j*.17)%1,xx=x-90+j*24,yy=920+u*80;g.save();g.globalAlpha=(1-u)*.35;path(g,()=>g.ellipse(xx,yy,4+u*18,1+u*4,0,0,TAU),null,col[0],.7);g.restore();}
   }
  }
 g.restore();}
 g.restore();}
