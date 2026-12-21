"use strict";
(()=>{const key="yirmire-workspace-preferences-v1",media=matchMedia("(prefers-color-scheme: dark)");
function read(){try{const p=JSON.parse(localStorage.getItem(key)||"null");return ["system","light","dark"].includes(p?.theme)?p.theme:"system"}catch{return "system"}}
function apply(){const choice=read(),dark=choice==="dark"||(choice==="system"&&media.matches);document.documentElement.dataset.workspaceTheme=dark?"dark":"light";const select=document.getElementById("editor-theme");if(select)select.value=choice}
function setup(){const select=document.getElementById("editor-theme");if(!select)return;apply();select.addEventListener("change",()=>{try{const raw=JSON.parse(localStorage.getItem(key)||"null"),favorites=Array.isArray(raw?.favorites)?raw.favorites:["editor","merge","scan","create"];localStorage.setItem(key,JSON.stringify({theme:select.value,favorites}));apply()}catch{document.documentElement.dataset.workspaceTheme=select.value==="dark"||(select.value==="system"&&media.matches)?"dark":"light"}})}
apply();document.addEventListener("DOMContentLoaded",setup);window.addEventListener("storage",e=>{if(e.key===key||e.key===null)apply()});if(media.addEventListener)media.addEventListener("change",apply);else if(media.addListener)media.addListener(apply);
})();
