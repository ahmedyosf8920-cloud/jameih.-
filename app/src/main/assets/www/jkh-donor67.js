/* v67 — (5) إيصال تبرع مطبوع بالحروف  (6) شهادة شكر للمتبرع  (7) كشف حساب المتبرع  (8) حملات التبرع بالهدف والتقدم */
(function(){
'use strict';
var $=function(i){return document.getElementById(i)};
var E=function(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})};
var X=function(){window.EXTRA=window.EXTRA||{};return window.EXTRA};
var uid=function(){return (crypto.randomUUID&&crypto.randomUUID())||String(Date.now())+Math.random()};
var today=function(){return new Date().toLocaleDateString('en-CA')};
var N=function(v){return (+v||0).toLocaleString('ar-EG')};
var nz=function(s){return String(s||'').replace(/[ً-ْـ]/g,'').replace(/[أإآ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه').replace(/\s+/g,' ').trim().toLowerCase()};
function tst(m){try{if(typeof window.tst==='function')return window.tst(m)}catch(e){}try{if(typeof toast==='function')return toast(m)}catch(e){}}
function persist(){try{if(typeof save==='function')save()}catch(e){}}
function dons(){return typeof donations!=='undefined'?donations:[]}
function words(n){try{if(window.JKHFin51&&JKHFin51.tafqeet)return JKHFin51.tafqeet(+n||0)||''}catch(e){}return ''}
function printHtml(html,title){
  if(window.JKHNative&&typeof JKHNative.printHtml==='function'){try{JKHNative.printHtml(html,title);return}catch(e){}}
  var f=document.createElement('iframe');f.style.cssText='position:fixed;left:-9999px;width:0;height:0;border:0';document.body.appendChild(f);
  f.contentDocument.open();f.contentDocument.write(html);f.contentDocument.close();
  setTimeout(function(){try{f.contentWindow.focus();f.contentWindow.print()}catch(e){var w=window.open('');w.document.write(html);w.document.close()}setTimeout(function(){f.remove()},4000)},600)}
var LOGO=function(){return window.JKH_LOGO||'logo.jpg'};
var ORG='جمعية الخير للجميع';
function doc(title,css,body){return '<!doctype html><html dir="rtl" lang="ar"><meta charset="utf-8"><title>'+E(title)+'</title><style>*{box-sizing:border-box}body{font-family:Tahoma,Arial,sans-serif;margin:0;color:#111}'+css+'</style><body>'+body+'</body></html>'}

/* ---------- مطابقة التبرعات بالمتبرع ---------- */
function donorsList(){return X().donors=X().donors||[]}
function belongs(d,dn){if(dn.id&&d.donorId===dn.id)return true;if(d.donorId&&dn.id&&d.donorId!==dn.id)return false;return nz(d.donor)===nz(dn.name)}
function allDonorNames(){var m={};donorsList().forEach(function(x){m[nz(x.name)]={id:x.id,name:x.name,phone:x.phone||''}});
  dons().forEach(function(d){var k=nz(d.donor);if(k&&!m[k])m[k]={id:d.donorId||'',name:d.donor,phone:d.donorPhone||''}});return Object.keys(m).map(function(k){return m[k]}).sort(function(a,b){return a.name.localeCompare(b.name,'ar')})}
function sumCash(a){return a.reduce(function(s,d){return s+(+d.amount||0)},0)}

/* ---------- 5) الإيصال ---------- */
function receipt(id){
  var d=dons().find(function(x){return x.id===id});if(!d)return;
  var w=(+d.amount>0)?words(d.amount):'';
  var css='@page{size:A5 landscape;margin:8mm}.b{border:2px solid #16864b;border-radius:12px;padding:14px 18px;min-height:128mm;position:relative}.h{display:flex;align-items:center;gap:12px;border-bottom:2px solid #16864b;padding-bottom:8px}.h img{width:64px;height:64px;object-fit:contain}.h h1{margin:0;font-size:20px;color:#16864b}.h h2{margin:2px 0 0;font-size:15px}.no{margin-right:auto;text-align:left;font-size:13px}.r{display:flex;gap:6px;margin:9px 0;font-size:15px;align-items:baseline}.r b{border-bottom:1px dotted #777;flex:1;padding:0 6px}.amt{font-size:22px;color:#16864b}.sg{display:flex;justify-content:space-between;margin-top:22px;font-size:13px}.sg div{width:40%;text-align:center;border-top:1px solid #444;padding-top:4px}.f{position:absolute;bottom:6px;left:0;right:0;text-align:center;font-size:11px;color:#666}';
  var body='<div class="b"><div class="h"><img src="'+E(LOGO())+'"><div><h1>'+ORG+'</h1><h2>إيصال استلام تبرع</h2></div><div class="no">رقم الإيصال: <b>'+E(d.receipt||d.no)+'</b>'+(d.officialNo?'<br>رسمي: <b>'+E(d.officialNo)+'</b>':'')+'<br>التاريخ: '+E(d.date)+'</div></div>'
   +'<div class="r">استلمنا من السيد/ة:<b>'+E(d.donor)+'</b></div>'
   +'<div class="r">نوع التبرع:<b>'+E(d.kind||'')+(d.method?' — '+E(d.method):'')+'</b>'+(d.project?'مخصص لـ:<b>'+E(d.project)+'</b>':'')+'</div>'
   +(+d.amount>0?'<div class="r">مبلغ وقدره:<b class="amt">'+N(d.amount)+' جنيهًا مصريًا</b></div>'+(w?'<div class="r">فقط:<b>'+E(w)+'</b></div>':''):'')
   +'<div class="r">البيان:<b>'+E(d.description||'—')+'</b></div>'
   +'<div class="sg"><div>أمين الصندوق / المستلم'+(d.by?'<br>'+E(d.by):'')+'</div><div>الختم</div></div><div class="f">جزاكم الله خيرًا — هذا الإيصال صالح بتوقيع وختم الجمعية</div></div>';
  printHtml(doc('إيصال '+(d.receipt||d.no),css,body),'إيصال '+(d.receipt||d.no));
}

/* ---------- 6) شهادة الشكر ---------- */
function certificate(name,opt){
  opt=opt||{};var css='@page{size:A4 landscape;margin:0}body{width:297mm;height:210mm}.c{width:297mm;height:210mm;padding:12mm;position:relative}.in{height:100%;border:6px double #16864b;border-radius:10px;text-align:center;padding:12mm 20mm;display:flex;flex-direction:column;align-items:center;justify-content:center}.in img{width:78px;height:78px;object-fit:contain}h1{margin:6px 0;color:#16864b;font-size:20px}h2{font-size:42px;margin:6px 0;color:#b8860b}.n{font-size:34px;font-weight:700;margin:10px 0;border-bottom:2px solid #16864b;padding:0 30px}p{font-size:19px;line-height:1.9;margin:6px 0;max-width:210mm}.sg{display:flex;justify-content:space-around;width:100%;margin-top:26px;font-size:15px}.sg div{width:30%;border-top:1px solid #444;padding-top:4px}';
  var what=opt.text||('تقديرًا لتبرعه الكريم'+(opt.amount>0?' بمبلغ '+N(opt.amount)+' جنيهًا مصريًا':'')+(opt.project?' لصالح «'+opt.project+'»':'')+(opt.period?' خلال '+opt.period:'')+'، سائلين الله أن يجعله في ميزان حسناته وأن يبارك له في ماله وأهله.');
  var body='<div class="c"><div class="in"><img src="'+E(LOGO())+'"><h1>'+ORG+'</h1><h2>شهادة شكر وتقدير</h2><p>تتقدم '+ORG+' بخالص الشكر والعرفان إلى</p><div class="n">'+E(name)+'</div><p>'+E(what)+'</p><p>«مَن لا يشكر الناس لا يشكر الله»</p><div class="sg"><div>رئيس مجلس الإدارة</div><div>التاريخ: '+E(opt.date||today())+'</div><div>الختم</div></div></div></div>';
  printHtml(doc('شهادة شكر '+name,css,body),'شهادة شكر '+name);
}

/* ---------- 7) كشف حساب المتبرع ---------- */
var S={name:'',from:'',to:'',tab:'st',editC:null};
function stmtRows(){var dn=allDonorNames().find(function(x){return nz(x.name)===nz(S.name)});if(!dn)return {dn:null,rows:[]};
  var rows=dons().filter(function(d){return belongs(d,dn)&&(!S.from||d.date>=S.from)&&(!S.to||d.date<=S.to)}).sort(function(a,b){return String(a.date).localeCompare(String(b.date))});return {dn:dn,rows:rows}}
function statement(){
  var r=stmtRows();if(!r.dn)return alert('اختر متبرعًا أولًا');
  var cash=sumCash(r.rows),inKind=r.rows.filter(function(d){return !(+d.amount>0)}).length;
  var css='@page{size:A4;margin:12mm}.h{display:flex;gap:12px;align-items:center;border-bottom:2px solid #16864b;padding-bottom:8px}.h img{width:60px}.h h1{margin:0;color:#16864b;font-size:20px}table{width:100%;border-collapse:collapse;margin-top:12px;font-size:13px}th,td{border:1px solid #999;padding:5px 7px;text-align:right}th{background:#e8f5ee}.t{margin-top:12px;font-size:15px}.sg{margin-top:34px;display:flex;justify-content:space-between}.sg div{width:35%;border-top:1px solid #444;text-align:center;padding-top:4px}';
  var body='<div class="h"><img src="'+E(LOGO())+'"><div><h1>'+ORG+'</h1><div>كشف حساب متبرع</div></div><div style="margin-right:auto;font-size:13px">تاريخ الإصدار: '+today()+'</div></div>'
   +'<p class="t">المتبرع: <b>'+E(r.dn.name)+'</b>'+(r.dn.phone?' — '+E(r.dn.phone):'')+'<br>الفترة: '+E(S.from||'من البداية')+' إلى '+E(S.to||'اليوم')+'</p>'
   +'<table><thead><tr><th>م</th><th>التاريخ</th><th>رقم الإيصال</th><th>النوع</th><th>البيان / المشروع</th><th>القيمة (ج.م)</th></tr></thead><tbody>'
   +(r.rows.map(function(d,i){return '<tr><td>'+(i+1)+'</td><td>'+E(d.date)+'</td><td>'+E(d.receipt||d.no)+'</td><td>'+E(d.kind||'')+(d.method?' — '+E(d.method):'')+'</td><td>'+E(d.description||'')+(d.project?' ['+E(d.project)+']':'')+'</td><td>'+(+d.amount>0?N(d.amount):'عيني')+'</td></tr>'}).join('')||'<tr><td colspan="6">لا توجد تبرعات في هذه الفترة</td></tr>')
   +'</tbody></table><p class="t">إجمالي النقدي: <b>'+N(cash)+' ج.م</b>'+(cash>0&&words(cash)?' ('+E(words(cash))+')':'')+' — عدد التبرعات: <b>'+r.rows.length+'</b>'+(inKind?' — منها عيني: '+inKind:'')+'</p><div class="sg"><div>المحاسب</div><div>الختم</div></div>';
  printHtml(doc('كشف حساب '+r.dn.name,css,body),'كشف حساب '+r.dn.name);
}
function waText(){var r=stmtRows();if(!r.dn)return '';return 'السلام عليكم '+r.dn.name+'\nجزاكم الله خيرًا على دعمكم لـ'+ORG+'.\nإجمالي تبرعاتكم'+(S.from||S.to?' ('+(S.from||'')+' → '+(S.to||'')+')':'')+': '+N(sumCash(r.rows))+' ج.م في '+r.rows.length+' تبرع.\nتقبل الله منكم.'}
function phoneIntl(p){p=String(p||'').replace(/\D/g,'');if(!p)return '';if(p.indexOf('00')===0)p=p.slice(2);else if(p[0]==='0')p='20'+p.slice(1);return p}

/* ---------- 8) الحملات ---------- */
function camps(){return X().donCampaigns=X().donCampaigns||[]}
function raised(c){var k=nz(c.name);var a=dons().filter(function(d){return nz(d.project)===k&&(!c.start||d.date>=c.start)&&(!c.end||d.date<=c.end)});var ds={};a.forEach(function(d){ds[nz(d.donor)]=1});return {cash:sumCash(a),n:a.length,donors:Object.keys(ds).length,rows:a}}
function cState(c,r){var t=today();if(c.closed)return 'مغلقة';if(c.end&&c.end<t)return 'منتهية';if(c.start&&c.start>t)return 'لم تبدأ';return 'جارية'}

/* ---------- الصفحة ---------- */
function boot(){var m=document.querySelector('#app main');if(m&&!$('d67Hub'))m.insertAdjacentHTML('beforeend','<section id="d67Hub" class="page"></section>')}
function page(){
  boot();var b=$('d67Hub');if(!b)return;
  var tabs=[['st','📊 كشف حساب متبرع'],['cp','🎯 حملات التبرع']];
  var h='<div class="card"><div class="tabs">'+tabs.map(function(t){return '<button type="button" class="'+(S.tab===t[0]?'active':'')+'" data-t="'+t[0]+'">'+t[1]+'</button>'}).join('')+'</div><div id="d67B"></div></div>';
  b.innerHTML=h;b.querySelectorAll('[data-t]').forEach(function(x){x.onclick=function(){S.tab=x.dataset.t;page()}});
  if(S.tab==='st')tabStmt();else tabCamp();
}
function tabStmt(){
  var box=$('d67B'),names=allDonorNames();
  box.innerHTML='<div class="muted" style="margin:8px 0">اختر متبرعًا وفترة، واطبع كشف حسابه أو شهادة شكر أو ابعته على واتساب.</div><div class="formgrid"><div class="field"><label>المتبرع</label><input id="d67N" list="d67L" value="'+E(S.name)+'" placeholder="ابدأ بكتابة الاسم"><datalist id="d67L">'+names.map(function(x){return '<option value="'+E(x.name)+'">'}).join('')+'</datalist></div><div class="field"><label>من تاريخ</label><input type="date" id="d67F" value="'+E(S.from)+'"></div><div class="field"><label>إلى تاريخ</label><input type="date" id="d67T" value="'+E(S.to)+'"></div></div><div id="d67R"></div>';
  function draw(){
    S.name=$('d67N').value;S.from=$('d67F').value;S.to=$('d67T').value;var r=stmtRows(),R=$('d67R');
    if(!r.dn){R.innerHTML='<div class="empty">'+(S.name?'لا يوجد متبرع بهذا الاسم.':'اختر متبرعًا.')+'</div>';return}
    var cash=sumCash(r.rows),ph=phoneIntl(r.dn.phone);
    R.innerHTML='<div style="margin:8px 0"><span class="badge">إجمالي نقدي: '+N(cash)+' ج.م</span> <span class="badge">عدد التبرعات: '+r.rows.length+'</span></div>'
     +'<div style="overflow:auto"><table><thead><tr><th>التاريخ</th><th>الإيصال</th><th>النوع</th><th>البيان</th><th>القيمة</th><th></th></tr></thead><tbody>'+r.rows.map(function(d){return '<tr><td>'+E(d.date)+'</td><td>'+E(d.receipt||d.no)+'</td><td>'+E(d.kind||'')+'</td><td>'+E(d.description||'')+(d.project?' <small>['+E(d.project)+']</small>':'')+'</td><td>'+(+d.amount>0?N(d.amount):'عيني')+'</td><td><button class="secondary" data-rc="'+d.id+'">🧾 إيصال</button></td></tr>'}).join('')+'</tbody></table></div>'
     +'<div style="margin-top:10px;display:flex;gap:8px;flex-wrap:wrap"><button class="primary" id="d67P">🖨 طباعة الكشف</button><button class="secondary" id="d67C">🎖 شهادة شكر</button>'+(ph?'<a class="secondary" style="padding:8px 12px;border-radius:8px;text-decoration:none" target="_blank" id="d67W" href="https://wa.me/'+ph+'?text='+encodeURIComponent(waText())+'">📲 واتساب</a>':'<small class="muted">لا يوجد رقم هاتف مسجل لإرسال واتساب</small>')+'</div>';
    $('d67P').onclick=statement;
    $('d67C').onclick=function(){var per=(S.from||S.to)?('الفترة '+(S.from||'')+' إلى '+(S.to||'')):'';certificate(r.dn.name,{amount:cash,period:per})};
    R.querySelectorAll('[data-rc]').forEach(function(x){x.onclick=function(){receipt(x.dataset.rc)}});
  }
  ['d67N','d67F','d67T'].forEach(function(i){$(i).oninput=$(i).onchange=draw});draw();
}
function tabCamp(){
  var box=$('d67B'),ed=camps().find(function(c){return c.id===S.editC})||{};
  var rows=camps().map(function(c){var r=raised(c);return {c:c,r:r,st:cState(c,r)}});
  box.innerHTML='<div class="muted" style="margin:8px 0">الحملة بتتربط بالتبرعات من خلال خانة «مخصص لمشروع أو حملة» عند تسجيل التبرع — لازم الاسم يطابق اسم الحملة.</div>'
   +'<form id="d67CF" class="formgrid"><div class="field"><label>اسم الحملة *</label><input name="name" required value="'+E(ed.name||'')+'"></div><div class="field"><label>الهدف (ج.م) *</label><input name="goal" type="number" min="1" required value="'+E(ed.goal||'')+'"></div><div class="field"><label>من</label><input name="start" type="date" value="'+E(ed.start||'')+'"></div><div class="field"><label>إلى</label><input name="end" type="date" value="'+E(ed.end||'')+'"></div><div class="field full"><label>وصف</label><input name="note" value="'+E(ed.note||'')+'"></div><div class="field full"><button class="primary" type="submit">'+(ed.id?'حفظ التعديل':'＋ حملة جديدة')+'</button> '+(ed.id?'<button class="secondary" type="button" id="d67X">إلغاء</button>':'')+'</div></form>'
   +(rows.length?'<div style="overflow:auto"><table><thead><tr><th>الحملة</th><th>الهدف</th><th>المحصّل</th><th>التقدم</th><th>المتبرعون</th><th>الحالة</th><th></th></tr></thead><tbody>'+rows.map(function(x){var p=x.c.goal?Math.min(100,Math.round(x.r.cash/x.c.goal*100)):0;return '<tr><td><b>'+E(x.c.name)+'</b><br><small>'+E((x.c.start||'')+(x.c.end?' → '+x.c.end:''))+'</small></td><td>'+N(x.c.goal)+'</td><td><b>'+N(x.r.cash)+'</b></td><td style="min-width:130px"><div style="background:#e5e7eb;border-radius:8px;height:14px;overflow:hidden"><div style="width:'+p+'%;height:100%;background:'+(p>=100?'#16864b':'#f2a516')+'"></div></div><small>'+p+'%'+(x.c.goal>x.r.cash?' — متبقي '+N(x.c.goal-x.r.cash):' — تم تحقيق الهدف ✔')+'</small></td><td>'+x.r.donors+' ('+x.r.n+' تبرع)</td><td><span class="badge">'+x.st+'</span></td><td><button class="secondary" data-ce="'+x.c.id+'">تعديل</button> <button class="secondary" data-cc="'+x.c.id+'">'+(x.c.closed?'فتح':'إغلاق')+'</button> <button class="secondary" data-cp="'+x.c.id+'">🖨 تقرير</button> <button class="danger" data-cd="'+x.c.id+'">حذف</button></td></tr>'}).join('')+'</tbody></table></div>':'<div class="empty">لا توجد حملات بعد.</div>');
  $('d67CF').onsubmit=function(ev){ev.preventDefault();var f=ev.target.elements,nm=f.name.value.trim();
    if(camps().some(function(c){return c.id!==ed.id&&nz(c.name)===nz(nm)})){alert('يوجد حملة بنفس الاسم');return}
    var o={id:ed.id||uid(),name:nm,goal:+f.goal.value||0,start:f.start.value,end:f.end.value,note:f.note.value.trim(),closed:!!ed.closed};
    if(ed.id)Object.assign(ed,o);else camps().push(o);S.editC=null;persist();tst('تم الحفظ');tabCamp()};
  if($('d67X'))$('d67X').onclick=function(){S.editC=null;tabCamp()};
  var f=function(a,fn){box.querySelectorAll('['+a+']').forEach(function(x){x.onclick=function(){fn(x.getAttribute(a))}})};
  f('data-ce',function(id){S.editC=id;tabCamp()});
  f('data-cc',function(id){var c=camps().find(function(z){return z.id===id});c.closed=!c.closed;persist();tabCamp()});
  f('data-cd',function(id){if(!confirm('حذف الحملة؟ (التبرعات نفسها لا تتأثر)'))return;X().donCampaigns=camps().filter(function(z){return z.id!==id});persist();tabCamp()});
  f('data-cp',function(id){var c=camps().find(function(z){return z.id===id}),r=raised(c);
    var css='@page{size:A4;margin:12mm}.h{display:flex;gap:12px;align-items:center;border-bottom:2px solid #16864b;padding-bottom:8px}.h img{width:60px}.h h1{margin:0;color:#16864b;font-size:20px}table{width:100%;border-collapse:collapse;margin-top:12px;font-size:13px}th,td{border:1px solid #999;padding:5px 7px;text-align:right}th{background:#e8f5ee}p{font-size:15px}';
    printHtml(doc('تقرير حملة '+c.name,css,'<div class="h"><img src="'+E(LOGO())+'"><div><h1>'+ORG+'</h1><div>تقرير حملة: <b>'+E(c.name)+'</b></div></div></div><p>الهدف: <b>'+N(c.goal)+'</b> ج.م — المحصّل: <b>'+N(r.cash)+'</b> ج.م ('+(c.goal?Math.round(r.cash/c.goal*100):0)+'%) — المتبرعون: '+r.donors+' — عدد التبرعات: '+r.n+'</p><table><thead><tr><th>التاريخ</th><th>المتبرع</th><th>الإيصال</th><th>القيمة</th></tr></thead><tbody>'+r.rows.sort(function(a,b){return String(a.date).localeCompare(String(b.date))}).map(function(d){return '<tr><td>'+E(d.date)+'</td><td>'+E(d.donor)+'</td><td>'+E(d.receipt||d.no)+'</td><td>'+(+d.amount>0?N(d.amount):'عيني')+'</td></tr>'}).join('')+'</tbody></table>'),'تقرير حملة '+c.name)});
}

/* ---------- أزرار في سجل التبرعات ---------- */
function decorate(){
  var t=$('donationTable');if(!t)return;
  t.querySelectorAll('button[onclick^="V27.waReceipt("]').forEach(function(b){
    if(b.parentNode.querySelector('[data-d67]'))return;var id=(b.getAttribute('onclick').match(/'([^']+)'/)||[])[1];if(!id)return;
    var a=document.createElement('button');a.className='secondary';a.setAttribute('data-d67',id);a.textContent='🧾 طباعة';a.onclick=function(){receipt(id)};
    var c=document.createElement('button');c.className='secondary';c.textContent='🎖 شكر';c.onclick=function(){var d=dons().find(function(x){return x.id===id});if(d)certificate(d.donor,{amount:+d.amount||0,project:d.project||'',date:d.date})};
    b.parentNode.insertBefore(document.createTextNode(' '),b);b.parentNode.insertBefore(a,b);b.parentNode.insertBefore(document.createTextNode(' '),b);b.parentNode.insertBefore(c,b)})}
function init(){
  var rd=window.renderDonations;if(typeof rd==='function'&&!rd.__d67){var w=function(){var r=rd.apply(this,arguments);try{decorate()}catch(e){}return r};w.__d67=1;window.renderDonations=w;try{renderDonations=w}catch(e){}}
  boot();decorate();new MutationObserver(function(){try{decorate()}catch(e){}}).observe(document.body,{childList:true,subtree:true});
}
window.renderD67=page;
window.JKHDon67={receipt:receipt,certificate:certificate,statementRows:stmtRows,raised:raised,camps:camps,words:words,allDonorNames:allDonorNames,S:S};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',function(){setTimeout(init,0)});else setTimeout(init,0);
})();
