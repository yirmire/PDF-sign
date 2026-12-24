const {test,expect}=require('@playwright/test');
const {PDFDocument,StandardFonts,degrees}=require('../pdf-lib.min.js');
async function open(page){await page.goto('/docs/');await page.locator('nav.cards [data-panel=compress]').click()}
async function upload(page,bytes){await page.locator('#compressFile').setInputFiles({name:'ficticio.pdf',mimeType:'application/pdf',buffer:Buffer.from(bytes)})}
test('structural optimization keeps page count and never offers larger output',async({page})=>{
 await open(page);const d=await PDFDocument.create(),font=await d.embedFont(StandardFonts.Helvetica);d.addPage().drawText('Documento ficticio',{font});
 const input=await d.save({useObjectStreams:false});await upload(page,input);await page.locator('#compressRun').click();
 await expect(page.locator('#compressResult')).toBeVisible();
 const link=page.locator('#compressDownload');if(await link.isVisible()){const b=await link.evaluate(async a=>Array.from(new Uint8Array(await (await fetch(a.href)).arrayBuffer())));expect(b.length).toBeLessThan(input.length);expect((await PDFDocument.load(Uint8Array.from(b))).getPageCount()).toBe(1)}else{await expect(page.locator('#compressStatus')).toContainText('Não houve redução')}
 await page.locator('#compressClear').click();await expect(link).toBeHidden();await expect(page.locator('#compressRun')).toBeDisabled();
});
test('raster mode requires consent and produces smaller PDF with correct visible geometry',async({page})=>{
 await open(page);await page.setViewportSize({width:360,height:800});
 const png=await page.evaluate(()=>{const c=document.createElement('canvas');c.width=900;c.height=1200;const x=c.getContext('2d'),im=x.createImageData(c.width,c.height);let s=12345;for(let i=0;i<im.data.length;i+=4){s=(Math.imul(s,1664525)+1013904223)>>>0;im.data[i]=s>>>24;s=(Math.imul(s,1664525)+1013904223)>>>0;im.data[i+1]=s>>>24;s=(Math.imul(s,1664525)+1013904223)>>>0;im.data[i+2]=s>>>24;im.data[i+3]=255}x.putImageData(im,0,0);return c.toDataURL('image/png')});
 const d=await PDFDocument.create(),img=await d.embedPng(png),p=d.addPage([450,600]);p.drawImage(img,{x:0,y:0,width:450,height:600});p.setRotation(degrees(90));const input=await d.save();
 await upload(page,input);await page.locator('#compressMode').selectOption('strong');await expect(page.locator('#compressRun')).toBeDisabled();await page.locator('#compressConsent').check();await page.locator('#compressRun').click();await expect(page.locator('#compressDownload')).toBeVisible({timeout:60000});
 const b=await page.locator('#compressDownload').evaluate(async a=>Array.from(new Uint8Array(await (await fetch(a.href)).arrayBuffer())));expect(b.length).toBeLessThan(input.length);const output=await PDFDocument.load(Uint8Array.from(b));expect(output.getPageCount()).toBe(1);expect(output.getPage(0).getSize()).toEqual({width:600,height:450});expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();
 await page.locator('#compressMode').selectOption('balanced');await expect(page.locator('#compressDownload')).toBeHidden();await expect(page.locator('#compressConsent')).not.toBeChecked();
});
test('invalid PDF is rejected with no download',async({page})=>{await open(page);await upload(page,Buffer.from('invalid'));await page.locator('#compressRun').click();await expect(page.locator('#compressStatus')).toContainText('Não foi possível comprimir');await expect(page.locator('#compressDownload')).toBeHidden()});
