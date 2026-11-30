/* MODE B : entrée FICHES/A et lecteur plein écran indépendant. Aucun stockage. */
(function setupFidele(){
'use strict';
const panel=document.getElementById('indexPanel'),tabs=panel?.querySelector('.aia-index-tabs');
if(!panel||!tabs||document.getElementById('aia-pdf-fidele'))return;
const asset='./data/AIA-Tracts-pilote-Avenir-corrige.pdf';
const box=document.createElement('section');box.id='aia-pdf-fidele';box.hidden=true;
const style=document.createElement('style');style.textContent=`
.aia-pdf-cell{min-width:0;position:relative}.aia-pdf-cell .aia-index-tile{position:relative;width:100%}.aia-pdf-cell .aia-gallery-tick{position:absolute;top:5px;right:5px;width:24px;height:24px;border:2px solid #2369a5;border-radius:50%;background:white;color:#2369a5;display:grid;place-items:center;z-index:2}.aia-pdf-cell .aia-gallery-tick[hidden]{display:none!important}.aia-pdf-cell .aia-pdf-rename,#aia-pdf-fidele .aia-pdf-rename{width:36px!important;min-height:32px;padding:3px!important;margin:4px 0;font-size:18px} #aia-pdf-fidele[hidden],#aia-fidele-screen[hidden]{display:none!important}
#aia-pdf-fidele{margin:0;padding:0;min-width:0;color:#17385c}
#aia-pdf-fidele button{position:relative;width:100%;min-width:0;display:flex;flex-direction:column;align-items:center;gap:8px;text-align:center;background:#e8f3ff!important;color:#16385b!important;border:1px solid #a2c5e7;padding:6px}
#aia-fidele-thumb{width:100%;height:auto;max-height:150px;object-fit:contain;background:white;border-radius:6px}
.aia-gallery-grid:has(#aia-pdf-fidele),.aia-gallery-grid:has([data-aia-imported-pdf]){display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:8px!important} #aia-pdf-fidele .aia-gallery-tick{position:absolute;top:5px;right:5px;width:24px;height:24px;border:2px solid #2369a5;border-radius:50%;background:white;color:#2369a5;display:grid;place-items:center} #aia-pdf-fidele .aia-gallery-tick[hidden]{display:none!important} #aia-pdf-fidele p:empty{display:none} #aia-pdf-fidele p{font-size:13px;margin:6px 0 0;color:#415b72!important}
#aia-fidele-screen:not([hidden]){display:flex!important;position:fixed!important;inset:0!important;z-index:2147483647!important;flex-direction:column;background:#111!important;color:white!important;overflow:hidden}
#aia-fidele-toolbar{display:flex;flex:none;align-items:center;gap:8px;padding:10px;background:#152d49;color:white}
#aia-fidele-toolbar button{min-height:44px;background:white!important;color:#172d44!important}
#aia-fidele-scroll{flex:1;min-height:0;overflow:auto;padding:8px 6px 24px}
#aia-fidele-stage{position:relative;width:100%;max-width:760px;margin:auto;background:white}
#aia-fidele-stage canvas{display:block;width:100%!important;height:auto!important}
#aia-fidele-stage a{position:absolute;display:block;background:transparent;z-index:1}
#aia-fidele-stage a:focus-visible{outline:2px solid #1268bc}
#aia-fidele-note{max-width:760px;margin:8px auto;color:white!important;font:14px/1.4 system-ui}
`;
document.head.append(style);
box.innerHTML='<button type="button" id="aia-fidele-choose"><canvas id="aia-fidele-thumb" hidden aria-hidden="true"></canvas><strong>L’AVENIR</strong></button><input type="file" accept=".pdf,application/pdf" hidden><p role="status"></p>';

const input=box.querySelector('input'),status=box.querySelector('[role=status]'),choose=box.querySelector('button');
function updateVisibility(){
 const category=tabs.querySelector('button.selected')?.textContent?.trim();
 const letter=panel.querySelector('.aia-index-letters button.selected')?.textContent?.trim();
 box.hidden=category!=='FICHES'||!!letter&&letter!=='A';
 if(box.hidden)box.remove();
}
panel.addEventListener('aia:index-render',updateVisibility);
panel.addEventListener('aia:pdf-gallery',e=>{
 const {category,letter,selected,view}=e.detail;
 if(category==='FICHES'&&letter==='A'&&selected==='Avenir'){box.hidden=false;(view.querySelector('.aia-gallery-grid')||view).prepend(box);registerPdf(view,choose,'pdf-avenir','L’AVENIR');loadThumbnail();}else box.remove();
 showImports(category,letter,selected,view);
});
const screen=document.createElement('section');screen.id='aia-fidele-screen';screen.hidden=true;screen.setAttribute('role','dialog');screen.setAttribute('aria-modal','true');screen.setAttribute('aria-label','Fiche PDF L’AVENIR');
screen.innerHTML='<div id="aia-fidele-toolbar"><button type="button">← Retour</button><strong>Fiche — L’AVENIR</strong></div><div id="aia-fidele-scroll"><p id="aia-fidele-note" role="status"></p><div id="aia-fidele-stage"></div></div>';
document.body.append(screen);
const stage=screen.querySelector('#aia-fidele-stage'),note=screen.querySelector('#aia-fidele-note'),close=screen.querySelector('button');
let active=null,sequence=0,loadingLib=null,overflow='';
function closeScreen(){
 sequence++;screen.hidden=true;stage.replaceChildren();document.body.style.overflow=overflow;
 if(active){active.destroy().catch(()=>{});active=null;}
 choose.disabled=false;choose.focus();
}
close.onclick=closeScreen;
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!screen.hidden)closeScreen();});
function library(){
 if(window.pdfjsLib)return Promise.resolve(window.pdfjsLib);
 if(!loadingLib)loadingLib=new Promise((resolve,reject)=>{
  const script=document.createElement('script');script.src='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js';script.onload=()=>window.pdfjsLib?resolve(window.pdfjsLib):reject(Error('Lecteur absent'));script.onerror=()=>reject(Error('Lecteur inaccessible'));document.head.append(script);
 }).catch(e=>{loadingLib=null;throw e});
 return loadingLib;
}
let thumbnailLoading=false,thumbnailReady=false;
async function loadThumbnail(){
 if(thumbnailLoading||thumbnailReady)return;
 thumbnailLoading=true;let pdf;
 try{
  const lib=await library();lib.GlobalWorkerOptions.workerSrc='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
  pdf=await lib.getDocument({url:asset,isEvalSupported:false}).promise;
  const page=await pdf.getPage(1),base=page.getViewport({scale:1}),v=page.getViewport({scale:360/base.width});
  const canvas=box.querySelector('#aia-fidele-thumb');canvas.width=Math.ceil(v.width);canvas.height=Math.ceil(v.height);
  await page.render({canvasContext:canvas.getContext('2d'),viewport:v}).promise;
  canvas.hidden=false;thumbnailReady=true;
 }catch(e){console.warn('Miniature PDF indisponible',e);}
 finally{if(pdf)await pdf.destroy().catch(()=>{});thumbnailLoading=false;}
}
const imports=[];
let pilotTitle='L’AVENIR';
function renameControl(container,get,set){const b=document.createElement('button');b.type='button';b.className='aia-pdf-rename';b.textContent='✎';b.setAttribute('aria-label','Renommer la fiche');b.onclick=()=>{const name=prompt('Nom de la fiche',get());if(name?.trim())set(name.trim().slice(0,100));};container.append(b);}
renameControl(box,()=>pilotTitle,name=>{pilotTitle=name;choose.querySelector('strong').textContent=name;});
function registerPdf(view,button,id,label){
 let tick=button.querySelector('.aia-gallery-tick');
 if(!tick){tick=document.createElement('span');tick.className='aia-gallery-tick';tick.hidden=true;button.append(tick);}
 if(button===choose&&button.aiaOriginalOpen)button.onclick=button.aiaOriginalOpen;
 if(button===choose)button.aiaOriginalOpen=button.onclick;
 view.aiaRegisterPdf?.({id,label,readOnly:true},button,tick);
 const selection=panel.querySelector('.aia-gallery-choose');tick.hidden=selection?.getAttribute('aria-pressed')!=='true';
}
function showImports(category,letter,selected,view){
 const grid=view.querySelector('.aia-gallery-grid')||view;
 for(const item of imports.filter(x=>x.category===category&&x.letter===letter&&x.selected===selected)){
  const b=document.createElement('button');b.type='button';b.className='aia-index-tile';b.dataset.aiaImportedPdf='1';
  const img=document.createElement('img');img.src=item.thumb;img.alt='';img.style.cssText='width:100%;height:auto;object-fit:contain';
  const title=document.createElement('strong');title.textContent=item.title;b.append(img,title);
  b.onclick=()=>render(item.bytes,item.title,item.page);const cell=document.createElement('div');cell.className='aia-pdf-cell';cell.dataset.aiaImportedPdf='1';delete b.dataset.aiaImportedPdf;cell.append(b);grid.append(cell);registerPdf(view,b,'pdf-import-'+imports.indexOf(item),item.title);renameControl(cell,()=>item.title,name=>{item.title=name;title.textContent=name;});
 }
}
window.AIAImportFidele=async(file,target)=>{
 let pdf;
 try{
  if(file.size>30000000)throw Error('PDF trop volumineux');
  const bytes=await file.arrayBuffer(),lib=await library();
  lib.GlobalWorkerOptions.workerSrc='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
  pdf=await lib.getDocument({data:new Uint8Array(bytes.slice(0)),isEvalSupported:false}).promise;
  if(pdf.numPages>50)throw Error('Maximum 50 pages pour ce test');
  const batch=[];
  let chosen=1;
  if(pdf.numPages>1){
   chosen=await new Promise(resolve=>{
    const dialog=document.createElement('dialog');
    dialog.style.cssText='width:90%;max-width:480px;max-height:85vh;overflow:auto;background:white;color:#17385c;border:1px solid #aac2d8;border-radius:12px;padding:12px';
    const title=document.createElement('h3');title.textContent='Choisir une page — '+pdf.numPages+' pages';
    const cancel=document.createElement('button');cancel.type='button';cancel.textContent='Annuler';
    const grid=document.createElement('div');grid.style.cssText='display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin-top:12px';
    dialog.append(title,cancel,grid);document.body.append(dialog);
    let done=false;
    const finish=n=>{if(done)return;done=true;dialog.close();dialog.remove();resolve(n);};
    cancel.onclick=()=>finish(0);dialog.addEventListener('cancel',e=>{e.preventDefault();finish(0);});
    dialog.showModal();
    (async()=>{try{for(let n=1;n<=pdf.numPages&&!done;n++){
     const page=await pdf.getPage(n),base=page.getViewport({scale:1}),v=page.getViewport({scale:180/base.width});
     const canvas=document.createElement('canvas');canvas.width=Math.ceil(v.width);canvas.height=Math.ceil(v.height);canvas.style.cssText='width:100%;height:auto';
     await page.render({canvasContext:canvas.getContext('2d'),viewport:v}).promise;
     if(done)return;
     const b=document.createElement('button');b.type='button';b.style.cssText='min-width:0;padding:5px;background:#eef5ff;color:#17385c';const label=document.createElement('span');label.textContent='Page '+n;b.append(canvas,label);b.onclick=()=>finish(n);grid.append(b);
    }}catch(e){if(!done){alert('Aperçu impossible : '+e.message);finish(0);}}})();
   });
  }
  if(!chosen)return;
  for(const n of [chosen]){
   const page=await pdf.getPage(n),base=page.getViewport({scale:1}),v=page.getViewport({scale:360/base.width});
   const canvas=document.createElement('canvas');canvas.width=Math.ceil(v.width);canvas.height=Math.ceil(v.height);
   await page.render({canvasContext:canvas.getContext('2d'),viewport:v}).promise;
   batch.push({category:target.category,letter:target.letter,selected:target.category==='THÈMES'?target.topic:target.subtheme,bytes,page:n,title:file.name.replace(/\.pdf$/i,'')+(pdf.numPages>1?' — '+n:''),thumb:canvas.toDataURL('image/png')});
  }
  imports.push(...batch);
  const view=panel.querySelector('.aia-gallery-list');
  const category=tabs.querySelector('.selected')?.textContent;
  const letter=panel.querySelector('.aia-index-letters .selected')?.textContent||'';
  const selected=category==='THÈMES'?panel.querySelector('.aia-repertoire-header h3')?.textContent:panel.querySelector('.aia-subtheme-tab.selected')?.textContent;
  if(view){view.querySelectorAll('[data-aia-imported-pdf]').forEach(x=>x.remove());showImports(category,category==='THÈMES'?'':letter,selected,view);}
  alert(batch.length+' page(s) importée(s) pour cet essai. Non enregistrées après fermeture ou rafraîchissement.');
 }catch(e){alert('Import PDF impossible : '+e.message);}
 finally{if(pdf)await pdf.destroy().catch(()=>{});}
};
updateVisibility();
function positionLink(rect,viewport){
 const [x1,y1,x2,y2]=viewport.convertToViewportRectangle(rect);
 return [100*Math.min(x1,x2)/viewport.width,100*Math.min(y1,y2)/viewport.height,100*Math.abs(x2-x1)/viewport.width,100*Math.abs(y2-y1)/viewport.height];
}
function safeLink(value){try{const u=new URL(value);return u.protocol==='https:'||u.protocol==='http:'?u.href:null}catch{return null}}
async function render(bytes,title='L’AVENIR',pageNumber=1){
 screen.querySelector('#aia-fidele-toolbar strong').textContent='Fiche — '+title;
 const token=++sequence;choose.disabled=true;overflow=document.body.style.overflow;document.body.style.overflow='hidden';stage.replaceChildren();screen.hidden=false;note.textContent='Chargement de la page originale…';close.focus();
 try{
  const lib=await library();if(token!==sequence)return;
  lib.GlobalWorkerOptions.workerSrc='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
  const task=lib.getDocument({data:new Uint8Array(bytes.slice(0)),isEvalSupported:false});const pdf=await task.promise;
  if(token!==sequence){await pdf.destroy();return;}active=pdf;
  const page=await pdf.getPage(pageNumber),view=page.getViewport({scale:1}),v=page.getViewport({scale:Math.min(3,1800/view.width)});
  const canvas=document.createElement('canvas');canvas.width=Math.ceil(v.width);canvas.height=Math.ceil(v.height);
  await page.render({canvasContext:canvas.getContext('2d'),viewport:v}).promise;
  const annotations=await page.getAnnotations({intent:'display'});if(token!==sequence)return;
  stage.replaceChildren(canvas);let count=0;
  for(const a of annotations){const url=safeLink(a.url);if(a.subtype!=='Link'||!url||!Array.isArray(a.rect))continue;
   const [x,y,w,h]=positionLink(a.rect,v);if(![x,y,w,h].every(Number.isFinite)||w<=0||h<=0)continue;
   const link=document.createElement('a');link.href=url;link.target='_blank';link.rel='noopener noreferrer';link.setAttribute('aria-label','Ouvrir le lien PDF '+(++count));link.style.cssText='left:'+x+'%;top:'+y+'%;width:'+w+'%;height:'+h+'%';stage.append(link);
  }
  note.textContent='Page originale • '+count+' liens disponibles';
  status.textContent='Page ouverte en lecture seule.';
 }catch(e){if(token===sequence)note.textContent='Impossible de lire : '+e.message;}
}
choose.onclick=async()=>{
 choose.disabled=true;status.textContent='Recherche du PDF dans AIA…';
 try{
  const response=await fetch(asset,{cache:'no-store'});if(!response.ok)throw Error('PDF absent');
  const bytes=await response.arrayBuffer();
  if(new TextDecoder().decode(bytes.slice(0,5))!=='%PDF-')throw Error('PDF absent');
  await render(bytes,pilotTitle);
 }catch(e){status.textContent='PDF pas encore déposé dans GitHub. Tu peux choisir le fichier corrigé pour un essai local.';input.hidden=false;choose.disabled=false;}
};
input.onchange=async()=>{const file=input.files?.[0];input.value='';if(!file)return;if(file.size>30000000){status.textContent='PDF trop volumineux.';return;}try{await render(await file.arrayBuffer());}catch(e){status.textContent='Lecture impossible : '+e.message;}};
})();
