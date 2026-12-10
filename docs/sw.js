"use strict";
const CACHE="yirmire-docs-shell-v3";
const paths=["./","./index.html","./docs.css","./docs.js","./scan.js","./read.js","./smart.js","./reminders.js","./profile.js","./vault.js","./privacy.js","./ocr.js","./perspective.js","./navigation.js","./brand.svg","./offline.js","./manifest.webmanifest","../pdf-lib.min.js","../pdf.min.js","../pdf.worker.min.js","../icon-192.png","../icon-512.png"];
const allowed=new Set(paths.map(p=>new URL(p,self.registration.scope).href));
self.addEventListener("install",e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll([...allowed]))));
self.addEventListener("activate",e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith("yirmire-docs-shell-")&&k!==CACHE)await caches.delete(k);await self.clients.claim()})()));
self.addEventListener("message",e=>{if(e.data?.type==="SKIP_WAITING")self.skipWaiting()});
self.addEventListener("fetch",e=>{if(e.request.method!=="GET"||!allowed.has(e.request.url))return;e.respondWith((async()=>{const c=await caches.open(CACHE);const cached=await c.match(e.request);return cached||fetch(e.request)})())});