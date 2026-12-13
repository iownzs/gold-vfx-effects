/* V3 supplemental rendering: temporal sampling, true frame hold, optical and shape VFX. */
(function(root){'use strict';
const TAU=2*Math.PI,clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),fract=x=>x-Math.floor(x),hash=(i,k=0)=>fract(Math.sin(i*127.1+k*311.7)*43758.5453);
let layer,trail;function buffer(c,w,h){c??=document.createElement('canvas');if(c.width!==w||c.height!==h){c.width=w;c.height=h;}return c;}
function supports(p){return !!p&&(p.kind==='legacy_vfx'||p.kind==='motion'&&p.mode==='freeze');}
function render(c,p,t,src,extra={}){if(!supports(p))return false;const w=c.canvas.width,h=c.canvas.height,s=p.settings||{},v=p.variant||0,m=p.mode,a=clamp((s.intensity??75)/100)*clamp((s.opacity??85)/100),z=.4+(s.size??40)/100,rate=.25+(s.speed??50)/35,time=t*rate,col=/^#[0-9a-f]{6}$/i.test(s.color)?s.color:'#eab94f',density=clamp((s.density??60)/100),glow=clamp((s.glow??65)/100);if(a===0)return true;
if(m==='freeze'&&p.kind==='motion'){const st=extra.state||{},period=[.16,.34,.65][v]||.34,q=Math.floor(time/period);if(!st.hold||st.hold.width!==w||st.hold.height!==h||st.holdTick!==q){st.hold=buffer(st.hold,w,h);st.hold.getContext('2d').drawImage(src,0,0,w,h);st.holdTick=q;}c.save();c.globalAlpha=a;c.drawImage(st.hold,0,0);c.restore();return true;}
const optical=['flare','anamorphic','leak','burn','solar','orb','rays','sweep','bokeh','aurora','nebula','galaxy','metal','wave','shock','portal','magic','ring','plasma','power'];
const burst=['burst','confettiburst','heartburst','fireworks','splash','glass','debris','pixel','disintegrate','dissolve','explosion','smokeburst'];
const falling=['fall','leaf','petal','flower','feather','butterfly','confetti','streamer','digital','drops','bubble','heart','balloon','star','shoot','warp','vortex','trail','holo','smokevortex','bolt','stormbolt','flash','arc','border'];
const u=Math.min(w,h),cx=w/2,cy=h/2;
function soft(x,y,r,color,alpha){if(r<=0)return;const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,'transparent');c.globalAlpha=clamp(alpha);c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);}
c.save();
if(optical.includes(m)){
 let x=w*(.5+.37*Math.sin(time*.43)),y=h*(.43+.21*Math.cos(time*.31)),r=u*.35*z;
 c.globalCompositeOperation='screen';
 if(['flare','anamorphic','leak','burn','solar','orb','bokeh'].includes(m)){if(['solar','orb'].includes(m)){x=cx;y=cy;}if(m==='leak'||m==='burn'){x=w*.08;y=h*.53;r*=2.7;}soft(x,y,r,col,a*.85);soft(x,y,r*.12,'#fff',a*.85);if(m==='flare'||m==='anamorphic'){const g=c.createLinearGradient(0,y-r*.04,0,y+r*.04);g.addColorStop(0,'transparent');g.addColorStop(.5,col);g.addColorStop(1,'transparent');c.fillStyle=g;c.globalAlpha=a*.6;c.fillRect(0,y-r*.04,w,r*.08);for(let i=1;i<=7;i++){const k=i*.28;soft(x+(cx-x)*k,y+(cy-y)*k,r*(.06+.035*i),i%2?'#9bb9ff':col,a*.22);}}if(m==='bokeh')for(let i=0;i<Math.ceil(12+density*36);i++)soft(fract(hash(i)+time*.014)*w,hash(i,2)*h,r*(.12+.35*hash(i,3)),col,a*.23);}
 else if(['rays','sweep'].includes(m)){c.translate(x,0);for(let i=0;i<18;i++){let q=i*.14+time*.1;c.rotate(.012);let g=c.createLinearGradient(0,0,Math.cos(q)*w,Math.sin(q)*h*2);g.addColorStop(0,col);g.addColorStop(1,'transparent');c.fillStyle=g;c.globalAlpha=a*.055;c.beginPath();c.moveTo(0,0);c.lineTo(Math.cos(q-.04)*w,Math.sin(q-.04)*h*2);c.lineTo(Math.cos(q+.04)*w,Math.sin(q+.04)*h*2);c.fill();}}
 else if(['aurora','nebula','galaxy'].includes(m)){for(let i=0;i<30;i++){let q=i/30,x2=w*q,y2=h*(.38+Math.sin(q*8+time*.4)*.12);soft(x2,y2,r*.6,i%3===0?'#6d70ef':col,a*.11);}}
 else{for(let i=0;i<7;i++){let q=fract(i/7+time*.3),rr=u*(.04+.58*q)*z;c.globalAlpha=a*(1-q)*.65;c.strokeStyle=col;c.lineWidth=Math.max(1,u*.006*(1-q));c.shadowColor=col;c.shadowBlur=u*.018*glow;c.beginPath();c.ellipse(cx,cy,rr,rr*(m==='wave'?.35:.88),time*.2,0,TAU);c.stroke();}}
}
// Use the original distinctive shape trajectories and add bounded temporal supersampling.
// Source-dependent disintegration and distortions retain the original pixels instead of black tiles.
c.restore();
layer=buffer(layer,w,h);const lc=layer.getContext('2d');lc.clearRect(0,0,w,h);
const samples=optical.includes(m)?1:3;const sourceDependent=['pixel','disintegrate','dissolve','shock','metal'].includes(m);
for(let j=0;j<samples;j++){lc.clearRect(0,0,w,h);if(sourceDependent)lc.drawImage(src,0,0,w,h);VFXEngine.render(lc,p,Math.max(0,t-j*.026),src);c.save();c.globalAlpha=(optical.includes(m)?.42:1)/samples*(j===0?1:.8);c.globalCompositeOperation='source-over';c.drawImage(layer,0,0);c.restore();}
if(burst.includes(m)||falling.includes(m)){c.save();c.globalCompositeOperation='screen';const n=Math.floor(6+density*25);for(let i=0;i<n;i++){let life=fract(hash(i,9)+time*(.18+hash(i,8)*.36)),ang=hash(i,4)*TAU,dist=u*life*.7;let px=burst.includes(m)?cx+Math.cos(ang)*dist:fract(hash(i,3)+time*.018)*w,py=burst.includes(m)?cy+Math.sin(ang)*dist+life*life*u*.1:fract(hash(i,2)+time*.06)*h;soft(px,py,Math.max(2,u*.018*z),col,a*glow*.18*(1-life));}c.restore();}
return true;}
root.GoldExtra={supports,render};})(globalThis);
