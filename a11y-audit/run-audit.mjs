import { chromium } from 'playwright';
import { writeFileSync, readFileSync } from 'node:fs';
import * as h from './helpers/a11y-helpers.ts';
const url='https://designerzen.github.io/accessible-gadgets/';
const environments=[['desktop-light',{}],['mobile-reflow',{viewport:{width:320,height:568}}],['dark-mode',{colorScheme:'dark'}],['forced-colors',{forcedColors:'active'}],['reduced-motion',{reducedMotion:'reduce'}]];
const raw={url,date:new Date().toISOString(),runs:[],errors:[],versions:{axe:JSON.parse(readFileSync('node_modules/@axe-core/playwright/package.json')).version,playwright:JSON.parse(readFileSync('node_modules/playwright/package.json')).version}};
writeFileSync('a11y-audit/package.json',JSON.stringify({private:true,type:'module',dependencies:{'@axe-core/playwright':raw.versions.axe,playwright:raw.versions.playwright,'@playwright/test':raw.versions.playwright}},null,2));
const save=()=>writeFileSync('a11y-audit/raw-evidence.json',JSON.stringify(raw,null,2));
const browser=await chromium.launch();
for(const [environment,options] of environments){
 const context=await browser.newContext({viewport:{width:1280,height:800},colorScheme:'light',forcedColors:'none',reducedMotion:'no-preference',...options});
 const page=await context.newPage();
 const errors=h.attachConsoleErrorCollector(page);
 const run={environment,scans:[],interactions:[],checks:{}};raw.runs.push(run);
 const check=async(name,fn)=>{try {const result=await fn();run.checks[name]=result;return result;}catch(e){raw.errors.push({environment,check:name,error:e.message});return null;}};
 const scan=async(state)=>{try{
  await h.assertPageReadyForAudit(page,{expectedUrl:url,readySelector:'#playground .widget-card'});
  await h.waitForLayoutStability(page);
  const result=await h.runAxeForRule(page,{standard:'wcag22aaa'});
  run.scans.push({state,counts:h.summarizeAxeCounts(result),violations:result.violations,incomplete:result.incomplete,passes:result.passes.map(x=>x.id),inapplicable:result.inapplicable.map(x=>x.id)});
  console.log(environment,state,JSON.stringify(h.summarizeAxeCounts(result)));save();
 }catch(e){raw.errors.push({environment,check:'axe '+state,error:e.message});save();}};
 const interact=async(name,fn)=>{try{const result=await fn();run.interactions.push({name,result:result??'completed'});}catch(e){run.interactions.push({name,error:e.message});raw.errors.push({environment,check:name,error:e.message});}save();};
 await page.goto(url);await page.locator('ag-slider input').waitFor({state:'attached'});await h.waitForLayoutStability(page);
 await scan('initial');
 await check('initialTree',()=>page.locator('body').ariaSnapshot());
 await check('reflow',()=>h.checkReflowRisk(page));
 await check('resizeText200',()=>h.findResizeTextClipping(page,200));
 await check('textSpacing',()=>h.findTextSpacingClipping(page));
 await check('targets44',()=>h.findUndersizedTargets(page,{minPx:44,allowSpacingException:false}));
 await check('pasteBlocking',()=>h.findPasteBlockingInputs(page));
 await check('labelInName',()=>h.findLabelInNameMismatches(page));
 await check('brokenImages',()=>h.findBrokenImages(page));
 await check('layoutShift',()=>h.measureLayoutShift(page,500));
 await check('deepGeometry',()=>page.evaluate(()=>{
  const deep=r=>[...r.querySelectorAll('*')].flatMap(e=>[e,...(e.shadowRoot?deep(e.shadowRoot):[])]);
  const all=deep(document);const selector=e=>(e.getRootNode().host?selector(e.getRootNode().host)+' >>> ':'')+(e.id?'#'+CSS.escape(e.id):e.localName+(e.getAttribute('aria-label')?'[aria-label='+JSON.stringify(e.getAttribute('aria-label'))+']':''));
  return all.filter(e=>e.matches('button,input,textarea,select,summary,[role="slider"],[role="radio"],[role="checkbox"],[role="switch"],[role="tab"],[role="combobox"]')).map(e=>{const r=e.getBoundingClientRect(),s=getComputedStyle(e);const label=e.closest('label');const lr=label?.getBoundingClientRect();return {selector:selector(e),tag:e.localName,type:e.getAttribute('type'),role:e.getAttribute('role'),name:e.getAttribute('aria-label')||e.textContent?.trim().slice(0,80),width:r.width,height:r.height,activationWidth:lr?.width||r.width,activationHeight:lr?.height||r.height,visible:r.width>0&&r.height>0&&s.visibility!=='hidden'&&s.display!=='none',tabindex:e.tabIndex,outline:s.outline,border:s.border,boxShadow:s.boxShadow,forcedColorAdjust:s.forcedColorAdjust,disabled:e.matches(':disabled'),html:e.outerHTML.slice(0,600)};});
 }));
 await page.reload();await h.waitForLayoutStability(page);
 await interact('skip-link keyboard',async()=>{await page.keyboard.press('Tab');const first=await h.getDeepActiveElementInfo(page);await page.keyboard.press('Enter');const target=await h.getDeepActiveElementInfo(page);return {first,target};});
 await page.reload();await h.waitForLayoutStability(page);
 await check('focusRegionDiff',()=>h.checkFocusVisibleRegionDiff(page,{maxStops:12}));
 await page.reload();await h.waitForLayoutStability(page);
 await check('tabWalk',async()=>{
  const stops=[];const seen=new Set();for(let i=0;i<230;i++){
   await page.keyboard.press('Tab');
   const stop=await page.evaluate(()=>{let e=document.activeElement;while(e.shadowRoot?.activeElement)e=e.shadowRoot.activeElement;const r=e.getBoundingClientRect(),s=getComputedStyle(e);return {tag:e.localName,id:e.id,host:e.getRootNode().host?.localName,label:e.getAttribute('aria-label'),role:e.getAttribute('role'),text:e.textContent?.trim().slice(0,70),type:e.getAttribute('type'),x:r.x,y:r.y,width:r.width,height:r.height,outline:s.outline,boxShadow:s.boxShadow,visibility:s.visibility,html:e.outerHTML.slice(0,350)};});
   if(stop.tag==='body'&&i>0){stops.push(stop);break;}
   const key=JSON.stringify([stop.tag,stop.id,stop.host,stop.label,stop.text]);
   stops.push(stop);if(seen.has(key)&&i>20){stops.push({note:'Repeated signature; inspect whether duplicate controls or cycle'});break;}seen.add(key);
  }return stops;
 });
 await interact('range, dial and number keyboard',async()=>{
  const out=[];for(const label of ['Cue volume','Audio output intensity','Dimmer level']){const el=page.getByRole('slider',{name:label,exact:true});await el.focus();const before=await el.inputValue();await page.keyboard.press('ArrowRight');out.push({label,before,after:await el.inputValue()});}
  const n=page.getByRole('spinbutton',{name:'Ticket quantity'});await n.focus();await page.keyboard.press('ArrowUp');out.push({label:'Ticket quantity',after:await n.inputValue()});return out;
 });
 await interact('button, checkbox, switch, toggle keyboard',async()=>{
  const out=[];for(const [role,name]of [['button','Save notification settings'],['checkbox','Receive weekly accessibility release notes'],['switch','Enable desktop break reminders'],['button','Bookmark guide']]){const e=page.getByRole(role,{name,exact:true});await e.focus();await page.keyboard.press('Space');out.push({name,checked:await e.getAttribute('aria-checked'),pressed:await e.getAttribute('aria-pressed')});}return out;
 });
 await interact('radio, segmented, rating keyboard',async()=>{const out=[];for(const [host,name] of [['ag-radio','Weekly'],['ag-segmented','Comfortable'],['ag-rating','3 stars']]){await page.locator(host).getByRole('radio',{name,exact:true}).focus();await page.keyboard.press('ArrowRight');out.push({host,tree:await page.locator(host).ariaSnapshot()});}return out;});
 await interact('text, textarea, OTP and password',async()=>{
  await page.getByRole('textbox',{name:'Display name',exact:true}).fill('Audit example');await page.keyboard.press('Tab');
  await page.getByRole('textbox',{name:'Delivery instructions',exact:true}).fill('Local accessibility audit sample');await page.keyboard.press('Tab');
  await page.getByRole('textbox',{name:'Verification code',exact:true}).fill('123456');await page.keyboard.press('Tab');
  const pw=page.getByRole('textbox',{name:'Account password',exact:true});await pw.fill('');
  const show=page.getByRole('button',{name:'Show account password',exact:true});await show.focus();await page.keyboard.press('Space');
  return {passwordType:await page.locator('ag-password input').getAttribute('type'),tree:await page.locator('ag-otp').ariaSnapshot()};
 });
 await interact('date, time and colour values',async()=>{await page.getByLabel('Appointment date',{exact:true}).fill('2026-12-15');await page.keyboard.press('Tab');await page.getByLabel('Appointment time',{exact:true}).fill('10:30');await page.keyboard.press('Tab');await page.getByLabel('Brand accent color',{exact:true}).fill('#336699');return 'Native inputs accepted local sample values; OS popups require human review';});
 await interact('details and accordion open by keyboard',async()=>{for(const name of ['How do these controls meet accessibility standards?','Reduced motion support','Theme contrast target']){await page.getByRole('button',{name,exact:true}).focus();await page.keyboard.press('Enter');}return {details:await page.locator('ag-details').ariaSnapshot(),accordion:await page.locator('ag-accordion').ariaSnapshot()};});
 await interact('tabs arrows Home End',async()=>{await page.getByRole('tab',{name:'Email',exact:true}).focus();await page.keyboard.press('ArrowRight');const middle=await page.locator('ag-tabs').ariaSnapshot();await page.keyboard.press('End');const end=await page.locator('ag-tabs').ariaSnapshot();await page.keyboard.press('Home');return {middle,end,home:await page.locator('ag-tabs').ariaSnapshot()};});
 await interact('progress meter and figure keyboard',async()=>{for(const name of ['Advance export 25%','Announce storage level','Narrower figure']){await page.getByRole('button',{name,exact:true}).focus();await page.keyboard.press('Enter');}await page.getByRole('slider',{name:'Resize figure width'}).focus();await page.keyboard.press('ArrowLeft');return {progress:await page.locator('ag-progress').ariaSnapshot(),figure:await page.locator('ag-figure').ariaSnapshot()};});
 await scan('changed controls; details and accordion expanded');
 await check('activeAnimationsAfterInteraction',()=>h.findActiveAnimations(page));
 await interact('select popup keyboard',async()=>{const e=page.getByRole('combobox',{name:'Feedback animation pace'});await e.focus();await page.keyboard.press('Enter');return page.locator('ag-select').ariaSnapshot();});
 await scan('select popup open');
 await interact('select commit and Escape return',async()=>{await page.keyboard.press('ArrowDown');await page.keyboard.press('Enter');const tree=await page.locator('ag-select').ariaSnapshot();await page.getByRole('combobox',{name:'Feedback animation pace'}).focus();await page.keyboard.press('Enter');await page.keyboard.press('Escape');return {tree,focus:await h.getDeepActiveElementInfo(page)};});
 await interact('combobox filter keyboard',async()=>{const e=page.getByRole('combobox',{name:'Preferred time zone'});await e.focus();await e.fill('London');await page.keyboard.press('ArrowDown');return page.locator('ag-combobox').ariaSnapshot();});
 await scan('combobox filtered popup');
 await interact('combobox commit and Escape',async()=>{await page.keyboard.press('Enter');await page.getByRole('combobox',{name:'Preferred time zone'}).press('ArrowDown');await page.keyboard.press('Escape');return {tree:await page.locator('ag-combobox').ariaSnapshot(),focus:await h.getDeepActiveElementInfo(page)};});
 await interact('file local selection',async()=>{await page.locator('ag-file input[type=file]').setInputFiles({name:'a11y-audit-sample.txt',mimeType:'text/plain',buffer:Buffer.from('Local audit sample')});return page.locator('ag-file').ariaSnapshot();});
 await scan('local file selected');
 await interact('dialog open keyboard',async()=>{await page.getByRole('button',{name:'Open export summary'}).focus();await page.keyboard.press('Enter');return {tree:await page.locator('body').ariaSnapshot(),focus:await h.getDeepActiveElementInfo(page)};});
 await scan('export summary dialog open');
 await interact('dialog focus containment and Escape',async()=>{const stops=[];for(let i=0;i<8;i++){await page.keyboard.press('Tab');stops.push(await h.getDeepActiveElementInfo(page));}await page.keyboard.press('Escape');return {stops,restored:await h.getDeepActiveElementInfo(page)};});
 await interact('figure full size keyboard',async()=>{await page.getByRole('button',{name:'Inspect full size'}).focus();await page.keyboard.press('Enter');return {tree:await page.locator('body').ariaSnapshot(),focus:await h.getDeepActiveElementInfo(page)};});
 await scan('figure full size inspection');await page.keyboard.press('Escape');
 for(const theme of await page.locator('#theme-select option').evaluateAll(es=>es.map(e=>e.value))){
  await page.locator('#theme-select').selectOption(theme);await scan('theme '+theme);
 }
 await check('finalAnimations',()=>h.findActiveAnimations(page));run.consoleErrors=errors();save();await context.close();
}
await browser.close();save();console.log('AUDIT COMPLETE');
