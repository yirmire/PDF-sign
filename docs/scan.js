"use strict";
// Local image pipeline. No network or storage.
async function prepareScan(file, options) {
  const bytes=new Uint8Array(await file.arrayBuffer());
  const png=bytes[0]===137&&bytes[1]===80&&bytes[2]===78&&bytes[3]===71;
  const jpg=bytes[0]===255&&bytes[1]===216;
  if(!png&&!jpg)throw Error("Use apenas JPEG ou PNG.");
  const bitmap=await createImageBitmap(new Blob([bytes],{type:png?"image/png":"image/jpeg"}));
  try{
    if(bitmap.width*bitmap.height>40000000)throw Error("Imagem acima de 40 megapixels.");
    const crop=options.crop/100;
    const sx=Math.floor(bitmap.width*crop),sy=Math.floor(bitmap.height*crop);
    const sw=bitmap.width-2*sx,sh=bitmap.height-2*sy;
    const scale=Math.min(1,2400/Math.max(sw,sh));
    const w=Math.max(1,Math.round(sw*scale)),h=Math.max(1,Math.round(sh*scale));
    const rotated=options.rotation===90||options.rotation===270;
    const canvas=document.createElement("canvas");canvas.width=rotated?h:w;canvas.height=rotated?w:h;
    const ctx=canvas.getContext("2d",{willReadFrequently:options.filter!=="original"});
    ctx.fillStyle="#fff";ctx.fillRect(0,0,canvas.width,canvas.height);
    ctx.translate(canvas.width/2,canvas.height/2);ctx.rotate(options.rotation*Math.PI/180);
    ctx.drawImage(bitmap,sx,sy,sw,sh,-w/2,-h/2,w,h);
    if(options.filter!=="original"){
      const data=ctx.getImageData(0,0,canvas.width,canvas.height);
      for(let i=0;i<data.data.length;i+=4){
        let g=.299*data.data[i]+.587*data.data[i+1]+.114*data.data[i+2];
        if(options.filter==="contrast")g=Math.max(0,Math.min(255,(g-128)*1.65+128));
        if(options.filter==="bw")g=g>155?255:0;
        data.data[i]=data.data[i+1]=data.data[i+2]=g;
      }
      ctx.putImageData(data,0,0);
    }
    return canvas;
  }finally{bitmap.close()}
}
function scanOptions(){
  const crop=Number(document.getElementById("scanCrop").value),rotation=Number(document.getElementById("scanRotation").value),filter=document.getElementById("scanFilter").value;
  if(!Number.isFinite(crop)||crop<0||crop>20||![0,90,180,270].includes(rotation)||!["original","gray","contrast","bw"].includes(filter))throw Error("Ajustes de imagem inválidos.");
  return {crop,rotation,filter};
}
document.getElementById("scanPreview").addEventListener("click",async()=>{
 const button=document.getElementById("scanPreview"),preview=document.getElementById("scanCanvas");button.disabled=true;preview.hidden=true;
 try{const file=document.getElementById("images").files[0]||document.getElementById("camera").files[0];if(!file)throw Error("Selecione uma imagem.");if(file.size>40*1024*1024)throw Error("Imagem acima de 40 MB.");const c=await prepareScan(file,scanOptions());preview.width=c.width;preview.height=c.height;preview.getContext("2d").drawImage(c,0,0);preview.hidden=false;status("Prévia gerada. Confira o recorte.");}catch(e){status(e.message)}finally{button.disabled=false}
});
for(const id of ["images","camera","scanCrop","scanRotation","scanFilter"])document.getElementById(id).addEventListener("change",()=>{const c=document.getElementById("scanCanvas");c.hidden=true;c.width=c.height=1});
