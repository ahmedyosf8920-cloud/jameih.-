/* v80 — طابور مراجعة المستندات اللي الأسر بترفعها من بوابة الاستعلام (inquiry.html)
   الصورة بتفضل في طابور مؤقت على الخادم لحد ما موظف يقبلها (بتتنقل لمخزن المستندات وتتضاف لملف الحالة باسمها) أو يرفضها (بتتمسح).
   الخادم: supabase/inq_v80.sql */
(function(){
'use strict';
var $=function(i){return document.getElementById(i)};
var E=function(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})};
function allCases(){try{return typeof cases!=='undefined'?cases:[]}catch(e){return[]}}
function tst(m){try{if(typeof window.tst==='function')return window.tst(m)}catch(e){}try{if(typeof toast==='function')return toast(m)}catch(e){}}
function who(){try{return (typeof session!=='undefined'&&session&&session.name)||''}catch(e){return ''}}
function role(){try{return (typeof session!=='undefined'&&session&&session.role)||''}catch(e){return ''}}
function persist(){try{if(typeof save==='function')save()}catch(e){}}
function host(id){var m=document.querySelector('#app main');if(m&&!$(id))m.insertAdjacentHTML('beforeend','<section id="'+id+'" class="page"></section>');return $(id)}
function ovl(html,id){var old=$(id);if(old)old.remove();var o=document.createElement('div');o.id=id;o.style.cssText='position:fixed;inset:0;background:#000b;z-index:100004;display:flex;justify-content:center;align-items:flex-start;padding:3vh 10px;overflow:auto';o.innerHTML='<div style="background:#fff;border-radius:14px;width:100%;max-width:620px;direction:rtl;padding:14px;margin:auto 0">'+html+'</div>';document.body.appendChild(o);return o}
function cred(){return window.__inboxCred||{}}
function sbc(){return (typeof sb!=='undefined'&&sb)||window.sb}
async function brpc(fn,args){var c=cred(),s=sbc();if(!s||!c.u)throw new Error('لازم تكون متصل وداخل بحسابك');var r=await s.rpc(fn,Object.assign({p_u:c.u,p_p:c.p},args||{}));if(r.error)throw new Error(r.error.message||String(r.error));return r.data}
var ST={tab:'pending',list:null,err:''};
function caseOf(id){return allCases().find(function(c){return c.id===id})}
function b64blob(b64,mime){var bin=atob(b64),u=new Uint8Array(bin.length);for(var i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);return new Blob([u],{type:mime})}
function fmt(s){try{return new Date(s).toLocaleString('ar-EG',{dateStyle:'medium',timeStyle:'short'})}catch(e){return String(s||'')}}
async function load(){ST.err='';try{ST.list=await brpc('inq_uploads_list',{p_status:ST.tab})}catch(e){ST.err=e.message;ST.list=[]}}
window.renderU80=async function(){
  var h=host('u80Inbox');if(!h)return;if(role()==='متطوع'){h.innerHTML='<div class="notice">الصفحة دي للموظفين فقط.</div>';return}
  h.innerHTML='<h2>📥 مستندات الأسر من البوابة</h2><div class="muted">جارٍ التحميل…</div>';await load();
  var L=ST.list||[];
  h.innerHTML='<h2>📥 مستندات الأسر من البوابة</h2><div class="notice">الأسرة بتصوّر بطاقة أو شهادة وترفعها من صفحة الاستعلام. هنا بتراجعها: <b>قبول</b> بيحفظها في ملف الحالة باسم تحدده، و<b>رفض</b> بيمسحها ويظهر للأسرة إنها مرفوضة (مع سبب لو كتبته). الصور المعلّقة بتتمسح تلقائيًا بعد 60 يوم.</div>'
   +'<div class="card"><div style="display:flex;gap:8px;flex-wrap:wrap">'+[['pending','قيد المراجعة'],['accepted','المقبولة'],['rejected','المرفوضة']].map(function(t){return '<button class="'+(ST.tab===t[0]?'primary':'secondary')+'" data-t="'+t[0]+'">'+t[1]+'</button>'}).join('')+'</div>'
   +(ST.err?'<div class="notice" style="background:#fdecea;color:#b71c1c;margin-top:8px">⚠ '+E(ST.err)+'</div>':'')
   +'<div style="overflow:auto;margin-top:8px">'+(L.length?'<table><thead><tr><th>الأسرة</th><th>النوع</th><th>ملاحظة</th><th>وقت الرفع</th><th></th></tr></thead><tbody>'+L.map(function(x){var c=caseOf(x.case_id);return '<tr><td><b>'+E(c?c.name:'(حالة غير موجودة)')+'</b><br><small>'+E(c?c.no:'')+'</small></td><td>'+E(x.kind)+'</td><td>'+E(x.note||'')+'</td><td>'+E(fmt(x.created_at))+(x.reviewed_by?'<br><small>راجعها: '+E(x.reviewed_by)+'</small>':'')+(x.review_note?'<br><small>'+E(x.review_note)+'</small>':'')+'</td><td>'+(x.status==='pending'?'<button class="primary" data-r="'+E(x.id)+'">مراجعة</button>':'')+(c?' <button class="secondary" data-o="'+E(c.id)+'">فتح الحالة</button>':'')+'</td></tr>'}).join('')+'</tbody></table>':'<div class="empty">'+(ST.tab==='pending'?'مفيش مستندات في الانتظار ✔':'لا يوجد')+'</div>')+'</div></div>';
  h.querySelectorAll('[data-t]').forEach(function(b){b.onclick=function(){ST.tab=b.getAttribute('data-t');window.renderU80()}});
  h.querySelectorAll('[data-o]').forEach(function(b){b.onclick=function(){try{window.goPage('cases');if(window.openDetail)openDetail(b.getAttribute('data-o'))}catch(e){}}});
  h.querySelectorAll('[data-r]').forEach(function(b){b.onclick=function(){review(b.getAttribute('data-r'))}})};
async function review(id){
  var x=(ST.list||[]).find(function(z){return z.id===id});if(!x)return;var c=caseOf(x.case_id),img;
  var o=ovl('<h3 style="margin:0 0 6px">مراجعة: '+E(x.kind)+' — '+E(c?c.name:'')+'</h3><div id="u80img" style="text-align:center;min-height:120px">جارٍ تحميل الصورة…</div>'
    +'<div style="margin-top:8px"><label>اسم المستند عند الحفظ</label><input id="u80nm" value="'+E(x.kind)+'" style="width:100%"></div>'
    +'<div style="margin-top:6px"><label>سبب الرفض (لو هترفض)</label><input id="u80rn" placeholder="مثال: الصورة مش واضحة، صوّرها تاني" style="width:100%"></div>'
    +'<div id="u80m" style="color:#b71c1c;font-size:13px;margin-top:6px"></div>'
    +'<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px"><button class="primary" id="u80ok"'+(c?'':' disabled')+'>✔ قبول وحفظ في ملف الحالة</button><button class="danger" id="u80no">✘ رفض</button><button class="secondary" id="u80x">إغلاق</button></div>','u80Ov');
  $('u80x').onclick=function(){o.remove()};
  try{var d=await brpc('inq_upload_get',{p_id:id});img=d;var im=new Image();im.style.cssText='max-width:100%;max-height:60vh;border-radius:8px;border:1px solid #cfe3d6';im.src='data:'+d.mime+';base64,'+d.data;$('u80img').textContent='';$('u80img').appendChild(im)}
  catch(e){$('u80img').textContent='⚠ '+e.message}
  var busy=function(v){['u80ok','u80no'].forEach(function(i){if($(i))$(i).disabled=v})};
  $('u80no').onclick=async function(){busy(true);try{await brpc('inq_upload_review',{p_id:id,p_status:'rejected',p_note:$('u80rn').value.trim()});o.remove();tst('تم الرفض');window.renderU80()}catch(e){$('u80m').textContent=e.message;busy(false)}};
  $('u80ok').onclick=async function(){
    var name=$('u80nm').value.trim();if(!name){$('u80m').textContent='اكتب اسم المستند';return}if(!img){$('u80m').textContent='الصورة لسه ما اتحملتش';return}
    busy(true);$('u80m').textContent='جارٍ الحفظ في مخزن المستندات…';
    try{var SB=sbc(),blob=b64blob(img.data,img.mime),path='cases/'+c.id+'/'+Date.now()+'.jpg';
      if(!SB||!window.JKHDocs)throw new Error('الاتصال بمخزن المستندات غير جاهز');
      var r=await JKHDocs.upload(SB,'case-documents',path,blob,{contentType:img.mime,upsert:false});if(r&&r.error)throw r.error;
      var pth=(r&&r.data&&r.data.path)||path,url='';try{url=SB.storage.from('case-documents').getPublicUrl(pth).data.publicUrl}catch(e){}
      c.docs=c.docs||[];c.docs.push({name:name,type:img.mime,date:new Date().toLocaleDateString('ar-EG'),url:url,path:pth,size:blob.size,by:who(),source:'بوابة الأسرة'});persist();
      try{await brpc('inq_upload_review',{p_id:id,p_status:'accepted',p_note:'',p_path:pth})}catch(e){tst('اتحفظ في الملف لكن تعذر تعليمه مقبول: '+e.message)}
      o.remove();try{if(typeof renderAll==='function')renderAll()}catch(e){}tst('تم الحفظ في ملف '+c.name);window.renderU80()}
    catch(e){$('u80m').textContent='فشل الحفظ: '+((e&&e.message)||e);busy(false)}}}
/* عدّاد في «النهارده» */
function wrapToday(){var orig=window.renderF72Today;if(typeof orig!=='function'||orig.__u80)return;
  var w=async function(){var r=await orig.apply(this,arguments);try{if(role()==='متطوع'||!cred().u||!sbc())return r;var b=$('f72Today');if(!b)return r;
      var l=await brpc('inq_uploads_list',{p_status:'pending'});var old=$('u80Today');if(old)old.remove();
      if(l&&l.length){b.insertAdjacentHTML('beforeend','<div class="card" id="u80Today"><h2>📥 مستندات من الأسر تنتظر المراجعة <span class="badge o">'+l.length+'</span></h2><button class="secondary" id="u80tg">فتح الطابور</button></div>');$('u80tg').onclick=function(){window.goPage('u80Inbox')}}}catch(e){}
    return r};w.__u80=1;window.renderF72Today=w}
function init(){host('u80Inbox');wrapToday()}
window.JKHUpq80={state:ST,load:load,review:review};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
