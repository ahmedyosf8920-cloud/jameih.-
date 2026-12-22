/* v72 — (1) توقيع المستفيد على الشاشة + إقرارات  (2) صور/توقيع إثبات التسليم على الكشف  (3) إملاء صوتي لملاحظات الزيارة
         (4) شاشة «النهارده»  (5) تنبيه نسخة احتياطية أسبوعي + نسخة محلية + استرجاع المحذوف من ملف (إضافة فقط) */
(function(){
'use strict';
var $=function(i){return document.getElementById(i)};
var E=function(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})};
var X=function(){window.EXTRA=window.EXTRA||{};return window.EXTRA};
var uid=function(){return (crypto.randomUUID&&crypto.randomUUID())||String(Date.now())+Math.random()};
var today=function(){return new Date().toLocaleDateString('en-CA')};
var G=function(n){try{switch(n){case 'cases':return typeof cases!=='undefined'?cases:[];case 'distributions':return typeof distributions!=='undefined'?distributions:[];case 'donations':return typeof donations!=='undefined'?donations:[];case 'volunteers':return typeof volunteers!=='undefined'?volunteers:[];case 'memberships':return typeof memberships!=='undefined'?memberships:[];case 'users':return typeof users!=='undefined'?users:[];case 'boardMinutes':return typeof boardMinutes!=='undefined'?boardMinutes:[]}}catch(e){}return []};
function tst(m){try{if(typeof window.tst==='function')return window.tst(m)}catch(e){}try{if(typeof toast==='function')return toast(m)}catch(e){}}
function persist(){try{if(typeof save==='function')save()}catch(e){}}
function who(){try{return (typeof session!=='undefined'&&session&&session.name)||''}catch(e){return ''}}
function role(){try{return (typeof session!=='undefined'&&session&&session.role)||''}catch(e){return ''}}
function host(id){var m=document.querySelector('#app main');if(m&&!$(id))m.insertAdjacentHTML('beforeend','<section id="'+id+'" class="page"></section>');return $(id)}
function printHtml(html,title){
  if(window.JKHNative&&typeof JKHNative.printHtml==='function'){try{JKHNative.printHtml(html,title);return}catch(e){}}
  var f=document.createElement('iframe');f.style.cssText='position:fixed;left:-9999px;width:0;height:0;border:0';document.body.appendChild(f);
  f.contentDocument.open();f.contentDocument.write(html);f.contentDocument.close();
  setTimeout(function(){try{f.contentWindow.focus();f.contentWindow.print()}catch(e){var w=window.open('');w.document.write(html);w.document.close()}setTimeout(function(){f.remove()},4000)},600)}
var ORG='جمعية الخير للجميع',LOGO=function(){return window.JKH_LOGO||'logo.jpg'};
function overlay(html,id){var old=$(id);if(old)old.remove();var o=document.createElement('div');o.id=id;o.style.cssText='position:fixed;inset:0;background:#0008;z-index:100002;display:flex;justify-content:center;align-items:flex-start;padding:4vh 10px;overflow:auto';
  o.innerHTML='<div style="background:#fff;border-radius:14px;width:100%;max-width:560px;direction:rtl;padding:14px;margin:auto 0">'+html+'</div>';document.body.appendChild(o);return o}

/* ============ 1) لوحة التوقيع ============ */
function pad(parent,opt){
  opt=opt||{};var c=document.createElement('canvas');var W=opt.w||520,H=opt.h||170;c.width=W;c.height=H;
  c.style.cssText='width:100%;max-width:'+W+'px;height:auto;aspect-ratio:'+W+'/'+H+';border:2px dashed #16864b;border-radius:10px;background:#fff;touch-action:none;display:block';
  parent.appendChild(c);var x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,W,H);x.lineWidth=3;x.lineCap='round';x.lineJoin='round';x.strokeStyle='#111';
  var drawing=false,strokes=0,last=null;
  function pt(e){var r=c.getBoundingClientRect();return {x:(e.clientX-r.left)*W/r.width,y:(e.clientY-r.top)*H/r.height}}
  c.addEventListener('pointerdown',function(e){e.preventDefault();drawing=true;last=pt(e);try{c.setPointerCapture(e.pointerId)}catch(x2){}x.beginPath();x.moveTo(last.x,last.y);x.lineTo(last.x+.1,last.y+.1);x.stroke();strokes++});
  c.addEventListener('pointermove',function(e){if(!drawing)return;e.preventDefault();var p=pt(e);x.beginPath();x.moveTo(last.x,last.y);x.lineTo(p.x,p.y);x.stroke();last=p});
  var end=function(){drawing=false};c.addEventListener('pointerup',end);c.addEventListener('pointercancel',end);c.addEventListener('pointerleave',end);
  return {canvas:c,empty:function(){return strokes===0},clear:function(){x.fillStyle='#fff';x.fillRect(0,0,W,H);strokes=0},data:function(){return c.toDataURL('image/png')},
    // اختبار: رسم خط برمجيًا
    _scribble:function(){x.beginPath();x.moveTo(30,100);x.bezierCurveTo(100,10,160,160,260,60);x.stroke();strokes++}}
}
function signDialog(o,cb){
  var ov=overlay('<h3 style="margin:0 0 8px">'+E(o.title||'توقيع')+'</h3>'+(o.text!=null?'<textarea id="f72Txt" rows="5" style="width:100%">'+E(o.text)+'</textarea>':'')
   +(o.askName?'<div class="field"><label>اسم الموقّع</label><input id="f72Nm" value="'+E(o.name||'')+'"></div>':'')
   +'<div style="margin:8px 0 4px">وقّع بإصبعك داخل المربع:</div><div id="f72Pad"></div><div style="display:flex;gap:8px;margin-top:10px;flex-wrap:wrap"><button class="primary" id="f72Ok">حفظ التوقيع</button><button class="secondary" id="f72Cl">مسح</button><button class="secondary" id="f72X">إلغاء</button></div>','f72SignOv');
  var p=pad($('f72Pad'));window.__f72pad=p;
  $('f72Cl').onclick=function(){p.clear()};$('f72X').onclick=function(){ov.remove()};
  $('f72Ok').onclick=function(){if(p.empty())return alert('لم يتم التوقيع بعد.');var r={img:p.data(),text:$('f72Txt')?$('f72Txt').value:'',name:$('f72Nm')?$('f72Nm').value.trim():''};ov.remove();cb(r)}
}
var DECL={reg:'أقرّ أنا الموقّع أدناه بأن جميع البيانات والمستندات التي قدّمتها لـ«'+ORG+'» صحيحة وكاملة، وأتعهد بإخطار الجمعية بأي تغيير يطرأ على حالتي الاجتماعية أو دخل الأسرة، وأوافق على استخدام بياناتي لأغراض الدراسة الاجتماعية وصرف المساعدات فقط. وأعلم أن تقديم بيانات غير صحيحة يُلغي استحقاقي للمساعدة.',
  rec:'أقرّ بأنني استلمت المساعدة الموضحة من «'+ORG+'» بتاريخ اليوم، وأن ما استلمته مطابق لما هو مسجل باسمي.'};
function signsOf(c){return c.signs=c.signs||[]}
function declHtml(c,s){
  var css='@page{size:A4;margin:14mm}*{box-sizing:border-box}body{font-family:Tahoma,Arial,sans-serif;color:#111}.h{display:flex;align-items:center;gap:12px;border-bottom:2px solid #16864b;padding-bottom:8px}.h img{width:64px}.h h1{margin:0;color:#16864b;font-size:20px}.b{margin-top:18px;font-size:16px;line-height:2}.f{margin-top:14px;font-size:15px}.sg{margin-top:26px;display:flex;justify-content:space-between;align-items:flex-end}.sg div{width:46%;text-align:center}.sg img{max-width:100%;height:80px;object-fit:contain;border-bottom:1px solid #444}.sg small{display:block;border-top:1px solid #444;padding-top:3px}';
  return '<!doctype html><html dir="rtl" lang="ar"><meta charset="utf-8"><title>'+E(s.kind)+'</title><style>'+css+'</style><body><div class="h"><img src="'+E(LOGO())+'"><div><h1>'+ORG+'</h1><div>'+E(s.kind)+'</div></div><div style="margin-right:auto;font-size:13px">التاريخ: '+E(s.date)+'</div></div>'
   +'<div class="f">الاسم: <b>'+E(s.name||c.name)+'</b> — رقم الحالة: <b>'+E(c.no)+'</b>'+(c.nid?' — الرقم القومي: '+E(c.nid):'')+'</div><div class="b">'+E(s.text).replace(/\n/g,'<br>')+'</div>'
   +'<div class="sg"><div><img src="'+E(s.img)+'"><small>توقيع المقرّ</small></div><div><br><br><small>الموظف المسؤول'+(s.by?': '+E(s.by):'')+'</small></div></div></body></html>'}
function renderSigns(c,box){
  var L=signsOf(c);
  box.innerHTML='<div class="card"><h2>✍ التوقيعات والإقرارات ('+L.length+')</h2><div class="muted">يوقّع المستفيد بإصبعه على الشاشة، ويتحفظ التوقيع مع ملف الحالة، وتقدر تطبع الإقرار.</div>'
   +'<div class="toolbar"><button class="primary" id="f72R">＋ إقرار صحة بيانات (تسجيل)</button><button class="secondary" id="f72V">＋ إقرار استلام</button></div>'
   +(L.length?'<div style="overflow:auto"><table><thead><tr><th>التاريخ</th><th>النوع</th><th>الموقّع</th><th>التوقيع</th><th>بواسطة</th><th></th></tr></thead><tbody>'+L.map(function(s,i){return '<tr><td>'+E(s.date)+'</td><td>'+E(s.kind)+'</td><td>'+E(s.name||'')+'</td><td><img src="'+E(s.img)+'" style="height:42px;border:1px solid #ddd;background:#fff"></td><td>'+E(s.by||'')+'</td><td><button class="secondary" data-p="'+i+'">🖨 طباعة</button> <button class="danger" data-d="'+i+'">حذف</button></td></tr>'}).join('')+'</tbody></table></div>':'<div class="empty">لا توجد توقيعات بعد.</div>')+'</div>';
  var add=function(kind,txt){signDialog({title:kind+' — '+c.name,text:txt,askName:true,name:c.name},function(r){signsOf(c).unshift({id:uid(),kind:kind,date:today(),text:r.text,name:r.name||c.name,img:r.img,by:who()});persist();renderSigns(c,box);tst('تم حفظ التوقيع')})};
  $('f72R').onclick=function(){add('إقرار صحة بيانات',DECL.reg)};$('f72V').onclick=function(){add('إقرار استلام',DECL.rec)};
  box.querySelectorAll('[data-p]').forEach(function(b){b.onclick=function(){printHtml(declHtml(c,L[+b.dataset.p]),'إقرار '+c.name)}});
  box.querySelectorAll('[data-d]').forEach(function(b){b.onclick=function(){if(confirm('حذف هذا التوقيع؟')){L.splice(+b.dataset.d,1);persist();renderSigns(c,box)}}});
}
function ensureTab(){
  var tabs=$('dtabs');if(!tabs||$('f72s'))return;var host2=$('visits')&&$('visits').parentNode;if(!host2)return;
  var b=document.createElement('button');b.type='button';b.textContent='التوقيعات';b.onclick=function(){dt('f72s',b)};tabs.appendChild(b);var p=document.createElement('div');p.id='f72s';p.className='hidden';host2.appendChild(p)}
function refreshTab(){ensureTab();var c=typeof current!=='undefined'?current:null;if(c&&$('f72s'))renderSigns(c,$('f72s'))}

/* ============ 2) إثبات التسليم على الكشف ============ */
function sheetOf(id){return (X().sheets||[]).find(function(z){return z.id===id})}
function compress(file,max,q){return new Promise(function(res,rej){var fr=new FileReader();fr.onerror=function(){rej(new Error('تعذر قراءة الصورة'))};fr.onload=function(){var im=new Image();im.onerror=function(){rej(new Error('ملف غير صالح كصورة'))};im.onload=function(){var s=Math.min(1,max/Math.max(im.width,im.height)),cv=document.createElement('canvas');cv.width=Math.round(im.width*s);cv.height=Math.round(im.height*s);cv.getContext('2d').drawImage(im,0,0,cv.width,cv.height);cv.toBlob(function(b){b?res(b):rej(new Error('تعذر ضغط الصورة'))},'image/jpeg',q)};im.src=fr.result};fr.readAsDataURL(file)})}
function markRecv(sh,i,what){var r=sh.rows[i];r.signAt=new Date().toISOString();r.signBy=who();var cb=$('shr'+i);if(cb&&!cb.disabled)cb.checked=true;persist();tst('تم حفظ '+what+' '+(r.caseName||r.name)+' — اضغط «حفظ حالة الاستلام» لإتمام التسجيل');decorate()}
function signRow(sh,i){
  var r=sh.rows[i],nm=(r.caseName||r.name);
  var ov=overlay('<h3 style="margin:0 0 8px">استلام — '+E(nm)+'</h3><div class="muted">اختار طريقة الإثبات:</div><div style="display:flex;gap:8px;flex-wrap:wrap;margin:10px 0"><button class="primary" id="f72mS">✍ توقيع بالإصبع</button><button class="primary" id="f72mP">👆 بصمة على الشاشة</button><label class="primary" style="padding:9px 13px;border-radius:10px;cursor:pointer">📷 صورة بصمة بالحبر / ختم<input type="file" id="f72mF" accept="image/*" capture="environment" style="display:none"></label></div>'+((r.sign||r.print)?'<button class="danger" id="f72mD">مسح الموجود</button> ':'')+'<button class="secondary" id="f72mX">إغلاق</button>','f72ModeOv');
  $('f72mX').onclick=function(){ov.remove()};
  if($('f72mD'))$('f72mD').onclick=function(){delete r.sign;delete r.print;persist();ov.remove();decorate()};
  $('f72mS').onclick=function(){ov.remove();signDialog({title:'توقيع المستلم — '+nm,askName:false},function(x){r.sign=x.img;markRecv(sh,i,'توقيع')})};
  $('f72mP').onclick=function(){ov.remove();signDialog({title:'بصمة المستلم — '+nm+' (يضغط بإبهامه على المربع ويحرّكه قليلًا)',askName:false},function(x){r.print=x.img;markRecv(sh,i,'بصمة')})};
  $('f72mF').onchange=async function(){var f=this.files[0];this.value='';if(!f)return;try{var b=await compress(f,500,.7);var fr=new FileReader();fr.onload=function(){r.print=fr.result;ov.remove();markRecv(sh,i,'صورة البصمة')};fr.readAsDataURL(b)}catch(e){alert('تعذر: '+((e&&e.message)||e))}}}
function printSigned(sh){
  if(window.JKHSign84&&JKHSign84.printSheet){JKHSign84.printSheet(sh).catch(function(e){alert('تعذر تجهيز الكشف: '+(e&&e.message||e))});return}
  var css='@page{size:A4;margin:10mm}body{font-family:Tahoma,Arial,sans-serif}table{width:100%;border-collapse:collapse;font-size:12px}th,td{border:1px solid #888;padding:4px 6px;text-align:right}th{background:#e8f5ee}td img{height:34px}td{height:38px}h2{color:#16864b;margin:0 0 6px}';
  printHtml('<!doctype html><html dir="rtl"><meta charset="utf-8"><title>'+E(sh.name)+'</title><style>'+css+'</style><body><h2>'+ORG+' — '+E(sh.name)+'</h2><div style="margin-bottom:6px">التاريخ: '+E(sh.date)+' — النوع: '+E(sh.type||'')+'</div><table><thead><tr><th>م</th><th>رقم الحالة</th><th>الاسم</th><th>الكمية</th><th>الاستلام</th><th>البصمة</th><th>التوقيع</th></tr></thead><tbody>'+sh.rows.map(function(r,i){return '<tr><td>'+(i+1)+'</td><td>'+E(r.caseNo||'')+'</td><td>'+E(r.caseName||r.name)+'</td><td>'+E(r.qty||'')+'</td><td>'+(r.received?'تم'+(r.recvAt?' '+E(String(r.recvAt).slice(0,10)):''):'—')+'</td><td>'+(r.print?'<img src="'+E(r.print)+'">':'')+'</td><td>'+(r.sign?'<img src="'+E(r.sign)+'">':'')+'</td></tr>'}).join('')+'</tbody></table></body></html>',sh.name)}
async function proofsDialog(sh){
  var JD=window.JKHDocs;var ov=overlay('<h3 style="margin:0 0 6px">📷 إثبات التسليم — '+E(sh.name)+'</h3><div class="muted">صور من التسليم (حد أقصى 6)، بتتضغط وتترفع لمخزن المستندات.</div><div id="f72Pr" style="display:flex;flex-wrap:wrap;gap:8px;margin:10px 0"></div><div style="display:flex;gap:8px;flex-wrap:wrap"><label class="primary" style="padding:9px 13px;border-radius:10px;cursor:pointer">📷 التقاط / اختيار صورة<input type="file" id="f72F" accept="image/*" capture="environment" style="display:none"></label><button class="secondary" id="f72C">إغلاق</button></div><div id="f72Pm" class="muted" style="margin-top:6px"></div>','f72ProofOv');
  $('f72C').onclick=function(){ov.remove()};
  async function draw(){var box=$('f72Pr');if(!box)return;var L=sh.proofs=sh.proofs||[];box.innerHTML=L.length?'':'<div class="empty">لا توجد صور بعد.</div>';
    for(var i=0;i<L.length;i++){(function(p,i){var d=document.createElement('div');d.style.cssText='width:120px;text-align:center';d.innerHTML='<a target="_blank" rel="noopener"><img style="width:120px;height:90px;object-fit:cover;border-radius:8px;border:1px solid #ccc;background:#eee"></a><small>'+E((p.date||'').slice(0,10))+'</small><br><button class="danger" style="padding:2px 8px">حذف</button>';box.appendChild(d);
      Promise.resolve(JD&&JD.resolve?JD.resolve(p.path.indexOf('http')===0?p.path:('/storage/v1/object/public/case-documents/'+p.path)):p.path).then(function(u){var a=d.querySelector('a');a.href=u;d.querySelector('img').src=u}).catch(function(){});
      d.querySelector('button').onclick=function(){if(confirm('حذف الصورة من الكشف؟ (الملف يفضل في المخزن)')){L.splice(i,1);persist();draw()}}})(L[i],i)}}
  $('f72F').onchange=async function(){var f=this.files[0];this.value='';if(!f)return;var m=$('f72Pm');sh.proofs=sh.proofs||[];
    if(sh.proofs.length>=6){m.textContent='وصلت للحد الأقصى (6 صور).';return}
    if(typeof sb==='undefined'||!sb||!JD||!JD.upload){m.textContent='الاتصال بمخزن المستندات غير جاهز.';return}
    try{m.textContent='جارٍ ضغط ورفع الصورة…';var blob=await compress(f,1280,.6);var path='proofs/'+sh.id+'/'+Date.now()+'.jpg';
      var r=await JD.upload(sb,'case-documents',path,blob,{contentType:'image/jpeg',upsert:false});if(r&&r.error)throw r.error;
      sh.proofs.push({path:(r&&r.data&&r.data.path)||path,date:new Date().toISOString(),by:who(),size:blob.size});persist();m.textContent='تم رفع الصورة ✔';draw()}
    catch(e){m.textContent='تعذر الرفع: '+((e&&e.message)||e)}};
  draw()}
function decorate(){
  var ov=$('shOv');if(!ov)return;var pb=ov.querySelector('button[onclick^="Sheets.print("]');if(!pb)return;
  var id=(pb.getAttribute('onclick').match(/'([^']+)'/)||[])[1],sh=id&&sheetOf(id);if(!sh)return;
  if(!ov.querySelector('[data-f72p]')){var mk=function(t,fn,k){var b=document.createElement('button');b.className='secondary';b.setAttribute(k,'1');b.textContent=t;b.onclick=fn;pb.parentNode.appendChild(document.createTextNode(' '));pb.parentNode.appendChild(b)};
    mk('📷 إثبات التسليم'+((sh.proofs||[]).length?' ('+sh.proofs.length+')':''),function(){proofsDialog(sh)},'data-f72p');mk('🖨 كشف بالتوقيعات والبصمات',function(){printSigned(sh)},'data-f72q')}
  sh.rows.forEach(function(r,i){var cb=$('shr'+i);if(!cb)return;var td=cb.parentNode;if(td.querySelector('[data-f72r="'+i+'"]'))return;
    var b=document.createElement('button');b.type='button';b.className='secondary';b.setAttribute('data-f72r',i);b.style.cssText='padding:2px 7px;margin-inline-start:4px';b.textContent=(r.sign||r.print)?(r.print&&!r.sign?'👆✔':'✍✔'):'✍';b.title='توقيع / بصمة المستلم';b.onclick=function(){signRow(sh,i)};td.appendChild(b)})}

/* ============ 3) إملاء صوتي ============ */
function speechSupported(){return !!(window.SpeechRecognition||window.webkitSpeechRecognition)}
function attachMic(ta,btn,msg){
  var R=window.SpeechRecognition||window.webkitSpeechRecognition;if(!R){msg.textContent='الإملاء الصوتي غير مدعوم في هذا المتصفح/التطبيق. اكتب الملاحظة يدويًا (يشتغل غالبًا في كروم على الموبايل).';return}
  var rec=null,on=false,base='';
  btn.onclick=function(){
    if(on){rec&&rec.stop();return}
    rec=new R();rec.lang='ar-EG';rec.continuous=true;rec.interimResults=true;base=ta.value?ta.value.replace(/\s+$/,'')+' ':'';
    rec.onresult=function(e){var fin='',tmp='';for(var i=e.resultIndex;i<e.results.length;i++){var t=e.results[i][0].transcript;if(e.results[i].isFinal)fin+=t;else tmp+=t}
      if(fin)base+=fin+' ';ta.value=base+tmp};
    rec.onerror=function(e){on=false;btn.textContent='🎤 إملاء صوتي';msg.textContent='تعذر الإملاء: '+(e.error==='not-allowed'?'لازم تسمح بالميكروفون':e.error||'')};
    rec.onend=function(){on=false;btn.textContent='🎤 إملاء صوتي';ta.value=base.trim();msg.textContent='راجع النص المكتوب — دقة اللهجة العامية مش مضمونة.'};
    try{rec.start();on=true;btn.textContent='⏹ إيقاف';msg.textContent='بيسمع… اتكلم بوضوح'}catch(e){msg.textContent='تعذر تشغيل الميكروفون'}}}
function visitDialog(){
  var c=typeof current!=='undefined'?current:null;if(!c)return;
  var ov=overlay('<h3 style="margin:0 0 8px">إضافة متابعة — '+E(c.name)+'</h3><div class="formgrid"><div class="field"><label>النوع</label><select id="f72K"><option>زيارة</option><option>مكالمة</option><option>بحث اجتماعي</option></select></div><div class="field"><label>التاريخ</label><input type="date" id="f72D" value="'+today()+'"></div></div>'
   +'<div class="field"><label>ملخص المتابعة ونتيجتها</label><textarea id="f72N" rows="6" style="width:100%"></textarea></div><div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap"><button class="secondary" id="f72Mic" type="button">🎤 إملاء صوتي</button><small id="f72Mm" class="muted"></small></div>'
   +'<div class="field" style="margin-top:8px"><label>موعد المتابعة القادمة (اختياري)</label><input type="date" id="f72Nx"></div><div style="display:flex;gap:8px;margin-top:10px"><button class="primary" id="f72Sv">حفظ</button><button class="secondary" id="f72Cx">إلغاء</button></div>','f72VisitOv');
  attachMic($('f72N'),$('f72Mic'),$('f72Mm'));$('f72Cx').onclick=function(){ov.remove()};
  $('f72Sv').onclick=function(){var note=$('f72N').value.trim();if(!note)return alert('اكتب ملخص المتابعة.');
    c.visits.unshift({kind:$('f72K').value,date:$('f72D').value||today(),by:who(),note:note,result:note,next:$('f72Nx').value||''});persist();ov.remove();try{renderDetail()}catch(e){}}}

/* ============ 4) النهارده ============ */
function daysAgo(iso){return Math.floor((new Date(today()+'T12:00:00')-new Date(iso))/86400000)}
function dueVisits(){var out=[];G('cases').forEach(function(c){var vs=c.visits||[];var nx=vs.filter(function(v){return v.next}).sort(function(a,b){return String(b.date).localeCompare(String(a.date))})[0];
  if(!nx||nx.next>today())return;if(vs.some(function(v){return v.date>=nx.next}))return;out.push({c:c,next:nx.next})});return out.sort(function(a,b){return a.next.localeCompare(b.next)})}
function latePlans(){var o=[];try{(X().aidPlans||[]).forEach(function(p){if(p.active===false||!window.AID66)return;var s=AID66.stateOf(p);if(s[0]!=='قادمة'){var c=G('cases').find(function(z){return z.id===p.caseId});if(c)o.push({p:p,c:c,s:s})}})}catch(e){}return o}
function openSheets(){return (X().sheets||[]).filter(function(s){return s.status!=='تم التسليم'})}
function phoneOf(c){return c.phone||c.husbandPhone||c.wifePhone||c.wa||''}
function intl(p){p=String(p||'').replace(/\D/g,'');if(!p)return '';if(p.indexOf('00')===0)p=p.slice(2);else if(p[0]==='0')p='20'+p.slice(1);return p}
function waBtn(c,text){var p=intl(phoneOf(c));return p?' <a class="secondary" style="padding:3px 8px;border-radius:8px;text-decoration:none" target="_blank" href="https://wa.me/'+p+'?text='+encodeURIComponent(text)+'">📲</a>':''}
function bcred(){var c=window.__inboxCred;if(!c||typeof sb==='undefined'||!sb)throw new Error('انتهت الجلسة أو الاتصال غير جاهز');return {p_u:c.u,p_p:c.p}}
async function brpc(fn,extra){var r=await sb.rpc(fn,Object.assign(bcred(),extra||{}));if(r.error)throw r.error;return r.data}
async function cloudBackups(){try{var l=await brpc('backup_list');return Array.isArray(l)&&l.length?l[0]:null}catch(e){return null}}
function lastLocalBackup(){var v=X().lastLocalBackup;return v?v:''}
async function localBackup(){
  var st=window.statePayload?statePayload():{};var name='نسخة-احتياطية-'+today()+'.json';
  var blob=new Blob([JSON.stringify({app:'JKH',kind:'full',takenAt:new Date().toISOString(),by:who(),state:st})],{type:'application/json'});
  var a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();setTimeout(function(){a.remove();URL.revokeObjectURL(a.href)},1500);
  X().lastLocalBackup=new Date().toISOString();persist();return name}
window.renderF72Today=async function(){
  var b=host('f72Today');if(!b)return;
  var dv=dueVisits(),lp=latePlans(),os=openSheets(),lb=lastLocalBackup(),days=lb?daysAgo(lb):null;
  var sec=function(t,n,body){return '<div class="card"><h2>'+t+' <span class="badge'+(n?' o':'')+'">'+n+'</span></h2>'+(n?body:'<div class="empty">لا يوجد ✔</div>')+'</div>'};
  b.innerHTML='<div class="card"><h2>📅 النهارده — '+new Date().toLocaleDateString('ar-EG',{weekday:'long',day:'numeric',month:'long'})+'</h2><div class="muted">كل المطلوب متابعته في مكان واحد.</div></div>'
   +sec('🏠 زيارات / متابعات مستحقة',dv.length,'<div style="overflow:auto"><table><tbody>'+dv.slice(0,40).map(function(x){return '<tr><td><b>'+E(x.c.name)+'</b><br><small>رقم '+E(x.c.no)+'</small></td><td>الموعد: '+E(x.next)+(x.next<today()?' <span class="badge r">متأخرة '+daysAgo(x.next)+' يوم</span>':'')+'</td><td><button class="secondary" data-o="'+x.c.id+'">فتح</button>'+waBtn(x.c,'السلام عليكم '+x.c.name+'\nنود التواصل معكم بخصوص متابعة ملفكم في '+ORG+'.')+'</td></tr>'}).join('')+'</tbody></table></div>')
   +sec('🔁 مساعدات دورية مستحقة / متأخرة',lp.length,'<div style="overflow:auto"><table><tbody>'+lp.slice(0,40).map(function(x){return '<tr><td><b>'+E(x.c.name)+'</b></td><td>'+E(x.p.item)+'</td><td><span class="badge '+x.s[1]+'">'+E(x.s[0])+'</span> '+E(x.s[2])+'</td></tr>'}).join('')+'</tbody></table></div><div style="margin-top:6px"><button class="secondary" data-g="a66Plans">فتح المساعدات الدورية</button></div>')
   +sec('📋 كشوف لم يتم تسليمها',os.length,'<div style="overflow:auto"><table><tbody>'+os.slice(0,30).map(function(s){var rec=(s.rows||[]).filter(function(r){return r.received}).length;return '<tr><td><b>'+E(s.name)+'</b></td><td>'+E(s.date)+'</td><td>'+rec+' / '+(s.rows||[]).length+' مستلم</td><td><button class="secondary" data-sh="'+s.id+'">فتح</button></td></tr>'}).join('')+'</tbody></table></div>')
   +'<div id="f72Stock"></div>'
   +'<div class="card"><h2>💾 النسخ الاحتياطية</h2><div id="f72Bk" class="muted">جارٍ الفحص…</div><div class="toolbar" style="margin-top:8px"><button class="primary" id="f72BkNow">⬇ نسخة على جهازك الآن</button><button class="secondary" id="f72BkCloud">☁ نسخة سحابية الآن</button><button class="secondary" id="f72Rest">↩ استرجاع المحذوف من ملف</button></div><div id="f72RestBox"></div></div>';
  b.querySelectorAll('[data-o]').forEach(function(x){x.onclick=function(){window.goPage('cases');if(window.openDetail)openDetail(x.dataset.o)}});
  b.querySelectorAll('[data-g]').forEach(function(x){x.onclick=function(){window.goPage(x.dataset.g)}});
  b.querySelectorAll('[data-sh]').forEach(function(x){x.onclick=function(){window.goPage('pendingSheets');if(window.Sheets)Sheets.open(x.dataset.sh)}});
  $('f72BkNow').onclick=async function(){var n=await localBackup();tst('تم تنزيل '+n);window.renderF72Today()};
  $('f72BkCloud').onclick=async function(){try{await brpc('backup_create',{p_reason:'نسخة من شاشة النهارده'});tst('تم أخذ نسخة سحابية');window.renderF72Today()}catch(e){alert('تعذر: '+((e&&e.message)||e))}};
  $('f72Rest').onclick=restoreUI;
  var cb=await cloudBackups(),parts=[];
  parts.push(lb?('آخر نسخة على جهاز: <b>'+E(lb.slice(0,10))+'</b> (قبل '+days+' يوم)'+(days>7?' <span class="badge r">أكتر من أسبوع</span>':'')):'<span class="badge r">لم تُنزَّل نسخة على جهاز من قبل</span>');
  if(cb)parts.push('آخر نسخة سحابية: <b>'+E(String(cb.taken_at||'').slice(0,10))+'</b>');
  if($('f72Bk'))$('f72Bk').innerHTML=parts.join('<br>');
  try{if(typeof window.JKHRpc==='function'){var ex=await window.JKHRpc('fin_stock_expiring',{p_days:30});if($('f72Stock')&&Array.isArray(ex))$('f72Stock').innerHTML=sec('⏳ أصناف قربت صلاحيتها (30 يوم)',ex.length,'<div style="overflow:auto"><table><tbody>'+ex.slice(0,30).map(function(r){return '<tr><td><b>'+E(r.item_name||r.item)+'</b></td><td>'+E(r.wh)+'</td><td>'+E(r.qty)+'</td><td>'+E(String(r.expiry||'').slice(0,10))+'</td></tr>'}).join('')+'</tbody></table></div>')}}catch(e){}
};
/* استرجاع إضافة فقط */
var RS_LISTS=['cases','distributions','donations','volunteers','memberships','boardMinutes'],RS_EXTRA=['donors','sheets','expenses','donCampaigns','aidPlans'];
function planRestore(st){var plan=[],ex=st.extra||{};
  RS_LISTS.forEach(function(k){var cur=G(k),have={};cur.forEach(function(r){if(r&&r.id)have[r.id]=1});var miss=(st[k]||[]).filter(function(r){return r&&r.id&&!have[r.id]});if(miss.length)plan.push({k:k,label:{cases:'حالات',distributions:'توزيعات',donations:'تبرعات',volunteers:'متطوعون',memberships:'عضويات',boardMinutes:'محاضر'}[k],miss:miss,kind:'list'})});
  RS_EXTRA.forEach(function(k){var cur=X()[k]||[],have={};cur.forEach(function(r){if(r&&r.id)have[r.id]=1});var miss=(ex[k]||[]).filter(function(r){return r&&r.id&&!have[r.id]});if(miss.length)plan.push({k:k,label:{donors:'متبرعون',sheets:'كشوف',expenses:'مصروفات',donCampaigns:'حملات',aidPlans:'مساعدات دورية'}[k],miss:miss,kind:'extra'})});return plan}
function applyRestore(plan,sel){var n=0;plan.forEach(function(p){if(!sel[p.k])return;if(p.kind==='list'){var arr=G(p.k);p.miss.forEach(function(r){arr.push(r);n++})}else{X()[p.k]=X()[p.k]||[];p.miss.forEach(function(r){X()[p.k].push(r);n++})}});if(n){persist();try{if(window.renderAll)renderAll()}catch(e){}}return n}
function restoreUI(){
  var box=$('f72RestBox');box.innerHTML='<div class="notice" style="margin:8px 0">اختار ملف نسخة احتياطية (.json). هنعرض لك السجلات <b>الموجودة في الملف وغير موجودة دلوقتي</b> وتضيفها فقط. مفيش حاجة موجودة بتتمسح أو تتعدل.</div><input type="file" id="f72RF" accept=".json,application/json">';
  $('f72RF').onchange=async function(){var f=this.files[0];if(!f)return;var R=box;
    try{var j=JSON.parse(await f.text());var st=j.state||j;if(!st||typeof st!=='object'||!(st.cases||st.extra||st.donations))throw new Error('الملف مش نسخة احتياطية للبرنامج');
      var plan=planRestore(st);window.__f72plan=plan;
      if(!plan.length){R.innerHTML+='<div class="badge" style="display:block;padding:10px;margin-top:8px;background:#e8f5ee">لا يوجد سجلات ناقصة — كل ما في الملف موجود بالفعل.</div>';return}
      R.innerHTML+='<div style="margin-top:8px">'+plan.map(function(p){return '<label style="display:block;margin:4px 0"><input type="checkbox" data-r="'+p.k+'" checked> إضافة <b>'+p.miss.length+'</b> '+p.label+'</label>'}).join('')+'</div><button class="primary" id="f72RGo" style="margin-top:6px">استرجاع المحدد (إضافة فقط)</button>';
      $('f72RGo').onclick=function(){var sel={};R.querySelectorAll('[data-r]').forEach(function(c){if(c.checked)sel[c.dataset.r]=1});if(!Object.keys(sel).length)return;if(!confirm('سيتم إضافة السجلات الناقصة المحددة فقط. متابعة؟'))return;var n=applyRestore(plan,sel);tst('تم استرجاع '+n+' سجل');window.renderF72Today()}
    }catch(e){R.innerHTML+='<div class="badge r" style="display:block;padding:10px;margin-top:8px">'+E((e&&e.message)||e)+'</div>'}}}
/* شريط التنبيه الأسبوعي للمدير */
function backupBar(){
  if(role()!=='مدير النظام'||$('f72Bar')||!$('app')||!$('app').classList.contains('show'))return;
  try{if(localStorage.getItem('jkh_bk_snooze')===today())return}catch(e){}
  var lb=lastLocalBackup(),d=lb?daysAgo(lb):null;if(lb&&d<=7)return;
  var b=document.createElement('div');b.id='f72Bar';b.style.cssText='position:fixed;top:0;left:0;right:0;z-index:9500;background:#b45309;color:#fff;padding:8px 12px;display:flex;gap:10px;align-items:center;justify-content:center;flex-wrap:wrap;font-size:14px;direction:rtl';
  b.innerHTML='<span>'+(lb?'مرّ '+d+' يوم على آخر نسخة احتياطية على الجهاز':'لم تُنزَّل نسخة احتياطية على الجهاز بعد')+'</span><button id="f72BarGo" style="border:0;border-radius:8px;padding:5px 12px;cursor:pointer">⬇ نزّل نسخة الآن</button><button id="f72BarLater" style="border:0;border-radius:8px;padding:5px 12px;cursor:pointer;background:#ffffff33;color:#fff">لاحقًا</button>';
  document.body.appendChild(b);$('f72BarGo').onclick=async function(){var n=await localBackup();b.remove();tst('تم تنزيل '+n)};
  $('f72BarLater').onclick=function(){try{localStorage.setItem('jkh_bk_snooze',today())}catch(e){}b.remove()}}

window.JKHField72={pad:pad,signDialog:signDialog,declHtml:declHtml,dueVisits:dueVisits,latePlans:latePlans,planRestore:planRestore,applyRestore:applyRestore,localBackup:localBackup,compress:compress,visitDialog:visitDialog,speechSupported:speechSupported,attachMic:attachMic,printSigned:printSigned,backupBar:backupBar};
function init(){
  var rd=window.renderDetail;if(typeof rd==='function'&&!rd.__f72){var w=function(){var r=rd.apply(this,arguments);try{refreshTab()}catch(e){}return r};w.__f72=1;window.renderDetail=w;try{renderDetail=w}catch(e){}}
  window.addVisit=visitDialog;try{addVisit=visitDialog}catch(e){}
  host('f72Today');
  new MutationObserver(function(){try{decorate()}catch(e){}try{backupBar()}catch(e){}}).observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['class']});
  setTimeout(function(){try{backupBar()}catch(e){}},2500)}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',function(){setTimeout(init,0)});else setTimeout(init,0);
})();
