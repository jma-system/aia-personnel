/* Restore navigation on reload using current history entry only. */
(()=>{
'use strict';
const ids=['home','editor','library','viewer','exportPanel','desk','preview','assistantBridge','indexPanel'];
const panel=document.getElementById('indexPanel');
const saved=history.state?.aiaRefresh;
let restoring=true;
function snapshot(){
 if(restoring)return;
 const hub=document.getElementById('aia-hub');
 const page=document.body.classList.contains('aia-hub-active')&&hub&&!hub.hidden?'aia-hub':ids.find(id=>{const el=document.getElementById(id);return el&&!el.classList.contains('hidden')&&el.getClientRects().length;})||'home';
 const selected=s=>panel?.querySelector(s)?.textContent?.trim()||'';
 const state={page,category:selected('.aia-index-tabs .selected'),letter:selected('.aia-index-letters .selected'),subject:selected('.aia-subtheme-tab.selected'),scroll:window.scrollY,pdf:!document.getElementById('aia-fidele-screen')?.hidden&&!!document.getElementById('aia-fidele-screen')};
 try{history.replaceState({...history.state,aiaRefresh:state},'');}catch{}
}
document.addEventListener('click',()=>setTimeout(snapshot,0),true);
window.addEventListener('pagehide',snapshot);
window.addEventListener('scroll',snapshot,{passive:true});
const observer=new MutationObserver(snapshot);
for(const id of [...ids,'aia-hub']){const el=document.getElementById(id);if(el)observer.observe(el,{attributes:true,attributeFilter:['class','hidden']});}
const clickText=(selector,value)=>{if(value)Array.from(panel?.querySelectorAll(selector)||[]).find(b=>b.textContent.trim()===value)?.click();};
async function restore(){
 if(saved&&performance.getEntriesByType('navigation')[0]?.type==='reload'){
  if(saved.page==='aia-hub')window.showHome?.();
  else if(ids.includes(saved.page)&&document.getElementById(saved.page)&&!['viewer','preview'].includes(saved.page))window.show(saved.page);
  if(saved.page==='indexPanel'){
   clickText('.aia-index-tabs button',saved.category);clickText('.aia-index-letters button',saved.letter);
   for(let i=0;i<30;i++){if(panel?.querySelector('.aia-subtheme-tab')||!saved.subject)break;await new Promise(r=>setTimeout(r,100));}
   clickText('.aia-subtheme-tab',saved.subject);
   if(saved.pdf)document.getElementById('aia-fidele-choose')?.click();
  }
  requestAnimationFrame(()=>window.scrollTo(0,saved.scroll||0));
 }
 restoring=false;snapshot();
}
if(document.readyState==='complete')restore();else window.addEventListener('load',restore,{once:true});
})();
