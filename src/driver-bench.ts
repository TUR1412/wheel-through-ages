import {drawCreature,sampleCreature} from './creatures';import {DRIVE_NAMES} from './driver-controls';import {creatureProfile} from './creature-profiles';
export async function mountDriverBench(){
 if(new URLSearchParams(location.search).get('inspect')!=='drive')return;
 const api=(window as any).SCROLL;api.pause();const stage=document.getElementById('stage')!,cv=document.getElementById('film') as HTMLCanvasElement,g=cv.getContext('2d')!;
 for(const id of ['bar','start','status','loader']){const el=document.getElementById(id);if(el)el.style.display='none';}
 const bar=document.createElement('div');bar.style.cssText='position:absolute;left:22px;top:20px;display:flex;gap:12px;align-items:center;padding:12px 18px;background:#142f36e8;color:#e6dfc6;border:1px solid #b9b29355;font:14px system-ui;z-index:20';
 const select=document.createElement('select'),play=document.createElement('button'),scrub=document.createElement('input'),back=document.createElement('a');select.style.cssText='font:inherit;background:#dfe4d3;color:#25484e;padding:6px;border:0';play.style.cssText='font:inherit;color:#e6dfc6;background:transparent;border:1px solid #b9b29366;padding:6px 12px;cursor:pointer';scrub.type='range';scrub.min='0';scrub.max='12';scrub.step='.01';scrub.style.width='180px';back.href='./';back.textContent='回到整片';back.style.cssText='color:#e6dfc6;text-decoration:none';
 for(const [id,name] of Object.entries(DRIVE_NAMES)){const option=document.createElement('option');option.value=id;option.textContent=name;select.append(option);}bar.append(select,play,scrub,back);stage.append(bar);
 let current='default',hero:any,T=0,playing=true,last=performance.now(),loading=false;play.textContent='暂停';
 async function choose(id:string){loading=true;await api.prepare(id);current=id;hero=api.assets.heroes[id];T=0;loading=false;}
 select.onchange=()=>{choose(select.value);};play.onclick=()=>{playing=!playing;play.textContent=playing?'暂停':'播放';};scrub.oninput=()=>{T=+scrub.value;playing=false;play.textContent='播放';};cv.onclick=null;
 await choose(new URLSearchParams(location.search).get('hero')||'default');select.value=current;
 function tick(now:number){const dt=Math.min(.05,(now-last)/1000);last=now;if(playing&&!loading)T=(T+dt)%12;scrub.value=String(T);g.setTransform(1,0,0,1,0,0);g.fillStyle='#e7e7d9';g.fillRect(0,0,1920,1080);const grad=g.createLinearGradient(0,0,1920,1080);grad.addColorStop(0,'#eeeee0');grad.addColorStop(1,'#cbd8ce');g.fillStyle=grad;g.fillRect(0,0,1920,1080);
 if(hero&&!loading){const pose={x:1000,y:924,angle:0,distance:T*220,speed:220,scale:1.18,sceneId:current,surface:'road',reaction:{look:.12,wing:.2,lean:.1,effort:.65}};g.strokeStyle='#9ead9c';g.lineWidth=1;g.beginPath();g.moveTo(80,927);g.lineTo(1840,927);g.stroke();drawCreature(g,hero,pose,T);g.fillStyle='#28484e';g.font='500 28px FilmSerif';g.textAlign='left';g.fillText(DRIVE_NAMES[current],105,1030);const s=sampleCreature(hero,pose,T);(window as any).DRIVE_DEBUG={current,T,playing,footError:s.footError,feet:s.legs.map(l=>l.foot),wingTip:s.wingTip};}requestAnimationFrame(tick);}
 requestAnimationFrame(tick);
}
