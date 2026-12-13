const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 try{
 const page=await browser.newPage();
 await page.setContent('<canvas id="a" width="48" height="32"></canvas><canvas id="b" width="48" height="32"></canvas><canvas id="out" width="48" height="32"></canvas>');
 for(const f of ['lut.js','gpu.js'])await page.addScriptTag({path:f});
 const catalog=JSON.parse(fs.readFileSync('catalog.json','utf8'));
 const result=await page.evaluate(({vfx})=>{
  const a=document.querySelector('#a'),b=document.querySelector('#b'),o=document.querySelector('#out'),ac=a.getContext('2d'),bc=b.getContext('2d'),oc=o.getContext('2d');
  const g=ac.createLinearGradient(0,0,48,32);g.addColorStop(0,'#ff2000');g.addColorStop(1,'#0040ff');ac.fillStyle=g;ac.fillRect(0,0,48,32);ac.fillStyle='white';ac.fillRect(3,2,8,5);bc.fillStyle='#18c85a';bc.fillRect(0,0,48,32);
  if(!GoldGPU.available())throw Error(GoldGPU.error());
  const pixels=ctx=>ctx.getImageData(0,0,48,32).data;
  const near=(x,y)=>x.every((v,i)=>Math.abs(v-y[i])<=2);
  const fail=[];let count=0;
  for(const p of vfx.filter(GoldGPU.supports)){
   count++;
   for(const t of [0,.37,1.8]){
    if(!GoldGPU.render(oc,p,t,a,{second:b,progress:.42})){fail.push(p.id+': '+GoldGPU.error());break;}
    if(!pixels(oc).some((v,i)=>i%4===3&&v>0)){fail.push(p.id+': transparent output');break;}
   }
   if(p.kind==='transition'){
    const reversed=p.variant===8;
    for(const q of [0,1]){if(!GoldGPU.render(oc,p,1,a,{second:b,progress:q})||!near(pixels(oc),pixels((q===0)!==reversed?ac:bc)))fail.push(p.id+': endpoint '+q);}
   }
  }
  return {count,fail};
 },{vfx:catalog.vfx});
 assert.equal(result.count,334);assert.deepEqual(result.fail,[]);
 let tested=0;
 for(const e of catalog.lut){
  const cube=fs.readFileSync(e.path,'utf8');
  const diff=await page.evaluate(cube=>{
   const a=document.querySelector('#a'),o=document.querySelector('#out'),ac=a.getContext('2d'),oc=o.getContext('2d'),lut=CubeLUT.parse(cube);
   const cpu=ac.getImageData(0,0,48,32);CubeLUT.apply(cpu,lut,.8);
   if(!GoldGPU.grade(oc,a,lut,.8))throw Error(GoldGPU.error());
   const gpu=oc.getImageData(0,0,48,32).data;return gpu.reduce((m,v,i)=>Math.max(m,Math.abs(v-cpu.data[i])),0);
  },cube);
  assert.ok(diff<=3,e.id+' CPU/GPU mismatch: '+diff);tested++;
 }
 assert.equal(tested,100);
 console.log(JSON.stringify({gpuVfx:result.count,framesPerPreset:3,luts:tested,transitionEndpoints:'pass',note:'Smoke tests and CPU/GPU comparison, not CapCut visual parity.'}));
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
