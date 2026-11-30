/* MODE B : lecteur indépendant, aucune écriture dans les fiches ou le stockage. */
(()=>{
'use strict';
const panel=document.getElementById('indexPanel');
if(!panel||document.getElementById('aia-pdf-fidele'))return;
const box=document.createElement('section');box.id='aia-pdf-fidele';
box.style.cssText='padding:12px;margin:12px 0;border:1px solid #aac2d8;border-radius:10px;background:#fff;color:#17385c';
box.innerHTML='<h3 style="color:#17385c;margin:0 0 8px">Classeur PDF — reproduction fidèle</h3><button type="button" id="aia-fidele-choose">Ouvrir une page PDF originale</button><input type="file" accept=".pdf,application/pdf" hidden><p role="status" style="font-size:13px;margin:8px 0 0">Pilote : choisir le PDF L’AVENIR corrigé. Lecture seule, sans sauvegarde.</p>';
panel.append(box);
const input=box.querySelector('input'),status=box.querySelector('[role=status]'),choose=box.querySelector('button');
const dialog=document.createElement('dialog');dialog.id='aia-fidele-dialog';dialog.style.cssText='width:min(100%,760px);max-width:100%;height:100%;max-height:100%;margin:auto;padding:12px;border:0;background:#111;color:white;overflow:auto';
const close=document.createElement('button');close.type='button';close.textContent='← Retour aux thèmes';
const stage=document.createElement('div');stage.style.cssText='position:relative;width:100%;margin:12px auto;background:white';
const note=document.createElement('p');note.setAttribute('role','status');
dialog.append(close,note,stage);document.body.append(dialog);
let active=null,sequence=0,loadingLib=null;
close.onclick=()=>dialog.close();
dialog.addEventListener('close',()=>{sequence++;stage.replaceChildren();if(active){active.destroy().catch(()=>{});active=null;}});
function library(){
 if(window.pdfjsLib)return Promise.resolve(window.pdfjsLib);
 if(!loadingLib)loadingLib=new Promise((resolve,reject)=>{
  const script=document.createElement('script');script.src='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js';script.onload=()=>window.pdfjsLib?resolve(window.pdfjsLib):reject(Error('Lecteur absent'));script.onerror=()=>reject(Error('Lecteur inaccessible'));document.head.append(script);
 }).catch(e=>{loadingLib=null;throw e});
 return loadingLib;
}
function positionLink(rect,viewport){
 const [x1,y1,x2,y2]=viewport.convertToViewportRectangle(rect);
 const x=Math.min(x1,x2),y=Math.min(y1,y2),w=Math.abs(x2-x1),h=Math.abs(y2-y1);
 return [100*x/viewport.width,100*y/viewport.height,100*w/viewport.width,100*h/viewport.height];
}
function safeLink(value){try{const u=new URL(value);return u.protocol==='https:'||u.protocol==='http:'?u.href:null}catch{return null}}
choose.onclick=()=>input.click();
input.onchange=async()=>{
 const file=input.files?.[0];input.value='';if(!file)return;
 if(file.size>30000000){status.textContent='PDF trop volumineux pour ce pilote.';return;}
 const token=++sequence;choose.disabled=true;status.textContent='Lecture du PDF…';
 try{
  const lib=await library();lib.GlobalWorkerOptions.workerSrc='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
  const task=lib.getDocument({data:new Uint8Array(await file.arrayBuffer()),isEvalSupported:false});active=await task.promise;
  if(active.numPages!==1)throw Error('Choisis le PDF pilote d’une seule page.');
  const page=await active.getPage(1),view=page.getViewport({scale:1}),renderView=page.getViewport({scale:Math.min(3,1800/view.width)});
  const canvas=document.createElement('canvas');canvas.width=Math.ceil(renderView.width);canvas.height=Math.ceil(renderView.height);canvas.style.cssText='display:block;width:100%;height:auto';
  await page.render({canvasContext:canvas.getContext('2d'),viewport:renderView}).promise;
  const annotations=await page.getAnnotations({intent:'display'});if(token!==sequence)return;
  stage.replaceChildren(canvas);let count=0;
  for(const a of annotations){const url=safeLink(a.url);if(a.subtype!=='Link'||!url||!Array.isArray(a.rect))continue;
   const [x,y,w,h]=positionLink(a.rect,renderView);if(![x,y,w,h].every(Number.isFinite)||w<=0||h<=0)continue;
   const link=document.createElement('a');link.href=url;link.target='_blank';link.rel='noopener noreferrer';link.setAttribute('aria-label','Ouvrir le lien PDF '+(++count));link.style.cssText='position:absolute;display:block;left:'+x+'%;top:'+y+'%;width:'+w+'%;height:'+h+'%;background:transparent';stage.append(link);
  }
  note.textContent='Page originale • '+count+' liens actifs';dialog.showModal();status.textContent='Page ouverte en lecture seule.';
 }catch(e){status.textContent='Impossible de lire : '+e.message;if(active){await active.destroy().catch(()=>{});active=null;}}
 finally{choose.disabled=false;}
};
})();
