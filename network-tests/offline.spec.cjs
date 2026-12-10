const {test,expect}=require('@playwright/test');
const {PDFDocument}=require('../pdf-lib.min.js');
test('cached shell survives real origin connection loss',async({page,request})=>{
 await page.goto('/docs/');
 await page.waitForFunction(()=>navigator.serviceWorker.controller?.scriptURL.endsWith('/docs/sw.js'));
 await expect(page.locator('#offlineStatus')).toContainText('preparado para uso offline');
 await request.post('/__test_network/off');
 try{
   await page.reload({waitUntil:'domcontentloaded'});
   await page.locator('nav.cards [data-panel=merge]').click();
   const d=await PDFDocument.create();d.addPage();
   await page.locator('#pdfs').setInputFiles({name:'test.pdf',mimeType:'application/pdf',buffer:Buffer.from(await d.save())});
   await page.locator('#mergeRun').click();
   await expect(page.locator('#result')).toBeVisible();
 }finally{await request.post('/__test_network/on')}
});
