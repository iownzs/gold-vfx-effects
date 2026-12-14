/* Opt-in local overlay asset registry: provenance and digest required. */
(function(root){'use strict';
class AssetRegistry{
 constructor({maxBytes=100*1024*1024,maxAssets=12}={}){this.maxBytes=maxBytes;this.maxAssets=maxAssets;this.items=new Map();}
 async add(file,meta){if(!(file instanceof Blob)||!(/^(image|video)\//.test(file.type))||!file.size||file.size>this.maxBytes)throw Error('Unsupported or oversized asset');
 if(!meta||!['owned','licensed','public-domain','cc0'].includes(meta.rights)||typeof meta.source!=='string'||!meta.source.trim()||typeof meta.license!=='string'||!meta.license.trim())throw Error('Record source and usage rights first');
 if(this.items.size>=this.maxAssets)throw Error('Asset limit reached');const bytes=await crypto.subtle.digest('SHA-256',await file.arrayBuffer()),id=Array.from(new Uint8Array(bytes),b=>b.toString(16).padStart(2,'0')).join('');
 if(this.items.has(id))return this.items.get(id);
 const url=URL.createObjectURL(file),video=file.type.startsWith('video/'),media=video?document.createElement('video'):new Image();
 try{if(video){media.muted=true;media.playsInline=true;media.preload='auto';media.loop=true;}
 await new Promise((resolve,reject)=>{const event=video?'loadeddata':'load',clean=()=>{clearTimeout(timer);media.removeEventListener(event,ok);media.removeEventListener('error',bad);},ok=()=>{clean();resolve();},bad=()=>{clean();reject(Error('Unable to decode asset'));},timer=setTimeout(()=>{clean();reject(Error('Asset load timed out'));},12000);media.addEventListener(event,ok);media.addEventListener('error',bad);media.src=url;});
 if(this.items.has(id)){if(video)media.pause();URL.revokeObjectURL(url);return this.items.get(id);}
 if(this.items.size>=this.maxAssets)throw Error('Asset limit reached');
 const record={id,name:file.name||'overlay',type:file.type,bytes:file.size,rights:meta.rights,source:meta.source.trim(),license:meta.license.trim(),media,url};this.items.set(id,record);return record;
 }catch(e){if(video)media.pause();URL.revokeObjectURL(url);throw e;}
 }
 remove(id){const r=this.items.get(id);if(!r)return;if(r.media.tagName==='VIDEO')r.media.pause();URL.revokeObjectURL(r.url);this.items.delete(id);}
 clear(){for(const id of this.items.keys())this.remove(id);}
 manifest(){return Array.from(this.items.values(),({media,url,...record})=>record);}
}
root.GoldAssets={AssetRegistry};})(globalThis);
