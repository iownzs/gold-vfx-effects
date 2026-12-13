/* V3 typography and shaded 3D mesh projection. Original procedural assets. */
(function(root){'use strict';
const TAU=Math.PI*2,clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));
const supports=p=>!!p&&['text','textanim','three'].includes(p.kind);
function text(c,p,t,extra){const w=c.canvas.width,h=c.canvas.height,s=p.settings||{},v=p.variant||0,m=p.mode,a=clamp((s.opacity??85)/100)*clamp((s.intensity??75)/100),z=.6+(s.size??40)/100,phase=.5-.5*Math.cos(t*(.8+(s.speed??50)/25)*TAU),col=/^#[0-9a-f]{6}$/i.test(s.color)?s.color:'#efc66c';let txt=String(extra.text??'GOLD VFX').slice(0,120),size=h*.12*z,X=w/2,Y=h*.77,sc=1,rot=0,alpha=a;const font=(v===1?900:700)+' '+size+'px '+(m==='retro'?'monospace':'system-ui');
c.save();c.font=font;c.textAlign='center';c.textBaseline='middle';let tw=Math.min(w*.9,c.measureText(txt).width);const anim=p.kind==='textanim';
if(anim){const e=phase*phase*(3-2*phase),dir=v%2?-1:1;
switch(m){case'fade':alpha*=v===1?1-e:e;break;case'slide':if(v>=2)Y+=dir*(1-e)*h*.55;else X+=dir*(1-e)*w*.7;break;case'scale':sc=.2+e*.8;break;case'rotate':rot=dir*(1-e)*Math.PI;sc=.4+.6*e;break;case'type':txt=Array.from(txt).slice(0,Math.ceil(Array.from(txt).length*(v===4?1-e:e))).join('')+(v===3?'|':'');break;case'bounce':Y-=Math.abs(Math.sin(t*4))*h*.12;break;case'wave':Y+=Math.sin(t*5)*h*.06;rot=Math.sin(t*3)*.06;break;case'orbit':X+=Math.cos(t*2)*w*.15;Y+=Math.sin(t*2)*h*.07;break;case'glitch':X+=Math.sin(t*36)*w*.009;break;case'reveal':c.beginPath();c.rect(X-tw/2,Y-size,tw*e,size*2);c.clip();break;}
}
c.translate(X,Y);c.rotate(rot);c.scale(sc,sc);c.globalAlpha=alpha;c.lineJoin='round';c.lineCap='round';c.fillStyle=col;const fill=()=>c.fillText(txt,0,0,w*.9),stroke=()=>c.strokeText(txt,0,0,w*.9);
function grad(stops){const g=c.createLinearGradient(0,-size*.55,0,size*.55);for(const [n,color] of stops)g.addColorStop(n,color);return g;}
if(anim&&m==='glitch'){for(const [x,color] of [[-size*.06,'#00e5ff'],[size*.06,'#ff126b']]){c.save();c.translate(x,0);c.fillStyle=color;fill();c.restore();}}
if(!anim){switch(m){
case'metal':{const palettes=[['#fff7cb','#a76b20','#ffdf91','#492b08','#ffe6a0'],['#ffffff','#607080','#eaf8ff','#29353e','#cad9e6'],['#ffe9e7','#a64b5d','#ffc0b9','#633145','#ffdfcf'],['#fff','#666','#fff','#111','#ddd'],['#e6faff','#627e99','#fff','#253746','#bdd8ef']];const k=palettes[v%5];c.shadowColor='#0009';c.shadowBlur=size*.12;c.shadowOffsetY=size*.06;c.fillStyle=grad([[0,k[0]],[.28,k[1]],[.45,k[2]],[.51,k[3]],[.8,k[4]],[1,k[1]]]);c.strokeStyle=k[0];c.lineWidth=size*.009;stroke();break;}
case'glass':c.fillStyle=grad([[0,'#ffffffd9'],[.27,'#ffffff44'],[.48,col+'88'],[.52,'#15263b55'],[.86,'#ffffff33'],[1,'#ffffffb0']]);c.strokeStyle='#ffffffc0';c.lineWidth=size*.025;c.shadowColor=col;c.shadowBlur=size*.13;stroke();break;
case'neon':for(const k of [0.32,0.15,0.06]){c.strokeStyle=col;c.shadowColor=col;c.shadowBlur=size*k;c.lineWidth=size*.028;stroke();}c.shadowBlur=0;c.fillStyle='#fff';break;
case'gradient':c.fillStyle=grad([[0,'#fff'],[.45,col],[1,v%2?'#5c21a8':'#142c62']]);break;
case'stroke':c.strokeStyle=v===1?'#121216':col;c.lineWidth=size*.09;stroke();c.fillStyle='#fff';break;
case'shadow':c.shadowColor='#000b';c.shadowBlur=size*.14;c.shadowOffsetX=size*(.045+v*.02);c.shadowOffsetY=size*.1;break;
case'retro':for(let i=6;i>0;i--){c.save();c.translate(i*size*.014,i*size*.014);c.fillStyle=i%2?'#ea526f':'#233b76';fill();c.restore();}break;
case'extrude':for(let i=18;i>0;i--){c.save();c.translate(i*size*.012,i*size*.012);c.fillStyle=i%2?'#504333':'#6d573e';fill();c.restore();}c.fillStyle=grad([[0,'#fff'],[.6,col],[1,'#87734c']]);break;
case'banner':c.fillStyle='#10121cce';c.beginPath();c.roundRect(-tw/2-size*.22,-size*.65,tw+size*.44,size*1.3,size*.15);c.fill();c.fillStyle=col;break;
case'plain':if(v===3)c.fillStyle='#fff';break;
}}
fill();c.restore();}
function mesh(c,p,t,src){const w=c.canvas.width,h=c.canvas.height,s=p.settings||{},v=p.variant||0,m=p.mode,alpha=clamp((s.opacity??85)/100)*clamp((s.intensity??75)/100),size=Math.min(w,h)*(.18+(s.size??40)/380),ang=t*(.25+(s.speed??50)/80)*(v%2?-1:1),col=/^#[0-9a-f]{6}$/i.test(s.color)?s.color:'#dfb757',rgb=[1,3,5].map(i=>parseInt(col.slice(i,i+2),16));
const project=([x,y,z])=>{const a=x*Math.cos(ang)-z*Math.sin(ang),b=x*Math.sin(ang)+z*Math.cos(ang),yy=y*Math.cos(.4)-b*Math.sin(.4),zz=y*Math.sin(.4)+b*Math.cos(.4),f=4/(5+zz);return {x:w/2+a*size*f,y:h/2+yy*size*f,z:zz,world:[a,yy,zz]};};
function poly(points,fill,stroke){c.beginPath();points.forEach((q,i)=>i?c.lineTo(q.x,q.y):c.moveTo(q.x,q.y));c.closePath();if(fill){c.fillStyle=fill;c.fill();}if(stroke){c.strokeStyle=stroke;c.stroke();}}
function shade(f){let [a,b,d]=f.map(q=>q.world),u=b.map((x,i)=>x-a[i]),v=d.map((x,i)=>x-a[i]),n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],len=Math.hypot(...n)||1;let l=.3+.7*Math.abs((n[0]*-.4+n[1]*-.6+n[2]*-.69)/len);return 'rgb('+rgb.map(x=>Math.round(clamp(x*l,0,255))).join(',')+')';}
c.save();c.globalAlpha=alpha;c.lineWidth=Math.max(1,h/540*1.4);c.shadowColor=col;c.shadowBlur=(s.glow??50)/10;
if(['cube','prism','poly','extrude'].includes(m)){const n=m==='prism'?(v===1?6:3):m==='poly'?5:4,verts=[];for(let y of [-1,1])for(let i=0;i<n;i++){let a=i*TAU/n+Math.PI/4;verts.push(project([Math.cos(a),y,Math.sin(a)*(m==='extrude'?.3:1)]));}let faces=[verts.slice(0,n),verts.slice(n)];for(let i=0;i<n;i++)faces.push([verts[i],verts[(i+1)%n],verts[(i+1)%n+n],verts[i+n]]);faces.sort((a,b)=>b.reduce((s,p)=>s+p.z,0)/b.length-a.reduce((s,p)=>s+p.z,0)/a.length);for(const f of faces)poly(f,shade(f),col);}
else if(m==='orbit'){let points=Array.from({length:12},(_,i)=>project([Math.cos(i*TAU/12)*1.7,Math.sin(i*TAU/12)*.35,Math.sin(i*TAU/12)*1.7])).sort((a,b)=>b.z-a.z);for(const q of points){let r=size*.07*4/(5+q.z),g=c.createRadialGradient(q.x-r*.3,q.y-r*.3,0,q.x,q.y,r);g.addColorStop(0,'white');g.addColorStop(.45,col);g.addColorStop(1,'#10121a');c.fillStyle=g;c.beginPath();c.arc(q.x,q.y,r,0,TAU);c.fill();}}
else if(['grid','plane','tunnel'].includes(m)){c.strokeStyle=col;for(let i=0;i<16;i++){let q=((i/16+t*.17)%1),z=1+q*14,f=4/z;if(m==='tunnel'){let rw=w*.3*f,rh=h*.3*f;c.strokeRect(w/2-rw,h/2-rh,rw*2,rh*2);}else{let y=h*.5+h*.16*f;c.beginPath();c.moveTo(w/2-w*f,y);c.lineTo(w/2+w*f,y);c.stroke();}}if(m!=='tunnel')for(let i=-8;i<=8;i++){c.beginPath();c.moveTo(w/2+i*w*.017,h*.51);c.lineTo(w/2+i*w*.16,h);c.stroke();}}
else{const q=Math.cos(ang),skew=Math.sin(ang)*.14;c.translate(w/2,h/2);c.transform(Math.max(.14,Math.abs(q))*.85,skew,0,.85,0,0);c.drawImage(src,-w/2,-h/2,w,h);c.strokeStyle=col;c.strokeRect(-w/2,-h/2,w,h);}
c.restore();}
function render(c,p,t,src,extra={}){if(!supports(p))return false;if(p.kind==='three')mesh(c,p,t,src);else text(c,p,t,extra);return true;}
root.GoldPro={supports,render};})(globalThis);
