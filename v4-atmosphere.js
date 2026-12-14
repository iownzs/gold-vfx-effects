/* Original procedural atmosphere: seeded multi-octave noise, animated advection.
   Small internal raster; not captured footage or a volumetric fluid solver. */
(function(root){'use strict';
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),fract=x=>x-Math.floor(x);
function hash(x,y){let n=Math.imul(x,374761393)+Math.imul(y,668265263)|0;n=Math.imul(n^(n>>>13),1274126177);return ((n^(n>>>16))>>>0)/4294967295;}
function noise(x,y){const X=Math.floor(x),Y=Math.floor(y),fx=fract(x),fy=fract(y),u=fx*fx*(3-2*fx),v=fy*fy*(3-2*fy);const a=hash(X,Y)*(1-u)+hash(X+1,Y)*u,b=hash(X,Y+1)*(1-u)+hash(X+1,Y+1)*u;return a*(1-v)+b*v;}
function fbm(x,y){let n=0,a=.55;for(let j=0;j<5;j++){n+=a*noise(x,y);const u=x*1.7+y*.9;y=-x*.9+y*1.7;x=u;a*=.48;}return n;}
const modes=new Set(['flame','smoke','fog','groundfog','haze','smokeburst','smokevortex','explosion','nebula','power']);
const supports=p=>!!p&&p.kind==='legacy_vfx'&&modes.has(p.mode);
let layer;
function render(c,p,t,src,extra={}){if(!supports(p))return false;const s=p.settings||{},m=p.mode,w=c.canvas.width,h=c.canvas.height,a=clamp((s.intensity??75)/100)*clamp((s.opacity??85)/100),density=clamp((s.density??60)/100),size=.45+clamp((s.size??40)/100)*1.4,glow=clamp((s.glow??65)/100),clock=Math.max(0,t)*(.15+clamp((s.speed??50)/100)*2.2);if(a===0||density===0)return true;
 const max=extra.quality==='high'?256:extra.quality==='low'?96:160,scale=Math.min(1,max/Math.max(w,h)),W=Math.max(1,Math.round(w*scale)),H=Math.max(1,Math.round(h*scale));layer??=document.createElement('canvas');if(layer.width!==W||layer.height!==H){layer.width=W;layer.height=H;}const ctx=layer.getContext('2d'),im=ctx.createImageData(W,H),data=im.data;
 const col=/^#[0-9a-f]{6}$/i.test(s.color||'')?s.color:'#f0aa65',rgb=[1,3,5].map(i=>parseInt(col.slice(i,i+2),16)),fire=['flame','explosion','power'].includes(m),burst=['explosion','smokeburst'].includes(m),phase=fract(clock*.55);
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){const u=(x+.5)/W,v=(y+.5)/H,dx=(u-.5)*w/h,dy=v-.52,r=Math.hypot(dx,dy),q=dy;
 let nx=u*5/size+clock*.23,ny=v*6/size+clock*(fire?1.8:1.05),mask=1;
 if(m==='flame'||m==='power'){mask=clamp((v-.35)*1.9)*clamp(1-Math.abs(dx)*1.3);nx+=Math.sin(v*9+clock*2)*.4;ny+=clock*.8;}
 else if(m==='groundfog'){mask=Math.pow(v,3.1)*1.45;ny=v*4+clock*.2;}
 else if(m==='fog'||m==='haze'){mask=.62;nx=u*3/size+clock*.24;ny=v*3/size+clock*.07;}
 else if(burst){mask=clamp(1-r/Math.max(.04,(.06+phase*.67)*size))*(1-phase);nx+=phase*3;ny+=phase*2;}
 else if(m==='smokevortex'){const a=Math.atan2(dy,dx)+clock*.8;nx=Math.cos(a)*r*8+clock*.17;ny=Math.sin(a)*r*8;mask=clamp(1-r*.9);}
 else if(m==='smoke'){mask=clamp(1-Math.abs(dx)*1.35)*(.55+v*.45);}
 let warp=fbm(nx*.55+5,ny*.55-3),n=fbm(nx+warp*1.6,ny+warp*1.25);
 let alpha=clamp((n-(.48-density*.22))*2.3)*clamp(mask)*a;let light=clamp(.48+n*.85);
 if(fire){alpha*=.85+.15*glow;const hot=clamp((n-.58)*3.5+v*.2);light=.65+hot*.35;for(let k=0;k<3;k++)data[4*(y*W+x)+k]=Math.round(rgb[k]*(1-hot)*light+[255,245,200][k]*hot);}
 else for(let k=0;k<3;k++)data[4*(y*W+x)+k]=Math.round(rgb[k]*light);
 data[4*(y*W+x)+3]=Math.round(clamp(alpha)*255);}
 ctx.putImageData(im,0,0);c.save();c.globalCompositeOperation=fire||m==='nebula'?'screen':'source-over';c.imageSmoothingEnabled=true;c.drawImage(layer,0,0,w,h);c.restore();return true;}
root.GoldAtmosphere={supports,render,noise,fbm};})(globalThis);
