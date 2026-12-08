'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.join(__dirname,'..'),read=p=>fs.readFileSync(path.join(root,p),'utf8');
const html=read('src-web/index.template.html'),welcome=read('src-web/js/140-native-sync-effects-welcome.js'),boot=read('src-web/js/180-monthly-summary-and-boot.js');
for(const id of ['qlIntro','qlIntroNext','qlIntroSkip','qlIntroRestore','wlName','wlBudget','wlPt','wlRestore','wlDone']) assert.equal((html.match(new RegExp('id="'+id+'"','g'))||[]).length,1,id);
assert.match(welcome,/qlIntroGo\(0\)/);assert.match(welcome,/qlIntroIndex===3\?wlGo\(1\)/);assert.match(welcome,/S\.onboarded=true/);assert.match(boot,/},4000\)/);assert.ok(fs.existsSync(path.join(root,'app/src/main/assets/www/img/qirsh-emblem.svg')));
console.log('Qirsh onboarding static checks passed');

assert.equal((html.match(/data-ql-action="/g)||[]).length,8);
const quick=read('src-web/js/040-navigation-and-sheets.js');
for(const f of ['openSheet','openInSheet','openTrSheet','meGo']) assert.ok(quick.includes(f+'('));
console.log('Dashboard action wiring static checks passed');

assert.match(html,/id="spCreate" disabled/);assert.match(html,/id="spJoin" disabled/);assert.match(html,/disabled id="driveLink"/);assert.match(html,/id="restoreBtn"/);assert.match(html,/id="backupBtn"/);
const css=read('src-web/css/130-feedback.css');assert.match(css,/html\.fab-awake #fab\{left:max\(18px,calc\(50% - 462px\)\)/);assert.match(css,/#v-expenses\.active\{display:grid/);
console.log('Offline controls and tablet layout static checks passed');

const vm=require('node:vm'),stateSrc=read('src-web/js/010-state-and-storage.js');
const currencyBlock=stateSrc.slice(stateSrc.indexOf('const CURRENCIES='),stateSrc.indexOf('const CS='));
const ctx=vm.createContext({});vm.runInContext(currencyBlock+';globalThis.choices=qlCurrencyChoices;globalThis.catalog=CURRENCIES;',ctx);
assert.deepEqual(Array.from(ctx.choices().map(c=>c.id)),['SYP','USD','EUR']);
assert.deepEqual(Array.from(ctx.choices('EGP').map(c=>c.id)),['SYP','USD','EUR','EGP']);
assert.ok(ctx.catalog.some(c=>c.id==='TRY'));assert.ok(ctx.catalog.some(c=>c.id==='EGP'));
assert.match(read('src-web/js/110-profile-currency-income-payments.js'),/if\(!QL_OTHER_CURRENCIES_ENABLED\)return \[\]/);
console.log('Three active currencies and historical currency preservation checks passed');

const crypto=require('node:crypto');
for(const [p,hash] of [
 ['app/src/main/res/drawable-nodpi/qirsh_launcher_approved.png','1614ef83b539745e4faf23807ac159691444c3c54a1433759b3b1ce19554e55f'],
 ['app/src/main/assets/www/img/qirsh-emblem-approved.png','13c5eb391af6ecab5de452698298571f69d83b3e6c6e8da4bca9870fae2904f2'],
 ['app/src/main/assets/www/img/qirsh-icon-approved.png','1b2ceecb5e44bf382042defc35a8149d94220b050981cffd947db71b4a669eca']
])assert.equal(crypto.createHash('sha256').update(fs.readFileSync(path.join(root,p))).digest('hex'),hash,p);
assert.match(html,/ql-splash-art"><img src="img\/qirsh-emblem-approved\.png"/);
const art=welcome.match(/const artwork=(\[[^\r\n]+\]);/);
assert.ok(art,'onboarding artwork manifest');
const artwork=JSON.parse(art[1]);
assert.deepEqual(artwork,['qirsh-emblem-approved.png','qirsh-intro-expenses.webp','qirsh-intro-goals.webp','qirsh-intro-reports.webp']);
assert.match(welcome,/artwork\[qlIntroIndex\]/);
for(const name of artwork){
 const data=fs.readFileSync(path.join(root,'app/src/main/assets/www/img',name));
 assert.ok(data.length>1000,name);
 if(name.endsWith('.webp')){assert.equal(data.toString('ascii',0,4),'RIFF',name);assert.equal(data.toString('ascii',8,12),'WEBP',name);assert.equal(data.readUInt32LE(4)+8,data.length,name);}
}
assert.match(css,/#qlIntro \.ql-intro-visual img\{[^}]*opacity:1;filter:none/);
assert.match(read('app/src/main/res/mipmap-anydpi-v26/ic_launcher.xml'),/@drawable\/qirsh_launcher_approved/);
console.log('Approved source artwork integrity and integration checks passed');

assert.match(stateSrc,/const QL_BANK_CAPTURE_ENABLED=false;/);
assert.match(html,/data-set-go="capture" id="si-capture" hidden/);
assert.match(read('src-web/js/082-settings-pages.js'),/if\(p==='capture'&&!QL_BANK_CAPTURE_ENABLED\)return false/);
assert.match(read('src-web/js/160-receipts.js'),/function capPull\(\)\{\s*if\(!QL_BANK_CAPTURE_ENABLED\)return false/);
assert.match(read('src-web/js/050-expense-form.js'),/function ipFeeSync\(\)\{ if\(!QL_BANK_CAPTURE_ENABLED\)/);
assert.match(read('app/src/main/java/com/heshamtaha/maleem/PayCapture.kt'),/const val FEATURE_AVAILABLE = false/);
const liveManifest=read('app/src/main/AndroidManifest.xml').replace(/<!--[\s\S]*?-->/g,'');assert.doesNotMatch(liveManifest,/android:name="\.PayListener"/);
console.log('Deferred bank capture and InstaPay UI/native guards verified');

const paysBlock=stateSrc.slice(stateSrc.indexOf('const PAYS='),stateSrc.indexOf('qlPreparePays(S);'));
const payCtx=vm.createContext({S:{pays:[]}});vm.runInContext(paysBlock+';globalThis.prepare=qlPreparePays;globalThis.payChoices=qlPayChoices;',payCtx);
payCtx.prepare(payCtx.S);assert.deepEqual(Array.from(payCtx.payChoices().map(x=>x.id)),['cash','card','shamcash','syriatelcash','wallet']);
payCtx.S.pays=[{id:'cash',name:'كاش'},{id:'instapay',name:'إنستاباي'},{id:'custom',name:'Custom'}];payCtx.S.qlPayDefaults=0;payCtx.prepare(payCtx.S);
assert.ok(payCtx.S.pays.some(x=>x.id==='instapay'));assert.ok(!payCtx.payChoices().some(x=>x.id==='instapay'));assert.ok(payCtx.payChoices('instapay').some(x=>x.id==='instapay'));assert.ok(payCtx.S.pays.some(x=>x.id==='custom'));payCtx.S.pays=payCtx.S.pays.filter(x=>x.id!=='shamcash');payCtx.prepare(payCtx.S);assert.ok(!payCtx.S.pays.some(x=>x.id==='shamcash'));
assert.match(html,/dv-name" dir="ltr" data-notr>Levant Studio/);assert.match(html,/ادعم قرش وليرة/);assert.match(html,/sup-shamcash" hidden/);assert.doesNotMatch(html,/01001649278|heshamtaha02@instapay|facebook\.com\/HeshamTahaOfficial|youtube\.com\/@heshamtaha1/);
console.log('Syrian payment defaults, legacy preservation, studio identity and support checks passed');
