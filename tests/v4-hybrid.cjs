const assert=require('node:assert/strict'),{chromium}=require('playwright');
(async()=>{const browser=await chromium.launch({headless:true});try{const page=await browser.newPage();await page.setContent('<canvas id="src" width="16" height="8"></canvas><canvas id="out" width="16" height="8"></canvas>');for(const path of ['v4-compositor.js','v4-calibrate.js'])await page.addScriptTag({path});const result=await page.evaluate(async()=>{
 const src=document.querySelector('#src'),out=document.querySelector('#out'),sc=src.getContext('2d'),oc=out.getContext('2d');sc.fillStyle='#000';sc.fillRect(0,0,16,8);
 const asset=document.createElement('canvas');asset.width=16;asset.height=8;asset.getContext('2d').fillStyle='#ff0000';asset.getContext('2d').fillRect(0,0,16,8);
 const mask=document.createElement('canvas');mask.width=16;mask.height=8;mask.getContext('2d').fillRect(0,0,8,8);
 const comp=new GoldV4.Compositor(),layer={id:'a',asset,mask,start:1,end:3,opacity:.5,blend:'source-over'};
 function pixel(x){return Array.from(oc.getImageData(x,0,1,1).data);}
 comp.render(oc,src,[layer],0);const inactive=pixel(0);
 comp.render(oc,src,[layer],2);const masked=pixel(0),outside=pixel(12);
 comp.render(oc,src,[layer,{...layer,id:'b',mask:null,opacity:1,blend:'screen'}],2);const blend=pixel(12);
 const eased=GoldV4.keyframe([{time:0,value:0,easing:'smooth'},{time:2,value:100}],1,0);
 let duplicateRejected=false;try{comp.render(oc,src,[layer,layer],2)}catch{duplicateRejected=true}
 const mk=n=>new Uint8ClampedArray([n,n,n,255,n,n,n,255,n,n,n,255,n,n,n,255]);
 const samples=Array.from({length:6},(_,i)=>({width:2,height:2,reference:mk(73+i),offset:i}));
 const fit=await GoldCalibrate.optimize({settings:{intensity:20},parameters:['intensity'],samples,maxEvaluations:30,render:(s,x)=>mk(s.intensity+x.offset)});
 const cancelled=new AbortController();cancelled.abort();let cancelRejected=false;try{await GoldCalibrate.optimize({settings:{intensity:20},samples,render:()=>mk(0),signal:cancelled.signal})}catch(e){cancelRejected=e.name==='AbortError';}
 return {inactive,masked,outside,blend,eased,duplicateRejected,fit:{settings:fit.settings,before:fit.training.before.loss,after:fit.training.after.loss,holdoutBefore:fit.holdout.before.loss,holdoutAfter:fit.holdout.after.loss,accepted:fit.acceptedCandidate,status:fit.status},cancelRejected};
});assert.deepEqual(result.inactive,[0,0,0,255]);assert.ok(Math.abs(result.masked[0]-128)<=1);assert.deepEqual(result.outside,[0,0,0,255]);assert.deepEqual(result.blend,[255,0,0,255]);assert.equal(result.eased,50);assert.equal(result.duplicateRejected,true);assert.equal(result.fit.settings.intensity,73);assert.equal(result.fit.after,0);assert.equal(result.fit.holdoutAfter,0);assert.equal(result.fit.accepted,true);assert.equal(result.fit.status,'review_required');assert.equal(result.cancelRejected,true);console.log(JSON.stringify(result));}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1});
