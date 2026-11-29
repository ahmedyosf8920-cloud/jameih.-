/* v69 — (1) كارنيهات QR  (2) مسح QR عند التسليم + منع الاستلام المكرر  (3) ملصق/رسالة التبرع بـ QR  (4) استيراد/تصدير Excel وCSV */
(function(){
'use strict';
var $=function(i){return document.getElementById(i)};
var E=function(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})};
var X=function(){window.EXTRA=window.EXTRA||{};return window.EXTRA};
var uid=function(){return (crypto.randomUUID&&crypto.randomUUID())||String(Date.now())+Math.random()};
var today=function(){return new Date().toLocaleDateString('en-CA')};
var N=function(v){return (+v||0).toLocaleString('ar-EG')};
var nz=function(s){return String(s||'').replace(/[ً-ْـ]/g,'').replace(/[أإآ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه').replace(/\s+/g,' ').trim().toLowerCase()};
var G=function(n){try{switch(n){case 'cases':return typeof cases!=='undefined'?cases:[];case 'distributions':return typeof distributions!=='undefined'?distributions:[];case 'donations':return typeof donations!=='undefined'?donations:[];case 'volunteers':return typeof volunteers!=='undefined'?volunteers:[];case 'memberships':return typeof memberships!=='undefined'?memberships:[]}}catch(e){}return []};
function tst(m){try{if(typeof window.tst==='function')return window.tst(m)}catch(e){}try{if(typeof toast==='function')return toast(m)}catch(e){}}
function persist(){try{if(typeof save==='function')save()}catch(e){}}
function who(){try{return (typeof session!=='undefined'&&session&&session.name)||''}catch(e){return ''}}
function printHtml(html,title){
  if(window.JKHNative&&typeof JKHNative.printHtml==='function'){try{JKHNative.printHtml(html,title);return}catch(e){}}
  var f=document.createElement('iframe');f.style.cssText='position:fixed;left:-9999px;width:0;height:0;border:0';document.body.appendChild(f);
  f.contentDocument.open();f.contentDocument.write(html);f.contentDocument.close();
  setTimeout(function(){try{f.contentWindow.focus();f.contentWindow.print()}catch(e){var w=window.open('');w.document.write(html);w.document.close()}setTimeout(function(){f.remove()},4000)},600)}
function host(id){var m=document.querySelector('#app main');if(m&&!$(id))m.insertAdjacentHTML('beforeend','<section id="'+id+'" class="page"></section>');return $(id)}
var ORG='جمعية الخير للجميع';
var LOGO=function(){return window.JKH_LOGO||'logo.jpg'};
var sid=function(id){return String(id||'').replace(/-/g,'').slice(0,8)};

/* ============ الكارنيهات ============ */
var KINDS={cases:{t:'حالة',code:'C',label:'كارنيه مستفيد',num:function(r){return r.no},name:function(r){return r.name},sub:function(r){return ''}},
  volunteers:{t:'متطوع',code:'P',label:'كارنيه متطوع',num:function(r){return r.no},name:function(r){return r.name},sub:function(r){return r.skill||''}},
  memberships:{t:'عضو',code:'M',label:'كارنيه عضوية',num:function(r){return r.no},name:function(r){return r.name},sub:function(r){return r.type||''}}};
var K={kind:'cases',q:'',sel:{},qr:false,data:true};
function cardsHtml(kind,list,year,withQr,withData){
  var k=KINDS[kind];
  var css='@page{size:A4 portrait;margin:0}*{box-sizing:border-box}body{margin:0;font-family:Tahoma,Arial,sans-serif;color:#111}.pg{width:210mm;height:297mm;padding:13mm 9mm;display:grid;grid-template-columns:repeat(2,85.6mm);grid-auto-rows:54mm;gap:0 8mm;justify-content:center;align-content:start;page-break-after:always}.pg:last-child{page-break-after:auto}'
   +'.c{width:85.6mm;height:54mm;border:1px solid #16864b;border-radius:3mm;overflow:hidden;display:flex;flex-direction:column;margin-bottom:3mm;position:relative}.hd{background:#16864b;color:#fff;display:flex;align-items:center;gap:2mm;padding:1.6mm 3mm;-webkit-print-color-adjust:exact;print-color-adjust:exact}.hd img{width:8mm;height:8mm;object-fit:contain;background:#fff;border-radius:50%}.hd b{font-size:11px}.hd small{display:block;font-size:7px;opacity:.9}.hd .k{margin-right:auto;font-size:9px;background:#fff;color:#16864b;border-radius:8px;padding:.6mm 2mm;font-weight:700}'
   +'.bd{flex:1;display:flex;align-items:center;gap:3mm;padding:2mm 3mm}.tx{flex:1;min-width:0}.nm{font-size:17px;font-weight:700;line-height:1.25;max-height:12mm;overflow:hidden}.no{margin-top:1.5mm;font-size:11px}.no b{font-size:15px;color:#16864b}.sb{font-size:9px;color:#555;margin-top:1mm}.q{width:24mm;height:24mm;flex:none}.q svg{width:100%;height:100%}.ft{font-size:6.5px;color:#666;text-align:center;border-top:1px dashed #bbb;padding:1mm 2mm}';
  var cards=list.map(function(r){var code='JKH|'+k.code+'|'+sid(r.id);
    return '<div class="c"><div class="hd"><img src="'+E(LOGO())+'"><div><b>'+ORG+'</b><small>بني سويف — المشهرة برقم 2069 لسنة 2018</small></div><span class="k">'+k.t+'</span></div>'
     +'<div class="bd"><div class="tx"><div class="nm">'+E(k.name(r))+'</div><div class="no">رقم: <b>'+E(k.num(r)||'—')+'</b></div>'+(k.sub(r)?'<div class="sb">'+E(k.sub(r))+'</div>':'')+'</div>'+(withQr&&window.JKHQR?'<div class="q">'+JKHQR.svg(withData===false?code:(k.label+' | '+k.name(r)+' | رقم '+(k.num(r)||'')+'\n'+code),{px:110,margin:3,level:'L'})+'</div>':'')+'</div>'
     +'<div class="ft">'+k.label+' — '+(year||new Date().getFullYear())+' — هذا الكارنيه خاص بحامله ولا يُستخدم لغير صاحبه</div></div>'});
  var pages=[];for(var i=0;i<cards.length;i+=10)pages.push('<div class="pg">'+cards.slice(i,i+10).join('')+'</div>');
  return '<!doctype html><html dir="rtl" lang="ar"><meta charset="utf-8"><title>'+k.label+'</title><style>'+css+'</style><body>'+(pages.join('')||'<p>لا توجد سجلات</p>')+'</body></html>'}
function kList(){var q=nz(K.q);return G(K.kind).filter(function(r){return !q||nz([r.name,r.no,r.phone].join(' ')).indexOf(q)>-1})}
window.renderK69Cards=function(){
  var b=host('k69Cards');if(!b)return;var L=kList(),show=L.slice(0,300),n=Object.keys(K.sel).filter(function(i){return K.sel[i]}).length;
  b.innerHTML='<div class="card"><h2>🪪 كارنيهات بباركود QR</h2><div class="muted">كارنيه بحجم الكارت (10 في الورقة A4) لكل مستفيد أو متطوع أو عضو. تقدر تضيف باركود QR اختياريًا للتعرف السريع بالمسح (بيظهر الاسم والرقم عند المسح بأي تطبيق، وتقدر تلغيه فيبقى رمز فقط).</div>'
   +'<div class="toolbar"><select id="k69K">'+Object.keys(KINDS).map(function(k){return '<option value="'+k+'"'+(K.kind===k?' selected':'')+'>'+KINDS[k].t+'</option>'}).join('')+'</select><input id="k69Q" placeholder="بحث بالاسم أو الرقم" value="'+E(K.q)+'" style="max-width:220px"><label style="white-space:nowrap"><input type="checkbox" id="k69Q2" style="width:auto" '+(K.qr?'checked':'')+'> إضافة باركود QR (اختياري)</label><label style="white-space:nowrap"><input type="checkbox" id="k69D" style="width:auto" '+(K.data?'checked':'')+'> يظهر الاسم والرقم عند المسح</label><button class="secondary" id="k69All">تحديد المعروض</button><button class="secondary" id="k69None">إلغاء التحديد</button><button class="primary" id="k69P">🖨 طباعة '+(n?'المحدد ('+n+')':'كل المطابق ('+L.length+')')+'</button></div>'
   +(L.length>300?'<div class="notice">معروض أول 300 من '+L.length+' — استخدم البحث أو اطبع «كل المطابق».</div>':'')
   +'<div style="overflow:auto;max-height:55vh"><table><thead><tr><th></th><th>الرقم</th><th>الاسم</th></tr></thead><tbody>'+show.map(function(r){return '<tr><td><input type="checkbox" data-k69="'+r.id+'" '+(K.sel[r.id]?'checked':'')+' style="width:18px;height:18px"></td><td>'+E(r.no||'')+'</td><td>'+E(r.name||'')+'</td></tr>'}).join('')+'</tbody></table></div></div>';
  $('k69K').onchange=function(){K.kind=this.value;K.sel={};window.renderK69Cards()};
  $('k69Q').oninput=function(){K.q=this.value;var p=this.selectionStart;window.renderK69Cards();var e=$('k69Q');e.focus();try{e.setSelectionRange(p,p)}catch(x){}};
  $('k69Q2').onchange=function(){K.qr=this.checked};$('k69D').onchange=function(){K.data=this.checked};
  $('k69All').onclick=function(){show.forEach(function(r){K.sel[r.id]=true});window.renderK69Cards()};
  $('k69None').onclick=function(){K.sel={};window.renderK69Cards()};
  b.querySelectorAll('[data-k69]').forEach(function(c){c.onchange=function(){K.sel[c.dataset.k69]=c.checked;var m=Object.keys(K.sel).filter(function(i){return K.sel[i]}).length;$('k69P').textContent='🖨 طباعة '+(m?'المحدد ('+m+')':'كل المطابق ('+L.length+')')}});
  $('k69P').onclick=function(){var ids=Object.keys(K.sel).filter(function(i){return K.sel[i]});var list=ids.length?G(K.kind).filter(function(r){return K.sel[r.id]}):L;
    if(!list.length)return alert('لا توجد سجلات');if(list.length>200&&!confirm('سيتم طباعة '+list.length+' كارنيه ('+Math.ceil(list.length/10)+' ورقة). متابعة؟'))return;printHtml(cardsHtml(K.kind,list,null,K.qr,K.data),KINDS[K.kind].label)};
};

/* ============ مسح الباركود ============ */
function findByPrefix(arr,p){return arr.find(function(r){return sid(r.id)===p})}
function lookup(code){
  code=String(code||'').trim();var m=code.match(/JKH\|([A-Z])\|([0-9a-fA-F]{8})(?:\|(\d+))?/);
  if(!m)return {ok:false,msg:'الكود غير معروف: '+code};
  var t=m[1],p=m[2].toLowerCase(),n=m[3];
  if(t==='V'){var sh=(X().sheets||[]).find(function(s){return sid(s.id)===p});if(!sh)return {ok:false,msg:'بون غير موجود (الكشف اتحذف أو مش على الجهاز ده)'};
    var i=(+n||0)-1,r=sh.rows[i];if(!r)return {ok:false,msg:'رقم البون خارج الكشف'};
    return {ok:true,type:'voucher',sheet:sh,row:r,idx:i,name:r.caseName||r.name,qty:r.qty,received:!!r.received,recvAt:r.recvAt||'',recvBy:r.recvBy||''}}
  if(t==='C'){var c=findByPrefix(G('cases'),p);return c?{ok:true,type:'case',rec:c,name:c.name}:{ok:false,msg:'حالة غير موجودة'}}
  if(t==='P'){var v=findByPrefix(G('volunteers'),p);return v?{ok:true,type:'volunteer',rec:v,name:v.name}:{ok:false,msg:'متطوع غير موجود'}}
  if(t==='M'){var mm=findByPrefix(G('memberships'),p);return mm?{ok:true,type:'member',rec:mm,name:mm.name}:{ok:false,msg:'عضو غير موجود'}}
  return {ok:false,msg:'نوع كود غير معروف'}}
function confirmVoucher(res){
  var r=res.row;if(r.received)return false;r.received=true;r.recvAt=new Date().toISOString();r.recvBy=who();r.recvVia='QR';
  persist();try{if(window.renderSheets)renderSheets()}catch(e){}return true}
var CAM={stream:null,timer:null};
function stopCam(){if(CAM.timer){clearInterval(CAM.timer);CAM.timer=null}if(CAM.stream){CAM.stream.getTracks().forEach(function(t){t.stop()});CAM.stream=null}}
async function startCam(video,onCode){
  if(!('BarcodeDetector' in window))throw new Error('الكاميرا لا تقرأ الباركود على الجهاز/المتصفح ده. استخدم قارئ باركود USB أو اكتب الكود يدويًا.');
  if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia)throw new Error('الكاميرا غير متاحة');
  var det=new BarcodeDetector({formats:['qr_code']});
  CAM.stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:'environment'}});try{video.srcObject=CAM.stream}catch(e){}try{await video.play()}catch(e){}
  var busy=false;CAM.timer=setInterval(async function(){if(busy)return;busy=true;try{var r=await det.detect(video);if(r&&r.length){onCode(r[0].rawValue)}}catch(e){}busy=false},350)}
function openScan(){
  var old=$('s69Ov');if(old){stopCam();old.remove();return}
  var o=document.createElement('div');o.id='s69Ov';o.style.cssText='position:fixed;inset:0;background:#0008;z-index:100001;display:flex;justify-content:center;align-items:flex-start;padding:6vh 12px';
  o.innerHTML='<div style="background:#fff;border-radius:14px;width:100%;max-width:520px;direction:rtl;padding:14px;max-height:88vh;overflow:auto"><div style="display:flex;justify-content:space-between;align-items:center"><h3 style="margin:0">📷 مسح باركود</h3><button class="secondary" id="s69X">إغلاق</button></div>'
   +'<div class="muted" style="margin:6px 0">امسح بون التسليم أو الكارنيه. تقدر كمان تستخدم قارئ باركود USB (بيكتب الكود ويضغط Enter) أو تكتب الكود.</div>'
   +'<div style="display:flex;gap:6px"><input id="s69C" placeholder="الكود يظهر هنا — JKH|..." style="flex:1" autocomplete="off"><button class="primary" id="s69G">بحث</button><button class="secondary" id="s69Cam">📷 كاميرا</button></div>'
   +'<video id="s69V" playsinline muted style="display:none;width:100%;border-radius:10px;margin-top:8px;background:#000"></video><div id="s69R" style="margin-top:10px"></div></div>';
  document.body.appendChild(o);var inp=$('s69C');inp.focus();var last='',lastT=0;
  var close=function(){stopCam();o.remove()};$('s69X').onclick=close;o.addEventListener('click',function(e){if(e.target===o)close()});
  var go=function(code,cam){code=String(code||'').trim();if(!code)return;if(cam){var now=Date.now();if(code===last&&now-lastT<2500)return;last=code;lastT=now}show(lookup(code),code)};
  function show(res,code){var R=$('s69R');
    if(!res.ok){R.innerHTML='<div class="badge r" style="display:block;padding:10px;font-size:14px">❌ '+E(res.msg)+'</div>';return}
    if(res.type==='voucher'){
      if(res.received){R.innerHTML='<div class="badge r" style="display:block;padding:12px;font-size:15px">⚠ البون ده اتصرف قبل كده!</div><div style="margin-top:8px"><b>'+E(res.name)+'</b><br>الكشف: '+E(res.sheet.name)+'<br>'+(res.recvAt?'وقت الاستلام: '+E(res.recvAt.replace('T',' ').slice(0,16))+(res.recvBy?' — بواسطة '+E(res.recvBy):''):'مسجّل كمستلم في الكشف')+'</div>'}
      else{R.innerHTML='<div class="badge" style="display:block;padding:12px;font-size:15px;background:#e8f5ee">✅ بون صالح — لم يُستلم بعد</div><div style="margin:8px 0"><b style="font-size:17px">'+E(res.name)+'</b><br>الكشف: '+E(res.sheet.name)+' ('+E(res.sheet.type||'')+')'+(res.qty?'<br>الكمية: '+E(res.qty):'')+'</div><button class="primary" id="s69Ok" style="font-size:16px;padding:10px 16px">✔ تأكيد التسليم</button>';
        $('s69Ok').onclick=function(){if(confirmVoucher(res)){tst('تم تسجيل استلام '+res.name);R.innerHTML='<div class="badge" style="display:block;padding:12px;background:#e8f5ee">✔ تم تسجيل الاستلام. افتح الكشف واضغط «اعتماد» لإدراجه في كشوف التوزيع.</div>';inp.value='';inp.focus()}}}
    }else{var r=res.rec,btn='';
      var line=res.type==='case'?('رقم الحالة: '+E(r.no)+(r.phone?' — '+E(r.phone):'')):res.type==='volunteer'?('رقم: '+E(r.no)+(r.phone?' — '+E(r.phone):'')):('رقم: '+E(r.no)+' — '+E(r.type||''));
      var extra='';if(res.type==='case'&&window.AID66){try{var h=AID66.history(r)[0];extra='<br>آخر مساعدة: '+(h?E(h.type)+' — '+E(h.date):'لا يوجد')}catch(e){}}
      R.innerHTML='<div class="badge" style="display:block;padding:10px;background:#e8f5ee">✅ تم التعرف</div><div style="margin:8px 0"><b style="font-size:17px">'+E(res.name)+'</b><br>'+line+extra+'</div>'+(res.type==='case'?'<button class="primary" id="s69Op">فتح ملف الحالة</button>':'');
      if($('s69Op'))$('s69Op').onclick=function(){close();window.goPage('cases');if(window.openDetail)openDetail(r.id)}}
  }
  $('s69G').onclick=function(){go(inp.value)};inp.onkeydown=function(e){if(e.key==='Enter'){e.preventDefault();go(inp.value)}};
  $('s69Cam').onclick=async function(){var v=$('s69V');try{v.style.display='block';await startCam(v,function(c){inp.value=c;go(c,true)})}catch(e){v.style.display='none';$('s69R').innerHTML='<div class="badge o" style="display:block;padding:10px">'+E(e.message||e)+'</div>'}};
}
/* ============ التبرع: ملصق ورسالة ============ */
function payInfo(){return X().payInfo=X().payInfo||{}}
function storeUrl(){var p=payInfo();if(p.url)return p.url;try{return location.href.replace(/[#?].*$/,'').replace(/[^\/]*$/,'')+'donation-store.html'}catch(e){return ''}}
function payLines(){var p=payInfo(),a=[];if(p.wallet)a.push('محفظة إلكترونية: '+p.wallet);if(p.instapay)a.push('إنستاباي: '+p.instapay);if(p.bank)a.push('حساب بنكي: '+p.bank);if(p.other)a.push(p.other);return a}
function payText(){var l=payLines(),u=storeUrl();return 'تبرّع الآن وشارك في الخير مع '+ORG+' 💚\n'+(l.length?l.join('\n')+'\n':'')+'أو سجّل تبرعك وارفع الإيصال من هنا:\n'+u+(payInfo().note?'\n'+payInfo().note:'')}
function posterHtml(){
  var css='@page{size:A4 portrait;margin:0}*{box-sizing:border-box}body{margin:0;font-family:Tahoma,Arial,sans-serif;color:#111}.p{width:210mm;height:297mm;padding:14mm;text-align:center;border:10px solid #16864b}.p img.l{width:36mm;height:36mm;object-fit:contain}h1{color:#16864b;font-size:34px;margin:6mm 0 2mm}h2{font-size:22px;margin:0 0 8mm;color:#b8860b}.m{font-size:20px;margin:4mm auto;max-width:150mm;border:2px solid #16864b;border-radius:10px;padding:4mm}.q{margin:8mm auto 2mm;width:62mm;height:62mm}.q svg{width:100%;height:100%}.s{font-size:15px}.n{font-size:15px;margin-top:6mm;color:#444}';
  return '<!doctype html><html dir="rtl" lang="ar"><meta charset="utf-8"><title>ملصق التبرع</title><style>'+css+'</style><body><div class="p"><img class="l" src="'+E(LOGO())+'"><h1>'+ORG+'</h1><h2>تبرّع وشارك في الخير</h2>'+payLines().map(function(l){return '<div class="m">'+E(l)+'</div>'}).join('')+'<div class="q">'+(window.JKHQR&&storeUrl()?JKHQR.svg(storeUrl(),{px:240,margin:1}):'')+'</div><div class="s">امسح الكود لتسجيل تبرعك ورفع إيصال التحويل</div>'+(payInfo().note?'<div class="n">'+E(payInfo().note)+'</div>':'')+'</div></body></html>'}
window.renderP69Pay=function(){
  var b=host('p69Pay');if(!b)return;var p=payInfo();
  var f=function(k,l,ph){return '<div class="field"><label>'+l+'</label><input data-p="'+k+'" value="'+E(p[k]||'')+'" placeholder="'+(ph||'')+'"></div>'};
  b.innerHTML='<div class="card"><h2>💳 بيانات التبرع والملصق</h2><div class="muted">سجّل طرق التبرع، وهنطلّع ملصق مطبوع فيه QR لمتجر التبرعات + رسالة جاهزة تنسخها وتبعتها واتساب. <b>ملاحظة:</b> دي بيانات تظهر في الملصق والرسالة فقط؛ متجر التبرعات الأونلاين نفسه له أرقامه الخاصة، وتعديلها يتم في ملفه.</div>'
   +'<div class="formgrid">'+f('wallet','رقم المحفظة الإلكترونية')+f('instapay','عنوان / رقم إنستاباي')+f('bank','الحساب البنكي (اسم البنك + الرقم)')+f('other','طريقة أخرى (اختياري)')+f('url','رابط متجر التبرعات','سيُحسب تلقائيًا لو تُرك فارغًا')+f('note','ملاحظة تظهر أسفل الملصق')+'</div>'
   +'<div class="field full"><label>رابط المتجر المستخدم الآن</label><input id="p69U" readonly value="'+E(storeUrl())+'"></div>'
   +'<div class="toolbar"><button class="secondary" id="p69Sv">حفظ</button><button class="primary" id="p69Pt">🖨 طباعة الملصق</button><button class="secondary" id="p69Cp">📋 نسخ رسالة واتساب</button></div><textarea id="p69T" rows="6" style="width:100%" readonly></textarea></div>';
  var read=function(){b.querySelectorAll('[data-p]').forEach(function(i){p[i.dataset.p]=i.value.trim()});$('p69U').value=storeUrl();$('p69T').value=payText()};
  b.querySelectorAll('[data-p]').forEach(function(i){i.oninput=read});read();
  $('p69Sv').onclick=function(){read();persist();tst('تم الحفظ')};
  $('p69Pt').onclick=function(){read();persist();if(!payLines().length&&!confirm('لم تُسجَّل أي طريقة دفع، الملصق هيكون فيه QR فقط. متابعة؟'))return;printHtml(posterHtml(),'ملصق التبرع')};
  $('p69Cp').onclick=function(){read();var t=$('p69T').value;if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(t).then(function(){tst('تم النسخ')}).catch(function(){$('p69T').select()})}else{$('p69T').select()}};
};

/* ============ استيراد / تصدير ============ */
function parseCSV(text){
  text=String(text||'').replace(/^﻿/,'');var first=text.split(/\r?\n/)[0]||'';var d=[',',';','\t'].map(function(c){return [c,first.split(c).length]}).sort(function(a,b){return b[1]-a[1]})[0][0];
  var rows=[],row=[],f='',q=false;
  for(var i=0;i<text.length;i++){var ch=text[i];
    if(q){if(ch==='"'){if(text[i+1]==='"'){f+='"';i++}else q=false}else f+=ch}
    else if(ch==='"')q=true;else if(ch===d){row.push(f);f=''}else if(ch==='\n'||ch==='\r'){if(ch==='\r'&&text[i+1]==='\n')i++;row.push(f);f='';if(row.some(function(x){return String(x).trim()!==''}))rows.push(row);row=[]}else f+=ch}
  row.push(f);if(row.some(function(x){return String(x).trim()!==''}))rows.push(row);return rows}
function normDate(v){if(v==null||v==='')return '';if(typeof v==='number'&&v>20000&&v<80000){var d=new Date(Math.round((v-25569)*86400000));return d.toISOString().slice(0,10)}
  v=String(v).trim().replace(/[٠-٩]/g,function(c){return '٠١٢٣٤٥٦٧٨٩'.indexOf(c)});var m=v.match(/^(\d{4})[-\/.](\d{1,2})[-\/.](\d{1,2})/);if(m)return m[1]+'-'+('0'+m[2]).slice(-2)+'-'+('0'+m[3]).slice(-2);
  m=v.match(/^(\d{1,2})[-\/.](\d{1,2})[-\/.](\d{4})$/);if(m)return m[3]+'-'+('0'+m[2]).slice(-2)+'-'+('0'+m[1]).slice(-2);return null}
function normNum(v){if(v==null||v==='')return 0;var s=String(v).replace(/[٠-٩]/g,function(c){return '٠١٢٣٤٥٦٧٨٩'.indexOf(c)}).replace(/[,٬\s]/g,'').replace('٫','.');var n=Number(s);return isNaN(n)?null:n}
var DS={
 donations:{t:'التبرعات',cols:[['donor','المتبرع',1],['kind','النوع (نقدي/عيني)'],['amount','المبلغ','n'],['date','التاريخ',1,'d'],['description','البيان'],['receipt','رقم الإيصال'],['method','طريقة الدفع'],['project','الحملة / المشروع'],['donorPhone','الهاتف']],
  get:function(){return G('donations')},
  key:function(r){return [nz(r.donor),r.date,+r.amount||0,nz(r.receipt)].join('|')},
  add:function(r){var mx=0;G('donations').forEach(function(d){var m=String(d.no||'').match(/(\d+)$/);if(m&&+m[1]>mx)mx=+m[1]});var kind=/عين/.test(r.kind||'')?'عيني':'نقدي';
    var dn=(X().donors||[]).find(function(x){return nz(x.name)===nz(r.donor)});
    G('donations').unshift({id:uid(),no:'D'+String(Math.max(mx,G('donations').length)+1).padStart(6,'0'),donor:r.donor,donorId:dn?dn.id:'',donorPhone:r.donorPhone||(dn&&dn.phone)||'',kind:kind,amount:+r.amount||0,description:r.description||'',date:r.date,receipt:r.receipt||'',method:r.method||'',project:r.project||'',by:who(),importedAt:today()})}},
 donors:{t:'المتبرعون',cols:[['name','الاسم',1],['type','النوع (فرد/شركة/جهة)'],['phone','الهاتف'],['address','العنوان'],['notes','ملاحظات']],
  get:function(){return X().donors=X().donors||[]},key:function(r){return nz(r.name)},add:function(r){X().donors.unshift({id:uid(),by:who(),name:r.name,type:r.type||'فرد',phone:r.phone||'',address:r.address||'',notes:r.notes||''})}},
 volunteers:{t:'المتطوعون',cols:[['name','الاسم',1],['phone','الهاتف'],['skill','المهارات / الأنشطة'],['date','تاريخ الانضمام',0,'d'],['availability','التفرغ']],
  get:function(){return G('volunteers')},key:function(r){return nz(r.name)+'|'+String(r.phone||'').replace(/\D/g,'')},
  add:function(r){G('volunteers').unshift({id:uid(),no:'V'+String(G('volunteers').length+1).padStart(5,'0'),name:r.name,phone:r.phone||'',skill:r.skill||'',date:r.date||today(),availability:r.availability||''})}},
 memberships:{t:'العضويات',cols:[['name','الاسم',1],['phone','الهاتف'],['nid','الرقم القومي'],['type','نوع العضوية'],['date','تاريخ الاشتراك',0,'d'],['fee','قيمة الاشتراك','n']],
  get:function(){return G('memberships')},key:function(r){return nz(r.name)+'|'+String(r.phone||'').replace(/\D/g,'')},
  add:function(r){G('memberships').unshift({id:uid(),no:'M'+String(G('memberships').length+1).padStart(5,'0'),name:r.name,phone:r.phone||'',nid:r.nid||'',type:r.type||'عادية',date:r.date||today(),fee:+r.fee||0,status:'نشط'})}},
 expenses:{t:'المصروفات',cols:[['date','التاريخ',1,'d'],['cat','البند (تشغيل/إيجار/نقل/حملات/مكافآت/مرتبات/أخرى)',1],['amount','المبلغ',1,'n'],['project','المشروع / الحملة'],['pay','طريقة الصرف (خزنة/بنك)'],['notes','ملاحظات']],
  get:function(){return X().expenses=X().expenses||[]},key:function(r){return [r.date,nz(r.cat),+r.amount||0,nz(r.notes)].join('|')},add:function(r){X().expenses.unshift({id:uid(),date:r.date,cat:r.cat,amount:+r.amount||0,project:r.project||'',pay:r.pay||'خزنة',notes:r.notes||''})}}
};
var EXP={cases:{t:'الحالات',cols:[['no','رقم الحالة'],['name','الاسم'],['husband','الزوج'],['wife','الزوجة'],['nid','الرقم القومي'],['phone','الهاتف'],['area','المنطقة'],['address','العنوان'],['members','عدد الأفراد'],['social','الحالة الاجتماعية'],['priority','الأولوية'],['status','الحالة'],['fileStatus','حالة الملف'],['needs','الاحتياجات','a'],['created','تاريخ التسجيل']],get:function(){return G('cases')}},
  distributions:{t:'كشوف التوزيع',cols:[['date','التاريخ'],['name','المستلم'],['caseNo','رقم الحالة'],['type','النوع'],['qty','الكمية'],['receipt','الإيصال']],get:function(){return G('distributions')}}};
Object.keys(DS).forEach(function(k){EXP[k]={t:DS[k].t,cols:DS[k].cols.map(function(c){return [c[0],c[1]]}),get:DS[k].get}});
function exportRows(k){var d=EXP[k];return d.get().map(function(r){var o={};d.cols.forEach(function(c){var v=r[c[0]];if(c[2]==='a')v=(v||[]).join('، ');o[c[1]]=v==null?'':v});return o})}
function download(blob,name){var a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();setTimeout(function(){a.remove();URL.revokeObjectURL(a.href)},1500)}
function toCSV(rows,headers){return '﻿'+[headers].concat(rows.map(function(r){return headers.map(function(h){return r[h]})})).map(function(row){return row.map(function(v){return '"'+String(v==null?'':v).replace(/"/g,'""')+'"'}).join(',')}).join('\r\n')}
function exportData(k,fmt){var d=EXP[k],rows=exportRows(k),h=d.cols.map(function(c){return c[1]}),nm=d.t+'_'+today();
  if(fmt==='xlsx'){if(!window.XLSX)return 'noxlsx';var ws=XLSX.utils.json_to_sheet(rows,{header:h});var wb=XLSX.utils.book_new();try{wb.Workbook={Views:[{RTL:true}]}}catch(e){}XLSX.utils.book_append_sheet(wb,ws,d.t.slice(0,30));XLSX.writeFile(wb,nm+'.xlsx');return 'ok'}
  download(new Blob([toCSV(rows,h)],{type:'text/csv;charset=utf-8'}),nm+'.csv');return 'ok'}
function templateCSV(k){var d=DS[k];var h=d.cols.map(function(c){return c[1]+(c[2]===1?' *':'')});var ex={donations:['أحمد محمود','نقدي','500','2026-11-01','زكاة','R-100','تحويل','','01012345678'],donors:['أحمد محمود','فرد','01012345678','بني سويف',''],volunteers:['كريم علي','01255556666','توزيع','2026-11-01','أيام الجمعة'],memberships:['منى السيد','01011112222','','عادية','2026-11-01','100'],expenses:['2026-11-01','تشغيل','300','','خزنة','فاتورة كهرباء']}[k];return '﻿'+[h,ex].map(function(r){return r.map(function(v){return '"'+v+'"'}).join(',')}).join('\r\n')}
function mapRows(k,rows2d){
  var d=DS[k];if(rows2d.length<2)return {error:'الملف فارغ أو ليس فيه صفوف بيانات.'};
  var head=rows2d[0].map(function(h){return nz(String(h).replace(/[*]/g,'').replace(/\(.*?\)/g,''))});var idx={};
  d.cols.forEach(function(c){var lab=nz(String(c[1]).replace(/\(.*?\)/g,''));var i=head.findIndex(function(h){return h===lab||h===nz(c[0])||(lab&&h.indexOf(lab)===0)});if(i>-1)idx[c[0]]=i});
  var miss=d.cols.filter(function(c){return c[2]===1&&idx[c[0]]==null}).map(function(c){return c[1]});if(miss.length)return {error:'أعمدة مطلوبة غير موجودة: '+miss.join('، ')+'. استخدم القالب.'};
  var seen={};d.get().forEach(function(r){seen[d.key(r)]=1});var good=[],bad=[],dup=0;
  rows2d.slice(1).forEach(function(rw,i){var rec={},errs=[];
    d.cols.forEach(function(c){var v=idx[c[0]]!=null?rw[idx[c[0]]]:'';v=(typeof v==='string')?v.trim():v;
      if(c[3]==='d'){var dd=normDate(v);if(dd===null)errs.push(c[1]+' بصيغة غير مفهومة ('+v+')');else v=dd}
      if(c[2]==='n'||c[3]==='n'){var nn=normNum(v);if(nn===null)errs.push(c[1]+' ليس رقمًا ('+v+')');else v=nn}
      if(c[2]===1&&(v===''||v==null))errs.push(c[1]+' فارغ');rec[c[0]]=v});
    if(errs.length){bad.push({line:i+2,errs:errs});return}
    var key=d.key(rec);if(seen[key]){dup++;return}seen[key]=1;good.push(rec)});
  return {good:good,bad:bad,dup:dup,total:rows2d.length-1}}
async function readFile(file){var n=file.name.toLowerCase();
  if(/\.(xlsx|xls)$/.test(n)){if(!window.XLSX)throw new Error('مكتبة Excel غير محمّلة (تحتاج إنترنت). احفظ الملف كـ CSV من Excel (حفظ باسم ← CSV UTF-8) واستورده.');
    var wb=XLSX.read(await file.arrayBuffer(),{type:'array'}),ws=wb.Sheets[wb.SheetNames[0]];return XLSX.utils.sheet_to_json(ws,{header:1,defval:'',raw:true})}
  return parseCSV(await file.text())}
var IM={k:'donations',res:null};
window.renderX69Data=function(){
  var b=host('x69Data');if(!b)return;
  b.innerHTML='<div class="card"><h2>📤 تصدير Excel / CSV</h2><div class="muted">نزّل أي قائمة كاملة. ملف Excel (.xlsx) بيشتغل لما مكتبة Excel تكون محمّلة (محتاج إنترنت)، وملف CSV بيشتغل دايمًا ويفتح في Excel.</div><div class="toolbar">'
   +'<select id="x69E">'+Object.keys(EXP).map(function(k){return '<option value="'+k+'">'+EXP[k].t+' ('+EXP[k].get().length+')</option>'}).join('')+'</select><button class="primary" id="x69X">⬇ Excel</button><button class="secondary" id="x69C">⬇ CSV</button></div></div>'
   +'<div class="card"><h2>📥 استيراد من Excel / CSV</h2><div class="muted">1) نزّل القالب. 2) املأه (أو الصق بياناتك القديمة بنفس الأعمدة). 3) ارفعه، راجع المعاينة والأخطاء، وبعدها أكّد. <b>الاستيراد بيضيف فقط</b> ولا يمسح أو يعدّل شيء موجود، والمكرر بيتخطّى تلقائيًا. (استيراد الحالات له قالبه الخاص في صفحة الحالات.)</div><div class="toolbar">'
   +'<select id="x69I">'+Object.keys(DS).map(function(k){return '<option value="'+k+'"'+(IM.k===k?' selected':'')+'>'+DS[k].t+'</option>'}).join('')+'</select><button class="secondary" id="x69T">⬇ القالب</button><label class="primary" style="padding:9px 13px;border-radius:10px;cursor:pointer">📂 اختيار ملف<input type="file" id="x69F" accept=".xlsx,.xls,.csv,text/csv" style="display:none"></label></div><div id="x69R"></div></div>';
  $('x69X').onclick=function(){var r=exportData($('x69E').value,'xlsx');if(r==='noxlsx')alert('مكتبة Excel غير محمّلة الآن (محتاج إنترنت). هنزّل لك CSV بدلًا منها.'),exportData($('x69E').value,'csv')};
  $('x69C').onclick=function(){exportData($('x69E').value,'csv')};
  $('x69I').onchange=function(){IM.k=this.value;IM.res=null;window.renderX69Data()};
  $('x69T').onclick=function(){download(new Blob([templateCSV(IM.k)],{type:'text/csv;charset=utf-8'}),'قالب_'+DS[IM.k].t+'.csv')};
  $('x69F').onchange=async function(){var f=this.files[0];if(!f)return;var R=$('x69R');
    try{var rows=await readFile(f);var res=mapRows(IM.k,rows);if(res.error){R.innerHTML='<div class="badge r" style="display:block;padding:10px">'+E(res.error)+'</div>';return}
      IM.res=res;var cols=DS[IM.k].cols;
      R.innerHTML='<div style="margin:10px 0"><span class="badge">إجمالي الصفوف: '+res.total+'</span> <span class="badge" style="background:#e8f5ee">صالحة للاستيراد: '+res.good.length+'</span> <span class="badge o">مكررة (ستُتخطّى): '+res.dup+'</span> <span class="badge r">بها أخطاء: '+res.bad.length+'</span></div>'
       +(res.bad.length?'<details open><summary>الأخطاء (لن تُستورد هذه الصفوف)</summary><div style="max-height:160px;overflow:auto;font-size:13px">'+res.bad.slice(0,50).map(function(x){return '<div>سطر '+x.line+': '+E(x.errs.join('، '))+'</div>'}).join('')+(res.bad.length>50?'<div>…وغيرها</div>':'')+'</div></details>':'')
       +(res.good.length?'<div style="overflow:auto;max-height:240px"><table><thead><tr>'+cols.map(function(c){return '<th>'+E(c[1].replace(/\(.*?\)/g,''))+'</th>'}).join('')+'</tr></thead><tbody>'+res.good.slice(0,10).map(function(r){return '<tr>'+cols.map(function(c){return '<td>'+E(r[c[0]])+'</td>'}).join('')+'</tr>'}).join('')+'</tbody></table></div><small class="muted">معاينة أول 10 صفوف</small><br><button class="primary" id="x69Go" style="margin-top:8px">✔ استيراد '+res.good.length+' سجل</button>':'<div class="empty">لا توجد صفوف صالحة.</div>');
      if($('x69Go'))$('x69Go').onclick=function(){commit()}}
    catch(e){R.innerHTML='<div class="badge r" style="display:block;padding:10px">'+E(e.message||e)+'</div>'}};
};
function commit(){var res=IM.res;if(!res||!res.good.length)return;var d=DS[IM.k];
  if(!confirm('سيتم إضافة '+res.good.length+' سجل إلى «'+d.t+'». لن يُحذف أو يتغيّر أي سجل موجود. متابعة؟'))return;
  res.good.forEach(function(r){d.add(r)});persist();
  try{if(window.renderAll)renderAll()}catch(e){}tst('تم استيراد '+res.good.length+' سجل');IM.res=null;var n=res.good.length;window.renderX69Data();$('x69R').innerHTML='<div class="badge" style="display:block;padding:10px;background:#e8f5ee">✔ تم استيراد '+n+' سجل بنجاح.</div>'}

/* ============ أزرار عائمة ============ */
function floatBtn(){
  var mk=function(){if($('s69Btn')||!$('app')||!$('app').classList.contains('show'))return;var b=document.createElement('button');b.id='s69Btn';b.type='button';b.title='مسح باركود';b.textContent='📷';b.style.cssText='position:fixed;bottom:14px;left:126px;z-index:9000;width:48px;height:48px;border-radius:50%;border:0;background:#176bb4;color:#fff;font-size:20px;box-shadow:0 2px 8px #0004;cursor:pointer';b.onclick=openScan;document.body.appendChild(b)};
  new MutationObserver(mk).observe(document.body,{attributes:true,subtree:true,attributeFilter:['class'],childList:true});mk()}
window.JKHTools69={cardsHtml:cardsHtml,lookup:lookup,confirmVoucher:confirmVoucher,parseCSV:parseCSV,mapRows:mapRows,commit:commit,IM:IM,DS:DS,exportRows:exportRows,templateCSV:templateCSV,payText:payText,posterHtml:posterHtml,openScan:openScan,startCam:startCam,normDate:normDate};
function init(){['k69Cards','p69Pay','x69Data'].forEach(host);floatBtn()}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',function(){setTimeout(init,0)});else setTimeout(init,0);
})();
