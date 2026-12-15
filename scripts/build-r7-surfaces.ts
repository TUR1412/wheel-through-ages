// Rebuild the published R7 joint, wheel and surface assets from the authored SVG layers.
import {createCanvas,loadImage} from '@napi-rs/canvas';
import {readFileSync,mkdirSync,existsSync,writeFileSync} from 'node:fs';
import {strict as assert} from 'node:assert';
import {creatureProfile} from '../src/creature-profiles';
import {sculpt,portrait} from '../src/surface-detail';
import {detailPlume} from '../src/r7-plumage';
import {detailVehicle,engraveWheel} from '../src/r7-carriage';
const base='assets/r7';
mkdirSync(base,{recursive:true});
const {heroes}=await Bun.file('assets/generated/art.json').json();
// Split the chin along the actual pouch contour. The prior rectangular crop
// contained neck pixels in the moving jaw, especially on the white commuter.
const contours:Record<string,string>={
 default:'M676 245L871 258L888 271L765 325Q695 325 674 266Z',
 dawn:'M663 295L816 315L834 352L739 351Q687 351 662 317Z',
 bronze:'M669 240L849 250L861 267L794 294L711 296L668 260Z',
 qin:'M652 341L814 345L817 359L772 377L689 373L655 348Z',
 tang:'M679 257L859 283L874 320L742 319Q698 312 677 277Z',
 ming:'M653 245L863 259Q796 324 712 296Q665 281 651 246Z',
 modern:'M672 276L865 290Q805 356 733 327Q691 311 670 277Z',
 rep:'M689 270L861 298L790 324L728 308L688 271Z'
};
function separateBill(id:string,part:string,svg:string){
 if(!contours[id]||!['body','jaw'].includes(part))return svg;
 const shape='<path d="'+contours[id]+'"/>';
 const crop=creatureProfile(id).jaw.polygon.map(q=>q.join(',')).join(' ');
 return svg.replaceAll('<polygon points="'+crop+'"/>',shape);
}
const selections=process.argv.slice(2).filter(x=>!x.startsWith('--'));let count=0,volume=0;
for(const [id,hero]of Object.entries(heroes)as [string,any][]){
 if(selections.length&&!selections.includes(id))continue;
 const p=creatureProfile(id),rows:any[]=[];
 for(const [type,assets] of [['rig',hero.rigSVG],['wheel',hero.wheels]] as [string,any[]][]){
  for(const [idx,entry] of assets.entries()){
   const name=`${id}-${type}-${idx}`,isWheel=type==='wheel';const part=isWheel?{...entry,id:name,kind:'wheel'}:entry;
   const path=`reports/art/svg/${name}.svg`;assert(existsSync(path),path);
   const box=isWheel?[-part.r,-part.r,part.r*2,part.r*2]:entry.box;
   const [x,y,w,h]=box,kind=part.kind;
   const z=kind==='eye'?5:kind==='jaw'?3:isWheel?(id==='default'?4:2.5):kind==='body'?2:kind==='wingFeather'&&w*h>59000?1.5:2;
   const W=Math.round(w*z),H=Math.round(h*z);const source=separateBill(id,kind,readFileSync(path,'utf8')).replace(/<svg[^>]*>/,s=>s.replace(/width="[^"]+"/,`width="${W}"`).replace(/height="[^"]+"/,`height="${H}"`));
   const image=await loadImage(Buffer.from(source)),c=createCanvas(W,H),g=c.getContext('2d');
   assert.equal(image.width,W,name);assert.equal(image.height,H,name);g.drawImage(image,0,0,W,H);
   const {alpha,length,tip}=sculpt(g,p,part,box);
   g.save();g.scale(W/w,H/h);g.translate(-x,-y);g.lineJoin='round';g.lineCap='round';g.globalCompositeOperation='source-atop';
   if(kind==='body'||kind==='eye'||kind==='jaw')portrait(g,p,kind);
   else if(isWheel)engraveWheel(g,id,part);
   else if(kind==='chassisBack'||kind==='chassisFront')detailVehicle(g,p,kind,box);
   else detailPlume(g,p,part,box,alpha,tip,length);
   g.restore();
   const dst=g.getImageData(0,0,W,H);let covered=0;for(let i=0;i<alpha.length;i++){dst.data[4*i+3]=alpha[i];if(alpha[i])covered++;}g.putImageData(dst,0,0);
   const bytes=c.encodeSync('webp',isWheel?96:kind==='eye'?100:94);
   const decoded=await loadImage(bytes);g.clearRect(0,0,W,H);g.drawImage(decoded,0,0);const check=g.getImageData(0,0,W,H).data;
   let outside=0,lost=0;for(let i=0;i<alpha.length;i++)if(alpha[i]!==check[4*i+3]){if(alpha[i]<check[4*i+3])outside++;else lost++;}
   assert.equal(lost+outside,0,name+' altered alpha');
   writeFileSync(`${base}/${name}.webp`,bytes);rows.push({name,kind,covered,empty:!covered,W,H,lost,outside,bytes:bytes.length});volume+=bytes.length;count++;
  }
 }
 console.log(id,rows.length,'empty',rows.filter(r=>r.empty).map(r=>r.name).join(','),'KB',Math.round(rows.reduce((n,f)=>n+f.bytes,0)/1024));
}
console.log('Individual work images',count,'bytes',volume);
