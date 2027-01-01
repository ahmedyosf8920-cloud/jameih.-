/* v76 — رفع مستندات الحالة: اسم لكل مستند + اختيار المصدر (كاميرا الموبايل / المعرض / الملفات) + إعادة تسمية
   v86.4 — اختيار أكتر من صورة/ملف مرة واحدة، رفعهم كلهم بضغطة، شريط تقدم، وتقرير بالفاشل وسببه. */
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
function kb(b){var k=Math.round((b||0)/1024);return k>1024?(k/1024).toFixed(1)+' MB':k+' KB'}

/* ---------- قائمة الملفات المختارة ---------- */
var queue=[], urls=[];
function clearQueue(){queue=[];urls.forEach(function(u){try{URL.revokeObjectURL(u)}catch(e){}});urls=[]}
function baseName(){var el=$('d76Nm');return el?String(el.value||'').trim():''}
function fileBase(f){var n=String((f&&f.name)||'مستند').replace(/\.[^.]+$/,'').trim();return n||'مستند'}
function autoName(f,i){var b=baseName();if(!b)return fileBase(f);return i===0?b:b+' '+(i+1)}
function addFiles(files,src){
  var arr=Array.prototype.slice.call(files||[]);if(!arr.length)return;
  arr.forEach(function(f){queue.push({file:f,name:autoName(f,queue.length),src:src||'',edited:false,status:'',msg:''})});
  renderQueue();var ms=$('d76Ms');if(ms)ms.textContent='';
}
function rederive(){
  queue.forEach(function(it,i){if(!it.edited)it.name=autoName(it.file,i)});
  queue.forEach(function(it,i){var inp=document.querySelector('#d76Q .d76nm[data-i="'+i+'"]');if(inp&&!it.edited)inp.value=it.name});
}
function renderQueue(){
  var box=$('d76Q');if(!box)return;
  if(!queue.length){box.innerHTML='<div class="muted" style="font-size:12px">لم يتم اختيار ملفات بعد. تقدر تختار أكتر من صورة مرة واحدة.</div>';updCount();return}
  box.innerHTML=queue.map(function(it,i){
    var f=it.file,isImg=/^image\//.test(f.type||''),u='';
    if(isImg){try{u=URL.createObjectURL(f);urls.push(u)}catch(e){}}
    var st=it.status==='ok'?'<span class="d76st" data-i="'+i+'" style="color:#16864b;font-size:12px">✔</span>':it.status==='fail'?'<span class="d76st" data-i="'+i+'" style="color:#b3261e;font-size:12px">✖</span>':'<span class="d76st" data-i="'+i+'" style="color:#728078;font-size:12px"></span>';
    return '<div style="display:flex;gap:8px;align-items:center;border:1px solid #e4eee7;border-radius:10px;padding:6px;margin-bottom:6px;background:#fbfdfb">'+
      (u?'<img src="'+u+'" style="width:44px;height:44px;object-fit:cover;border-radius:8px;border:1px solid #dbe6df;flex:none">':'<div style="width:44px;height:44px;display:flex;align-items:center;justify-content:center;font-size:11px;font-weight:700;color:#8a5a00;background:#fff4e0;border:1px solid #f0dcb8;border-radius:8px;flex:none">'+(/pdf/.test(f.type||'')?'PDF':'ملف')+'</div>')+
      '<div style="flex:1;min-width:0"><input class="d76nm" data-i="'+i+'" value="'+E(it.name)+'" maxlength="80" style="width:100%;padding:6px 8px;border-radius:8px;border:1px solid #cfd8d3;font:inherit;box-sizing:border-box">'+
      '<small style="color:#728078;font-size:11px">'+E(f.name||'ملف')+' — '+kb(f.size)+(it.src?' — '+E(it.src):'')+'</small></div>'+
      st+'<button type="button" class="secondary" data-rm="'+i+'" style="padding:6px 9px;border-radius:8px;flex:none">✕</button></div>';
  }).join('');
  box.querySelectorAll('.d76nm').forEach(function(inp){inp.oninput=function(){var i=+inp.dataset.i;if(queue[i]){queue[i].name=inp.value;queue[i].edited=true}}});
  box.querySelectorAll('[data-rm]').forEach(function(b){b.onclick=function(){if($('d76Ov')&&$('d76Ov').dataset.busy)return;queue.splice(+b.dataset.rm,1);renderQueue()}});
  updCount();
}
function updCount(){var n=$('d76Cnt');if(!n)return;n.textContent=queue.length?('الملفات المختارة: '+queue.length):'';}
function setStatus(i,txt){var s=document.querySelector('#d76Q .d76st[data-i="'+i+'"]');if(s){s.textContent=txt;s.style.color=txt==='✔'?'#16864b':txt.charAt(0)==='✖'?'#b3261e':'#728078';if(txt.charAt(0)==='✖'&&queue[i]&&queue[i].msg)s.title=queue[i].msg}}
function showProgress(on,total){
  var p=$('d76Pg');if(!p)return;
  if(on){p.style.display='';setProgress(0,total||queue.length)}else{p.style.display='none'}
}
function setProgress(done,total){var f=$('d76PgF'),t=$('d76PgT');var pc=total?Math.round(done/total*100):0;
  if(f)f.style.width=pc+'%';if(t)t.textContent=done+' من '+total+' ('+pc+'%)'}

var STYLE='.d76bar{height:10px;background:#e8f0eb;border-radius:6px;overflow:hidden;margin-top:6px}.d76bar i{display:block;height:100%;width:0;background:#16864b;transition:width .2s}';
function style(){if($('d76Sty'))return;var s=document.createElement('style');s.id='d76Sty';s.textContent=STYLE;document.head.appendChild(s)}

function open(opts){
  opts=opts||{};var c=cur();if(!c){alert('افتح ملف حالة أولًا');return}
  var old=$('d76Ov');if(old)old.remove();clearQueue();style();
  var o=document.createElement('div');o.id='d76Ov';o.style.cssText='position:fixed;inset:0;background:#0008;z-index:100005;display:flex;justify-content:center;align-items:flex-start;padding:4vh 10px;overflow:auto';
  o.innerHTML='<div style="background:#fff;border-radius:14px;width:100%;max-width:560px;direction:rtl;padding:14px;margin:auto 0"><h3 style="margin:0 0 8px">إضافة مستندات — '+E(c.name)+'</h3>'
   +'<div class="field"><label>اسم المستند <small>(لو اخترت أكتر من ملف: الاسم ده للأول، والباقي بيتنمّر تلقائيًا)</small></label><input id="d76Nm" list="d76Dl" placeholder="مثال: بطاقة الرقم القومي (وجه)" maxlength="80" autocomplete="off"><datalist id="d76Dl">'+SUG.map(function(s){return '<option value="'+E(s)+'">'}).join('')+'</datalist></div>'
   +'<div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:8px">'+SUG.slice(0,6).map(function(s,i){return '<button type="button" class="secondary" data-sg="'+i+'" style="padding:3px 9px;font-size:12px">'+E(s)+'</button>'}).join('')+'</div>'
   +'<div style="margin:6px 0 4px"><b>مصدر الملفات:</b> <small style="color:#728078">(تقدر تختار كذا صورة مرة واحدة)</small></div><div style="display:flex;gap:8px;flex-wrap:wrap">'
   +'<label class="primary" style="padding:10px 12px;border-radius:10px;cursor:pointer">📷 تصوير بالكاميرا<input id="d76Cam" type="file" accept="image/*" capture="environment" hidden></label>'
   +'<label class="secondary" style="padding:10px 12px;border-radius:10px;cursor:pointer">🖼 من المعرض (متعدد)<input id="d76Gal" type="file" accept="image/*" multiple hidden></label>'
   +'<label class="secondary" style="padding:10px 12px;border-radius:10px;cursor:pointer">📁 من الملفات (صور/PDF متعدد)<input id="d76Fil" type="file" accept="image/*,.pdf,application/pdf" multiple hidden></label></div>'
   +'<div id="d76Cnt" style="font-size:12px;color:#16864b;margin:8px 0 4px"></div><div id="d76Q" style="margin:4px 0"></div>'
   +'<div id="d76Pg" style="display:none;margin:8px 0"><div id="d76PgT" style="font-size:12px;color:#587;margin-bottom:3px"></div><div class="d76bar"><i id="d76PgF"></i></div></div>'
   +'<div id="d76Ms" class="muted"></div>'
   +'<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px"><button class="primary" id="d76Sv">رفع الكل</button><button class="secondary" id="d76Sv2">رفع وإضافة آخر</button><button class="secondary" id="d76X">إلغاء</button></div></div>';
  document.body.appendChild(o);
  renderQueue();
  o.addEventListener('mousedown',function(e){if(e.target===o&&!o.dataset.busy)o.remove()});
  $('d76X').onclick=function(){if(!o.dataset.busy)o.remove()};
  o.querySelectorAll('[data-sg]').forEach(function(b){b.onclick=function(){$('d76Nm').value=SUG[+b.dataset.sg];$('d76Nm').focus();rederive()}});
  $('d76Nm').oninput=function(){rederive()};
  var onPick=function(src){return function(){var fs=Array.prototype.slice.call(this.files||[]);this.value='';if(fs.length)addFiles(fs,src)}};
  $('d76Cam').onchange=onPick('كاميرا');$('d76Gal').onchange=onPick('معرض');$('d76Fil').onchange=onPick('ملفات');
  $('d76Sv').onclick=function(){save76(false)};$('d76Sv2').onclick=function(){save76(true)};
}
function busy(on){var o=$('d76Ov');if(!o)return;if(on)o.dataset.busy='1';else delete o.dataset.busy;
  ['d76Sv','d76Sv2','d76X'].forEach(function(i){if($(i))$(i).disabled=!!on});
  ['d76Cam','d76Gal','d76Fil'].forEach(function(i){if($(i))$(i).disabled=!!on})}
function ms(t){var m=$('d76Ms');if(m)m.textContent=t||''}

async function save76(again){
  var c=cur(),o=$('d76Ov');if(!c||!o)return;
  if(!queue.length){ms('اختر صورة أو ملف أولًا — تقدر تختار أكتر من واحد مرة واحدة.');return}
  var SB=(typeof sb!=='undefined'&&sb)||window.sb;if(!SB||!window.JKHDocs){ms('الاتصال بمخزن المستندات غير جاهز.');return}
  queue.forEach(function(it){it.name=String(it.name||'').trim()||fileBase(it.file)});
  busy(true);ms('جارٍ الرفع…');showProgress(true,queue.length);
  var total=queue.length,done=0,ok=0,fails=[];
  for(var i=0;i<total;i++){
    var it=queue[i];setStatus(i,'⏳');
    try{
      var f=it.file,blob=f,ct=f.type||'application/octet-stream',ext=extOf(f);
      if(/^image\//.test(f.type)&&!/gif/.test(f.type)){setStatus(i,'ضغط…');blob=await compress(f,1600,.78);ct='image/jpeg';ext='jpg'}
      if(blob.size>MAXB)throw new Error('أكبر من 10 ميجابايت');
      var path='cases/'+c.id+'/'+Date.now()+'_'+i+'.'+ext;
      var r=await JKHDocs.upload(SB,'case-documents',path,blob,{contentType:ct,upsert:false});
      if(r&&r.error)throw r.error;
      var pth=(r&&r.data&&r.data.path)||path;
      c.docs=c.docs||[];
      c.docs.push({name:it.name,type:ct,date:new Date().toLocaleDateString('ar-EG'),url:PUB(SB,pth),path:pth,size:blob.size,by:who()});
      it.status='ok';ok++;setStatus(i,'✔');
      try{persist()}catch(e){}
    }catch(e){it.status='fail';it.msg=(e&&e.message)||String(e)||'خطأ غير معروف';fails.push(it);setStatus(i,'✖')}
    done++;setProgress(done,total);
  }
  busy(false);
  try{renderDetail()}catch(e){}
  if(!fails.length){
    showProgress(false);o.remove();clearQueue();tst('تم حفظ '+ok+' مستند');
    if(again)open();
    return;
  }
  showProgress(false);
  queue=fails.map(function(it){return {file:it.file,name:it.name,src:it.src,edited:true,status:'',msg:''}});
  renderQueue();
  ms('تم رفع '+ok+' من '+total+' — فشل '+fails.length+': '+fails.map(function(it){return it.name+' ('+it.msg+')'}).join(' | ')+' — تقدر تحاول ترفعهم تاني من نفس الشاشة.');
}
function PUB(SB,p){try{return SB.storage.from('case-documents').getPublicUrl(p).data.publicUrl}catch(e){return ''}}
function rename(i){var c=cur();if(!c||!c.docs[i])return;var n=prompt('اسم المستند:',c.docs[i].name||'');if(n===null)return;n=n.trim();if(!n)return alert('الاسم مطلوب.');c.docs[i].name=n;persist();try{renderDetail()}catch(e){}}
function decorate(){
  var box=$('docs');if(!box||box.querySelector('[data-d76]'))return;var c=cur();if(!c)return;
  var fi=$('docFile');if(!fi)return;var btn=fi.nextElementSibling;
  var nb=document.createElement('button');nb.className='primary';nb.type='button';nb.setAttribute('data-d76','add');nb.style.marginBottom='8px';nb.textContent='＋ إضافة مستندات (كاميرا / معرض / ملفات)';nb.onclick=function(){open()};
  fi.parentNode.insertBefore(nb,fi);fi.remove();if(btn&&/addDoc/.test(btn.getAttribute('onclick')||''))btn.remove();
  var rows=box.querySelectorAll('.row');rows.forEach(function(r,i){var del=r.querySelector('button.danger');if(!del||r.querySelector('[data-d76r]'))return;
    var b=document.createElement('button');b.className='secondary';b.type='button';b.setAttribute('data-d76r',i);b.textContent='✎ اسم';b.style.cssText='padding:8px 10px;border-radius:8px;margin-inline-end:4px';b.onclick=function(){rename(i)};del.parentNode.insertBefore(b,del)})}
window.JKHDocName76={open:open,rename:rename,compress:compress,SUG:SUG,_queue:function(){return queue}};
function init(){
  var rd=window.renderDetail;if(typeof rd==='function'&&!rd.__d76){var w=function(){var r=rd.apply(this,arguments);try{decorate()}catch(e){}return r};w.__d76=1;window.renderDetail=w;try{renderDetail=w}catch(e){}}
  window.addDoc=function(){open()};try{addDoc=window.addDoc}catch(e){}
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',function(){setTimeout(init,0)});else setTimeout(init,0);
})();
