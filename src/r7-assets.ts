// Bind the independently painted R7 WebPs to the source art without rescaling
// any authored box, pivot, wheel radius or scene coordinate.
export function attachR7Assets(source:any){
 if(source.r7Schema===1)throw Error('Bind the scene art before transferring the lamp');
 for(const [id,value] of Object.entries(source.scenes)){
  const scene=value as any;
  for(const key of ['far','mid','near','occlusion'])if(scene[key])scene[key]='./assets/r7/'+id+'-'+key+'-0.webp';
  for(const [index,actor] of scene.actors.entries())if(actor.image){
   actor.image='./assets/r7/'+id+'-actor-'+index+'.webp';
   actor.meta={...actor.meta,originId:actor.id,originIndex:index,surfaceEdition:7};
  }
 }
 for(const [id,value] of Object.entries(source.heroes)){
  const h=value as any;h.surfaceEdition=7;
  // The full-body plates are source material only; R7 renders the separate, articulated rig pieces.
  delete h.body;delete h.front;
  for(const [i,asset] of h.rigSVG.entries())asset.image=`./assets/r7/${id}-rig-${i}.webp`;
  for(const [i,asset] of h.wheels.entries())asset.image=`./assets/r7/${id}-wheel-${i}.webp`;
 }
 return source;
}
