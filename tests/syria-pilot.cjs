'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const src=fs.readFileSync(path.join(__dirname,'../src-web/js/111-syria-pilot.js'),'utf8');
const ctx=vm.createContext({$:()=>({addEventListener(){}})});vm.runInContext(src,ctx);
for(const [input,expected] of [["0","0.00"],["1","0.01"],["99","0.99"],["100","1.00"],["125","1.25"],["1000000","10000.00"],["١٢٥٠","12.50"],["۱۲۵۰","12.50"],["000100","1.00"],["999999999999999999999999","9999999999999999999999.99"],["-100",null],["1.5",null],["1,000",null],["",null],["abc",null]])assert.equal(ctx.lsOldToNew(input),expected,input);
console.log('15 currency tests passed');
