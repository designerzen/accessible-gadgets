import { chromium } from 'playwright';
import { writeFileSync } from 'node:fs';
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width:1280,height:800 } });
await page.goto('https://designerzen.github.io/accessible-gadgets/');
await page.locator('ag-slider input').waitFor({state:'attached'});
await page.waitForTimeout(1000);
writeFileSync('a11y-audit/discovery-tree.txt', await page.locator('body').ariaSnapshot());
const controls=await page.evaluate(()=>{
 const deep=(r)=>[...r.querySelectorAll('*')].flatMap(e=>[e,...(e.shadowRoot?deep(e.shadowRoot):[])]);
 return deep(document).filter(e=>e.matches('input,button,select,textarea,summary,[role]')).map(e=>({host:e.getRootNode().host?.localName,card:(e.getRootNode().host??e).closest('.widget-card')?.id,tag:e.localName,id:e.id,role:e.getAttribute('role'),type:e.getAttribute('type'),label:e.getAttribute('aria-label'),text:e.textContent?.trim().slice(0,100),tabindex:e.getAttribute('tabindex'),hidden:!e.getBoundingClientRect().width,attrs:[...e.attributes].filter(x=>x.name.startsWith('aria')).map(x=>[x.name,x.value])}));
});
writeFileSync('a11y-audit/discovery-controls.json',JSON.stringify(controls,null,2));
console.log(await page.locator('body').ariaSnapshot());
await browser.close();
