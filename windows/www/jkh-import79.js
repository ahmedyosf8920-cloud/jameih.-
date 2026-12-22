/* v79 — استيراد حالات من كشف ورقي قديم (صورة → جدول تراجعه → استيراد)
   الخطوات: صورة/لصق نص → (OCR اختياري) → جدول قابل للتعديل مع فحوصات (رقم قومي، تكرار، هاتف) → استيراد المحدد فقط.
   إضافة فقط: بيضيف حالات جديدة ولا يعدّل أي حالة موجودة. فيه تراجع عن آخر استيراد (للحالات اللي ما اتلمستش). */
(function(){
'use strict';
var $=function(i){return document.getElementById(i)};
var E=function(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})};
var OCR_SRC='https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.min.js';
function X(){window.EXTRA=window.EXTRA||{};return window.EXTRA}
function allCases(){try{return typeof cases!=='undefined'?cases:[]}catch(e){return[]}}
function tst(m){try{if(typeof window.tst==='function')return window.tst(m)}catch(e){}try{if(typeof toast==='function')return toast(m)}catch(e){}}
function who(){try{return (typeof session!=='undefined'&&session&&session.name)||''}catch(e){return ''}}
function role(){try{return (typeof session!=='undefined'&&session&&session.role)||''}catch(e){return ''}}
function persist(){try{if(typeof save==='function')save()}catch(e){}}
function host(id){var m=document.querySelector('#app main');if(m&&!$(id))m.insertAdjacentHTML('beforeend','<section id="'+id+'" class="page"></section>');return $(id)}
function digits(s){return String(s||'').replace(/[٠-٩]/g,function(c){return '٠١٢٣٤٥٦٧٨٩'.indexOf(c)}).replace(/[۰-۹]/g,function(c){return '۰۱۲۳۴۵۶۷۸۹'.indexOf(c)})}
function uid(){return (crypto.randomUUID&&crypto.randomUUID())||String(Date.now())+Math.random()}

/* ================= تحويل النص إلى صفوف ================= */
var AR='[ء-ي]';
function fixOcr(t){ // أخطاء OCR الشائعة في الأرقام داخل الأرقام
  return t.replace(/(?<=\d)[Oo](?=\d)/g,'0').replace(/(?<=\d)[lI|](?=\d)/g,'1').replace(/(?<=\d)S(?=\d)/g,'5')}
function parseText(text){
  var rows=[],lines=digits(String(text||'')).replace(/\r/g,'').split('\n');
  lines.forEach(function(raw){
    var l=fixOcr(raw).replace(/[«»"“”_~`^*=¦|]+/g,' ').replace(/‏|‎|‪-‮/g,'').trim();
    if(l.length<6)return;
    if(/الرقم القومي|الاسم|م\s*الاسم|التليفون|الموبايل|العنوان/.test(l)&&!/\d{11,}/.test(l.replace(/[\s-]/g,'')))return; // سطر عناوين
    // الرقم القومي: 14 رقم ولو OCR فصلهم بمسافات/شرطات
    var nid='',m=l.match(/(?:\d[\s\-]?){13}\d/);
    if(m){var d=m[0].replace(/\D/g,'');if(d.length===14){nid=d;l=l.replace(m[0],' \t ')}}
    // الهاتف
    var phone='',pm=l.match(/(?:^|[^\d])((?:\+?20|0)?1[0125](?:[\s\-]?\d){8})(?!\d)/);
    if(pm){var pd=pm[1].replace(/\D/g,'');pd=pd.replace(/^20/,'0');if(pd.length===10)pd='0'+pd;if(/^01[0125]\d{8}$/.test(pd)){phone=pd;l=l.replace(pm[1],' \t ')}}
    // رقم المسلسل في أول السطر
    l=l.replace(/^[\s]*\d{1,3}\s*[.\-)\]:]?\s+(?=\D)/,'');
    // عدد الأفراد: رقم منفرد 1-20
    var members='',ms=l.match(/(?:^|[\s|])(\d{1,2})(?=[\s|]|$)/g);
    if(ms){var lm=ms[ms.length-1],lv=lm.replace(/\D/g,'');if(+lv>=1&&+lv<=20){members=lv;var q=l.lastIndexOf(lm);l=l.slice(0,q)+' \t '+l.slice(q+lm.length)}}
    var cells=l.split(/\t+|\s{3,}/).map(function(x){return x.replace(/[^\sء-ي0-9.\-/،,()]/g,' ').replace(/\s+/g,' ').trim()}).filter(function(x){return x&&/[ء-ي]/.test(x)});
    var name='',addr='';
    cells=cells.map(function(x){return x.replace(/^(\d+\s+)+/,'').trim()}).filter(Boolean);
    if(cells.length>=2){name=cells[0];addr=cells.slice(1).join(' — ')}
    else if(cells.length===1){var w=cells[0].split(' ');name=w.slice(0,4).join(' ');addr=w.slice(4).join(' ')}
    name=name.replace(/^\d+\s*/,'').trim();
    if(!name&&!nid)return;
    if(!nid&&!phone&&!members&&/كشف|جمعية|مؤسسة|بيان|قائمة|أسماء|اسماء/.test(name))return;   // عنوان الورقة
    if(name&&name.split(' ').length<2&&!nid)return;           // كلمة واحدة بدون رقم قومي = ضوضاء
    rows.push({name:name,nid:nid,phone:phone,address:addr,members:members,notes:'',src:raw.trim()})});
  return rows}

/* ================= تجهيز الصورة للـOCR =================
   تكبير → رمادي → عتبة محلية (تتحمل الإضاءة غير المتساوية) → حذف خطوط الجدول الطويلة (الخطوط بتبوّظ قراءة العربي) */
function prepCanvas(img,maxW){
  var w0=img.naturalWidth||img.width,h0=img.naturalHeight||img.height,tw=Math.max(1800,Math.min(w0,maxW||2400)),sc=tw/w0,W=Math.round(w0*sc),H=Math.round(h0*sc);
  var c=document.createElement('canvas');c.width=W;c.height=H;var x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,W,H);x.drawImage(img,0,0,W,H);
  var d=x.getImageData(0,0,W,H),p=d.data,N=W*H,g=new Uint8Array(N),i,k;
  for(i=0,k=0;i<p.length;i+=4,k++)g[k]=(p[i]*299+p[i+1]*587+p[i+2]*114)/1000|0;
  // صورة متكاملة لحساب المتوسط المحلي
  var S=new Float64Array((W+1)*(H+1)),y,xx,row;
  for(y=0;y<H;y++){row=0;for(xx=0;xx<W;xx++){row+=g[y*W+xx];S[(y+1)*(W+1)+xx+1]=S[y*(W+1)+xx+1]+row}}
  var R=20,ink=new Uint8Array(N);
  for(y=0;y<H;y++){var y0=Math.max(0,y-R),y1=Math.min(H,y+R+1);for(xx=0;xx<W;xx++){var x0=Math.max(0,xx-R),x1=Math.min(W,xx+R+1),
      m=(S[y1*(W+1)+x1]-S[y0*(W+1)+x1]-S[y1*(W+1)+x0]+S[y0*(W+1)+x0])/((y1-y0)*(x1-x0));ink[y*W+xx]=g[y*W+xx]<m-15?1:0}}
  // خطوط أفقية/رأسية طويلة
  var line=new Uint8Array(N),minH=Math.round(W/18),minV=Math.round(H/24),run,s0;
  for(y=0;y<H;y++){run=0;for(xx=0;xx<=W;xx++){if(xx<W&&ink[y*W+xx])run++;else{if(run>=minH)for(s0=xx-run;s0<xx;s0++)line[y*W+s0]=1;run=0}}}
  for(xx=0;xx<W;xx++){run=0;for(y=0;y<=H;y++){if(y<H&&ink[y*W+xx])run++;else{if(run>=minV)for(s0=y-run;s0<y;s0++)line[s0*W+xx]=1;run=0}}}
  // توسيع الخطوط بمقدار 2 بكسل ثم الحذف
  var L2=new Uint8Array(N);for(y=0;y<H;y++)for(xx=0;xx<W;xx++)if(line[y*W+xx]){for(var dy=-2;dy<=2;dy++)for(var dx=-2;dx<=2;dx++){var ny=y+dy,nx=xx+dx;if(ny>=0&&ny<H&&nx>=0&&nx<W)L2[ny*W+nx]=1}}
  for(i=0,k=0;i<p.length;i+=4,k++){var v=(ink[k]&&!L2[k])?0:255;p[i]=p[i+1]=p[i+2]=v;p[i+3]=255}
  x.putImageData(d,0,0);return c}
/* دمج الصفوف المقروءة بالعربي مع قراءة الأرقام فقط (أدق للرقم القومي والهاتف) */
function parseDigits(text){
  var out=[];digits(String(text||'')).split('\n').forEach(function(l){var d=l.replace(/[^0-9 ]/g,' '),flat=d.replace(/\s/g,''),nid='',ph='',m=d.match(/[23]\d{13}/)||flat.match(/[23]\d{13}/);
    if(m)nid=m[0];var pm=flat.match(/01[0125]\d{8}/);if(pm)ph=pm[0];if(nid||ph)out.push({nid:nid,phone:ph})});return out}
function validNid(n){n=digits(n).replace(/\D/g,'');if(n.length!==14)return false;var p=window.JKH73&&JKH73.parseNid?JKH73.parseNid(n):true;return !!p}
function fuse(rows,digitsText){
  var D=parseDigits(digitsText),same=D.length===rows.length;
  rows.forEach(function(r,i){var nid=digits(r.nid).replace(/\D/g,''),cand=null;
    if(nid.length===14)cand=D.find(function(x){return x.nid===nid});
    if(!cand&&nid){cand=D.find(function(x){return x.nid&&x.nid.slice(0,9)===nid.slice(0,9)})}
    if(!cand&&same)cand=D[i];
    if(!cand)return;
    if(cand.phone&&!r.phone)r.phone=cand.phone;
    if(cand.nid&&!validNid(r.nid)&&validNid(cand.nid)){r.nid=cand.nid}});
  return rows}

/* ================= الفحوصات ================= */
function nidOf(c){return [c.nid,c.husbandNid,c.wifeNid].map(function(n){return digits(n).replace(/\D/g,'')}).filter(function(n){return n.length===14})}
function check(r,i,all){
  var fl=[],nid=digits(r.nid).replace(/\D/g,''),ph=digits(r.phone).replace(/\D/g,''),nm=(window.JKH78&&JKH78.nzName)?JKH78.nzName(r.name):String(r.name||'').trim();
  if(!String(r.name||'').trim())fl.push({k:'err',t:'بدون اسم'});
  if(nid){
    if(nid.length!==14)fl.push({k:'warn',t:'الرقم القومي مش 14 رقم'});
    else{var p=window.JKH73&&JKH73.parseNid?JKH73.parseNid(nid):undefined;if(p===null)fl.push({k:'warn',t:'رقم قومي غير صالح'});else if(p&&p.gender)fl.push({k:'ok',t:p.gender+(p.age!=null?' — '+p.age+' سنة':'')+(p.gov?' — '+p.gov:'')});
      var ex=allCases().find(function(c){return nidOf(c).indexOf(nid)>=0});if(ex)fl.push({k:'err',t:'موجود قبل كده: '+ex.name+' (حالة '+ex.no+')'})}}
  if(ph&&!/^01[0125]\d{8}$/.test(ph))fl.push({k:'warn',t:'الهاتف مش صحيح'});
  if(nm&&window.JKH78&&JKH78.similarTo&&!fl.some(function(f){return /موجود قبل/.test(f.t)})){var sim=JKH78.similarTo(r.name,null,{nid:nid.length===14?[nid]:[],ph:ph.length>=10?[ph.slice(-10)]:[]});
    if(sim.length)fl.push({k:'warn',t:'قريب من: '+sim.map(function(s){return s.c.name+' ('+s.c.no+')'}).join('، ')})}
  for(var j=0;j<i;j++){var o=all[j];if(!o)continue;var on=digits(o.nid).replace(/\D/g,'');
    if((nid.length===14&&on===nid)||(nm&&window.JKH78&&JKH78.nzName(o.name)===nm)){fl.push({k:'warn',t:'مكرر في نفس الكشف (صف '+(j+1)+')'});break}}
  return fl}
function flagHtml(fl){return fl.map(function(f){return '<div style="font-size:12px;color:'+(f.k==='err'?'#b71c1c':f.k==='warn'?'#8d6e00':'#2e7d32')+'">'+(f.k==='err'?'⛔ ':f.k==='warn'?'⚠ ':'✔ ')+E(f.t)+'</div>'}).join('')}

/* ================= الصفحة ================= */
var IM={img:null,text:'',rows:[],ocrMsg:'',busy:false,fileName:''};
function loadScript(src){return new Promise(function(res,rej){if(window.Tesseract)return res();var s=document.createElement('script');s.src=src;s.onload=function(){res()};s.onerror=function(){rej(new Error('تعذر تحميل مكتبة القراءة — تأكد من الإنترنت'))};document.head.appendChild(s)})}
async function runOcr(){
  if(!IM.img)return;IM.busy=true;IM.ocrMsg='جارٍ تحميل مكتبة القراءة (أول مرة ~15 ميجا)…';renderM79();
  try{await loadScript(OCR_SRC);
    var im=await new Promise(function(res,rej){var i=new Image();i.onload=function(){res(i)};i.onerror=rej;i.src=IM.img});
    var cv=prepCanvas(im),lg=function(pre){return function(m){if(m&&m.status){IM.ocrMsg=pre+Math.round((m.progress||0)*100)+'٪';var e=$('m79om');if(e)e.textContent=IM.ocrMsg}}};
    var w1=await Tesseract.createWorker('ara+eng',1,{logger:lg('قراءة الأسماء… ')});
    try{await w1.setParameters({tessedit_pageseg_mode:'6',preserve_interword_spaces:'1'})}catch(e){}
    var r=await w1.recognize(cv);try{await w1.terminate()}catch(e){}
    var dtxt='';try{var w2=await Tesseract.createWorker('eng',1,{logger:lg('قراءة الأرقام… ')});await w2.setParameters({tessedit_pageseg_mode:'6',tessedit_char_whitelist:'0123456789 '});var r2=await w2.recognize(cv);dtxt=(r2&&r2.data&&r2.data.text)||'';try{await w2.terminate()}catch(e){}}catch(e){}
    IM.digitsText=dtxt;
    IM.text=(r&&r.data&&r.data.text)||'';IM.ocrMsg='تمت القراءة — راجع النص ثم حوّله لجدول';
    IM.rows=fuse(parseText(IM.text),dtxt).map(function(x){x.sel=null;return x})}
  catch(e){IM.ocrMsg='⚠ '+(e&&e.message||e)+' — تقدر تكتب/تلصق النص يدويًا.'}
  IM.busy=false;renderM79()}
function rowsFromText(){IM.rows=parseText(IM.text).map(function(x){x.sel=null;return x});if(!IM.rows.length)tst('ما لقيتش صفوف واضحة — ضيف صفوف يدويًا');renderM79()}
function defSel(r,fl){return !fl.some(function(f){return f.k==='err'})}
function lastBatch(){var l=X().imp79||[];for(var i=l.length-1;i>=0;i--)if(!l[i].undone)return l[i];return null}
window.renderM79=function(){
  var h=host('m79Imp');if(!h)return;
  if(role()==='متطوع'){h.innerHTML='<div class="notice">الصفحة دي للموظفين فقط.</div>';return}
  var all=IM.rows,fls=all.map(function(r,i){return check(r,i,all)}),nsel=0;
  all.forEach(function(r,i){var s=r.sel==null?defSel(r,fls[i]):r.sel;if(s&&String(r.name||'').trim())nsel++});
  var lb=lastBatch();
  h.innerHTML='<h2>📥 استيراد من كشف ورقي</h2><div class="notice">صوّر الكشف القديم (أو ارفع صورته)، والبرنامج يحاول يقرأه ويحوّله لجدول <b>أنت بتراجعه وتعدّله</b> قبل أي استيراد. مفيش حاجة بتتسجل غير اللي تحدده. الحالات الموجودة قبل كده بتتعلّم ومش بتتحدد تلقائيًا، ومفيش تعديل على أي حالة موجودة.</div>'
   +'<div class="card"><h3 style="margin-top:0">١) صورة الكشف</h3><input type="file" id="m79f" accept="image/*">'
   +(IM.img?'<div style="margin-top:8px"><img id="m79img" src="'+IM.img+'" style="max-width:100%;max-height:300px;border:1px solid #cfe3d6;border-radius:8px;cursor:zoom-in" title="اضغط للتكبير"></div><div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-top:8px"><button class="primary" id="m79ocr"'+(IM.busy?' disabled':'')+'>🔍 قراءة النص من الصورة (OCR)</button><span id="m79om" style="color:#587">'+E(IM.ocrMsg)+'</span></div>':'')
   +'<div style="color:#587;font-size:13px;margin-top:6px">القراءة الآلية بتشتغل كويس مع الكشوف المطبوعة والخط الواضح، وبتضعف مع الخط اليدوي — راجع كل صف. محتاجة إنترنت.</div></div>'
   +'<div class="card"><h3 style="margin-top:0">٢) النص</h3><textarea id="m79t" rows="6" style="width:100%" placeholder="النص اللي اتقرأ يظهر هنا — أو ألصق نص الكشف (من واتساب أو Word أو Excel). كل سطر = أسرة.">'+E(IM.text)+'</textarea><button class="secondary" id="m79p" style="margin-top:6px">⬇ حوّل النص لجدول</button></div>'
   +'<div class="card"><h3 style="margin-top:0">٣) راجع وعدّل ('+all.length+' صف)</h3>'
   +(all.length?'<div style="overflow:auto"><table style="min-width:900px"><thead><tr><th></th><th>#</th><th>الاسم</th><th>الرقم القومي</th><th>الهاتف</th><th>العنوان / المنطقة</th><th>أفراد</th><th>ملاحظات</th><th>فحص</th><th></th></tr></thead><tbody>'
     +all.map(function(r,i){var s=r.sel==null?defSel(r,fls[i]):r.sel;return '<tr data-r="'+i+'"><td><input type="checkbox" data-f="sel"'+(s?' checked':'')+'></td><td>'+(i+1)+'</td>'
       +['name','nid','phone','address','members','notes'].map(function(k){return '<td><input data-f="'+k+'" value="'+E(r[k])+'" style="width:'+(k==='nid'?'150':k==='phone'?'110':k==='members'?'50':k==='notes'?'120':'160')+'px"'+(k==='nid'||k==='phone'?' dir="ltr" inputmode="numeric"':'')+'></td>'}).join('')
       +'<td class="m79fl">'+flagHtml(fls[i])+'</td><td><button class="danger" data-del="'+i+'" style="padding:2px 8px">✕</button></td></tr>'}).join('')+'</tbody></table></div>':'<div class="empty">لسه مفيش صفوف. ارفع صورة واقرأها، أو ألصق نص، أو ضيف صف.</div>')
   +'<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px"><button class="secondary" id="m79add">＋ صف</button><button class="secondary" id="m79all">☑ تحديد الكل / إلغاء</button><button class="primary" id="m79go"'+(nsel?'':' disabled')+'>✔ استيراد المحدد ('+nsel+')</button>'+(lb?'<button class="warn" id="m79undo">↩ تراجع عن آخر استيراد ('+lb.n+' حالة)</button>':'')+'</div></div>';
  $('m79f').onchange=function(){var f=this.files&&this.files[0];if(!f)return;IM.fileName=f.name;var fr=new FileReader();fr.onload=function(){IM.img=fr.result;IM.ocrMsg='';renderM79()};fr.readAsDataURL(f)};
  if($('m79img'))$('m79img').onclick=function(){var z=this.style.maxHeight!=='none';this.style.maxHeight=z?'none':'300px';this.style.cursor=z?'zoom-out':'zoom-in'};
  if($('m79ocr'))$('m79ocr').onclick=runOcr;
  $('m79t').oninput=function(){IM.text=this.value};
  $('m79p').onclick=function(){IM.text=$('m79t').value;rowsFromText()};
  $('m79add').onclick=function(){IM.rows.push({name:'',nid:'',phone:'',address:'',members:'',notes:'',sel:null});renderM79()};
  $('m79all').onclick=function(){var any=IM.rows.some(function(r,i){return (r.sel==null?defSel(r,fls[i]):r.sel)});IM.rows.forEach(function(r){r.sel=!any});renderM79()};
  $('m79go').onclick=doImport;if($('m79undo'))$('m79undo').onclick=undoImport;
  h.querySelectorAll('tr[data-r]').forEach(function(tr){var i=+tr.getAttribute('data-r');
    tr.querySelectorAll('input[data-f]').forEach(function(inp){inp.addEventListener('input',function(){var k=inp.getAttribute('data-f');if(k==='sel'){IM.rows[i].sel=inp.checked;updGo();return}
      IM.rows[i][k]=inp.value;var cur=IM.rows;tr.querySelector('.m79fl').innerHTML=flagHtml(check(IM.rows[i],i,cur));updGo()})})});
  h.querySelectorAll('[data-del]').forEach(function(b){b.onclick=function(){IM.rows.splice(+b.getAttribute('data-del'),1);renderM79()}});
  function updGo(){var n=0;IM.rows.forEach(function(r,i){var s=r.sel==null?defSel(r,check(r,i,IM.rows)):r.sel;if(s&&String(r.name||'').trim())n++});var g=$('m79go');if(g){g.disabled=!n;g.textContent='✔ استيراد المحدد ('+n+')'}}
};

/* ================= الاستيراد والتراجع ================= */
function doImport(){
  var all=IM.rows,pick=[];all.forEach(function(r,i){var fl=check(r,i,all),s=r.sel==null?defSel(r,fl):r.sel;if(s&&String(r.name||'').trim())pick.push({r:r,fl:fl})});
  if(!pick.length)return;
  var warn=pick.filter(function(p){return p.fl.some(function(f){return f.k==='err'})}).length;
  if(!confirm('هيتم إضافة '+pick.length+' حالة جديدة'+(warn?'\n(منهم '+warn+' عليهم تحذير حمرا — موجودين قبل كده؟)':'')+'\nتكمل؟'))return;
  var batch={id:uid(),at:new Date().toISOString(),by:who(),n:0,ids:[],src:IM.fileName||''},now=new Date().toISOString(),day=now.slice(0,10);
  pick.forEach(function(p){var r=p.r,nid=digits(r.nid).replace(/\D/g,''),ph=digits(r.phone).replace(/\D/g,''),np=(window.JKH73&&JKH73.parseNid&&nid.length===14)?JKH73.parseNid(nid):null;
    var no=typeof nextNo==='function'?nextNo():String(allCases().length+1).padStart(6,'0');
    var c={id:uid(),no:no,name:String(r.name).trim(),nid:nid.length===14?nid:'',husband:'',wife:'',husbandNid:'',wifeNid:'',husbandPhone:'',wifePhone:'',fileStatus:'جديد',decisionReason:'',
      birth:(np&&np.birth)||'',social:String(r.social||'').trim(),phone:ph,wa:ph,area:String(r.area||'').trim(),members:+r.members||1,address:String(r.address||'').trim(),income:'',needs:[],priority:'عادي',status:'تحت الدراسة',
      notes:('مستورد من كشف ورقي بتاريخ '+day+(nid&&nid.length!==14?' — الرقم القومي المكتوب: '+nid:'')+(r.notes?' — '+r.notes:'')),created:now,follow:false,family:[],aid:[],docs:[],visits:[],importBatch:batch.id};
    if(np){if(np.gender)c.gender=np.gender;if(np.gov)c.governorate=np.gov}
    allCases().unshift(c);batch.ids.push(c.id);batch.n++});
  (X().imp79=X().imp79||[]).push(batch);persist();try{if(typeof renderAll==='function')renderAll()}catch(e){}
  IM.rows=[];IM.text='';IM.img=null;IM.ocrMsg='تم استيراد '+batch.n+' حالة بنجاح ✔ (حالتها «تحت الدراسة» — كمّل بياناتها من ملف كل حالة)';tst('تم استيراد '+batch.n+' حالة');renderM79()}
function undoImport(){
  var b=lastBatch();if(!b)return;var cs=allCases(),mine=cs.filter(function(c){return c.importBatch===b.id}),safe=mine.filter(function(c){return !(c.aid&&c.aid.length)&&!(c.visits&&c.visits.length)&&!(c.docs&&c.docs.length)&&!(c.family&&c.family.length)}),kept=mine.length-safe.length;
  if(!confirm('هيتم حذف '+safe.length+' حالة من آخر استيراد'+(kept?' (و'+kept+' اتلمسوا بعد الاستيراد فهيتساب)':'')+'. تكمل؟'))return;
  safe.forEach(function(c){var i=cs.indexOf(c);if(i>=0)cs.splice(i,1)});b.undone=true;persist();try{if(typeof renderAll==='function')renderAll()}catch(e){}tst('اتلغى الاستيراد');renderM79()}

function init(){host('m79Imp')}
window.JKHImp79={parseText:parseText,parseDigits:parseDigits,fuse:fuse,prepCanvas:prepCanvas,check:check,state:IM,runOcr:runOcr};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
