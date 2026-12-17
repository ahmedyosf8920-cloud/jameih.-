/* v80 — ثلاث أدوات تشغيل:
   1) إعادة تقييم الأسر سنويًا (r80Reeval)   2) خطة توزيع بالقاعدة (p80Plan)   3) ميزانية سنوية مقابل الفعلي (b80Budget)
   إضافة فقط: بتضيف زيارات «تقييم سنوي» وكشوف جديدة، ومبتمسحش ولا تعدّل مساعدات أو كشوف موجودة. */
(function(){
'use strict';
var $=function(i){return document.getElementById(i)};
var E=function(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})};
function X(){window.EXTRA=window.EXTRA||{};return window.EXTRA}
function allCases(){try{return typeof cases!=='undefined'?cases:[]}catch(e){return[]}}
function tst(m){try{if(typeof window.tst==='function')return window.tst(m)}catch(e){}try{if(typeof toast==='function')return toast(m)}catch(e){}}
function who(){try{return (typeof session!=='undefined'&&session&&session.name)||''}catch(e){return ''}}
function role(){try{return (typeof session!=='undefined'&&session&&session.role)||''}catch(e){return ''}}
function persist(){try{if(typeof save==='function')save()}catch(e){}}
function host(id){var m=document.querySelector('#app main');if(m&&!$(id))m.insertAdjacentHTML('beforeend','<section id="'+id+'" class="page"></section>');return $(id)}
function uid(){return (crypto.randomUUID&&crypto.randomUUID())||String(Date.now())+Math.random()}
function todayS(){return new Date().toLocaleDateString('en-CA')}
function dayDiff(a,b){return Math.floor((new Date(String(b).slice(0,10)+'T12:00:00')-new Date(String(a).slice(0,10)+'T12:00:00'))/86400000)}
function addDays(s,n){var d=new Date(String(s).slice(0,10)+'T12:00:00');d.setDate(d.getDate()+n);return d.toLocaleDateString('en-CA')}
function money(n){return (Math.round(+n||0)).toLocaleString('en-US')}
function isDate(s){return /^\d{4}-\d{2}-\d{2}/.test(String(s||''))}
function nonStaff(){return role()==='متطوع'}
function overlay(html,id){var old=$(id);if(old)old.remove();var o=document.createElement('div');o.id=id;o.style.cssText='position:fixed;inset:0;background:#0008;z-index:100002;display:flex;justify-content:center;align-items:flex-start;overflow:auto;padding:16px';o.innerHTML='<div style="background:#fff;border-radius:12px;padding:16px;max-width:560px;width:100%;margin:auto">'+html+'</div>';document.body.appendChild(o);return o}
function printHtml(title,body){var w=window.open('','_blank');if(!w){tst('المتصفح منع نافذة الطباعة');return}
  w.document.write('<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><title>'+E(title)+'</title><style>body{font-family:Tahoma,Arial,sans-serif;padding:18px}table{border-collapse:collapse;width:100%}th,td{border:1px solid #999;padding:4px 6px;font-size:13px;text-align:right}th{background:#eee}h2{margin:0 0 6px}</style></head><body>'+body+'<script>setTimeout(function(){print()},300)<\/script></body></html>');w.document.close()}
function csvDown(name,rows){var t='﻿'+rows.map(function(r){return r.map(function(x){x=String(x==null?'':x);return /[",\n]/.test(x)?'"'+x.replace(/"/g,'""')+'"':x}).join(',')}).join('\r\n');
  var a=document.createElement('a');a.href=URL.createObjectURL(new Blob([t],{type:'text/csv;charset=utf-8'}));a.download=name;document.body.appendChild(a);a.click();setTimeout(function(){a.remove()},500)}
function deny(h){h.innerHTML='<div class="notice">الصفحة دي للموظفين فقط.</div>'}

/* ================== آخر استلام لكل أسرة ================== */
function lastReceipt(c){
  var best='';(c.aid||[]).forEach(function(a){if(isDate(a.date)&&String(a.date).slice(0,10)>best)best=String(a.date).slice(0,10)});
  (X().sheets||[]).forEach(function(sh){var d=String(sh.date||sh.day||'').slice(0,10);(sh.rows||[]).forEach(function(r){if(r.caseId!==c.id||!r.received)return;var rd=String(r.recvAt||d||'').slice(0,10);if(isDate(rd)&&rd>best)best=rd})});
  return best}

/* ================== 1) إعادة التقييم السنوي ================== */
var RE_RES=['مستمرة في الاستحقاق','تغيرت الظروف (تحديث البيانات)','استغنت عن المساعدة','تعذر الوصول / لم تتم الزيارة'];
function evalsOf(id){return (X().reeval80||[]).filter(function(r){return r.caseId===id})}
function lastReview(c){
  var best=String(c.created||'').slice(0,10);
  (c.visits||[]).forEach(function(v){if(isDate(v.date)&&String(v.date).slice(0,10)>best)best=String(v.date).slice(0,10)});
  evalsOf(c.id).forEach(function(r){if(r.result!==RE_RES[3]&&r.date>best)best=r.date});
  return best}
function reevalDue(opt){
  opt=opt||{};var months=opt.months||12,lim=addDays(todayS(),-Math.round(months*30.4)),out=[],area=String(opt.area||'').trim();
  allCases().forEach(function(c){
    if(opt.all?false:c.status!=='نشطة')return;
    if(area&&String(c.area||c.address||'').indexOf(area)<0)return;
    var lr=lastReview(c);if(!lr||lr>lim)return;
    out.push({c:c,last:lr,age:dayDiff(lr,todayS()),receipt:lastReceipt(c)})});
  return out.sort(function(a,b){return a.last<b.last?-1:a.last>b.last?1:0})}
var RS={months:12,area:'',all:false};
window.renderR80=function(){
  var h=host('r80Reeval');if(!h)return;if(nonStaff())return deny(h);
  var due=reevalDue(RS),yr=todayS().slice(0,4),done=(X().reeval80||[]).filter(function(r){return String(r.date).slice(0,4)===yr}),
      stay=done.filter(function(r){return r.result===RE_RES[2]}).length,areas={};
  allCases().forEach(function(c){var a=String(c.area||'').trim();if(a)areas[a]=1});
  h.innerHTML='<h2>🔄 إعادة تقييم الأسر سنويًا</h2><div class="notice">الأسر النشطة اللي عدّى على آخر تحديث لها (آخر زيارة أو تقييم، ولو مفيش فتاريخ التسجيل) أكتر من المدة المحددة. لكل أسرة سجّل نتيجة زيارة تأكيد، ولو استغنت عن المساعدة اتقفل ملفها بعد تأكيدك. مبتتمسحش أي بيانات.</div>'
   +'<div class="card"><div style="display:flex;gap:10px;flex-wrap:wrap;align-items:end"><label>المدة (شهور)<br><input id="r80m" type="number" min="1" max="60" value="'+RS.months+'" style="width:80px"></label>'
   +'<label>المنطقة تحتوي<br><input id="r80a" value="'+E(RS.area)+'" list="r80al" style="width:160px"><datalist id="r80al">'+Object.keys(areas).map(function(a){return '<option value="'+E(a)+'">'}).join('')+'</datalist></label>'
   +'<label style="display:flex;gap:4px;align-items:center"><input type="checkbox" id="r80all"'+(RS.all?' checked':'')+'> كل الحالات (مش النشطة بس)</label>'
   +'<button class="secondary" id="r80go">عرض</button><button class="secondary" id="r80pr">🖨 طباعة القائمة</button><button class="secondary" id="r80cs">⬇ Excel/CSV</button></div>'
   +'<div style="margin-top:8px;font-size:14px">مستحق للتقييم: <b>'+due.length+'</b> — اتقيّم هذه السنة: <b>'+done.length+'</b> — استغنوا عن المساعدة: <b>'+stay+'</b></div></div>'
   +'<div class="card" style="overflow:auto">'+(due.length?'<table><thead><tr><th>#</th><th>الاسم</th><th>رقم</th><th>المنطقة</th><th>آخر تحديث</th><th>مضى</th><th>آخر استلام</th><th></th></tr></thead><tbody>'
    +due.slice(0,300).map(function(x,i){var mo=Math.floor(x.age/30.4);return '<tr><td>'+(i+1)+'</td><td><b>'+E(x.c.name)+'</b></td><td>'+E(x.c.no)+'</td><td>'+E(x.c.area||'')+'</td><td>'+E(x.last)+'</td><td><span class="badge '+(mo>=14?'r':'o')+'">'+mo+' شهر</span></td><td>'+E(x.receipt||'—')+'</td><td><button class="primary" data-ev="'+E(x.c.id)+'">تقييم</button> <button class="secondary" data-op="'+E(x.c.id)+'">فتح</button></td></tr>'}).join('')+'</tbody></table>'+(due.length>300?'<div class="muted">معروض أول 300 من '+due.length+'</div>':''):'<div class="empty">لا توجد أسر مستحقة للتقييم ✔</div>')+'</div>'
   +'<div class="card"><h3 style="margin-top:0">آخر التقييمات</h3>'+((X().reeval80||[]).length?'<table><tbody>'+(X().reeval80||[]).slice(-15).reverse().map(function(r){var c=allCases().find(function(z){return z.id===r.caseId});return '<tr><td>'+E(r.date)+'</td><td>'+E(c?c.name:'(محذوفة)')+'</td><td>'+E(r.result)+'</td><td>'+E(r.note||'')+'</td><td>'+E(r.by||'')+'</td></tr>'}).join('')+'</tbody></table>':'<div class="empty">لسه ما اتسجلش تقييم</div>')+'</div>';
  var rd=function(){RS.months=Math.max(1,+$('r80m').value||12);RS.area=$('r80a').value;RS.all=$('r80all').checked};
  $('r80go').onclick=function(){rd();window.renderR80()};
  $('r80pr').onclick=function(){rd();var d=reevalDue(RS);printHtml('قائمة إعادة التقييم',h1p(d))};
  $('r80cs').onclick=function(){rd();var d=reevalDue(RS);csvDown('اعادة-التقييم-'+todayS()+'.csv',[['الاسم','رقم الحالة','المنطقة','العنوان','الهاتف','آخر تحديث','آخر استلام']].concat(d.map(function(x){return [x.c.name,x.c.no,x.c.area||'',x.c.address||'',x.c.phone||'',x.last,x.receipt]})))};
  h.querySelectorAll('[data-ev]').forEach(function(b){b.onclick=function(){evalDialog(b.getAttribute('data-ev'))}});
  h.querySelectorAll('[data-op]').forEach(function(b){b.onclick=function(){try{window.goPage('cases');if(window.openDetail)openDetail(b.getAttribute('data-op'))}catch(e){}}})};
function h1p(d){return '<h2>قائمة إعادة تقييم الأسر — '+todayS()+'</h2><table><thead><tr><th>#</th><th>الاسم</th><th>رقم</th><th>المنطقة / العنوان</th><th>الهاتف</th><th>آخر تحديث</th><th>النتيجة / ملاحظات الباحث</th></tr></thead><tbody>'+d.map(function(x,i){return '<tr><td>'+(i+1)+'</td><td>'+E(x.c.name)+'</td><td>'+E(x.c.no)+'</td><td>'+E((x.c.area?x.c.area+' — ':'')+(x.c.address||''))+'</td><td>'+E(x.c.phone||'')+'</td><td>'+E(x.last)+'</td><td style="min-width:160px"></td></tr>'}).join('')+'</tbody></table>'}
function evalDialog(id){
  var c=allCases().find(function(z){return z.id===id});if(!c)return;
  var o=overlay('<h3 style="margin:0 0 8px">تقييم سنوي — '+E(c.name)+'</h3><div class="muted" style="margin-bottom:8px">رقم '+E(c.no)+' — أفراد: '+E(c.members||'')+' — دخل: '+E(c.income||'—')+'</div>'
   +'<div class="formgrid"><div class="field"><label>نتيجة الزيارة</label><select id="r80res">'+RE_RES.map(function(r){return '<option>'+r+'</option>'}).join('')+'</select></div>'
   +'<div class="field"><label>التاريخ</label><input id="r80d" type="date" value="'+todayS()+'"></div>'
   +'<div class="field"><label>عدد الأفراد الآن</label><input id="r80mem" type="number" min="1" value="'+E(c.members||'')+'"></div>'
   +'<div class="field"><label>الدخل الشهري الآن</label><input id="r80inc" value="'+E(c.income||'')+'"></div>'
   +'<div class="field" style="grid-column:1/-1"><label>ملاحظات الباحث</label><textarea id="r80n" rows="3"></textarea></div>'
   +'<div class="field"><label>تقييم قادم بعد (شهور)</label><input id="r80nx" type="number" min="1" max="36" value="12"></div></div>'
   +'<div id="r80warn" style="color:#b71c1c;font-size:13px;margin:6px 0"></div>'
   +'<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px"><button class="primary" id="r80ok">حفظ التقييم</button><button class="secondary" id="r80x">إلغاء</button></div>','r80Ov');
  var sel=$('r80res');sel.onchange=function(){$('r80warn').textContent=sel.value===RE_RES[2]?'هيتقفل ملف الأسرة (الحالة «مغلقة») بعد تأكيدك — ومبتتمسحش بياناتها.':''};
  $('r80x').onclick=function(){o.remove()};
  $('r80ok').onclick=function(){
    var res=sel.value,note=$('r80n').value.trim(),d=$('r80d').value||todayS();
    if(res===RE_RES[2]&&!confirm('تأكيد: الأسرة «'+c.name+'» استغنت عن المساعدة؟ هيتقفل الملف (تقدر ترجّعه لـ«نشطة» من ملف الحالة).'))return;
    var before={members:c.members,income:c.income},nm=+$('r80mem').value,ni=$('r80inc').value.trim(),chg=[];
    if(res!==RE_RES[3]){if(nm&&nm!==+c.members){chg.push('الأفراد '+(c.members||'—')+'→'+nm);c.members=nm}
      if(ni&&ni!==String(c.income||'')){chg.push('الدخل '+(c.income||'—')+'→'+ni);c.income=ni}}
    var nxm=Math.max(1,+$('r80nx').value||12),next=res===RE_RES[3]?addDays(d,14):addDays(d,Math.round(nxm*30.4));
    c.visits=c.visits||[];c.visits.unshift({kind:'تقييم سنوي',date:d,by:who(),note:note+(chg.length?(note?' — ':'')+'تحديث: '+chg.join('، '):''),result:res,next:next});
    var rec={id:uid(),caseId:c.id,date:d,by:who(),result:res,note:note,changes:chg,before:before};(X().reeval80=X().reeval80||[]).push(rec);
    if(res===RE_RES[2]){c.status='مغلقة';c.notes=(c.notes?c.notes+'\n':'')+'أُغلق الملف بعد التقييم السنوي ('+d+'): استغنت عن المساعدة'+(note?' — '+note:'')}
    persist();o.remove();try{if(typeof renderAll==='function')renderAll()}catch(e){}tst('تم حفظ التقييم');window.renderR80()}}

/* ================== 2) خطة توزيع بالقاعدة ================== */
var PL={name:'',qty:100,date:'',place:'',per:1,area:'',minPrio:'عادي',excl:60,wp:40,wm:30,wl:30,res:null,sel:{},extra:[],made:null};
var PR={'عادي':1,'متوسط':2,'عاجل':3};
function dupLosers(){var set={};(X().dup78||[]).forEach(function(x){if(x.st!=='dup')return;var a=allCases().find(function(c){return c.id===x.a}),b=allCases().find(function(c){return c.id===x.b});if(!a||!b)return;var w=String(a.created||'')>String(b.created||'')?a:b;set[w.id]=1});return set}
function openSheetCases(){var m={};(X().sheets||[]).forEach(function(sh){if(/تم التسليم|مغلق|منتهي|ملغي/.test(String(sh.status||'')))return;(sh.rows||[]).forEach(function(r){if(r.caseId&&!r.received)m[r.caseId]=sh.name||sh.title||'كشف'})});return m}
function score(c,P){
  var pr=(PR[c.priority]||1),mem=Math.min(Math.max(+c.members||1,1),10),lr=lastReceipt(c),mo=lr?Math.min(12,dayDiff(lr,todayS())/30.4):12,sum=(P.wp+P.wm+P.wl)||1;
  var p1=(pr-1)/2*P.wp,p2=(mem-1)/9*P.wm,p3=mo/12*P.wl;
  return {total:Math.round((p1+p2+p3)/sum*1000)/10,prio:pr,mem:+c.members||1,months:lr?Math.floor(mo):null,last:lr}}
function runPlan(P){
  var dl=dupLosers(),os=openSheetCases(),area=String(P.area||'').trim(),cut=addDays(todayS(),-P.excl),elig=[],skipped=[];
  allCases().forEach(function(c){
    var why='';
    if(c.status!=='نشطة')why='غير نشطة';
    else if(area&&String(c.area||c.address||'').indexOf(area)<0)return;
    else if((PR[c.priority]||1)<(PR[P.minPrio]||1))return;
    else if(dl[c.id])why='مكررة محتملة (حالة أقدم موجودة)';
    else if(os[c.id])why='في كشف مفتوح: '+os[c.id];
    else{var lr=lastReceipt(c);if(lr&&lr>cut)why='استلمت يوم '+lr+' (خلال '+P.excl+' يوم)'}
    if(why){skipped.push({c:c,why:why});return}
    elig.push({c:c,s:score(c,P)})});
  elig.sort(function(a,b){return b.s.total-a.s.total||String(a.c.no).localeCompare(String(b.c.no))});
  return {elig:elig,skipped:skipped}}
function planRows(){var P=PL,R=P.res;if(!R)return[];var rows=[];R.elig.forEach(function(x){if(P.sel[x.c.id])rows.push(x)});
  P.extra.forEach(function(c){if(!rows.some(function(x){return x.c.id===c.id}))rows.push({c:c,s:score(c,P),manual:true})});return rows}
window.renderP80=function(){
  var h=host('p80Plan');if(!h)return;if(nonStaff())return deny(h);var P=PL,R=P.res;
  h.innerHTML='<h2>🎯 خطة توزيع بالقاعدة</h2><div class="notice">حدّد الكمية (مثلًا 300 كرتونة) والبرنامج يرتّب الأسر بالأولوية وعدد الأفراد ومدة آخر استلام، ويستبعد اللي استلم قريب أو في كشف مفتوح أو مكررة. أنت بتراجع وتعدّل، وبعد «اعتماد» بيتعمل كشف جديد للتسليم. مفيش حاجة بتتغيّر قبل الاعتماد.</div>'
   +'<div class="card"><div class="formgrid"><div class="field"><label>اسم الحملة / الصنف</label><input id="p80n" value="'+E(P.name)+'" placeholder="كراتين رمضان"></div>'
   +'<div class="field"><label>الكمية المتاحة</label><input id="p80q" type="number" min="1" value="'+P.qty+'"></div>'
   +'<div class="field"><label>الكمية لكل أسرة</label><input id="p80per" type="number" min="1" value="'+P.per+'"></div>'
   +'<div class="field"><label>تاريخ التسليم</label><input id="p80d" type="date" value="'+E(P.date)+'"></div>'
   +'<div class="field"><label>المكان</label><input id="p80pl" value="'+E(P.place)+'"></div>'
   +'<div class="field"><label>المنطقة تحتوي</label><input id="p80a" value="'+E(P.area)+'"></div>'
   +'<div class="field"><label>أقل أولوية</label><select id="p80mp">'+['عادي','متوسط','عاجل'].map(function(x){return '<option'+(P.minPrio===x?' selected':'')+'>'+x+'</option>'}).join('')+'</select></div>'
   +'<div class="field"><label>استبعاد من استلم خلال (يوم)</label><input id="p80ex" type="number" min="0" value="'+P.excl+'"></div></div>'
   +'<div style="margin-top:6px;font-size:13px">وزن المعايير (نسبة): الأولوية <input id="p80wp" type="number" min="0" value="'+P.wp+'" style="width:60px"> عدد الأفراد <input id="p80wm" type="number" min="0" value="'+P.wm+'" style="width:60px"> مدة آخر استلام <input id="p80wl" type="number" min="0" value="'+P.wl+'" style="width:60px"></div>'
   +'<div style="margin-top:8px"><button class="primary" id="p80go">⚙ اقترح قائمة التوزيع</button></div></div>'
   +(R?planBody():'');
  var rd=function(){P.name=$('p80n').value;P.qty=Math.max(1,+$('p80q').value||1);P.per=Math.max(1,+$('p80per').value||1);P.date=$('p80d').value;P.place=$('p80pl').value;P.area=$('p80a').value;P.minPrio=$('p80mp').value;P.excl=Math.max(0,+$('p80ex').value||0);P.wp=+$('p80wp').value||0;P.wm=+$('p80wm').value||0;P.wl=+$('p80wl').value||0};
  $('p80go').onclick=function(){rd();P.res=runPlan(P);P.sel={};P.extra=[];P.made=null;var n=Math.floor(P.qty/P.per);P.res.elig.slice(0,n).forEach(function(x){P.sel[x.c.id]=1});window.renderP80()};
  ['p80n','p80q','p80per','p80d','p80pl'].forEach(function(i){$(i).oninput=function(){rd();var t=$('p80cnt');if(t)t.innerHTML=cntHtml()}});
  wirePlan(h)};
function cntHtml(){var n=planRows().length,cap=Math.floor(PL.qty/PL.per),tot=n*PL.per;return 'المحدد: <b>'+n+'</b> أسرة × '+PL.per+' = <b>'+tot+'</b> من '+PL.qty+(tot>PL.qty?' <span class="badge r">زيادة '+(tot-PL.qty)+'</span>':' <span class="badge g">متبقي '+(PL.qty-tot)+'</span>')}
function planBody(){
  var P=PL,R=P.res,cap=Math.floor(P.qty/P.per),show=R.elig.slice(0,Math.min(R.elig.length,Math.max(cap+Math.ceil(cap*.25),cap+10)));
  return '<div class="card"><h3 style="margin-top:0">القائمة المقترحة <span id="p80cnt" style="font-weight:normal;font-size:14px">'+cntHtml()+'</span></h3><div class="muted">مؤهلين: '+R.elig.length+' — مستبعدين: '+R.skipped.length+'. الأسر بعد رقم '+cap+' هي الاحتياطي (غير محددة).</div>'
   +'<div style="overflow:auto"><table><thead><tr><th></th><th>#</th><th>الاسم</th><th>رقم</th><th>المنطقة</th><th>أولوية</th><th>أفراد</th><th>آخر استلام</th><th>نقاط</th></tr></thead><tbody>'
   +show.map(function(x,i){return '<tr'+(i>=cap?' style="background:#fafafa;color:#555"':'')+'><td><input type="checkbox" data-pc="'+E(x.c.id)+'"'+(P.sel[x.c.id]?' checked':'')+'></td><td>'+(i+1)+(i===cap?'':'')+'</td><td><b>'+E(x.c.name)+'</b></td><td>'+E(x.c.no)+'</td><td>'+E(x.c.area||'')+'</td><td>'+E(x.c.priority||'عادي')+'</td><td>'+E(x.c.members||'')+'</td><td>'+(x.s.last?E(x.s.last):'لم يستلم')+'</td><td><b>'+x.s.total+'</b></td></tr>'}).join('')
   +P.extra.map(function(c){return '<tr style="background:#fffbe6"><td><input type="checkbox" data-px="'+E(c.id)+'" checked></td><td>＋</td><td><b>'+E(c.name)+'</b> <small>(مضافة يدويًا)</small></td><td>'+E(c.no)+'</td><td>'+E(c.area||'')+'</td><td>'+E(c.priority||'')+'</td><td>'+E(c.members||'')+'</td><td></td><td></td></tr>'}).join('')+'</tbody></table></div>'
   +'<div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-top:10px"><input id="p80add" placeholder="رقم حالة لإضافتها يدويًا" style="width:200px"><button class="secondary" id="p80addb">＋ أضف</button></div>'
   +'<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px"><button class="primary" id="p80ok">✔ اعتماد وإنشاء كشف التسليم</button><button class="secondary" id="p80pr">🖨 طباعة</button><button class="secondary" id="p80cs">⬇ Excel/CSV</button></div>'
   +(P.made?'<div class="notice" style="margin-top:8px">تم إنشاء الكشف «'+E(P.made.name)+'» ('+P.made.n+' أسرة). افتحه من «كشوف التسليم» لتسجيل الاستلام.</div>':'')+'</div>'
   +(R.skipped.length?'<div class="card"><details><summary>المستبعدون ('+R.skipped.length+') وأسبابهم</summary><div style="overflow:auto;max-height:260px"><table><tbody>'+R.skipped.slice(0,300).map(function(x){return '<tr><td>'+E(x.c.name)+'</td><td>'+E(x.c.no)+'</td><td>'+E(x.why)+'</td><td><button class="secondary" data-pf="'+E(x.c.id)+'">أضف رغم ذلك</button></td></tr>'}).join('')+'</tbody></table></div></details></div>':'')}
function wirePlan(h){
  var P=PL;if(!P.res)return;var upd=function(){var t=$('p80cnt');if(t)t.innerHTML=cntHtml()};
  h.querySelectorAll('[data-pc]').forEach(function(b){b.onchange=function(){if(b.checked)P.sel[b.getAttribute('data-pc')]=1;else delete P.sel[b.getAttribute('data-pc')];upd()}});
  h.querySelectorAll('[data-px]').forEach(function(b){b.onchange=function(){if(!b.checked){P.extra=P.extra.filter(function(c){return c.id!==b.getAttribute('data-px')});window.renderP80()}}});
  var addC=function(c){if(!c)return;if(P.res.elig.some(function(x){return x.c.id===c.id&&P.sel[c.id]}))return tst('موجودة في القائمة');if(P.res.elig.some(function(x){return x.c.id===c.id})){P.sel[c.id]=1}else if(!P.extra.some(function(z){return z.id===c.id}))P.extra.push(c);window.renderP80()};
  h.querySelectorAll('[data-pf]').forEach(function(b){b.onclick=function(){addC(allCases().find(function(c){return c.id===b.getAttribute('data-pf')}))}});
  if($('p80addb'))$('p80addb').onclick=function(){var v=String($('p80add').value||'').trim();if(!v)return;var c=allCases().find(function(z){return String(z.no)===v||String(z.nid)===v});if(!c)return tst('مفيش حالة بالرقم ده');addC(c)};
  if($('p80ok'))$('p80ok').onclick=approvePlan;
  if($('p80pr'))$('p80pr').onclick=function(){var rows=planRows();printHtml('خطة توزيع '+P.name,'<h2>'+E(P.name||'خطة توزيع')+'</h2><div>التاريخ: '+E(P.date||'—')+' — المكان: '+E(P.place||'—')+' — عدد الأسر: '+rows.length+' — الكمية: '+(rows.length*P.per)+'</div><br><table><thead><tr><th>#</th><th>الاسم</th><th>رقم</th><th>العنوان</th><th>الهاتف</th><th>أفراد</th><th>الكمية</th><th>توقيع المستلم</th></tr></thead><tbody>'+rows.map(function(x,i){return '<tr><td>'+(i+1)+'</td><td>'+E(x.c.name)+'</td><td>'+E(x.c.no)+'</td><td>'+E((x.c.area?x.c.area+' — ':'')+(x.c.address||''))+'</td><td>'+E(x.c.phone||'')+'</td><td>'+E(x.c.members||'')+'</td><td>'+P.per+'</td><td style="min-width:110px"></td></tr>'}).join('')+'</tbody></table>')};
  if($('p80cs'))$('p80cs').onclick=function(){csvDown('خطة-توزيع-'+todayS()+'.csv',[['#','الاسم','رقم الحالة','المنطقة','العنوان','الهاتف','أفراد','نقاط','الكمية']].concat(planRows().map(function(x,i){return [i+1,x.c.name,x.c.no,x.c.area||'',x.c.address||'',x.c.phone||'',x.c.members||'',x.s.total,P.per]})))}}
function approvePlan(){
  var P=PL,rows=planRows();if(!rows.length)return tst('اختار أسر الأول');
  if(!String(P.name).trim()){tst('اكتب اسم الحملة');var n=$('p80n');if(n)n.focus();return}
  var tot=rows.length*P.per;if(tot>P.qty&&!confirm('الكمية المحددة ('+tot+') أكبر من المتاحة ('+P.qty+'). تكمل؟'))return;
  if(!confirm('هيتعمل كشف «'+P.name+'» بـ'+rows.length+' أسرة. تعتمد؟'))return;
  var date=P.date||todayS(),sh={id:uid(),name:P.name.trim(),title:P.name.trim(),kind:'خطة توزيع',date:date,status:'جاري',place:P.place||'',created:new Date().toISOString(),by:who(),source:'plan80',
    rows:rows.map(function(x){return {caseId:x.c.id,caseNo:x.c.no,caseName:x.c.name,qty:String(P.per),received:false}})};
  (X().sheets=X().sheets||[]).push(sh);
  (X().plans80=X().plans80||[]).push({id:uid(),sheetId:sh.id,name:sh.name,date:date,at:sh.created,by:sh.by,qty:P.qty,per:P.per,n:rows.length,params:{area:P.area,minPrio:P.minPrio,excl:P.excl,wp:P.wp,wm:P.wm,wl:P.wl},caseIds:rows.map(function(x){return x.c.id})});
  persist();P.made={name:sh.name,n:rows.length};tst('تم إنشاء الكشف');window.renderP80()}

/* ================== 3) الميزانية السنوية ================== */
var AID_TYPES=['مساعدة مالية','مواد غذائية','علاج','أدوية','إيجار','كهرباء / مياه','تعليم','ملابس','تجهيز منزل','أجهزة','مساعدة شهرية','حالة طارئة','أخرى'];
var BY=new Date().getFullYear();
function budgets(){var b=X().budget80=X().budget80||{};return b}
function yearLines(y){var b=budgets();return b[y]||(b[y]={})}
function actuals(y){var m={};allCases().forEach(function(c){(c.aid||[]).forEach(function(a){if(String(a.date||'').slice(0,4)!==String(y))return;var t=a.type||'أخرى';m[t]=(m[t]||0)+(+a.amount||0)})});return m}
function stat(y,budget,act){
  var now=todayS(),ys=y+'-01-01',ye=y+'-12-31',el=+y<+now.slice(0,4)?365:(+y>+now.slice(0,4)?0:Math.max(1,dayDiff(ys,now)+1)),
      pct=budget>0?act/budget*100:(act>0?999:0),rate=el>0?act/el:0,proj=el>0?rate*365:0,ex='',lvl='ok';
  if(budget>0){if(act>=budget)lvl='over';else if(pct>=80||proj>budget*1.0&&el>=30)lvl='warn';
    if(act<budget&&rate>0){var dd=Math.floor((budget-act)/rate);ex=addDays(now,dd);if(+y===+now.slice(0,4)&&ex>ye)ex=''}}
  return {pct:pct,proj:proj,exhaust:ex,lvl:lvl,remain:budget-act}}
var LV={ok:['🟢','#2e7d32'],warn:['🟠','#e65100'],over:['🔴','#b71c1c']};
function budgetRows(y){var L=yearLines(y),A=actuals(y),keys={};Object.keys(L).forEach(function(k){keys[k]=1});Object.keys(A).forEach(function(k){keys[k]=1});
  return Object.keys(keys).map(function(k){var b=+L[k]||0,a=A[k]||0;return {k:k,b:b,a:a,st:stat(y,b,a),has:L[k]!=null}}).sort(function(x,y2){return (y2.has-x.has)||(y2.a-x.a)})}
window.renderB80=function(){
  var h=host('b80Budget');if(!h)return;if(nonStaff())return deny(h);
  var y=BY,rows=budgetRows(y),tb=rows.reduce(function(s,r){return s+r.b},0),ta=rows.reduce(function(s,r){return s+r.a},0),ts=stat(y,tb,ta),L=yearLines(y);
  var unused=AID_TYPES.filter(function(t){return L[t]==null});
  h.innerHTML='<h2>📊 الميزانية السنوية مقابل الفعلي</h2><div class="notice">اكتب ميزانية كل باب صرف للسنة. الفعلي بيتحسب تلقائيًا من المساعدات المسجّلة في ملفات الحالات (حسب نوع المساعدة وتاريخها). والتوقع بيتحسب من معدل الصرف من أول السنة، وفيه تنبيه قبل ما الصرف يتجاوز الميزانية. مصروفات التشغيل مش داخلة.</div>'
   +'<div class="card"><div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap"><label>السنة <input id="b80y" type="number" value="'+y+'" style="width:90px"></label><button class="secondary" id="b80pr">🖨 طباعة</button><button class="secondary" id="b80cs">⬇ Excel/CSV</button>'
   +'<span style="margin-inline-start:auto;font-size:14px">إجمالي الميزانية: <b>'+money(tb)+'</b> — الفعلي: <b>'+money(ta)+'</b> — '+(tb?'<span style="color:'+LV[ts.lvl][1]+'">'+LV[ts.lvl][0]+' '+Math.round(ts.pct)+'٪</span>':'')+'</span></div></div>'
   +'<div class="card" style="overflow:auto"><table><thead><tr><th>الباب</th><th>الميزانية</th><th>الفعلي</th><th>المتبقي</th><th style="min-width:140px">النسبة</th><th>المتوقع آخر السنة</th><th>النفاد المتوقع</th><th></th></tr></thead><tbody>'
   +rows.map(function(r){var p=Math.min(100,r.st.pct);return '<tr><td><b>'+E(r.k)+'</b></td><td><input data-bl="'+E(r.k)+'" type="number" min="0" value="'+(r.has?r.b:'')+'" placeholder="—" style="width:110px"></td><td>'+money(r.a)+'</td><td style="color:'+(r.st.remain<0?'#b71c1c':'inherit')+'">'+(r.has?money(r.st.remain):'—')+'</td>'
     +'<td>'+(r.has?'<div style="background:#eee;border-radius:6px;height:12px;overflow:hidden"><div style="width:'+p+'%;height:12px;background:'+LV[r.st.lvl][1]+'"></div></div><small>'+LV[r.st.lvl][0]+' '+Math.round(r.st.pct)+'٪</small>':'<small class="muted">بدون ميزانية</small>')+'</td>'
     +'<td>'+(r.a?money(r.st.proj):'—')+(r.has&&r.st.proj>r.b&&r.a<r.b?' <span class="badge o">هيتجاوز</span>':'')+'</td><td>'+(r.has?(r.st.lvl==='over'?'<b style="color:#b71c1c">تجاوز</b>':(r.st.exhaust?E(r.st.exhaust):'—')):'')+'</td>'
     +'<td>'+(r.has&&r.a===0?'<button class="danger" data-bd="'+E(r.k)+'" style="padding:2px 8px">✕</button>':'')+'</td></tr>'}).join('')+'</tbody></table>'
   +'<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px;align-items:center"><select id="b80add"><option value="">＋ إضافة باب…</option>'+unused.map(function(t){return '<option>'+E(t)+'</option>'}).join('')+'</select><button class="primary" id="b80save">حفظ الميزانية</button></div></div>';
  $('b80y').onchange=function(){BY=+this.value||new Date().getFullYear();window.renderB80()};
  $('b80add').onchange=function(){var v=this.value;if(!v)return;yearLines(y)[v]=0;window.renderB80()};
  h.querySelectorAll('[data-bd]').forEach(function(b){b.onclick=function(){delete yearLines(y)[b.getAttribute('data-bd')];persist();window.renderB80()}});
  $('b80save').onclick=function(){var Ls=yearLines(y);h.querySelectorAll('[data-bl]').forEach(function(i){var k=i.getAttribute('data-bl');if(i.value==='')delete Ls[k];else Ls[k]=Math.max(0,+i.value||0)});persist();tst('تم حفظ الميزانية');window.renderB80()};
  $('b80pr').onclick=function(){var r2=budgetRows(y);printHtml('الميزانية '+y,'<h2>الميزانية السنوية مقابل الفعلي — '+y+'</h2><table><thead><tr><th>الباب</th><th>الميزانية</th><th>الفعلي</th><th>المتبقي</th><th>النسبة</th><th>المتوقع</th></tr></thead><tbody>'+r2.map(function(r){return '<tr><td>'+E(r.k)+'</td><td>'+(r.has?money(r.b):'—')+'</td><td>'+money(r.a)+'</td><td>'+(r.has?money(r.st.remain):'—')+'</td><td>'+(r.has?Math.round(r.st.pct)+'٪':'—')+'</td><td>'+money(r.st.proj)+'</td></tr>'}).join('')+'<tr><th>الإجمالي</th><th>'+money(tb)+'</th><th>'+money(ta)+'</th><th>'+money(tb-ta)+'</th><th></th><th></th></tr></tbody></table>')};
  $('b80cs').onclick=function(){csvDown('الميزانية-'+y+'.csv',[['الباب','الميزانية','الفعلي','المتبقي','النسبة %','المتوقع آخر السنة','النفاد المتوقع']].concat(budgetRows(y).map(function(r){return [r.k,r.has?r.b:'',r.a,r.has?r.st.remain:'',r.has?Math.round(r.st.pct):'',Math.round(r.st.proj),r.st.exhaust]})))}};
function alerts(){var y=new Date().getFullYear(),L=yearLines(y),out=[];if(!Object.keys(L).length)return out;
  budgetRows(y).forEach(function(r){if(r.has&&r.b>0&&r.st.lvl!=='ok')out.push(r)});return out}

/* تنبيه قبل التجاوز عند تسجيل مساعدة + كارت في «النهارده» */
function wrapSaveAid(){
  var orig=window.saveAid;if(typeof orig!=='function'||orig.__b80)return;
  var w=function(e){
    var ty='',amt=0,y=new Date().getFullYear(),b=0,a0=0,before=0;
    try{ty=$('atype').value;amt=+$('amount').value||0;var dt=$('adate').value||todayS();y=+String(dt).slice(0,4);b=+yearLines(y)[ty]||0;before=(actuals(y)[ty]||0)}catch(x){}
    if(b>0&&amt>0&&before+amt>b&&before<=b){if(!confirm('تنبيه: صرف «'+ty+'» هيتجاوز ميزانية '+y+' ('+money(before+amt)+' من '+money(b)+'). تكمل التسجيل؟')){try{e.preventDefault()}catch(x){}return}}
    var r=orig.apply(this,arguments);
    try{if(b>0&&amt>0){var after=before+amt,p=after/b*100;if(after>b)tst('⚠ تجاوزت ميزانية «'+ty+'»');else if(p>=80&&before/b*100<80)tst('⚠ وصلت '+Math.round(p)+'٪ من ميزانية «'+ty+'»')}}catch(x){}
    return r};w.__b80=1;window.saveAid=w}
function wrapToday(){
  var orig=window.renderF72Today;if(typeof orig!=='function'||orig.__b80)return;
  var w=async function(){var r=await orig.apply(this,arguments);try{var b=$('f72Today');if(!b||nonStaff())return r;var old=$('b80Today');if(old)old.remove();
      var al=alerts(),due=reevalDue({months:12,area:'',all:false}).length;
      var html='';
      if(al.length)html+='<div class="card" id="b80Today"><h2>💰 تنبيهات الميزانية <span class="badge o">'+al.length+'</span></h2><table><tbody>'+al.map(function(r){return '<tr><td><b>'+E(r.k)+'</b></td><td>'+LV[r.st.lvl][0]+' '+Math.round(r.st.pct)+'٪</td><td>'+money(r.a)+' من '+money(r.b)+'</td><td>'+(r.st.lvl==='over'?'<b style="color:#b71c1c">تجاوز</b>':(r.st.exhaust?'نفاد متوقع '+E(r.st.exhaust):''))+'</td></tr>'}).join('')+'</tbody></table><div style="margin-top:6px"><button class="secondary" data-g80="b80Budget">فتح الميزانية</button></div></div>';
      if(due)html+='<div class="card" id="b80Today2"><h2>🔄 أسر محتاجة تقييم سنوي <span class="badge o">'+due+'</span></h2><button class="secondary" data-g80="r80Reeval">فتح قائمة التقييم</button></div>';
      var o2=$('b80Today2');if(o2)o2.remove();
      if(html){b.insertAdjacentHTML('beforeend',html);b.querySelectorAll('[data-g80]').forEach(function(x){x.onclick=function(){window.goPage(x.getAttribute('data-g80'))}})}}catch(e){}
    return r};w.__b80=1;window.renderF72Today=w}

function init(){host('r80Reeval');host('p80Plan');host('b80Budget');wrapSaveAid();wrapToday()}
window.JKHOps80={lastReview:lastReview,reevalDue:reevalDue,lastReceipt:lastReceipt,score:score,runPlan:runPlan,actuals:actuals,stat:stat,budgetRows:budgetRows,plan:PL,planRows:planRows,approvePlan:approvePlan,alerts:alerts};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
