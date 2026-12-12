const {test,expect}=require('@playwright/test');
const PDFLib=require('../pdf-lib.min.js');
async function fixture(n){const d=await PDFLib.PDFDocument.create();for(let i=0;i<n;i++)d.addPage([300+i*10,400]);return Buffer.from(await d.save())}
async function output(page){await expect(page.locator('#result')).toBeVisible();const bytes=await page.locator('#download').evaluate(async a=>Array.from(new Uint8Array(await (await fetch(a.href)).arrayBuffer())));return PDFLib.PDFDocument.load(Uint8Array.from(bytes))}
test.beforeEach(async({page})=>{await page.goto('/docs/');});
test('merge preserves page order',async({page})=>{await page.locator('[data-panel=merge]').first().click();await page.locator('#pdfs').setInputFiles([{name:'a.pdf',mimeType:'application/pdf',buffer:await fixture(2)},{name:'b.pdf',mimeType:'application/pdf',buffer:await fixture(1)}]);await page.locator('#mergeRun').click();const d=await output(page);expect(d.getPages().map(p=>p.getWidth())).toEqual([300,310,300]);});
test('extract pages and reject invalid range',async({page})=>{await page.locator('[data-panel=merge]').first().click();await page.locator('#pdfs').setInputFiles({name:'a.pdf',mimeType:'application/pdf',buffer:await fixture(3)});await page.locator('#range').fill('3, 1');await page.locator('#mergeRun').click();expect((await output(page)).getPages().map(p=>p.getWidth())).toEqual([320,300]);await page.locator('#range').fill('9');await page.locator('#mergeRun').click();await expect(page.locator('#status')).toContainText('fora do intervalo');await expect(page.locator('#result')).toBeHidden();});
test('receipt with Portuguese accents',async({page})=>{await page.locator('nav.cards [data-panel=create]').click();await page.locator('#issuer').fill('João Silva');await page.locator('#recipient').fill('Maria');await page.locator('#amount').fill('150.50');await page.locator('#description').fill('Prestação de serviço');await page.locator('#city').fill('Nova Friburgo');await page.locator('#docForm button[type=submit]').click();expect((await output(page)).getPageCount()).toBe(1);});
test('SmartFlow progress and reset',async({page})=>{await page.locator('nav.cards [data-panel=flow]').click();await page.locator('#checklist input').first().check();await expect(page.locator('#progress')).toHaveAttribute('aria-label','1 de 5 tarefas concluídas');await page.locator('#reset').click();await expect(page.locator('#checklist input').first()).not.toBeChecked();});
test('image conversion and invalid input',async({page})=>{await page.locator('[data-panel=scan]').first().click();const png=await page.evaluate(()=>{const c=document.createElement('canvas');c.width=80;c.height=40;return c.toDataURL('image/png').split(',')[1]});await page.locator('#images').setInputFiles({name:'photo.png',mimeType:'image/png',buffer:Buffer.from(png,'base64')});await page.locator('#scanRun').click();expect((await output(page)).getPageCount()).toBe(1);await page.locator('#images').setInputFiles({name:'bad.png',mimeType:'image/png',buffer:Buffer.from('bad')});await page.locator('#scanRun').click();await expect(page.locator('#status')).toContainText('Não foi possível');});
test('mobile layout',async({page})=>{await page.setViewportSize({width:390,height:844});expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();});

test('scanner preview rotation and filtered export',async({page})=>{
 await page.locator('[data-panel=scan]').first().click();
 const png=await page.evaluate(()=>{const c=document.createElement('canvas');c.width=80;c.height=40;const ctx=c.getContext('2d');ctx.fillStyle='red';ctx.fillRect(0,0,80,40);return c.toDataURL('image/png').split(',')[1]});
 await page.locator('#images').setInputFiles({name:'photo.png',mimeType:'image/png',buffer:Buffer.from(png,'base64')});
 await page.locator('#scanRotation').selectOption('90');await page.locator('#scanFilter').selectOption('gray');
 await page.locator('#scanPreview').click();await expect(page.locator('#scanCanvas')).toBeVisible();
 expect(await page.locator('#scanCanvas').evaluate(c=>[c.width,c.height,...c.getContext('2d').getImageData(10,10,1,1).data])).toEqual([40,80,76,76,76,255]);
 await page.locator('#scanRun').click();expect((await output(page)).getPageCount()).toBe(1);
});
test('SmartFlow shortcut preserves progress',async({page})=>{
 await page.locator('nav.cards [data-panel=flow]').click();await page.locator('#checklist input').first().check();
 await page.locator('.flow-actions [data-panel=scan]').click();await expect(page.locator('#scan')).toBeVisible();
 await page.locator('nav.cards [data-panel=flow]').click();await expect(page.locator('#checklist input').first()).toBeChecked();
});

test('quote and delivery term generate valid PDFs',async({page})=>{
 await page.locator('nav.cards [data-panel=create]').first().click();
 await page.locator('#kind').selectOption('Orçamento');
 await page.locator('#issuer').fill('João Silva');await page.locator('#recipient').fill('Maria');
 await page.locator('#amount').fill('250');await page.locator('#description').fill('Serviço de manutenção');await page.locator('#city').fill('Nova Friburgo');
 await page.locator('#docForm button[type=submit]').click();expect((await output(page)).getPageCount()).toBe(1);
 await page.locator('#kind').selectOption('Termo de entrega');await page.locator('#docForm button[type=submit]').click();expect((await output(page)).getPageCount()).toBe(1);
});
test('SmartFlow exports checklist',async({page})=>{
 await page.locator('nav.cards [data-panel=flow]').click();await page.locator('#task').selectOption('business');
 await page.locator('#checklist input').first().check();await page.locator('#flowDownload').click();
 expect((await output(page)).getPageCount()).toBe(1);
});
test('local text extraction and clear',async({page})=>{
 const d=await PDFLib.PDFDocument.create();const p=d.addPage();p.drawText('Teste de leitura local');
 await page.locator('[data-panel=read]').click();await page.locator('#readFile').setInputFiles({name:'text.pdf',mimeType:'application/pdf',buffer:Buffer.from(await d.save())});
 await page.locator('#readRun').click();await expect(page.locator('#readText')).toHaveValue(/Teste de leitura local/);
 await page.locator('#readClear').click();await expect(page.locator('#readText')).toHaveValue('');
});

test('smart analysis finds valid dates and currency and compares paragraphs',async({page})=>{
 await page.locator('nav.cards [data-panel=smart]').click();
 await page.locator('#smartText').fill('Valor R$ 1.500,00\nData 15/01/2027\nData inválida 31/02/2027');
 await page.locator('#smartAnalyze').click();
 await expect(page.locator('#smartFindings')).toContainText('R$ 1.500,00');
 await expect(page.locator('#smartFindings')).toContainText('15/01/2027');
 await expect(page.locator('#smartFindings')).not.toContainText('31/02/2027');
 await page.locator('#smartRevision').fill('Valor R$ 1.800,00\nData 15/01/2027');
 await page.locator('#smartCompare').click();
 await expect(page.locator('#smartDiff')).toContainText('R$ 1.500,00');
 await expect(page.locator('#smartDiff')).toContainText('R$ 1.800,00');
});
test('reminder exports a calendar event with correct date',async({page})=>{
 const fs=require('node:fs/promises');
 await page.locator('nav.cards [data-panel=reminders]').click();
 await page.locator('#reminderTitle').fill('Renovar certificado');
 await page.locator('#reminderDate').fill('2027-02-01');
 await page.locator('#reminderLead').fill('7');
 const pending=page.waitForEvent('download');
 await page.locator('#reminderForm button[type=submit]').click();
 const download=await pending;
 const text=await fs.readFile(await download.path(),'utf8');
 expect(text).toContain('DTSTART;VALUE=DATE:20270125');
 expect(text).toContain('DTEND;VALUE=DATE:20270126');
 expect(text).toContain('SUMMARY:Renovar certificado');
});
test('profile requires manual save and can be deleted',async({page})=>{
 await page.locator('nav.cards [data-panel=create]').click();
 await page.locator('#issuer').fill('João Silva');await page.locator('#city').fill('Nova Friburgo');await page.locator('#docBrand').fill('Marca teste');
 expect(await page.evaluate(()=>localStorage.getItem('yirmire-docs-profile-v1'))).toBeNull();
 await page.locator('#profileSave').click();await page.reload({waitUntil:'domcontentloaded'});
 await page.locator('nav.cards [data-panel=create]').click();
 await page.locator('#profileLoad').click();await expect(page.locator('#issuer')).toHaveValue('João Silva');
 await expect(page.locator('#docBrand')).toHaveValue('Marca teste');
 await page.locator('#profileClear').click();
 expect(await page.evaluate(()=>localStorage.getItem('yirmire-docs-profile-v1'))).toBeNull();
});

test('vault encrypts and restores an exact file, rejects wrong password and tampering',async({page})=>{
 const fs=require('node:fs/promises');const original=Buffer.from('Documento sintético de teste');
 await page.locator('nav.cards [data-panel=vault]').click();
 await page.locator('#vaultFile').setInputFiles({name:'sample.txt',mimeType:'text/plain',buffer:original});
 await page.locator('#vaultPassword').fill('Senha teste longa 123');await page.locator('#vaultConfirm').fill('Senha teste longa 123');
 let pending=page.waitForEvent('download');await page.locator('#vaultForm button[type=submit]').click();const protectedFile=await pending;
 const encrypted=await fs.readFile(await protectedFile.path());expect(encrypted.subarray(0,4).toString()).toBe('YDV1');expect(encrypted.includes(original)).toBeFalsy();
 await page.locator('#vaultMode').selectOption('decrypt');await page.locator('#vaultFile').setInputFiles({name:'sample.ydv',mimeType:'application/octet-stream',buffer:encrypted});
 await page.locator('#vaultPassword').fill('wrong password');await page.locator('#vaultForm button[type=submit]').click();await expect(page.locator('#vaultStatus')).toContainText('Senha incorreta');
 const tampered=Buffer.from(encrypted);tampered[tampered.length-1]^=1;
 await page.locator('#vaultFile').setInputFiles({name:'tampered.ydv',mimeType:'application/octet-stream',buffer:tampered});
 let unexpectedDownload=false;const onDownload=()=>{unexpectedDownload=true};page.on('download',onDownload);
 await page.locator('#vaultPassword').fill('Senha teste longa 123');await page.locator('#vaultForm button[type=submit]').click();await expect(page.locator('#vaultStatus')).toContainText('arquivo danificado');await expect(page.locator('#vaultPassword')).toHaveValue('');expect(unexpectedDownload).toBe(false);page.off('download',onDownload);
 await page.locator('#vaultFile').setInputFiles({name:'sample.ydv',mimeType:'application/octet-stream',buffer:encrypted});
 await page.locator('#vaultPassword').fill('Senha teste longa 123');pending=page.waitForEvent('download');await page.locator('#vaultForm button[type=submit]').click();const restored=await pending;
 expect(restored.suggestedFilename()).toBe('sample.txt');expect(await fs.readFile(await restored.path())).toEqual(original);
});

test('privacy exports raster PDF without source text',async({page})=>{
 const fs=require('node:fs/promises');const d=await PDFLib.PDFDocument.create();d.addPage([300,400]).drawText('CONFIDENTIAL',{x:30,y:350});
 await page.locator('nav.cards [data-panel=privacy]').click();
 await page.locator('#privacyFile').setInputFiles({name:'private.pdf',mimeType:'application/pdf',buffer:Buffer.from(await d.save())});
 await page.locator('#privacyOpen').click();await expect(page.locator('#privacyCanvas')).toBeVisible();
 await page.locator('#privacyX').fill('0');await page.locator('#privacyY').fill('0');await page.locator('#privacyW').fill('100');await page.locator('#privacyH').fill('30');
 await page.locator('#privacyAdd').click();await expect(page.locator('#privacyExport')).toBeDisabled();
 await page.locator('#privacyConfirm').check();const pending=page.waitForEvent('download');await page.locator('#privacyExport').click();const downloaded=await pending;const bytes=await fs.readFile(await downloaded.path());
 expect((await PDFLib.PDFDocument.load(bytes)).getPageCount()).toBe(1);
 const text=await page.evaluate(async data=>{const t=pdfjsLib.getDocument({data:Uint8Array.from(data),isEvalSupported:false});try{const d=await t.promise;const p=await d.getPage(1);return (await p.getTextContent()).items.map(i=>i.str).join('')}finally{await t.destroy()}},Array.from(bytes));expect(text).toBe('');
});

test('privacy pointer selection marks pixels and requires review again',async({page})=>{
 const d=await PDFLib.PDFDocument.create();d.addPage([300,400]);
 await page.locator('nav.cards [data-panel=privacy]').click();
 await page.locator('#privacyFile').setInputFiles({name:'blank.pdf',mimeType:'application/pdf',buffer:Buffer.from(await d.save())});
 await page.locator('#privacyOpen').click();const canvas=page.locator('#privacyCanvas');await expect(canvas).toBeVisible();
 await canvas.scrollIntoViewIfNeeded();const b=await canvas.boundingBox();
 await page.mouse.move(b.x+b.width*.2,b.y+b.height*.2);await page.mouse.down();await page.mouse.move(b.x+b.width*.5,b.y+b.height*.4,{steps:5});await page.mouse.up();
 await expect(page.locator('#privacyStatus')).toContainText('1 áreas');
 const pixel=await canvas.evaluate(c=>Array.from(c.getContext('2d').getImageData(Math.floor(c.width*.35),Math.floor(c.height*.3),1,1).data));expect(pixel).toEqual([0,0,0,255]);
 await page.locator('#privacyConfirm').check();await page.locator('#privacyUndo').click();await expect(page.locator('#privacyConfirm')).not.toBeChecked();await expect(page.locator('#privacyExport')).toBeDisabled();
});
test('docs shell reloads offline and generates PDF locally',async({page,context})=>{
 await expect(page.locator('#offlineStatus')).toContainText('preparado para uso offline');
 await page.waitForFunction(()=>!!navigator.serviceWorker.controller);
 await expect.poll(()=>page.evaluate(async()=>{const keys=await caches.keys();const name=keys.find(k=>k.startsWith('yirmire-docs-shell-'));if(!name)return false;const cache=await caches.open(name);return !!(await cache.match(new URL('./',location.href).href))&&!!(await cache.match(new URL('docs.js',location.href).href))})).toBe(true);
 await context.setOffline(true);
 try{await page.reload({waitUntil:'domcontentloaded'});await page.locator('nav.cards [data-panel=merge]').click();await page.locator('#pdfs').setInputFiles({name:'offline.pdf',mimeType:'application/pdf',buffer:await fixture(1)});await page.locator('#mergeRun').click();expect((await output(page)).getPageCount()).toBe(1)}finally{await context.setOffline(false)}
});

test('perspective corrects a synthetic quadrilateral',async({page})=>{
 await page.locator('nav.cards [data-panel=perspective]').click();
 const png=await page.evaluate(()=>{const c=document.createElement('canvas');c.width=200;c.height=200;const x=c.getContext('2d');x.fillStyle='black';x.fillRect(0,0,200,200);x.fillStyle='white';x.beginPath();x.moveTo(30,20);x.lineTo(170,35);x.lineTo(160,180);x.lineTo(40,165);x.closePath();x.fill();return c.toDataURL('image/png').split(',')[1]});
 await page.locator('#perspectiveFile').setInputFiles({name:'quad.png',mimeType:'image/png',buffer:Buffer.from(png,'base64')});await page.locator('#perspectiveOpen').click();await expect(page.locator('#perspectiveCanvas')).toBeVisible();
 const inputs=page.locator('#perspectiveFields input');for(const [i,v] of [30,20,170,35,160,180,40,165].entries())await inputs.nth(i).fill(String(v/199*100));
 await page.locator('#perspectiveApply').click();await expect(page.locator('#perspectiveResult')).toBeVisible();expect(await page.locator('#perspectiveResult').evaluate(c=>c.getContext('2d').getImageData(Math.floor(c.width/2),Math.floor(c.height/2),1,1).data[0])).toBe(255);
 await page.locator('#perspectiveToPdf').click();await expect(page.locator('#scan')).toBeVisible();expect(await page.locator('#images').evaluate(e=>e.files[0].name)).toBe('documento-corrigido.png');await page.locator('#scanRun').click();expect((await output(page)).getPageCount()).toBe(1);
});
test('OCR recognizes printed Portuguese and transfers text',async({page})=>{
 test.setTimeout(120000);
 await page.locator('nav.cards [data-panel=ocr]').click();
 const png=await page.evaluate(()=>{const c=document.createElement('canvas');c.width=1100;c.height=260;const x=c.getContext('2d');x.fillStyle='white';x.fillRect(0,0,c.width,c.height);x.fillStyle='black';x.font='48px Arial';x.fillText('DOCUMENTO DE TESTE',35,90);x.fillText('Pagamento realizado',35,170);return c.toDataURL('image/png').split(',')[1]});
 await page.locator('#ocrFile').setInputFiles({name:'ocr.png',mimeType:'image/png',buffer:Buffer.from(png,'base64')});await page.locator('#ocrRun').click();
 await expect(page.locator('#ocrText')).toHaveValue(/DOCUMENTO DE TESTE/i,{timeout:100000});await page.locator('#ocrToSmart').click();await expect(page.locator('#smartText')).toHaveValue(/DOCUMENTO DE TESTE/i);
});

test('tool search and categories work without losing access to workspaces',async({page})=>{
 await page.locator('#toolSearch').fill('orcamentos');
 await expect(page.locator('nav.cards [data-panel=create]')).toBeVisible();
 await expect(page.locator('nav.cards [data-panel=vault]')).toBeHidden();
 await page.locator('#toolSearch').fill('zzzzzz');await expect(page.locator('#toolEmpty')).toBeVisible();
 await page.locator('#toolSearch').clear();await page.locator('[data-filter=privacy]').click();
 await expect(page.locator('nav.cards [data-panel=vault]')).toBeVisible();await expect(page.locator('nav.cards [data-panel=create]')).toBeHidden();
 await page.locator('[data-filter=all]').click();await page.locator('nav.cards [data-panel=create]').click();await expect(page.locator('#create')).toBeVisible();
});

test('PDF renderer loads only when a reading tool needs it',async({page})=>{
 expect(await page.evaluate(()=>typeof window.pdfjsLib)).toBe('undefined');
 await page.locator('nav.cards [data-panel=read]').click();
 const d=await PDFLib.PDFDocument.create();d.addPage().drawText('Lazy PDF test');
 await page.locator('#readFile').setInputFiles({name:'lazy.pdf',mimeType:'application/pdf',buffer:Buffer.from(await d.save())});
 await page.locator('#readRun').click();
 await expect(page.locator('#readText')).toHaveValue(/Lazy PDF test/);
 expect(await page.evaluate(()=>typeof window.pdfjsLib)).toBe('object');
});

test('beta page enforces script policy and blocks dynamic JavaScript',async({page})=>{
 const policy=await page.locator('meta[http-equiv="Content-Security-Policy"]').getAttribute('content');
 expect(policy).toContain("object-src 'none'");
 expect(policy).not.toContain("'unsafe-eval'");
 await page.evaluate(()=>{const s=document.createElement('script');s.textContent="document.body.dataset.inlineExecuted='yes'";document.body.append(s);});
 expect(await page.locator('body').getAttribute('data-inline-executed')).toBeNull();
 await page.addScriptTag({url:'/tests/fixtures/csp-probe.js'});
 await expect(page.locator('body')).toHaveAttribute('data-eval-probe','EvalError');
});

test('Portuguese OCR works offline after successful online recognition',async({page,context})=>{
 test.setTimeout(180000);
 await page.waitForFunction(()=>navigator.serviceWorker.controller?.scriptURL.endsWith('/docs/sw.js'));
 const png=await page.evaluate(()=>{const c=document.createElement('canvas');c.width=1100;c.height=260;const x=c.getContext('2d');x.fillStyle='white';x.fillRect(0,0,c.width,c.height);x.fillStyle='black';x.font='48px Arial';x.fillText('DOCUMENTO DE TESTE',35,90);return c.toDataURL('image/png').split(',')[1]});
 const recognize=async()=>{await page.locator('nav.cards [data-panel=ocr]').click();await page.locator('#ocrFile').setInputFiles({name:'offline-ocr.png',mimeType:'image/png',buffer:Buffer.from(png,'base64')});await page.locator('#ocrRun').click();await expect(page.locator('#ocrText')).toHaveValue(/DOCUMENTO DE TESTE/i,{timeout:75000});await expect(page.locator('#ocrRun')).toBeEnabled()};
 await recognize();
 await expect.poll(()=>page.evaluate(async()=>{const keys=await caches.keys();const name=keys.find(k=>k.startsWith('yirmire-docs-shell-'));if(!name)return false;const cache=await caches.open(name);const urls=(await cache.keys()).map(r=>r.url);return ['tesseract.min.js','worker.min.js','lang/por.traineddata.gz'].every(p=>urls.some(u=>u.endsWith('/ocr-assets/'+p)))&&urls.some(u=>/\/ocr-assets\/core\/.*\.wasm(?:\.js)?$/.test(u))})).toBe(true);
 await expect.poll(()=>page.evaluate(async()=>{const keys=await caches.keys();const name=keys.find(k=>k.startsWith('yirmire-docs-shell-'));if(!name)return false;const cache=await caches.open(name);return !!(await cache.match(new URL('./',location.href).href))&&!!(await cache.match(new URL('docs.js',location.href).href))})).toBe(true);
 await context.setOffline(true);
 try{await page.reload({waitUntil:'domcontentloaded'});await recognize()}finally{await context.setOffline(false)}
});
