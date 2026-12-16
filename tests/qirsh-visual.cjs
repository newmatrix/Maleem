'use strict';
/* Real browser render of the shipped web bundle. All fixtures are local and synthetic. */
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {chromium}=require('playwright');
const root=path.resolve(__dirname,'../app/src/main/assets/www'),out=path.resolve(__dirname,'visual-results');
fs.mkdirSync(out,{recursive:true});
const mime={'.html':'text/html;charset=utf-8','.js':'application/javascript','.css':'text/css','.png':'image/png','.webp':'image/webp','.svg':'image/svg+xml','.woff2':'font/woff2'};
const seed={onboarded:true,lang:'eg',profile:{name:'نبراس'},currency:'SYP',accent:'qirsh',theme:'light',budgetMode:'open',moneyView:'sum',accounts:[{id:'bank',name:'الحساب البنكي',type:'bank',cur:'SYP',open:36500}],expenses:[{id:'e1',amount:4970,cat:'other',ts:Date.now(),note:'Test expense'},{id:'e2',amount:4260,cat:'food',ts:Date.now()}],inflows:[{id:'i1',amount:50700,ts:Date.now(),src:'Salary'}]};
(async()=>{const browser=await chromium.launch({headless:true});const results=[];
try{for(const [width,height] of [[360,800],[430,932],[1280,800]]){
 const page=await browser.newPage({viewport:{width,height},locale:'ar-SY',colorScheme:'light'});const errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 await page.route('**/*',async r=>{const u=new URL(r.request().url());if(u.origin!=='http://qirsh.test')return r.abort();const file=path.resolve(root,'.'+(u.pathname==='/'?'/index.html':u.pathname));if(!file.startsWith(root+path.sep))return r.abort();try{return r.fulfill({body:fs.readFileSync(file),contentType:mime[path.extname(file)]||'application/octet-stream'})}catch{return r.abort()}});
 await page.addInitScript(seed=>{window.AndroidBridge={takeCaptures:()=> '[]',captureState:()=> '{"on":false}',updateState:()=> '{"enabled":false}',ratesState:()=> '{}',syncWidget:()=>{},syncReminders:()=>{},captureIncoming:()=>{},setBars:()=>{},setSecure:()=>{},haptic:()=>{}};if(!localStorage.getItem('maleem.v1'))localStorage.setItem('maleem.v1',JSON.stringify(seed));sessionStorage.setItem('maleem.splashed','1')},seed);
 await page.goto('http://qirsh.test/');await page.locator('#qlOverview .ql-balance').waitFor({state:'visible'});await page.locator('#splash').waitFor({state:'hidden',timeout:15000});
 const shot=async n=>{await page.waitForTimeout(350);await page.screenshot({path:path.join(out,width+'-'+n+'.png'),animations:'disabled'})};
 await shot('home');
 assert.equal(await page.locator('#qlOverview .ql-month-pair>div').count(),2);assert.equal(await page.locator('#qlDistribution .ql-ring').count(),1);
 assert.match(await page.locator('#qlOverview').innerText(),/36[,.٬\s]?500/);
 const stored=await page.evaluate(()=>localStorage.getItem('maleem.v1'));
 await page.locator('.nav [data-tab="settings"]').click();await page.locator('#qlPreviewIntro').click();
 for(let i=0;i<4;i++){await page.locator('#qlIntro[data-page="'+i+'"]').waitFor({state:'visible'});await page.waitForFunction(()=>{const img=document.querySelector('#qlIntroVisual img');return img&&img.complete&&img.naturalWidth>0});assert.equal(await page.locator('#qlIntroDots .on').count(),1);await shot('intro-'+(i+1));await page.locator('#qlIntroNext').click()}
 await page.locator('#welcome').waitFor({state:'hidden'});
 assert.equal(await page.evaluate(()=>localStorage.getItem('maleem.v1')),stored,'Preview must not change user data');
 await page.locator('.nav [data-tab="expenses"]').click();await page.locator('#qlQuick [data-ql-action="accounts"]').click();await page.locator('#accCard').waitFor({state:'visible'});await shot('accounts');
 await page.locator('.nav [data-tab="expenses"]').click();await page.locator('#qlQuick [data-ql-action="expense"]').click();await page.locator('#sheet.open').waitFor({state:'visible'});await shot('expense');
 await page.keyboard.press('Escape');if(await page.locator('#sheet.open').count())await page.locator('#scrim').click({position:{x:4,y:4}});
 await page.locator('#qlQuick [data-ql-action="income"]').click();await page.locator('#inSheet.open').waitFor({state:'visible'});await shot('income');
 await page.keyboard.press('Escape');if(await page.locator('#inSheet.open').count())await page.locator('#scrim').click({position:{x:4,y:4}});
 await page.locator('.nav [data-tab="reports"]').click();await shot('reports');
 assert.deepEqual(errors,[]);results.push({width,height,pass:true});await page.close();
}}finally{fs.writeFileSync(path.join(out,'results.json'),JSON.stringify(results,null,2));await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1});
