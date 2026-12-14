/* Optional subject-mask compositing and real-time preview recording. */
(function(root){'use strict';
let small,mask,subject,recorder,stream,timer,parts=[];
const make=()=>document.createElement('canvas');
function resize(c,w,h){if(c.width!==w||c.height!==h){c.width=w;c.height=h;}return c.getContext('2d');}
function segment(c,src,m,operation,p,background=null){if(!m||!m.data||m.data.length!==m.width*m.height)return false;const w=c.canvas.width,h=c.canvas.height,s=p?.settings||{},color=/^#[0-9a-f]{6}$/i.test(s.color)?s.color:'#eab94f',a=Math.max(0,Math.min(1,(s.intensity??75)/100*(s.opacity??85)/100));small??=make();mask??=make();subject??=make();
const sc=resize(small,m.width,m.height),mc=resize(mask,w,h),pc=resize(subject,w,h),im=sc.createImageData(m.width,m.height);
for(let i=0;i<m.data.length;i++){let t=Math.max(0,Math.min(1,(m.data[i]-.24)/.52));t=t*t*(3-2*t);im.data[4*i]=im.data[4*i+1]=im.data[4*i+2]=255;im.data[4*i+3]=Math.round(t*255);}
sc.putImageData(im,0,0);mc.clearRect(0,0,w,h);mc.drawImage(small,0,0,w,h);
pc.clearRect(0,0,w,h);pc.globalCompositeOperation='source-over';pc.drawImage(src,0,0,w,h);pc.globalCompositeOperation='destination-in';pc.drawImage(mask,0,0);pc.globalCompositeOperation='source-over';
c.save();c.globalAlpha=1;
if(operation==='blur'){c.filter='blur('+Math.max(2,h*.035*a)+'px)';c.drawImage(src,0,0,w,h);c.filter='none';c.drawImage(subject,0,0);}
else if(operation==='replace'){if(!background){c.restore();return false;}c.clearRect(0,0,w,h);c.drawImage(background,0,0,w,h);c.drawImage(subject,0,0);}
else if(operation==='remove'){c.clearRect(0,0,w,h);c.drawImage(subject,0,0);}
else if(operation==='outline'||operation==='aura'){const r=Math.max(2,h*.012*(.5+(s.size??40)/100));pc.globalCompositeOperation='source-in';pc.fillStyle=color;pc.fillRect(0,0,w,h);pc.globalCompositeOperation='source-over';c.globalAlpha=a;c.shadowColor=color;c.shadowBlur=operation==='aura'?r*3:r*.8;for(let i=0;i<12;i++){let q=i*Math.PI/6;c.drawImage(subject,Math.cos(q)*r,Math.sin(q)*r);}c.shadowBlur=0;c.globalAlpha=1;pc.clearRect(0,0,w,h);pc.drawImage(src,0,0,w,h);pc.globalCompositeOperation='destination-in';pc.drawImage(mask,0,0);pc.globalCompositeOperation='source-over';c.drawImage(subject,0,0);}
else if(operation==='trail'){c.globalAlpha=a*.32;for(let i=3;i>0;i--)c.drawImage(subject,-w*.035*i,0);c.globalAlpha=1;c.drawImage(subject,0,0);}
else{c.restore();return false;}c.restore();return true;}
function stop(){if(recorder&&recorder.state!=='inactive')recorder.stop();}
function record(canvas,{fps=30,seconds=5,audioStream=null,onStarted,onDone,onError}={}){if(recorder&&recorder.state!=='inactive')throw Error('Recording already in progress');if(!canvas.captureStream||!root.MediaRecorder)throw Error('Recording unavailable in this browser');if(![24,30,60].includes(fps)||!Number.isFinite(seconds)||seconds<1||seconds>60)throw Error('Invalid duration or frame rate');const audioTracks=audioStream?.getAudioTracks()||[];const mime=(audioTracks.length?['video/webm;codecs=vp9,opus','video/webm;codecs=vp8,opus','video/webm','video/mp4']:['video/webm;codecs=vp9','video/webm;codecs=vp8','video/webm','video/mp4']).find(t=>MediaRecorder.isTypeSupported(t));stream=canvas.captureStream(fps);for(const track of audioTracks)stream.addTrack(track.clone());parts=[];try{recorder=new MediaRecorder(stream,{...(mime?{mimeType:mime}:{}),videoBitsPerSecond:Math.min(26000000,Math.max(2000000,Math.round(canvas.width*canvas.height*fps*.12)))});}catch(e){stream.getTracks().forEach(t=>t.stop());throw e;}const current=recorder;let failed=false;
function cleanup(){clearTimeout(timer);stream.getTracks().forEach(t=>t.stop());}
current.ondataavailable=e=>{if(e.data.size)parts.push(e.data);};current.onerror=e=>{failed=true;cleanup();onError?.(e.error||Error('Recording failed'));};current.onstop=()=>{cleanup();if(failed)return;const b=new Blob(parts,{type:current.mimeType||mime||'video/webm'});parts=[];if(b.size)onDone?.(b);else onError?.(Error('Empty recording'));};try{current.start(250);onStarted?.();timer=setTimeout(stop,seconds*1000);}catch(e){failed=true;if(current.state!=='inactive')current.stop();cleanup();throw e;}return current.mimeType;}
root.GoldMedia={segment,record,stop};})(globalThis);
