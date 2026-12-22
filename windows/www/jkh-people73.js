/* v73 — (1) تعبئة تلقائية من الرقم القومي  (2) ربط أقارب الحالات + تنبيه تكرار المساعدة
         (3) مهام ورسائل داخلية بين الموظفين  (4) قصص نجاح بموافقة موثقة */
(function(){
'use strict';
var $=function(i){return document.getElementById(i)};
var E=function(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})};
var X=function(){window.EXTRA=window.EXTRA||{};return window.EXTRA};
var uid=function(){return (crypto.randomUUID&&crypto.randomUUID())||String(Date.now())+Math.random()};
var today=function(){return new Date().toLocaleDateString('en-CA')};
function CS(){try{return typeof cases!=='undefined'?cases:[]}catch(e){return []}}
function DS(){try{return typeof distributions!=='undefined'?distributions:[]}catch(e){return []}}
function US(){try{return typeof users!=='undefined'?users:[]}catch(e){return []}}
function tst(m){try{if(typeof window.tst==='function')return window.tst(m)}catch(e){}try{if(typeof toast==='function')return toast(m)}catch(e){}}
function persist(){try{if(typeof save==='function')save()}catch(e){}}
function who(){try{return (typeof session!=='undefined'&&session&&session.name)||''}catch(e){return ''}}
function host(id){var m=document.querySelector('#app main');if(m&&!$(id))m.insertAdjacentHTML('beforeend','<section id="'+id+'" class="page"></section>');return $(id)}
function printHtml(html,title){
  if(window.JKHNative&&typeof JKHNative.printHtml==='function'){try{JKHNative.printHtml(html,title);return}catch(e){}}
  var f=document.createElement('iframe');f.style.cssText='position:fixed;left:-9999px;width:0;height:0;border:0';document.body.appendChild(f);
  f.contentDocument.open();f.contentDocument.write(html);f.contentDocument.close();
  setTimeout(function(){try{f.contentWindow.focus();f.contentWindow.print()}catch(e){var w=window.open('');w.document.write(html);w.document.close()}setTimeout(function(){f.remove()},4000)},600)}
function overlay(html,id,w){var old=$(id);if(old)old.remove();var o=document.createElement('div');o.id=id;o.style.cssText='position:fixed;inset:0;background:#0008;z-index:100002;display:flex;justify-content:center;align-items:flex-start;padding:4vh 10px;overflow:auto';
  o.innerHTML='<div style="background:#fff;border-radius:14px;width:100%;max-width:'+(w||600)+'px;direction:rtl;padding:14px;margin:auto 0">'+html+'</div>';document.body.appendChild(o);return o}
var ORG='جمعية الخير للجميع';
var dig=function(v){return String(v||'').replace(/[٠-٩]/g,function(x){return '٠١٢٣٤٥٦٧٨٩'.indexOf(x)}).replace(/\D/g,'')};

/* ===== 1) الرقم القومي ===== */
var GOV={'01':'القاهرة','02':'الإسكندرية','03':'بورسعيد','04':'السويس','11':'دمياط','12':'الدقهلية','13':'الشرقية','14':'القليوبية','15':'كفر الشيخ','16':'الغربية','17':'المنوفية','18':'البحيرة','19':'الإسماعيلية','21':'الجيزة','22':'بني سويف','23':'الفيوم','24':'المنيا','25':'أسيوط','26':'سوهاج','27':'قنا','28':'أسوان','29':'الأقصر','31':'البحر الأحمر','32':'الوادي الجديد','33':'مطروح','34':'شمال سيناء','35':'جنوب سيناء','88':'خارج الجمهورية'};
function parseNid(v){var d=dig(v);if(d.length!==14)return null;var c=d[0]==='2'?1900:d[0]==='3'?2000:0;if(!c)return null;
  var y=c+ +d.slice(1,3),m=+d.slice(3,5),dd=+d.slice(5,7),dt=new Date(y,m-1,dd);
  if(dt.getFullYear()!==y||dt.getMonth()!==m-1||dt.getDate()!==dd||dt>new Date())return null;
  var g=GOV[d.slice(7,9)];if(!g)return null;
  var pad=function(n){return (n<10?'0':'')+n};
  return {birth:y+'-'+pad(m)+'-'+pad(dd),gender:(+d[12])%2?'ذكر':'أنثى',gov:g,age:Math.floor((Date.now()-dt.getTime())/31557600000)}}
function nidHint(inp){
  var h=$('f73h_'+inp.id);if(!h){h=document.createElement('div');h.id='f73h_'+inp.id;h.style.cssText='font-size:12px;margin-top:3px';inp.parentNode.appendChild(h)}
  var d=dig(inp.value);if(!d){h.textContent='';return null}
  if(d.length<14){h.style.color='#777';h.textContent='أدخل 14 رقم ('+d.length+')';return null}
  var p=parseNid(d);if(!p){h.style.color='#b3261e';h.textContent='⚠ رقم قومي غير صحيح — راجع الرقم';return null}
  h.style.color='#16864b';h.textContent='✔ '+p.gender+' • '+p.birth+' (عمر '+p.age+') • '+p.gov;return p}
document.addEventListener('input',function(e){var t=e.target;if(!t||!/^(nid|husbandNid|wifeNid)$/.test(t.id))return;
  var p=nidHint(t);if(!p||t.id!=='nid')return;var b=$('birth');if(b&&(!b.value||b.dataset.f73==='1')){b.value=p.birth;b.dataset.f73='1'}},true);
function enrichCase(c){var p=parseNid(c.nid)||parseNid(c.husbandNid)||parseNid(c.wifeNid);if(!p)return false;var ch=false;
  if(!c.birth){c.birth=p.birth;ch=true}if(!c.gender){c.gender=p.gender;ch=true}if(!c.governorate){c.governorate=p.gov;ch=true}return ch}
function fillAll(){var n=0;CS().forEach(function(c){if(enrichCase(c))n++});if(n)persist();return n}
function hookSave(){var s=window.saveCase;if(typeof s!=='function'||s.__f73)return;
  var w=function(e){var id=$('cid')?$('cid').value:'';var before=CS().length;var r=s.apply(this,arguments);
    try{var c=id?CS().find(function(x){return x.id===id}):(CS().length>before?CS()[0]:null);if(c&&enrichCase(c))persist()}catch(x){}return r};w.__f73=1;window.saveCase=w;try{saveCase=w}catch(e){}}

/* ===== 2) الأقارب ===== */
function allNids(c){var a=[c.nid,c.husbandNid,c.wifeNid];(c.family||[]).forEach(function(m){a.push(m.nid)});return a.map(dig).filter(function(x){return x.length===14})}
function phones(c){return [c.phone,c.wa,c.husbandPhone,c.wifePhone].map(function(v){return dig(v).slice(-10)}).filter(function(x){return x.length>=10})}
function addrKey(c){var a=String(c.address||'').replace(/[ً-ْ]/g,'').replace(/[أإآ]/g,'ا').replace(/ة/g,'ه').replace(/\s+/g,' ').trim();return a.length>=8?a:''}
function kinList(){return X().kin=X().kin||[]}
function pairKey(a,b){return a<b?a+'|'+b:b+'|'+a}
function linkState(a,b){var k=pairKey(a,b);var l=kinList().find(function(x){return x.key===k});return l||null}
function suggestions(c){
  var out=[],N=allNids(c),P=phones(c),A=addrKey(c);
  CS().forEach(function(o){if(o.id===c.id)return;var why=[];
    var ON=allNids(o);if(N.some(function(n){return ON.indexOf(n)>=0}))why.push('رقم قومي مشترك');
    var OP=phones(o);if(P.some(function(n){return OP.indexOf(n)>=0}))why.push('نفس رقم الهاتف');
    if(A&&addrKey(o)===A)why.push('نفس العنوان');
    if(!why.length)return;var l=linkState(c.id,o.id);if(l)return;out.push({c:o,why:why,strong:why[0]==='رقم قومي مشترك'})});
  return out}
function relatives(c){var o=[];kinList().forEach(function(l){if(l.a!==c.id&&l.b!==c.id)return;var oid=l.a===c.id?l.b:l.a;var x=CS().find(function(z){return z.id===oid});if(x&&l.rel!=='__no')o.push({c:x,l:l})});return o}
function recentAid(c,days){var lim=new Date(Date.now()-days*864e5).toLocaleDateString('en-CA'),out=[];
  DS().forEach(function(d){if(d.caseId===c.id&&String(d.date)>=lim)out.push({date:d.date,type:d.type})});
  (c.aid||[]).forEach(function(a){if(a&&String(a.date)>=lim)out.push({date:a.date,type:a.type})});
  return out.sort(function(a,b){return String(b.date).localeCompare(String(a.date))})}
function kinAidWarn(c,days){var w=[];var rel=relatives(c).map(function(r){return r.c}).concat(suggestions(c).filter(function(s){return s.strong}).map(function(s){return s.c}));
  rel.forEach(function(r){var a=recentAid(r,days);if(a.length)w.push({c:r,a:a[0]})});return w}
var RELS=['أخ/أخت','زوج/زوجة','أب/أم','ابن/ابنة','عم/عمة/خال/خالة','نفس الأسرة','أخرى'];
function renderKin(c,box){
  var rel=relatives(c),sug=suggestions(c),warn=kinAidWarn(c,60);
  box.innerHTML='<div class="card"><h2>👪 الأقارب المرتبطين ('+rel.length+')</h2><div class="muted">الهدف: معرفة إن حالتين من نفس العيلة عشان ما تتكررش المساعدة.</div>'
  +(warn.length?'<div class="notice" style="background:#fff3cd;border:1px solid #e0b100;margin:8px 0">⚠ أقارب استلموا مساعدة خلال آخر 60 يوم: '+warn.map(function(w){return '<b>'+E(w.c.name)+'</b> ('+E(w.a.type||'مساعدة')+' '+E(w.a.date)+')'}).join('، ')+'</div>':'')
  +(rel.length?'<table><thead><tr><th>الحالة</th><th>صلة القرابة</th><th></th></tr></thead><tbody>'+rel.map(function(r,i){return '<tr><td><b>'+E(r.c.name)+'</b><br><small>رقم '+E(r.c.no)+'</small></td><td>'+E(r.l.rel)+'</td><td><button class="secondary" data-go="'+r.c.id+'">فتح</button> <button class="danger" data-rm="'+r.l.key+'">فك الربط</button></td></tr>'}).join('')+'</tbody></table>':'<div class="empty">لا يوجد أقارب مرتبطين.</div>')
  +(sug.length?'<h3 style="margin-top:12px">اقتراحات تلقائية</h3><table><tbody>'+sug.map(function(s,i){return '<tr><td><b>'+E(s.c.name)+'</b><br><small>رقم '+E(s.c.no)+'</small></td><td>'+E(s.why.join(' + '))+(s.strong?' <span class="badge r">قوي</span>':'')+'</td><td><select data-rel="'+i+'">'+RELS.map(function(r){return '<option>'+r+'</option>'}).join('')+'</select> <button class="primary" data-ok="'+i+'">ربط</button> <button class="secondary" data-no="'+i+'">مش قريب</button></td></tr>'}).join('')+'</tbody></table>':'')
  +'<h3 style="margin-top:12px">ربط يدوي</h3><div class="toolbar"><input id="f73q" placeholder="ابحث بالاسم أو الرقم" list="f73dl"><datalist id="f73dl">'+CS().filter(function(x){return x.id!==c.id}).slice(0,500).map(function(x){return '<option value="'+E(x.no+' — '+x.name)+'">'}).join('')+'</datalist><select id="f73r">'+RELS.map(function(r){return '<option>'+r+'</option>'}).join('')+'</select><button class="secondary" id="f73add">ربط</button></div></div>';
  var link=function(o,r,no){var k=pairKey(c.id,o.id);var L=kinList();var ex=L.find(function(x){return x.key===k});if(ex){ex.rel=no?'__no':r}else L.push({id:uid(),key:k,a:c.id,b:o.id,rel:no?'__no':r,by:who(),at:new Date().toISOString()});persist();renderKin(c,box)};
  box.querySelectorAll('[data-ok]').forEach(function(b){b.onclick=function(){link(sug[+b.dataset.ok].c,box.querySelector('[data-rel="'+b.dataset.ok+'"]').value)}});
  box.querySelectorAll('[data-no]').forEach(function(b){b.onclick=function(){link(sug[+b.dataset.no].c,'',true)}});
  box.querySelectorAll('[data-rm]').forEach(function(b){b.onclick=function(){if(!confirm('فك الربط؟'))return;var L=kinList();var i=L.findIndex(function(x){return x.key===b.dataset.rm});if(i>=0)L.splice(i,1);persist();renderKin(c,box)}});
  box.querySelectorAll('[data-go]').forEach(function(b){b.onclick=function(){if(window.openDetail)openDetail(b.dataset.go)}});
  $('f73add').onclick=function(){var q=$('f73q').value.trim();var o=CS().find(function(x){return x.id!==c.id&&(q===x.no+' — '+x.name||q===x.no||q===x.name)});if(!o)return alert('اختر حالة من القائمة.');link(o,$('f73r').value)}}
function ensureTab(){var tabs=$('dtabs');if(!tabs||$('f73k'))return;var h=$('visits')&&$('visits').parentNode;if(!h)return;
  var b=document.createElement('button');b.type='button';b.textContent='الأقارب';b.onclick=function(){dt('f73k',b)};tabs.appendChild(b);var p=document.createElement('div');p.id='f73k';p.className='hidden';h.appendChild(p)}
function refreshTab(){ensureTab();var c=typeof current!=='undefined'?current:null;if(c&&$('f73k'))renderKin(c,$('f73k'))}
window.renderK73Kin=function(){var b=host('k73Kin');if(!b)return;
  var seen={},groups=[];CS().forEach(function(c){suggestions(c).forEach(function(s){var k=pairKey(c.id,s.c.id);if(seen[k])return;seen[k]=1;groups.push({a:c,b:s.c,why:s.why,strong:s.strong})})});
  groups.sort(function(x,y){return (y.strong?1:0)-(x.strong?1:0)});
  var miss=CS().filter(function(c){return !c.birth||!c.gender||!c.governorate}).filter(function(c){return parseNid(c.nid)||parseNid(c.husbandNid)||parseNid(c.wifeNid)}).length;
  b.innerHTML='<div class="card"><h2>👪 أقارب الحالات والتعبئة من الرقم القومي</h2><div class="muted">تشابه في الرقم القومي/الهاتف/العنوان بين حالات مختلفة. افتح الحالة ← تبويب «الأقارب» للربط.</div>'
   +'<div class="toolbar"><button class="primary" id="f73fill">🪪 تعبئة تاريخ الميلاد والنوع والمحافظة للحالات الناقصة ('+miss+')</button></div></div>'
   +'<div class="card"><h2>حالات محتمل قرابتها ('+groups.length+')</h2>'+(groups.length?'<div style="overflow:auto"><table><thead><tr><th>الحالة 1</th><th>الحالة 2</th><th>السبب</th></tr></thead><tbody>'+groups.slice(0,200).map(function(g){return '<tr><td><a href="#" data-g="'+g.a.id+'">'+E(g.a.name)+'</a></td><td><a href="#" data-g="'+g.b.id+'">'+E(g.b.name)+'</a></td><td>'+E(g.why.join(' + '))+(g.strong?' <span class="badge r">قوي</span>':'')+'</td></tr>'}).join('')+'</tbody></table></div>':'<div class="empty">لا يوجد تشابه ✔</div>')+'</div>';
  b.querySelectorAll('[data-g]').forEach(function(a){a.onclick=function(e){e.preventDefault();if(window.openDetail)openDetail(a.dataset.g)}});
  $('f73fill').onclick=function(){var n=fillAll();tst('تم تحديث '+n+' حالة');window.renderK73Kin()}};
function markSheet(){var ov=$('shOv');if(!ov)return;var pb=ov.querySelector('button[onclick^="Sheets.print("]');if(!pb)return;
  var id=(pb.getAttribute('onclick').match(/'([^']+)'/)||[])[1],sh=(X().sheets||[]).find(function(z){return z.id===id});if(!sh)return;
  sh.rows.forEach(function(r,i){var cb=$('shr'+i);if(!cb||cb.parentNode.querySelector('[data-f73w]'))return;var c=CS().find(function(z){return z.id===r.caseId});if(!c)return;
    var w=kinAidWarn(c,30);if(!w.length)return;var s=document.createElement('span');s.setAttribute('data-f73w','1');s.textContent=' ⚠قريب';s.style.cssText='color:#b45309;font-size:11px';s.title='قريب استلم مؤخرًا: '+w.map(function(x){return x.c.name+' ('+x.a.date+')'}).join('، ');cb.parentNode.appendChild(s)})}

/* ===== 3) مهام ورسائل ===== */
function TK(){return X().tasks=X().tasks||[]}
function mine(t){var me=who();return t.to==='*'||t.to===me||t.from===me}
function forMe(t){var me=who();return t.to==='*'||t.to===me}
function unread(){var me=who();return TK().filter(function(t){return forMe(t)&&t.from!==me&&!(t.read&&t.read[me])}).length}
function openTasksForMe(){var me=who();return TK().filter(function(t){return t.kind==='task'&&t.status!=='تمت'&&(t.to===me||t.to==='*')})}
function dueTasks(){return openTasksForMe().filter(function(t){return t.due&&t.due<=today()})}
function staffNames(){var s={};US().forEach(function(u){if(u&&u.name&&u.active!==false)s[u.name]=1});return Object.keys(s)}
var TAB='in';
window.renderT73Tasks=function(){var b=host('t73Tasks');if(!b)return;var me=who(),L=TK();
  var list=L.filter(function(t){return TAB==='in'?forMe(t)&&t.from!==me||(TAB==='in'&&t.to==='*'&&t.from===me&&false):TAB==='out'?t.from===me:true}).sort(function(a,c){return String(c.at).localeCompare(String(a.at))});
  var admin=false;try{admin=session.role==='مدير النظام'}catch(e){}
  b.innerHTML='<div class="card"><h2>📨 المهام والرسائل</h2><div class="toolbar"><button class="primary" id="f73new">＋ مهمة / رسالة جديدة</button>'
   +['in','out'].concat(admin?['all']:[]).map(function(k){return '<button class="'+(TAB===k?'primary':'secondary')+'" data-tab="'+k+'">'+({in:'الواردة',out:'الصادرة',all:'الكل (مدير)'})[k]+'</button>'}).join('')+'</div></div>'
   +'<div id="f73L">'+(list.length?list.map(function(t){var c=t.caseId&&CS().find(function(z){return z.id===t.caseId});var isNew=forMe(t)&&t.from!==me&&!(t.read&&t.read[me]);
     return '<div class="card" style="border-right:5px solid '+(t.kind==='task'?(t.status==='تمت'?'#16864b':'#f2a516'):'#2b7de9')+'"><div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap"><b>'+(t.kind==='task'?'✅ مهمة':'✉ رسالة')+': '+E(t.title)+(isNew?' <span class="badge r">جديد</span>':'')+'</b><small>'+E(String(t.at).slice(0,16).replace('T',' '))+'</small></div>'
     +'<div class="muted">من: '+E(t.from)+' ← إلى: '+(t.to==='*'?'الكل':E(t.to))+(t.due?' • الموعد: '+E(t.due):'')+(t.kind==='task'?' • الحالة: <b>'+E(t.status)+'</b>':'')+'</div>'
     +(t.body?'<div style="white-space:pre-wrap;margin:6px 0">'+E(t.body)+'</div>':'')
     +(c?'<div><a href="#" data-case="'+c.id+'">📂 '+E(c.name)+'</a></div>':'')
     +(t.replies&&t.replies.length?'<div style="background:#f4f8f6;border-radius:8px;padding:6px;margin:6px 0">'+t.replies.map(function(r){return '<div><b>'+E(r.by)+'</b> <small>'+E(String(r.at).slice(0,16).replace('T',' '))+'</small>: '+E(r.text)+'</div>'}).join('')+'</div>':'')
     +'<div class="toolbar">'+(t.kind==='task'&&t.status!=='تمت'&&(forMe(t)||t.from===me)?'<button class="primary" data-done="'+t.id+'">✔ تمت</button>':'')+(t.kind==='task'&&t.status==='تمت'&&(forMe(t)||t.from===me)?'<button class="secondary" data-reopen="'+t.id+'">إعادة فتح</button>':'')+'<button class="secondary" data-reply="'+t.id+'">↩ رد</button>'+((t.from===me||admin)?'<button class="danger" data-del="'+t.id+'">حذف</button>':'')+'</div></div>'}).join(''):'<div class="card"><div class="empty">لا يوجد.</div></div>')+'</div>';
  b.querySelectorAll('[data-tab]').forEach(function(x){x.onclick=function(){TAB=x.dataset.tab;window.renderT73Tasks()}});
  b.querySelectorAll('[data-case]').forEach(function(a){a.onclick=function(e){e.preventDefault();if(window.openDetail)openDetail(a.dataset.case)}});
  var get=function(id){return TK().find(function(t){return t.id===id})};
  b.querySelectorAll('[data-done]').forEach(function(x){x.onclick=function(){var t=get(x.dataset.done);t.status='تمت';t.doneBy=me;t.doneAt=new Date().toISOString();persist();window.renderT73Tasks();badge()}});
  b.querySelectorAll('[data-reopen]').forEach(function(x){x.onclick=function(){var t=get(x.dataset.reopen);t.status='مفتوحة';persist();window.renderT73Tasks();badge()}});
  b.querySelectorAll('[data-del]').forEach(function(x){x.onclick=function(){if(!confirm('حذف؟'))return;var i=TK().findIndex(function(t){return t.id===x.dataset.del});TK().splice(i,1);persist();window.renderT73Tasks();badge()}});
  b.querySelectorAll('[data-reply]').forEach(function(x){x.onclick=function(){var t=get(x.dataset.reply);var r=prompt('اكتب الرد:');if(!r||!r.trim())return;(t.replies=t.replies||[]).push({by:me,at:new Date().toISOString(),text:r.trim()});t.read={};t.read[me]=1;persist();window.renderT73Tasks()}});
  $('f73new').onclick=newTask;
  // علّم الواردة كمقروءة
  var ch=false;L.forEach(function(t){if(forMe(t)&&t.from!==me&&!(t.read&&t.read[me])){(t.read=t.read||{})[me]=new Date().toISOString();ch=true}});if(ch){persist();setTimeout(badge,50)}};
function newTask(){
  var names=staffNames();var ov=overlay('<h3 style="margin:0 0 8px">مهمة / رسالة جديدة</h3><div class="formgrid"><div class="field"><label>النوع</label><select id="f73K"><option value="task">مهمة (لها متابعة)</option><option value="msg">رسالة</option></select></div><div class="field"><label>إلى</label><select id="f73T"><option value="*">الكل</option>'+names.filter(function(n){return n!==who()}).map(function(n){return '<option>'+E(n)+'</option>'}).join('')+'</select></div></div>'
   +'<div class="field"><label>العنوان *</label><input id="f73Ti"></div><div class="field"><label>التفاصيل</label><textarea id="f73B" rows="4" style="width:100%"></textarea></div><div class="formgrid"><div class="field"><label>الموعد (للمهام)</label><input type="date" id="f73D"></div><div class="field"><label>ربط بحالة (اختياري)</label><input id="f73C" list="f73cl" placeholder="رقم أو اسم"><datalist id="f73cl">'+CS().slice(0,500).map(function(x){return '<option value="'+E(x.no+' — '+x.name)+'">'}).join('')+'</datalist></div></div><div style="display:flex;gap:8px"><button class="primary" id="f73S">إرسال</button><button class="secondary" id="f73X">إلغاء</button></div>','f73TaskOv');
  $('f73X').onclick=function(){ov.remove()};
  $('f73S').onclick=function(){var ti=$('f73Ti').value.trim();if(!ti)return alert('اكتب العنوان.');var q=$('f73C').value.trim(),c=q&&CS().find(function(x){return q===x.no+' — '+x.name||q===x.no||q===x.name});
    TK().unshift({id:uid(),kind:$('f73K').value,title:ti,body:$('f73B').value.trim(),from:who(),to:$('f73T').value,due:$('f73D').value||'',status:'مفتوحة',at:new Date().toISOString(),read:{},replies:[],caseId:c?c.id:''});persist();ov.remove();window.renderT73Tasks();tst('تم الإرسال')}}
function badge(){var n=unread()+0,d=$('f73Btn');
  if(!document.getElementById('app')||!document.getElementById('app').classList.contains('show')){if(d)d.remove();return}
  if(!d){d=document.createElement('button');d.id='f73Btn';d.type='button';d.style.cssText='position:fixed;bottom:14px;left:182px;z-index:9400;border:0;border-radius:50%;width:46px;height:46px;font-size:20px;background:#16864b;color:#fff;box-shadow:0 2px 8px #0004;cursor:pointer';d.title='المهام والرسائل';d.textContent='📨';d.onclick=function(){window.goPage('t73Tasks')};document.body.appendChild(d)}
  var s=$('f73Cnt');if(!s){s=document.createElement('span');s.id='f73Cnt';s.style.cssText='position:absolute;top:-4px;right:-4px;background:#d32f2f;color:#fff;border-radius:10px;font-size:11px;padding:1px 6px';d.appendChild(s)}
  s.textContent=n;s.style.display=n?'':'none'}

/* ===== 4) قصص النجاح ===== */
function ST(){return X().stories=X().stories||[]}
function compress(file,max,q){return new Promise(function(res,rej){var fr=new FileReader();fr.onerror=rej;fr.onload=function(){var im=new Image();im.onerror=function(){rej(new Error('ملف غير صالح'))};im.onload=function(){var s=Math.min(1,max/Math.max(im.width,im.height)),cv=document.createElement('canvas');cv.width=Math.round(im.width*s);cv.height=Math.round(im.height*s);cv.getContext('2d').drawImage(im,0,0,cv.width,cv.height);cv.toBlob(function(b){b?res(b):rej(new Error('تعذر الضغط'))},'image/jpeg',q)};im.src=fr.result};fr.readAsDataURL(file)})}
function shownName(s,c){if(s.anon)return s.alias||'إحدى الأسر المستفيدة';var n=String((c&&c.name)||'').trim().split(/\s+/)[0];return n||'إحدى الأسر'}
async function photoUrl(s){if(!s.photo)return '';try{if(window.JKHDocs&&JKHDocs.resolve)return await JKHDocs.resolve('/storage/v1/object/public/case-documents/'+s.photo)}catch(e){}return ''}
function storyHtml(s,c,img){
  var css='@page{size:A4;margin:14mm}body{font-family:Tahoma,Arial,sans-serif;color:#111;line-height:1.9}.h{display:flex;align-items:center;gap:12px;border-bottom:3px solid #16864b;padding-bottom:8px}.h img{width:60px}.h h1{margin:0;color:#16864b;font-size:20px}h2{color:#16864b;font-size:24px;margin:18px 0 4px}.ph{text-align:center;margin:12px 0}.ph img{max-width:100%;max-height:340px;border-radius:12px}.t{font-size:17px;white-space:pre-wrap}.f{margin-top:24px;border-top:1px solid #aaa;padding-top:8px;font-size:13px;color:#444}';
  return '<!doctype html><html dir="rtl" lang="ar"><meta charset="utf-8"><title>'+E(s.title)+'</title><style>'+css+'</style><body><div class="h"><img src="'+E(window.JKH_LOGO||'logo.jpg')+'"><div><h1>'+ORG+'</h1><div>قصة نجاح</div></div></div><h2>'+E(s.title)+'</h2><div style="color:#555">'+E(shownName(s,c))+(s.date?' — '+E(s.date):'')+'</div>'+(img?'<div class="ph"><img src="'+E(img)+'"></div>':'')+'<div class="t">'+E(s.text)+'</div><div class="f">نُشرت بموافقة صاحب القصة. شكرًا لكل متبرع ساهم في هذا الأثر — '+ORG+'</div></body></html>'}
function storyText(s,c){return '🌟 '+s.title+'\n\n'+s.text+'\n\n— '+shownName(s,c)+'\nبفضل تبرعاتكم في '+ORG+' 💚'}
var STAB='all';
window.renderS73Story=function(){var b=host('s73Story');if(!b)return;var L=ST();
  b.innerHTML='<div class="card"><h2>🌟 قصص النجاح</h2><div class="muted">لا تُنشر القصة إلا بعد تسجيل موافقة صاحبها (ويفضّل توقيعه). لا يظهر في الصفحة رقم قومي ولا هاتف ولا عنوان.</div><div class="toolbar"><button class="primary" id="f73ns">＋ قصة جديدة</button></div></div>'
   +(L.length?L.map(function(s){var c=CS().find(function(z){return z.id===s.caseId});return '<div class="card"><div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:6px"><b>'+E(s.title)+'</b><span class="badge '+(s.published?'':'o')+'">'+(s.published?'جاهزة للعرض':'مسودة')+'</span></div><div class="muted">'+E(shownName(s,c))+(s.anon?' (إخفاء الاسم)':'')+' • موافقة: '+(s.consent?'✔'+(s.sign?' موقّعة':''):'✘')+(s.photo?' • 📷 صورة':'')+'</div><div style="white-space:pre-wrap;margin:6px 0">'+E(String(s.text).slice(0,220))+(s.text.length>220?'…':'')+'</div><div class="toolbar"><button class="secondary" data-e="'+s.id+'">تعديل</button><button class="primary" data-p="'+s.id+'"'+(s.published?'':' disabled title="سجّل الموافقة وفعّل الجاهزية أولًا"')+'>🖨 طباعة / PDF</button><button class="secondary" data-c="'+s.id+'"'+(s.published?'':' disabled')+'>📋 نص للواتساب</button><button class="danger" data-d="'+s.id+'">حذف</button></div></div>'}).join(''):'<div class="card"><div class="empty">لا توجد قصص بعد.</div></div>');
  var g=function(id){return ST().find(function(x){return x.id===id})};
  $('f73ns').onclick=function(){editStory(null)};
  b.querySelectorAll('[data-e]').forEach(function(x){x.onclick=function(){editStory(g(x.dataset.e))}});
  b.querySelectorAll('[data-d]').forEach(function(x){x.onclick=function(){if(confirm('حذف القصة؟')){ST().splice(ST().findIndex(function(s){return s.id===x.dataset.d}),1);persist();window.renderS73Story()}}});
  b.querySelectorAll('[data-p]').forEach(function(x){x.onclick=async function(){var s=g(x.dataset.p),c=CS().find(function(z){return z.id===s.caseId});printHtml(storyHtml(s,c,await photoUrl(s)),s.title)}});
  b.querySelectorAll('[data-c]').forEach(function(x){x.onclick=function(){var s=g(x.dataset.c),c=CS().find(function(z){return z.id===s.caseId});var t=storyText(s,c);window.__f73copied=t;try{navigator.clipboard.writeText(t).then(function(){tst('تم النسخ')},function(){prompt('انسخ النص:',t)})}catch(e){prompt('انسخ النص:',t)}}})};
function editStory(s){
  var n=!s;s=s||{id:uid(),caseId:'',title:'',text:'',anon:false,alias:'',consent:false,published:false,date:today(),by:who()};
  var ov=overlay('<h3 style="margin:0 0 8px">'+(n?'قصة نجاح جديدة':'تعديل القصة')+'</h3><div class="field"><label>الحالة *</label><input id="f73sc" list="f73scl" value="'+E((function(){var c=CS().find(function(z){return z.id===s.caseId});return c?c.no+' — '+c.name:''})())+'"><datalist id="f73scl">'+CS().slice(0,500).map(function(x){return '<option value="'+E(x.no+' — '+x.name)+'">'}).join('')+'</datalist></div>'
   +'<div class="field"><label>عنوان القصة *</label><input id="f73st" value="'+E(s.title)+'"></div><div class="field"><label>القصة * (بدون أرقام قومية أو هواتف أو عنوان تفصيلي)</label><textarea id="f73sx" rows="8" style="width:100%">'+E(s.text)+'</textarea></div>'
   +'<label style="display:block;margin:4px 0"><input type="checkbox" id="f73sa" '+(s.anon?'checked':'')+'> إخفاء الاسم (يظهر «إحدى الأسر المستفيدة»)</label>'
   +'<div class="field"><label>صورة (اختياري — بموافقة صاحبها)</label><input type="file" id="f73sp" accept="image/*">'+(s.photo?'<small>✔ توجد صورة محفوظة <a href="#" id="f73sprm">إزالة</a></small>':'')+'</div>'
   +'<div class="notice" style="margin:8px 0"><label><input type="checkbox" id="f73sk" '+(s.consent?'checked':'')+'> أقرّ بأن صاحب الحالة وافق على نشر قصته'+'<span> وصورته إن وُجدت</span> أمام المتبرعين.</label><div class="toolbar" style="margin-top:6px"><button class="secondary" id="f73ssg" type="button">✍ توقيع الموافقة'+(s.sign?' ✔':'')+'</button></div></div>'
   +'<label style="display:block;margin:4px 0"><input type="checkbox" id="f73sd" '+(s.published?'checked':'')+'> جاهزة للعرض على المتبرعين (تتطلب تسجيل الموافقة)</label><div id="f73sm" class="muted"></div><div style="display:flex;gap:8px;margin-top:8px"><button class="primary" id="f73ssv">حفظ</button><button class="secondary" id="f73sx2">إلغاء</button></div>','f73StoryOv',640);
  var sign=s.sign||'';
  $('f73sx2').onclick=function(){ov.remove()};
  if($('f73sprm'))$('f73sprm').onclick=function(e){e.preventDefault();s.photo='';this.parentNode.remove()};
  $('f73ssg').onclick=function(){if(!window.JKHField72)return alert('وحدة التوقيع غير محمّلة');JKHField72.signDialog({title:'موافقة على نشر القصة',text:'أوافق على نشر قصتي'+' (والصورة إن وُجدت) بواسطة «'+ORG+'» لعرضها على المتبرعين.',askName:true},function(r){sign=r.img;s.signName=r.name;$('f73ssg').textContent='✍ توقيع الموافقة ✔';$('f73sk').checked=true})};
  $('f73ssv').onclick=async function(){var q=$('f73sc').value.trim(),c=CS().find(function(x){return q===x.no+' — '+x.name||q===x.no});var m=$('f73sm');
    if(!c)return alert('اختر الحالة من القائمة.');if(!$('f73st').value.trim()||!$('f73sx').value.trim())return alert('اكتب العنوان والقصة.');
    if($('f73sd').checked&&!$('f73sk').checked)return alert('لا يمكن إتاحة القصة للعرض بدون تسجيل الموافقة.');
    var txt=$('f73sx').value;if(/\b\d{14}\b/.test(dig(txt).length===14?txt:'')||/(?:\+?20|0)1[0-9]{9}/.test(txt.replace(/\s/g,'')))return alert('النص فيه رقم هاتف أو رقم قومي — احذفه قبل الحفظ.');
    var f=$('f73sp').files[0];
    if(f){if(!$('f73sk').checked)return alert('سجّل الموافقة أولًا لرفع الصورة.');
      try{m.textContent='جارٍ رفع الصورة…';if(typeof sb==='undefined'||!sb||!window.JKHDocs)throw new Error('الاتصال بالمخزن غير جاهز');var bl=await compress(f,1280,.65),p='stories/'+s.id+'.jpg';var r=await JKHDocs.upload(sb,'case-documents',p,bl,{contentType:'image/jpeg',upsert:true});if(r&&r.error)throw r.error;s.photo=(r&&r.data&&r.data.path)||p}
      catch(e){m.textContent='تعذر رفع الصورة: '+((e&&e.message)||e);return}}
    Object.assign(s,{caseId:c.id,title:$('f73st').value.trim(),text:txt.trim(),anon:$('f73sa').checked,consent:$('f73sk').checked,consentAt:$('f73sk').checked?(s.consentAt||new Date().toISOString()):'',consentBy:who(),sign:sign,published:$('f73sd').checked});
    if(n)ST().unshift(s);persist();ov.remove();window.renderS73Story();tst('تم حفظ القصة')}}

/* ===== النهارده: مهام ===== */
function todayExtra(){var d=$('f72Today');if(!d||$('f73T'+'d'))return;var dt=dueTasks(),un=unread();if(!dt.length&&!un)return;
  var c=document.createElement('div');c.className='card';c.id='f73Td';c.innerHTML='<h2>📨 مهامك ورسائلك <span class="badge o">'+(dt.length+un)+'</span></h2>'+(un?'<div>رسائل/مهام جديدة: <b>'+un+'</b></div>':'')+(dt.length?'<div>مهام موعدها جه: '+dt.map(function(t){return E(t.title)}).join('، ')+'</div>':'')+'<button class="secondary" style="margin-top:6px" id="f73Tg">فتح</button>';
  d.insertBefore(c,d.children[1]||null);$('f73Tg').onclick=function(){window.goPage('t73Tasks')}}

window.JKH73={parseNid:parseNid,enrichCase:enrichCase,fillAll:fillAll,suggestions:suggestions,relatives:relatives,kinAidWarn:kinAidWarn,storyHtml:storyHtml,storyText:storyText,unread:unread,dueTasks:dueTasks,badge:badge};
function init(){
  var rd=window.renderDetail;if(typeof rd==='function'&&!rd.__f73){var w=function(){var r=rd.apply(this,arguments);try{refreshTab()}catch(e){}return r};w.__f73=1;window.renderDetail=w;try{renderDetail=w}catch(e){}}
  hookSave();['k73Kin','t73Tasks','s73Story'].forEach(host);
  new MutationObserver(function(){try{markSheet()}catch(e){}try{todayExtra()}catch(e){}if(!$('f73Btn')||!$('f73Btn').isConnected)try{badge()}catch(e){}}).observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['class']});
  setInterval(function(){try{badge()}catch(e){}},30000);setTimeout(function(){try{badge()}catch(e){}},2500)}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',function(){setTimeout(init,0)});else setTimeout(init,0);
})();
