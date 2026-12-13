/* Original WebGL2 V3 renderer. Compatible with V2 presets; unsupported modes return false. */
(function(root){
'use strict';
const groups={
glitch:{rgb:1,offset:1,vhs:2,blocks:3,datamosh:3,scan:4,noise:5,tear:6,pixel:7,invert:8},
distortion:{wave:9,heat:10,ripple:11,swirl:12,fish:13,warp:14,stretch:15,mirror:16,kaleido:17,shear:18},
blur:{gauss:19,direction:20,radial:21,spin:22,edge:23,tilt:24,focus:25,pixel:7,glow:26,trail:20},
transition:{fade:30,dip:31,slide:32,push:33,wipe:34,circle:35,zoom:36,spin:37,blinds:38,glitch:39},
camera:{zoom:40,pan:41,tilt:42,roll:43,shake:44,swing:45,bounce:46,whip:47,focus:25,perspective:70},
motion:{zoom:40,shake:44,spin:43,bounce:46,pan:41,blur:20,trail:20,strobe:71,mirror:72},
animation:{scale:40,rotate:43,bounce:46,swing:45,shake:44,pulse:48,fade:73,slide:74,flip:75,reveal:76},
legacy_vfx:{ripple:11,heat:10,distort:10,bloom:26,glow:26,caustic:49,underwater:50,prism:1,blackhole:12,rain:60,storm:60,snow:61,blizzard:61,hail:61,float:62,dust:62,glitter:62,spark:63,ember:63,firefly:63,smoke:64,fog:64,groundfog:65,haze:64,flame:66,wind:67,sand:67}
};
const vertex='#version 300 es\nout vec2 uv;void main(){vec2 p=vec2(float((gl_VertexID<<1)&2),float(gl_VertexID&2));uv=p;gl_Position=vec4(p*2.-1.,0.,1.);}';
const fragment=`#version 300 es
precision highp float;precision highp int;
in vec2 uv;out vec4 frag;
uniform sampler2D A,B;uniform highp sampler3D L;
uniform vec2 resolution;uniform vec3 color,lo,hi;
uniform float amount,time,scale,progress,lutStrength,glow,density;
uniform int mode,variant,lutSize;
const float PI=3.14159265359;
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
vec2 rot(vec2 p,float a){float s=sin(a),c=cos(a);return mat2(c,s,-s,c)*p;}
vec4 src(vec2 p){return texture(A,clamp(p,0.,1.));}
vec4 dst(vec2 p){return texture(B,clamp(p,0.,1.));}
float lum(vec3 c){return dot(c,vec3(.2126,.7152,.0722));}
vec3 grade(vec3 rgb){vec3 p=clamp((rgb-lo)/(hi-lo),0.,1.)*float(lutSize-1);ivec3 i=ivec3(floor(p)),j=min(i+1,ivec3(lutSize-1));vec3 f=fract(p);
vec3 a=mix(mix(texelFetch(L,i,0).rgb,texelFetch(L,ivec3(j.x,i.y,i.z),0).rgb,f.x),mix(texelFetch(L,ivec3(i.x,j.y,i.z),0).rgb,texelFetch(L,ivec3(j.x,j.y,i.z),0).rgb,f.x),f.y);
vec3 b=mix(mix(texelFetch(L,ivec3(i.x,i.y,j.z),0).rgb,texelFetch(L,ivec3(j.x,i.y,j.z),0).rgb,f.x),mix(texelFetch(L,ivec3(i.x,j.y,j.z),0).rgb,texelFetch(L,j,0).rgb,f.x),f.y);
return mix(rgb,mix(a,b,f.z),lutStrength);}
vec4 gaussian(vec2 p,float radius){vec4 sum=vec4(0);float total=0.;for(int y=-3;y<=3;y++){for(int x=-3;x<=3;x++){vec2 d=vec2(float(x),float(y));float w=exp(-dot(d,d)/5.);sum+=src(p+d*radius/resolution)*w;total+=w;}}return sum/total;}
vec4 streak(vec2 p,int m,float radius){vec4 sum=vec4(0);float total=0.;for(int i=0;i<17;i++){float z=float(i)/16.-.5;float w=1.-abs(z);vec2 q=p;if(m==21)q=.5+(p-.5)*(1.+z*radius*.004);else if(m==22)q=.5+rot(p-.5,z*radius*.008);else q+=((variant%2==0)?vec2(z*radius,0):vec2(0,z*radius))/resolution;sum+=src(q)*w;total+=w;}return sum/total;}
void main(){vec2 p=uv,d=p-.5;float v=float(variant),sg=variant%2==0?1.:-1.,ph=.5+.5*sin(time*3.),r=length(d),a=amount;vec4 base=src(p),outc=base;float radius=(2.+scale*15.)*a;
if(mode==0){outc=vec4(grade(base.rgb),base.a);}
else if(mode>=1&&mode<=8){
if(mode==1||mode==2){float shift=(.002+.012*scale)*a*(.4+ph)*sg;vec2 q=p;if(mode==2)q.x+=noise(vec2(p.y*120.,time*8.))*.007*a;outc=vec4(src(q+vec2(shift,0)).r,src(q).g,src(q-vec2(shift,0)).b,base.a);if(mode==2)outc.rgb*=1.-.18*a*(.5+.5*sin(p.y*resolution.y*PI));}
else if(mode==3||mode==6){float row=floor(p.y*(mode==3?16.+v*8.:90.));float h=hash(vec2(row,floor(time*12.)));vec2 q=p;if(h>.55)q.x+=(h-.5)*.19*a*scale;outc=src(q);}
else if(mode==4){outc.rgb=mix(base.rgb,base.rgb*(.55+.45*sin(p.y*resolution.y/(1.+v)+time*12.)),a);}
else if(mode==5){outc.rgb=base.rgb+(hash(floor(p*resolution)+floor(time*24.))-.5)*a*.35;}
else if(mode==7){vec2 grid=resolution/(2.+a*(4.+scale*22.+v*4.));outc=src((floor(p*grid)+.5)/grid);}
else outc.rgb=mix(base.rgb,1.-base.rgb,a);}
else if(mode>=9&&mode<=18){vec2 q=p;
if(mode==9)q.x+=sin(p.y*25.+time*4.)*.04*a*scale;
if(mode==10)q+=vec2(noise(p*vec2(18,8)+vec2(0,time)),noise(p*12.-time))*.035*a*scale-.0175*a*scale;
if(mode==11)q+=normalize(d+vec2(.00001))*sin(r*55.-time*5.)*.023*a*scale*exp(-r);
if(mode==12)q=.5+rot(d,sg*a*scale*2.*max(0.,1.-r*2.));
if(mode==13||mode==14)q=.5+d*(1.+(mode==13?sg:-.65)*a*scale*r*r*2.);
if(mode==15)q=.5+d/vec2(1.+(variant==1?0.:a*ph*.5),1.+(variant==0?0.:a*ph*.5));
if(mode==16){if(variant!=1)q.x=.5-abs(d.x);if(variant!=0)q.y=.5-abs(d.y);q=mix(p,q,a);}
if(mode==17){float n=4.+2.*v,ang=atan(d.y,d.x);ang=abs(mod(ang+PI/n,2.*PI/n)-PI/n);q=mix(p,.5+r*vec2(cos(ang),sin(ang)),a);}
if(mode==18)q.x-=d.y*sg*a*ph*.35;
outc=src(q);}
else if(mode>=19&&mode<=26){if(mode==19)outc=gaussian(p,radius);else if(mode<=22)outc=streak(p,mode,radius*4.);else if(mode==26){vec4 b=gaussian(p,radius*1.7);vec3 bright=max(b.rgb-vec3(.45),0.)*1.8;outc.rgb=1.-(1.-base.rgb)*(1.-clamp(bright*a*(.5+glow),0.,1.));}else{float mask=mode==24?smoothstep(.11,.38,abs(d.y)):smoothstep(.17,.48,length(d-vec2(mode==25?sin(time)*.16:0.,0.)));outc=mix(base,gaussian(p,radius),mask);}}
else if(mode>=30&&mode<=39){float q=clamp(progress,0.,1.);if(variant==8)q=1.-q;if(variant==6)q=smoothstep(0.,1.,q);if(variant==7)q=min(1.,q*1.5);
if(q<=0.)outc=base;else if(q>=1.)outc=dst(p);else{vec2 dir=variant==2?vec2(0,1):variant==3?vec2(0,-1):vec2(sg,0);
if(mode==30)outc=mix(base,dst(p),q);
if(mode==31)outc=q<.5?mix(base,vec4(color,1),q*2.):mix(vec4(color,1),dst(p),q*2.-1.);
if(mode==32||mode==33){vec2 b=p-dir*(1.-q);bool inside=all(greaterThanEqual(b,vec2(0)))&&all(lessThanEqual(b,vec2(1)));outc=inside?dst(b):src(mode==33?p+dir*q:p);}
if(mode==34){float u=dot(p-.5,dir)+.5;if(variant==4)u=abs(d.x)*2.;outc=mix(dst(p),base,smoothstep(q-.004,q+.004,u));}
if(mode==35){vec2 center=variant==0?vec2(.2,.5):variant==1?vec2(.8,.5):variant==2?vec2(.5,.8):variant==3?vec2(.5,.2):vec2(.5);outc=mix(dst(p),base,smoothstep(q*1.42-.006,q*1.42+.006,length(p-center)));}
if(mode==36||mode==37){vec2 b=.5+rot(d,mode==37?sg*(1.-q)*PI:0.)/(.25+.75*q);outc=mix(base,dst(b),q);}
if(mode==38){float u=fract((variant==2||variant==3?p.y:p.x)*(5.+v*2.));outc=mix(dst(p),base,smoothstep(q-.01,q+.01,u));}
if(mode==39){float row=floor(p.y*45.);float h=hash(vec2(row,v));outc=h<q?dst(p+vec2((h-.5)*.08*(1.-q),0)):base;}}}
else if(mode>=40&&mode<=48){vec2 shift=vec2(0);float ang=0.,zoom=1.;
if(mode==40)zoom+=a*scale*.35*(variant%2==0?ph:1.-ph);
if(mode==41||mode==42){shift=(mode==42||variant>=2?vec2(0,sg):vec2(sg,0))*(ph-.5)*a*.18;zoom+=a*.22;}
if(mode==43){ang=sg*sin(time*2.)*.25*a*scale;zoom+=a*.28;}
if(mode==44){shift=(vec2(noise(vec2(time*19.,2)),noise(vec2(time*19.,9)))-.5)*a*.075;zoom+=a*.1;}
if(mode==45){ang=sin(time*4.)*.18*a;shift.x=sin(time*3.)*.04*a;zoom+=a*.2;}
if(mode==46){shift.y=abs(sin(time*4.))*.08*a;zoom+=a*.18;}
if(mode==47){shift=(variant>=2?vec2(0,1):vec2(sg,0))*sin(time*4.)*.18*a;zoom+=a*.2;}
if(mode==48)zoom+=pow(ph,3.)*.24*a;
vec2 q=.5+rot(d-shift,ang)/zoom;outc=mode==47?streak(q,20,radius*6.*ph):src(q);}
else if(mode==49||mode==50){vec2 q=p+vec2(sin(p.y*22.+time*2.),sin(p.x*18.-time*2.))*.009*a;outc=src(q);float f=pow(max(0.,sin((p.x+p.y)*43.+noise(p*7.+time)*7.)),12.);outc.rgb+=color*f*a*.22;if(mode==50)outc.rgb=mix(outc.rgb,outc.rgb*vec3(.55,.85,1.12),a*.65);}

else if(mode>=60&&mode<=67){
 vec2 xy=p*vec2(resolution.x/resolution.y,1.);
 float alpha=0.,halo=0.;
 if(mode==64||mode==65||mode==66){
  vec2 z=xy*vec2(5.,7.);
  float cloud=0.,weight=.52;vec2 flow=mode==66?vec2(time*.16,-time*2.2):vec2(time*.23,time*.08);
  for(int i=0;i<5;i++){cloud+=weight*noise(z+flow);z=mat2(1.7,1.1,-1.1,1.7)*z;flow*=1.37;weight*=.51;}
  if(mode==66){float baseMask=pow(max(0.,1.-p.y),2.);float tongue=smoothstep(.32,.77,cloud+baseMask*.44);alpha=tongue*(1.-smoothstep(.04,.62,p.y))*a*density;vec3 flame=mix(color,vec3(1.,.93,.58),smoothstep(.57,.91,cloud+baseMask*.3));outc.rgb=1.-(1.-base.rgb)*(1.-clamp(flame*alpha*1.5,0.,1.));}
  else{float mask=mode==65?1.-smoothstep(.02,.7,p.y):.65+.35*noise(xy*2.);alpha=smoothstep(.23,.77,cloud)*mask*a*density*.9;outc.rgb=mix(base.rgb,color,alpha);}
 }else{
  for(int layer=0;layer<3;layer++){
   float l=float(layer),grid=(mode==60?16.:10.)*(1.+l*.85)/max(.65,scale);
   float sp=(mode==60?1.25:mode==61?.22:mode==63?-.23:mode==67?.13:.065)*(1.+l*.55);
   vec2 z=xy*grid+vec2(time*(mode==67?-4.5:mode==60?-.35:-.12)*(1.+l),time*sp*grid);
   vec2 cell=floor(z);
   for(int j=-1;j<=1;j++){for(int i=-1;i<=1;i++){
    vec2 c=cell+vec2(float(i),float(j));float h=hash(c+vec2(l*19.));if(h>density*.8+.05)continue;
    vec2 center=c+vec2(hash(c+vec2(9.2,l)),hash(c+vec2(3.2,l+17.)));
    vec2 delta=z-center;float depth=.4+.6*(l+1.)/3.;float rad=(mode==60?.026:mode==61?.075:mode==63?.045:.04)*scale*(.6+h*.8);
    float dist=length(delta);
    if(mode==60){delta.x+=delta.y*.22;dist=length(delta*vec2(1.,.12));}
    if(mode==67)dist=length(delta*vec2(.46,1.));
    float body=1.-smoothstep(rad*.38,rad+max(.008,grid/resolution.y),dist);
    alpha+=body*depth*(.45+.55*h);
    halo+=exp(-dist*dist/max(.0001,rad*rad*12.))*depth*.16;
   }}
  }
  float strength=clamp((alpha+halo*glow)*a,0.,.96);
  if(mode==63||mode==62)outc.rgb=1.-(1.-base.rgb)*(1.-clamp(color*strength,0.,1.));else outc.rgb=mix(base.rgb,color,strength);
 }
}


else if(mode>=70&&mode<=76){
 if(mode==70){float skew=sin(time)*.25*a*sg;vec2 q=.5+vec2(d.x/(1.+skew*d.y),d.y+skew*d.x)/(1.+a*.12);outc=src(q);}
 if(mode==71){float flash=smoothstep(.88,.99,ph);vec3 tint=variant==0?vec3(1):variant==1?vec3(0):color;outc.rgb=mix(base.rgb,tint,a*flash);}
 if(mode==72){vec3 total=base.rgb;float weight=1.;for(int i=1;i<=3;i++){if(i>variant+1)break;float q=float(i),k=a*.35/q;total+=src(p+vec2(sin(time*2.-q)*.045*q,0)).rgb*k;weight+=k;}outc.rgb=total/weight;}
 if(mode==73){float q=variant==1?1.-ph:ph;if(variant>=3)q=pow(q,5.);outc.rgb=mix(base.rgb,variant>=3?vec3(1):vec3(0),a*q);}
 if(mode==74||mode==75||mode==76){vec2 dir=variant==0?vec2(1,0):variant==1?vec2(-1,0):variant==2?vec2(0,1):variant==3?vec2(0,-1):vec2(.707,.707);float q=smoothstep(0.,1.,ph);vec2 b=p;if(mode==74)b=p+dir*(1.-q)*a;if(mode==75){float k=max(.015,abs(cos(time*2.)));if(variant==1)b.y=.5+d.y/k;else b.x=.5+d.x/k;}
 bool inside=all(greaterThanEqual(b,vec2(0)))&&all(lessThanEqual(b,vec2(1)));float reveal=mode==76?smoothstep(q-.005,q+.005,variant==4?abs(d.x)*2.:dot(d,dir)+.5):0.;outc=mix(inside?src(b):vec4(0,0,0,1),vec4(0,0,0,1),a*reveal);}
}

frag=clamp(outc,0.,1.);
}`;
let cv,gl,program,texA,texB,texL,vao,uniforms={},lastLut=null,failed=false,lastError='';
function compile(type,src){const sh=gl.createShader(type);gl.shaderSource(sh,src);gl.compileShader(sh);if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS)){const msg=gl.getShaderInfoLog(sh);gl.deleteShader(sh);throw Error(msg);}return sh;}
function texture2(unit){gl.activeTexture(gl.TEXTURE0+unit);const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);for(const p of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,p,gl.LINEAR);for(const p of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,p,gl.CLAMP_TO_EDGE);return t;}
function init(){if(failed)return false;if(gl)return true;try{cv=document.createElement('canvas');gl=cv.getContext('webgl2',{alpha:true,premultipliedAlpha:false,preserveDrawingBuffer:true,antialias:false});if(!gl)throw Error('WebGL2 unavailable');cv.addEventListener('webglcontextlost',e=>{e.preventDefault();failed=true;lastError='WebGL context lost';});const vs=compile(gl.VERTEX_SHADER,vertex),fs=compile(gl.FRAGMENT_SHADER,fragment);program=gl.createProgram();gl.attachShader(program,vs);gl.attachShader(program,fs);gl.linkProgram(program);gl.deleteShader(vs);gl.deleteShader(fs);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));gl.useProgram(program);vao=gl.createVertexArray();gl.bindVertexArray(vao);for(const key of ['A','B','L','resolution','color','lo','hi','amount','time','scale','progress','lutStrength','glow','density','mode','variant','lutSize'])uniforms[key]=gl.getUniformLocation(program,key);gl.uniform1i(uniforms.A,0);gl.uniform1i(uniforms.B,1);gl.uniform1i(uniforms.L,2);texA=texture2(0);texB=texture2(1);gl.activeTexture(gl.TEXTURE2);texL=gl.createTexture();gl.bindTexture(gl.TEXTURE_3D,texL);gl.texParameteri(gl.TEXTURE_3D,gl.TEXTURE_MIN_FILTER,gl.NEAREST);gl.texParameteri(gl.TEXTURE_3D,gl.TEXTURE_MAG_FILTER,gl.NEAREST);gl.texImage3D(gl.TEXTURE_3D,0,gl.RGBA32F,1,1,1,0,gl.RGBA,gl.FLOAT,new Float32Array([0,0,0,1]));return true;}catch(e){lastError=String(e);failed=true;return false;}}
function upload(unit,tex,source){gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,tex);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,source);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);}
function loadLut(lut){if(lastLut===lut)return;const n=lut.n;if(n>gl.getParameter(gl.MAX_3D_TEXTURE_SIZE))throw Error('LUT exceeds GPU limit');const data=new Float32Array(n*n*n*4);for(let i=0,j=0;i<lut.data.length;i+=3,j+=4){data[j]=lut.data[i];data[j+1]=lut.data[i+1];data[j+2]=lut.data[i+2];data[j+3]=1;}gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_3D,texL);gl.texImage3D(gl.TEXTURE_3D,0,gl.RGBA32F,n,n,n,0,gl.RGBA,gl.FLOAT,data);if(gl.getError()!==gl.NO_ERROR)throw Error('GPU LUT upload failed');lastLut=lut;}
const clamp=(n)=>Math.max(0,Math.min(1,n));
function draw(target,source,p,t,extra={},lut=null,strength=1){if(!init())return false;try{const w=target.canvas.width,h=target.canvas.height;if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h;}gl.viewport(0,0,w,h);gl.useProgram(program);gl.bindVertexArray(vao);upload(0,texA,source);upload(1,texB,extra.second||source);if(lut)loadLut(lut);const s=p?.settings||{},v=k=>clamp(Number(s[k]??50)/100),col=/^#[0-9a-f]{6}$/i.test(s.color||'')?s.color:'#eab94f';const rgb=[1,3,5].map(i=>parseInt(col.slice(i,i+2),16)/255);let m=lut?0:groups[p.kind][p.mode],a=v('intensity')*v('opacity'),tm=t*(.2+v('speed')*2.5),q=extra.progress??(.5-.5*Math.cos(tm*3.14159));gl.uniform2f(uniforms.resolution,w,h);gl.uniform3fv(uniforms.color,rgb);gl.uniform3fv(uniforms.lo,lut?.lo||[0,0,0]);gl.uniform3fv(uniforms.hi,lut?.hi||[1,1,1]);gl.uniform1f(uniforms.amount,a);gl.uniform1f(uniforms.time,tm);gl.uniform1f(uniforms.scale,.35+v('size')*1.6);gl.uniform1f(uniforms.progress,clamp(q));gl.uniform1f(uniforms.lutStrength,clamp(strength));gl.uniform1f(uniforms.glow,v('glow'));gl.uniform1f(uniforms.density,v('density'));gl.uniform1i(uniforms.mode,m);gl.uniform1i(uniforms.variant,p?.variant||0);gl.uniform1i(uniforms.lutSize,lut?.n||1);gl.drawArrays(gl.TRIANGLES,0,3);if(gl.getError()!==gl.NO_ERROR)throw Error('GPU rendering error');target.save();target.globalAlpha=1;target.globalCompositeOperation='copy';target.drawImage(cv,0,0,w,h);target.restore();return true;}catch(e){lastError=String(e);failed=true;return false;}}
function supports(p){return !!(p&&groups[p.kind]?.[p.mode]);}
root.GoldGPU={supports,render:(ctx,p,t,src,extra)=>supports(p)&&draw(ctx,src,p,t,extra),grade:(ctx,src,lut,strength)=>!!lut&&draw(ctx,src,null,0,{},lut,strength),available:init,error:()=>lastError,modes:groups};
})(globalThis);
