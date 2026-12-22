/* v83 — قراءة الجدول خلية بخلية: حذف الأختام الزرقا + اكتشاف خطوط الجدول + قراءة كل عمود بالطريقة المناسبة (أرقام فقط للرقم القومي) */
(function(){'use strict';
var OCR_SRC='https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.min.js';
function $(i){return document.getElementById(i)}
function digits(s){return String(s==null?'':s).replace(/[٠-٩]/g,function(d){return '٠١٢٣٤٥٦٧٨٩'.indexOf(d)}).replace(/[۰-۹]/g,function(d){return '۰۱۲۳۴۵۶۷۸۹'.indexOf(d)})}
function isBlue(r,g,b){return b>r+18&&b>g+4}
/* ---- 1) تجهيز الصورة: تكبير/تصغير لعرض ثابت + قناع الحبر الداكن (من غير الأزرق) ---- */
function load(src){return new Promise(function(res,rej){var i=new Image();i.onload=function(){res(i)};i.onerror=rej;i.src=src})}
function toCanvas(img,tw){var w0=img.naturalWidth||img.width,h0=img.naturalHeight||img.height,sc=tw/w0,W=Math.round(w0*sc),H=Math.round(h0*sc),c=document.createElement('canvas');c.width=W;c.height=H;var x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,W,H);x.drawImage(img,0,0,W,H);return c}
function inkMask(cv){
  var W=cv.width,H=cv.height,d=cv.getContext('2d').getImageData(0,0,W,H).data,N=W*H,g=new Uint8Array(N),blue=new Uint8Array(N),i,k;
  for(i=0,k=0;i<d.length;i+=4,k++){g[k]=(d[i]*299+d[i+1]*587+d[i+2]*114)/1000|0;blue[k]=isBlue(d[i],d[i+1],d[i+2])?1:0}
  var S=new Float64Array((W+1)*(H+1)),y,x,row;
  for(y=0;y<H;y++){row=0;for(x=0;x<W;x++){row+=g[y*W+x];S[(y+1)*(W+1)+x+1]=S[y*(W+1)+x+1]+row}}
  var R=Math.max(10,Math.round(W/120)),ink=new Uint8Array(N);
  for(y=0;y<H;y++){var y0=Math.max(0,y-R),y1=Math.min(H,y+R+1);for(x=0;x<W;x++){var x0=Math.max(0,x-R),x1=Math.min(W,x+R+1),
    m=(S[y1*(W+1)+x1]-S[y0*(W+1)+x1]-S[y1*(W+1)+x0]+S[y0*(W+1)+x0])/((y1-y0)*(x1-x0));k=y*W+x;ink[k]=(!blue[k]&&g[k]<m-18)?1:0}}
  return {ink:ink,blue:blue,g:g,W:W,H:H}}
/* ---- 2) خطوط الجدول ---- */
function longestRun(get,n,gap){var best=0,bs=0,be=0,run=0,start=0,miss=0,i;
  for(i=0;i<n;i++){if(get(i)){if(!run)start=i;run++;miss=0;if(run>best){best=run;bs=start;be=i}}else if(run&&miss<gap){miss++;run++}else{run=0;miss=0}}
  return {len:be-bs+1,s:bs,e:be}}
function cluster(a,gap){var out=[],cur=[];a.forEach(function(v){if(cur.length&&v-cur[cur.length-1]>gap){out.push(cur);cur=[]}cur.push(v)});if(cur.length)out.push(cur);return out.map(function(c){return Math.round((c[0]+c[c.length-1])/2)})}
function findGrid(M){
  var W=M.W,H=M.H,ink=M.ink,hy=[],L=1e9,R=-1,y,x;
  for(y=0;y<H;y++){var r=longestRun(function(i){return ink[y*W+i]},W,5);if(r.len>=W*0.30){hy.push(y);L=Math.min(L,r.s);R=Math.max(R,r.e)}}
  var hl=cluster(hy,4);if(hl.length<3||R<=L)return null;
  var T=hl[0],B=hl[hl.length-1],vx=[];
  for(x=L;x<=R;x++){var rr=longestRun(function(i){return ink[(T+i)*W+x]},B-T+1,8);if(rr.len>=(B-T)*0.55)vx.push(x)}
  var vl=cluster(vx,4);if(vl.length<3)return null;
  return {h:hl,v:vl}}
/* ---- 3) خلية → صورة نظيفة للقراءة ---- */
function cellCanvas(M,cv,x0,y0,x1,y1){
  var ins=Math.max(3,Math.round((y1-y0)*0.07));x0+=ins;x1-=ins;y0+=ins;y1-=ins;var w=x1-x0,h=y1-y0;if(w<8||h<8)return null;
  var W=M.W,out=document.createElement('canvas'),sc=Math.max(1,Math.min(4,70/h)),ow=Math.round(w*sc)+24,oh=Math.round(h*sc)+24,x=out.getContext('2d');out.width=ow;out.height=oh;
  var tmp=document.createElement('canvas');tmp.width=w;tmp.height=h;var tx=tmp.getContext('2d'),id=tx.createImageData(w,h),yy,xx;
  for(yy=0;yy<h;yy++)for(xx=0;xx<w;xx++){var k=(y0+yy)*W+x0+xx,v=M.ink[k]?0:255,o=(yy*w+xx)*4;id.data[o]=id.data[o+1]=id.data[o+2]=v;id.data[o+3]=255}
  tx.putImageData(id,0,0);x.fillStyle='#fff';x.fillRect(0,0,ow,oh);x.imageSmoothingEnabled=true;x.drawImage(tmp,12,12,Math.round(w*sc),Math.round(h*sc));
  return out}
function hasInk(M,x0,y0,x1,y1){var n=0,t=0,W=M.W;for(var y=y0+3;y<y1-3;y+=2)for(var x=x0+3;x<x1-3;x+=2){t++;if(M.ink[y*W+x])n++}return t&&n/t>0.012}
/* ---- 4) تصنيف الأعمدة وتحويل لصفوف ---- */
function isNidLike(t){var d=digits(t).replace(/\D/g,'');return d.length>=12&&d.length<=16}
function classify(sample){ // sample[col] = [نصوص خلايا]
  return sample.map(function(cells){var nd=0,short=0,ar=0,words=0,n=cells.length||1;
    cells.forEach(function(t){var d=digits(t),dd=d.replace(/\D/g,''),a=(d.match(/[ء-ي]/g)||[]).length;if(dd.length>=10)nd++;else if(dd.length>=1&&dd.length<=2&&a<2)short++;if(a>=2){ar++;words+=d.trim().split(/\s+/).length}});
    return {nid:nd/n,short:short/n,ar:ar/n,words:ar?words/ar:0}})}
function buildRows(cols,types){
  var nidC=-1,nameC=-1,best=0;
  types.forEach(function(t,i){if(t.nid>0.3&&t.nid>best){best=t.nid;nidC=i}});
  var bw=0;types.forEach(function(t,i){if(i!==nidC&&t.ar>=0.4&&t.words>bw){bw=t.words;nameC=i}});
  var shorts=[];types.forEach(function(t,i){if(t.short>=0.5)shorts.push(i)});
  var n=Math.max.apply(null,cols.map(function(c){return c.length})),rows=[];
  // عمود الأفراد: أقل رقم قصير تسلسلًا (المسلسل بيزيد 1،2،3…)
  var memC=-1,serC=-1;shorts.forEach(function(i){var v=cols[i].map(function(t){return +digits(t).replace(/\D/g,'')||0}),seq=v.filter(function(x,j){return j>0&&x===v[j-1]+1}).length;if(seq>=v.length*0.5)serC=i;else if(memC<0)memC=i});
  for(var r=0;r<n;r++){
    var nid=nidC>=0?digits(cols[nidC][r]||'').replace(/\D/g,''):'',name=nameC>=0?(cols[nameC][r]||'').replace(/\s+/g,' ').trim():'',others=[];
    cols.forEach(function(c,i){if(i===nidC||i===nameC||i===serC||i===memC)return;var t=(c[r]||'').replace(/\s+/g,' ').trim();if(t&&/[ء-ي]/.test(t))others.push(t)});
    var mem=memC>=0?String(+digits(cols[memC][r]||'').replace(/\D/g,'')||''):'';
    if(!name&&!nid)continue;
    if(/كشف|جمعية|الاسم|اسم|رقم البطاقة|الرقم القومي/.test(name)&&!nid)continue;
    rows.push({name:name,nid:nid,phone:'',address:others.join(' — '),members:mem,notes:'',sel:null,src:'جدول'})}
  return rows}
function loadScript(src){return new Promise(function(res,rej){if(window.Tesseract)return res();var s=document.createElement('script');s.src=src;s.onload=function(){res()};s.onerror=function(){rej(new Error('تعذر تحميل مكتبة القراءة — تأكد من الإنترنت'))};document.head.appendChild(s)})}

/* عامل قراءة عربي مع اختبار ذاتي: لو ملف اللغة العربية ما اتحمّلش أو بيقرا مش عربي، يجرّب مصدر تاني */
var LANG_SRC=[null,'https://tessdata.projectnaptha.com/4.0.0_best','https://cdn.jsdelivr.net/gh/naptha/tessdata@gh-pages/4.0.0_best','https://tessdata.projectnaptha.com/4.0.0'];
function probeCanvas(){var c=document.createElement('canvas');c.width=520;c.height=130;var x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,520,130);x.fillStyle='#000';x.font='64px Tahoma, Arial, sans-serif';x.textAlign='center';x.textBaseline='middle';x.direction='rtl';x.fillText('محمد عبدالله علي',260,65);return c}
async function arabicWorker(say){var last='';
  for(var i=0;i<LANG_SRC.length;i++){var src=LANG_SRC[i],w=null;
    try{say&&say('تحميل اللغة العربية… ('+(i+1)+'/'+LANG_SRC.length+')');
      w=await Tesseract.createWorker('ara',1,src?{langPath:src}:{});
      await w.setParameters({tessedit_pageseg_mode:'7'});var o=await w.recognize(probeCanvas()),t=(o&&o.data&&o.data.text)||'';
      if((t.match(/[ء-ي]/g)||[]).length>=6){return {w:w,src:src||'الافتراضي',probe:t.trim()}}
      last='القراءة الاختبارية طلعت: «'+t.trim().slice(0,30)+'»'}
    catch(e){last=String(e&&e.message||e)}
    try{w&&await w.terminate()}catch(e){}}
  throw new Error('اللغة العربية ما اشتغلتش على أي مصدر ('+last+'). تأكد من الإنترنت وجرّب تاني.')}
var ST={msg:'',busy:false};
async function readTable(src,say,opts){
  opts=opts||{};var img=await load(src),cv=toCanvas(img,Math.min(2600,Math.max(1800,img.naturalWidth||1800))),M=inkMask(cv),G=findGrid(M);
  if(!G)throw new Error('ما قدرتش ألاقي خطوط الجدول في الصورة. اقتطع الجدول بس في الصورة وخلّي الخطوط ظاهرة وعدّلها مسطّحة، أو استخدم القراءة العادية.');
  var rowsN=G.h.length-1,colsN=G.v.length-1,cells=[];
  for(var r=0;r<rowsN;r++){cells[r]=[];for(var c=0;c<colsN;c++){var x0=G.v[c],x1=G.v[c+1],y0=G.h[r],y1=G.h[r+1];cells[r][c]=(x1-x0>12&&y1-y0>12&&hasInk(M,x0,y0,x1,y1))?cellCanvas(M,cv,x0,y0,x1,y1):null}}
  if(opts.dry)return {grid:G,rows:rowsN,cols:colsN,cells:cells,M:M};
  await loadScript(OCR_SRC);
  var AW=await arabicWorker(say),wa=AW.w,wd=await Tesseract.createWorker('eng',1,{});if(opts.info)opts.info.src=AW.src;
  var done=0,total=rowsN*colsN,TXT_=null,TX6_=null;
  async function rec(w,cnv,p){if(!cnv)return '';await w.setParameters(p);var o=await w.recognize(cnv),t=(o&&o.data&&o.data.text||'').replace(/\n+/g,' ').trim();if(!t&&p===TXT_){await w.setParameters(TX6_);o=await w.recognize(cnv);t=(o&&o.data&&o.data.text||'').replace(/\n+/g,' ').trim()}done++;if(say&&done%4===0)say('قراءة الخلايا… '+Math.round(done/total*100)+'٪');return t}
  var TXT={tessedit_pageseg_mode:'13',tessedit_char_whitelist:'',preserve_interword_spaces:'1'},TX6={tessedit_pageseg_mode:'6',tessedit_char_whitelist:'',preserve_interword_spaces:'1'},DIG={tessedit_pageseg_mode:'7',tessedit_char_whitelist:'0123456789'};
  // مرحلة أولى: عينة من 5 صفوف لتحديد نوع كل عمود
  var sample=[];for(var c=0;c<colsN;c++){sample[c]=[];for(var r=1;r<Math.min(rowsN,6);r++){sample[c].push(await rec(wa,cells[r][c],TXT))}}
  TXT_=TXT;TX6_=TX6;var types=classify(sample),out=[];for(var c=0;c<colsN;c++)out[c]=[];
  for(c=0;c<colsN;c++){var isNid=types[c].nid>0.3;
    for(var r=0;r<rowsN;r++){
      if(r>=1&&r<Math.min(rowsN,6)&&!isNid){out[c][r]=sample[c][r-1];continue}
      out[c][r]=isNid?await rec(wd,cells[r][c],DIG):await rec(wa,cells[r][c],TXT)}}
  try{await wa.terminate();await wd.terminate()}catch(e){}
  return {rows:buildRows(out,types),grid:G,types:types}}
async function run(){
  var I=window.JKHImp79&&JKHImp79.state;if(!I||!I.img||ST.busy)return;ST.busy=true;
  var say=function(m){I.ocrMsg=m;var e=$('m79om');if(e)e.textContent=m};
  try{I.ocrMsg='جارٍ تحميل مكتبة القراءة (أول مرة ~15 ميجا)…';renderM79();
    var info={},res=await readTable(I.img,say,{info:info});
    I.rows=res.rows;I.text='';I.ocrMsg=res.rows.length?'تمت قراءة '+res.rows.length+' صف من الجدول (لغة عربية من: '+(info.src||'؟')+') — راجع كل صف (الأسماء تحت الأختام لازم تتكتب بإيدك)':'ما اتقرتش صفوف واضحة — جرّب صورة أقرب أو اكتب بإيدك'}
  catch(e){I.ocrMsg='⚠ '+(e&&e.message||e)}
  ST.busy=false;renderM79()}
var _r=window.renderM79;
window.renderM79=function(){_r&&_r.apply(this,arguments);
  var b=$('m79ocr');if(!b||$('m83tbl'))return;var n=document.createElement('button');n.id='m83tbl';n.className='primary';n.style.background='#1565c0';n.textContent='📋 قراءة الجدول (خلية خلية — أدق)';n.onclick=run;b.parentNode.insertBefore(n,b)};
window.JKHTable83={arabicWorker:arabicWorker,findGrid:findGrid,inkMask:inkMask,classify:classify,buildRows:buildRows,readTable:readTable,toCanvas:toCanvas,load:load,run:run};
})();
