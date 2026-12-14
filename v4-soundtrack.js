/* Optional soundtrack for real-time recording. No frame-exact timeline export. */
(function(root){'use strict';
async function prepare(file,{gain=1,offset=0}={}){if(!file)return null;if(file.size>100*1024*1024)throw Error('Audio input exceeds 100 MB');const ctx=new AudioContext();let source,started=false,closed=false;
try{await ctx.resume();const buffer=await ctx.decodeAudioData(await file.arrayBuffer());if(!Number.isFinite(offset)||offset<0||offset>=buffer.duration)throw Error('Invalid soundtrack offset');if(buffer.duration>120)throw Error('Soundtrack exceeds 120 seconds');source=ctx.createBufferSource();source.buffer=buffer;const vol=ctx.createGain(),dest=ctx.createMediaStreamDestination();vol.gain.value=Math.max(0,Math.min(1,gain));source.connect(vol);vol.connect(dest);
return {stream:dest.stream,start(){if(!started&&!closed){started=true;source.start(0,offset);}},close(){if(closed)return;closed=true;if(started)try{source.stop()}catch{}dest.stream.getTracks().forEach(t=>t.stop());ctx.close().catch(()=>{});}};
}catch(e){ctx.close().catch(()=>{});throw e;}}
root.GoldSoundtrack={prepare};})(globalThis);
