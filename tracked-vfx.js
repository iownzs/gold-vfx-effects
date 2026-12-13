/* Tracking overlay renderer: requires detected landmarks; no invented subject coordinates. */
(function(root){'use strict';const clamp=x=>Math.max(0,Math.min(1,x));
function supports(p){return !!p&&(['body','face'].includes(p.kind)||p.kind==='ai'&&['body','face'].includes(p.mode));}
function render(c,p,t,src,extra={}){if(!supports(p))return false;const k=p.kind==='ai'?p.mode:p.kind,m=p.kind==='ai'?p.settings.operation:p.mode,land=extra.landmarks?.[k];if(!land||land.length<(k==='face'?468:33))return true;
const s=p.settings||{},a=clamp((s.opacity??85)/100)*clamp((s.intensity??75)/100),w=c.canvas.width,h=c.canvas.height,col=/^#[0-9a-f]{6}$/i.test(s.color)?s.color:'#eab94f';if(a===0)return true;
const ids=k==='face'?[1,33,263,13]:[0,11,12,15,16,23,24];if(ids.some(i=>!land[i]||!Number.isFinite(land[i].x)||!Number.isFinite(land[i].y)))return true;
if(k==='body'&&[11,12,23,24].some(i=>(land[i].visibility??1)<.35))return true;
if(k==='body'&&extra.mask&&['outline','aura','trail'].includes(m)&&GoldMedia.segment(c,src,extra.mask,m,p))return true;
const copy={...p,settings:{...s,glow:Math.min(100,(s.glow??50)*1.15)}};AdvancedFX.render(c,copy,t,src,extra);
if(['outline','aura','points','hands','rings','mesh','halo','eyes','wings','skeleton'].includes(m)){c.save();c.globalCompositeOperation='screen';c.globalAlpha=a*.3;c.fillStyle=col;const indexes=k==='face'?[33,263,1,13]:m==='hands'?[15,16]:[11,12,15,16,23,24];const r=Math.max(2,Math.min(w,h)*.024*(.4+(s.size??40)/100));for(const i of indexes){const pt=land[i];if(!pt||(pt.visibility??1)<.35)continue;const x=pt.x*w,y=pt.y*h,g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,'transparent');c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);}c.restore();}
return true;}
root.GoldTrack={supports,render};})(globalThis);