function lsOldToNew(raw){
  const s=String(raw).trim().replace(/[٠-٩۰-۹]/g,c=>String(c.charCodeAt(0)-(c.charCodeAt(0)>=0x6f0?0x6f0:0x660)));
  if(!/^\d{1,24}$/.test(s)) return null;
  const digits=s.replace(/^0+(?=\d)/,'').padStart(3,'0');
  return digits.slice(0,-2)+'.'+digits.slice(-2);
}
$('#lsOldSyp').addEventListener('input',()=>{
 const raw=$('#lsOldSyp').value; const out=$('#lsNewSyp');
 const value=lsOldToNew(raw);
 out.textContent=raw.trim()===''?'أدخل مبلغاً بالليرة القديمة':value===null?'أدخل عدداً صحيحاً غير سالب دون فواصل':value+' ليرة سورية جديدة';
});
