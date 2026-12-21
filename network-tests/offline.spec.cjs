const {test,expect}=require('@playwright/test');
const {PDFDocument}=require('../pdf-lib.min.js');
test('cached shell survives real origin connection loss',async({page,request,context})=>{
 await page.goto('/docs/');
 await page.waitForFunction(()=>navigator.serviceWorker.controller?.scriptURL.endsWith('/docs/sw.js'));
 await expect(page.locator('#offlineStatus')).toContainText('preparado para uso offline');
 await request.post('/__test_network/off');
 try{
   await expect(request.get('/__test_network/uncached',{maxRetries:0,timeout:3000})).rejects.toThrow();
   await page.reload({waitUntil:'domcontentloaded'});
   await page.locator('nav.cards [data-panel=merge]').click();
   const d=await PDFDocument.create();d.addPage();
   await page.locator('#pdfs').setInputFiles({name:'test.pdf',mimeType:'application/pdf',buffer:Buffer.from(await d.save())});
   await page.locator('#mergeRun').click();
   await expect(page.locator('#result')).toBeVisible();
   const fresh=await context.newPage();
   try{await fresh.goto('/docs/',{waitUntil:'domcontentloaded'});await expect(fresh.locator('nav.cards [data-panel=merge]')).toBeVisible();await fresh.locator('nav.cards [data-panel=merge]').click();await fresh.locator('#pdfs').setInputFiles({name:'reopened.pdf',mimeType:'application/pdf',buffer:Buffer.from(await d.save())});await fresh.locator('#mergeRun').click();await expect(fresh.locator('#result')).toBeVisible()}finally{await fresh.close()}
 }finally{await request.post('/__test_network/on')}
});

test('Portuguese OCR survives real origin connection loss',async({page,request})=>{
 test.setTimeout(180000);
 await page.goto('/docs/');
 await page.waitForFunction(()=>navigator.serviceWorker.controller?.scriptURL.endsWith('/docs/sw.js'));
 const png=await page.evaluate(()=>{const c=document.createElement('canvas');c.width=1100;c.height=260;const x=c.getContext('2d');x.fillStyle='white';x.fillRect(0,0,c.width,c.height);x.fillStyle='black';x.font='48px Arial';x.fillText('DOCUMENTO DE TESTE',35,90);return c.toDataURL('image/png').split(',')[1]});
 const recognize=async()=>{await page.locator('nav.cards [data-panel=ocr]').click();await page.locator('#ocrFile').setInputFiles({name:'offline.png',mimeType:'image/png',buffer:Buffer.from(png,'base64')});await page.locator('#ocrRun').click();await expect(page.locator('#ocrText')).toHaveValue(/DOCUMENTO DE TESTE/i,{timeout:75000});await expect(page.locator('#ocrRun')).toBeEnabled()};
 await recognize();
 await request.post('/__test_network/off');
 try{await page.reload({waitUntil:'domcontentloaded'});await recognize()}finally{await request.post('/__test_network/on')}
});

test('prepared editor opens when origin becomes unavailable',async({page,request,context})=>{
 test.setTimeout(90000);
 await page.goto('/docs/');
 await page.waitForFunction(()=>navigator.serviceWorker.controller?.scriptURL.endsWith('/docs/sw.js'));
 await page.locator('#workspace-prepare-editor').click();
 await expect(page.locator('#workspace-editor-status')).toContainText('Recursos do editor preparados',{timeout:40000});
 await request.post('/__test_network/off');
 try{
  const editor=await context.newPage();
  try{await editor.goto('/index.html',{waitUntil:'domcontentloaded'});await expect(editor.getByRole('heading',{name:'Yirmire PDF'})).toBeVisible();await editor.waitForFunction(()=>window.pdfjsLib?.version==='6.5.438');const d=await PDFDocument.create();d.addPage();await editor.locator('#pdf-input').setInputFiles({name:'ficticio.pdf',mimeType:'application/pdf',buffer:Buffer.from(await d.save())});await expect(editor.locator('#pdf-viewer')).toBeVisible();await expect(editor.locator('#tool-signature')).toBeEnabled()}finally{await editor.close()}
 }finally{await request.post('/__test_network/on')}
});
