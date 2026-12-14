/* Bounded low-resolution block-motion estimator and motion-compensated temporal blur.
 * Designed as a preview feature, not dense neural optical flow. */
(function(root){'use strict';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function estimate(previous,current,w,h,{block=8,radius=4}={}){
 if(previous.length!==w*h||current.length!==w*h||w<1||h<1)throw Error('Invalid luma frames');block=clamp(Math.round(block),4,16);radius=clamp(Math.round(radius),1,8);const vectors=[];
 for(let y=0;y<h;y+=block)for(let x=0;x<w;x+=block){const bw=Math.min(block,w-x),bh=Math.min(block,h-y);let best=Infinity,dx=0,dy=0;
  for(let j=-radius;j<=radius;j++)for(let i=-radius;i<=radius;i++){if(x+i<0||y+j<0||x+i+bw>w||y+j+bh>h)continue;let error=0;for(let yy=0;yy<bh;yy+=2)for(let xx=0;xx<bw;xx+=2)error+=Math.abs(current[(y+yy)*w+x+xx]-previous[(y+j+yy)*w+x+i+xx]);error+=.06*(Math.abs(i)+Math.abs(j));if(error<best){best=error;dx=i;dy=j;}}
  vectors.push({x,y,w:bw,h:bh,dx,dy,error:best/Math.max(1,Math.ceil(bw/2)*Math.ceil(bh/2))});
 }return vectors;}
function luma(c){const d=c.getContext('2d').getImageData(0,0,c.width,c.height).data,o=new Float32Array(c.width*c.height);for(let i=0;i<o.length;i++)o[i]=.2126*d[i*4]+.7152*d[i*4+1]+.0722*d[i*4+2];return o;}
const cv=()=>document.createElement('canvas');
class FlowBlur{
 constructor(){this.small=cv();this.previous=cv();this.last=null;this.time=null;}
 clear(){this.last=null;this.time=null;}
 render(target,source,time,{strength=.5,quality='medium'}={}){
 const w=target.canvas.width,h=target.canvas.height,s=Math.min(1,(quality==='low'?48:quality==='high'?96:64)/Math.max(w,h)),sw=Math.max(8,Math.round(w*s)),sh=Math.max(8,Math.round(h*s)),c=this.small;
 if(c.width!==sw||c.height!==sh||this.previous.width!==w||this.previous.height!==h){c.width=sw;c.height=sh;this.previous.width=w;this.previous.height=h;this.clear();}
 const sc=c.getContext('2d',{willReadFrequently:true});sc.drawImage(source,0,0,sw,sh);const next=luma(c);
 if(this.last&&time>this.time&&time-this.time<.25&&strength>0){
  const vec=estimate(this.last,next,sw,sh),sx=w/sw,sy=h/sh;
  target.save();target.globalCompositeOperation='source-over';for(const v of vec){if(v.error>35||Math.abs(v.dx)+Math.abs(v.dy)===0)continue;const x=v.x*sx,y=v.y*sy,bw=v.w*sx,bh=v.h*sy;target.save();target.beginPath();target.rect(x,y,bw,bh);target.clip();for(let i=1;i<=3;i++){const q=i/3;target.globalAlpha=clamp(strength,0,1)*.19*(1-q*.35);target.drawImage(this.previous,-v.dx*sx*(1-q),-v.dy*sy*(1-q));}target.restore();}target.restore();}
 this.previous.getContext('2d').drawImage(source,0,0,w,h);this.last=next;this.time=time;return true;}
}
root.GoldFlow={estimate,FlowBlur};})(globalThis);
