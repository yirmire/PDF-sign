"use strict";
(()=>{const $=id=>document.getElementById(id),form=$("vaultForm"),enc=new TextEncoder(),dec=new TextDecoder("utf-8",{fatal:true}),limit=40*1024*1024,magic=enc.encode("YDV1"),rounds=600000;let busy=false;
const say=s=>$("vaultStatus").textContent=s;
async function key(password,salt){const raw=await crypto.subtle.importKey("raw",enc.encode(password),"PBKDF2",false,["deriveKey"]);return crypto.subtle.deriveKey({name:"PBKDF2",hash:"SHA-256",salt,iterations:rounds},raw,{name:"AES-GCM",length:256},false,["encrypt","decrypt"])}
function save(data,name){const u=URL.createObjectURL(new Blob([data],{type:"application/octet-stream"}));const a=document.createElement("a");a.href=u;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(u),10000)}
function sync(){const on=$("vaultMode").value==="encrypt";$("vaultConfirmLabel").hidden=!on;$("vaultConfirm").required=on;$("vaultPassword").minLength=on?12:1;}
$("vaultMode").onchange=sync;form.addEventListener("reset",()=>setTimeout(()=>{sync();say("")},0));sync();
form.onsubmit=async e=>{e.preventDefault();if(busy)return;const mode=$("vaultMode").value,file=$("vaultFile").files[0],password=$("vaultPassword").value,confirm=$("vaultConfirm").value;
busy=true;for(const el of form.elements)el.disabled=true;say("Processando localmente…");
try{if(!window.isSecureContext||!crypto.subtle)throw Error("Use HTTPS ou localhost para criptografia.");if(!file||file.size>limit+(mode==="decrypt"?65536:0))throw Error("Arquivo acima do limite.");if(!password||password.length>256)throw Error("Senha inválida.");if(mode==="encrypt"){
if(password.length<12||password!==confirm)throw Error("Use pelo menos 12 caracteres e confirme a senha.");
const meta=enc.encode(JSON.stringify({name:file.name.slice(0,240)}));const plain=new Uint8Array(4+meta.length+file.size);new DataView(plain.buffer).setUint32(0,meta.length);plain.set(meta,4);plain.set(new Uint8Array(await file.arrayBuffer()),4+meta.length);
const salt=crypto.getRandomValues(new Uint8Array(16)),iv=crypto.getRandomValues(new Uint8Array(12)),header=new Uint8Array(32);header.set(magic);header.set(salt,4);header.set(iv,20);
const k=await key(password,salt);let cipher;try{cipher=await crypto.subtle.encrypt({name:"AES-GCM",iv,additionalData:header},k,plain)}finally{plain.fill(0)}
const output=new Uint8Array(header.length+cipher.byteLength);output.set(header);output.set(new Uint8Array(cipher),32);save(output,"documento-protegido.ydv");say("Cópia protegida gerada. Confira a recuperação antes de excluir o original.");
}else{
const data=new Uint8Array(await file.arrayBuffer());if(data.length<52||!magic.every((b,i)=>data[i]===b))throw Error("Formato de cofre inválido.");const header=data.slice(0,32),salt=header.slice(4,20),iv=header.slice(20,32),k=await key(password,salt);let plain;try{plain=new Uint8Array(await crypto.subtle.decrypt({name:"AES-GCM",iv,additionalData:header},k,data.slice(32)))}catch{throw Error("Senha incorreta ou arquivo danificado.")}
try{if(plain.length<4)throw Error("Conteúdo inválido.");const n=new DataView(plain.buffer).getUint32(0);if(n>4096||n>plain.length-4||plain.length-4-n>limit)throw Error("Conteúdo inválido.");const meta=JSON.parse(dec.decode(plain.slice(4,4+n)));const name=typeof meta.name==="string"?meta.name.replace(/[\\/\x00-\x1f\x7f]/g,"_").slice(0,240):"documento";save(plain.slice(4+n),name||"documento");say("Arquivo recuperado. A cópia baixada não está criptografada.");}finally{plain.fill(0)}
}}catch(err){say("Não foi possível concluir: "+err.message)}finally{$("vaultPassword").value=$("vaultConfirm").value="";busy=false;for(const el of form.elements)el.disabled=false;sync()}}})();
