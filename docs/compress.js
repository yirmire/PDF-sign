"use strict";
(()=>{const el=id=>document.getElementById(id),file=el("compressFile"),mode=el("compressMode"),consent=el("compressConsent"),start=el("compressRun"),clear=el("compressClear"),cancel=el("compressCancel"),download=el("compressDownload"),progress=el("compressProgress"),result=el("compressResult"),say=s=>el("compressStatus").textContent=s;
const profiles={high:{dpi:180,max:2000,quality:.88},balanced:{dpi:140,max:1600,quality:.72},strong:{dpi:96,max:1100,quality:.50}};
let busy=false,stopped=false,url=null,task=null,renderTask=null;
const size=n=>n>=1048576?(n/1048576).toLocaleString("pt-BR",{maximumFractionDigits:2})+" MiB":(n/1024).toLocaleString("pt-BR",{maximumFractionDigits:1})+" KiB";
function resetResult(){if(url)URL.revokeObjectURL(url);url=null;download.removeAttribute("href");download.hidden=true;result.hidden=true;progress.hidden=true;progress.value=0}
function sync(){const raster=mode.value!=="structure";el("compressRasterNotice").hidden=!raster;consent.disabled=busy||!raster;start.disabled=busy||!file.files.length||(raster&&!consent.checked);file.disabled=mode.disabled=clear.disabled=busy;cancel.hidden=!busy;cancel.disabled=stopped;el("compressOriginal").textContent=file.files[0]?size(file.files[0].size):"Nenhum arquivo"}
function checkCancel(){if(stopped)throw Error("Operação cancelada.")}
function showResult(input,output){el("compressBefore").textContent=size(input);el("compressAfter").textContent=size(output);const percent=(input-output)/input*100;el("compressSavings").textContent=(percent>0?percent:0).toLocaleString("pt-BR",{maximumFractionDigits:1})+"%";el("compressBar").value=Math.min(100,Math.max(0,percent));result.hidden=false}
async function rasterize(bytes,profile){
 await ensurePdfRenderer();checkCancel();
 task=pdfjsLib.getDocument({data:bytes.slice(),isEvalSupported:false,disableWorkerRendering:true});
 const doc=await task.promise;checkCancel();
 if(doc.numPages<1||doc.numPages>30)throw Error("Limite de 30 páginas para compactação por imagem.");
 const out=await PDFLib.PDFDocument.create();let total=0;progress.max=doc.numPages;
 for(let i=1;i<=doc.numPages;i++){
  checkCancel();say("Comprimindo página "+i+" de "+doc.numPages+"…");const p=await doc.getPage(i);let canvas;
  try{checkCancel();const base=p.getViewport({scale:1});if(!Number.isFinite(base.width)||!Number.isFinite(base.height)||base.width<=0||base.height<=0||base.width>14400||base.height>14400)throw Error("Dimensões de página não suportadas.");
   const scale=Math.min(profile.dpi/72,profile.max/Math.max(base.width,base.height),Math.sqrt(4000000/(base.width*base.height)));
   const view=p.getViewport({scale});canvas=document.createElement("canvas");canvas.width=Math.max(1,Math.floor(view.width));canvas.height=Math.max(1,Math.floor(view.height));
   const ctx=canvas.getContext("2d");if(!ctx)throw Error("Memória gráfica indisponível.");
   renderTask=p.render({canvasContext:ctx,canvas,viewport:view,background:"rgb(255,255,255)"});await renderTask.promise;renderTask=null;checkCancel();
   const blob=await new Promise(resolve=>canvas.toBlob(resolve,"image/jpeg",profile.quality));if(!blob||blob.type!=="image/jpeg")throw Error("Codificação JPEG indisponível.");
   total+=blob.size;if(total>40*1024*1024)throw Error("Resultado acima do limite de memória desta versão.");
   checkCancel();const img=await out.embedJpg(await blob.arrayBuffer()),page=out.addPage([base.width,base.height]);page.drawImage(img,{x:0,y:0,width:base.width,height:base.height});
  }finally{renderTask=null;if(canvas)canvas.width=canvas.height=1;p.cleanup()}
  progress.value=i;
 }
 checkCancel();return out.save({useObjectStreams:true});
}
file.addEventListener("change",()=>{resetResult();consent.checked=false;say("");sync()});
mode.addEventListener("change",()=>{resetResult();consent.checked=false;say("");sync()});
consent.addEventListener("change",sync);
clear.onclick=()=>{if(busy)return;resetResult();file.value="";consent.checked=false;say("Arquivo e resultado removidos da interface.");sync()};
cancel.onclick=()=>{if(!busy)return;stopped=true;cancel.disabled=true;say("Cancelando…");if(renderTask)try{renderTask.cancel()}catch{}};
start.onclick=async()=>{if(busy)return;resetResult();const f=file.files[0],choice=mode.value;if(!f||!f.size||f.size>40*1024*1024){say("Selecione um PDF válido de até 40 MB.");return}
 if(choice!=="structure"&&(!profiles[choice]||!consent.checked))return;
 busy=true;stopped=false;sync();progress.hidden=false;progress.max=1;say("Lendo o PDF localmente…");
 try{const bytes=new Uint8Array(await f.arrayBuffer());checkCancel();const doc=await PDFLib.PDFDocument.load(bytes,{updateMetadata:false});const count=doc.getPageCount();if(count<1||count>(choice==="structure"?300:30))throw Error("Quantidade de páginas acima do limite do modo escolhido.");
 let candidate;if(choice==="structure"){say("Otimizando a estrutura do PDF…");candidate=await doc.save({useObjectStreams:true,updateFieldAppearances:false,addDefaultPage:false});progress.value=1}else{candidate=await rasterize(bytes,profiles[choice])}
 checkCancel();const verify=await PDFLib.PDFDocument.load(candidate,{updateMetadata:false});if(verify.getPageCount()!==count)throw Error("A contagem de páginas mudou; resultado descartado.");
 showResult(bytes.length,candidate.length);
 if(candidate.length>=bytes.length){say("Não houve redução de tamanho. Mantenha o original; nenhuma cópia maior foi oferecida.");return}
 url=URL.createObjectURL(new Blob([candidate],{type:"application/pdf"}));download.href=url;download.hidden=false;say("Cópia reduzida pronta. Revise todas as páginas antes de compartilhar.");download.focus();
 }catch(e){resetResult();say(stopped?"Operação cancelada. Nenhum resultado disponibilizado.":"Não foi possível comprimir: "+e.message)}
 finally{if(task){try{await task.destroy()}catch{}task=null}renderTask=null;busy=false;stopped=false;progress.hidden=true;sync()}
};
window.addEventListener("pagehide",e=>{if(!e.persisted){stopped=true;if(renderTask)try{renderTask.cancel()}catch{}if(task)task.destroy().catch(()=>{});resetResult()}});
sync();
})();
