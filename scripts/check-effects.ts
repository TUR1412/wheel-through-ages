import {createCanvas,GlobalFonts} from '@napi-rs/canvas';import {harness,save} from './render';import {DURATION} from '../src/world';import {BOOKEND_BEATS} from '../src/bookend-cinema';import {writeFileSync,mkdirSync} from 'node:fs';import {createHash} from 'node:crypto';
GlobalFonts.registerFromPath('assets/fonts/film-serif.woff2','FilmSerif');const saveVisuals=process.argv.includes('--visual');if(saveVisuals)mkdirSync('reports/effects',{recursive:true});const a=await harness(),cv=createCanvas(1920,1080),g=cv.getContext('2d'),result:any={beats:BOOKEND_BEATS,stateErrors:[],seek:[],sheets:[]};
mkdirSync('reports/effects',{recursive:true});
const state=()=>{const m=g.getTransform();return JSON.stringify([m.a,m.b,m.c,m.d,m.e,m.f,g.globalAlpha,g.globalCompositeOperation,g.shadowBlur,g.lineWidth]);};
const hash=(bytes:any)=>createHash('sha256').update(bytes).digest('hex');
const times=[.8,5,9,13.8,23.9,29.2,36.2,47,55.5,60,68,74.8,78,82.66,87.06,91,93.16,96.46,98.1,101,108.94,112.65,115.3,119.3,122.5,123.1,127.4,139.1,145.34,155.48,160.5,166.22,170.5,177.4,187,203.1,217,239,DURATION];
const hashes=new Map<number,string>();
for(const T of times){
 await a.at(T);
 g.save();g.translate(13,22);g.rotate(.1);g.globalAlpha=.71;g.globalCompositeOperation='screen';g.lineWidth=2.4;
 const before=state(),frame=a.render(g,T,a.assets),after=state();
 if(frame.mode!=='continuous-film')result.stateErrors.push({T,issue:'R7 film renderer not active',mode:frame.mode});
 if(after!==before)result.stateErrors.push({T,issue:'Canvas state not restored'});
 g.restore();
 a.render(g,T,a.assets);hashes.set(T,hash(g.getImageData(0,0,1920,1080).data));
}
for(const T of [...times].reverse()){
 await a.at(T);a.render(g,T,a.assets);
 const same=hashes.get(T)===hash(g.getImageData(0,0,1920,1080).data);result.seek.push({T,same});
 if(!same)result.stateErrors.push({T,issue:'R7 film frame changed on reverse seek'});
}
if(saveVisuals){
 const groups=[
  ['片头与转章',[.8,5,9,13.8,23.9,29.2,36.2,47,55.5,60,68,74.8]],
  ['唐宋交灯',[78,82.66,87.06,91,93.16,96.46,98.1,101,108.94,112.65,115.3,119.3]],
  ['灯火星河与尾奏',[122.5,127.4,139.1,145.34,155.48,160.5,166.22,170.5,177.4,187,203.1,239]],
 ];
 for(const[name,frames]of groups){const cols=3,cw=640,ch=390,can=createCanvas(cols*cw,Math.ceil(frames.length/cols)*ch+70),cg=can.getContext('2d');cg.fillStyle='#102c37';cg.fillRect(0,0,can.width,can.height);cg.fillStyle='#e9d9b3';cg.font='500 30px FilmSerif';cg.fillText(name,24,46);for(const[i,T]of frames.entries()){await a.at(T);a.render(g,T,a.assets);const x=i%cols*cw,y=70+Math.floor(i/cols)*ch;cg.drawImage(cv,x+4,y,cw-8,338);cg.font='400 17px FilmSerif';cg.fillText('影片 T '+T.toFixed(2)+'s',x+16,y+366);}const path='reports/effects/'+name+'.jpg',bytes=save(can,path,Math.min(can.width,1920),86);result.sheets.push({name,path,bytes,frames:frames.length});}
}
result.passed=result.stateErrors.length===0&&result.seek.every((s:any)=>s.same);
writeFileSync('reports/effects/checks.json',JSON.stringify(result,null,2));
console.log({passed:result.passed,checked:'active R7 continuous-film renderer',frames:times.length,errors:result.stateErrors,sheets:result.sheets,reverseChecks:result.seek.length});
if(!result.passed)process.exitCode=1;
