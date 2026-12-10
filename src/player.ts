import {render,wanted,visible,SCENES,PRE,DURATION,lyrics} from './renderer';
const $=(id:string)=>document.getElementById(id) as any;
const canvas=$('film'),g=canvas.getContext('2d',{alpha:false}),audio:HTMLAudioElement=$('song');
const source=JSON.parse($('art-data').textContent),loaded:any={scenes:{},heroes:{},thumbs:{}},pending=new Map<string,Promise<void>>();
let ready=false,playing=false,buffering=false,bufferAt=0,t=0,base=0,start=0,raf=0,seekToken=0,muted=false;
const metrics:any={frames:0,totalMs:0,maxMs:0,buffers:[],loads:[],errors:[],ended:false};
const fmt=(n:number)=>Math.floor(n/60).toString().padStart(2,'0')+':'+Math.floor(n%60).toString().padStart(2,'0');
const image=(url:string)=>new Promise<HTMLImageElement>((resolve,reject)=>{const im=new Image();im.onload=()=>resolve(im);im.onerror=()=>reject(new Error('绘画素材加载失败'));im.src=url;});
function featherLayer(im:HTMLImageElement,meta:any){if(!meta?.left&&!meta?.right)return im;const c=document.createElement('canvas');c.width=1920;c.height=1080;const gg=c.getContext('2d')!;gg.drawImage(im,0,0,1920,1080);gg.globalCompositeOperation='destination-in';const gr=gg.createLinearGradient(0,0,1920,0);gr.addColorStop(0,meta.left?'rgba(255,255,255,0)':'white');gr.addColorStop(200/1920,'white');gr.addColorStop(1-200/1920,'white');gr.addColorStop(1,meta.right?'rgba(255,255,255,0)':'white');gg.fillStyle=gr;gg.fillRect(0,0,1920,1080);return c;}
const jsonAsset=async(url:string)=>{const response=await fetch(url);if(!response.ok)throw new Error('Resource failed ('+response.status+'): '+url);return response.json();};
async function prepare(id:string){
 if(id==='default'&&loaded.heroes.default)return;if(source.scenes[id]&&loaded.scenes[id]&&(!source.heroes[id]||loaded.heroes[id]))return;if(pending.has(id))return pending.get(id);
 const job=(async()=>{const st=performance.now();
 if(source.scenes[id]?.__asset){source.scenes[id]=await jsonAsset(source.scenes[id].__asset);}
 if(source.heroes[id]?.__asset){source.heroes[id]=await jsonAsset(source.heroes[id].__asset);}
 if(source.scenes[id]&&!loaded.scenes[id]){const s=source.scenes[id];const [far,mid,near]=await Promise.all([image(s.far),image(s.mid),image(s.near)]);const actors=await Promise.all((s.actors||[]).map(async(a:any)=>({...a,image:a.image?await image(a.image):null})));const occlusion=s.occlusion?await image(s.occlusion):null;const continuation=s.continuation?await image(s.continuation):null;loaded.scenes[id]={...s,far:featherLayer(far,s.feather),mid:featherLayer(mid,s.feather),near:featherLayer(near,s.feather),actors,occlusion,continuation};}
 if(source.heroes[id]&&!loaded.heroes[id]){const s=source.heroes[id];const wheels=await Promise.all(s.wheels.map(async(w:any)=>({...w,image:await image(w.image)})));const parts=s.parts?await Promise.all(s.parts.map(async(p:any)=>({...p,image:await image(p.image)}))):[];const rigSVG=await Promise.all((s.rigSVG||[]).map(async(p:any)=>({...p,image:await image(p.image)})));loaded.heroes[id]={...s,wheels,parts,rigSVG};}
 metrics.loads.push({id,ms:+(performance.now()-st).toFixed(1)});
 })().catch(e=>{metrics.errors.push(String(e));$('loading-label').textContent='画卷未能展开 · 刷新后重试';throw e;}).finally(()=>pending.delete(id));pending.set(id,job);return job;
}
let prefetchBusy=false;
async function prefetch(T:number){if(prefetchBusy)return;prefetchBusy=true;try{for(const id of wanted(T))await prepare(id);const keep=new Set([...wanted(now()),...need(now()),'default']);for(const id of Object.keys(loaded.scenes))if(!keep.has(id))delete loaded.scenes[id];for(const id of Object.keys(loaded.heroes))if(!keep.has(id))delete loaded.heroes[id];}catch(e){}finally{prefetchBusy=false;}}
function need(T:number){return [...new Set(['default',...visible(T)])];}
function isReady(T:number){return need(T).every(id=>(!source.scenes[id]||loaded.scenes[id])&&(!source.heroes[id]||loaded.heroes[id]));}
function state(){return {ready,playing,buffering,time:now(),lastDraw:t,audioTime:audio.currentTime,duration:DURATION,loaded:Object.keys(loaded.scenes)};}
function now(){if(!playing)return t;if(buffering)return bufferAt;const dt=base+(performance.now()-start)/1000;if(dt>=PRE&&!audio.paused)return PRE+audio.currentTime;return dt;}
function draw(T:number){const st=performance.now();render(g,T,loaded);const ms=performance.now()-st;metrics.frames++;metrics.totalMs+=ms;metrics.maxMs=Math.max(metrics.maxMs,ms);t=T;$('seek').value=String(T);$('seek').style.setProperty('--p',(T/DURATION*100)+'%');$('time').textContent=fmt(T)+' / '+fmt(DURATION);}
function ui(){$('play').textContent=playing?'Ⅱ':'▷';$('play').setAttribute('aria-label',playing?'暂停':'播放');$('stage').classList.toggle('playing',playing);$('start').hidden=!ready||playing||(t>.2&&t<DURATION-.1);$('start-label').textContent=t>DURATION-.1?'再行一程':'开卷 · 聆听';}
const sounds=[.8,7.1,PRE+23.82,PRE+82.66,PRE+155.48,PRE+229],played=new Set<number>();let ac:AudioContext|null=null;
function chime(k:number){if(muted)return;try{if(!ac)ac=new AudioContext();if(ac.state==='suspended')ac.resume();const now=ac.currentTime;for(const [j,f] of [220,440,660].entries()){const osc=ac.createOscillator(),gain=ac.createGain();osc.type='sine';osc.frequency.value=f*(k%2?1.12:1);gain.gain.setValueAtTime(.0001,now);gain.gain.exponentialRampToValueAtTime(.035/(j+1),now+.035);gain.gain.exponentialRampToValueAtTime(.0001,now+2.4);osc.connect(gain).connect(ac.destination);osc.start();osc.stop(now+2.5);}}catch(e){}}
function audioSync(T:number){if(T<PRE||!playing||buffering)return;if(audio.paused){audio.currentTime=Math.max(0,T-PRE);audio.play().catch(e=>{pause();metrics.errors.push('audio: '+String(e));$('status').textContent='点击播放，继续聆听';$('status').hidden=false;});}}
function loop(){raf=0;if(!playing)return;let T=Math.min(DURATION,now());prefetch(T);
 if(!isReady(T)){
  if(!buffering){bufferAt=T;buffering=true;audio.pause();metrics.buffers.push({at:T,start:performance.now()});$('status').hidden=false;$('status').textContent='展卷中';}
  Promise.all(need(T).map(prepare)).catch(()=>{});raf=requestAnimationFrame(loop);return;
 }
 if(buffering){T=bufferAt;buffering=false;base=T;start=performance.now();$('status').hidden=true;const b=metrics.buffers.at(-1);if(b&&!b.ms)b.ms=performance.now()-b.start;}
 if(T>=DURATION-.015){playing=false;audio.pause();metrics.ended=true;draw(DURATION);ui();return;}
 audioSync(T);for(let i=0;i<sounds.length;i++)if(T>=sounds[i]&&T<sounds[i]+.15&&!played.has(i)){played.add(i);chime(i);}
 draw(T);raf=requestAnimationFrame(loop);
}
function play(){if(!ready)return;if(t>=DURATION-.1){t=0;audio.currentTime=0;}base=t;start=performance.now();playing=true;buffering=false;metrics.ended=false;played.clear();sounds.forEach((s,i)=>{if(s<t-.05)played.add(i);});audioSync(t);ui();if(!raf)raf=requestAnimationFrame(loop);}
function pause(){if(playing)t=Math.min(DURATION,now());playing=false;audio.pause();if(raf)cancelAnimationFrame(raf);raf=0;buffering=false;$('status').hidden=true;ui();if(isReady(t))draw(t);}
async function seek(T:number){const token=++seekToken;T=Math.min(DURATION,Math.max(0,T));audio.pause();buffering=false;t=T;base=T;start=performance.now();audio.currentTime=Math.max(0,T-PRE);played.clear();sounds.forEach((s,i)=>{if(s<T)played.add(i);});
 if(!isReady(T)){$('status').textContent='展卷中';$('status').hidden=false;buffering=playing;bufferAt=T;if(playing)metrics.buffers.push({at:T,start:performance.now(),cause:'seek'});await Promise.all(need(T).map(prepare));if(token!==seekToken)return;if(buffering){const b=metrics.buffers.at(-1);if(b&&!b.ms)b.ms=performance.now()-b.start;}buffering=false;base=T;start=performance.now();$('status').hidden=true;}
 draw(T);ui();prefetch(T);if(playing)audioSync(T);
}
$('play').onclick=()=>playing?pause():play();$('start').onclick=play;canvas.onclick=()=>playing?pause():play();$('seek').oninput=(e:any)=>{seek(Number(e.target.value));};$('mute').onclick=()=>{muted=!muted;audio.muted=muted;$('mute').textContent=muted?'×':'♪';$('mute').setAttribute('aria-label',muted?'恢复声音':'静音');};$('full').onclick=()=>document.fullscreenElement?document.exitFullscreen():$('stage').requestFullscreen();
document.addEventListener('keydown',e=>{if((e.target as HTMLElement).tagName==='INPUT')return;if(e.code==='Space'){e.preventDefault();playing?pause():play();}if(e.key==='ArrowRight'){e.preventDefault();seek(now()+5);}if(e.key==='ArrowLeft'){e.preventDefault();seek(now()-5);}if(e.key.toLowerCase()==='f')$('full').click();if(e.key.toLowerCase()==='m')$('mute').click();});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&playing&&!(window as any).FILM_QA_KEEP_PLAYING)pause();});
async function boot(){audio.volume=.9;await document.fonts.ready;await Promise.all(['pro','default'].map(prepare));await Promise.all(Object.entries(source.scenes).map(async([id,s]:any)=>{if(s.thumb)loaded.thumbs[id]=await image(s.thumb);}));ready=true;$('loader').hidden=true;render(g,9,loaded);ui();prefetch(0);}
(window as any).SCROLL={renderFrame:(T:number)=>render(g,T,loaded),seek,play,pause,status:state,metrics:()=>({...metrics,averageRenderMs:metrics.frames?+(metrics.totalMs/metrics.frames).toFixed(2):0}),resetMetrics:()=>{metrics.frames=0;metrics.totalMs=0;metrics.maxMs=0;metrics.buffers=[];metrics.errors=[];metrics.ended=false;},prepare,assets:loaded,source,chapters:SCENES,lyrics};
boot().catch(e=>console.error(e));
