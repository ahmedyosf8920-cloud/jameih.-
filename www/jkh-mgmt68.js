/* v68 — (11) تقرير شهري للمجلس  (12) ميزانية سنوية مقابل الفعلي  (13) بحث موحد Ctrl+K  (14) قوالب رسائل واتساب */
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
function printHtml(html,title){
  if(window.JKHNative&&typeof JKHNative.printHtml==='function'){try{JKHNative.printHtml(html,title);return}catch(e){}}
  var f=document.createElement('iframe');f.style.cssText='position:fixed;left:-9999px;width:0;height:0;border:0';document.body.appendChild(f);
  f.contentDocument.open();f.contentDocument.write(html);f.contentDocument.close();
  setTimeout(function(){try{f.contentWindow.focus();f.contentWindow.print()}catch(e){var w=window.open('');w.document.write(html);w.document.close()}setTimeout(function(){f.remove()},4000)},600)}
var ORG='جمعية الخير للجميع';
function pageHost(id){var m=document.querySelector('#app main');if(m&&!$(id))m.insertAdjacentHTML('beforeend','<section id="'+id+'" class="page"></section>');return $(id)}
var ym=function(d){return String(d||'').slice(0,7)};
function prevYm(m){var p=m.split('-');var d=new Date(+p[0],+p[1]-2,1);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')}
function mLabel(m){try{return new Date(m+'-15T12:00:00').toLocaleDateString('ar-EG',{month:'long',year:'numeric'})}catch(e){return m}}

/* ===================== 11) التقرير الشهري ===================== */
function metrics(m){
  var cases=G('cases'),dist=G('distributions'),dons=G('donations'),vols=G('volunteers'),mem=G('memberships');
  var exp=(X().expenses||[]).filter(function(e){return ym(e.date)===m});
  var r={};
  r.newCases=cases.filter(function(c){return ym(c.created)===m}).length;
  r.activeCases=cases.filter(function(c){return c.status==='نشطة'}).length;
  var helped={},cnt=0,seen={};
  dist.forEach(function(d){if(ym(d.date)!==m)return;cnt++;helped[d.caseId||d.caseNo||d.name]=1;if(d.sheetId)seen[d.sheetId]=1});
  (X().sheets||[]).forEach(function(s){if(ym(s.date)!==m)return;(s.rows||[]).forEach(function(x){if(x.received&&!seen[s.id]){cnt++;helped[x.caseId||x.caseNo||x.name]=1}})});
  r.aidCount=cnt;r.helped=Object.keys(helped).length;
  var dm=dons.filter(function(d){return ym(d.date)===m});
  r.donCash=dm.reduce(function(s,d){return s+(+d.amount||0)},0);r.donCount=dm.length;r.donKind=dm.filter(function(d){return !(+d.amount>0)}).length;
  var first={};dons.forEach(function(d){var k=nz(d.donor);if(!k)return;if(!first[k]||d.date<first[k])first[k]=d.date});
  r.newDonors=Object.keys(first).filter(function(k){return ym(first[k])===m}).length;
  r.exp=exp.reduce(function(s,e){return s+(+e.amount||0)},0);
  var by={};exp.forEach(function(e){by[e.cat||'أخرى']=(by[e.cat||'أخرى']||0)+(+e.amount||0)});r.expBy=by;
  r.net=r.donCash-r.exp;
  r.newVols=vols.filter(function(v){return ym(v.date||v.created)===m}).length;
  r.newMem=mem.filter(function(v){return ym(v.date||v.created)===m}).length;
  var byP={};dm.forEach(function(d){if(d.project)byP[d.project]=(byP[d.project]||0)+(+d.amount||0)});r.byProject=byP;
  var late=0;try{(X().aidPlans||[]).forEach(function(p){if(p.active!==false&&window.AID66&&AID66.stateOf(p)[0]==='متأخرة')late++})}catch(e){}r.latePlans=late;
  return r;
}
function delta(a,b){if(!b)return a?'جديد':'—';var p=Math.round((a-b)/b*100);return (p>0?'▲ ':p<0?'▼ ':'')+Math.abs(p)+'%'}
var REP={m:today().slice(0,7)};
function reportHtml(m){
  var a=metrics(m),b=metrics(prevYm(m));
  var rows=[['حالات جديدة','newCases'],['إجمالي الحالات النشطة','activeCases',1],['عدد المساعدات المسلَّمة','aidCount'],['عدد الأسر المستفيدة','helped'],['التبرعات النقدية (ج.م)','donCash'],['عدد التبرعات','donCount'],['تبرعات عينية','donKind'],['متبرعون جدد','newDonors'],['إجمالي المصروفات (ج.م)','exp'],['الصافي (ج.م)','net'],['متطوعون جدد','newVols'],['عضويات جديدة','newMem'],['مساعدات دورية متأخرة','latePlans',1]];
  var css='@page{size:A4;margin:12mm}*{box-sizing:border-box}body{font-family:Tahoma,Arial,sans-serif;color:#111}.h{display:flex;gap:12px;align-items:center;border-bottom:2px solid #16864b;padding-bottom:8px}.h img{width:60px}.h h1{margin:0;color:#16864b;font-size:20px}table{width:100%;border-collapse:collapse;margin:10px 0;font-size:13px}th,td{border:1px solid #999;padding:5px 8px;text-align:right}th{background:#e8f5ee}h3{color:#16864b;margin:14px 0 4px}.sg{margin-top:40px;display:flex;justify-content:space-between}.sg div{width:30%;border-top:1px solid #444;text-align:center;padding-top:4px}';
  var body='<div class="h"><img src="'+E(window.JKH_LOGO||'logo.jpg')+'"><div><h1>'+ORG+'</h1><div>التقرير الشهري لمجلس الإدارة — '+E(mLabel(m))+'</div></div><div style="margin-right:auto;font-size:12px">تاريخ الإصدار: '+today()+'</div></div>'
   +'<h3>ملخص الشهر</h3><table><thead><tr><th>البند</th><th>هذا الشهر</th><th>الشهر السابق</th><th>التغيّر</th></tr></thead><tbody>'+rows.map(function(x){var fm=(x[1]==='donCash'||x[1]==='exp'||x[1]==='net');return '<tr><td>'+x[0]+'</td><td><b>'+N(a[x[1]])+'</b></td><td>'+N(b[x[1]])+'</td><td>'+(x[2]?'—':delta(a[x[1]],b[x[1]]))+'</td></tr>'}).join('')+'</tbody></table>'
   +'<h3>المصروفات حسب البند</h3><table><thead><tr><th>البند</th><th>المبلغ</th></tr></thead><tbody>'+(Object.keys(a.expBy).map(function(k){return '<tr><td>'+E(k)+'</td><td>'+N(a.expBy[k])+'</td></tr>'}).join('')||'<tr><td colspan="2">لا مصروفات</td></tr>')+'</tbody></table>'
   +'<h3>التبرعات المخصصة لحملات</h3><table><thead><tr><th>الحملة</th><th>المبلغ</th></tr></thead><tbody>'+(Object.keys(a.byProject).map(function(k){return '<tr><td>'+E(k)+'</td><td>'+N(a.byProject[k])+'</td></tr>'}).join('')||'<tr><td colspan="2">—</td></tr>')+'</tbody></table>'
   +'<div class="sg"><div>أمين الصندوق</div><div>أمين السر</div><div>رئيس المجلس</div></div>';
  return '<!doctype html><html dir="rtl" lang="ar"><meta charset="utf-8"><title>تقرير '+E(m)+'</title><style>'+css+'</style><body>'+body+'</body></html>';
}
window.renderM68Rep=function(){
  var b=pageHost('m68Rep');if(!b)return;var a=metrics(REP.m),p=metrics(prevYm(REP.m));
  var cards=[['حالات جديدة','newCases'],['أسر مستفيدة','helped'],['تبرعات نقدية','donCash'],['مصروفات','exp'],['الصافي','net'],['متبرعون جدد','newDonors']];
  b.innerHTML='<div class="card"><div class="top"><div><h2>📑 التقرير الشهري لمجلس الإدارة</h2><div class="muted">أرقام الشهر المختار مقارنة بالشهر السابق، جاهزة للطباعة.</div></div></div><div class="toolbar"><label>الشهر <input type="month" id="m68M" value="'+E(REP.m)+'"></label><button class="primary" id="m68P">🖨 طباعة التقرير</button></div>'
   +'<div class="grid">'+cards.map(function(c){return '<div class="stat"><span>'+c[0]+'</span><b>'+N(a[c[1]])+'</b><small>'+delta(a[c[1]],p[c[1]])+' عن الشهر السابق</small></div>'}).join('')+'</div>'
   +'<div style="overflow:auto;margin-top:10px"><table><thead><tr><th>البند المصروف</th><th>المبلغ</th></tr></thead><tbody>'+(Object.keys(a.expBy).map(function(k){return '<tr><td>'+E(k)+'</td><td>'+N(a.expBy[k])+'</td></tr>'}).join('')||'<tr><td colspan="2">لا مصروفات هذا الشهر</td></tr>')+'</tbody></table></div></div>';
  $('m68M').onchange=function(){REP.m=this.value||today().slice(0,7);window.renderM68Rep()};
  $('m68P').onclick=function(){printHtml(reportHtml(REP.m),'تقرير '+REP.m)};
};

/* ===================== 12) الميزانية مقابل الفعلي ===================== */
var BUD={y:String(new Date().getFullYear())};
var CATS=['تشغيل','إيجار','نقل','حملات','مكافآت','مرتبات','أخرى'];
function budgets(){return X().budgets=X().budgets||{}}
function budOf(y){var b=budgets();return b[y]=b[y]||{lines:{},incomeTarget:0}}
function actuals(y){var by={};(X().expenses||[]).forEach(function(e){if(String(e.date||'').slice(0,4)!==y)return;var k=e.cat||'أخرى';by[k]=(by[k]||0)+(+e.amount||0)});return by}
function incomeActual(y){return G('donations').filter(function(d){return String(d.date||'').slice(0,4)===y}).reduce(function(s,d){return s+(+d.amount||0)},0)}
function budState(spent,plan){if(!plan)return spent?['بدون ميزانية','o']:['—',''];var p=spent/plan;return p>=1?['تجاوز','r']:p>=.8?['اقترب','o']:['سليم','']}
function budRows(y){var b=budOf(y),a=actuals(y),cats=CATS.slice();Object.keys(a).concat(Object.keys(b.lines)).forEach(function(k){if(cats.indexOf(k)<0)cats.push(k)});
  return cats.map(function(k){var plan=+b.lines[k]||0,sp=a[k]||0;return {cat:k,plan:plan,spent:sp,left:plan-sp,pct:plan?Math.round(sp/plan*100):0,st:budState(sp,plan)}})}
window.renderM68Bud=function(){
  var b=pageHost('m68Bud');if(!b)return;var y=BUD.y,bd=budOf(y),rows=budRows(y);
  var tp=rows.reduce(function(s,r){return s+r.plan},0),ts=rows.reduce(function(s,r){return s+r.spent},0),inc=incomeActual(y);
  b.innerHTML='<div class="card"><div class="top"><div><h2>💼 الميزانية السنوية مقابل الفعلي</h2><div class="muted">حدد المخطط لكل بند مصروف في السنة، والمصروف الفعلي بيتحسب تلقائيًا من «المصروفات».</div></div></div>'
   +'<div class="toolbar"><label>السنة <input type="number" id="m68Y" value="'+E(y)+'" min="2020" max="2100" style="width:100px"></label><label>المتوقع من التبرعات <input type="number" id="m68I" min="0" value="'+E(bd.incomeTarget||'')+'" style="width:140px"></label><button class="primary" id="m68S">حفظ الميزانية</button><button class="secondary" id="m68P2">🖨 طباعة</button></div>'
   +'<div style="overflow:auto"><table><thead><tr><th>البند</th><th>المخطط</th><th>الفعلي</th><th>المتبقي</th><th>نسبة الصرف</th><th>الحالة</th></tr></thead><tbody>'+rows.map(function(r){return '<tr><td>'+E(r.cat)+'</td><td><input type="number" min="0" data-bl="'+E(r.cat)+'" value="'+(r.plan||'')+'" style="width:110px"></td><td>'+N(r.spent)+'</td><td>'+N(r.left)+'</td><td style="min-width:120px"><div style="background:#e5e7eb;border-radius:8px;height:12px;overflow:hidden"><div style="width:'+Math.min(100,r.pct)+'%;height:100%;background:'+(r.pct>=100?'#b91c1c':r.pct>=80?'#f2a516':'#16864b')+'"></div></div><small>'+r.pct+'%</small></td><td><span class="badge '+r.st[1]+'">'+r.st[0]+'</span></td></tr>'}).join('')
   +'<tr><td><b>الإجمالي</b></td><td><b>'+N(tp)+'</b></td><td><b>'+N(ts)+'</b></td><td><b>'+N(tp-ts)+'</b></td><td>'+(tp?Math.round(ts/tp*100)+'%':'—')+'</td><td></td></tr></tbody></table></div>'
   +'<div style="margin-top:10px"><span class="badge">التبرعات الفعلية: '+N(inc)+' ج.م</span> '+(bd.incomeTarget?'<span class="badge">'+Math.round(inc/bd.incomeTarget*100)+'% من المتوقع ('+N(bd.incomeTarget)+')</span>':'')+'</div></div>';
  $('m68Y').onchange=function(){BUD.y=this.value||y;window.renderM68Bud()};
  $('m68S').onclick=function(){var l={};b.querySelectorAll('[data-bl]').forEach(function(i){var v=+i.value;if(v>0)l[i.dataset.bl]=v});bd.lines=l;bd.incomeTarget=+$('m68I').value||0;persist();tst('تم حفظ الميزانية');window.renderM68Bud()};
  $('m68P2').onclick=function(){
    var css='@page{size:A4;margin:12mm}body{font-family:Tahoma,Arial,sans-serif}table{width:100%;border-collapse:collapse;font-size:13px}th,td{border:1px solid #999;padding:5px 8px;text-align:right}th{background:#e8f5ee}h2{color:#16864b}';
    printHtml('<!doctype html><html dir="rtl"><meta charset="utf-8"><style>'+css+'</style><body><h2>'+ORG+' — الميزانية مقابل الفعلي '+E(y)+'</h2><table><thead><tr><th>البند</th><th>المخطط</th><th>الفعلي</th><th>المتبقي</th><th>%</th><th>الحالة</th></tr></thead><tbody>'+rows.map(function(r){return '<tr><td>'+E(r.cat)+'</td><td>'+N(r.plan)+'</td><td>'+N(r.spent)+'</td><td>'+N(r.left)+'</td><td>'+r.pct+'%</td><td>'+r.st[0]+'</td></tr>'}).join('')+'<tr><th>الإجمالي</th><th>'+N(tp)+'</th><th>'+N(ts)+'</th><th>'+N(tp-ts)+'</th><th></th><th></th></tr></tbody></table></body></html>','ميزانية '+y)};
};

/* ===================== 14) قوالب واتساب ===================== */
var DEF=[
 {k:'delivery',t:'موعد استلام مساعدة',x:'السلام عليكم {الاسم}\nنحيطكم علمًا بأن موعد استلام {المساعدة} يوم {التاريخ}. برجاء الحضور ومعكم البطاقة.\n{الجمعية}'},
 {k:'thanks',t:'شكر متبرع',x:'السلام عليكم {الاسم}\nجزاكم الله خيرًا على تبرعكم{المبلغ} لـ{الجمعية}. تقبل الله منكم وجعله في ميزان حسناتكم.'},
 {k:'visit',t:'موعد زيارة ميدانية',x:'السلام عليكم {الاسم}\nسيقوم الباحث الاجتماعي بزيارتكم يوم {التاريخ}. برجاء التواجد وتجهيز المستندات المطلوبة.\n{الجمعية}'},
 {k:'activity',t:'تذكير بنشاط للمتطوعين',x:'السلام عليكم {الاسم}\nنذكّركم بنشاط «{المساعدة}» يوم {التاريخ}. جزاكم الله خيرًا على مشاركتكم.\n{الجمعية}'},
 {k:'docs',t:'استكمال مستندات',x:'السلام عليكم {الاسم}\nبرجاء استكمال المستندات المطلوبة لملفكم في أقرب وقت لنتمكن من استكمال دراسة الحالة.\n{الجمعية}'}];
function tpls(){var s=X().waTpl=X().waTpl||{};return DEF.map(function(d){return {k:d.k,t:d.t,x:s[d.k]!=null?s[d.k]:d.x}})}
function fill(text,v){v=v||{};return String(text).replace(/\{الاسم\}/g,v.name||'').replace(/\{التاريخ\}/g,v.date||'').replace(/\{المبلغ\}/g,v.amount?' بمبلغ '+N(v.amount)+' ج.م':'').replace(/\{المساعدة\}/g,v.item||'').replace(/\{الجمعية\}/g,ORG)}
function phoneIntl(p){p=String(p||'').replace(/\D/g,'');if(!p)return '';if(p.indexOf('00')===0)p=p.slice(2);else if(p[0]==='0')p='20'+p.slice(1);return p}
function people(){var o=[];G('cases').forEach(function(c){o.push({n:c.name,p:c.phone||c.husbandPhone||c.wifePhone||c.wa||'',t:'حالة'})});
  (X().donors||[]).forEach(function(d){o.push({n:d.name,p:d.phone||'',t:'متبرع'})});G('volunteers').forEach(function(v){o.push({n:v.name,p:v.whatsapp||v.phone||'',t:'متطوع'})});return o}
var TP={sel:'delivery',who:''};
window.renderW68Tpl=function(){
  var b=pageHost('w68Tpl');if(!b)return;var L=tpls(),cur=L.find(function(x){return x.k===TP.sel})||L[0],ppl=people();
  b.innerHTML='<div class="card"><h2>💬 قوالب رسائل واتساب</h2><div class="muted">اكتب القالب مرة وابعته لأي حالة أو متبرع أو متطوع بضغطة. المتغيرات: {الاسم} {التاريخ} {المبلغ} {المساعدة} {الجمعية}</div>'
   +'<div class="toolbar">'+L.map(function(x){return '<button class="'+(x.k===cur.k?'primary':'secondary')+'" data-k="'+x.k+'">'+E(x.t)+'</button>'}).join(' ')+'</div>'
   +'<div class="field full"><label>نص القالب</label><textarea id="w68X" rows="5" style="width:100%">'+E(cur.x)+'</textarea></div><div style="margin:6px 0"><button class="secondary" id="w68Sv">حفظ القالب</button> <button class="secondary" id="w68Rs">استرجاع الأصلي</button></div>'
   +'<h3>إرسال</h3><div class="formgrid"><div class="field"><label>إلى</label><input id="w68W" list="w68L" value="'+E(TP.who)+'" placeholder="اكتب الاسم"><datalist id="w68L">'+ppl.filter(function(p){return p.n}).map(function(p){return '<option value="'+E(p.n)+'">'+E(p.t)+'</option>'}).join('')+'</datalist></div><div class="field"><label>التاريخ</label><input type="date" id="w68D" value="'+today()+'"></div><div class="field"><label>المبلغ (اختياري)</label><input type="number" id="w68A"></div><div class="field"><label>المساعدة / النشاط</label><input id="w68I"></div></div>'
   +'<div class="field full"><label>المعاينة</label><textarea id="w68V" rows="5" style="width:100%" readonly></textarea></div><div id="w68Go"></div></div>';
  var pv=function(){var nm=$('w68W').value.trim();TP.who=nm;var v={name:nm,date:$('w68D').value,amount:+$('w68A').value||0,item:$('w68I').value};$('w68V').value=fill($('w68X').value,v);
    var p=ppl.find(function(z){return nz(z.n)===nz(nm)}),ph=p?phoneIntl(p.p):'';
    $('w68Go').innerHTML=ph?'<a class="primary" style="display:inline-block;padding:9px 14px;border-radius:8px;text-decoration:none;color:#fff" target="_blank" href="https://wa.me/'+ph+'?text='+encodeURIComponent($('w68V').value)+'">📲 فتح واتساب</a>':'<small class="muted">'+(nm?'لا يوجد رقم هاتف مسجل لهذا الاسم':'اختر الشخص لإظهار زر الإرسال')+'</small>'};
  ['w68X','w68W','w68D','w68A','w68I'].forEach(function(i){$(i).oninput=pv});pv();
  b.querySelectorAll('[data-k]').forEach(function(x){x.onclick=function(){TP.sel=x.dataset.k;window.renderW68Tpl()}});
  $('w68Sv').onclick=function(){X().waTpl=X().waTpl||{};X().waTpl[cur.k]=$('w68X').value;persist();tst('تم حفظ القالب')};
  $('w68Rs').onclick=function(){if(X().waTpl)delete X().waTpl[cur.k];persist();window.renderW68Tpl()};
};

/* ===================== 13) بحث موحد ===================== */
function search(q){
  var w=nz(q).split(' ').filter(Boolean);if(!w.length)return [];var hit=function(s){var h=nz(s);return w.every(function(x){return h.indexOf(x)>-1})};var out=[];
  G('cases').forEach(function(c){if(hit([c.name,c.no,c.nid,c.husband,c.wife,c.phone,c.husbandPhone,c.wifePhone,c.address].join(' ')))out.push({g:'حالة',t:c.name,s:'رقم '+c.no+(c.phone?' — '+c.phone:''),go:function(){window.goPage('cases');if(window.openDetail)openDetail(c.id)}})});
  (X().donors||[]).forEach(function(d){if(hit([d.name,d.phone].join(' ')))out.push({g:'متبرع',t:d.name,s:d.phone||'',go:function(){window.goPage('d67Hub');if(window.JKHDon67){JKHDon67.S.tab='st';JKHDon67.S.name=d.name;window.renderD67&&renderD67()}}})});
  G('donations').slice(0,3000).forEach(function(d){if(hit([d.donor,d.receipt,d.no,d.description,d.project].join(' ')))out.push({g:'تبرع',t:d.donor+' — '+N(d.amount)+' ج.م',s:d.date+(d.receipt?' — '+d.receipt:''),go:function(){window.goPage('donations')}})});
  G('volunteers').forEach(function(v){if(hit([v.name,v.phone,v.nid,v.no].join(' ')))out.push({g:'متطوع',t:v.name,s:v.phone||'',go:function(){window.goPage('volunteers')}})});
  (X().sheets||[]).forEach(function(s){if(hit([s.name,s.type].join(' ')))out.push({g:'كشف',t:s.name,s:s.date+' — '+s.status,go:function(){window.goPage('pendingSheets');if(window.Sheets)Sheets.open(s.id)}})});
  G('memberships').forEach(function(m){if(hit([m.name,m.phone].join(' ')))out.push({g:'عضو',t:m.name,s:m.phone||'',go:function(){window.goPage('memberships')}})});
  return out;
}
function openSearch(){
  var old=$('u68Ov');if(old){old.remove();return}
  var o=document.createElement('div');o.id='u68Ov';o.style.cssText='position:fixed;inset:0;background:#0007;z-index:100001;display:flex;justify-content:center;align-items:flex-start;padding:8vh 12px';
  o.innerHTML='<div style="background:#fff;border-radius:14px;width:100%;max-width:620px;direction:rtl;padding:14px;max-height:80vh;display:flex;flex-direction:column"><input id="u68Q" placeholder="🔍 ابحث في كل البرنامج: اسم، رقم قومي، هاتف، إيصال…" style="width:100%;font-size:16px;padding:10px"><div id="u68R" style="overflow:auto;margin-top:8px"></div><small class="muted" style="margin-top:6px">Esc للإغلاق</small></div>';
  document.body.appendChild(o);var q=$('u68Q');q.focus();
  var draw=function(){var r=search(q.value),R=$('u68R');if(!q.value.trim()){R.innerHTML='';return}
    R.innerHTML=r.length?r.slice(0,60).map(function(x,i){return '<div data-i="'+i+'" style="padding:8px;border-bottom:1px solid #eee;cursor:pointer"><span class="badge">'+x.g+'</span> <b>'+E(x.t)+'</b><br><small class="muted">'+E(x.s)+'</small></div>'}).join('')+(r.length>60?'<div class="muted" style="padding:6px">…ومزيد من النتائج، دقّق البحث</div>':''):'<div class="empty">لا نتائج</div>';
    R.querySelectorAll('[data-i]').forEach(function(d){d.onclick=function(){var x=r[+d.dataset.i];o.remove();try{x.go()}catch(e){}}})};
  q.oninput=draw;o.onclick=function(e){if(e.target===o)o.remove()};
}
function initSearch(){
  document.addEventListener('keydown',function(e){if((e.ctrlKey||e.metaKey)&&String(e.key).toLowerCase()==='k'){var a=$('app');if(a&&a.classList.contains('show')){e.preventDefault();openSearch()}}if(e.key==='Escape'){var o=$('u68Ov');if(o)o.remove()}});
  var mk=function(){if($('u68Btn')||!$('app')||!$('app').classList.contains('show'))return;var b=document.createElement('button');b.id='u68Btn';b.type='button';b.title='بحث شامل (Ctrl+K)';b.textContent='🔍';b.style.cssText='position:fixed;bottom:14px;left:70px;z-index:9000;width:48px;height:48px;border-radius:50%;border:0;background:#16864b;color:#fff;font-size:20px;box-shadow:0 2px 8px #0004;cursor:pointer';b.onclick=openSearch;document.body.appendChild(b)};
  new MutationObserver(mk).observe(document.body,{attributes:true,subtree:true,attributeFilter:['class'],childList:true});mk();
}
window.JKH68={metrics:metrics,reportHtml:reportHtml,budRows:budRows,search:search,fill:fill,tpls:tpls,openSearch:openSearch,REP:REP,BUD:BUD};
function init(){['m68Rep','m68Bud','w68Tpl'].forEach(pageHost);initSearch()}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',function(){setTimeout(init,0)});else setTimeout(init,0);
})();
