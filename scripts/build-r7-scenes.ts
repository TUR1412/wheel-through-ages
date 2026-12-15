// Generate the R7 scene plates and activity images at native composition coordinates.
import {createCanvas,loadImage} from '@napi-rs/canvas';
import {mkdirSync,readFileSync,writeFileSync} from 'node:fs';
import {strict as assert} from 'node:assert';
import {r7Person} from '../src/r7-people';
import {rgba,hash,mix,clamp,line,oval,poly,gradient,TAU} from '../src/fx-kit';
import {ramp,radiance} from '../src/film-paint';
const root='assets/r7/';
mkdirSync(root,{recursive:true});
const {scenes}=await Bun.file('assets/generated/art.json').json(),targets=process.argv.slice(2);
function details(g:any,a:any,id:string,j:number){
 const [x,y,w,h]=a.meta.crop,[cx,cy]=a.anchor;
 g.save();g.globalCompositeOperation='source-atop';
 if(a.kind==='lantern'){
  const r=w*.42,ry=Math.min(h*.44,r*1.3),hanging=a.meta.mode!=='river';
  const warmth=gradient(g,[cx-r,cy],[cx+r,cy],[[0,'#701d1eac'],[.2,'#ef692c8a'],[.47,'#fff3aab8'],[.79,'#ff973187'],[1,'#721f19bb']]);
  g.fillStyle=warmth;g.fillRect(x,y,w,h);if(hanging)for(let i=-2;i<=2;i++){
   const sx=cx+i*r*.18;g.beginPath();g.moveTo(sx,cy-ry);g.quadraticCurveTo(cx+i*r*.72,cy,sx,cy+ry);g.lineWidth=.49;g.strokeStyle='#863b25c2';g.stroke();}
  for(const side of [-1,1]){g.fillStyle='#793523ad';g.fillRect(cx-.68*r,cy+side*ry*.9-1,1.36*r,1.5);}
  radiance(g,cx,cy+ry*.27,r*.69,ry*.56,'#fff3ac',.86);
 }else if(a.kind==='bell'){
  const f=gradient(g,[x,y],[x+w,y],[[0,'#051521ba'],[.22,'#4ea88779'],[.37,'#d4c1798c'],[.55,'#9b672738'],[.76,'#042326a2'],[1,'#fbe39b89']]);g.fillStyle=f;g.fillRect(x,y,w,h);
  for(let i=0;i<4;i++){
   const yy=cy+a.meta.height*(.36+.114*i);
   for(const d of [-1,1])for(let k=1;k<=3;k++){
    const xx=cx+d*(.075*k*w+1.3);oval(g,xx,yy,2.54,2.8,'#183733');oval(g,xx-.5,yy-.7,1.85,2,'#b79249');oval(g,xx-1,yy-1.45,1,.83,'#fef2ae');
   }
  }
 }else if(a.kind==='sail'){
  // Brushed silk gores are drawn before the strips are bent by the wind.
  // Stagger the panel widths and let the cloth billow from the luff to the leech.
  g.fillStyle=gradient(g,[x,y],[x+w,y+h*.12],[[0,'#10476e47'],[.27,'#2478a718'],[.58,'#fff1be30'],[1,'#173c6d51']]);g.fillRect(x,y,w,h);
  for(let i=0;i<6;i++){
   const u=x+i*w/6,gr=gradient(g,[u,y],[u+w/6,y],[[0,'#10366b0f'],[.21,'#18446c18'],[.59,'#ffefc21b'],[1,'#10366b0f']]);
   g.fillStyle=gr;g.fillRect(u,y,w/6+.2,h);
   g.beginPath();g.moveTo(u,y);g.bezierCurveTo(u-10,y+h*.2,u-20,y+h*.59,u+12,y+h);g.strokeStyle='#23538535';g.lineWidth=.74;g.stroke();
  }
  for(let i=0;i<130;i++){const yy=y+h*hash(i*4+57),xx=x+w*hash(i*4+9);line(g,[[xx,yy],[xx+3,yy-.25]],'#001f53',.47,.23);}
 }else if(a.kind==='boat'||a.kind==='cycle'||a.kind==='train'){
  g.fillStyle=ramp(g,y,y+h,'#fff7d182','#ddd3a913','#1540612b','#0416298a');g.fillRect(x,y,w,h);
  if(a.kind==='boat')for(let i=0;i<5;i++){
   g.beginPath();g.moveTo(x,cy+i*2);g.quadraticCurveTo(cx,cy+h*.19+i*2,x+w,cy-h*.04+i*2);g.strokeStyle=i%2?'#f6ce7ca9':'#04293ca6';g.lineWidth=1;g.stroke();
  }
  if(a.kind==='train'){
   for(let k=0;k<4;k++){const xx=x+108+k*126,yy=627+Math.max(0,k*15-16);g.fillStyle='#2542559e';g.fillRect(xx,yy,2,47);g.fillStyle='#e4ece3';g.fillRect(xx+2,yy,1.1,47);}
   for(let q=0;q<24;q++){const xx=1157+20*q,yy=655-8*Math.sin(q*.199)+Math.max(0,q-15)*2.8;oval(g,xx,yy+4,.94,.72,'#ffc996');}
  }
 }else if(a.kind==='water'||a.kind==='reflection'||a.kind==='cloud'||a.kind==='grass'){
  const body=a.kind==='cloud'?'#ffe9a0':'#b8dfdc';
  g.fillStyle=ramp(g,y,y+h,body+'42',body+'13','#12313960');g.fillRect(x,y,w,h);
 }g.restore();
}
function emulsion(c:any,id:string,kind:string,source:any){
 const g=c.getContext('2d'),w=c.width,h=c.height,im=g.getImageData(0,0,w,h),v=im.data,step=w*4;
 const pigment=kind==='far'?.34:kind==='near'?.74:kind==='mid'?.87:1;
 const seed=id.split('').reduce((a,b)=>a*19+b.charCodeAt(0),0)>>>0;let rng=seed;
 const next=()=>{rng=(Math.imul(rng,1664525)+1013904223)>>>0;return rng/4294967296};
 const src=new Uint8ClampedArray(v);let painted=0;
 const warm=['tang','dawn','bronze','yuan','qin','phil'].includes(id),cool=['today','modern','song','ming','wei'].includes(id);
 const pat=Float32Array.from({length:4096},()=>next()-.5);
 function grain(x:number,y:number){const a=Math.floor(x),b=Math.floor(y),p=x-a,q=y-b,k=(a+b*64)&4095;return mix(mix(pat[k],pat[(k+1)&4095],p),mix(pat[(k+64)&4095],pat[(k+65)&4095],p),q);}
 const bright=(idx:number)=>src[idx+3]<100?24:src[idx]*.32+src[idx+1]*.55+src[idx+2]*.13;
 for(let y=0,k=0;y<h;y++)for(let x=0;x<w;x++,k+=4){
  const alpha=src[k+3];if(!alpha)continue;painted++;
  const L=bright(k),X=x>1&&x<w-2?8:0,Y=y>1&&y<h-2?step*2:0;
  const bevel=clamp((bright(k+X+Y)-bright(k-X-Y))*.135,-19,18);
  const fiber=grain(x*.088,y*.079)*8+grain(x*.034,y*.103)*10+(next()-.5)*7;
  const sky=kind==='far'&&y<550,shade=sky?.35:1,contrast=(L-124)*.11;
  const lift=(contrast+fiber*shade+bevel*shade)*pigment;
  v[k]=src[k]+lift+pigment*((src[k]-L)*.16+(warm?4:cool?-4:0));
  v[k+1]=src[k+1]+lift+pigment*((src[k+1]-L)*.13-1);
  v[k+2]=src[k+2]+lift+pigment*((src[k+2]-L)*.17+(cool?4:warm?-4:1));
 }
 assert(painted>0,source+' no opaque pixels');g.putImageData(im,0,0);return painted;
}
for(const [id,scene]of Object.entries(scenes) as any){
 if(targets.length&&!targets.includes(id))continue;
 const rows:any[]=[];const write=async (c:any,key:string,kind:string)=>{
  const occupied=emulsion(c,id,kind,key),bytes=c.encodeSync('webp',c.width>1800?89:96);const im=await loadImage(bytes);assert.equal(im.width,c.width);assert.equal(im.height,c.height);
  const src=c.getContext('2d'),mask=src.getImageData(0,0,c.width,c.height).data;src.clearRect(0,0,c.width,c.height);src.drawImage(im,0,0);const verify=src.getImageData(0,0,c.width,c.height).data;
  let changed=0;for(let i=3;i<mask.length;i+=4)if(mask[i]!==verify[i])changed++;
  assert.equal(changed,0,key+' decoded mask');writeFileSync(root+key+'.webp',bytes);rows.push({key,kind,occupied,width:c.width,height:c.height,bytes:bytes.length,changed});
 };
 for(const kind of ['far','mid','near','occlusion']){
  if(!scene[kind])continue;const key=id+'-'+kind,c=createCanvas(1920,1080),b=c.getContext('2d');
  const original=await loadImage(readFileSync('reports/art/svg/'+key+'.svg'));b.drawImage(original,0,0);const mask=b.getImageData(0,0,1920,1080).data;let empty=true;
  for(let i=3;i<mask.length;i+=4)if(mask[i]){empty=false;break;}
  if(empty){console.log('transparent source retained:',key);continue;}
  await write(c,key+'-0',kind);
 }
 for(const [i,a]of scene.actors.entries()){
  if(!a.image)continue;
  const key=id+'-actor-'+i,[x,y,w,h]=a.meta.crop,z=Math.max(w,h)>770?1:Math.max(w,h)>180?2:4;
  const c=createCanvas(w*z,h*z),b=c.getContext('2d');b.lineJoin='round';b.lineCap='round';
  const src=readFileSync('reports/art/svg/'+key+'.svg','utf8').replace(/<svg[^>]*>/,`<svg xmlns="http://www.w3.org/2000/svg" width="${w*z}" height="${h*z}" viewBox="${x} ${y} ${w} ${h}">`);
  if(a.kind==='person'){
   const ax=a.anchor[0]-x,ay=Math.min(h-1,a.anchor[1]-y),height=Math.min(ay-1,a.meta.height||h-2);
   b.save();b.scale(z,z);b.translate(ax,ay);b.scale(Math.min(1,(w-1)/(.44*height)),1);
   r7Person(b,0,0,0,id,'stand',i*1.65,height,true);b.restore();
  }else{
   b.drawImage(await loadImage(Buffer.from(src)),0,0);b.save();b.scale(z,z);b.translate(-x,-y);details(b,a,id,i);b.restore();
  }
  await write(c,key,a.kind);
 }
 console.log(id,rows.length,'images',Math.round(rows.reduce((s,v)=>s+v.bytes,0)/1024),'KiB');
}
