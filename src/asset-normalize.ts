import {sceneById,ride} from './world';
export function patchWorkSource(source:any){if(source.workSchema===1)return source;source.workSchema=1;
 for(const [id,s] of Object.entries(source.scenes) as any){const c=sceneById(id);s.feather={left:c.artX>c.x+1,right:c.artX+1920<c.right-1};}
 const tang=source.scenes.tang,song=source.scenes.song,idx=tang.actors.findIndex((a:any)=>a.meta.handoff);if(idx>=0){const actor=tang.actors.splice(idx,1)[0],old=actor.anchor,newAnchor=[ride(96.6)+145-sceneById('song').artX,692],crop=actor.meta.crop;actor.id='song:lantern:handoff';actor.anchor=newAnchor;actor.meta={...actor.meta,owner:'song',crop:crop?[crop[0]+newAnchor[0]-old[0],crop[1]+newAnchor[1]-old[1],crop[2],crop[3]]:undefined};song.actors.push(actor);}
 return source;
}
