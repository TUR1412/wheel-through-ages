import {patchWorkSource} from './asset-normalize';
import {mountDriverBench} from './driver-bench';
import {camera,ride,speed,sceneAt,worldPoint,SCENES} from './world';
(window as any).FILM_DEBUG={camera,ride,speed,sceneAt,worldPoint,scenes:SCENES,version:'1.0.0'};
const el=document.getElementById('art-data')!;el.textContent=JSON.stringify(patchWorkSource(JSON.parse(el.textContent||'{}')));
fetch('./continuations.json').then(r=>r.json()).then(extra=>{const data=JSON.parse(el.textContent||'{}');for(const [id,src] of Object.entries(extra))if(data.scenes[id])data.scenes[id].continuation=src;el.textContent=JSON.stringify(data);return import('./player');}).then(()=>{if(new URLSearchParams(location.search).get('inspect')==='drive'){const start=()=>{if((window as any).SCROLL?.status().ready)mountDriverBench();else requestAnimationFrame(start);};start();}}).catch(e=>console.error(e));
