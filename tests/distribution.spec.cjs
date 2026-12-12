const {test,expect}=require('@playwright/test');
const {PDFDocument}=require('../pdf-lib.min.js');
test('packaged distribution serves editor and central with local assets',async({page})=>{
 await page.goto('/docs/');
 await expect(page.locator('nav.cards [data-panel=merge]')).toBeVisible();
 await page.locator('nav.cards [data-panel=merge]').click();
 const d=await PDFDocument.create();d.addPage();
 await page.locator('#pdfs').setInputFiles({name:'test.pdf',mimeType:'application/pdf',buffer:Buffer.from(await d.save())});
 await page.locator('#mergeRun').click();await expect(page.locator('#result')).toBeVisible();
 for(const path of ['/docs/icon-192.png','/docs/icon-512.png','/docs/icon-maskable.png','/docs/legal.html','/docs/pdf-engine/pdf.min.mjs','/docs/ocr-assets/lang/por.traineddata.gz','/editor-bootstrap.mjs'])expect((await page.request.get(path)).ok(),path).toBeTruthy();
 await page.goto('/index.html');await page.waitForFunction(()=>window.pdfjsLib?.version==='6.5.438'&&!!document.querySelector('#pro-preview'));
});

test('product presentation is responsive and opens the central',async({page})=>{await page.setViewportSize({width:360,height:800});await page.goto('/docs/about.html');await expect(page.getByRole('heading',{level:1})).toContainText('Sua vida documental');expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();await page.getByRole('link',{name:'Experimentar ferramentas'}).click();await expect(page.locator('#tools')).toBeVisible()});

test('experimental editor exposes no legacy PIX payment interface',async({page})=>{
 await page.goto('/index.html');await page.waitForFunction(()=>window.pdfjsLib?.version==='6.5.438');
 await expect(page.locator('#btn-donate')).toHaveCount(0);
 await expect(page.locator('#pix-key')).toHaveCount(0);
 await expect(page.getByRole('note')).toContainText('documentos fictícios');
});
test('packaged build has revision and excludes internal operational documents',async({request})=>{
 test.skip(process.env.TEST_DIST!=='1','Only applicable to published package, not source checkout');
 const response=await request.get('/version.json');expect(response.ok()).toBeTruthy();
 const version=await response.json();expect(version.channel).toBe('experimental');expect(version.revision).toMatch(/^[0-9a-f]{40}$/);
 for(const name of ['RELEASE-CHECKLIST.md','BETA-ACCESS.md','BETA-TEST-REPORT.md','PRIVACY-REVIEW.md','SOCIAL-KIT.md'])expect((await request.get('/docs/'+name)).status(),name).toBe(404);
});
