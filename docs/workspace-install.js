"use strict";
(()=>{const install=document.getElementById("workspace-install"),installStatus=document.getElementById("workspace-install-status"),prepare=document.getElementById("workspace-prepare-editor"),status=document.getElementById("workspace-editor-status");let prompt=null;
function installed(){return matchMedia("(display-mode: standalone)").matches||navigator.standalone===true}
function guidance(){if(installed()){install.hidden=true;installStatus.textContent="Aplicativo aberto no modo instalado."}}
guidance();
window.addEventListener("beforeinstallprompt",e=>{e.preventDefault();prompt=e;if(!installed())install.hidden=false});
window.addEventListener("appinstalled",()=>{prompt=null;install.hidden=true;installStatus.textContent="Instalação concluída pelo navegador."});
install.addEventListener("click",async()=>{if(!prompt)return;const current=prompt;prompt=null;install.hidden=true;try{await current.prompt();const result=await current.userChoice;installStatus.textContent=result.outcome==="accepted"?"Instalação solicitada. Confira a tela inicial.":"Instalação cancelada. Você pode usar o menu do navegador."}catch{installStatus.textContent="Use o menu do navegador para instalar."}});
prepare.addEventListener("click",async()=>{if(!("serviceWorker" in navigator)||!window.isSecureContext){status.textContent="Este navegador não oferece preparação offline.";return}
prepare.disabled=true;status.textContent="Preparando recursos do editor PDF…";
try{await navigator.serviceWorker.ready;const registration=await navigator.serviceWorker.register("../sw.js",{scope:"../",updateViaCache:"none"});const deadline=Date.now()+30000;while(!registration.active&&Date.now()<deadline){if(registration.installing?.state==="redundant")throw Error("Instalação interrompida.");await new Promise(resolve=>setTimeout(resolve,250))}
if(!registration.active)throw Error("O navegador ainda não ativou o editor offline.");
const cache=await caches.open("pdf-signer-pro-v3-beta6");
const paths=["../index.html","../styles.css","../app.js","../editor-bootstrap.mjs","../pdf-lib.min.js","editor-theme.js","pdf-engine/pdf.min.mjs","pdf-engine/pdf.worker.min.mjs"];
if(!(await Promise.all(paths.map(path=>cache.match(new URL(path,location.href).href)))).every(Boolean))throw Error("Cache incompleto. Abra o editor online e tente novamente.");
status.textContent="Recursos do editor preparados. Confira a abertura em modo avião antes de confiar no uso offline.";
}catch(e){status.textContent="Preparação não confirmada: "+e.message}finally{prepare.disabled=false}});
})();
