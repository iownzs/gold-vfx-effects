/* Original Canvas 2D procedural VFX. Public API: VFXEngine.render(ctx, preset, seconds, sourceCanvas). */
(function(root){'use strict';
const tau=2*Math.PI, clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)), fract=x=>x-Math.floor(x), rnd=(i,k=0)=>fract(Math.sin(i*127.1+k*311.7+17.9)*43758.5453);
function render(c,p,time,src){
 if(!p)return; const w=c.canvas.width,h=c.canvas.height,u=Math.min(w,h)/540,s=p.settings||{},v=(k,d)=>clamp(Number(s[k]??d)/100), speed=.15+v('speed',50)*2.4,t=time*speed, a=v('intensity',75)*v('opacity',85), size=(.35+v('size',40)*2)*u, density=v('density',60), glow=v('glow',65), n=Math.round(8+density*190), mode=p.mode, base=s.color||'#ffffff';
 const color=(i=0)=>base==='rainbow'?`hsl(${(i*137.5+20)%360} 90% 65%)`:base; const cx=w/2,cy=h/2;
 c.save(); c.lineCap='round'; c.lineJoin='round';
 function dot(x,y,r,col,alpha=1,soft=false){if(r<=0)return;c.globalAlpha=clamp(a*alpha);c.fillStyle=col;if(soft){const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,'transparent');c.fillStyle=g;}c.beginPath();c.arc(x,y,r,0,tau);c.fill();}
 function line(x,y,xx,yy,col,th=1,alpha=1){c.globalAlpha=clamp(a*alpha);c.strokeStyle=col;c.lineWidth=Math.max(.5,th);c.beginPath();c.moveTo(x,y);c.lineTo(xx,yy);c.stroke();}
 function ring(x,y,r,col,th=1,alpha=1){c.globalAlpha=clamp(a*alpha);c.strokeStyle=col;c.lineWidth=Math.max(.5,th);c.beginPath();c.arc(x,y,Math.max(0,r),0,tau);c.stroke();}
 function soft(x,y,r,col,alpha){c.globalCompositeOperation='screen';dot(x,y,r,col,alpha,true);c.globalCompositeOperation='source-over';}
 function particle(x,y,r,i,alpha=1){if(glow>0)soft(x,y,r*(2+glow*4),color(i),alpha*glow*.6);dot(x,y,r,color(i),alpha);}
 function poly(x,y,r,pts,col,alpha,rot=0){c.globalAlpha=clamp(a*alpha);c.fillStyle=col;c.beginPath();for(let j=0;j<pts;j++){let z=rot+j*tau/pts,rr=j%2&&pts===10?r*.4:r;let X=x+Math.cos(z)*rr,Y=y+Math.sin(z)*rr;j?c.lineTo(X,Y):c.moveTo(X,Y);}c.closePath();c.fill();}
 function heart(x,y,r,i,alpha){c.save();c.translate(x,y);c.scale(r,r);c.globalAlpha=a*alpha;c.fillStyle=color(i);c.beginPath();c.moveTo(0,.9);c.bezierCurveTo(-1.9,-.35,-.8,-1.5,0,-.55);c.bezierCurveTo(.8,-1.5,1.9,-.35,0,.9);c.fill();c.restore();}
 function bolt(x,y,ex,ey,i,alpha=1){let ox=x,oy=y;for(let j=1;j<=12;j++){let q=j/12,nx=x+(ex-x)*q+(rnd(i+j,Math.floor(t*13))-.5)*w*.09*Math.sin(Math.PI*q),ny=y+(ey-y)*q;line(ox,oy,nx,ny,color(i),size*5,alpha*.23);line(ox,oy,nx,ny,'#ffffff',size*1.2,alpha);ox=nx;oy=ny;}}
 function warpSource(kind){if(!src)return;const step=Math.max(3,Math.round(5*u));c.globalAlpha=a;for(let y=0;y<h;y+=step){const d=Math.sin(y/h*24+t*3)*size*(kind==='heat'?12:22)*Math.sin(y/h*Math.PI);c.drawImage(src,0,y,w,Math.min(step,h-y),d,y,w,Math.min(step,h-y));}c.globalAlpha=1;}
 if(['fog','groundfog','smoke','smokeburst','smokevortex','haze','nebula','sand','flame','explosion','power'].includes(mode)){
  for(let i=0;i<Math.round(n*.55);i++){let q=fract(rnd(i,2)+t*(.035+rnd(i,3)*.07)), x=fract(rnd(i,4)+t*.016)*w,y=h*(1-q), rr=(.06+rnd(i,5)*.12)*Math.min(w,h)*size;
   if(mode==='fog'||mode==='haze'||mode==='nebula'){y=rnd(i,6)*h;rr*=1.8;}if(mode==='groundfog')y=h*(.83+.2*rnd(i,6));if(mode==='smokeburst'||mode==='explosion'){let ang=rnd(i,8)*tau;x=cx+Math.cos(ang)*q*w*.45;y=cy+Math.sin(ang)*q*h*.45;rr*=.5+q;}if(mode==='smokevortex'){x=cx+Math.cos(q*tau*2+i)*w*.25*q;y=cy+Math.sin(q*tau*2+i)*h*.3*q;}if(mode==='flame'||mode==='power'){x=cx+(rnd(i,4)-.5)*w*.65*(1-q)+Math.sin(t*4+i)*size*8;y=h-q*h*.55;rr*=1-q*.75;}
   c.globalCompositeOperation=['flame','power','explosion','nebula'].includes(mode)?'screen':'source-over';dot(x,y,rr,color(i),(.05+.1*rnd(i,7))*(1-q*.65),true);if(mode==='flame'&&q<.3)dot(x,y,rr*.55,'#fff4b1',.13,true);
  }c.globalCompositeOperation='source-over';return c.restore();
 }
 if(['bolt','stormbolt','flash','arc','border'].includes(mode)){
  const phase=fract(t*.7), flash=phase<.2?(1-phase/.2):0;if(mode==='flash'||mode==='stormbolt'){c.globalAlpha=a*flash*.45;c.fillStyle=color();c.fillRect(0,0,w,h);}
  if(mode==='bolt'||mode==='stormbolt'){if(flash>0)for(let i=0;i<(mode==='stormbolt'?4:1);i++)bolt(w*(.2+.6*rnd(i,Math.floor(t))),0,w*(.2+.6*rnd(i+7,Math.floor(t))),h*.85,i,flash);}
  if(mode==='arc'||mode==='border'){for(let i=0;i<8;i++){let q=i*tau/8+t*.25,q2=q+.7;if(mode==='border'){let x=i<4?i*w/3:((i-4)*w/3),y=i<4?8:h-8;bolt(x,y,Math.min(w,x+w/3),y,i,.65);}else bolt(cx+Math.cos(q)*w*.29,cy+Math.sin(q)*h*.33,cx+Math.cos(q2)*w*.29,cy+Math.sin(q2)*h*.33,i,.65);}}return c.restore();
 }
 if(['flare','anamorphic','leak','glow','bloom','rays','sweep','prism','burn','solar','orb','blackhole','aurora','caustic','wave','ripple','shock','distort','heat','metal','underwater','magic','portal','plasma','ring'].includes(mode)){
  let X=w*(.5+.34*Math.sin(t*.48)),Y=h*(.35+.18*Math.cos(t*.32)),R=Math.min(w,h)*(.16+.13*size);
  if(['distort','heat','underwater','metal','prism','ripple','shock'].includes(mode))warpSource(mode);
  if(['flare','anamorphic','leak','glow','burn','solar','orb','bloom'].includes(mode)){
   if(mode==='bloom'&&src){c.globalAlpha=a*.6;c.globalCompositeOperation='screen';c.filter=`blur(${Math.max(2,size*9)}px) brightness(1.15)`;c.drawImage(src,0,0,w,h);c.filter='none';c.globalCompositeOperation='source-over';}
   else{if(mode==='glow'||mode==='leak'||mode==='burn')X=w*(.1+.15*Math.sin(t)),Y=h*.42; if(mode==='orb'||mode==='solar')X=cx,Y=cy;soft(X,Y,R*(mode==='leak'||mode==='burn'?2:1),color(),.9);soft(X,Y,R*.23,'#ffffff',.65);if(mode==='flare'||mode==='anamorphic'){line(0,Y,w,Y,color(),size*3,.7);for(let i=0;i<7;i++)soft(X+(cx-X)*i*.55,Y+(cy-Y)*i*.55,R*(.07+i*.045),color(i),.3);}}
  }else if(mode==='rays'||mode==='sweep'||mode==='prism'){for(let i=0;i<14;i++){let ang=mode==='sweep'?Math.sin(t)*.8:i*.12+.4+t*.04;let x=mode==='sweep'?X: w*.12;line(x,0,x+Math.cos(ang)*w,Math.sin(ang)*h*2,color(i),size*(mode==='sweep'?20:8),.075);}}
  else if(['ripple','shock','magic','portal','ring','plasma','blackhole'].includes(mode)){for(let i=0;i<8;i++){let q=fract(i/8+t*.25),rr=mode==='ripple'||mode==='shock'?q*w*.65:R*(.65+q*.8);ring(cx,cy,rr,color(i),size*(1+glow*3),(1-q)*.7);if(['portal','magic','plasma','ring','blackhole'].includes(mode))for(let j=0;j<12;j++){let ang=j*tau/12+t+i*.4;particle(cx+Math.cos(ang)*rr,cy+Math.sin(ang)*rr,size*(1+q),j,.65*(1-q));}}if(mode==='blackhole'){c.globalAlpha=a;c.fillStyle='#05060c';c.beginPath();c.arc(cx,cy,R*.65,0,tau);c.fill();}}
  else if(mode==='aurora'||mode==='wave'||mode==='caustic'||mode==='underwater'||mode==='metal'||mode==='distort'||mode==='heat'){
   if(mode==='underwater'){c.globalAlpha=a*.25;c.fillStyle=color();c.fillRect(0,0,w,h);}for(let i=0;i<12;i++){c.globalAlpha=a*(mode==='aurora'?.08:.12);c.strokeStyle=color(i);c.lineWidth=size*(mode==='aurora'?14:2.5);c.beginPath();for(let x=0;x<=w;x+=6){let y=h*(.15+i*.065)+Math.sin(x/w*7+t+i*.7)*h*.055+Math.sin(x/w*16-t*1.3+i)*h*.02;x?c.lineTo(x,y):c.moveTo(x,y);}c.stroke();}}
  return c.restore();
 }
 // Particle / shape modes, deterministic trajectories with no accumulating state.
 for(let i=0;i<n;i++){
  let q=fract(rnd(i,1)+t*(.045+rnd(i,2)*.15)),x=rnd(i,3)*w,y=rnd(i,4)*h,r=size*(.6+rnd(i,5)*3.3), alpha=.3+.7*rnd(i,6),ang=rnd(i,7)*tau;
  if(['rain','storm','fall','snow','blizzard','hail','leaf','petal','flower','feather','confetti','streamer','digital','drops'].includes(mode)){y=q*h;x=fract(rnd(i,3)+q*(mode==='blizzard'||mode==='storm'?.4:.09))*w;if(['rain','storm'].includes(mode)){line(x,y,x-size*4,y-size*(12+rnd(i,9)*20),color(i),size*.6,alpha*.7);continue;}if(mode==='digital'){c.globalAlpha=a*alpha;c.fillStyle=color(i);c.font=`${Math.max(9,r*3)}px monospace`;c.fillText(String.fromCharCode(0x30a0+Math.floor(rnd(i,Math.floor(t*7))*80)),x,y);continue;}}
  else if(['burst','confettiburst','heartburst','fireworks','splash','glass','debris','pixel','disintegrate','dissolve'].includes(mode)){let rad=q*Math.min(w,h)*.67,ox=mode==='fireworks'?w*(.2+.6*rnd(Math.floor(i/25),Math.floor(t*.4))):cx,oy=mode==='fireworks'?h*.33:cy;x=ox+Math.cos(ang)*rad;y=oy+Math.sin(ang)*rad+q*q*h*.1;alpha*=1-q;}
  else if(['vortex','galaxy','holo','warp','trail','shoot','wind'].includes(mode)){let d=q*Math.min(w,h)*.65; x=cx+Math.cos(ang+t*.6+q*3)*d;y=cy+Math.sin(ang+t*.6+q*3)*d;if(mode==='warp'){line(cx+(x-cx)*.85,cy+(y-cy)*.85,x,y,color(i),r*.5,q);continue;}if(mode==='shoot'||mode==='wind'){line(x,y,x-r*12,y-r*5,color(i),r*.4,alpha);continue;}}
  else if(['ember','bubble','heart','balloon','firefly'].includes(mode)){y=(1-q)*h;x+=Math.sin(t+i)*r*3;}
  else{x=fract(rnd(i,3)+t*.012*(rnd(i,8)-.5))*w;y=fract(rnd(i,4)+t*.018*(rnd(i,9)-.5))*h;}
  if(mode==='pixel'||mode==='disintegrate'||mode==='dissolve'){
   if(src){let sx=Math.floor(rnd(i,10)*w),sy=Math.floor(rnd(i,11)*h),sz=Math.max(2,Math.round(r*2));c.globalAlpha=a*alpha;c.drawImage(src,sx,sy,Math.min(sz,w-sx),Math.min(sz,h-sy),x,y,sz,sz);}else poly(x,y,r,4,color(i),alpha,0);continue;
  }
  if(['bubble','drops'].includes(mode)){ring(x,y,r*2,color(i),size*.65,alpha*.7);dot(x-r*.7,y-r*.8,r*.35,'#ffffff',alpha*.9);}
  else if(['heart','heartburst'].includes(mode))heart(x,y,r*1.7,i,alpha);
  else if(mode==='balloon'){c.save();c.translate(x,y);c.scale(1,1.25);dot(0,0,r*3,color(i),alpha);line(0,r*3,Math.sin(t+i)*r,r*8,'#e5e5e5',.7*u,alpha);c.restore();}
  else if(['leaf','petal','feather','butterfly','flower'].includes(mode)){c.save();c.translate(x,y);c.rotate(t+i);c.globalAlpha=a*alpha;c.fillStyle=color(i);if(mode==='flower'){for(let j=0;j<5;j++)dot(Math.cos(j*tau/5)*r,Math.sin(j*tau/5)*r,r,color(i),alpha);}else if(mode==='butterfly'){let flap=.3+.7*Math.abs(Math.sin(t*8+i));for(let j of [-1,1]){c.beginPath();c.ellipse(j*r*flap,0,r*flap,r*1.5,j*.35,0,tau);c.fill();}}else{c.beginPath();c.ellipse(0,0,r*(mode==='feather'?3:2),r*.7,0,0,tau);c.fill();}c.restore();}
  else if(['confetti','confettiburst','streamer','glass','debris'].includes(mode))poly(x,y,r*1.6,mode==='glass'?3:4,color(i),alpha,t+i);
  else if(['spark','glitter','star','fireworks','firefly'].includes(mode)){particle(x,y,r*.65,i,alpha*(.3+.7*Math.abs(Math.sin(t*3+i))));if(mode==='glitter'||mode==='star'){line(x-r*2,y,x+r*2,y,color(i),.6*u,alpha);line(x,y-r*2,x,y+r*2,color(i),.6*u,alpha);}}
  else if(mode==='bokeh')soft(x,y,r*7,color(i),alpha*.35);
  else if(mode==='hail')dot(x,y,r,color(i),alpha);
  else particle(x,y,r*.7,i,alpha);
 }
 c.restore();
}
root.VFXEngine={render};
})(globalThis);
