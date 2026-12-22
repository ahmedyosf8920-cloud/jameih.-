/* v73 — «مجتمع الخير للجميع»: شات داخلي. الصلاحيات (كتم/إيقاف/حظر/طرد/حذف) تُفرض في الخادم (chat_v73.sql). */
(function(){
'use strict';
var $=function(i){return document.getElementById(i)};
var ST={me:null,msgs:[],after:0,rev:-1,state:'active',until:null,reason:'',locked:false,reply:null,err:'',timer:null,busy:false,started:false,lastSeen:0};
function cred(){var c=window.__inboxCred;return c?{p_u:c.u,p_p:c.p}:null}
async function call(fn,extra){var c=cred();if(!c)throw new Error('انتهت الجلسة، سجّل الدخول من جديد.');var SB=(typeof sb!=='undefined'&&sb)||window.sb;if(!SB)throw new Error('الاتصال بقاعدة البيانات غير جاهز');
  var r=await SB.rpc(fn,Object.assign({},c,extra||{}));if(r.error){var e=r.error;var m=e.message||String(e);if(e.code==='PGRST202'||/Could not find the function/i.test(m))m='ملف chat_v73.sql لم يُشغَّل بعد على Supabase.';throw new Error(m)}return r.data}
function host(){var m=document.querySelector('#app main');if(m&&!$('ch73Chat'))m.insertAdjacentHTML('beforeend','<section id="ch73Chat" class="page"></section>');return $('ch73Chat')}
function el(tag,cls,txt){var e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e}
function fmt(t){try{var d=new Date(t);return d.toLocaleDateString('en-GB')+' '+d.toLocaleTimeString('ar-EG',{hour:'numeric',minute:'2-digit'})}catch(e){return ''}}
function untilTxt(u){return u?'حتى '+fmt(u):'بدون موعد انتهاء'}
function isAdmin(){return !!(ST.me&&ST.me.admin)}
function css(){if($('ch73css'))return;var s=el('style');s.id='ch73css';s.textContent=
'#ch73Chat .ch-wrap{display:flex;flex-direction:column;height:calc(100vh - 170px);min-height:420px;background:#f4f7f5;border-radius:14px;overflow:hidden;border:1px solid #d5e3da}'
+'#ch73Chat .ch-top{background:#16864b;color:#fff;padding:10px 14px;display:flex;align-items:center;justify-content:space-between;gap:8px}#ch73Chat .ch-top h2{margin:0;font-size:18px;color:#fff}'
+'#ch73Chat .ch-rules{background:#fff7dd;border:1px solid #f0d27a;border-radius:10px;margin:8px;padding:8px 10px;font-size:13px;color:#6b4f00}'
+'#ch73Chat .ch-pin{background:#e8f0fe;border-right:4px solid #1a73e8;margin:0 8px 6px;padding:6px 10px;border-radius:8px;font-size:13px;cursor:pointer}'
+'#ch73Chat .ch-list{flex:1;overflow:auto;padding:8px 10px;display:flex;flex-direction:column;gap:8px}'
+'#ch73Chat .ch-row{display:flex;flex-direction:column;max-width:84%}#ch73Chat .ch-row.me{align-self:flex-start}#ch73Chat .ch-row.ot{align-self:flex-end}'
+'#ch73Chat .ch-nm{font-size:12px;color:#555;margin:0 4px 2px;display:flex;gap:6px;align-items:center}'
+'#ch73Chat .ch-b{border-radius:14px;padding:8px 11px;background:#fff;border:1px solid #e3e8e5;word-break:break-word;white-space:pre-wrap;line-height:1.7}'
+'#ch73Chat .me .ch-b{background:#dcf4e5;border-color:#bfe6cd}#ch73Chat .adm .ch-b{background:#fff3cf;border:2px solid #f2a516}'
+'#ch73Chat .ch-badge{background:#1d2a3a;color:#fff;border-radius:10px;padding:1px 8px;font-size:11px}#ch73Chat .ch-tag{background:#eef2ef;color:#555;border-radius:10px;padding:1px 7px;font-size:11px}'
+'#ch73Chat .ch-q{background:#fafafa;border-right:3px solid #16864b;border-radius:8px;padding:4px 8px;margin-bottom:5px;font-size:12px;color:#555;cursor:pointer}'
+'#ch73Chat .ch-m{display:flex;gap:10px;align-items:center;font-size:11px;color:#777;margin-top:3px}#ch73Chat .ch-m button{border:0;background:none;color:#16864b;cursor:pointer;padding:0;font-size:12px}'
+'#ch73Chat .ch-sys{align-self:center;background:#e4e9e6;color:#555;font-size:12px;border-radius:12px;padding:3px 12px}#ch73Chat .ch-del{color:#999;font-style:italic}'
+'#ch73Chat .ch-in{display:flex;gap:8px;padding:8px;background:#fff;border-top:1px solid #dde}#ch73Chat .ch-in textarea{flex:1;border:1px solid #cfd8d2;border-radius:12px;padding:8px 10px;font-family:inherit;font-size:15px;resize:none;height:44px}'
+'#ch73Chat .ch-in button{border:0;background:#16864b;color:#fff;border-radius:12px;padding:0 18px;font-size:15px;cursor:pointer}#ch73Chat .ch-in button:disabled,#ch73Chat .ch-in textarea:disabled{opacity:.5}'
+'#ch73Chat .ch-rep{background:#eef7f1;padding:5px 10px;font-size:12px;display:flex;justify-content:space-between;border-top:1px solid #dde}'
+'#ch73Chat .ch-blk{margin:30px auto;max-width:420px;text-align:center;background:#fff;border:2px solid #d9534f;border-radius:14px;padding:22px}'
+'#ch73Chat .ch-in .ch-ic{background:#eef2ef;color:#16864b;padding:0 12px;font-size:20px}#ch73Chat .ch-img{max-width:240px;max-height:240px;border-radius:10px;display:block;cursor:zoom-in;background:#eee;min-width:80px;min-height:60px}#ch73Chat video{max-width:260px;border-radius:10px;display:block;background:#000}#ch73Chat audio{width:230px;max-width:100%;display:block}#ch73Chat .ch-exp{color:#999;font-style:italic;font-size:13px}#ch73Chat .ch-rec{flex:1;display:flex;align-items:center;gap:10px;font-size:16px;color:#b3261e}#ch73Chat .ch-rec i{width:12px;height:12px;border-radius:50%;background:#d32f2f;animation:chb 1s infinite}@keyframes chb{50%{opacity:.2}}'
+'#ch73Chat .ch-note{background:#fdecea;color:#8a1f17;padding:6px 10px;font-size:13px;text-align:center}';document.head.appendChild(s)}
function overlay(id,w){var old=$(id);if(old)old.remove();var o=el('div');o.id=id;o.style.cssText='position:fixed;inset:0;background:#0008;z-index:100003;display:flex;justify-content:center;align-items:flex-start;padding:5vh 10px;overflow:auto';
  var b=el('div');b.style.cssText='background:#fff;border-radius:14px;width:100%;max-width:'+(w||460)+'px;direction:rtl;padding:14px;margin:auto 0';o.appendChild(b);o.addEventListener('mousedown',function(e){if(e.target===o)o.remove()});document.body.appendChild(o);return b}

function roleBadge(m){if(m.role==='مدير النظام')return el('span','ch-badge','✔ الإدارة');if(m.role&&m.role!=='متطوع')return el('span','ch-tag',m.role);return null}
var PUBP=function(path){return String(window.JKH_SUPABASE_URL||'').replace(/\/$/,'')+'/storage/v1/object/public/case-documents/'+path};
async function mediaUrl(path){try{if(window.JKHDocs&&JKHDocs.resolve)return await JKHDocs.resolve(PUBP(path))}catch(e){}return PUBP(path)}
function mediaEl(m){
  var box=el('div');
  if(m.media_expired||!m.media_path){box.appendChild(el('div','ch-exp','⌛ انتهت مدة حفظ الملف ('+((ST.me&&ST.me.media_days)||30)+' يوم)'));return box}
  var note=el('div','ch-exp','');
  if(m.media_kind==='image'){var im=el('img','ch-img');im.alt='صورة';mediaUrl(m.media_path).then(function(u){im.src=u});im.onerror=function(){note.textContent='تعذر تحميل الصورة'};im.onclick=function(){var o=overlay('ch73Img',900);var big=el('img');big.style.cssText='max-width:100%;display:block;margin:auto';big.src=im.src;o.appendChild(big);var c=el('button','secondary','إغلاق');c.style.marginTop='8px';c.onclick=function(){$('ch73Img').remove()};o.appendChild(c)};box.appendChild(im)}
  else if(m.media_kind==='audio'){var a=el('audio');a.controls=true;a.preload='none';a.dataset.k='a';mediaUrl(m.media_path).then(function(u){a.src=u});a.onerror=function(){note.textContent='تعذر تشغيل الصوت'};box.appendChild(a);if(m.media_secs)box.appendChild(el('div','ch-exp','⏱ '+m.media_secs+' ث'))}
  else{var v=el('video');v.controls=true;v.preload='metadata';v.setAttribute('playsinline','');mediaUrl(m.media_path).then(function(u){v.src=u});v.onerror=function(){note.textContent='تعذر تشغيل الفيديو'};box.appendChild(v)}
  box.appendChild(note);return box}
function bubble(m){
  if(m.kind==='system'){return el('div','ch-sys',m.body)}
  var mine=ST.me&&m.username===ST.me.username,adm=m.role==='مدير النظام';
  var row=el('div','ch-row '+(mine?'me':'ot')+(adm?' adm':''));row.dataset.id=m.id;
  var nm=el('div','ch-nm');nm.appendChild(el('b',null,m.display_name));var rb=roleBadge(m);if(rb)nm.appendChild(rb);row.appendChild(nm);
  var b=el('div','ch-b');
  if(m.quote){var q=el('div','ch-q');q.appendChild(el('b',null,m.quote.name+': '));q.appendChild(document.createTextNode(m.quote.deleted?'رسالة محذوفة':m.quote.body));q.onclick=function(){var t=document.querySelector('#ch73List [data-id="'+m.quote.id+'"]');if(t){t.scrollIntoView({block:'center'});t.style.outline='2px solid #1a73e8';setTimeout(function(){t.style.outline=''},1200)}};b.appendChild(q)}
  if(m.deleted){b.appendChild(el('span','ch-del','🚫 تم حذف هذه الرسالة'))}else{if(m.media_kind){b.appendChild(mediaEl(m));if(m.body&&!/^(🎤 رسالة صوتية|📷 صورة|🎬 فيديو)$/.test(m.body))b.appendChild(document.createTextNode(m.body))}else b.appendChild(document.createTextNode(m.body))}
  row.appendChild(b);
  var meta=el('div','ch-m');meta.appendChild(el('span',null,fmt(m.created_at)+(m.pinned?' 📌':'')));
  if(!m.deleted){var rp=el('button',null,'↩ رد');rp.onclick=function(){ST.reply=m;drawReply();var t=$('ch73T');if(t)t.focus()};meta.appendChild(rp);
    if(isAdmin()||mine){var mn=el('button',null,isAdmin()&&!mine?'⋮ إدارة':'🗑 حذف');mn.onclick=function(){isAdmin()&&!mine?msgMenu(m):delMsg(m)};meta.appendChild(mn)}}
  row.appendChild(meta);return row}
function drawReply(){var r=$('ch73Rep');if(!r)return;r.innerHTML='';if(!ST.reply){r.style.display='none';return}r.style.display='flex';
  r.appendChild(el('span',null,'ردًا على '+ST.reply.display_name+': '+ST.reply.body.slice(0,60)));var x=el('button',null,'✕');x.style.cssText='border:0;background:none;cursor:pointer';x.onclick=function(){ST.reply=null;drawReply()};r.appendChild(x)}
function draw(){
  var h=host();if(!h)return;css();
  var title=(ST.me&&ST.me.title)||'مجتمع الخير للجميع';
  var blocked=ST.state==='blocked'||ST.state==='kicked'||ST.state==='suspended';
  h.innerHTML='';var w=el('div','ch-wrap');
  var top=el('div','ch-top');top.appendChild(el('h2',null,'💬 '+title));
  var tools=el('div');if(isAdmin()){var b1=el('button','secondary','👥 الأعضاء');b1.onclick=membersPanel;var b2=el('button','secondary',ST.locked?'🔓 فتح الشات':'🔒 قفل الشات');b2.onclick=toggleLock;var b3=el('button','secondary','⚙');b3.title='تعديل العنوان والقواعد';b3.onclick=settingsPanel;[b1,b2,b3].forEach(function(b){b.style.marginInlineStart='6px';tools.appendChild(b)})}top.appendChild(tools);w.appendChild(top);
  if(blocked){var bx=el('div','ch-blk');var t=ST.state==='blocked'?'حسابك محظور من الإدارة':ST.state==='kicked'?'تم إخراجك من المجتمع':'تم إيقاف حسابك مؤقتًا';bx.appendChild(el('h3',null,'⛔ '+t));
    if(ST.state==='suspended')bx.appendChild(el('div',null,untilTxt(ST.until)));if(ST.reason)bx.appendChild(el('div',null,'السبب: '+ST.reason));bx.appendChild(el('div',null,'للاستفسار تواصل مع الإدارة.'));w.appendChild(bx);h.appendChild(w);return}
  if(ST.err){w.appendChild(el('div','ch-note',ST.err))}
  w.appendChild(el('div','ch-rules','ℹ '+((ST.me&&ST.me.rules)||'')));
  var pin=ST.msgs.find(function(m){return m.pinned&&!m.deleted});if(pin){var p=el('div','ch-pin','📌 '+pin.display_name+': '+pin.body.slice(0,140));p.onclick=function(){var t=document.querySelector('#ch73List [data-id="'+pin.id+'"]');if(t)t.scrollIntoView({block:'center'})};w.appendChild(p)}
  var list=el('div','ch-list');list.id='ch73List';ST.msgs.forEach(function(m){list.appendChild(bubble(m))});if(!ST.msgs.length)list.appendChild(el('div','ch-sys','ابدأ المحادثة بأول رسالة 👋'));w.appendChild(list);
  var rep=el('div','ch-rep');rep.id='ch73Rep';rep.style.display='none';w.appendChild(rep);
  var muted=ST.state==='muted',lockedOut=ST.locked&&!isAdmin();
  if(muted)w.appendChild(el('div','ch-note','🔇 أنت مكتوم '+untilTxt(ST.until)+(ST.reason?' — '+ST.reason:'')));
  if(lockedOut)w.appendChild(el('div','ch-note','🔒 الشات مقفول مؤقتًا من الإدارة'));
  var inp=el('div','ch-in');inp.id='ch73In';var ta=el('textarea');ta.id='ch73T';ta.placeholder='اكتب رسالتك…';ta.maxLength=1000;var send=el('button',null,'إرسال ➤');send.id='ch73S';
  var bm=el('button','ch-ic','🎤');bm.id='ch73Mic';bm.title='تسجيل صوتي (حتى 60 ثانية)';bm.onclick=recStart;
  var bi=el('button','ch-ic','📷');bi.id='ch73Pic';bi.title='صورة';bi.onclick=function(){pickFile('image/*',false)};
  var bv=el('button','ch-ic','🎬');bv.id='ch73Vid';bv.title='فيديو (حتى 15 ميجا)';bv.onclick=function(){pickFile('video/*',true)};
  if(muted||lockedOut){ta.disabled=true;send.disabled=true;bm.disabled=bi.disabled=bv.disabled=true}
  var go=function(){sendMsg()};send.onclick=go;ta.addEventListener('keydown',function(e){if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();go()}});
  inp.appendChild(bm);inp.appendChild(bi);inp.appendChild(bv);inp.appendChild(ta);inp.appendChild(send);w.appendChild(inp);h.appendChild(w);drawReply();list.scrollTop=list.scrollHeight}
function keepScroll(fn){var l=$('ch73List');var near=!l||l.scrollHeight-l.scrollTop-l.clientHeight<120;var tv=$('ch73T')?$('ch73T').value:'';fn();var l2=$('ch73List'),t2=$('ch73T');if(t2&&tv)t2.value=tv;if(l2&&near)l2.scrollTop=l2.scrollHeight;else if(l2&&l)l2.scrollTop=l.scrollTop}
async function poll(first){
  if(ST.busy)return;ST.busy=true;
  try{
    if(!ST.me||first){ST.me=await call('chat_me')}
    var wasS=ST.state,wasL=ST.locked,wasR=ST.rev;var r=await call('chat_list',{p_after:ST.after,p_rev:ST.rev});ST.err='';
    var changed=r.full||(r.msgs&&r.msgs.length)||r.state!==ST.state||r.locked!==ST.locked||r.rev!==ST.rev;
    if(r.rev!==ST.rev||r.state!==ST.state){try{ST.me=await call('chat_me')}catch(e){}}
    ST.state=r.state;ST.until=r.until;ST.reason=r.reason;ST.locked=r.locked;
    if(r.full)ST.msgs=r.msgs.slice();else r.msgs.forEach(function(m){ST.msgs.push(m)});
    var onlyNew=!r.full&&r.msgs&&r.msgs.length&&r.state===wasS&&r.locked===wasL&&r.rev===wasR&&!ST.err&&$('ch73List');
    ST.rev=r.rev;ST.after=ST.msgs.length?Math.max.apply(null,ST.msgs.map(function(m){return m.id})):0;
    if(onlyNew){var l=$('ch73List'),near=l.scrollHeight-l.scrollTop-l.clientHeight<140;var ph=l.querySelector('.ch-sys');if(ph&&/ابدأ المحادثة/.test(ph.textContent))ph.remove();r.msgs.forEach(function(m){l.appendChild(bubble(m))});if(near)l.scrollTop=l.scrollHeight}
    else if(changed)keepScroll(draw);
    if(first&&isAdmin())purgeOld();
  }catch(e){ST.err='تعذر الاتصال: '+(e.message||e);if(first||!$('ch73List'))keepScroll(draw);else{var n=document.querySelector('#ch73Chat .ch-note');if(!n){keepScroll(draw)}}}
  finally{ST.busy=false}}
function visible(){var h=$('ch73Chat');return !!h&&h.offsetParent!==null&&!document.hidden}
function tick(){if(visible())poll(false)}

/* ===== وسائط: تسجيل صوتي / صورة / فيديو ===== */
var REC=null;
function extOf(mime,kind){mime=String(mime||'').toLowerCase();
  if(/webm/.test(mime))return 'webm';if(/ogg|opus/.test(mime))return 'ogg';if(/mp4|m4a|aac/.test(mime))return kind==='audio'?'m4a':'mp4';
  if(/quicktime/.test(mime))return 'mov';if(/3gpp/.test(mime))return '3gp';if(/mpeg|mp3/.test(mime))return 'mp3';if(/wav/.test(mime))return 'wav';if(/jpe?g/.test(mime))return 'jpg';if(/png/.test(mime))return 'png';return kind==='video'?'mp4':kind==='audio'?'webm':'jpg'}
async function uploadSend(blob,kind,secs,mime){
  var SB=(typeof sb!=='undefined'&&sb)||window.sb;if(!SB||!window.JKHDocs||!JKHDocs.upload)throw new Error('الاتصال بالمخزن غير جاهز');
  var me=ST.me&&ST.me.username;if(!me)throw new Error('انتهت الجلسة');
  var path='chat/'+me+'/'+Date.now()+'.'+extOf(mime||blob.type,kind);
  var r=await JKHDocs.upload(SB,'case-documents',path,blob,{contentType:String(mime||blob.type||'').split(';')[0],upsert:false});
  if(r&&r.error){var m=(r.error.message||String(r.error));if(/غير مسموح|not allowed|مسار/.test(m))m='ارفع تحديث دالة doc-access (الإصدار 75) ثم جرّب. ('+m+')';throw new Error(m)}
  await call('chat_send',{p_body:'',p_reply:ST.reply?ST.reply.id:null,p_media:{kind:kind,path:(r&&r.data&&r.data.path)||path,secs:secs||null,size:blob.size}});
  ST.reply=null;await poll(false)}
function setBusy(msg){var w=$('ch73In');if(!w)return;if(msg){w.dataset.busy='1';w.innerHTML='';w.appendChild(el('div','ch-rec',msg))}else{delete w.dataset.busy}}
function recStop(cancel){if(!REC)return;REC.cancel=!!cancel;try{if(REC.rec.state!=='inactive')REC.rec.stop()}catch(e){}}
async function recStart(){
  if(REC)return;
  if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia||typeof MediaRecorder==='undefined'){alert('التسجيل الصوتي غير مدعوم في هذا المتصفح/التطبيق. جرّب كروم على الموبايل.');return}
  var stream;try{stream=await navigator.mediaDevices.getUserMedia({audio:true})}catch(e){alert('لازم تسمح باستخدام الميكروفون.');return}
  var types=['audio/webm;codecs=opus','audio/webm','audio/ogg;codecs=opus','audio/mp4'],mt='';for(var i=0;i<types.length;i++){try{if(MediaRecorder.isTypeSupported&&MediaRecorder.isTypeSupported(types[i])){mt=types[i];break}}catch(e){}}
  var rec;try{rec=mt?new MediaRecorder(stream,{mimeType:mt}):new MediaRecorder(stream)}catch(e){stream.getTracks().forEach(function(t){t.stop()});alert('تعذر بدء التسجيل');return}
  var chunks=[];REC={rec:rec,stream:stream,t0:Date.now(),cancel:false};
  rec.ondataavailable=function(e){if(e.data&&e.data.size)chunks.push(e.data)};
  rec.onstop=async function(){clearInterval(REC.timer);stream.getTracks().forEach(function(t){t.stop()});var cancel=REC.cancel,secs=Math.max(1,Math.min(60,Math.round((Date.now()-REC.t0)/1000)));REC=null;
    if(cancel||!chunks.length){keepScroll(draw);return}
    var blob=new Blob(chunks,{type:(rec.mimeType||mt||'audio/webm')});setBusy('جارٍ رفع التسجيل…');
    try{await uploadSend(blob,'audio',secs,blob.type)}catch(e){alert(e.message||e)}finally{keepScroll(draw)}};
  var w=$('ch73In');w.innerHTML='';var lab=el('span',null,'00:00 / 01:00');var box=el('div','ch-rec');box.appendChild(el('i'));box.appendChild(lab);w.appendChild(box);
  var cx=el('button','ch-ic','✕');cx.id='ch73RecX';cx.onclick=function(){recStop(true)};var ok=el('button',null,'إرسال ➤');ok.id='ch73RecOk';ok.onclick=function(){recStop(false)};w.appendChild(cx);w.appendChild(ok);
  REC.timer=setInterval(function(){var s2=Math.floor((Date.now()-REC.t0)/1000);lab.textContent='0'+Math.floor(s2/60)+':'+(s2%60<10?'0':'')+(s2%60)+' / 01:00';if(s2>=60)recStop(false)},250);
  rec.start(500)}
function pickFile(accept,isVideo){
  var f=el('input');f.type='file';f.accept=accept;f.style.display='none';document.body.appendChild(f);
  f.onchange=async function(){var file=f.files[0];f.remove();if(!file)return;
    try{
      if(isVideo){if(file.size>15728640){alert('الفيديو أكبر من 15 ميجابايت. اختار فيديو أقصر.');return}
        if(!confirm('إرسال الفيديو؟ ('+Math.round(file.size/1024/1024*10)/10+' ميجا)'))return;setBusy('جارٍ رفع الفيديو…');await uploadSend(file,'video',null,file.type)}
      else{if(!confirm('إرسال الصورة؟'))return;setBusy('جارٍ رفع الصورة…');var bl=await compressImg(file,1280,.7);await uploadSend(bl,'image',null,'image/jpeg')}
    }catch(e){alert(e.message||e)}finally{keepScroll(draw)}};
  f.click()}
function compressImg(file,max,q){return new Promise(function(res,rej){var fr=new FileReader();fr.onerror=function(){rej(new Error('تعذر قراءة الصورة'))};fr.onload=function(){var im=new Image();im.onerror=function(){rej(new Error('ملف غير صالح كصورة'))};im.onload=function(){var s=Math.min(1,max/Math.max(im.width,im.height)),cv=document.createElement('canvas');cv.width=Math.round(im.width*s);cv.height=Math.round(im.height*s);cv.getContext('2d').drawImage(im,0,0,cv.width,cv.height);cv.toBlob(function(b){b?res(b):rej(new Error('تعذر ضغط الصورة'))},'image/jpeg',q)};im.src=fr.result};fr.readAsDataURL(file)})}
/* مسح ملفات الشات المنتهية (30 يوم) أو المحذوفة — تتم تلقائيًا عند فتح المدير للشات */
async function purgeOld(){
  try{var L=await call('chat_media_expired');if(!L||!L.length||!window.JKHDocs||!JKHDocs.call)return;
    var d=await JKHDocs.call({action:'delete',paths:L.map(function(x){return x.path})});
    if(d&&typeof d.removed==='number')await call('chat_media_purged',{p_ids:L.map(function(x){return x.id})})}catch(e){}}
async function sendMsg(){var ta=$('ch73T');if(!ta)return;var v=ta.value.trim();if(!v)return;var b=$('ch73S');if(b)b.disabled=true;
  try{await call('chat_send',{p_body:v,p_reply:ST.reply?ST.reply.id:null});ta.value='';ST.reply=null;await poll(false)}catch(e){alert(e.message||e)}finally{var b2=$('ch73S');if(b2&&ST.state==='active'&&!(ST.locked&&!isAdmin()))b2.disabled=false}}
async function delMsg(m){if(!confirm('حذف هذه الرسالة؟'))return;try{await call('chat_delete',{p_id:m.id});ST.rev=-1;await poll(false)}catch(e){alert(e.message||e)}}
async function toggleLock(){try{await call('chat_lock',{p_on:!ST.locked});ST.rev=-1;await poll(false)}catch(e){alert(e.message||e)}}
function msgMenu(m){
  var b=overlay('ch73Menu',380);b.appendChild(el('h3',null,m.display_name));b.appendChild(el('div',null,m.body.slice(0,120)));
  var mk=function(t,fn,cls){var x=el('button',cls||'secondary',t);x.style.cssText='display:block;width:100%;margin:6px 0';x.onclick=function(){$('ch73Menu').remove();fn()};b.appendChild(x)};
  mk('🗑 حذف الرسالة',function(){delMsg(m)});mk(m.pinned?'إلغاء التثبيت':'📌 تثبيت الرسالة',async function(){try{await call('chat_pin',{p_id:m.id,p_on:!m.pinned});ST.rev=-1;await poll(false)}catch(e){alert(e.message||e)}});
  if(m.role!=='مدير النظام')mk('⚖ إجراء على '+m.display_name+' (كتم / إيقاف / حظر / طرد)',function(){actionDialog({username:m.username,name:m.display_name,role:m.role})},'primary')}
function actionDialog(u){
  var b=overlay('ch73Act',420);b.appendChild(el('h3',null,'إجراء على: '+u.name));
  b.insertAdjacentHTML('beforeend','<div class="field"><label>الإجراء</label><select id="ch73A"><option value="mute">🔇 كتم (يقرأ ولا يكتب)</option><option value="suspend">⏸ إيقاف مؤقت (لا يقرأ ولا يكتب)</option><option value="block">⛔ حظر (دائم)</option><option value="kick">🚪 طرد من المجتمع</option><option value="restore">✅ إعادة / فك الإجراء</option></select></div>'
   +'<div class="field" id="ch73DW"><label>المدة</label><select id="ch73D"><option value="10">10 دقائق</option><option value="60">ساعة</option><option value="360">6 ساعات</option><option value="1440">يوم</option><option value="10080">أسبوع</option><option value="0">بدون انتهاء</option></select></div>'
   +'<div class="field"><label>السبب (يظهر للعضو)</label><input id="ch73R" maxlength="200"></div><div style="display:flex;gap:8px;margin-top:8px"><button class="primary" id="ch73Go">تنفيذ</button><button class="secondary" id="ch73X">إلغاء</button></div>');
  var sync=function(){var a=$('ch73A').value;$('ch73DW').style.display=(a==='mute'||a==='suspend')?'':'none'};$('ch73A').onchange=sync;sync();
  $('ch73X').onclick=function(){$('ch73Act').remove()};
  $('ch73Go').onclick=async function(){var a=$('ch73A').value;if(a!=='restore'&&!confirm('تأكيد: '+$('ch73A').selectedOptions[0].textContent+' — '+u.name+'؟'))return;
    try{await call('chat_admin',{p_action:a,p_target:u.username,p_minutes:+$('ch73D').value||0,p_reason:$('ch73R').value.trim()||null});$('ch73Act').remove();ST.rev=-1;await poll(false);if($('ch73Mem'))membersPanel()}catch(e){alert(e.message||e)}}}
async function membersPanel(){
  var b=overlay('ch73Mem',560);b.appendChild(el('h3',null,'👥 أعضاء المجتمع'));var box=el('div');box.textContent='جارٍ التحميل…';b.appendChild(box);
  try{var L=await call('chat_members');box.innerHTML='';var lab={active:'نشط',muted:'🔇 مكتوم',suspended:'⏸ موقوف',blocked:'⛔ محظور',kicked:'🚪 مطرود'};
    var t=el('table');t.style.width='100%';t.innerHTML='<thead><tr><th>الاسم</th><th>الدور</th><th>الحالة</th><th>رسائل</th><th></th></tr></thead>';var tb=el('tbody');
    L.forEach(function(u){var tr=el('tr');[u.name+' ('+u.username+')',u.role,(lab[u.state]||u.state)+(u.until?' — '+untilTxt(u.until):''),String(u.msgs)].forEach(function(x){tr.appendChild(el('td',null,x))});
      var td=el('td');if(u.role!=='مدير النظام'&&!(ST.me&&u.username===ST.me.username)){var bt=el('button','secondary','إجراء');bt.onclick=function(){actionDialog(u)};td.appendChild(bt)}tr.appendChild(td);tb.appendChild(tr)});
    t.appendChild(tb);var sc=el('div');sc.style.overflow='auto';sc.appendChild(t);box.appendChild(sc)}catch(e){box.textContent=e.message||e}
  var c=el('button','secondary','إغلاق');c.style.marginTop='10px';c.onclick=function(){$('ch73Mem').remove()};b.appendChild(c)}
function settingsPanel(){
  var b=overlay('ch73Set',460);b.appendChild(el('h3',null,'⚙ عنوان الشات وقواعده'));
  b.insertAdjacentHTML('beforeend','<div class="field"><label>الاسم</label><input id="ch73N" maxlength="60"></div><div class="field"><label>التنبيه الظاهر لكل الأعضاء</label><textarea id="ch73Ru" rows="4" style="width:100%" maxlength="400"></textarea></div><div style="display:flex;gap:8px"><button class="primary" id="ch73Sv">حفظ</button><button class="secondary" id="ch73Cx">إلغاء</button></div>');
  $('ch73N').value=ST.me.title||'';$('ch73Ru').value=ST.me.rules||'';$('ch73Cx').onclick=function(){$('ch73Set').remove()};
  $('ch73Sv').onclick=async function(){try{await call('chat_settings_save',{p_name:$('ch73N').value,p_rules:$('ch73Ru').value});$('ch73Set').remove();ST.rev=-1;ST.me=null;await poll(true)}catch(e){alert(e.message||e)}}}

window.renderCh73=function(){css();host();ST.me=null;ST.rev=-1;ST.after=0;poll(true);if(!ST.timer)ST.timer=setInterval(tick,4000)};
function init73(){host()}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',function(){setTimeout(init73,0)});else setTimeout(init73,0);
window.JKHChat73={purgeOld:purgeOld,uploadSend:uploadSend,ST:ST,poll:poll,call:call,draw:draw,actionDialog:actionDialog};
})();
