const {test,expect}=require('@playwright/test');
const {PDFDocument}=require('../pdf-lib.min.js');
async function load(page){
 page.on('pageerror',e=>console.error('Editor page error:',e.stack));
 page.on('console',m=>{if(m.type()==='error')console.error('Editor console:',m.text())});
 await page.goto('/index.html');
 await page.waitForFunction(()=>window.pdfjsLib?.version==='6.5.438' && !!document.querySelector('#pro-preview'));
 const d=await PDFDocument.create();d.addPage([595,842]).drawText('Documento de teste');d.addPage([595,842]);
 await page.locator('#pdf-input').setInputFiles({name:'fixture.pdf',mimeType:'application/pdf',buffer:Buffer.from(await d.save())});
 await expect(page.locator('#pdf-viewer')).toBeVisible();
 await expect(page.locator('#loading-overlay')).toBeHidden();
 await expect(page.locator('#tool-signature')).toBeEnabled();
}
test('editor modern PDF engine loads renders signs and exports',async({page})=>{
 await load(page);
 await page.locator('#tool-signature').click();await page.locator('#tab-type').click();await page.locator('#typed-signature-text').fill('Assinatura de teste');await page.locator('#btn-save-signature').click();
 await page.locator('#pdf-canvas').click({position:{x:120,y:150}});
 await expect(page.locator('#elements-count')).toHaveText('1');
 await page.locator('#btn-undo').click();await expect(page.locator('#elements-count')).toHaveText('0');
 await page.locator('#btn-redo').click();await expect(page.locator('#elements-count')).toHaveText('1');
 await page.locator('#pro-preview').click();await expect(page.locator('#preview-modal')).toBeVisible();await expect(page.locator('#loading-overlay')).toBeHidden();
 await expect(page.locator('#preview-page option')).toHaveCount(2);
 const download=page.waitForEvent('download');await page.locator('#preview-download').click();const file=await download;const stream=await file.createReadStream();const chunks=[];for await(const chunk of stream)chunks.push(chunk);const pdf=await PDFDocument.load(Buffer.concat(chunks));expect(pdf.getPageCount()).toBe(2);
});
test('editor mobile viewport has no horizontal page overflow',async({page})=>{
 await page.setViewportSize({width:390,height:844});await load(page);expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();
});

test('editor requires explicit consent for persistent local drafts',async({page})=>{
 await load(page);const enabled=page.locator('#draft-enabled');
 await expect(enabled).not.toBeChecked();expect(await page.evaluate(()=>localStorage.getItem('pdf-sign.drafts-enabled'))).toBeNull();
 await expect(page.locator('#draft-restore')).toBeHidden();
 await enabled.check();await expect(page.locator('#draft-status')).toContainText('Rascunho salvo',{timeout:10000});
 expect(await page.evaluate(()=>localStorage.getItem('pdf-sign.drafts-enabled'))).toBe('true');
 await page.reload();await expect(page.locator('#draft-restore')).toBeVisible();await expect(page.locator('#draft-enabled')).toBeChecked();
 await page.locator('#draft-enabled').uncheck();await expect(page.locator('#draft-status')).toContainText('rascunho removido');await expect(page.locator('#draft-restore')).toBeHidden();
 await page.reload();await expect(page.locator('#draft-enabled')).not.toBeChecked();await expect(page.locator('#draft-restore')).toBeHidden();
});
