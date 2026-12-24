const {test,expect}=require('@playwright/test');
const {PDFDocument,degrees}=require('../pdf-lib.min.js');
async function fixture(){const d=await PDFDocument.create();d.addPage([300,400]);d.addPage([350,450]);const p=d.addPage([500,600]);p.setRotation(degrees(90));return Buffer.from(await d.save())}
async function open(page){await page.goto('/docs/');await page.locator('nav.cards [data-panel=pages]').click();await page.locator('#pagesFile').setInputFiles({name:'ficticio.pdf',mimeType:'application/pdf',buffer:await fixture()});await page.locator('#pagesLoad').click();await expect(page.locator('#pagesList li')).toHaveCount(3);await expect(page.locator('#pagesExport')).toBeEnabled()}
test('visual page organizer exports correct order, rotation and deletion',async({page})=>{
 await open(page);
 await page.locator('#pagesList li').nth(2).getByRole('button',{name:'Subir'}).click();
 await page.locator('#pagesList li').nth(1).getByRole('button',{name:'Subir'}).click();
 await page.locator('#pagesList li').first().getByRole('button',{name:'Girar 90°'}).click();
 await page.locator('#pagesList li').last().getByRole('button',{name:'Excluir'}).click();
 await expect(page.locator('#pagesList li')).toHaveCount(2);
 await page.locator('#pagesExport').click();await expect(page.locator('#pagesDownload')).toBeVisible();
 const bytes=await page.locator('#pagesDownload').evaluate(async a=>Array.from(new Uint8Array(await (await fetch(a.href)).arrayBuffer())));
 const pdf=await PDFDocument.load(Uint8Array.from(bytes));
 expect(pdf.getPages().map(p=>[p.getWidth(),p.getRotation().angle])).toEqual([[500,180],[300,0]]);
 await page.locator('#pagesReset').click();await expect(page.locator('#pagesList li')).toHaveCount(3);await expect(page.locator('#pagesDownload')).toBeHidden();
 await page.locator('#pagesClear').click();await expect(page.locator('#pagesList li')).toHaveCount(0);await expect(page.locator('#pagesExport')).toBeDisabled();
});
test('page image export PNG and JPEG and narrow layout',async({page})=>{
 await page.setViewportSize({width:360,height:800});await open(page);
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();
 for(const [format,mime,extension] of [['png','image/png','.png'],['jpeg','image/jpeg','.jpg']]){
 await page.locator('#pagesImageType').selectOption(format);
 await page.locator('#pagesList li').first().getByRole('button',{name:'Salvar imagem'}).click();
 await expect(page.locator('#pagesImageDownload')).toBeVisible();
 const info=await page.locator('#pagesImageDownload').evaluate(async a=>{const b=await (await fetch(a.href)).blob();return {type:b.type,size:b.size,name:a.download}});
 expect(info.type).toBe(mime);expect(info.size).toBeGreaterThan(100);expect(info.name.endsWith(extension)).toBeTruthy();
 }
});
test('invalid file does not expose stale page data or downloads',async({page})=>{
 await open(page);
 await page.locator('#pagesExport').click();await expect(page.locator('#pagesDownload')).toBeVisible();
 await page.locator('#pagesFile').setInputFiles({name:'bad.pdf',mimeType:'application/pdf',buffer:Buffer.from('invalid')});
 await page.locator('#pagesLoad').click();await expect(page.locator('#pagesStatus')).toContainText('Não foi possível abrir');
 await expect(page.locator('#pagesList li')).toHaveCount(0);await expect(page.locator('#pagesDownload')).toBeHidden();await expect(page.locator('#pagesExport')).toBeDisabled();
});
