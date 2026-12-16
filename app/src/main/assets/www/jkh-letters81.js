/* v81 — خطابات وإفادات رسمية (رقم صادر مسلسل من الخادم + ختم + QR للتحقق) + أرشيف الصادر والوارد
   الخادم: supabase/letters_v81.sql   صفحة التحقق العامة: lverify.html
   إضافة فقط: ما بتغيّرش أي بيانات موجودة. */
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
function nonStaff(){return role()==='متطوع'}
function deny(h){h.innerHTML='<div class="notice">الصفحة دي للموظفين فقط.</div>'}
function sbc(){return (typeof sb!=='undefined'&&sb)||window.sb}
function cred(){return window.__inboxCred||{}}
function ovl(html,id,w){var old=$(id);if(old)old.remove();var o=document.createElement('div');o.id=id;o.style.cssText='position:fixed;inset:0;background:#000b;z-index:100003;display:flex;justify-content:center;align-items:flex-start;padding:2vh 8px;overflow:auto';o.innerHTML='<div style="background:#fff;border-radius:14px;width:100%;max-width:'+(w||720)+'px;direction:rtl;padding:14px;margin:auto 0">'+html+'</div>';document.body.appendChild(o);return o}
function dl(blob,name){var a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();setTimeout(function(){a.remove()},800)}
function J(){return window.JKH78||{}}
function arDate(s){try{return new Date(String(s).slice(0,10)+'T12:00:00').toLocaleDateString('ar-EG',{year:'numeric',month:'long',day:'numeric'})}catch(e){return String(s||'')}}
function stripNo(n){return String(n||'').replace(/[\\\/:*?"<>|]/g,'-')}

/* ================= إعدادات الجمعية للخطابات ================= */
function cfg(){var c=X().letterCfg81=X().letterCfg81||{};if(c.org==null)c.org='جمعية الخير للجميع';if(c.sub==null)c.sub='بني سويف';if(c.title==null)c.title='رئيس مجلس الإدارة';if(c.signer==null)c.signer='';if(c.addr==null)c.addr='';if(c.phone==null)c.phone='';return c}
function loadImg(src){return new Promise(function(res){var i=new Image();i.onload=function(){res(i)};i.onerror=function(){res(null)};i.src=src})}
function fileToDataUrl(f,max,type){return new Promise(function(res,no){var fr=new FileReader();fr.onerror=no;fr.onload=function(){var im=new Image();im.onerror=no;im.onload=function(){var s=Math.min(1,max/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.round(im.width*s);c.height=Math.round(im.height*s);var x=c.getContext('2d');if(type==='image/jpeg'){x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height)}x.drawImage(im,0,0,c.width,c.height);res(c.toDataURL(type||'image/png',.85))};im.src=fr.result};fr.readAsDataURL(f)})}
function settings(){
  var c=cfg(),o=ovl('<h3 style="margin:0 0 8px">⚙ إعدادات الخطابات</h3><div class="formgrid">'
   +'<div class="field"><label>اسم الجهة</label><input id="l81o" value="'+E(c.org)+'"></div><div class="field"><label>سطر تحت الاسم</label><input id="l81s" value="'+E(c.sub)+'" placeholder="مشهرة برقم … / بني سويف"></div>'
   +'<div class="field"><label>اسم الموقّع</label><input id="l81g" value="'+E(c.signer)+'"></div><div class="field"><label>صفته</label><input id="l81t" value="'+E(c.title)+'"></div>'
   +'<div class="field"><label>العنوان (أسفل الخطاب)</label><input id="l81a" value="'+E(c.addr)+'"></div><div class="field"><label>الهاتف</label><input id="l81p" value="'+E(c.phone)+'"></div>'
   +'<div class="field"><label>صورة الختم (اختياري)</label><input type="file" id="l81sf" accept="image/*" data-nocam="1">'+(c.stamp?'<div><img src="'+c.stamp+'" style="height:60px"> <button class="secondary" id="l81sx">حذف</button></div>':'')+'</div>'
   +'<div class="field"><label>صورة التوقيع (اختياري)</label><input type="file" id="l81gf" accept="image/*" data-nocam="1">'+(c.sig?'<div><img src="'+c.sig+'" style="height:50px"> <button class="secondary" id="l81gx">حذف</button></div>':'')+'</div></div>'
   +'<div class="muted" style="font-size:12px">لو مفيش صورة ختم بيتحط ختم نصي دائري باسم الجهة. الأفضل تصوّر الختم الحقيقي على ورقة بيضاء وترفعه.</div>'
   +'<div style="display:flex;gap:8px;margin-top:10px"><button class="primary" id="l81ok">حفظ</button><button class="secondary" id="l81x">إغلاق</button></div>','l81Set',560);
  $('l81x').onclick=function(){o.remove()};
  if($('l81sx'))$('l81sx').onclick=function(){c.stamp='';persist();settings()};if($('l81gx'))$('l81gx').onclick=function(){c.sig='';persist();settings()};
  $('l81ok').onclick=async function(){c.org=$('l81o').value.trim()||'جمعية الخير للجميع';c.sub=$('l81s').value.trim();c.signer=$('l81g').value.trim();c.title=$('l81t').value.trim();c.addr=$('l81a').value.trim();c.phone=$('l81p').value.trim();
    try{var f=$('l81sf').files[0];if(f)c.stamp=await fileToDataUrl(f,420,'image/png');var g=$('l81gf').files[0];if(g)c.sig=await fileToDataUrl(g,420,'image/png')}catch(e){tst('تعذر قراءة الصورة')}
    persist();o.remove();tst('تم حفظ الإعدادات')}}

/* ================= القوالب ================= */
var TPL=[
 {id:'t-benef',name:'إفادة بأن الأسرة مستفيدة',kind:'إفادة',to:'إلى من يهمه الأمر',subject:'إفادة',
  body:'تفيد {{org}} بأن السيد/ة: {{name}}، الرقم القومي: {{nid}}، المقيم/ـة في: {{address}}، من الأسر المستفيدة من خدمات الجمعية، ومسجلة لدينا برقم ملف ({{no}}) منذ {{since}}، وعدد أفراد الأسرة ({{members}}).\nوقد حُررت هذه الإفادة بناءً على طلب المذكور/ة لتقديمها إلى من يهمه الأمر، دون أدنى مسؤولية على الجمعية.'},
 {id:'t-hosp',name:'خطاب لمستشفى (تيسير علاج)',kind:'خطاب',to:'السيد الدكتور / مدير مستشفى ................',subject:'طلب تيسير إجراءات علاج',
  body:'تحية طيبة وبعد،،،\nنتشرف بأن نحيط سيادتكم علمًا بأن السيد/ة: {{name}} (الرقم القومي: {{nid}}) من الأسر التي ترعاها {{org}}، ويحتاج/تحتاج إلى {{need}}.\nلذا نرجو التكرم بالموافقة على تيسير إجراءات الكشف والعلاج وفق اللوائح المعمول بها، والنظر في تخفيض التكلفة أو الإعفاء منها إن أمكن، مع خالص تقديرنا لتعاونكم.'},
 {id:'t-school',name:'خطاب لمدرسة (مصروفات)',kind:'خطاب',to:'السيد الأستاذ / مدير مدرسة ................',subject:'طلب تيسير سداد المصروفات الدراسية',
  body:'تحية طيبة وبعد،،،\nنتشرف بأن نحيط سيادتكم علمًا بأن أسرة السيد/ة: {{name}} (الرقم القومي: {{nid}}) من الأسر المسجلة لدى {{org}} برقم ملف ({{no}})، ولها أبناء بمدرستكم الموقرة.\nلذا نرجو التكرم بالنظر في تيسير سداد المصروفات الدراسية أو الإعفاء منها، مع خالص الشكر والتقدير.'},
 {id:'t-gov',name:'خطاب لجهة حكومية (طلب مساعدة أسرة)',kind:'خطاب',to:'السيد / ................',subject:'طلب مساعدة أسرة',
  body:'تحية طيبة وبعد،،،\nتتقدم {{org}} إلى سيادتكم بطلب النظر في مساعدة أسرة السيد/ة: {{name}} (الرقم القومي: {{nid}})، المقيمة في: {{address}}، وعدد أفرادها ({{members}})، وهي من الأسر المسجلة لدينا برقم ملف ({{no}}).\nونأمل التكرم بالنظر في طلبها وفق الإمكانات المتاحة، شاكرين لكم حسن تعاونكم.'},
 {id:'t-blank',name:'خطاب حر',kind:'خطاب',to:'',subject:'',body:''}];
function userTpl(){return X().letterTpl81||[]}
function allTpl(){return TPL.concat(userTpl().map(function(t){return Object.assign({user:true},t)}))}
function fillTpl(text,c,extra){
  var cf=cfg(),d=extra||{};
  var m={org:cf.org,name:c?c.name:'................',nid:c&&c.nid?c.nid:'................',address:c&&(c.address||c.area)?[c.address,c.area].filter(Boolean).join('، '):'................',no:c?c.no:'................',members:c&&c.members?c.members:'....',since:c&&c.created?arDate(c.created):'................',need:c&&c.needs&&c.needs.length?[].concat(c.needs).join(' و'):'................',date:arDate(todayS())};
  return String(text||'').replace(/\{\{(\w+)\}\}/g,function(_,k){return m[k]!=null?m[k]:'................'})}

/* ================= رسم الخطاب ================= */
function wrap(x,text,maxW){var out=[];String(text||'').split('\n').forEach(function(par){if(!par.trim()){out.push('');return}var words=par.split(/\s+/),line='';words.forEach(function(w){var t=line?line+' '+w:w;if(x.measureText(t).width>maxW&&line){out.push(line);line=w}else line=t});out.push(line)});return out}
function drawStamp(x,cx,cy,r,cf,img){
  if(img){var s=r*2,k=Math.min(s/img.width,s/img.height),w=img.width*k,h=img.height*k;x.save();x.globalAlpha=.9;x.drawImage(img,cx-w/2,cy-h/2,w,h);x.restore();return}
  x.save();x.strokeStyle='#1a3f8f';x.fillStyle='#1a3f8f';x.globalAlpha=.78;x.lineWidth=5;x.beginPath();x.arc(cx,cy,r,0,7);x.stroke();x.lineWidth=2;x.beginPath();x.arc(cx,cy,r-12,0,7);x.stroke();
  x.textAlign='center';x.direction='rtl';x.font='bold '+Math.round(r*.26)+'px Tahoma,Arial,sans-serif';var lines=wrap(x,cf.org,r*1.5).slice(0,3),y0=cy-(lines.length-1)*r*.16;lines.forEach(function(l,i){x.fillText(l,cx,y0+i*r*.32)});
  x.font=Math.round(r*.2)+'px Tahoma,Arial,sans-serif';var sb2=String(cf.sub||'').split(/[—\-]/).pop().trim();if(sb2&&x.measureText(sb2).width<r*1.5)x.fillText(sb2,cx,cy+r*.62);x.restore()}
async function renderLetter(L){
  var cf=cfg(),W=1240,H=1754,PAD=110,pages=[],c,x,y,lg=window.JKH_LOGO?await loadImg(window.JKH_LOGO):null,stampImg=cf.stamp?await loadImg(cf.stamp):null,sigImg=cf.sig?await loadImg(cf.sig):null;
  function newPage(first){c=document.createElement('canvas');c.width=W;c.height=H;x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,W,H);x.direction='rtl';pages.push(c);
    x.strokeStyle='#16864b';x.lineWidth=6;x.strokeRect(34,34,W-68,H-68);
    if(first){if(lg){var h=130,w=lg.width*h/lg.height;x.drawImage(lg,W-PAD-w,70,w,h)}
      x.textAlign='center';x.fillStyle='#11663a';x.font='bold 54px Tahoma,Arial,sans-serif';x.fillText(cf.org,W/2,130);x.fillStyle='#456';x.font='28px Tahoma,Arial,sans-serif';x.fillText(cf.sub||'',W/2,178);
      x.strokeStyle='#16864b';x.lineWidth=3;x.beginPath();x.moveTo(PAD,225);x.lineTo(W-PAD,225);x.stroke();y=290}
    else{x.textAlign='right';x.fillStyle='#456';x.font='26px Tahoma,Arial,sans-serif';x.fillText(cf.org+' — تابع خطاب رقم '+(L.no||'(مسودة)'),W-PAD,100);x.strokeStyle='#cfe3d6';x.lineWidth=2;x.beginPath();x.moveTo(PAD,125);x.lineTo(W-PAD,125);x.stroke();y=190}
    // مسودة
    if(L.draft){x.save();x.translate(W/2,H/2);x.rotate(-.6);x.fillStyle='rgba(180,0,0,.10)';x.font='bold 220px Tahoma,Arial';x.textAlign='center';x.fillText('مسودة',0,0);x.restore();x.textAlign='right'}}
  newPage(true);
  x.textAlign='right';x.fillStyle='#111';x.font='bold 32px Tahoma,Arial,sans-serif';x.fillText('الرقم: '+(L.no||'(مسودة — بدون رقم)'),W-PAD,y);
  x.textAlign='left';x.fillText('التاريخ: '+arDate(L.date||todayS()),PAD,y);x.textAlign='right';y+=90;
  if(L.to){x.font='bold 36px Tahoma,Arial,sans-serif';wrap(x,L.to,W-2*PAD).forEach(function(l){x.fillText(l,W-PAD,y);y+=56});y+=10}
  if(L.subject){x.font='bold 34px Tahoma,Arial,sans-serif';var st='الموضوع: '+L.subject;x.fillStyle='#11663a';wrap(x,st,W-2*PAD).forEach(function(l){x.fillText(l,W-PAD,y);y+=54});x.fillStyle='#111';y+=18}
  x.font='34px Tahoma,Arial,sans-serif';var LH=58,tail=420,lines=wrap(x,L.body,W-2*PAD);
  lines.forEach(function(l){if(y>H-90-60){newPage(false);x.textAlign='right';x.fillStyle='#111';x.font='34px Tahoma,Arial,sans-serif'}x.textAlign='right';x.fillText(l,W-PAD,y);y+=LH});
  y+=30;if(y>H-90-tail){newPage(false);x.textAlign='right';x.fillStyle='#111'}
  x.font='bold 34px Tahoma,Arial,sans-serif';x.textAlign='center';x.fillStyle='#111';x.fillText('وتفضلوا بقبول فائق الاحترام،،،',W/2,y);y+=70;
  // التوقيع والختم (يسار)
  var sx=PAD+230;x.fillStyle='#111';x.font='bold 32px Tahoma,Arial,sans-serif';x.textAlign='center';x.fillText(cf.title||'',sx,y);
  var sy=y+150;if(sigImg){var k=Math.min(260/sigImg.width,100/sigImg.height);x.drawImage(sigImg,sx-sigImg.width*k/2,sy,sigImg.width*k,sigImg.height*k)}
  drawStamp(x,sx,y+125,95,cf,stampImg);x.fillStyle='#111';x.font='bold 32px Tahoma,Arial,sans-serif';x.textAlign='center';x.fillText(cf.signer||'............',sx,y+265);
  // QR (يمين)
  if(L.no&&L.code&&L.official!==false){var u=verifyUrl(L);if(u&&J().qr){var q=J().qr.canvas(u,230);x.drawImage(q,W-PAD-230,y-30,230,230);x.textAlign='right';x.fillStyle='#333';x.font='bold 24px Tahoma,Arial,sans-serif';x.fillText('للتحقق من صحة الخطاب:',W-PAD-250,y+20);x.font='22px Tahoma,Arial,sans-serif';x.fillStyle='#567';x.fillText('امسح الرمز أو افتح الصفحة',W-PAD-250,y+55);x.fillText('وأدخل الرقم والرمز: '+L.code,W-PAD-250,y+90)}}
  else if(L.no&&!L.draft){x.textAlign='right';x.fillStyle='#b26a00';x.font='24px Tahoma,Arial,sans-serif';x.fillText('رقم مؤقت — بدون رمز تحقق',W-PAD,y+40)}
  x.textAlign='center';x.fillStyle='#567';x.font='24px Tahoma,Arial,sans-serif';x.fillText([cf.addr,cf.phone?'ت: '+cf.phone:''].filter(Boolean).join('  —  '),W/2,H-70);
  return pages}
function publicBase(){var b=window.JKH_PUBLIC_URL||(/^https?:/.test(location.protocol)?location.href.replace(/[?#].*$/,'').replace(/[^\/]*$/,''):'');return b||'https://ahmedyosf8920-cloud.github.io/jameih.-/'}
function verifyUrl(L){if(!L||!L.no||!L.code)return '';var u=new URL('lverify.html',publicBase());u.searchParams.set('no',L.no);u.searchParams.set('c',L.code);return u.href}
async function letterPdf(L){return J().pdfFromCanvases(await renderLetter(L),595,842)}

/* ================= أرقام (خادم أولًا، مؤقت لو الاتصال مقطوع) ================= */
async function issueNo(dir,kind,party,subject,firstName){
  try{var s=sbc(),c=cred();if(!s||!c.u)throw new Error('مفيش اتصال');
    var r=await s.rpc('letter_issue',{p_u:c.u,p_p:c.p,p_dir:dir,p_kind:kind||'',p_party:party||'',p_subject:subject||'',p_first_name:firstName||''});
    if(r.error)throw r.error;return {no:r.data.no,code:r.data.code,official:true}}
  catch(e){
    if(!confirm('تعذر الحصول على رقم رسمي من الخادم ('+((e&&e.message)||'')+'). تكمل برقم مؤقت'+(dir==='صادر'?' وبدون QR':'')+'؟'))return null;
    var l=X().letterLocal81=X().letterLocal81||{},y=new Date().getFullYear();if(l.year!==y){l.year=y;l.last={}}l.last[dir]=(l.last[dir]||0)+1;
    return {no:dir+'-مؤقت/'+y+'/'+String(l.last[dir]).padStart(4,'0'),code:'',official:false}}}

/* ================= الأرشيف: مدخلات ================= */
function arch(){return X().arch81=X().arch81||[]}
function letters(){return X().letters81=X().letters81||[]}
function addArch(e){e.id=e.id||uid();e.created=e.created||new Date().toISOString();e.by=e.by||who();e.files=e.files||[];arch().push(e);return e}

/* ================= إصدار خطاب ================= */
var CUR=null;
function openLetter(caseId){
  if(nonStaff())return tst('للموظفين فقط');
  var cf=cfg(),c0=allCases().find(function(z){return z.id===caseId})||null,cc=c0,tpls=allTpl();
  var o=ovl('<h3 style="margin:0 0 8px">✉ خطاب / إفادة جديدة</h3><div class="formgrid">'
   +'<div class="field" style="grid-column:1/-1"><label>الأسرة (اختياري)</label><input id="l81q" placeholder="ابحث بالاسم أو رقم الحالة أو الرقم القومي" autocomplete="off"><div id="l81r" style="max-height:130px;overflow:auto"></div><div id="l81c" style="font-size:13px;color:#11663a;margin-top:2px"></div></div>'
   +'<div class="field"><label>نوع الخطاب</label><select id="l81t">'+tpls.map(function(t,i){return '<option value="'+i+'">'+E(t.name)+(t.user?' ★':'')+'</option>'}).join('')+'</select></div>'
   +'<div class="field"><label>التاريخ</label><input type="date" id="l81d" value="'+todayS()+'"></div>'
   +'<div class="field" style="grid-column:1/-1"><label>موجّه إلى</label><input id="l81to"></div>'
   +'<div class="field" style="grid-column:1/-1"><label>الموضوع</label><input id="l81sub"></div>'
   +'<div class="field" style="grid-column:1/-1"><label>نص الخطاب (تقدر تعدّله)</label><textarea id="l81b" rows="9" style="width:100%"></textarea></div></div>'
   +(cf.signer?'':'<div class="notice" style="background:#fff4dc">اسم الموقّع فاضي — حدده من «⚙ إعدادات الخطابات».</div>')
   +'<div id="l81m" style="color:#b71c1c;font-size:13px"></div><div id="l81pv" style="text-align:center"></div>'
   +'<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px"><button class="secondary" id="l81pre">👁 معاينة</button><button class="primary" id="l81go">✔ إصدار برقم صادر</button><button class="secondary" id="l81sv">💾 احفظ كقالب</button><button class="secondary" id="l81x">إغلاق</button></div>','l81Ov',760);
  var sel=$('l81t');
  function applyTpl(){var t=tpls[+sel.value];$('l81to').value=fillTpl(t.to,cc);$('l81sub').value=fillTpl(t.subject,cc);$('l81b').value=fillTpl(t.body,cc)}
  function showCase(){$('l81c').textContent=cc?'✔ '+cc.name+' — رقم '+cc.no:''}
  function draft(){return {kind:tpls[+sel.value].kind,to:$('l81to').value.trim(),subject:$('l81sub').value.trim(),body:$('l81b').value.trim(),date:$('l81d').value||todayS()}}
  applyTpl();showCase();
  sel.onchange=applyTpl;
  $('l81q').oninput=function(){var q=this.value.trim(),r=$('l81r');if(q.length<2){r.innerHTML='';return}var n=q.replace(/[٠-٩]/g,function(d){return '٠١٢٣٤٥٦٧٨٩'.indexOf(d)});
    var m=allCases().filter(function(z){return String(z.name||'').indexOf(q)>=0||String(z.no||'').indexOf(n)>=0||String(z.nid||'').indexOf(n)>=0}).slice(0,6);
    r.innerHTML=m.map(function(z){return '<div style="padding:5px;border-bottom:1px solid #eee;cursor:pointer" data-lc="'+E(z.id)+'">'+E(z.name)+' <small>'+E(z.no)+'</small></div>'}).join('');
    r.querySelectorAll('[data-lc]').forEach(function(d){d.onclick=function(){cc=allCases().find(function(z){return z.id===d.getAttribute('data-lc')});r.innerHTML='';$('l81q').value='';showCase();applyTpl()}})};
  $('l81x').onclick=function(){o.remove()};
  $('l81sv').onclick=function(){var nm=prompt('اسم القالب الجديد:');if(!nm)return;var d=draft();(X().letterTpl81=X().letterTpl81||[]).push({id:uid(),name:nm.trim(),kind:d.kind,to:d.to,subject:d.subject,body:d.body});persist();tst('تم حفظ القالب (النص بالقيم الحالية؛ لو عايز خانات تلقائية اكتب {{name}} {{nid}} {{address}} {{no}} {{members}} {{org}})')};
  $('l81pre').onclick=async function(){var d=draft();if(!d.body){$('l81m').textContent='اكتب نص الخطاب';return}$('l81m').textContent='';var pg=await renderLetter(Object.assign({draft:true},d)),pv=$('l81pv');pv.textContent='';pg.forEach(function(p){var im=new Image();im.src=p.toDataURL('image/jpeg',.6);im.style.cssText='max-width:100%;border:1px solid #cfe3d6;margin-top:8px';pv.appendChild(im)})};
  $('l81go').onclick=async function(){
    var d=draft();if(!d.body){$('l81m').textContent='اكتب نص الخطاب';return}if(!d.to){$('l81m').textContent='اكتب الجهة الموجّه إليها';return}
    if(/\.{6,}/.test(d.body+d.to+d.subject)&&!confirm('فيه خانات لسه فاضية (........). تصدر الخطاب كده؟'))return;
    var b=$('l81go');b.disabled=true;b.textContent='جارٍ الإصدار…';
    var nn=await issueNo('صادر',d.kind,d.to,d.subject,cc&&cc.name?String(cc.name).split(/\s+/)[0]:'');
    if(!nn){b.disabled=false;b.textContent='✔ إصدار برقم صادر';return}
    var L={id:uid(),no:nn.no,code:nn.code,official:nn.official,dir:'صادر',kind:d.kind,caseId:cc?cc.id:'',caseName:cc?cc.name:'',to:d.to,subject:d.subject,body:d.body,date:d.date,by:who(),status:'صادر',created:new Date().toISOString()};
    letters().push(L);var ar=addArch({dir:'صادر',no:L.no,date:L.date,party:L.to,subject:L.subject||L.kind,refNo:'',caseId:L.caseId,notes:'خطاب من النظام ('+L.kind+')',status:'تم',letterId:L.id});L.archId=ar.id;persist();
    o.remove();tst('تم إصدار الخطاب '+L.no);showLetter(L);try{if($('l81Letters')&&$('l81Letters').classList.contains('active'))window.renderL81()}catch(e){}}}
async function showLetter(L){
  var o=ovl('<h3 style="margin:0 0 6px">'+E(L.kind)+' — '+E(L.no)+(L.status==='ملغي'?' <span class="badge r">ملغي</span>':'')+'</h3><div id="l81sp" style="text-align:center">جارٍ الرسم…</div>'
   +'<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px"><button class="primary" id="l81dl">⬇ PDF</button><button class="secondary" id="l81pr">🖨 طباعة</button><button class="secondary" id="l81wa">📲 مشاركة / واتساب</button><button class="secondary" id="l81x2">إغلاق</button></div>','l81Show',760);
  $('l81x2').onclick=function(){o.remove()};
  var pdf=null;try{var pg=await renderLetter(L);var sp=$('l81sp');sp.textContent='';pg.forEach(function(p){var im=new Image();im.src=p.toDataURL('image/jpeg',.55);im.style.cssText='max-width:100%;border:1px solid #cfe3d6;margin-top:6px';sp.appendChild(im)});pdf=J().pdfFromCanvases(pg,595,842)}catch(e){$('l81sp').textContent='⚠ تعذر الرسم: '+e.message}
  var name='خطاب-'+stripNo(L.no)+'.pdf';
  $('l81dl').onclick=function(){if(pdf)dl(pdf,name)};
  $('l81pr').onclick=function(){if(!pdf)return;var u=URL.createObjectURL(pdf),w=window.open(u,'_blank');if(!w)dl(pdf,name)};
  $('l81wa').onclick=async function(){if(!pdf)return;try{var f=new File([pdf],name,{type:'application/pdf'});if(navigator.canShare&&navigator.canShare({files:[f]})){await navigator.share({files:[f],title:L.no,text:'خطاب رقم '+L.no});return}}catch(e){if(e&&e.name==='AbortError')return}
    dl(pdf,name);var u=verifyUrl(L);window.open('https://wa.me/?text='+encodeURIComponent('خطاب رقم '+L.no+(u?'\nللتحقق: '+u:'')),'_blank')};
  window.__l81Last={L:L,pdf:pdf}}

/* ================= صفحة الخطابات ================= */
var LS={q:'',year:'',kind:''};
window.renderL81=function(){
  var h=host('l81Letters');if(!h)return;if(nonStaff())return deny(h);
  var all=letters().slice().sort(function(a,b){return String(b.created).localeCompare(String(a.created))}),yrs={};all.forEach(function(l){yrs[String(l.date).slice(0,4)]=1});
  function view(){var q=LS.q.trim();return all.filter(function(l){if(LS.year&&String(l.date).slice(0,4)!==LS.year)return false;if(LS.kind&&l.kind!==LS.kind)return false;if(!q)return true;return [l.no,l.to,l.subject,l.caseName,l.kind,l.body].join(' ').indexOf(q)>=0})}
  h.innerHTML='<h2>✉ الخطابات والإفادات الرسمية</h2><div class="notice">اختار قالب (إفادة استفادة، خطاب مستشفى أو مدرسة…) والبرنامج يملّي بيانات الأسرة ويطلّع PDF برقم صادر مسلسل من الخادم، وختم، وQR يتحقق منه أي حد من صفحة <b>lverify.html</b>. كل خطاب بيتسجّل تلقائيًا في أرشيف الصادر.</div>'
   +'<div class="card"><div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center"><button class="primary" id="l81new">＋ خطاب جديد</button><button class="secondary" id="l81cfg">⚙ إعدادات الخطابات</button>'
   +'<input id="l81f" placeholder="بحث بالرقم أو الجهة أو الأسرة أو الموضوع" value="'+E(LS.q)+'" style="flex:1;min-width:180px"><select id="l81y"><option value="">كل السنين</option>'+Object.keys(yrs).sort().reverse().map(function(y){return '<option'+(LS.year===y?' selected':'')+'>'+y+'</option>'}).join('')+'</select>'
   +'<select id="l81k"><option value="">كل الأنواع</option><option'+(LS.kind==='إفادة'?' selected':'')+'>إفادة</option><option'+(LS.kind==='خطاب'?' selected':'')+'>خطاب</option></select></div></div>'
   +'<div class="card" style="overflow:auto" id="l81tb"></div>';
  function draw(){var v=view();$('l81tb').innerHTML=v.length?'<table><thead><tr><th>الرقم</th><th>التاريخ</th><th>النوع</th><th>الجهة</th><th>الموضوع</th><th>الأسرة</th><th></th></tr></thead><tbody>'+v.slice(0,300).map(function(l){return '<tr'+(l.status==='ملغي'?' style="opacity:.55"':'')+'><td><b>'+E(l.no)+'</b>'+(l.official===false?' <span class="badge o">مؤقت</span>':'')+(l.status==='ملغي'?' <span class="badge r">ملغي</span>':'')+'</td><td>'+E(l.date)+'</td><td>'+E(l.kind)+'</td><td>'+E(l.to)+'</td><td>'+E(l.subject)+'</td><td>'+E(l.caseName||'')+'</td><td style="white-space:nowrap"><button class="secondary" data-v="'+E(l.id)+'">عرض / PDF</button>'+(l.status!=='ملغي'?' <button class="danger" data-rv="'+E(l.id)+'" style="padding:2px 8px">إلغاء</button>':'')+'</td></tr>'}).join('')+'</tbody></table>':'<div class="empty">لسه ما اتصدرش خطابات</div>';
    $('l81tb').querySelectorAll('[data-v]').forEach(function(b){b.onclick=function(){showLetter(letters().find(function(l){return l.id===b.getAttribute('data-v')}))}});
    $('l81tb').querySelectorAll('[data-rv]').forEach(function(b){b.onclick=function(){revoke(letters().find(function(l){return l.id===b.getAttribute('data-rv')}))}})}
  draw();
  $('l81new').onclick=function(){openLetter()};$('l81cfg').onclick=settings;
  $('l81f').oninput=function(){LS.q=this.value;draw()};$('l81y').onchange=function(){LS.year=this.value;draw()};$('l81k').onchange=function(){LS.kind=this.value;draw()}};
async function revoke(L){
  if(!L)return;var why=prompt('سبب إلغاء الخطاب '+L.no+' (هيظهر «ملغي» لأي حد يتحقق منه):');if(why==null)return;
  try{if(L.official!==false){var s=sbc(),c=cred();if(!s||!c.u)throw new Error('لازم تكون متصل');var r=await s.rpc('letter_revoke',{p_u:c.u,p_p:c.p,p_no:L.no,p_reason:why});if(r.error)throw r.error}
    L.status='ملغي';L.revokedAt=new Date().toISOString();L.revokeReason=why;var a=arch().find(function(z){return z.letterId===L.id});if(a){a.status='ملغي'}persist();tst('تم إلغاء الخطاب');window.renderL81()}
  catch(e){tst('تعذر الإلغاء: '+((e&&e.message)||e))}}

/* ================= أرشيف الصادر والوارد ================= */
var AS={q:'',dir:'',year:'',status:'',follow:false};
var ST_ARCH=['جديد','قيد المتابعة','تم الرد','تم','مغلق','ملغي'];
function pubUrl(path){return String(window.JKH_SUPABASE_URL||'').replace(/\/$/,'')+'/storage/v1/object/public/case-documents/'+path}
async function openFile(f){try{var u=pubUrl(f.path);if(window.JKHDocs&&JKHDocs.resolve)u=await JKHDocs.resolve(u);window.open(u,'_blank')}catch(e){tst('تعذر فتح الملف')}}
function followDue(a){return a.followDate&&a.followDate<=todayS()&&['جديد','قيد المتابعة'].indexOf(a.status)>=0}
function searchText(a){var c=allCases().find(function(z){return z.id===a.caseId});return [a.no,a.party,a.subject,a.refNo,a.notes,a.status,c?c.name:'',(a.files||[]).map(function(f){return f.name}).join(' ')].join(' ')}
window.renderA81=function(){
  var h=host('a81Arch');if(!h)return;if(nonStaff())return deny(h);
  var all=arch().slice().sort(function(a,b){return String(b.date).localeCompare(String(a.date))||String(b.created).localeCompare(String(a.created))}),yrs={};all.forEach(function(a){yrs[String(a.date).slice(0,4)]=1});
  var inc=all.filter(function(a){return a.dir==='وارد'}).length,out=all.length-inc,due=all.filter(followDue).length;
  h.innerHTML='<h2>🗂 أرشيف الصادر والوارد</h2><div class="card"><div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center"><button class="primary" id="a81in">＋ وارد جديد</button><button class="secondary" id="a81out">＋ صادر (خطاب خارجي)</button><button class="secondary" id="a81let">✉ خطاب من النظام</button>'
   +'<span style="margin-inline-start:auto;font-size:14px">وارد: <b>'+inc+'</b> — صادر: <b>'+out+'</b> — متابعة مستحقة: <b style="color:'+(due?'#b71c1c':'inherit')+'">'+due+'</b></span></div>'
   +'<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px"><input id="a81q" placeholder="🔎 بحث سريع: الجهة / الموضوع / الرقم / ملاحظات / اسم الأسرة" value="'+E(AS.q)+'" style="flex:1;min-width:220px">'
   +'<select id="a81d"><option value="">وارد وصادر</option><option'+(AS.dir==='وارد'?' selected':'')+'>وارد</option><option'+(AS.dir==='صادر'?' selected':'')+'>صادر</option></select>'
   +'<select id="a81y"><option value="">كل السنين</option>'+Object.keys(yrs).sort().reverse().map(function(y){return '<option'+(AS.year===y?' selected':'')+'>'+y+'</option>'}).join('')+'</select>'
   +'<select id="a81s"><option value="">كل الحالات</option>'+ST_ARCH.map(function(s){return '<option'+(AS.status===s?' selected':'')+'>'+s+'</option>'}).join('')+'</select>'
   +'<label style="display:flex;gap:4px;align-items:center"><input type="checkbox" id="a81f"'+(AS.follow?' checked':'')+'> متابعة مستحقة</label><button class="secondary" id="a81cs">⬇ CSV</button></div></div><div class="card" style="overflow:auto" id="a81tb"></div>';
  function view(){var q=AS.q.trim();return all.filter(function(a){if(AS.dir&&a.dir!==AS.dir)return false;if(AS.year&&String(a.date).slice(0,4)!==AS.year)return false;if(AS.status&&a.status!==AS.status)return false;if(AS.follow&&!followDue(a))return false;return !q||searchText(a).indexOf(q)>=0})}
  function draw(){var v=view();$('a81tb').innerHTML=v.length?'<table><thead><tr><th>الرقم</th><th>التاريخ</th><th></th><th>الجهة</th><th>الموضوع</th><th>رقم عند الجهة</th><th>الحالة</th><th>📎</th><th></th></tr></thead><tbody>'+v.slice(0,400).map(function(a){return '<tr><td><b>'+E(a.no)+'</b></td><td>'+E(a.date)+'</td><td><span class="badge '+(a.dir==='وارد'?'g':'o')+'">'+E(a.dir)+'</span></td><td>'+E(a.party)+'</td><td>'+E(a.subject)+(a.caseId?'<br><small>'+E((allCases().find(function(z){return z.id===a.caseId})||{}).name||'')+'</small>':'')+'</td><td>'+E(a.refNo||'')+'</td><td>'+E(a.status)+(followDue(a)?' <span class="badge r">متابعة '+E(a.followDate)+'</span>':'')+'</td><td>'+(a.files||[]).length+'</td><td style="white-space:nowrap"><button class="secondary" data-e="'+E(a.id)+'">فتح</button></td></tr>'}).join('')+'</tbody></table>'+(v.length>400?'<div class="muted">معروض أول 400 من '+v.length+'</div>':''):'<div class="empty">'+(all.length?'مفيش نتائج':'الأرشيف فاضي')+'</div>';
    $('a81tb').querySelectorAll('[data-e]').forEach(function(b){b.onclick=function(){entry(arch().find(function(a){return a.id===b.getAttribute('data-e')}))}})}
  draw();
  $('a81in').onclick=function(){entry(null,'وارد')};$('a81out').onclick=function(){entry(null,'صادر')};$('a81let').onclick=function(){openLetter()};
  $('a81q').oninput=function(){AS.q=this.value;draw()};
  [['a81d','dir'],['a81y','year'],['a81s','status']].forEach(function(p){$(p[0]).onchange=function(){AS[p[1]]=this.value;draw()}});$('a81f').onchange=function(){AS.follow=this.checked;draw()};
  $('a81cs').onclick=function(){var rows=[['الرقم','التاريخ','الاتجاه','الجهة','الموضوع','رقم عند الجهة','الحالة','موعد المتابعة','الأسرة','ملاحظات']].concat(view().map(function(a){var c=allCases().find(function(z){return z.id===a.caseId});return [a.no,a.date,a.dir,a.party,a.subject,a.refNo||'',a.status,a.followDate||'',c?c.name:'',a.notes||'']}));
    var t='\uFEFF'+rows.map(function(r){return r.map(function(v){v=String(v==null?'':v);return /[",\n]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v}).join(',')}).join('\r\n');dl(new Blob([t],{type:'text/csv;charset=utf-8'}),'ارشيف-الصادر-والوارد-'+todayS()+'.csv')}};
function entry(a,dir){
  var isNew=!a,e=a||{dir:dir||'وارد',date:todayS(),status:dir==='وارد'||!dir?'جديد':'تم',files:[]},parties={};arch().forEach(function(z){if(z.party)parties[z.party]=1});
  var pend=[],cc=e.caseId?allCases().find(function(z){return z.id===e.caseId}):null;
  var o=ovl('<h3 style="margin:0 0 8px">'+(isNew?'＋ ':'')+E(e.dir)+(e.no?' — '+E(e.no):'')+'</h3><div class="formgrid">'
   +'<div class="field"><label>الاتجاه</label><select id="a81edir"'+(isNew?'':' disabled')+'><option'+(e.dir==='وارد'?' selected':'')+'>وارد</option><option'+(e.dir==='صادر'?' selected':'')+'>صادر</option></select></div>'
   +'<div class="field"><label>التاريخ</label><input type="date" id="a81edt" value="'+E(e.date)+'"></div>'
   +'<div class="field"><label>'+(e.dir==='وارد'?'الجهة المرسِلة':'الجهة المرسَل إليها')+'</label><input id="a81ep" list="a81pl" value="'+E(e.party||'')+'"><datalist id="a81pl">'+Object.keys(parties).map(function(p){return '<option value="'+E(p)+'">'}).join('')+'</datalist></div>'
   +'<div class="field"><label>رقم الخطاب عند الجهة (إن وُجد)</label><input id="a81er" value="'+E(e.refNo||'')+'"></div>'
   +'<div class="field" style="grid-column:1/-1"><label>الموضوع</label><input id="a81es" value="'+E(e.subject||'')+'"></div>'
   +'<div class="field"><label>الحالة</label><select id="a81est">'+ST_ARCH.map(function(s){return '<option'+(e.status===s?' selected':'')+'>'+s+'</option>'}).join('')+'</select></div>'
   +'<div class="field"><label>موعد المتابعة</label><input type="date" id="a81ef" value="'+E(e.followDate||'')+'"></div>'
   +'<div class="field" style="grid-column:1/-1"><label>مرتبط بأسرة (اختياري)</label><input id="a81eq" placeholder="ابحث بالاسم أو رقم الحالة" autocomplete="off"><div id="a81er2"></div><div id="a81ec" style="font-size:13px;color:#11663a">'+(cc?'✔ '+E(cc.name)+' — '+E(cc.no)+' <a href="#" id="a81ecx">إزالة</a>':'')+'</div></div>'
   +'<div class="field" style="grid-column:1/-1"><label>ملاحظات</label><textarea id="a81en" rows="3" style="width:100%">'+E(e.notes||'')+'</textarea></div>'
   +'<div class="field" style="grid-column:1/-1"><label>المرفقات (صورة الخطاب / PDF)</label><div id="a81fl"></div><input type="file" id="a81ff" accept="image/*,application/pdf" multiple><div id="a81pn" style="font-size:12px;color:#587"></div></div></div>'
   +'<div id="a81m" style="color:#b71c1c;font-size:13px"></div><div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px"><button class="primary" id="a81ok">حفظ</button>'+(isNew?'':'<button class="danger" id="a81del">حذف من الأرشيف</button>')+'<button class="secondary" id="a81x">إغلاق</button></div>','a81Ov',720);
  function drawFiles(){$('a81fl').innerHTML=(e.files||[]).map(function(f,i){return '<div style="padding:3px 0">📎 <a href="#" data-of="'+i+'">'+E(f.name)+'</a></div>'}).join('');$('a81fl').querySelectorAll('[data-of]').forEach(function(l){l.onclick=function(ev){ev.preventDefault();openFile(e.files[+l.getAttribute('data-of')])}});$('a81pn').textContent=pend.length?'جاهز للرفع عند الحفظ: '+pend.map(function(f){return f.name}).join('، '):''}
  drawFiles();
  if($('a81ecx'))$('a81ecx').onclick=function(ev){ev.preventDefault();cc=null;$('a81ec').textContent=''};
  $('a81eq').oninput=function(){var q=this.value.trim(),r=$('a81er2');if(q.length<2){r.innerHTML='';return}var n=q.replace(/[٠-٩]/g,function(d){return '٠١٢٣٤٥٦٧٨٩'.indexOf(d)});var m=allCases().filter(function(z){return String(z.name||'').indexOf(q)>=0||String(z.no||'').indexOf(n)>=0}).slice(0,6);
    r.innerHTML=m.map(function(z){return '<div style="padding:5px;border-bottom:1px solid #eee;cursor:pointer" data-ac="'+E(z.id)+'">'+E(z.name)+' <small>'+E(z.no)+'</small></div>'}).join('');r.querySelectorAll('[data-ac]').forEach(function(d){d.onclick=function(){cc=allCases().find(function(z){return z.id===d.getAttribute('data-ac')});r.innerHTML='';$('a81eq').value='';$('a81ec').textContent='✔ '+cc.name+' — '+cc.no}})};
  $('a81ff').onchange=function(){Array.prototype.forEach.call(this.files||[],function(f){if(f.size>12*1048576){$('a81m').textContent='الملف '+f.name+' أكبر من 12 ميجا';return}pend.push(f)});this.value='';drawFiles()};
  $('a81x').onclick=function(){o.remove()};
  if($('a81del'))$('a81del').onclick=function(){if(!confirm('حذف القيد من الأرشيف؟ (الملفات المرفوعة بتفضل في المخزن)'))return;if(e.letterId){tst('ده قيد خطاب صادر من النظام — الغيه من صفحة الخطابات بدل الحذف');return}var i=arch().indexOf(e);if(i>=0)arch().splice(i,1);persist();o.remove();window.renderA81()};
  $('a81ok').onclick=async function(){
    var party=$('a81ep').value.trim(),subj=$('a81es').value.trim();if(!party){$('a81m').textContent='اكتب الجهة';return}if(!subj){$('a81m').textContent='اكتب الموضوع';return}
    var b=$('a81ok');b.disabled=true;b.textContent='جارٍ الحفظ…';$('a81m').textContent='';
    try{
      if(isNew){e.dir=$('a81edir').value;var nn=await issueNo(e.dir,'أرشيف',party,subj,'');if(!nn){b.disabled=false;b.textContent='حفظ';return}e.no=nn.no;e.official=nn.official;e.id=uid();e.created=new Date().toISOString();e.by=who()}
      e.date=$('a81edt').value||todayS();e.party=party;e.subject=subj;e.refNo=$('a81er').value.trim();e.status=$('a81est').value;e.followDate=$('a81ef').value;e.notes=$('a81en').value.trim();e.caseId=cc?cc.id:'';
      e.files=e.files||[];
      for(var i=0;i<pend.length;i++){var f=pend[i],blob=f,ext=(/pdf$/i.test(f.type)?'pdf':'jpg');
        if(/^image\//.test(f.type)&&!/gif/.test(f.type)){var du=await fileToDataUrl(f,1800,'image/jpeg');blob=await (await fetch(du)).blob()}
        var s=sbc();if(!s||!window.JKHDocs)throw new Error('الاتصال بمخزن المستندات غير جاهز — المرفقات محتاجة إنترنت');
        var path='archive/letters/'+e.id+'/'+Date.now()+'-'+i+'.'+ext,r=await JKHDocs.upload(s,'case-documents',path,blob,{contentType:ext==='pdf'?'application/pdf':'image/jpeg',upsert:false});if(r&&r.error)throw r.error;
        e.files.push({name:f.name||('مرفق '+(e.files.length+1)),path:(r&&r.data&&r.data.path)||path,mime:ext==='pdf'?'application/pdf':'image/jpeg',at:new Date().toISOString(),by:who()})}
      if(isNew)arch().push(e);persist();o.remove();tst('تم الحفظ — '+e.no);window.renderA81()}
    catch(er){$('a81m').textContent='فشل الحفظ: '+((er&&er.message)||er);b.disabled=false;b.textContent='حفظ'}}}

/* ================= تنبيه في «النهارده» + زر الخطاب في ملف الحالة ================= */
function wrapToday(){var orig=window.renderF72Today;if(typeof orig!=='function'||orig.__l81)return;
  var w=async function(){var r=await orig.apply(this,arguments);try{var b=$('f72Today');if(!b||nonStaff())return r;var old=$('l81Today');if(old)old.remove();
      var due=arch().filter(followDue);if(due.length){b.insertAdjacentHTML('beforeend','<div class="card" id="l81Today"><h2>🗂 صادر/وارد محتاج متابعة <span class="badge o">'+due.length+'</span></h2><table><tbody>'+due.slice(0,6).map(function(a){return '<tr><td>'+E(a.no)+'</td><td>'+E(a.party)+'</td><td>'+E(a.subject)+'</td><td>'+E(a.followDate)+'</td></tr>'}).join('')+'</tbody></table><button class="secondary" id="l81tg">فتح الأرشيف</button></div>');$('l81tg').onclick=function(){AS.follow=true;window.goPage('a81Arch')}}}catch(e){}
    return r};w.__l81=1;window.renderF72Today=w}
function init(){host('l81Letters');host('a81Arch');wrapToday()}
window.JKHLet81={open:openLetter,render:renderLetter,pdf:letterPdf,issueNo:issueNo,verifyUrl:verifyUrl,fillTpl:fillTpl,templates:allTpl,state:{LS:LS,AS:AS},entry:entry,followDue:followDue};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
