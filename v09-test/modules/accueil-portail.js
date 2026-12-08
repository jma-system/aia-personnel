(()=>{
'use strict';
const main=document.querySelector('main'),home=document.getElementById('home');
if(!main||!home||document.getElementById('aia-hub'))return;
const css=document.createElement('style');
css.textContent='body.aia-hub-active main>*:not(#aia-hub){display:none!important}#aia-hub{background:transparent;border:0;padding:0;margin:0;box-shadow:none}#aia-hub[hidden],#aia-hub .hub-inner[hidden],#aia-hub .hub-grid[hidden]{display:none!important}#aia-hub .hub-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;padding:0 2px;margin-top:clamp(25px,10vh,85px)}#aia-hub .hub-tile{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:13px;min-height:142px;min-width:0;padding:10px 5px;border:2px solid #70a9e4;border-radius:18px;background:linear-gradient(180deg,#d4eaff,#acd5ff)!important;color:#103e79!important;text-align:center;text-decoration:none;font-size:clamp(11px,2.7vw,16px);font-weight:750;overflow-wrap:anywhere;box-shadow:0 3px 8px #0b55a21c}#aia-hub .hub-tile:nth-child(3n+2){background:linear-gradient(180deg,#e3f1ff,#c3e1ff)!important}#aia-hub .hub-tile:nth-child(3n){background:linear-gradient(180deg,#c8e4ff,#9fccff)!important}#aia-hub .hub-tile:active{background:#77b9fb!important}#aia-hub .hub-tile svg{width:44px;height:44px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round;flex:none}#aia-hub .hub-tile:focus-visible{outline:3px solid #2673af;outline-offset:2px}#aia-hub .hub-inner{padding:18px 6px;min-height:240px}#aia-hub .hub-inner h2{margin:18px 0;font-size:21px}#aia-hub .hub-inner p{color:#52657c;line-height:1.5}@media(min-width:600px){#aia-hub .hub-grid{gap:16px}#aia-hub .hub-tile{min-height:165px;font-size:17px}}@media(max-width:350px){#aia-hub .hub-grid{gap:7px}#aia-hub .hub-tile{min-height:115px;gap:9px}#aia-hub .hub-tile svg{width:35px;height:35px}}@media print{#aia-hub{display:none!important}}';
document.head.append(css);
const page=document.createElement('section');page.id='aia-hub';page.className='card';page.setAttribute('aria-label','Nouvel accueil AIA');
const grid=document.createElement('div');grid.className='aia-modern-grid';const inner=document.createElement('div');inner.className='hub-inner';inner.hidden=true;
function openHub(){delete document.body.dataset.aiaUniverse;page.hidden=false;grid.hidden=false;inner.hidden=true;document.body.classList.add('aia-hub-active');window.scrollTo(0,0);}
function leaveHub(target,universe){document.body.dataset.aiaUniverse=universe;document.body.classList.remove('aia-hub-active');page.hidden=true;window.show(target);}
function placeholder(name,universe){document.body.dataset.aiaUniverse=universe;grid.hidden=true;inner.hidden=false;inner.replaceChildren();const back=document.createElement('button');back.textContent='← Accueil';back.onclick=openHub;const title=document.createElement('h2');title.textContent=name;inner.append(back,title);if(name==='RÉGLAGES'){
 const btn=document.createElement('button');btn.textContent='Changer le mode clair / nuit';
 btn.onclick=()=>document.getElementById('aia-theme-toggle')?.click();inner.append(btn);
 const preset=document.createElement('section');preset.setAttribute('aria-label','Gabarit des fiches illustrées');
 preset.style.cssText='margin-top:20px;padding:14px;border:1px solid #8cc4dc;border-radius:12px;background:#edf8ff;color:#172234';
 const h=document.createElement('h3');h.textContent='Gabarit — Fiches illustrées';h.style.cssText='font-size:17px;margin:0 0 8px';
 const status=document.createElement('p');status.textContent='Chargement du gabarit…';status.style.cssText='font-size:14px;margin:0';
 preset.append(h,status);inner.append(preset);
 fetch('./standards/gabarit-six-fiches.json?v=3-standard-futur',{cache:'no-store'}).then(response=>{
  if(!response.ok)throw Error('Gabarit indisponible');
  return response.json();
 }).then(data=>{
  if(data.schema!==1||data.id!=='aia-fiches-illustrees-six'||!Array.isArray(data.examples)||data.examples.length!==6)throw Error('Gabarit invalide');
  if(!preset.isConnected)return;
  status.textContent='Modèle de référence : '+data.examples.length+' fiches déjà validées. Non appliqué automatiquement.';
  const lines=[
   'Bandeau bleu et question en titre',
   'Illustration à gauche ; 3 ou 4 encadrés à droite',
   'Verdana et liens bibliques directs vers JW.org',
   'QR code, PDF et Partager en bas'
  ];
  const list=document.createElement('ul');list.style.cssText='font-size:14px;line-height:1.55;padding-left:22px';
  for(const item of lines){const li=document.createElement('li');li.textContent=item;list.append(li)}
  const note=document.createElement('p');note.textContent='Gabarit enregistré pour les prochaines créations ; les six fiches actuelles restent inchangées.';
  note.style.cssText='font-size:13px;margin:8px 0 0';preset.append(list);
  const dimensionsHeading=document.createElement('h4');dimensionsHeading.textContent='Dimensions des 6 fiches (fichiers WebP)';dimensionsHeading.style.cssText='font-size:14px;margin:12px 0 6px';preset.append(dimensionsHeading);
  const dimensionsList=document.createElement('ul');dimensionsList.style.cssText='font-size:13px;line-height:1.55;padding-left:22px';
  for(const fiche of data.examples){
   const li=document.createElement('li');
   li.textContent=fiche.title+' : '+fiche.widthPx+' × '+fiche.heightPx+' px';
   dimensionsList.append(li);
  }
  preset.append(dimensionsList);
  note.textContent='STANDARD NOUVELLES FICHES : '+data.dimensions.futureStandard.widthPx+' × '+data.dimensions.futureStandard.heightPx+' px (modèle FAMILLE). Les six premières restent strictement inchangées.';
  preset.append(note);
 }).catch(()=>{status.textContent='Gabarit enregistré dans GitHub, mais chargement indisponible pour le moment.'});
}else{const p=document.createElement('p');p.textContent='Espace indépendant à construire, sans modifier les pages existantes.';inner.append(p)}window.scrollTo(0,0);}
function validSavedImage(value){
 return typeof value==='string' && ( /^data:image\/(?:webp|jpeg|png);base64,[A-Za-z0-9+/]+={0,2}$/.test(value) && value.length<=1400000 || /^\.\/data\/accueil-vignettes\/[a-z0-9-]+\.(?:webp|jpg|jpeg|png)$/.test(value));
}
function loadSavedImages(doc, fetcher){
 return fetcher('./data/accueil-vignettes.json',{cache:'no-store'}).then(response=>{
  if(!response.ok)throw Error('Mémoire GitHub indisponible');
  return response.json();
 }).then(data=>{
  if(data.schema!==1||!data.images||typeof data.images!=='object'||Array.isArray(data.images))throw Error('Mémoire GitHub invalide');
  return data.images;
 }).catch(()=>{console.warn('AIA : mémoire des vignettes indisponible ; images par défaut conservées.');return {}});
}
function restoreSavedImage(doc,thumb,value,stillCurrent){
 if(!validSavedImage(value)||!stillCurrent())return false;
 const img=doc.createElement('img');img.alt='';
 img.onload=()=>{if(stillCurrent())thumb.replaceChildren(img)};
 img.src=value;return true;
}
function buildModern(grid, leaveHub, placeholder, sprite, doc, URLAPI) {
 const savedImages=loadSavedImages(doc,fetch);
 const groups=[["Étude personnelle",[
 ["Thèmes","M3 5h7l2 3h9v12H3z","indexPanel","repertoire"],
 ["Réunions","M8 2v4 M16 2v4 M3 10h18 M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z M8 14h1m6 0h1m-8 4h1m6 0h1","home","reunions"],
 ["All","M12 2 2 8l10 6 10-6-10-6z M2 12l10 6 10-6 M2 16l10 6 10-6","index","index"]]],
 ["Bibliothèque",[
 ["Fiches","M6 2h9l5 5v15H6z M15 2v6h5 M9 13h8 M9 17h8","library","fiches"],
 ["Rubriques","M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z","rubriques","rubriques"],
 ["Vidéos","M3 4h18v16H3z M10 8l6 4-6 4z","desk","videos"]]],
 ["Liens",[
 ["JW.ORG","M13 3h8v8 M21 3 10 14 M10 3H3v18h18v-7","https://www.jw.org/fr/","jworg"],
 ["WOL","M13 3h8v8 M21 3 10 14 M10 3H3v18h18v-7","https://wol.jw.org/fr/wol/h/r30/lp-f","wol"],
 ["Internet","M2 12h20 M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20 M12 2c-6 5-6 15 0 20 6-5 6-15 0-20","https://www.google.fr/","internet"]]]];
 const style=doc.createElement('style');style.textContent=`
 @media screen {
 body.aia-hub-active:not([data-aia-universe]){background:#f8f9fb!important}
 html[data-aia-theme="dark"] body.aia-hub-active{background:#141c28!important}
 #aia-hub #aia-modern-grid{display:flex;flex-direction:column;gap:clamp(20px,4vh,36px);padding:8px 0 18px;margin:0}
 #aia-hub #aia-modern-grid[hidden]{display:none!important}
 #aia-modern-grid .aia-modern-heading{font-size:clamp(16px,4.7vw,23px);font-weight:750;background:#e8ecf2;border-left:4px solid #15569a;border-radius:4px 7px 7px 4px;padding:8px 10px;margin:0 0 12px;color:#192333}
 #aia-modern-grid .aia-modern-row{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}
 #aia-modern-grid .aia-modern-wrap{position:relative;min-width:0}
 #aia-modern-grid .aia-modern-tile{display:flex;flex-direction:column;align-items:stretch;width:100%;padding:0!important;min-height:0;border:1px solid #e0e5ec!important;border-radius:9px!important;overflow:hidden;text-decoration:none;background:#fff!important;color:#182334!important;box-shadow:0 3px 8px #13263c18;line-height:1.2;text-shadow:none!important}
 #aia-modern-grid .aia-modern-thumb{display:block;width:100%;aspect-ratio:4/3;background-color:#dbe5ef;background-repeat:no-repeat;background-size:300% 300%;position:relative;overflow:hidden}
 #aia-modern-grid .aia-modern-thumb img{width:100%;height:100%;position:absolute;inset:0;object-fit:cover}
 #aia-modern-grid .aia-modern-label{display:flex;align-items:center;justify-content:center;gap:4px;min-height:43px;padding:8px 2px;font-size:clamp(10px,3.2vw,16px);font-weight:700;white-space:nowrap;letter-spacing:-.02em}
 #aia-modern-grid .aia-modern-label svg{width:clamp(13px,4vw,20px);height:clamp(13px,4vw,20px);flex:none;color:#16477b}
 #aia-modern-grid .aia-modern-edit{position:absolute;right:4px;top:4px;width:28px;height:28px;display:grid;place-items:center;padding:0!important;border:1px solid #fff9;border-radius:50%;background:#102438b8!important;color:white!important;font:700 19px/1 system-ui;z-index:2}
 #aia-modern-grid .aia-modern-tile:focus-visible,#aia-modern-grid .aia-modern-edit:focus-visible{outline:3px solid #2673af;outline-offset:2px}
 html[data-aia-theme="dark"] #aia-modern-grid .aia-modern-heading{background:#273549;color:#f1f5fb}
 html[data-aia-theme="dark"] #aia-modern-grid .aia-modern-tile{background:#202c3b!important;color:#f1f5fb!important;border-color:#485b72!important}
 html[data-aia-theme="dark"] #aia-modern-grid .aia-modern-label svg{color:#b4d7ff}
 @media(max-width:350px){#aia-modern-grid .aia-modern-row{gap:5px}#aia-modern-grid .aia-modern-label{gap:2px;font-size:10px}}
 }`;
 doc.head.append(style);
 grid.id='aia-modern-grid';
 let n=0;
 for(const [heading,items] of groups){
  const section=doc.createElement('section'),h=doc.createElement('h2'),row=doc.createElement('div');
  h.className='aia-modern-heading';h.textContent=heading;row.className='aia-modern-row';
  for(const [name,path,target,universe] of items){
   const wrap=doc.createElement('div');wrap.className='aia-modern-wrap';
   const link=target.startsWith('https://'),tile=doc.createElement(link?'a':'button');tile.className='aia-modern-tile';tile.dataset.universe=universe;tile.setAttribute('aria-label',name);
   if(link){tile.href=target;tile.target='_blank';tile.rel='noopener noreferrer'}else{tile.type='button';tile.onclick=()=>target==='index'?window.location.assign('./modules/all/index.html'):target==='rubriques'?placeholder(name,universe):leaveHub(target,universe)}
   const thumb=doc.createElement('span');thumb.className='aia-modern-thumb';thumb.style.backgroundImage='url("data:image/webp;base64,'+sprite+'")';thumb.style.backgroundPosition=((n%3)*50)+'% '+(Math.floor(n/3)*50)+'%';n++;
   const label=doc.createElement('span');label.className='aia-modern-label';label.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+path+'"/></svg>';label.append(doc.createTextNode(name));tile.append(thumb,label);
   savedImages.then(images=>restoreSavedImage(doc,thumb,images[universe],()=>true));
   wrap.append(tile);row.append(wrap);
  }
  section.append(h,row);grid.append(section);
 }
}
buildModern(grid,leaveHub,placeholder,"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",document,URL);
const commandBox=document.getElementById('aia-commands');
const commandInput=commandBox.querySelector('input');
const commandHelp=commandBox.querySelector('[role="status"]');
const commandHint=commandHelp.textContent;
function executeCommand(event){
 if(!event.isTrusted || !commandInput.getClientRects().length)return;
 const action=resolveAiaCommand(commandInput.value);
 if(action==='ambiguous'){
  commandHelp.textContent='Bibliothèque de test ou dossier Drive ? Pour la bibliothèque, tape « Fiches de test ».';
  return;
 }
 const visible=id=>document.getElementById(id)?.getClientRects().length;
 const hub=document.body.classList.contains('aia-hub-active');
 const emptyDesk=visible('desk') && !document.getElementById('videoRef').value && !document.getElementById('deskText').value;
 if(!hub && !visible('library') && !emptyDesk){
  commandHelp.textContent='Commande bloquée sur cet écran pour préserver le travail en cours.';
  return;
 }
 commandHelp.textContent=commandHint;
 switch(action){
  case 'home': window.showHome();break;
  case 'library': window.openLibrary();break;
  case 'desk': window.openDesk();break;
  default: commandHelp.textContent='Commande non reconnue. '+commandHint;return;
 }
 commandInput.value='';
}
commandInput.addEventListener('keydown',event=>{
 if(event.key==='Enter' && !event.isComposing && !event.repeat){
  event.preventDefault();executeCommand(event);
 }
});
commandBox.querySelector('button').addEventListener('click',executeCommand);
page.append(grid,inner);main.prepend(page);
const topHome=document.getElementById('aia-home-top');topHome?.addEventListener('click',e=>{e.preventDefault();e.stopImmediatePropagation();openHub()},true);
window.showHome=openHub;
// Les boutons « Accueil » de la navigation historique gardent une ancienne fonction goHome.
// Intercepter leur clic avant cette fonction pour revenir au portail des neuf rubriques.
document.addEventListener('click',event=>{
 const button=event.target.closest?.('button[data-aia-home], #aia-index-home');
 if(!button)return;
 event.preventDefault();event.stopImmediatePropagation();openHub();
},true);
if(window.AIANavigation)window.AIANavigation.home=openHub;
const oldShow=window.show;
window.show=function(target){if(target==='aia-hub')return openHub();const direct={home:'reunions',indexPanel:'repertoire',library:'fiches',desk:'videos'};if(direct[target])document.body.dataset.aiaUniverse=direct[target];document.body.classList.remove('aia-hub-active');page.hidden=true;return oldShow(target)};
const params=new URLSearchParams(location.search);
if(!params.has('aia'))openHub();else page.hidden=true;
})();