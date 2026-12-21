const {test,expect}=require('@playwright/test');

test('workspace theme and favorites persist, reset and do not store document contents',async({page})=>{
 await page.setViewportSize({width:1280,height:900});
 await page.goto('/docs/');
 await expect(page.getByRole('navigation',{name:'Navegação do espaço de trabalho'})).toBeVisible();
 await expect(page.locator('#workspace-shortcuts .shortcut')).toHaveCount(4);
 await page.locator('#workspace-theme').selectOption('dark');
 await expect(page.locator('html')).toHaveAttribute('data-workspace-theme','dark');
 await page.locator('#workspace-favorites input[value="merge"]').uncheck();
 await page.locator('#workspace-favorites input[value="ocr"]').check();
 await expect(page.locator('#workspace-shortcuts')).toContainText('Reconhecer texto');
 await page.reload();
 await expect(page.locator('#workspace-theme')).toHaveValue('dark');
 await expect(page.locator('#workspace-favorites input[value="ocr"]')).toBeChecked();
 const stored=await page.evaluate(()=>JSON.parse(localStorage.getItem('yirmire-workspace-preferences-v1')));
 expect(Object.keys(stored).sort()).toEqual(['favorites','theme']);
 await page.locator('#workspace-reset').click();
 await expect(page.locator('#workspace-theme')).toHaveValue('system');
 await expect(page.locator('#workspace-shortcuts .shortcut')).toHaveCount(4);
 expect(await page.evaluate(()=>localStorage.getItem('yirmire-workspace-preferences-v1'))).toBeNull();
});

test('mobile navigation opens original tools and avoids horizontal overflow',async({page})=>{
 await page.setViewportSize({width:360,height:800});
 await page.goto('/docs/');
 const nav=page.getByRole('navigation',{name:'Navegação do espaço de trabalho'});
 await expect(nav).toBeVisible();
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();
 await nav.getByRole('button',{name:'Modelos'}).click();
 await expect(page.locator('#create')).toBeVisible();
 await nav.getByRole('button',{name:'SmartFlow'}).click();
 await expect(page.locator('#flow')).toBeVisible();
 await nav.getByRole('button',{name:'Cofre'}).click();
 await expect(page.locator('#vault')).toBeVisible();
 await nav.getByRole('link',{name:'Ajustes'}).click();
 await expect(page.locator('#workspace-settings')).toBeInViewport();
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();
});

test('editor retains workspace brand and return path',async({page})=>{
 await page.goto('/index.html');
 await expect(page.getByRole('heading',{name:'Yirmire PDF',level:1})).toBeVisible();
 await page.getByRole('link',{name:'Central de ferramentas'}).click();
 await expect(page.locator('#workspace-shortcuts .shortcut')).toHaveCount(4);
});
