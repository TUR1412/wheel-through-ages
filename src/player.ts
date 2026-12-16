import {filmPlate,type FilmLayer} from './film-planes';
import {warmCityPaint} from './film-city';
import {render,wanted,visible,SCENES,PRE,DURATION,lyrics} from './renderer';
const $=(id:string)=>document.getElementById(id) as any;
const canvas=$('film'),g=canvas.getContext('2d',{alpha:false}),audio:HTMLAudioElement=$('song');
const source=JSON.parse($('art-data').textContent),loaded:any={scenes:{},heroes:{},thumbs:{}},pending=new Map<string,Promise<void>>();
let ready=false,playing=false,buffering=false,bufferAt=0,t=0,base=0,start=0,raf=0,seekToken=0,muted=false;
const freshStats=()=>({cityTransition:{frames:0,maxRenderMs:0,maxGapMs:0},worstRenderT:-1,worstGapT:-1,frames:0,totalMs:0,maxMs:0,buffers:[] as any[],errors:[] as string[],ended:false,
 rafFrames:0,recoveryFrames:0,largestGapMs:0,largestAVMs:0,firstT:-1,lastT:-1,activeMs:0,byScene:{} as Record<string,number>,gaps:[] as number[]});
const metrics={...freshStats(),loads:[] as {id:string,ms:number}[]};
const fmt=(n:number)=>Math.floor(n/60).toString().padStart(2,'0')+':'+Math.floor(n%60).toString().padStart(2,'0');
const image=(url:string)=>new Promise<HTMLImageElement>((resolve,reject)=>{const im=new Image();im.onload=()=>resolve(im);im.onerror=()=>reject(new Error('绘画素材加载失败'));im.src=url;});
const jsonAsset=async(url:string)=>{const response=await fetch(url);if(!response.ok)throw new Error('章节素材加载失败 ('+response.status+'): '+url);return response.json();};
const isFilm=Boolean((window as any).FILM_MODE);
function browserCanvas(w:number,h:number){const c=document.createElement('canvas');c.width=w;c.height=h;return c;}
function featherLayer(im:HTMLImageElement,meta:any,layer:FilmLayer){
 if(isFilm)return filmPlate(im,layer,browserCanvas);
 if(layer==='continuation'||layer==='occlusion'||(!meta?.left&&!meta?.right))return im;
 const c=browserCanvas(1920,1080),gg=c.getContext('2d')!;gg.drawImage(im,0,0,1920,1080);gg.globalCompositeOperation='destination-in';const gr=gg.createLinearGradient(0,0,1920,0);
 gr.addColorStop(0,meta.left?'rgba(255,255,255,0)':'white');gr.addColorStop(200/1920,'white');gr.addColorStop(1-200/1920,'white');gr.addColorStop(1,meta.right?'rgba(255,255,255,0)':'white');gg.fillStyle=gr;gg.fillRect(0,0,1920,1080);return c;
}
async function prepare(id:string){
 if(id==='default'&&loaded.heroes.default)return;if(source.scenes[id]&&loaded.scenes[id]&&(!source.heroes[id]||loaded.heroes[id]))return;if(pending.has(id))return pending.get(id);
 const job=(async()=>{const st=performance.now();
 if(source.scenes[id]?.__asset){const ref=source.scenes[id];source.scenes[id]={...await jsonAsset(ref.__asset),continuation:ref.continuation,thumb:ref.thumb};}
 if(source.heroes[id]?.__asset)source.heroes[id]=await jsonAsset(source.heroes[id].__asset);
 if(source.scenes[id]&&!loaded.scenes[id]){const s=source.scenes[id];const [far,mid,near]=await Promise.all([image(s.far),image(s.mid),image(s.near)]);const actors=await Promise.all((s.actors||[]).map(async(a:any)=>({...a,image:a.image?await image(a.image):null})));const occlusion=s.occlusion?await image(s.occlusion):null;const continuation=s.continuation?await image(s.continuation):null;loaded.scenes[id]={...s,far:featherLayer(far,s.feather,'far'),mid:featherLayer(mid,s.feather,'mid'),near:featherLayer(near,s.feather,'near'),actors,occlusion:occlusion&&featherLayer(occlusion,s.feather,'occlusion'),continuation:continuation&&featherLayer(continuation,s.feather,'continuation')};}
 if(source.heroes[id]&&!loaded.heroes[id]){const s=source.heroes[id];const body=s.body?await image(s.body):null,front=s.front?await image(s.front):null;const wheels=await Promise.all(s.wheels.map(async(w:any)=>({...w,image:await image(w.image)})));const parts=s.parts?await Promise.all(s.parts.map(async(p:any)=>({...p,image:await image(p.image)}))):[];const rigSVG=await Promise.all((s.rigSVG||[]).map(async(p:any)=>({...p,image:await image(p.image)})));loaded.heroes[id]={...s,body,front,wheels,parts,rigSVG,filmContact:isFilm};}
 metrics.loads.push({id,ms:+(performance.now()-st).toFixed(1)});
 })().catch(e=>{metrics.errors.push(String(e));$('loading-label').textContent='画卷未能展开 · 刷新后重试';throw e;}).finally(()=>pending.delete(id));pending.set(id,job);return job;
}
let prefetchBusy=false,preloadUntil=-1;
function need(T:number){
 const extra=isFilm?[]:(T>200?['epi','dawn','bronze','han','tang','song','ming','today']:[]);
 return [...new Set(['default',...visible(T),...extra])];
}
function isReady(T:number){return need(T).every(id=>(!source.scenes[id]||loaded.scenes[id])&&(!source.heroes[id]||loaded.heroes[id]));}
async function prefetch(T:number){
 if(prefetchBusy||T>=preloadUntil-.75&&T<preloadUntil)return;
 prefetchBusy=true;const ticket=seekToken;preloadUntil=T+.7;
 try{
  for(const id of wanted(T)){if(ticket!==seekToken)break;await prepare(id);}
  if(ticket!==seekToken)return;
  const playhead=now(),keep=new Set([...wanted(playhead),...need(playhead),'default']);
  for(const store of [loaded.scenes,loaded.heroes])for(const id of Object.keys(store))if(!keep.has(id))delete store[id];
 }catch{/* prepare reports the specific fault. Only required assets block playback. */}
 finally{prefetchBusy=false;if(ticket!==seekToken&&ready&&!seeking)void prefetch(t);}
}
let timer=0,serial=0,seeking=false,playTicket=0,audioPending=false,lastTick=-1,previousTime=-1;
function state(){return {ready,playing,buffering,seeking,time:now(),lastDraw:t,audioTime:audio.currentTime,duration:DURATION,loaded:Object.keys(loaded.scenes)};}
function now(){
 if(!playing||seeking)return t;
 if(buffering)return bufferAt;
 const wall=base+(performance.now()-start)/1000;
 if(wall<PRE&&base<PRE)return wall;
 if(audio.ended)return DURATION;
 // Only the introduction follows wall time. Never skip the song's opening if
 // the first animation callback arrived late or the audio is still starting.
 return Math.min(DURATION,PRE+audio.currentTime);
}
function draw(T:number,clock?:'raf'|'timer'){
 const st=performance.now(),frame=render(g,T,loaded),ms=performance.now()-st;
 if(ms>metrics.maxMs)metrics.worstRenderT=T;
 metrics.frames++;metrics.totalMs+=ms;metrics.maxMs=Math.max(metrics.maxMs,ms);
 if(clock){
  if(clock==='timer')metrics.recoveryFrames++;else metrics.rafFrames++;
  if(metrics.firstT<0)metrics.firstT=T;
  metrics.lastT=T;
  const scene=frame.cam.sceneId;
  metrics.byScene[scene]=(metrics.byScene[scene]||0)+1;
  if(previousTime>=0){
   const gap=Math.max(0,(T-previousTime)*1000);
   if(gap>metrics.largestGapMs)metrics.worstGapT=T;
   metrics.largestGapMs=Math.max(metrics.largestGapMs,gap);
   if(isFilm&&T>=146.8&&T<149.5){
    const sample=metrics.cityTransition;sample.frames++;
    sample.maxRenderMs=Math.max(sample.maxRenderMs,ms);sample.maxGapMs=Math.max(sample.maxGapMs,gap);
   }
   const bucket=Math.min(1000,Math.round(gap));metrics.gaps[bucket]=(metrics.gaps[bucket]||0)+1;
  }
  previousTime=T;
  if(T>PRE&&!audio.paused&&!audio.seeking)metrics.largestAVMs=Math.max(metrics.largestAVMs,Math.abs(T-PRE-audio.currentTime)*1000);
 }
 t=T;$('seek').value=String(T);$('seek').style.setProperty('--p',(T/DURATION*100)+'%');$('time').textContent=fmt(T)+' / '+fmt(DURATION);
}
function report(){
 const {gaps,...summary}=metrics;const total=gaps.reduce((x,y)=>x+y,0);let cum=0,p95GapMs=0;
 for(let i=0;i<gaps.length;i++){cum+=gaps[i]||0;if(cum>=total*.95){p95GapMs=i;break;}}
 return {...summary,p95GapMs,averageRenderMs:metrics.frames?+(metrics.totalMs/metrics.frames).toFixed(2):0};
}
function resetMetrics(){Object.assign(metrics,freshStats());previousTime=-1;}
function ui(){$('play').textContent=playing?'Ⅱ':'▷';$('play').setAttribute('aria-label',playing?'暂停':'播放');$('stage').classList.toggle('playing',playing);$('start').hidden=!ready||playing||(t>.2&&t<DURATION-.1);$('start-label').textContent=t>DURATION-.1?'再行一程':'开卷 · 聆听';}
const sounds=[.8,7.1,PRE+23.82,PRE+82.66,PRE+155.48,PRE+229],played=new Set<number>();let ac:AudioContext|null=null;
function chime(k:number){if(muted)return;try{if(!ac)ac=new AudioContext();if(ac.state==='suspended')ac.resume();const now=ac.currentTime;for(const [j,f] of [220,440,660].entries()){const osc=ac.createOscillator(),gain=ac.createGain();osc.type='sine';osc.frequency.value=f*(k%2?1.12:1);gain.gain.setValueAtTime(.0001,now);gain.gain.exponentialRampToValueAtTime(.035/(j+1),now+.035);gain.gain.exponentialRampToValueAtTime(.0001,now+2.4);osc.connect(gain).connect(ac.destination);osc.start();osc.stop(now+2.5);}}catch(e){}}
// One pending draw. Whichever callback wins invalidates its sibling. A visible
// movie may recover if the compositor stalls. Hidden tabs always pause.
function cancelFrame(){
 ++serial;if(raf)cancelAnimationFrame(raf);if(timer)window.clearTimeout(timer);raf=timer=0;
}
function schedule(){
 if(!playing||seeking||raf||timer)return;
 const token=++serial;
 const dispatch=(clock:'raf'|'timer')=>{
  if(token!==serial)return;
  cancelFrame();if(!playing||seeking)return;
  if(document.hidden){pause();return;}
  try{loop(clock);}catch(error){fail(error);}
 };
 raf=requestAnimationFrame(()=>dispatch('raf'));
 if(isFilm){
  const delay=buffering?60:Math.max(6,33.33-(performance.now()-lastTick));
  timer=window.setTimeout(()=>dispatch('timer'),delay);
 }
}
function stopAudio(){++playTicket;audioPending=false;audio.pause();}
function fail(error:unknown){
 playing=false;buffering=false;seeking=false;cancelFrame();stopAudio();
 metrics.errors.push(String(error));console.error(error);ui();$('status').hidden=false;$('status').textContent='播放中断 · 点击继续';
}
function audioSync(T:number){
 if(!playing||buffering||seeking||T<PRE||audioPending||!audio.paused||audio.ended)return;
 const token=++playTicket;audioPending=true;
 if(Math.abs(audio.currentTime-(T-PRE))>.025)audio.currentTime=Math.max(0,T-PRE);
 audio.play().then(()=>{if(token===playTicket)audioPending=false;},err=>{if(token===playTicket&&playing)fail(err);});
}
function loop(clock:'raf'|'timer'){
 const timestamp=performance.now();
 if(isFilm&&lastTick>=0&&timestamp-lastTick<8){schedule();return;}
 if(lastTick>=0)metrics.activeMs+=timestamp-lastTick;
 lastTick=timestamp;
 let T=now();void prefetch(T);
 if(!isReady(T)){
  if(!buffering){
   bufferAt=T;buffering=true;stopAudio();metrics.buffers.push({at:T,start:timestamp});
   $('status').hidden=false;$('status').textContent='展卷中';
   const ticket=seekToken;Promise.all(need(T).map(prepare)).catch(e=>{if(playing&&ticket===seekToken)fail(e);});
  }
  schedule();return;
 }
 if(buffering){T=bufferAt;buffering=false;base=T;start=timestamp;$('status').hidden=true;const b=metrics.buffers.at(-1);if(b)b.ms=timestamp-b.start;}
 if(T>=DURATION-.001){playing=false;stopAudio();draw(DURATION,clock);metrics.ended=true;ui();return;}
 audioSync(T);
 for(let i=0;i<sounds.length;i++)if(T>=sounds[i]&&T<sounds[i]+.15&&!played.has(i)){played.add(i);chime(i);}
 if(Math.abs(T-t)>.0005||previousTime<0)draw(T,clock);
 schedule();
}
function align(T:number){base=T;start=performance.now();lastTick=start;previousTime=-1;played.clear();sounds.forEach((s,i)=>{if(s<T-.05)played.add(i);});}
function play(){
 if(!ready||playing)return;
 if(t>=DURATION-.1){t=0;audio.currentTime=0;}
 playing=true;buffering=false;metrics.ended=false;align(t);ui();
 if(seeking)return;
 if(!isReady(t)){void seek(t);return;}
 $('status').hidden=true;audioSync(t);schedule();
}
function pause(){
 const target=now();playing=false;stopAudio();cancelFrame();buffering=false;$('status').hidden=true;ui();
 if(!seeking&&isReady(target))draw(target);
}
async function seek(T:number){
 if(!Number.isFinite(T))return;
 T=Math.max(0,Math.min(DURATION,T));const ticket=++seekToken;
 cancelFrame();stopAudio();seeking=true;buffering=false;preloadUntil=-1;t=T;metrics.ended=false;
 audio.currentTime=Math.max(0,T-PRE);
 try{
  if(!isReady(T)){$('status').textContent='展卷中';$('status').hidden=false;await Promise.all(need(T).map(prepare));}
  if(ticket!==seekToken)return;
  if(!isReady(T))throw Error('当前镜头未加载完全');
  seeking=false;$('status').hidden=true;align(T);draw(T);ui();void prefetch(T);
  if(playing){audioSync(T);schedule();}
 }catch(e){if(ticket===seekToken)fail(e);}
}
$('play').onclick=()=>playing?pause():play();$('start').onclick=play;canvas.onclick=()=>playing?pause():play();$('seek').oninput=(e:any)=>{seek(Number(e.target.value));};$('mute').onclick=()=>{muted=!muted;audio.muted=muted;$('mute').textContent=muted?'×':'♪';$('mute').setAttribute('aria-label',muted?'恢复声音':'静音');};$('full').onclick=()=>document.fullscreenElement?document.exitFullscreen():$('stage').requestFullscreen();
document.addEventListener('keydown',e=>{if(new URLSearchParams(location.search).get('inspect')==='drive')return;const target=e.target as HTMLElement;if(target.tagName==='SELECT'||target.isContentEditable)return;const scrub=target.id==='seek';if(scrub&&(e.code==='Space'||e.key==='ArrowRight'||e.key==='ArrowLeft'))return;if(e.code==='Space'){e.preventDefault();playing?pause():play();}if(e.key==='ArrowRight'){e.preventDefault();seek(now()+5);}if(e.key==='ArrowLeft'){e.preventDefault();seek(now()-5);}if(e.key.toLowerCase()==='f')$('full').click();if(e.key.toLowerCase()==='m')$('mute').click();});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&playing)pause();});
async function boot(){
 audio.volume=.9;await document.fonts.ready;await Promise.all([...new Set([...need(0),...need(9)])].map(prepare));
 if(!isFilm)await Promise.all(Object.entries(source.scenes).map(async([id,s]:any)=>{if(s.thumb)loaded.thumbs[id]=await image(s.thumb);}));
 if(isFilm){
  const startPaint=performance.now();warmCityPaint(g);
  metrics.loads.push({id:'city-paint',ms:+(performance.now()-startPaint).toFixed(1)});
 }
 render(g,9,loaded);ready=true;$('loader').hidden=true;ui();void prefetch(0);
}
(window as any).SCROLL={renderFrame:(T:number)=>render(g,T,loaded),seek,play,pause,status:state,metrics:report,resetMetrics,prepare,assets:loaded,source,chapters:SCENES,lyrics};
boot().catch(e=>{metrics.errors.push(String(e));$('loading-label').textContent='预览素材加载失败 · 请刷新';console.error(e);});
