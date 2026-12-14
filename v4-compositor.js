/* V4 compositing: independent layer state, keyframes, bounded effect routing. */
(function(root){'use strict';
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const blends=new Set(['source-over','screen','multiply','overlay','soft-light','hard-light','lighten','darken','difference','exclusion','lighter']);
function ease(t,m){t=clamp(t);return m==='step'?0:m==='smooth'?t*t*(3-2*t):m==='ease-in'?t*t:m==='ease-out'?1-(1-t)*(1-t):t;}
function keyframe(points,t,fallback){if(!Array.isArray(points)||!points.length)return fallback;const p=points.filter(x=>Number.isFinite(x.time)&&Number.isFinite(x.value)).slice().sort((a,b)=>a.time-b.time);if(!p.length)return fallback;if(t<=p[0].time)return p[0].value;if(t>=p.at(-1).time)return p.at(-1).value;for(let i=1;i<p.length;i++)if(t<=p[i].time){let a=p[i-1],b=p[i],q=ease((t-a.time)/Math.max(1e-9,b.time-a.time),a.easing);return a.value+(b.value-a.value)*q;}return fallback;}
function presetAt(layer,t){const p=layer.preset;if(!p)return null;const settings={...p.settings};for(const k of ['intensity','speed','density','size','opacity','glow'])if(layer.keyframes?.[k])settings[k]=clamp(keyframe(layer.keyframes[k],t,settings[k]??50),0,100);return {...p,settings};}
function route(ctx,p,t,src,extra={}){if(!p)return 'none';if(p.kind==='audio'||p.kind==='ai'&&p.mode==='external')return 'not-visual';if(extra.environment!==false&&root.GoldPhysics?.render(ctx,p,t,src,extra))return 'v4-physics';if(extra.environment!==false&&root.GoldAtmosphere?.render(ctx,p,t,src,extra))return 'v4-atmosphere';if(extra.environment!==false&&root.GoldOptics?.render(ctx,p,t,src,extra))return 'v4-optics';if(root.Gold3D?.render(ctx,p,t,src,extra))return 'v4-3d';if(extra.gpu!==false&&root.GoldGPU?.render(ctx,p,t,src,extra))return 'webgl2';if(root.GoldPro?.render(ctx,p,t,src,extra))return 'canvas-pro';if(root.GoldTrack?.render(ctx,p,t,src,extra))return 'tracked';if(root.GoldExtra?.render(ctx,p,t,src,extra))return 'canvas-extra';root.AdvancedFX.render(ctx,p,t,src,extra);return 'canvas-fallback';}
function canvas(){return document.createElement('canvas');}
function size(c,w,h){if(c.width!==w||c.height!==h){c.width=w;c.height=h;}return c.getContext('2d');}
function reset(c,w,h){c.setTransform(1,0,0,1,0,0);c.globalAlpha=1;c.globalCompositeOperation='source-over';c.filter='none';c.clearRect(0,0,w,h);}
class Compositor{
 constructor({maxLayers=8}={}){this.maxLayers=clamp(maxLayers,1,16);this.input=canvas();this.output=canvas();this.states=new Map();}
 clear(){this.states.clear();}
 render(target,source,layers,time,extra={}){
  if(!Number.isFinite(time)||!Array.isArray(layers)||layers.length>this.maxLayers)throw Error('Invalid time or layer count');
  const ids=layers.map(l=>l.id);if(ids.some(x=>typeof x!=='string'||!x)||new Set(ids).size!==ids.length)throw Error('Layers need unique IDs');
  for(const id of this.states.keys())if(!ids.includes(id))this.states.delete(id);
  const w=target.canvas.width,h=target.canvas.height,ic=size(this.input,w,h),oc=size(this.output,w,h);reset(ic,w,h);ic.drawImage(source,0,0,w,h);
  const results=[];
  for(const layer of layers){const start=Number(layer.start??0),end=Number(layer.end??Infinity);if(layer.enabled===false||time<start||time>end)continue;
   const local=time-start,opacity=clamp(keyframe(layer.keyframes?.layerOpacity,local,layer.opacity??1));if(!opacity)continue;
   let state=this.states.get(layer.id);if(!state||state.presetId!==layer.preset?.id||local<state.last){state={presetId:layer.preset?.id,last:local,fx:{}};this.states.set(layer.id,state);}state.last=local;
   const p=presetAt(layer,local);reset(oc,w,h);oc.drawImage(this.input,0,0);
   let backend;
   if(layer.asset){const aw=layer.asset.videoWidth||layer.asset.naturalWidth||layer.asset.width,ah=layer.asset.videoHeight||layer.asset.naturalHeight||layer.asset.height;if(!aw||!ah)continue;reset(oc,w,h);const fit=layer.fit==='cover'?Math.max(w/aw,h/ah):Math.min(w/aw,h/ah),dw=aw*fit,dh=ah*fit;oc.drawImage(layer.asset,(w-dw)/2,(h-dh)/2,dw,dh);backend='asset';}
   else backend=route(oc,p,local,this.input,{...extra,...layer.extra,state:state.fx});
   if(backend==='not-visual'||backend==='none')continue;
   if(layer.mask){oc.save();oc.globalCompositeOperation='destination-in';oc.drawImage(layer.mask,0,0,w,h);oc.restore();}
   ic.save();ic.globalAlpha=opacity;ic.globalCompositeOperation=blends.has(layer.blend)?layer.blend:'source-over';ic.drawImage(this.output,0,0);ic.restore();results.push({id:layer.id,backend});
  }
  target.save();target.globalAlpha=1;target.globalCompositeOperation='copy';target.drawImage(this.input,0,0,w,h);target.restore();return results;
 }
}
root.GoldV4={Compositor,route,keyframe,presetAt,blends};})(globalThis);
