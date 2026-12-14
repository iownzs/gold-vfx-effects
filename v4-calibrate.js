/* Deterministic bounded coordinate search for paired rendered/reference RGB frames. */
(function(root){'use strict';
const keys=['intensity','speed','density','size','opacity','glow'],clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
function measure(a,b,w,h){if(!Number.isInteger(w)||!Number.isInteger(h)||w<1||h<1||a.length!==b.length||a.length!==w*h*4)throw Error('Frame dimensions differ');let abs=0,sq=0,edge=0,ne=0;const lum=(d,i)=>(.2126*d[i]+.7152*d[i+1]+.0722*d[i+2]);for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=(y*w+x)*4;for(let k=0;k<3;k++){const d=a[i+k]-b[i+k];abs+=Math.abs(d);sq+=d*d;}for(const j of [x+1<w?i+4:-1,y+1<h?i+4*w:-1])if(j>=0){edge+=Math.abs((lum(a,j)-lum(a,i))-(lum(b,j)-lum(b,i)));ne++;}}const n=w*h*3,mae=abs/n,rmse=Math.sqrt(sq/n),edgeMAE=ne?edge/ne:0;return {mae,rmse,edgeMAE,psnr:rmse?20*Math.log10(255/rmse):null,loss:(.8*mae+.2*edgeMAE)/255};}
async function optimize({settings,render,samples,parameters=keys,maxEvaluations=100,signal,onProgress}){
 if(!Array.isArray(samples)||samples.length<3||samples.length>16||typeof render!=='function')throw Error('Need 3–16 aligned samples');
 parameters=[...new Set(parameters)].filter(k=>keys.includes(k));if(!parameters.length)throw Error('Select numeric parameters');
 maxEvaluations=clamp(Math.floor(maxEvaluations)||100,3,250);
 const base={...settings};for(const k of parameters)base[k]=clamp(Number.isFinite(base[k])?base[k]:50,0,100);
 const train=samples.filter((_,i)=>i%3!==2),holdout=samples.filter((_,i)=>i%3===2);let evaluations=0;
 async function evaluate(s,set){const reports=[];for(const sample of set){signal?.throwIfAborted();const output=await render({...s},sample);reports.push(measure(output,sample.reference,sample.width,sample.height));}return {loss:reports.reduce((a,b)=>a+b.loss,0)/reports.length,frames:reports};}
 let best={...base},initial=await evaluate(best,train),score=initial;const initialHoldout=await evaluate(base,holdout);
 evaluations++;onProgress?.({evaluations,maxEvaluations,loss:score.loss});
 for(const step of [25,12,6,3,1]){let improved=true;while(improved&&evaluations<maxEvaluations){improved=false;for(const k of parameters){for(const direction of [-1,1]){if(evaluations>=maxEvaluations)break;signal?.throwIfAborted();const candidate={...best,[k]:clamp(best[k]+direction*step,0,100)};if(candidate[k]===best[k])continue;const result=await evaluate(candidate,train);evaluations++;if(result.loss+1e-9<score.loss){best=candidate;score=result;improved=true;}onProgress?.({evaluations,maxEvaluations,loss:score.loss});}}}if(evaluations>=maxEvaluations)break;}
 const finalHoldout=await evaluate(best,holdout);
 return {baseline:base,settings:best,evaluations,training:{before:initial,after:score},holdout:{before:initialHoldout,after:finalHoldout},acceptedCandidate:score.loss<initial.loss&&finalHoldout.loss<=initialHoldout.loss,metric:'0.8 RGB MAE + 0.2 luminance-edge MAE, normalized by 255',status:'review_required'};
}
root.GoldCalibrate={measure,optimize,keys};})(globalThis);
