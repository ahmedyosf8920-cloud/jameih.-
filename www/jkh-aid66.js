/* v66 — (1) درجة احتياج الحالة  (2) المساعدات الدورية  (3) تاريخ مساعدات الحالة + تنبيه الازدواج */
(function(){
'use strict';
var $=function(i){return document.getElementById(i)};
var E=function(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})};
var X=function(){window.EXTRA=window.EXTRA||{};return window.EXTRA};
var uid=function(){return (crypto.randomUUID&&crypto.randomUUID())||String(Date.now())+Math.random()};
var today=function(){return new Date().toLocaleDateString('en-CA')};
var num=function(v){var n=parseFloat(String(v==null?'':v).replace(/[٠-٩]/g,function(c){return '٠١٢٣٤٥٦٧٨٩'.indexOf(c)}).replace(/[^\d.]/g,''));return isNaN(n)?null:n};
function addMonths(iso,n){var d=new Date(iso+'T12:00:00');d.setMonth(d.getMonth()+n);return d.toLocaleDateString('en-CA')}
function monthLabel(iso){try{return new Date(iso+'T12:00:00').toLocaleDateString('ar-EG',{month:'long',year:'numeric'})}catch(e){return iso}}
function tst(m){try{if(typeof window.tst==='function')return window.tst(m)}catch(e){}try{if(typeof toast==='function')return toast(m)}catch(e){}}
function persist(){try{if(typeof save==='function')save()}catch(e){}}

/* ===================== 1) درجة الاحتياج ===================== */
var LEVELS=[[70,'حرجة','#b91c1c'],[50,'عالية','#c2410c'],[30,'متوسطة','#a16207'],[0,'منخفضة','#15803d']];
function level(s){for(var i=0;i<LEVELS.length;i++)if(s>=LEVELS[i][0])return LEVELS[i];return LEVELS[3]}
function members(c){var m=num(c&&c.members);if(!m||m<1)m=((c&&c.family)||[]).length+1;return Math.max(1,Math.round(m))}
function calc(c){
  var a=c&&c.assess;if(!a)return null;var b=[],n=members(c);
  var inc=num(a.income),pts,why;
  if(inc==null){pts=12;why='الدخل غير مسجل (نقاط افتراضية)'}
  else{var pc=inc/n;pts=pc<=300?30:pc<=500?24:pc<=800?16:pc<=1200?8:0;why='دخل الفرد '+Math.round(pc)+' ج/شهر'}
  b.push(['الدخل',pts,30,why]);
  var rent=num(a.rent),h=a.house||'ملك';
  pts=h==='ملك'?0:h==='بلا مسكن مستقر'?10:h==='إيواء عند أقارب'?6:(rent&&inc?(rent/inc>=.5?10:rent/inc>=.3?7:4):5);
  b.push(['السكن',pts,10,h+(h==='إيجار'&&rent?' — إيجار '+rent+' ج':'')]);
  var ill=Math.max(0,num(a.ill)||0),dis=Math.max(0,num(a.dis)||0);
  b.push(['الأمراض المزمنة',Math.min(15,ill*5),15,ill+' حالة']);
  b.push(['الإعاقة',Math.min(10,dis*5),10,dis+' حالة']);
  var orph=Math.max(0,num(a.orph)||0),stud=Math.max(0,num(a.stud)||0),wid=/أرمل|مطلق/.test(String(c.social||''));
  b.push(['الأيتام',Math.min(9,orph*3),9,orph+' يتيم']);
  b.push(['المعيل (أرملة/مطلقة)',wid?8:0,8,String(c.social||'—')]);
  b.push(['طلاب في التعليم',Math.min(3,stud),3,stud+' طالب']);
  b.push(['عدد الأفراد',n>=8?10:n>=6?8:n>=4?5:n>=3?3:0,10,n+' فرد']);
  var debt=num(a.debt)||0;b.push(['الديون',debt>=10000?5:debt>=3000?3:debt>0?1:0,5,debt?debt+' ج':'لا ديون']);
  var t=Math.min(100,b.reduce(function(s,x){return s+x[1]},0)),lv=level(t);
  return {score:t,level:lv[1],color:lv[2],parts:b};
}
function badge(c){var r=calc(c);if(!r)return '';return ' <span class="badge" style="background:'+r.color+';color:#fff" title="درجة الاحتياج">'+r.score+' • '+r.level+'</span>'}
var A66={sortOn:false,levelF:''};
function okFilter(c){var f=A66.levelF;if(!f)return true;var r=calc(c);if(f==='none')return !r;return !!r&&r.level===f}
function sortCases(a){if(!A66.sortOn)return a;return a.slice().sort(function(x,y){var p=calc(x),q=calc(y);return (q?q.score:-1)-(p?p.score:-1)})}
function mountFilter(){
  if($('a66f')||!$('pf'))return;
  var w=document.createElement('span');w.style.cssText='display:inline-flex;gap:6px;align-items:center;margin:0 4px';
  w.innerHTML='<select id="a66f" title="درجة الاحتياج"><option value="">كل درجات الاحتياج</option><option>حرجة</option><option>عالية</option><option>متوسطة</option><option>منخفضة</option><option value="none">غير مقيّمة</option></select><label style="white-space:nowrap"><input type="checkbox" id="a66sort" style="width:auto"> الأحوج أولًا</label>';
  $('pf').parentNode.insertBefore(w,$('pf').nextSibling);
  $('a66f').onchange=function(){A66.levelF=this.value;if(window.renderCases)renderCases()};
  $("a66sort").onchange=function(){A66.sortOn=this.checked;if(window.renderCases)renderCases()};
}

/* ===================== 3) تاريخ المساعدات ===================== */
function history(c){
  var out=[],seenSheets={};
  (typeof distributions!=='undefined'?distributions:[]).forEach(function(d){
    var mine=d.caseId?d.caseId===c.id:(d.caseNo!==''&&d.caseNo!=null?String(d.caseNo)===String(c.no):d.name===c.name);
    if(!mine)return;if(d.sheetId)seenSheets[d.sheetId]=1;
    out.push({date:d.date||'',type:d.type||'',qty:d.qty||'',src:d.receipt||'توزيع',sheetId:d.sheetId||''});
  });
  (X().sheets||[]).forEach(function(sh){(sh.rows||[]).forEach(function(r){
    if(r.caseId===c.id&&r.received&&!seenSheets[sh.id])out.push({date:sh.date||'',type:sh.type||'',qty:r.qty||'',src:'كشف: '+sh.name,sheetId:sh.id})})});
  (c.aid||[]).forEach(function(a){out.push({date:a.date||'',type:a.type||'',qty:a.amount?a.amount+' ج.م':'',src:'سجل الحالة'+(a.by?' — '+a.by:''),sheetId:''})});
  out.sort(function(x,y){return String(y.date).localeCompare(String(x.date))});
  return out;
}
function daysBetween(a,b){return Math.round((new Date(b+'T12:00:00')-new Date(a+'T12:00:00'))/86400000)}
function recentSame(c,type,refDate,days,exceptSheet){
  type=String(type||'').trim();if(!type)return null;
  var h=history(c).filter(function(e){return String(e.type).trim()===type&&e.date&&e.sheetId!==exceptSheet});
  for(var i=0;i<h.length;i++){var d=daysBetween(h[i].date,refDate||today());if(d>=0&&d<=days)return h[i]}
  return null;
}
function renderHist(c,box){
  var h=history(c),by={};h.forEach(function(e){by[e.type||'—']=(by[e.type||'—']||0)+1});
  var warn='';var ty=Object.keys(by);
  ty.forEach(function(t){var r=recentSame(c,t,today(),30);if(r)warn+='<div class="badge o" style="display:block;margin:4px 0;padding:6px 8px">⚠ استلمت «'+E(t)+'» بتاريخ '+E(r.date)+' (خلال آخر 30 يوم)</div>'});
  box.innerHTML='<div class="card"><h2>🧾 تاريخ المساعدات ('+h.length+')</h2>'
   +(h.length?'<div class="muted" style="margin-bottom:6px">'+ty.map(function(t){return '<span class="badge">'+E(t)+': '+by[t]+'</span>'}).join(' ')+'</div>':'')+warn
   +(h.length?'<div style="overflow:auto"><table><thead><tr><th>التاريخ</th><th>النوع</th><th>الكمية / المبلغ</th><th>المصدر</th></tr></thead><tbody>'+h.map(function(e){return '<tr><td>'+E(e.date)+'</td><td>'+E(e.type)+'</td><td>'+E(e.qty)+'</td><td>'+E(e.src)+'</td></tr>'}).join('')+'</tbody></table></div>':'<div class="empty">لا توجد مساعدات مسجلة لهذه الحالة.</div>')+'</div>';
}

/* ===================== تبويبات ملف الحالة ===================== */
var HOUSE=['ملك','إيجار','إيواء عند أقارب','بلا مسكن مستقر'];
function renderAss(c,box){
  var a=c.assess||{},r=calc(c);
  var f=function(k,l,t,ph){return '<div class="field"><label>'+l+'</label><input data-a="'+k+'" type="'+(t||'number')+'" min="0" value="'+E(a[k]==null?'':a[k])+'" placeholder="'+(ph||'')+'"></div>'};
  box.innerHTML='<div class="card"><h2>📊 تقييم الاحتياج</h2><div class="muted">درجة من 100 تساعد في ترتيب الأولوية. تُحسب بقواعد ثابتة معروضة تحت — وتبقى قرارًا للباحث في النهاية.</div>'
   +'<div id="a66Res" style="margin:10px 0"></div>'
   +'<div class="formgrid">'+f('income','إجمالي دخل الأسرة الشهري (ج)','number','مثال 1500')+f('rent','الإيجار الشهري (ج)')
   +'<div class="field"><label>السكن</label><select data-a="house">'+HOUSE.map(function(x){return '<option'+((a.house||'ملك')===x?' selected':'')+'>'+x+'</option>'}).join('')+'</select></div>'
   +f('ill','عدد المصابين بأمراض مزمنة')+f('dis','عدد ذوي الإعاقة')+f('orph','عدد الأيتام')+f('stud','عدد الطلاب')+f('debt','إجمالي الديون (ج)')
   +'<div class="field full"><label>ملاحظات التقييم</label><input data-a="note" type="text" value="'+E(a.note||'')+'"></div></div>'
   +'<button class="primary" id="a66Save">حفظ التقييم</button>'+(a.date?' <small class="muted">آخر تقييم: '+E(a.date)+(a.by?' — '+E(a.by):'')+'</small>':'')+'</div>';
  function show(tmp){
    var rr=calc(tmp),res=$('a66Res');
    if(!rr){res.innerHTML='<div class="empty">لم يُقيَّم بعد.</div>';return}
    res.innerHTML='<div style="display:flex;align-items:center;gap:12px;flex-wrap:wrap"><div style="font-size:34px;font-weight:800;color:'+rr.color+'">'+rr.score+'<small style="font-size:14px">/100</small></div><span class="badge" style="background:'+rr.color+';color:#fff;font-size:14px">'+rr.level+'</span></div>'
     +'<div style="overflow:auto"><table><tbody>'+rr.parts.map(function(p){return '<tr><td>'+E(p[0])+'</td><td><b>'+p[1]+'</b> / '+p[2]+'</td><td><small>'+E(p[3])+'</small></td></tr>'}).join('')+'</tbody></table></div>';
  }
  function read(){var o={};box.querySelectorAll('[data-a]').forEach(function(i){o[i.dataset.a]=i.value.trim()});return o}
  function temp(){var t=Object.assign({},c);t.assess=read();return t}
  show(c.assess?c:temp());
  box.querySelectorAll('[data-a]').forEach(function(i){i.oninput=i.onchange=function(){show(temp())}});
  $('a66Save').onclick=function(){var o=read();o.date=today();o.by=(typeof session!=='undefined'&&session&&session.name)||'';c.assess=o;persist();tst('تم حفظ التقييم');if(window.renderCases)renderCases();renderAss(c,box)};
}
function ensureTabs(){
  var tabs=$('dtabs');if(!tabs||$('a66s'))return;
  var mk=function(id,label){var b=document.createElement('button');b.type='button';b.textContent=label;b.onclick=function(){dt(id,b)};tabs.appendChild(b);var p=document.createElement('div');p.id=id;p.className='hidden';$('visits').parentNode.appendChild(p)};
  mk('a66s','التقييم');mk('a66h','تاريخ المساعدات');
}
function refreshTabs(){
  ensureTabs();var c=window.current||(typeof current!=='undefined'?current:null);if(!c||!$('a66s'))return;
  renderAss(c,$('a66s'));renderHist(c,$('a66h'));
}

/* ===================== تنبيه الازدواج عند اعتماد كشف ===================== */
function hookConfirm(){
  if(!window.Sheets||!Sheets.confirm||Sheets.confirm.__a66)return;
  var orig=Sheets.confirm,w=function(id){
    try{
      var x=(X().sheets||[]).find(function(z){return z.id===id});
      if(x&&x.type){var dups=[];
        x.rows.forEach(function(r,i){var cb=$('shr'+i);if(!cb||cb.disabled||!cb.checked||r.received)return;
          var c=r.caseId&&(typeof cases!=='undefined'?cases.find(function(z){return z.id===r.caseId}):null);if(!c)return;
          var h=recentSame(c,x.type,x.date||today(),30,x.id);if(h)dups.push((r.caseName||r.name)+' — آخر استلام '+h.date)});
        if(dups.length&&!window.confirm('⚠ '+dups.length+' حالة استلمت نفس نوع المساعدة («'+x.type+'») خلال آخر 30 يوم:\n\n'+dups.slice(0,12).join('\n')+(dups.length>12?'\n… وغيرهم':'')+'\n\nهل تريد المتابعة واعتماد الاستلام؟'))return;
      }
    }catch(e){}
    return orig.apply(this,arguments);
  };
  w.__a66=1;Sheets.confirm=w;
}

/* ===================== 2) المساعدات الدورية ===================== */
var AIDS=['مساعدة شهرية','مساعدة مالية','مواد غذائية','علاج','أدوية','إيجار','كهرباء / مياه','تعليم','ملابس','أخرى'];
var PL=function(){return X().aidPlans=X().aidPlans||[]};
var ST={editId:null,q:''};
function caseOf(id){return (typeof cases!=='undefined'?cases:[]).find(function(c){return c.id===id})}
function lastOf(p){var c=caseOf(p.caseId);if(!c)return null;var h=history(c).filter(function(e){return String(e.type).trim()===String(p.item).trim()&&e.date});return h.length?h[0].date:null}
function dueOf(p){var l=lastOf(p);return l?addMonths(l,+p.every||1):(p.start||today())}
function stateOf(p){
  var d=dueOf(p),t=today(),eom=new Date();eom=new Date(eom.getFullYear(),eom.getMonth()+1,0).toLocaleDateString('en-CA');
  if(d<t)return ['متأخرة','o',d];if(d<=eom)return ['مستحقة هذا الشهر','',d];return ['قادمة','',d];
}
function boot(){var m=document.querySelector('#app main');if(m&&!$('a66Plans'))m.insertAdjacentHTML('beforeend','<section id="a66Plans" class="page"></section>')}
function makeSheet(items){
  var groups={};items.forEach(function(p){(groups[p.item]=groups[p.item]||[]).push(p)});
  var made=[],mnow=today().slice(0,7);
  Object.keys(groups).forEach(function(item){
    var rows=[];groups[item].forEach(function(p){var c=caseOf(p.caseId);if(!c)return;
      var q=p.qty?(p.qty+(p.unit?' '+p.unit:'')):'';
      rows.push({caseId:c.id,caseNo:c.no,caseName:c.name,name:c.name,husband:c.husband||'',wife:c.wife||'',husbandNid:c.husbandNid||'',wifeNid:c.wifeNid||'',nid:c.nid||'',phones:[c.phone,c.husbandPhone,c.wifePhone].filter(Boolean),phone:c.phone||'',address:c.address||'',members:c.members||'',social:c.social||'',fileStatus:c.fileStatus||'',qty:q,received:false,inserted:false,planId:p.id})});
    if(!rows.length)return;
    var sh={id:uid(),name:'مساعدات دورية — '+item+' — '+monthLabel(today()),date:today(),type:item,qty:'',note:'كشف مولَّد من المساعدات الدورية',kind:'gen',kidFrom:null,kidTo:null,status:'تحت التسليم',rows:rows,addToDist:true};
    (X().sheets=X().sheets||[]).unshift(sh);groups[item].forEach(function(p){p.lastSheet={id:sh.id,month:mnow}});made.push(sh);
  });
  persist();if(window.renderSheets)try{renderSheets()}catch(e){}
  return made;
}
function pagePlans(){
  boot();var b=$('a66Plans');if(!b)return;
  var list=PL(),ed=list.find(function(p){return p.id===ST.editId})||{},cs=(typeof cases!=='undefined'?cases:[]);
  var q=(ST.q||'').trim().toLowerCase();
  var rows=list.map(function(p){var c=caseOf(p.caseId),s=stateOf(p);return {p:p,c:c,s:s}}).filter(function(r){return !q||((r.c&&r.c.name||'')+' '+(r.c&&r.c.no||'')+' '+r.p.item).toLowerCase().indexOf(q)>-1});
  var dueN=rows.filter(function(r){return r.p.active!==false&&r.s[0]!=='قادمة'}).length;
  b.innerHTML='<div class="card"><div class="top"><div><h2>🔁 المساعدات الدورية</h2><div class="muted">حالات تستلم مساعدة متكررة (شهريًا أو كل عدة شهور). البرنامج يحسب الموعد القادم من آخر استلام مسجل ويطلّع كشفًا جاهزًا بالمستحقين.</div></div></div>'
   +'<form id="a66F" class="formgrid" style="margin-top:10px"><div class="field"><label>الحالة *</label><input name="case" list="a66Cs" required placeholder="اكتب الاسم أو رقم الحالة" value="'+E(ed.caseId?((caseOf(ed.caseId)||{}).no+' — '+(caseOf(ed.caseId)||{}).name):'')+'"><datalist id="a66Cs">'+cs.map(function(c){return '<option value="'+E(c.no+' — '+c.name)+'">'}).join('')+'</datalist></div>'
   +'<div class="field"><label>نوع المساعدة *</label><select name="item">'+AIDS.map(function(x){return '<option'+((ed.item||'مساعدة شهرية')===x?' selected':'')+'>'+x+'</option>'}).join('')+'</select></div>'
   +'<div class="field"><label>الكمية / المبلغ</label><input name="qty" value="'+E(ed.qty||'')+'" placeholder="مثال 500"></div><div class="field"><label>الوحدة</label><input name="unit" value="'+E(ed.unit||'')+'" placeholder="جنيه / كرتونة"></div>'
   +'<div class="field"><label>التكرار كل (شهر) *</label><select name="every">'+[1,2,3,4,6,12].map(function(n){return '<option value="'+n+'"'+((+ed.every||1)===n?' selected':'')+'>'+(n===1?'كل شهر':'كل '+n+' شهور')+'</option>'}).join('')+'</select></div>'
   +'<div class="field"><label>أول موعد (لو لم تُسجَّل مساعدة سابقة)</label><input type="date" name="start" value="'+E(ed.start||today())+'"></div>'
   +'<div class="field full"><label>ملاحظات</label><input name="note" value="'+E(ed.note||'')+'"></div>'
   +'<div class="field full"><button class="primary" type="submit">'+(ed.id?'حفظ التعديل':'＋ إضافة للمساعدات الدورية')+'</button> '+(ed.id?'<button class="secondary" type="button" id="a66Cx">إلغاء</button>':'')+'</div></form></div>'
   +'<div class="card"><div class="toolbar"><input id="a66Q" placeholder="بحث…" value="'+E(ST.q)+'" style="max-width:220px"><button class="primary" id="a66Gen">📋 إنشاء كشف بالمستحقين ('+dueN+')</button></div>'
   +(rows.length?'<div style="overflow:auto"><table><thead><tr><th>الحالة</th><th>المساعدة</th><th>التكرار</th><th>آخر استلام</th><th>الموعد القادم</th><th>الوضع</th><th>إجراءات</th></tr></thead><tbody>'
     +rows.map(function(r){var p=r.p,c=r.c;return '<tr'+(p.active===false?' style="opacity:.55"':'')+'><td><b>'+E(c?c.name:'(محذوفة)')+'</b><br><small>'+E(c?c.no:'')+'</small></td><td>'+E(p.item)+'<br><small>'+E((p.qty||'')+' '+(p.unit||''))+'</small></td><td>'+(+p.every===1?'كل شهر':'كل '+p.every+' شهور')+'</td><td>'+E(lastOf(p)||'—')+'</td><td>'+E(r.s[2])+'</td><td><span class="badge '+r.s[1]+'">'+(p.active===false?'موقوفة':r.s[0])+'</span></td>'
       +'<td><button class="secondary" data-ed="'+p.id+'">تعديل</button> <button class="secondary" data-tg="'+p.id+'">'+(p.active===false?'تفعيل':'إيقاف')+'</button> <button class="danger" data-dl="'+p.id+'">حذف</button></td></tr>'}).join('')+'</tbody></table></div>':'<div class="empty">لا توجد مساعدات دورية بعد.</div>')+'</div>';
  $('a66F').onsubmit=function(ev){ev.preventDefault();var f=ev.target.elements,v=f.case.value.trim(),no=v.split(' — ')[0];
    var c=cs.find(function(x){return String(x.no)===no})||cs.find(function(x){return (x.no+' — '+x.name)===v})||cs.find(function(x){return x.name===v});
    if(!c){alert('اختر الحالة من القائمة المقترحة.');return}
    var o={id:ed.id||uid(),caseId:c.id,item:f.item.value,qty:f.qty.value.trim(),unit:f.unit.value.trim(),every:+f.every.value,start:f.start.value||today(),note:f.note.value.trim(),active:ed.active!==false};
    if(ed.id)Object.assign(ed,o);else PL().push(o);ST.editId=null;persist();tst('تم الحفظ');pagePlans()};
  if($('a66Cx'))$('a66Cx').onclick=function(){ST.editId=null;pagePlans()};
  $('a66Q').oninput=function(){ST.q=this.value;var p=this.selectionStart;pagePlans();var n=$('a66Q');n.focus();try{n.setSelectionRange(p,p)}catch(e){}};
  $('a66Gen').onclick=function(){
    var mnow=today().slice(0,7);
    var items=PL().filter(function(p){if(p.active===false)return false;if(stateOf(p)[0]==='قادمة')return false;if(p.lastSheet&&p.lastSheet.month===mnow){var sh=(X().sheets||[]).find(function(z){return z.id===p.lastSheet.id});if(sh&&sh.status!=='تم التسليم')return false}return true});
    if(!items.length){alert('لا يوجد مستحقون الآن، أو تم إنشاء كشف هذا الشهر لهم بالفعل.');return}
    var made=makeSheet(items);tst('تم إنشاء '+made.length+' كشف — ستجده في «كشوفات تحت التسليم»');pagePlans()};
  b.querySelectorAll('[data-ed]').forEach(function(x){x.onclick=function(){ST.editId=x.dataset.ed;pagePlans();b.scrollIntoView()}});
  b.querySelectorAll('[data-tg]').forEach(function(x){x.onclick=function(){var p=PL().find(function(z){return z.id===x.dataset.tg});if(p){p.active=p.active===false;persist();pagePlans()}}});
  b.querySelectorAll('[data-dl]').forEach(function(x){x.onclick=function(){if(!confirm('حذف هذه المساعدة الدورية؟ (لا يمس الكشوف أو السجل)'))return;X().aidPlans=PL().filter(function(z){return z.id!==x.dataset.dl});persist();pagePlans()}});
}


/* ===================== 4) صرف من المخزن لكشف مُسلَّم ===================== */
function sheetOf(id){return (X().sheets||[]).find(function(z){return z.id===id})}
function receivedQty(x){var rs=(x.rows||[]).filter(function(r){return r.received});var sum=0,any=false;rs.forEach(function(r){var n=num(r.qty);if(n!=null){sum+=n;any=true}});
  if(!any){var q=num(x.qty);sum=q!=null?q*rs.length:rs.length}return {n:rs.length,qty:sum}}
function stockAsk(id){
  var x=sheetOf(id);if(!x)return;
  if(x.stockIssue){alert('تم صرف هذا الكشف من المخزن بالفعل — حركة '+x.stockIssue.no+' ('+x.stockIssue.qty+' '+(x.stockIssue.unit||'')+')');return}
  var rc=receivedQty(x);if(!rc.n){alert('لا يوجد مستلمون في هذا الكشف بعد. سجّل الاستلام أولًا.');return}
  if(typeof window.JKHRpc!=='function'){alert('الاتصال بقاعدة البيانات غير جاهز');return}
  window.JKHRpc('fin_stock_lists').then(function(L){
    var old=$('a66Ov');if(old)old.remove();
    var o=document.createElement('div');o.id='a66Ov';o.style.cssText='position:fixed;inset:0;background:#0007;z-index:100000;display:flex;align-items:center;justify-content:center;padding:12px';
    var whs=(L.warehouses||[]).filter(function(w){return w.active}),its=(L.items||[]).filter(function(i){return i.active});
    o.innerHTML='<div style="background:#fff;border-radius:14px;padding:18px;max-width:440px;width:100%;direction:rtl;max-height:90vh;overflow:auto"><h3 style="margin:0 0 8px">📦 صرف من المخزن</h3><div class="muted" style="margin-bottom:10px">كشف: <b>'+E(x.name)+'</b> — المستلمون '+rc.n+'. سيُسجَّل «صرف» واحد بالإجمالي، ولا يمكن تكراره لنفس الكشف.</div>'
     +'<div class="field"><label>المخزن</label><select id="a66W">'+whs.map(function(w){return '<option value="'+E(w.code)+'">'+E(w.name)+'</option>'}).join('')+'</select></div>'
     +'<div class="field"><label>الصنف</label><select id="a66I">'+its.map(function(i){return '<option value="'+E(i.code)+'" data-u="'+E(i.unit||'')+'">'+E(i.name+(i.unit?' ('+i.unit+')':''))+'</option>'}).join('')+'</select></div>'
     +'<div class="field"><label>الكمية المصروفة (محسوبة من الكشف، عدّلها لو لزم)</label><input id="a66Q2" type="number" step="0.001" min="0.001" value="'+rc.qty+'"></div>'
     +'<div style="display:flex;gap:8px;margin-top:12px"><button class="primary" id="a66Go">تسجيل الصرف</button><button class="secondary" id="a66No">إلغاء</button></div></div>';
    document.body.appendChild(o);$('a66No').onclick=function(){o.remove()};
    if(!whs.length||!its.length){alert('لا توجد مخازن أو أصناف مفعّلة. أنشئها من قسم المخازن أولًا.');o.remove();return}
    var busy=false;$('a66Go').onclick=function(){
      if(busy)return;var q=num($('a66Q2').value);if(!q||q<=0){alert('أدخل كمية صحيحة');return}
      busy=true;var sel=$('a66I'),unit=sel.options[sel.selectedIndex].getAttribute('data-u')||'';
      window.JKHRpc('fin_stock_move',{p_kind:'issue',p_date:x.date||today(),p_wh:$('a66W').value,p_item:sel.value,p_qty:q,p_cost:0,p_to_wh:null,p_source:null,p_ref:'كشف توزيع: '+x.name,p_batch:null,p_expiry:null,p_note:'صرف تلقائي من كشف '+x.name+' ('+rc.n+' مستلم)',p_client_key:'sheet-'+x.id}).then(function(r){
        x.stockIssue={no:(r&&r.move_no)||'',qty:q,unit:unit,item:sel.value,wh:$('a66W').value,date:today(),by:(typeof session!=='undefined'&&session&&session.name)||''};persist();o.remove();tst('تم صرف '+q+' '+unit+' من المخزن'+(r&&r.balance!=null?' — الرصيد الآن '+r.balance:''));if(window.renderSheets)try{renderSheets()}catch(e){}
      }).catch(function(e){busy=false;alert('لم يتم الصرف: '+String((e&&(e.message||e.details))||e).replace(/^.*?:\s*(?=[؀-ۿ])/,''))});
    };
  }).catch(function(e){alert('تعذر تحميل المخازن: '+String((e&&e.message)||e))});
}
function decorateStock(){
  var add=function(host,label){host.querySelectorAll('button[onclick^="Sheets.print("]').forEach(function(b){
    if(b.parentNode.querySelector('[data-a66k]'))return;var id=(b.getAttribute('onclick').match(/'([^']+)'/)||[])[1],x=id&&sheetOf(id);if(!x)return;
    var n=document.createElement('button');n.className='secondary';n.setAttribute('data-a66k',id);n.textContent=x.stockIssue?'📦 صُرف ('+x.stockIssue.no+')':label;n.onclick=function(){stockAsk(id)};
    b.parentNode.appendChild(document.createTextNode(' '));b.parentNode.appendChild(n)})};
  var t=$('sheetsTable');if(t)add(t,'📦 صرف من المخزن');var ov=$('shOv');if(ov)add(ov,'📦 صرف من المخزن');
}
A66.stockAsk=stockAsk;A66.receivedQty=receivedQty;

/* ===================== ربط ===================== */
window.renderA66Plans=pagePlans;
window.AID66=A66;A66.calc=calc;A66.badge=badge;A66.ok=okFilter;A66.sort=sortCases;A66.history=history;A66.recentSame=recentSame;A66.stateOf=stateOf;A66.makeSheet=makeSheet;A66.dueOf=dueOf;A66.level=level;
function init(){
  var rd=window.renderDetail;
  if(typeof rd==='function'&&!rd.__a66){var w=function(){var r=rd.apply(this,arguments);try{refreshTabs()}catch(e){}return r};w.__a66=1;window.renderDetail=w;try{renderDetail=w}catch(e){}}
  var rc=window.renderCases;
  if(typeof rc==='function'&&!rc.__a66){var w2=function(){var r=rc.apply(this,arguments);try{mountFilter()}catch(e){}return r};w2.__a66=1;window.renderCases=w2;try{renderCases=w2}catch(e){}}
  hookConfirm();mountFilter();boot();
  new MutationObserver(function(){hookConfirm();mountFilter();try{decorateStock()}catch(e){}}).observe(document.body,{childList:true,subtree:true});
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',function(){setTimeout(init,0)});else setTimeout(init,0);
})();
