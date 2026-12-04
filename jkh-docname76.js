/* v76 — رفع مستندات الحالة: اسم لكل مستند + اختيار المصدر (كاميرا الموبايل / المعرض / الملفات) + إعادة تسمية */
(function(){
'use strict';
var $=function(i){return document.getElementById(i)};
var E=function(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})};
function tst(m){try{if(typeof window.tst==='function')return window.tst(m)}catch(e){}try{if(typeof toast==='function')return toast(m)}catch(e){}}
function persist(){try{if(typeof save==='function')save()}catch(e){}}
function who(){try{return (typeof session!=='undefined'&&session&&session.name)||''}catch(e){return ''}}
function cur(){try{return typeof current!=='undefined'?current:null}catch(e){return null}}
var SUG=['بطاقة الرقم القومي (وجه)','بطاقة الرقم القومي (ظهر)','شهادة ميلاد','قسيمة زواج / وثيقة','إثبات دخل','تقرير طبي','عقد إيجار','فاتورة كهرباء/مياه','صورة الحالة','أخرى'];
var MAXB=10000000;
function compress(file,max,q){return new Promise(function(res,rej){var fr=new FileReader();fr.onerror=function(){rej(new Error('تعذر قراءة الصورة'))};fr.onload=function(){var im=new Image();im.onerror=function(){rej(new Error('ملف غير صالح كصورة'))};im.onload=function(){var s=Math.min(1,max/Math.max(im.width,im.height)),cv=document.createElement('canvas');cv.width=Math.round(im.width*s);cv.height=Math.round(im.height*s);cv.getContext('2d').drawImage(im,0,0,cv.width,cv.height);cv.toBlob(function(b){b?res(b):rej(new Error('تعذر ضغط الصورة'))},'image/jpeg',q)};im.src=fr.result};fr.readAsDataURL(file)})}
function extOf(f){var n=(f.name||'').toLowerCase(),m=n.match(/\.([a-z0-9]{2,5})$/);if(m)return m[1];if(/pdf/.test(f.type))return 'pdf';if(/png/.test(f.type))return 'png';return 'jpg'}
var picked=null,prevUrl=null;
function setPicked(f,src){picked=f;var p=$('d76Pv');if(!p)return;if(prevUrl){try{URL.revokeObjectURL(prevUrl)}catch(e){}prevUrl=null}
  if(!f){p.innerHTML='<div class="muted">لم يتم اختيار ملف بعد.</div>';return}
  var kb=Math.round(f.size/1024);var isImg=/^image\//.test(f.type);
  p.innerHTML=(isImg?'<img id="d76Img" style="max-width:100%;max-height:200px;border-radius:8px;border:1px solid #ccc;display:block;margin-bottom:4px">':'<div style="font-size:30px">📄</div>')+'<small>'+E(f.name||'ملف')+' — '+(kb>1024?(kb/1024).toFixed(1)+' MB':kb+' KB')+(src?' — '+E(src):'')+'</small>';
  if(isImg){try{prevUrl=URL.createObjectURL(f);$('d76Img').src=prevUrl}catch(e){}}}
function open(opts){
  opts=opts||{};var c=cur();if(!c){alert('افتح ملف حالة أولًا');return}
  var old=$('d76Ov');if(old)old.remove();picked=null;
  var o=document.createElement('div');o.id='d76Ov';o.style.cssText='position:fixed;inset:0;background:#0008;z-index:100005;display:flex;justify-content:center;align-items:flex-start;padding:4vh 10px;overflow:auto';
  o.innerHTML='<div style="background:#fff;border-radius:14px;width:100%;max-width:520px;direction:rtl;padding:14px;margin:auto 0"><h3 style="margin:0 0 8px">إضافة مستند — '+E(c.name)+'</h3>'
   +'<div class="field"><label>اسم المستند *</label><input id="d76Nm" list="d76Dl" placeholder="مثال: بطاقة الرقم القومي (وجه)" maxlength="80" autocomplete="off"><datalist id="d76Dl">'+SUG.map(function(s){return '<option value="'+E(s)+'">'}).join('')+'</datalist></div>'
   +'<div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:8px">'+SUG.slice(0,6).map(function(s,i){return '<button type="button" class="secondary" data-sg="'+i+'" style="padding:3px 9px;font-size:12px">'+E(s)+'</button>'}).join('')+'</div>'
   +'<div style="margin:6px 0 4px"><b>مصدر الملف:</b></div><div style="display:flex;gap:8px;flex-wrap:wrap">'
   +'<label class="primary" style="padding:10px 12px;border-radius:10px;cursor:pointer">📷 تصوير بالكاميرا<input id="d76Cam" type="file" accept="image/*" capture="environment" hidden></label>'
   +'<label class="secondary" style="padding:10px 12px;border-radius:10px;cursor:pointer">🖼 من المعرض<input id="d76Gal" type="file" accept="image/*" hidden></label>'
   +'<label class="secondary" style="padding:10px 12px;border-radius:10px;cursor:pointer">📁 من الملفات (PDF/صورة)<input id="d76Fil" type="file" accept="image/*,.pdf,application/pdf" hidden></label></div>'
   +'<div id="d76Pv" style="margin:10px 0"></div><div id="d76Ms" class="muted"></div>'
   +'<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px"><button class="primary" id="d76Sv">حفظ المستند</button><button class="secondary" id="d76Sv2">حفظ وإضافة آخر</button><button class="secondary" id="d76X">إلغاء</button></div></div>';
  document.body.appendChild(o);setPicked(null);
  o.addEventListener('mousedown',function(e){if(e.target===o&&!o.dataset.busy)o.remove()});
  $('d76X').onclick=function(){if(!o.dataset.busy)o.remove()};
  o.querySelectorAll('[data-sg]').forEach(function(b){b.onclick=function(){$('d76Nm').value=SUG[+b.dataset.sg];$('d76Nm').focus()}});
  var onPick=function(src){return function(){var f=this.files[0];this.value='';if(f)setPicked(f,src)}};
  $('d76Cam').onchange=onPick('كاميرا');$('d76Gal').onchange=onPick('معرض');$('d76Fil').onchange=onPick('ملفات');
  var go=function(again){return function(){save76(again)}};$('d76Sv').onclick=go(false);$('d76Sv2').onclick=go(true)}
async function save76(again){
  var c=cur(),ms=$('d76Ms'),o=$('d76Ov');if(!c||!o)return;
  var name=$('d76Nm').value.trim();if(!name){ms.textContent='اكتب اسم المستند أولًا.';$('d76Nm').focus();return}
  if(!picked){ms.textContent='اختر الملف: تصوير بالكاميرا أو من المعرض أو من الملفات.';return}
  var SB=(typeof sb!=='undefined'&&sb)||window.sb;if(!SB||!window.JKHDocs){ms.textContent='الاتصال بمخزن المستندات غير جاهز.';return}
  o.dataset.busy='1';['d76Sv','d76Sv2','d76X'].forEach(function(i){$(i).disabled=true});
  try{
    var f=picked,blob=f,ct=f.type||'application/octet-stream',ext=extOf(f);
    if(/^image\//.test(f.type)&&!/gif/.test(f.type)){ms.textContent='جارٍ ضغط الصورة…';blob=await compress(f,1600,.78);ct='image/jpeg';ext='jpg'}
    if(blob.size>MAXB)throw new Error('الملف أكبر من 10 ميجابايت.');
    ms.textContent='جارٍ الرفع…';
    var path='cases/'+c.id+'/'+Date.now()+'.'+ext;
    var r=await JKHDocs.upload(SB,'case-documents',path,blob,{contentType:ct,upsert:false});
    if(r&&r.error)throw r.error;
    var pth=(r&&r.data&&r.data.path)||path,url=PUB(SB,pth);
    c.docs=c.docs||[];c.docs.push({name:name,type:ct,date:new Date().toLocaleDateString('ar-EG'),url:url,path:pth,size:blob.size,by:who()});
    persist();o.remove();try{renderDetail()}catch(e){}tst('تم حفظ «'+name+'»');if(again)open();
  }catch(e){delete o.dataset.busy;['d76Sv','d76Sv2','d76X'].forEach(function(i){if($(i))$(i).disabled=false});ms.textContent='فشل الرفع: '+((e&&e.message)||e)}}
function PUB(SB,p){try{return SB.storage.from('case-documents').getPublicUrl(p).data.publicUrl}catch(e){return ''}}
function rename(i){var c=cur();if(!c||!c.docs[i])return;var n=prompt('اسم المستند:',c.docs[i].name||'');if(n===null)return;n=n.trim();if(!n)return alert('الاسم مطلوب.');c.docs[i].name=n;persist();try{renderDetail()}catch(e){}}
function decorate(){
  var box=$('docs');if(!box||box.querySelector('[data-d76]'))return;var c=cur();if(!c)return;
  var fi=$('docFile');if(!fi)return;var btn=fi.nextElementSibling;
  var nb=document.createElement('button');nb.className='primary';nb.type='button';nb.setAttribute('data-d76','add');nb.style.marginBottom='8px';nb.textContent='＋ إضافة مستند (كاميرا / معرض / ملفات)';nb.onclick=function(){open()};
  fi.parentNode.insertBefore(nb,fi);fi.remove();if(btn&&/addDoc/.test(btn.getAttribute('onclick')||''))btn.remove();
  var rows=box.querySelectorAll('.row');rows.forEach(function(r,i){var del=r.querySelector('button.danger');if(!del||r.querySelector('[data-d76r]'))return;
    var b=document.createElement('button');b.className='secondary';b.type='button';b.setAttribute('data-d76r',i);b.textContent='✎ اسم';b.style.cssText='padding:8px 10px;border-radius:8px;margin-inline-end:4px';b.onclick=function(){rename(i)};del.parentNode.insertBefore(b,del)})}
window.JKHDocName76={open:open,rename:rename,compress:compress,SUG:SUG};
function init(){
  var rd=window.renderDetail;if(typeof rd==='function'&&!rd.__d76){var w=function(){var r=rd.apply(this,arguments);try{decorate()}catch(e){}return r};w.__d76=1;window.renderDetail=w;try{renderDetail=w}catch(e){}}
  window.addDoc=function(){open()};try{addDoc=window.addDoc}catch(e){}}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',function(){setTimeout(init,0)});else setTimeout(init,0);
})();
