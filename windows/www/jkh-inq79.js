/* v79 — إدارة بوابة استعلام الأسر (الجزء الخاص بالموظفين)
   الصفحة العامة: inquiry.html  |  الخادم: supabase/inq_v79.sql
   - إصدار كود لكل أسرة (يظهر مرة واحدة) + ورقة/رسالة واتساب
   - نشر «حالة الطلب» و«مواعيد الاستلام» تلقائيًا للأسر اللي معاها كود
   لا يغيّر أي وظيفة موجودة. */
(function(){
'use strict';
var $=function(i){return document.getElementById(i)};
var E=function(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})};
var ORG='جمعية الخير للجميع',DEFAULT_PUBLIC='https://ahmedyosf8920-cloud.github.io/jameih.-/';
function X(){window.EXTRA=window.EXTRA||{};return window.EXTRA}
function allCases(){try{return typeof cases!=='undefined'?cases:[]}catch(e){return[]}}
function tst(m){try{if(typeof window.tst==='function')return window.tst(m)}catch(e){}try{if(typeof toast==='function')return toast(m)}catch(e){}}
function who(){try{return (typeof session!=='undefined'&&session&&session.name)||''}catch(e){return ''}}
function role(){try{return (typeof session!=='undefined'&&session&&session.role)||''}catch(e){return ''}}
function host(id){var m=document.querySelector('#app main');if(m&&!$(id))m.insertAdjacentHTML('beforeend','<section id="'+id+'" class="page"></section>');return $(id)}
function ovl(html,id,wide){var old=$(id);if(old)old.remove();var o=document.createElement('div');o.id=id;
  o.style.cssText='position:fixed;inset:0;background:#0009;z-index:100003;display:flex;justify-content:center;align-items:flex-start;padding:3vh 10px;overflow:auto';
  o.innerHTML='<div style="background:#fff;border-radius:14px;width:100%;max-width:'+(wide||560)+'px;direction:rtl;padding:14px;margin:auto 0">'+html+'</div>';document.body.appendChild(o);return o}
function printHtml(html,title){
  if(window.JKHNative&&typeof JKHNative.printHtml==='function'){try{JKHNative.printHtml(html,title);return}catch(e){}}
  var f=document.createElement('iframe');f.style.cssText='position:fixed;left:-9999px;width:0;height:0;border:0';document.body.appendChild(f);
  f.contentDocument.open();f.contentDocument.write(html);f.contentDocument.close();
  setTimeout(function(){try{f.contentWindow.focus();f.contentWindow.print()}catch(e){var w=window.open('');w.document.write(html);w.document.close()}setTimeout(function(){f.remove()},4000)},600)}
function digits(s){return String(s||'').replace(/[٠-٩]/g,function(c){return '٠١٢٣٤٥٦٧٨٩'.indexOf(c)}).replace(/[۰-۹]/g,function(c){return '۰۱۲۳۴۵۶۷۸۹'.indexOf(c)})}
function link(){var b=window.JKH_PUBLIC_URL||(/^https?:/.test(location.protocol)?location.href.replace(/[?#].*$/,'').replace(/[^\/]*$/,''):'')||DEFAULT_PUBLIC;return new URL('inquiry.html',b).href}
function qrSvg(t,px){try{return window.JKH78&&JKH78.qr?JKH78.qr.svg(t,px):''}catch(e){return ''}}
function caseNid(c){var l=[c.nid,c.husbandNid,c.wifeNid].map(function(n){return digits(n).replace(/\D/g,'')});for(var i=0;i<l.length;i++)if(l[i].length===14)return l[i];return ''}
function phoneWa(c){var p=digits(c.wa||c.phone||c.husbandPhone||c.wifePhone||'').replace(/\D/g,'');if(/^0\d{10}$/.test(p))p='2'+p;return p.length>=11?p:''}

/* ---------- الخادم ---------- */
function cred(){return window.__inboxCred||{}}
function sbc(){return (typeof sb!=='undefined'&&sb)||window.sb}
async function brpc(fn,args){var c=cred(),s=sbc();if(!s||!c.u)throw new Error('لازم تكون متصل وداخل بحسابك');
  var r=await s.rpc(fn,Object.assign({p_u:c.u,p_p:c.p},args||{}));if(r.error)throw new Error(r.error.message||String(r.error));return r.data}
var ST={list:null,loading:false,q:'',onlyNo:true,pubAt:0,pubN:0};
async function loadList(){ST.loading=true;try{ST.list=await brpc('inq_list');try{localStorage.setItem('jkh_inq_has',ST.list.length?'1':'')}catch(e){}}catch(e){ST.err=e.message;ST.list=ST.list||[]}ST.loading=false;return ST.list}
function issuedSet(){var m={};(ST.list||[]).forEach(function(x){m[x.case_id]=x});return m}

/* ---------- الحالة والمواعيد من بيانات البرنامج ---------- */
function todayStr(){return new Date().toLocaleDateString('en-CA')}
function addDays(s,n){var d=new Date(s+'T12:00:00');d.setDate(d.getDate()+n);return d.toLocaleDateString('en-CA')}
function rowFor(c){
  var t=todayStr(),min=addDays(t,-1),ap=[],last='';
  (X().sheets||[]).forEach(function(sh){
    var d=String(sh.date||sh.day||'').slice(0,10),closed=/مغلق|منتهي|ملغي|ملغى/.test(String(sh.status||''));
    (sh.rows||[]).forEach(function(r){
      if(r.caseId!==c.id)return;
      if(r.received){var rd=String(r.recvAt||d||'').slice(0,10);if(/^\d{4}-\d{2}-\d{2}$/.test(rd)&&rd>last)last=rd}
      else if(!closed&&/^\d{4}-\d{2}-\d{2}$/.test(d)&&d>=min)ap.push({date:d,title:String(sh.title||sh.name||sh.kind||'استلام مساعدة'),place:String(sh.place||sh.location||''),note:String(r.qty||'')})})});
  ap.sort(function(a,b){return a.date<b.date?-1:1});
  return {case_id:c.id,status:c.fileStatus||'جديد',note:c.decisionReason||'',appts:ap.slice(0,5),last_received:last}}
async function publishAll(silent){
  try{await loadList();var iss=issuedSet(),rows=[];
    allCases().forEach(function(c){if(iss[c.id])rows.push(rowFor(c))});
    if(!rows.length){if(!silent)tst('مفيش أسر ليها كود لسه');return 0}
    var n=0;for(var i=0;i<rows.length;i+=400){var r=await brpc('inq_publish',{p_rows:rows.slice(i,i+400)});n+=(r&&r.updated)||0}
    ST.pubAt=Date.now();ST.pubN=n;if(!silent)tst('تم النشر — اتحدّث '+n+' أسرة');return n}
  catch(e){if(!silent)tst('تعذر النشر: '+e.message);return -1}}

/* ---------- الإصدار ---------- */
function msgText(c,code){return ['السلام عليكم ورحمة الله،','معك '+ORG+'.','تقدر تستعلم عن حالة طلبك وموعد الاستلام من الرابط ده بدون ما تتصل بينا:','🔗 '+link(),'','🪪 الرقم القومي: '+(c.__nid||caseNid(c)),'🔑 كود الاستعلام: '+code,'','احتفظ بالكود ولا تعطيه لأي شخص.'].join('\n')}
function slipHtml(list){
  var cell=function(x){return '<div class="s"><b>'+E(ORG)+'</b><div class="t">كارت الاستعلام عن الطلب</div><div>الأسرة: <b>'+E(x.name)+'</b> — حالة رقم '+E(x.no)+'</div><div class="code">'+E(x.code)+'</div><div class="q">'+x.qr+'</div><div class="u">'+E(link().replace(/^https?:\/\//,''))+'</div><div class="n">ادخل الرابط واكتب رقمك القومي والكود</div></div>'};
  return '<!doctype html><html dir="rtl"><meta charset="utf-8"><title>كروت الاستعلام</title><style>@page{size:A4;margin:8mm}body{margin:0;font-family:Tahoma,Arial,sans-serif}.g{display:grid;grid-template-columns:1fr 1fr;gap:4mm}.s{border:1.5px dashed #11663a;border-radius:8px;padding:8px;text-align:center;height:62mm;break-inside:avoid;font-size:12px;line-height:1.6}.s b{color:#11663a}.t{font-weight:700;margin:2px 0}.code{font:700 26px monospace;letter-spacing:3px;direction:ltr;margin:4px 0;color:#000}.q svg{width:78px;height:78px}.u{direction:ltr;font-size:10px;color:#555}.n{font-size:11px;color:#444}</style><body><div class="g">'+list.map(cell).join('')+'</div></body></html>'}
async function issueFor(c,opt){
  opt=opt||{};var nid=caseNid(c);
  if(!nid){tst('الحالة دي مالهاش رقم قومي كامل (14 رقم) — كمّله الأول');return null}
  var iss=issuedSet()[c.id];
  if(iss&&!opt.skipConfirm&&!confirm('الحالة معاها كود قبل كده. إصدار كود جديد هيلغي القديم. تكمل؟'))return null;
  try{var r=await brpc('inq_issue',{p_case_id:c.id,p_nid:nid,p_name:c.name||''});
    try{await brpc('inq_publish',{p_rows:[rowFor(c)]})}catch(e){}
    try{localStorage.setItem('jkh_inq_has','1')}catch(e){}
    try{await loadList()}catch(e){}
    return {code:r.code,nid:nid,case:c}}
  catch(e){tst('تعذر إصدار الكود: '+e.message);return null}}
function showIssued(res){
  var c=res.case;c.__nid=res.nid;var txt=msgText(c,res.code),wa=phoneWa(c);
  var o=ovl('<h3 style="margin:0 0 6px">🔑 كود الاستعلام</h3><div style="color:#b26a00;font-size:14px;margin-bottom:6px">⚠ الكود بيظهر مرة واحدة بس. سلّمه للأسرة دلوقتي (الورقة أو واتساب).</div>'
   +'<div style="text-align:center;margin:10px 0"><div style="font:700 36px monospace;letter-spacing:4px;direction:ltr">'+E(res.code)+'</div><div style="color:#587">'+E(c.name)+' — حالة '+E(c.no)+'</div><div style="color:#587;font-size:14px">الرقم القومي المستخدم: <span dir="ltr">'+E(res.nid)+'</span></div></div>'
   +'<div style="display:flex;gap:8px;flex-wrap:wrap"><button class="primary" id="i79wa" style="flex:1"'+(wa?'':' disabled title="مفيش رقم موبايل للحالة"')+'>📲 واتساب</button><button class="secondary" id="i79cp" style="flex:1">📋 نسخ الرسالة</button><button class="secondary" id="i79pr" style="flex:1">🖨 طباعة ورقة</button></div>'
   +'<button class="secondary" id="i79x" style="width:100%;margin-top:8px">إغلاق</button>','i79Ov');
  $('i79x').onclick=function(){o.remove();renderI79()};
  $('i79cp').onclick=function(){try{navigator.clipboard.writeText(txt);tst('اتنسخت الرسالة')}catch(e){prompt('انسخ الرسالة:',txt)}};
  $('i79wa').onclick=function(){var u='https://wa.me/'+wa+'?text='+encodeURIComponent(txt);try{if(typeof window.waLink==='function')window.waLink(wa,txt);else window.open(u,'_blank')}catch(e){window.open(u,'_blank')}};
  $('i79pr').onclick=function(){printHtml(slipHtml([{name:String(c.name||'').split(' ')[0],no:c.no,code:res.code,qr:qrSvg(link(),90)}]),'كارت استعلام')}}
async function bulkIssue(){
  await loadList();var iss=issuedSet(),todo=allCases().filter(function(c){return !iss[c.id]&&caseNid(c)&&(c.status==='نشطة'||!c.status)});
  if(!todo.length)return alert('مفيش حالات نشطة من غير كود ولها رقم قومي كامل.');
  if(!confirm('هيتم إصدار كود لـ '+todo.length+' حالة نشطة، وبعدها تطبع كروتهم. الأكواد بتظهر مرة واحدة بس. تكمل؟'))return;
  var out=[],fail=0,o=ovl('<h3 style="margin:0">جارٍ الإصدار…</h3><div id="i79pg" style="margin:8px 0">0 / '+todo.length+'</div>','i79Bulk');
  for(var i=0;i<todo.length;i++){var c=todo[i],r=null;try{r=await brpc('inq_issue',{p_case_id:c.id,p_nid:caseNid(c),p_name:c.name||''})}catch(e){fail++;if(/مصرح/.test(e.message))break}
    if(r)out.push({name:String(c.name||'').split(' ')[0],no:c.no,code:r.code,qr:qrSvg(link(),90),c:c});
    var pg=$('i79pg');if(pg)pg.textContent=(i+1)+' / '+todo.length}
  try{localStorage.setItem('jkh_inq_has','1')}catch(e){}
  await loadList();await publishAll(true);
  o.querySelector('div').innerHTML='<h3 style="margin:0 0 6px">تم إصدار '+out.length+' كود'+(fail?' (فشل '+fail+')':'')+'</h3><div style="color:#b26a00;font-size:14px">⚠ اطبع الكروت دلوقتي — الأكواد مش هتظهر تاني.</div><button class="primary" id="i79bp" style="width:100%;margin-top:10px">🖨 طباعة الكروت ('+out.length+')</button><button class="secondary" id="i79bx" style="width:100%;margin-top:8px">إغلاق</button>';
  $('i79bp').onclick=function(){printHtml(slipHtml(out),'كروت الاستعلام')};$('i79bx').onclick=function(){o.remove();renderI79()}}
async function revoke(c){if(!confirm('إلغاء كود الاستعلام للحالة '+c.name+'؟ الأسرة مش هتقدر تستعلم لحد ما يتصدر كود جديد.'))return;
  try{await brpc('inq_revoke',{p_case_id:c.id});await loadList();renderI79();tst('اتلغى الكود')}catch(e){tst('تعذر الإلغاء: '+e.message)}}

/* ---------- الصفحة ---------- */
window.renderI79=function(){
  var h=host('i79Inq');if(!h)return;
  if(role()==='متطوع'){h.innerHTML='<div class="notice">الصفحة دي للموظفين فقط.</div>';return}
  if(!ST.list&&!ST.loading){loadList().then(renderI79)}
  var iss=issuedSet(),q=digits(ST.q).toLowerCase().trim(),cs=allCases().filter(function(c){
    if(ST.onlyNo&&iss[c.id])return false;
    return !q||String(c.name||'').toLowerCase().indexOf(q)>=0||String(c.no||'').indexOf(q)>=0||digits(c.nid).indexOf(q)>=0}).slice(0,60);
  var L=link(),total=(ST.list||[]).length,looks=(ST.list||[]).reduce(function(s,x){return s+(x.lookups||0)},0);
  h.innerHTML='<h2>🔎 بوابة استعلام الأسر</h2><div class="notice">الأسرة تدخل على الرابط، وتكتب رقمها القومي وكود الاستعلام، فتشوف <b>حالة طلبها</b> (حقل «حالة الملف» و«سبب القرار / الرد للحالة») و<b>مواعيد الاستلام</b> (من الكشوف المفتوحة). مفيش بيانات شخصية بتظهر غير الاسم الأول. «ملاحظات داخلية» عمرها ما بتتنشر.</div>'
   +'<div class="card"><h3 style="margin-top:0">رابط البوابة</h3><div style="display:flex;gap:12px;align-items:center;flex-wrap:wrap"><div style="width:110px">'+qrSvg(L,110)+'</div><div style="flex:1;min-width:200px"><div dir="ltr" style="word-break:break-all;color:#11663a">'+E(L)+'</div><div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:8px"><button class="secondary" id="i79cl">📋 نسخ الرابط</button><button class="secondary" id="i79pp">🖨 ورقة تعليق بـQR</button></div></div></div>'
   +(/^https?:/.test(L)?'':'')+'</div>'
   +'<div class="card"><div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;justify-content:space-between"><div>أسر معاها كود: <b>'+total+'</b> — استعلامات: <b>'+looks+'</b>'+(ST.pubAt?' — آخر نشر '+new Date(ST.pubAt).toLocaleTimeString('ar-EG')+' (اتحدّث '+ST.pubN+')':'')+(ST.err?'<br><small style="color:#b71c1c">'+E(ST.err)+'</small>':'')+'</div>'
   +'<div style="display:flex;gap:6px;flex-wrap:wrap"><button class="primary" id="i79pub">🔄 نشر التحديثات الآن</button><button class="secondary" id="i79bulk">🔑 إصدار أكواد لكل النشطة</button></div></div><small style="color:#587">النشر بيحصل تلقائيًا بعد أي تعديل (بعد حوالي نص دقيقة)، والزر ده للتأكيد.</small></div>'
   +'<div class="card"><div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:8px"><input id="i79q" placeholder="بحث بالاسم أو رقم الحالة أو الرقم القومي" value="'+E(ST.q)+'" style="flex:1;min-width:200px"><label style="display:flex;gap:4px;align-items:center"><input type="checkbox" id="i79no"'+(ST.onlyNo?' checked':'')+'> اللي من غير كود فقط</label></div>'
   +(cs.length?'<div style="overflow:auto"><table><thead><tr><th>رقم</th><th>الاسم</th><th>حالة الملف</th><th>الكود</th><th></th></tr></thead><tbody>'+cs.map(function(c,i){var x=iss[c.id];return '<tr><td>'+E(c.no)+'</td><td>'+E(c.name)+(caseNid(c)?'':' <span class="badge o">ناقص رقم قومي</span>')+'</td><td>'+E(c.fileStatus||'جديد')+'</td><td>'+(x?'✔ '+E(String(x.issued_at||'').slice(0,10))+(x.lookups?' ('+x.lookups+' استعلام)':''):'—')+'</td><td style="white-space:nowrap"><button class="primary" data-i79i="'+i+'" style="padding:4px 8px">'+(x?'كود جديد':'إصدار كود')+'</button>'+(x?' <button class="secondary" data-i79r="'+i+'" style="padding:4px 8px">إلغاء</button>':'')+'</td></tr>'}).join('')+'</tbody></table></div>':'<div class="empty">'+(ST.loading?'جارٍ التحميل…':'لا توجد حالات مطابقة.')+'</div>')+'</div>';
  $('i79cl').onclick=function(){try{navigator.clipboard.writeText(L);tst('اتنسخ الرابط')}catch(e){prompt('انسخ الرابط:',L)}};
  $('i79pp').onclick=function(){printHtml('<!doctype html><html dir="rtl"><meta charset="utf-8"><title>ورقة تعليق</title><style>@page{size:A4;margin:15mm}body{font-family:Tahoma,Arial,sans-serif;text-align:center}h1{color:#11663a;font-size:40px}h2{font-size:30px}.q svg{width:340px;height:340px}.u{direction:ltr;font-size:20px;color:#11663a}p{font-size:24px}</style><body><h1>'+ORG+'</h1><h2>استعلم عن حالة طلبك وموعد استلامك</h2><div class="q">'+qrSvg(L,340)+'</div><div class="u">'+E(L.replace(/^https?:\/\//,''))+'</div><p>صوّر الكود بكاميرا موبايلك، واكتب رقمك القومي وكود الاستعلام<br>(الكود بتاخده من الجمعية)</p></body></html>','ورقة البوابة')};
  $('i79pub').onclick=async function(){this.disabled=true;await publishAll(false);renderI79()};
  $('i79bulk').onclick=bulkIssue;
  var qi=$('i79q');qi.oninput=function(){ST.q=qi.value;var p=qi.selectionStart;renderI79();var n=$('i79q');if(n){n.focus();try{n.setSelectionRange(p,p)}catch(e){}}};
  $('i79no').onchange=function(){ST.onlyNo=$('i79no').checked;renderI79()};
  h.querySelectorAll('[data-i79i]').forEach(function(b){b.onclick=async function(){var c=cs[+b.getAttribute('data-i79i')];b.disabled=true;var r=await issueFor(c);b.disabled=false;if(r){await loadList();showIssued(r)}}});
  h.querySelectorAll('[data-i79r]').forEach(function(b){b.onclick=function(){revoke(cs[+b.getAttribute('data-i79r')])}});
};

/* ---------- نشر تلقائي بعد أي حفظ ---------- */
var tm=null;
function sched(){var has='';try{has=localStorage.getItem('jkh_inq_has')}catch(e){}if(!has||role()==='متطوع'||!cred().u)return;clearTimeout(tm);tm=setTimeout(function(){publishAll(true)},30000)}
function init(){host('i79Inq');
  try{if(typeof window.save==='function'&&!window.save.__i79){var s0=window.save,w=function(){var r=s0.apply(this,arguments);try{sched()}catch(e){}return r};w.__i79=1;window.save=w;try{save=w}catch(e){}}}catch(e){}
  setTimeout(sched,8000)}
window.JKHInq79={link:link,rowFor:rowFor,publishAll:publishAll,issueFor:issueFor,caseNid:caseNid,slipHtml:slipHtml,state:ST};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
